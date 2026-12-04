import React, { useEffect, useState } from 'react';
import {
  LogIn,
  Check,
  X,
  LogOut,
  ChevronRight,
  Users,
  Trash2,
  ShieldCheck,
  AlertCircle,
  Copy,
} from 'lucide-react';
import { UserProfile } from '../types/panchanga';
import {
  SupportedLanguage,
  getTranslation,
  getLocalizedOccupationTitle,
} from '../utils/translations';
import { formatDateDDMMYYYY } from '../utils/panchangaEngine';
import {
  startGoogleOAuthSignIn,
  fetchGoogleOAuthConfig,
  GoogleOAuthConfig,
} from '../utils/googleOAuth';
import { signInWithGoogleRedirectFallback } from '../firebase';

export { lookupLocationCoordinates } from '../utils/locationLookup';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'add_account';
  currentProfile: UserProfile | null;
  allProfiles: UserProfile[];
  onSelectProfile: (profile: UserProfile) => void;
  onCreateProfile: (newProfile: UserProfile) => Promise<void>;
  onDeleteProfile?: (profileId: string) => Promise<void>;
  onSignOut?: () => void;
  onContinueAsGuest?: () => void;
  onGoogleAuthSuccess?: (payload: {
    email: string;
    name: string;
    uid?: string;
    avatarUrl?: string;
  }) => Promise<void> | void;
  dismissLabel?: string;
  language: SupportedLanguage;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'signin',
  currentProfile,
  allProfiles,
  onSelectProfile,
  onDeleteProfile,
  onSignOut,
  onContinueAsGuest,
  onGoogleAuthSuccess,
  dismissLabel,
  language,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [oauthConfig, setOauthConfig] = useState<GoogleOAuthConfig | null>(null);
  const [copiedRedirect, setCopiedRedirect] = useState(false);

  const t = (k: string) => getTranslation(language, k);

  useEffect(() => {
    if (!isOpen) {
      setAuthError(null);
      setFeedbackMsg(null);
      return;
    }
    fetchGoogleOAuthConfig()
      .then((cfg) => setOauthConfig(cfg))
      .catch(() => {});
  }, [isOpen]);

  if (!isOpen) return null;

  const handleGoogleCloudOAuthSignIn = async () => {
    setIsSubmitting(true);
    setAuthError(null);
    setFeedbackMsg(null);
    try {
      // Try Google Cloud OAuth 2.0 when configured on server; otherwise fall back to Firebase Google Sign-In
      const result = oauthConfig?.configured ? await startGoogleOAuthSignIn() : { status: 'not_configured' as const };
      if (result.status === 'success') {
        if (onGoogleAuthSuccess) {
          await onGoogleAuthSuccess(result.user);
        }
        setIsSubmitting(false);
        onClose();
        return;
      }
      if (result.status === 'redirecting') {
        return;
      }

      // Firebase Google Sign-In (popup with automatic signInWithRedirect fallback)
      try {
        const fbUser = await signInWithGoogleRedirectFallback();
        if (!fbUser) {
          // Redirecting via Firebase Auth
          return;
        }
        if (onGoogleAuthSuccess) {
          await onGoogleAuthSuccess({
            uid: fbUser.uid,
            email: fbUser.email || '',
            name: fbUser.displayName || 'Devotee',
            avatarUrl: fbUser.photoURL || undefined,
          });
        }
        setIsSubmitting(false);
        onClose();
        return;
      } catch (fbErr) {
        const msg = fbErr instanceof Error ? fbErr.message : 'Google Sign-In failed.';
        if (result.status === 'not_configured') {
          if ('config' in result && result.config) {
            setOauthConfig(result.config);
          }
          setAuthError(msg);
        } else {
          setAuthError(result.status === 'error' ? result.message : msg);
        }
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google OAuth sign-in failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickSelectAccount = (profile: UserProfile) => {
    onSelectProfile(profile);
    setFeedbackMsg(`${t('welcomeBack')} ${profile.name || 'Devotee'}`);
    setTimeout(() => {
      setFeedbackMsg(null);
      onClose();
    }, 450);
  };

  const handleRemoveAccount = async (profileId: string) => {
    if (!onDeleteProfile) return;
    setIsSubmitting(true);
    try {
      await onDeleteProfile(profileId);
      setConfirmDeleteId(null);
      setFeedbackMsg(t('accountRemoved'));
      setTimeout(() => {
        setIsSubmitting(false);
        setFeedbackMsg(null);
        if (currentProfile?.id === profileId && allProfiles.length <= 1) {
          onClose();
        }
      }, 500);
    } catch (err) {
      console.error('Failed to remove account:', err);
      setIsSubmitting(false);
    }
  };

  const handleCopyRedirectUri = async () => {
    if (!oauthConfig?.redirectUri || typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(oauthConfig.redirectUri);
      setCopiedRedirect(true);
      window.setTimeout(() => setCopiedRedirect(false), 1800);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/80 backdrop-blur-sm p-0 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-t-2xl sm:rounded-3xl shadow-2xl max-w-lg w-full sm:my-6 overflow-hidden border-2 border-amber-400 flex flex-col h-[92dvh] sm:h-auto sm:max-h-[92vh]">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 shrink-0 px-4 sm:px-6 py-4 sm:py-5 bg-gradient-to-r from-amber-800 via-amber-700 to-orange-700 text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 bg-amber-500/30 rounded-2xl border border-amber-300/30 shrink-0">
              <LogIn className="w-5 h-5 sm:w-6 sm:h-6 text-amber-200" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-bold font-serif truncate">
                {initialMode === 'add_account'
                  ? `${t('addAccount')} · Google OAuth`
                  : `${t('signIn')} with Google`}
              </h2>
              <p className="text-[11px] sm:text-xs text-amber-100 truncate">
                Google Cloud Console OAuth 2.0 Sign-In
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-amber-100 hover:text-white hover:bg-white/15 rounded-full transition-colors cursor-pointer shrink-0"
            aria-label="Close sign-in modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feedback Banner */}
        {feedbackMsg && (
          <div className="mx-5 mt-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{feedbackMsg}</span>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Active Signed-In Account Summary */}
          {currentProfile && currentProfile.isLoggedIn !== false && (
            <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-300 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  {currentProfile.avatarUrl ? (
                    <img
                      src={currentProfile.avatarUrl}
                      alt={currentProfile.name}
                      className="w-9 h-9 rounded-full object-cover shrink-0 ring-2 ring-amber-400"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-white font-bold flex items-center justify-center text-xs shrink-0 shadow-2xs">
                      {currentProfile.name ? currentProfile.name[0].toUpperCase() : 'D'}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-xs truncate">
                        {currentProfile.name || 'Devotee'}
                      </span>
                      <span className="px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-extrabold uppercase">
                        {t('active')}
                      </span>
                    </div>
                    <div className="text-[11px] text-stone-500 truncate">
                      {currentProfile.gmail || currentProfile.email || ''}{' '}
                      {currentProfile.birthPlace || currentProfile.location
                        ? `· ${currentProfile.birthPlace || currentProfile.location}`
                        : ''}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {onSignOut && (
                    <button
                      type="button"
                      onClick={() => {
                        onSignOut();
                        onClose();
                      }}
                      className="px-2.5 py-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-stone-700 text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                      title={t('signOut')}
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{t('signOut')}</span>
                    </button>
                  )}

                  {onDeleteProfile && (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(currentProfile.id)}
                      className="px-2 py-1.5 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                      title={t('removeAccount')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {confirmDeleteId === currentProfile.id && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs space-y-2 animate-in fade-in">
                  <div className="font-bold flex items-center gap-1.5">
                    <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                    <span>{t('confirmRemoveAccount')}</span>
                  </div>
                  <div className="flex items-center gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2.5 py-1 rounded-lg border border-stone-300 bg-white text-stone-700 font-semibold"
                    >
                      {t('cancel')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveAccount(currentProfile.id)}
                      className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold hover:bg-rose-700"
                    >
                      {t('removeAccount')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Primary Google Cloud Console OAuth 2.0 Card */}
          <div className="space-y-3 bg-gradient-to-br from-slate-50 via-amber-50/40 to-orange-50/40 p-5 rounded-2xl border border-amber-200">
            <div className="flex items-center justify-between text-xs font-bold text-slate-800">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>{t('googleAccount')}</span>
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                OAuth 2.0 Verified
              </span>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              Sign in securely with your Google account to save your birth details, Janma Rashi, Nakshatra, Tara Bala &amp; daily sacred reminders.
            </p>

            {authError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="font-semibold">{authError}</div>
                  {oauthConfig && !oauthConfig.configured && (
                    <div className="text-[11px] text-rose-800 space-y-1">
                      <div>
                        Add <code className="font-mono font-bold">GOOGLE_CLIENT_ID</code> and{' '}
                        <code className="font-mono font-bold">GOOGLE_CLIENT_SECRET</code> in your server environment variables, and add this Authorized Redirect URI in Google Cloud Console:
                      </div>
                      <div className="flex items-center gap-1.5 bg-white/90 px-2 py-1 rounded-lg border border-rose-200 font-mono text-[10px]">
                        <span className="truncate flex-1">{oauthConfig.redirectUri}</span>
                        <button
                          type="button"
                          onClick={handleCopyRedirectUri}
                          className="p-1 text-rose-700 hover:text-rose-950 shrink-0 cursor-pointer"
                          title="Copy Redirect URI"
                        >
                          {copiedRedirect ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleGoogleCloudOAuthSignIn}
                disabled={isSubmitting}
                className="w-full min-h-[48px] py-3.5 px-4 rounded-2xl bg-white hover:bg-slate-50 border-2 border-amber-400 hover:border-amber-500 text-slate-900 font-bold text-sm shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-3 cursor-pointer disabled:opacity-60"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>{isSubmitting ? 'Connecting to Google...' : 'Continue with Google'}</span>
              </button>

              {onContinueAsGuest && (
                <button
                  type="button"
                  onClick={() => {
                    onContinueAsGuest();
                    onClose();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-stone-700 text-xs font-semibold transition-colors cursor-pointer"
                >
                  {dismissLabel || 'Continue without Personalization (Daily Panchanga Only)'}
                </button>
              )}
            </div>
          </div>

          {/* Quick Switch Saved Google Accounts on Device */}
          {allProfiles.length > 0 && (
            <div className="pt-2 border-t border-amber-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-amber-700" />
                  <span>
                    {t('accountsOnDevice')} ({allProfiles.length})
                  </span>
                </span>
              </div>

              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {allProfiles.map((p) => {
                  const isActive =
                    currentProfile?.id === p.id && currentProfile.isLoggedIn !== false;

                  return (
                    <div
                      key={p.id}
                      className={`w-full p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2.5 ${
                        isActive
                          ? 'bg-amber-100/70 border-amber-400 text-amber-950 font-bold'
                          : 'bg-stone-50 hover:bg-amber-50/70 border-stone-200 text-slate-700'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleQuickSelectAccount(p)}
                        className="min-w-0 flex-1 text-left flex items-center gap-2.5 cursor-pointer"
                      >
                        <div className="w-7 h-7 rounded-full bg-amber-200 text-amber-900 font-bold text-xs flex items-center justify-center shrink-0">
                          {p.name ? p.name[0].toUpperCase() : 'D'}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate flex items-center gap-1.5">
                            <span className="truncate">{p.name || 'Devotee'}</span>
                            {(p.gmail || p.email) && (
                              <span className="text-[9px] bg-blue-100 text-blue-800 px-1 rounded font-normal shrink-0">
                                Google
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-stone-500 truncate">
                            {p.gmail || p.email || getLocalizedOccupationTitle(p.occupation, language)}
                            {p.birthDate ? ` · ${formatDateDDMMYYYY(p.birthDate)}` : ''}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isActive ? (
                          <Check className="w-4 h-4 text-amber-700 shrink-0" />
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleQuickSelectAccount(p)}
                            className="p-1 text-stone-400 hover:text-stone-700"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}

                        {onDeleteProfile && (
                          <button
                            type="button"
                            onClick={() => handleRemoveAccount(p.id)}
                            className="p-1 rounded-md text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title={t('removeAccount')}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
