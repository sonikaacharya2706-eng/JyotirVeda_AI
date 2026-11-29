/**
 * JyotirVeda AI - Sacred Panchanga & Festival Notification Service Worker (sw.js)
 * Handles background push notifications, scheduled 1-day / 3-day prior festival alerts,
 * and offline asset caching.
 */

const CACHE_NAME = 'jyotirveda-panchang-v1';
const NOTIFIED_CACHE_KEY = 'jyotirveda-sw-notified-v1';

// Keep an in-memory copy of synced reminders for background periodic checks
let syncedReminders = [];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(['/', '/index.html', '/icon.svg']).catch(() => {
        // Non-blocking if individual asset fails in dev mode
      });
    })
  );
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
