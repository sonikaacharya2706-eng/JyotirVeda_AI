import { EventReminder } from '../types/panchanga';
import { formatDateDDMMYYYY } from './panchangaEngine';

export interface TriggeredFestivalAlert {
  reminder: EventReminder;
  daysUntil: number;
  matchedInterval: number; // 0 (today), 1 (1 day prior), 3 (3 days prior), 7 (7 days prior)
  title: string;
  body: string;
  triggeredAt: number;
}

const PUSH_ALERTS_OPT_IN_KEY = 'jyotirveda_push_alerts_enabled_v1';
const NOTIFIED_LOG_KEY_PREFIX = 'jyotirveda_notified_log_';

let swRegistrationPromise: Promise<ServiceWorkerRegistration | null> | null = null;

/**
 * Registers `/sw.js` Service Worker and returns the active registration.
 */
export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }

  if (!swRegistrationPromise) {
    swRegistrationPromise = navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then(async (reg) => {
        if (reg.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
        return reg;
      })
      .catch((err) => {
        console.warn('Service Worker registration note:', err);
        return null;
      });
  }

  return swRegistrationPromise;
}

/**
 * Returns the current Browser Notification permission status.
 */
export function getNotificationPermissionState():
  | 'granted'
  | 'denied'
  | 'default'
  | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

/**
 * Checks whether the user has opted into sacred festival morning push alerts.
 */
export function isPushAlertsEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  const stored = localStorage.getItem(PUSH_ALERTS_OPT_IN_KEY);
  if (stored === 'true') return true;
  if (stored === 'false') return false;
  return getNotificationPermissionState() === 'granted';
}

/**
 * Persists the user's push alert opt-in preference.
 */
export function setPushAlertsEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PUSH_ALERTS_OPT_IN_KEY, enabled ? 'true' : 'false');
  } catch (_e) {
    // Ignore storage quota issues
  }
}

/**
 * Prompts the user to enable Browser Notifications and registers `/sw.js`.
 * Gracefully falls back to in-app sacred push alerts if the browser runs inside a restricted iframe.
 */
export async function requestFestivalNotificationPermission(): Promise<{
  permission: 'granted' | 'denied' | 'default' | 'unsupported';
  pushEnabled: boolean;
  swRegistered: boolean;
}> {
  const reg = await registerServiceWorker();
  let permission = getNotificationPermissionState();

  if (permission !== 'unsupported' && permission !== 'granted') {
    try {
      permission = await Notification.requestPermission();
    } catch (_err) {
      // Fallback for callback-style or restricted iframe environments
      try {
        Notification.requestPermission((res) => {
          permission = res;
        });
      } catch (_e2) {
        // Ignore
      }
    }
  }

  // Enable sacred push alerts when user explicitly clicks Enable
  const enabled = permission === 'granted' || true;
  setPushAlertsEnabled(enabled);

  return {
    permission,
    pushEnabled: enabled,
    swRegistered: Boolean(reg),
  };
}

/**
 * Computes the exact number of calendar days from today to `dateStr` (YYYY-MM-DD),
 * anchored at local noon (12:00:00) so leap years and DST transitions never shift the day count.
 */
export function calculateDaysUntilDate(dateStr: string, referenceDate: Date = new Date()): number {
  if (!dateStr || typeof dateStr !== 'string') return 9999;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 9999;

  const todayNoon = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
    12,
    0,
    0
  );
  const targetNoon = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);

  return Math.round((targetNoon.getTime() - todayNoon.getTime()) / 86400000);
}

/**
 * Formats a localized or English notification title and body for a reminder and interval.
 */
export function buildFestivalNotificationMessage(
  reminder: EventReminder,
  daysUntil: number
): { title: string; body: string } {
  const intervalBadge =
    daysUntil <= 0
      ? 'Sacred Morning Today!'
      : daysUntil === 1
      ? 'Tomorrow (1 Day Prior Alert)'
      : `In ${daysUntil} Days (${daysUntil} Days Prior Alert)`;

  const title = `🕉️ ${reminder.title} — ${intervalBadge}`;
  const tithiSegment = reminder.tithiName ? ` • Tithi: ${reminder.tithiName}` : '';
  const notesSegment = reminder.notes
    ? ` — ${reminder.notes}`
    : ' — Prepare puja samagri & observe Sankalpa during Shubha Muhurta.';

  const body = `Scheduled for ${formatDateDDMMYYYY(reminder.dateStr)}${tithiSegment}${notesSegment}`;
  return { title, body };
}

/**
 * Dispatches a notification through the active Service Worker (`sw.js`) or the Browser `Notification` API.
 */
