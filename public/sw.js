/**
 * JyotirVeda AI - Offline App-Shell & Sacred Notification Service Worker (sw.js)
 * Handles complete offline caching (Stale-While-Revalidate / Cache-First for Vite bundles,
 * HTML, manifest, icon, and voice samples) plus background sacred festival notifications.
 */

const CACHE_NAME = 'jyotirveda-panchang-v2';
const NOTIFIED_CACHE_KEY = 'jyotirveda-sw-notified-v1';

const APP_SHELL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/assets/voice-samples/knf_09696_02117259523_51556912.wav',
  '/assets/voice-samples/mlf_01130_00265871390_e5ba1e1d.wav',
  '/assets/voice-samples/sent_10_87b7c87d.wav',
  '/assets/voice-samples/tef_09935_01765757183_a17010c5.wav',
];

// Keep an in-memory copy of synced reminders for background periodic checks
let syncedReminders = [];

async function precacheShellAndBuiltAssets() {
  const cache = await caches.open(CACHE_NAME);
  await Promise.allSettled(APP_SHELL_ASSETS.map((url) => cache.add(url)));

  // Inspect index.html so built hashed Vite JS/CSS bundles are cached right away
  try {
    const htmlRes = await fetch('/index.html', { cache: 'no-cache' });
    if (htmlRes && htmlRes.ok) {
      await cache.put('/index.html', htmlRes.clone());
      await cache.put('/', htmlRes.clone());
      const htmlText = await htmlRes.text();
      const assetMatches = htmlText.match(/\/assets\/[^"'\s)]+/g) || [];
      const uniqueAssets = Array.from(new Set(assetMatches));
      await Promise.allSettled(uniqueAssets.map((url) => cache.add(url)));
    }
  } catch (_err) {
    // Graceful no-op if already offline during install check
  }
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(precacheShellAndBuiltAssets());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      self.clients.claim(),
      caches.keys().then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (key !== CACHE_NAME && key !== NOTIFIED_CACHE_KEY) {
              return caches.delete(key);
            }
            return Promise.resolve();
          })
        )
      ),
    ])
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (!req || req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept /api/* calls; client offline fallbacks handle them immediately
  if (url.pathname.startsWith('/api/')) return;

  // 1. Navigation requests (HTML app shell) -> Stale-While-Revalidate / Instant Cache fallback
  if (req.mode === 'navigate' || url.pathname === '/' || url.pathname === '/index.html') {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached =
          (await cache.match('/index.html')) || (await cache.match('/'));

        const networkFetch = fetch(req)
          .then((networkRes) => {
            if (networkRes && networkRes.ok) {
              cache.put('/index.html', networkRes.clone());
              cache.put('/', networkRes.clone());
            }
            return networkRes;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    );
    return;
  }

  // 2. Vite JS/CSS bundles, manifest, SVG, and voice sample assets -> Cache-First + Revalidate
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(req);
      const revalidate = fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.ok) {
            cache.put(req, networkRes.clone());
          }
          return networkRes;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(revalidate);
        return cached;
      }

      const fresh = await revalidate;
      return fresh || new Response('Offline asset unavailable', { status: 503 });
    })
  );
});

/**
 * Helper to compute calendar days remaining until a YYYY-MM-DD date string (anchored at noon).
 */
function getDaysUntil(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return 9999;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 9999;

  const now = new Date();
  const todayNoon = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
  const targetNoon = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);

  return Math.round((targetNoon.getTime() - todayNoon.getTime()) / 86400000);
}

/**
 * Displays a local background notification via the ServiceWorkerRegistration API.
 */
async function displaySacredNotification(payload) {
  const title = payload.title || '🕉️ Sacred Panchanga Festival Alert';
  const options = {
    body:
      payload.body ||
      'Auspicious Vedic observance reminder. Open JyotirVeda for Sankalpa & Muhurta timings.',
    icon: payload.icon || '/icon.svg',
    badge: payload.badge || '/icon.svg',
    tag: payload.tag || `jyotirveda_${Date.now()}`,
    renotify: Boolean(payload.renotify),
    vibrate: [200, 100, 200],
    data: {
      url: payload.url || '/',
      dateStr: payload.dateStr || '',
      reminderId: payload.reminderId || '',
      tithiName: payload.tithiName || '',
    },
  };

  return self.registration.showNotification(title, options);
}

/**
 * Evaluates synced reminders inside the Service Worker for 1-day prior, 3-day prior,
 * or same-day sacred festival mornings.
 */
async function evaluateSyncedRemindersInSw() {
  if (!Array.isArray(syncedReminders) || syncedReminders.length === 0) return;

  for (const rem of syncedReminders) {
    if (!rem || rem.isCompleted) continue;
    const daysLeft = getDaysUntil(rem.dateStr);
    const intervals = Array.isArray(rem.notifyDaysBefore) ? rem.notifyDaysBefore : [1, 3];

    if (daysLeft === 0 || intervals.includes(daysLeft)) {
      const intervalText =
        daysLeft === 0
          ? 'Sacred Festival Morning is Today!'
          : daysLeft === 1
          ? 'Tomorrow (1 Day Prior Alert)'
          : `In ${daysLeft} Days (${daysLeft} Days Prior Alert)`;

      const tithiPart = rem.tithiName ? ` • Tithi: ${rem.tithiName}` : '';
      const notesPart = rem.notes ? `\nRitual Note: ${rem.notes}` : '';

      await displaySacredNotification({
        title: `🕉️ ${rem.title} — ${intervalText}`,
        body: `Date: ${rem.dateStr}${tithiPart}${notesPart}`,
        tag: `sw_reminder_${rem.id}_${daysLeft}`,
        dateStr: rem.dateStr,
        reminderId: rem.id,
        tithiName: rem.tithiName,
      });
    }
  }
}

// Listen for messages from the main application thread
self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || !data.type) return;

  if (data.type === 'SHOW_SACRED_NOTIFICATION') {
    event.waitUntil(displaySacredNotification(data.payload || {}));
  } else if (data.type === 'SYNC_REMINDERS') {
    syncedReminders = Array.isArray(data.reminders) ? data.reminders : [];
    if (data.evaluateNow) {
      event.waitUntil(evaluateSyncedRemindersInSw());
    }
  } else if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Handle Web Push payloads if triggered from push service
self.addEventListener('push', (event) => {
  let payload = {
    title: '🕉️ Sacred Festival Morning Alert',
    body: 'Check today’s Tithi, Nakshatra, and Shubha Muhurta in JyotirVeda.',
    tag: 'jyotirveda_push',
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch (_e) {
      payload.body = event.data.text() || payload.body;
    }
  }

  event.waitUntil(displaySacredNotification(payload));
});

// Handle Background Sync & Periodic Sync for sacred festival mornings
self.addEventListener('sync', (event) => {
  if (event.tag === 'jyotirveda-festival-sync') {
    event.waitUntil(evaluateSyncedRemindersInSw());
  }
});

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'jyotirveda-morning-panchang') {
    event.waitUntil(evaluateSyncedRemindersInSw());
  }
});

// Handle user clicking on the system notification
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const notifData = event.notification.data || {};
  const targetUrl = notifData.url || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          client.postMessage({
            type: 'NOTIFICATION_CLICKED',
            dateStr: notifData.dateStr,
            reminderId: notifData.reminderId,
            tithiName: notifData.tithiName,
          });
          return;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
