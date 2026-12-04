export interface GoogleOAuthUser {
  uid: string;
  email: string;
  name: string;
  avatarUrl?: string;
}

export interface GoogleOAuthConfig {
  configured: boolean;
  clientIdConfigured: boolean;
  clientId: string;
  redirectUri: string;
}

export type GoogleOAuthSignInResult =
  | { status: 'success'; user: GoogleOAuthUser }
  | { status: 'redirecting' }
  | { status: 'cancelled' }
  | { status: 'not_configured'; config: GoogleOAuthConfig }
  | { status: 'error'; message: string };

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (cfg: {
            client_id: string;
            callback: (resp: { credential?: string }) => void;
          }) => void;
          prompt: (
            listener?: (notification: {
              isNotDisplayed: () => boolean;
              isSkippedMoment: () => boolean;
            }) => void
          ) => void;
        };
      };
    };
  }
}

export async function fetchGoogleOAuthConfig(): Promise<GoogleOAuthConfig> {
  try {
    const res = await fetch('/api/auth/google/config', { credentials: 'include' });
    if (res.ok) {
      return (await res.json()) as GoogleOAuthConfig;
    }
  } catch {
    /* ignore */
  }
  const fallbackClientId =
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ?.VITE_GOOGLE_CLIENT_ID || '';
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return {
    configured: false,
    clientIdConfigured: Boolean(fallbackClientId),
    clientId: fallbackClientId,
    redirectUri: `${origin}/api/auth/google/callback`,
  };
}

export async function fetchGoogleOAuthSession(): Promise<GoogleOAuthUser | null> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return null;
  }
  try {
    const res = await fetch('/api/auth/google/session', { credentials: 'include' });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      authenticated?: boolean;
      user?: GoogleOAuthUser | null;
    };
    if (data?.authenticated && data.user?.email) {
      return data.user;
    }
  } catch {
    /* ignore */
  }
  return null;
}

export async function signOutGoogleOAuth(): Promise<void> {
  try {
    await fetch('/api/auth/google/logout', {
      method: 'POST',
      credentials: 'include',
    });
  } catch {
    /* ignore */
  }
}

async function signInWithGisClientId(clientId: string): Promise<GoogleOAuthSignInResult> {
  await new Promise<void>((resolve, reject) => {
    if (window.google?.accounts?.id) {
      resolve();
      return;
    }
    const existing = document.querySelector('script[data-gis-client="true"]') as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In SDK')));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.setAttribute('data-gis-client', 'true');
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Google Sign-In SDK'));
    document.head.appendChild(script);
  });

  const gsi = window.google?.accounts?.id;
  if (!gsi) {
    return { status: 'error', message: 'Google Identity Services unavailable.' };
  }

  return await new Promise<GoogleOAuthSignInResult>((resolve) => {
    let settled = false;
    gsi.initialize({
      client_id: clientId,
      callback: async (response) => {
        if (settled) return;
        settled = true;
        if (!response?.credential) {
          resolve({ status: 'cancelled' });
          return;
        }
        try {
          const verifyRes = await fetch('/api/auth/google/verify-id-token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ credential: response.credential }),
          });
          if (!verifyRes.ok) {
            const errJson = (await verifyRes.json().catch(() => ({}))) as { error?: string };
            resolve({ status: 'error', message: errJson.error || 'Token verification failed.' });
            return;
          }
          const data = (await verifyRes.json()) as { user?: GoogleOAuthUser };
          if (data?.user?.email) {
            resolve({ status: 'success', user: data.user });
          } else {
            resolve({ status: 'error', message: 'No user returned by token verification.' });
          }
        } catch {
          resolve({ status: 'error', message: 'Network error during Google Sign-In.' });
        }
      },
    });

    gsi.prompt((notification) => {
      if (settled) return;
      if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
        settled = true;
        resolve({ status: 'cancelled' });
      }
    });
  });
}

/**
 * Starts Google Cloud Console OAuth 2.0 Sign-In.
 * Prefers server-side Authorization Code Flow via centered popup (auto-falling back
 * to full-page redirect if popup is blocked), or GIS ID token flow when only clientId is configured.
 */
export async function startGoogleOAuthSignIn(): Promise<GoogleOAuthSignInResult> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { status: 'error', message: 'Internet connection required to sign in with Google.' };
  }

  const config = await fetchGoogleOAuthConfig();

  if (!config.configured) {
    if (config.clientIdConfigured && config.clientId) {
      return await signInWithGisClientId(config.clientId);
    }
    return { status: 'not_configured', config };
  }

  // Open centered OAuth 2.0 popup window; if blocked, perform full-page redirect cleanly
  const width = 500;
  const height = 640;
  const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
  const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));

  const popup = window.open(
    '/api/auth/google/login?mode=popup',
    'jyotirveda_google_oauth',
    `width=${width},height=${height},left=${left},top=${top},menubar=no,toolbar=no,status=no`
  );

  if (!popup || popup.closed) {
    window.location.assign('/api/auth/google/login');
    return { status: 'redirecting' };
  }

  return await new Promise<GoogleOAuthSignInResult>((resolve) => {
    let finished = false;
    const cleanup = () => {
      window.removeEventListener('message', onMessage);
      window.clearInterval(pollTimer);
    };

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as {
        type?: string;
        user?: GoogleOAuthUser;
        code?: string;
        message?: string;
      };
      if (data?.type === 'JYOTIRVEDA_GOOGLE_OAUTH_SUCCESS' && data.user?.email) {
        if (finished) return;
        finished = true;
        cleanup();
        resolve({ status: 'success', user: data.user });
      } else if (data?.type === 'JYOTIRVEDA_GOOGLE_OAUTH_ERROR') {
        if (finished) return;
        finished = true;
        cleanup();
        if (data.code === 'NOT_CONFIGURED') {
          resolve({ status: 'not_configured', config });
        } else if (data.code === 'access_denied') {
          resolve({ status: 'cancelled' });
        } else {
          resolve({ status: 'error', message: data.message || 'Google OAuth failed.' });
        }
      }
    };

    window.addEventListener('message', onMessage);

    const pollTimer = window.setInterval(() => {
      if (popup.closed && !finished) {
        finished = true;
        cleanup();
        resolve({ status: 'cancelled' });
      }
    }, 350);
  });
}