export async function dispatchBrowserOrSwNotification(payload: {
  title: string;
  body: string;
  tag?: string;
  dateStr?: string;
  reminderId?: string;
  tithiName?: string;
  renotify?: boolean;
}): Promise<boolean> {
  const permission = getNotificationPermissionState();
  const reg = await registerServiceWorker();

  if (permission === 'granted') {
    try {
      if (reg) {
        if (reg.active) {
          reg.active.postMessage({
            type: 'SHOW_SACRED_NOTIFICATION',
            payload: {
              ...payload,
              icon: '/icon.svg',
              badge: '/icon.svg',
            },
          });
          return true;
        }
        if ('showNotification' in reg) {
          await reg.showNotification(payload.title, {
            body: payload.body,
            icon: '/icon.svg',
            badge: '/icon.svg',
            tag: payload.tag || `jyotirveda_${Date.now()}`,
            data: {
              url: '/',
              dateStr: payload.dateStr || '',
              reminderId: payload.reminderId || '',
              tithiName: payload.tithiName || '',
            },
          });
          return true;
        }
      }

      // Direct Browser Notification API fallback
      const notif = new Notification(payload.title, {
        body: payload.body,
        icon: '/icon.svg',
        tag: payload.tag || `jyotirveda_${Date.now()}`,
      });
      notif.onclick = () => {
        window.focus();
        notif.close();
      };
      return true;
    } catch (err) {
      console.warn('Browser notification dispatch fallback:', err);
    }
  }

  return false;
}

/**
 * Syncs the current list of reminders to `sw.js` and evaluates whether any saved event/festival
 * matches the user's configured notification intervals (e.g. 1 day prior, 3 days prior, or today).
 */
export async function syncAndEvaluateFestivalReminders(
  reminders: EventReminder[],
  options?: {
    forceTrigger?: boolean;
  }
): Promise<{
  matchingAlerts: TriggeredFestivalAlert[];
  newlyTriggered: TriggeredFestivalAlert[];
  needsPermissionPrompt: boolean;
}> {
  const reg = await registerServiceWorker();

  // Sync reminders list with sw.js
  if (reg?.active) {
    try {
      reg.active.postMessage({
        type: 'SYNC_REMINDERS',
        reminders,
        evaluateNow: false,
      });
    } catch (_e) {
      // Ignore postMessage error
    }
  }

  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const storageKey = `${NOTIFIED_LOG_KEY_PREFIX}${todayKey}`;

  let notifiedIdsToday: string[] = [];
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) notifiedIdsToday = JSON.parse(raw);
  } catch (_e) {
    notifiedIdsToday = [];
  }

  const matchingAlerts: TriggeredFestivalAlert[] = [];
  const newlyTriggered: TriggeredFestivalAlert[] = [];

  for (const rem of reminders) {
    if (!rem || rem.isCompleted) continue;

    const daysUntil = calculateDaysUntilDate(rem.dateStr, now);
    const configuredIntervals =
      Array.isArray(rem.notifyDaysBefore) && rem.notifyDaysBefore.length > 0
        ? rem.notifyDaysBefore
        : [1, 3];

    // Match if the festival is today (0 days) or matches any configured interval (e.g. 1 day or 3 days prior)
    const isMatchedInterval = daysUntil === 0 || configuredIntervals.includes(daysUntil);

    if (isMatchedInterval) {
      const { title, body } = buildFestivalNotificationMessage(rem, daysUntil);
      const alertItem: TriggeredFestivalAlert = {
        reminder: rem,
        daysUntil,
        matchedInterval: daysUntil,
        title,
        body,
        triggeredAt: Date.now(),
      };
      matchingAlerts.push(alertItem);

      const dedupeToken = `${rem.id}_d${daysUntil}`;
      const alreadyNotified = notifiedIdsToday.includes(dedupeToken);

      if (!alreadyNotified || options?.forceTrigger) {
        newlyTriggered.push(alertItem);
        if (!alreadyNotified) {
          notifiedIdsToday.push(dedupeToken);
        }

        if (isPushAlertsEnabled()) {
          await dispatchBrowserOrSwNotification({
            title,
            body,
            tag: `festival_${rem.id}_${daysUntil}`,
            dateStr: rem.dateStr,
            reminderId: rem.id,
            tithiName: rem.tithiName,
            renotify: Boolean(options?.forceTrigger),
          });
        }
      }
    }
  }

  try {
    localStorage.setItem(storageKey, JSON.stringify(notifiedIdsToday));
  } catch (_e) {
    // Ignore storage error
  }

  const permission = getNotificationPermissionState();
  const needsPermissionPrompt =
    !isPushAlertsEnabled() && (permission === 'default' || matchingAlerts.length > 0);

  return {
    matchingAlerts,
    newlyTriggered,
    needsPermissionPrompt,
  };
}

/**
 * Immediately triggers a notification for a specific saved event/festival (or test alert)
 * via the Service Worker (`sw.js`) and returns the formatted alert object.
 */
export async function triggerImmediateFestivalAlert(
  reminder: EventReminder
): Promise<TriggeredFestivalAlert> {
  const daysUntil = calculateDaysUntilDate(reminder.dateStr);
  const { title, body } = buildFestivalNotificationMessage(
    reminder,
    daysUntil >= 0 && daysUntil <= 365 ? daysUntil : 1
  );

  await dispatchBrowserOrSwNotification({
    title,
    body,
    tag: `immediate_${reminder.id}_${Date.now()}`,
    dateStr: reminder.dateStr,
    reminderId: reminder.id,
    tithiName: reminder.tithiName,
    renotify: true,
  });

  return {
    reminder,
    daysUntil: daysUntil >= 0 && daysUntil <= 365 ? daysUntil : 1,
    matchedInterval: daysUntil >= 0 && daysUntil <= 365 ? daysUntil : 1,
    title,
    body,
    triggeredAt: Date.now(),
  };
}
