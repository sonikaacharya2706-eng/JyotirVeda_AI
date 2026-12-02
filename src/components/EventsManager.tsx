import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  Plus,
  Calendar,
  Trash2,
  CheckCircle2,
  Circle,
  Filter,
  Briefcase,
  Heart,
  User,
  Download,
  AlertCircle,
  Sparkles,
  Bell,
  BellRing,
  Check,
  X,
} from 'lucide-react';
import { EventReminder, UserRole } from '../types/panchanga';
import { AppRoomDatabase } from '../db/room/AppDatabase';
import { exportRemindersToPDF } from '../utils/pdfExport';
import { formatDateDDMMYYYY } from '../utils/panchangaEngine';
import {
  SupportedLanguage,
  getTranslation,
  getLocalizedSpecialEvent,
  getLocalizedTithiName,
} from '../utils/translations';
import {
  registerServiceWorker,
  getNotificationPermissionState,
  isPushAlertsEnabled,
  requestFestivalNotificationPermission,
  calculateDaysUntilDate,
  syncAndEvaluateFestivalReminders,
  triggerImmediateFestivalAlert,
  TriggeredFestivalAlert,
} from '../utils/notificationService';

interface EventsManagerProps {
  userRole: UserRole;
  language?: SupportedLanguage;
  prefillDate?: string;
  prefillTithi?: string;
  onClearPrefill?: () => void;
}

export const EventsManager: React.FC<EventsManagerProps> = ({
  userRole,
  language = 'en',
  prefillDate,
  prefillTithi,
  onClearPrefill,
}) => {
  const t = (k: string) => getTranslation(language, k);
  const [reminders, setReminders] = useState<EventReminder[]>([]);
  const [isAdding, setIsAdding] = useState(Boolean(prefillDate));
  const [title, setTitle] = useState('');
  const [dateStr, setDateStr] = useState(prefillDate || '');
  const [tithiName, setTithiName] = useState(prefillTithi || '');
  const [category, setCategory] = useState<EventReminder['category']>(
    userRole === 'business' ? 'business_deal' : userRole === 'marriage' ? 'wedding_prep' : 'vrat'
  );
  const [notifyDays, setNotifyDays] = useState<number[]>([1, 3]);
  const [notes, setNotes] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'festival' | 'vrat' | 'business_deal' | 'wedding_prep' | 'family_ritual'>('all');

  // Browser Notification & Service Worker (sw.js) state
  const [pushEnabled, setPushEnabled] = useState<boolean>(() => isPushAlertsEnabled());
  const [permissionState, setPermissionState] = useState<string>(() => getNotificationPermissionState());
  const [swActive, setSwActive] = useState<boolean>(false);
  const [activeAlerts, setActiveAlerts] = useState<TriggeredFestivalAlert[]>([]);
  const [showPushPromptBanner, setShowPushPromptBanner] = useState<boolean>(false);
  const [lastTriggeredBanner, setLastTriggeredBanner] = useState<string | null>(null);

  const roomDb = AppRoomDatabase.getInstance();

  const loadReminders = async () => {
    const entities = await roomDb.eventReminderDao.getAll();
    const domainReminders = entities.map((e) => roomDb.eventReminderDao.toDomain(e));
    setReminders(domainReminders);

    // Sync with sw.js and check if any saved event matches 1-day or 3-day prior intervals
    const evalResult = await syncAndEvaluateFestivalReminders(domainReminders);
    setActiveAlerts(evalResult.matchingAlerts);
    if (evalResult.needsPermissionPrompt) {
      setShowPushPromptBanner(true);
    }
  };

  useEffect(() => {
    registerServiceWorker().then((reg) => {
      setSwActive(Boolean(reg));
    });
    loadReminders();
    const unsubscribe = roomDb.subscribe(loadReminders);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (prefillDate) {
      setDateStr(prefillDate);
      if (prefillTithi) setTithiName(prefillTithi);
      setIsAdding(true);
    }
  }, [prefillDate, prefillTithi]);

  const handleEnablePushAlerts = async () => {
    const res = await requestFestivalNotificationPermission();
    setPermissionState(res.permission);
    setPushEnabled(res.pushEnabled);
    setSwActive(res.swRegistered);
    setShowPushPromptBanner(false);

    // Immediately evaluate existing reminders and fire any 1-day / 3-day prior alerts
    const evalRes = await syncAndEvaluateFestivalReminders(reminders, { forceTrigger: true });
    setActiveAlerts(evalRes.matchingAlerts);
    if (evalRes.matchingAlerts.length > 0) {
      setLastTriggeredBanner(
        `🔔 Sacred Morning Alert triggered for ${evalRes.matchingAlerts[0].reminder.title}!`
      );
    } else {
      // Trigger a welcome sacred morning confirmation alert via sw.js
      const sampleReminder: EventReminder = {
        id: 'welcome_sacred_alert',
        title: 'Sacred Festival Morning Push Alerts Enabled',
        dateStr: new Date().toISOString().split('T')[0],
        tithiName: 'Shubha Muhurta & Vrata Alerts (1d & 3d Prior)',
        category: 'festival',
        notifyDaysBefore: [1, 3],
        notes: 'Background notifications via sw.js are active for your saved festivals and vrats.',
        isCompleted: false,
        createdAt: new Date().toISOString(),
      };
      await triggerImmediateFestivalAlert(sampleReminder);
      setLastTriggeredBanner(
        '🔔 Sacred Festival Morning Push Alerts enabled! You will be notified 1 day and 3 days prior to saved events.'
      );
    }
  };

  const handleTriggerAlertNow = async (rem: EventReminder) => {
    if (!pushEnabled) {
      await handleEnablePushAlerts();
    }
    const triggered = await triggerImmediateFestivalAlert(rem);
    setLastTriggeredBanner(`${triggered.title} — ${triggered.body}`);
  };

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !dateStr) return;

    const chosenIntervals = notifyDays.length > 0 ? notifyDays : [1, 3];
    const newReminder: EventReminder = {
      id: `rem_${Date.now()}`,
      title: title.trim(),
      dateStr,
      tithiName: tithiName.trim() || undefined,
      category,
      notifyDaysBefore: chosenIntervals,
      notes: notes.trim() || undefined,
      isCompleted: false,
      createdAt: new Date().toISOString(),
    };

    await roomDb.eventReminderDao.insert(roomDb.eventReminderDao.toEntity(newReminder));
    roomDb.notifyListeners();

    const daysUntil = calculateDaysUntilDate(newReminder.dateStr);
    const matchesConfiguredInterval =
      daysUntil === 0 || chosenIntervals.includes(daysUntil);

    if (!pushEnabled) {
      setShowPushPromptBanner(true);
    }

    if (matchesConfiguredInterval) {
      if (pushEnabled) {
        const triggered = await triggerImmediateFestivalAlert(newReminder);
        setLastTriggeredBanner(`${triggered.title} — ${triggered.body}`);
      } else {
        setLastTriggeredBanner(
          `⏰ "${newReminder.title}" matches your ${
            daysUntil === 0 ? 'Sacred Morning Today' : `${daysUntil}-Day Prior`
          } alert interval! Enable push alerts above to receive background notifications.`
        );
      }
    }

    setTitle('');
    setDateStr('');
    setTithiName('');
    setNotes('');
    setIsAdding(false);
    onClearPrefill?.();
  };

  const handleToggleComplete = async (reminder: EventReminder) => {
    const updated = { ...reminder, isCompleted: !reminder.isCompleted };
    await roomDb.eventReminderDao.update(roomDb.eventReminderDao.toEntity(updated));
    roomDb.notifyListeners();
  };

  const handleDelete = async (id: string) => {
    await roomDb.eventReminderDao.delete(id);
    roomDb.notifyListeners();
  };

  const toggleDayNotify = (days: number) => {
    if (notifyDays.includes(days)) {
      setNotifyDays(notifyDays.filter((d) => d !== days));
    } else {
      setNotifyDays([...notifyDays, days].sort((a, b) => a - b));
    }
  };

  const handleExportPDF = () => {
    if (reminders.length === 0) return;
    exportRemindersToPDF(reminders, userRole);
  };

  const filteredReminders = reminders.filter((r) => {
    if (selectedFilter === 'all') return true;
    return r.category === selectedFilter;
  });

  const UPCOMING_FESTIVALS_PRESETS = [
    { title: 'Ekadashi Vrata Sankalpa', category: 'vrat' as const, tithi: 'Shukla Ekadashi', daysAhead: 1, notes: 'Sacred 1-Day Prior Alert: Observe fasting from sunrise and recite Vishnu Sahasranama.' },
    { title: 'Pradosham Shiva Abhishekam', category: 'vrat' as const, tithi: 'Trayodashi', daysAhead: 3, notes: 'Sacred 3-Days Prior Alert: Prepare Bilva leaves and panchamrita for twilight Shiva puja.' },
    { title: 'Vijaya Dashami (Dussehra)', category: 'festival' as const, tithi: 'Shukla Dashami', daysAhead: 12, notes: 'Auspicious for beginning new ventures, vehicle puja, and learning.' },
    { title: 'Sharad Purnima', category: 'festival' as const, tithi: 'Purnima', daysAhead: 17, notes: 'Night under moonlight; preparing kheer prasadam; Chandra worship.' },
    { title: 'Dhanteras (Dhanatrayodashi)', category: 'business_deal' as const, tithi: 'Krishna Trayodashi', daysAhead: 30, notes: 'Kubera & Dhanvantari puja; supreme window for purchasing gold and vessels.' },
    { title: 'Deepavali Maha Lakshmi Puja', category: 'festival' as const, tithi: 'Amavasya', daysAhead: 32, notes: 'Chopda Pujan (business ledgers); lighting 108 ghee lamps.' },
  ];

  const handleAddPreset = async (preset: typeof UPCOMING_FESTIVALS_PRESETS[0]) => {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + preset.daysAhead);
    const presetDateStr = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}-${String(targetDate.getDate()).padStart(2, '0')}`;

    const newReminder: EventReminder = {
      id: `preset_${Date.now()}_${preset.daysAhead}`,
      title: preset.title,
      dateStr: presetDateStr,
      tithiName: preset.tithi,
      category: preset.category,
      notifyDaysBefore: [1, 3, 7],
      notes: preset.notes,
      isCompleted: false,
      createdAt: new Date().toISOString(),
    };

    await roomDb.eventReminderDao.insert(roomDb.eventReminderDao.toEntity(newReminder));
    roomDb.notifyListeners();

    const daysUntil = calculateDaysUntilDate(newReminder.dateStr);
    if (!pushEnabled) {
      setShowPushPromptBanner(true);
    }
    if (daysUntil === 0 || [1, 3, 7].includes(daysUntil)) {
      if (pushEnabled) {
        const triggered = await triggerImmediateFestivalAlert(newReminder);
        setLastTriggeredBanner(`${triggered.title} — ${triggered.body}`);
      } else {
        setLastTriggeredBanner(
          `⏰ "${newReminder.title}" is in ${daysUntil} day(s) — matching your ${daysUntil}-Day Prior notification interval! Click "Enable Sacred Morning Push Alerts" to activate browser notifications.`
        );
      }
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-stone-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 uppercase tracking-wider mb-1">
            <CalendarCheck className="w-4 h-4" />
            <span>{t('reminders')}</span>
            {swActive && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold normal-case">
                <BellRing className="w-3 h-3 text-emerald-600" />
                <span>sw.js Push Worker Ready</span>
              </span>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 tracking-tight">
            {t('reminders')}
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            {t('remindersSubtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleEnablePushAlerts}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              pushEnabled
                ? 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100'
                : 'bg-amber-100 text-amber-950 border-amber-400 hover:bg-amber-200 animate-pulse'
            }`}
          >
            {pushEnabled ? (
              <>
                <BellRing className="w-3.5 h-3.5 text-emerald-700" />
                <span>
                  {language === 'kn'
                    ? 'ಪುಶ್ ಎಚ್ಚರಿಕೆಗಳು ಸಕ್ರಿಯ (1d / 3d)'
                    : 'Morning Push Alerts Active (1d & 3d Prior)'}
                </span>
              </>
            ) : (
              <>
                <Bell className="w-3.5 h-3.5 text-amber-800" />
                <span>
                  {language === 'kn'
                    ? 'ಹಬ್ಬದ ಬೆಳಗಿನ ಪುಶ್ ಎಚ್ಚರಿಕೆ ಸಕ್ರಿಯಗೊಳಿಸಿ'
                    : 'Enable Sacred Morning Push Alerts'}
                </span>
              </>
            )}
          </button>

          {reminders.length > 0 && (
            <button
              onClick={handleExportPDF}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 transition-colors cursor-pointer"
              title="Export all sacred reminders and vrats to PDF"
            >
              <Download className="w-3.5 h-3.5 text-amber-700" />
              <span>{t('exportPDF')}</span>
            </button>
          )}

          <button
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{isAdding ? t('cancel') : t('addReminder')}</span>
          </button>
        </div>
      </div>

      {/* Prompt Banner to Enable Browser Push Notifications for Sacred Festival Mornings */}
      {(!pushEnabled || showPushPromptBanner) && (
        <div className="bg-gradient-to-r from-amber-900 via-amber-800 to-orange-900 text-white rounded-2xl p-4 sm:p-5 border border-amber-400/50 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-300/30 shrink-0">
              <BellRing className="w-5 h-5 text-amber-200" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-sm sm:text-base text-amber-100">
                {language === 'kn'
                  ? 'ಪವಿತ್ರ ಹಬ್ಬಗಳ ಬೆಳಗಿನ ಪುಶ್ ಎಚ್ಚರಿಕೆಗಳನ್ನು ಸಕ್ರಿಯಗೊಳಿಸಿ'
                  : 'Enable Push Alerts for Sacred Festival Mornings (1 Day & 3 Days Prior)'}
              </h3>
              <p className="text-xs text-amber-200/90 mt-0.5 max-w-2xl">
                {language === 'kn'
                  ? 'ನೀವು ಉಳಿಸಿದ ಹಬ್ಬ, ಏಕಾದಶಿ ಅಥವಾ ಮುಹೂರ್ತಕ್ಕೆ ೧ ದಿನ ಮತ್ತು ೩ ದಿನಗಳ ಮೊದಲು ಬ್ರೌಸರ್ ನೋಟಿಫಿಕೇಶನ್ ಪಡೆಯಿರಿ.'
                  : 'Receive automatic local background notifications via Service Worker (sw.js) 1 day or 3 days prior to saved Ekadashi Vrats, Pradosham, and Shubha Muhurtas.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleEnablePushAlerts}
              className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs shadow-sm transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{language === 'kn' ? 'ಈಗ ಸಕ್ರಿಯಗೊಳಿಸಿ' : 'Enable Push Alerts'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPushPromptBanner(false)}
              className="p-1.5 rounded-lg text-amber-200 hover:text-white hover:bg-white/10"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Live Triggered Notification Feedback Toast */}
      {lastTriggeredBanner && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-950 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs font-medium shadow-2xs animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <BellRing className="w-4 h-4 text-emerald-700 shrink-0 animate-bounce" />
            <span>{lastTriggeredBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setLastTriggeredBanner(null)}
            className="p-1 text-emerald-700 hover:text-emerald-950 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Active Matching 1-Day / 3-Day Prior Festival Alerts Strip */}
      {activeAlerts.length > 0 && (
        <div className="bg-amber-50/90 border border-amber-300 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-950 uppercase tracking-wider">
              <BellRing className="w-4 h-4 text-amber-700" />
              <span>
                {language === 'kn'
                  ? `ಸಕ್ರಿಯ ಹಬ್ಬದ ಎಚ್ಚರಿಕೆಗಳು (${activeAlerts.length})`
                  : `Active Interval Alerts Matching 1-Day / 3-Day Prior (${activeAlerts.length})`}
              </span>
            </div>
            <span className="text-[10px] font-semibold text-amber-800 bg-amber-200/70 px-2 py-0.5 rounded-full">
              {permissionState === 'granted' ? 'Browser Push + sw.js Active' : 'Local Alert Active'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {activeAlerts.map((alert) => (
              <div
                key={`${alert.reminder.id}_${alert.matchedInterval}`}
                className="p-3 rounded-xl bg-white border border-amber-200 flex items-center justify-between gap-2 shadow-2xs"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-stone-900 truncate">{alert.title}</div>
                  <div className="text-[11px] text-stone-600 truncate">{alert.body}</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleTriggerAlertNow(alert.reminder)}
                  className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px] font-bold shrink-0 cursor-pointer"
                >
                  🔔 Notify
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Reminder Form */}
      {isAdding && (
        <form onSubmit={handleAddReminder} className="bg-amber-50/70 rounded-2xl p-5 sm:p-6 border border-amber-200 space-y-4 animate-in fade-in">
          <div className="font-serif font-bold text-base text-stone-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>{t('addCustomReminder')}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                {language === 'kn' ? 'ಕಾರ್ಯಕ್ರಮ / ಹಬ್ಬದ ಹೆಸರು *' : language === 'hi' ? 'कार्यक्रम / उत्सव का नाम *' : language === 'ta' ? 'நிகழ்வு / திருவிழா பெயர் *' : language === 'te' ? 'కార్యక్రమం / పండుగ పేరు *' : language === 'ml' ? 'പരിപാടി / ഉത്സവത്തിന്റെ പേര് *' : language === 'sa' ? 'कार्यक्रमस्य नाम *' : 'Event / Milestone Title *'}
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={language === 'kn' ? 'ಉದಾ: ಏಕಾದಶಿ ವ್ರತ, ವ್ಯಾಪಾರ ಒಪ್ಪಂದ' : language === 'hi' ? 'उदा: एकादशी व्रत, व्यापार अनुबंध' : 'e.g. Ekadashi Fast, Signing Deal, Ring Ceremony'}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-amber-500 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                {language === 'kn' ? 'ಕ್ಯಾಲೆಂಡರ್ ದಿನಾಂಕ *' : language === 'hi' ? 'कैलेंडर दिनांक *' : language === 'ta' ? 'நாட்காட்டி தேதி *' : language === 'te' ? 'క్యాలెండర్ తేదీ *' : language === 'ml' ? 'കലണ്ടർ തീയതി *' : language === 'sa' ? 'दिनदर्शिका-दिनांकः *' : 'Calendar Date *'}
              </label>
              <input
                type="date"
                required
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-amber-500 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                {t('tithi')} ({language === 'kn' ? 'ಐಚ್ಛಿಕ' : language === 'hi' ? 'ऐच्छिक' : language === 'ta' ? 'விருப்பத்திற்குரிய' : language === 'te' ? 'ఐచ్ఛికం' : language === 'ml' ? 'ഐച്ഛികം' : language === 'sa' ? 'ऐच्छिकम्' : 'Optional'})
              </label>
              <input
                type="text"
                value={tithiName}
                onChange={(e) => setTithiName(e.target.value)}
                placeholder={language === 'kn' ? 'ಉದಾ: ಶುಕ್ಲ ನವಮಿ / ಹುಣ್ಣಿಮೆ' : language === 'hi' ? 'उदा: शुक्ल नवमी / पूर्णिमा' : 'e.g. Shukla Navami / Purnima'}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-amber-500 bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                {language === 'kn' ? 'ವರ್ಗ' : language === 'hi' ? 'श्रेणी' : language === 'ta' ? 'வகை' : language === 'te' ? 'వర్గం' : language === 'ml' ? 'വിഭാഗം' : language === 'sa' ? 'वर्गः' : 'Category'}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventReminder['category'])}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-amber-500 bg-white"
              >
                <option value="festival">{language === 'kn' ? 'ಹಬ್ಬ / ಉತ್ಸವ' : language === 'hi' ? 'उत्सव / त्योहार' : language === 'ta' ? 'திருவிழா' : language === 'te' ? 'పండుగ / ఉత్సవం' : language === 'ml' ? 'ഉത്സവം' : language === 'sa' ? 'उत्सवः' : 'Festival (Utsava)'}</option>
                <option value="vrat">{language === 'kn' ? 'ವ್ರತ / ಉಪವಾಸ' : language === 'hi' ? 'व्रत / उपवास' : language === 'ta' ? 'விரதம்' : language === 'te' ? 'వ్రతం / ఉపవాసం' : language === 'ml' ? 'വ്രതം' : language === 'sa' ? 'व्रतम् / उपवासಃ' : 'Vrat / Fasting (Upavasa)'}</option>
                <option value="business_deal">{language === 'kn' ? 'ವ್ಯಾಪಾರ ಮುಹೂರ್ತ' : language === 'hi' ? 'व्यापार मुहूर्त' : language === 'ta' ? 'வணிக முகூர்த்தம்' : language === 'te' ? 'వ్యాపార ముహూర్తం' : language === 'ml' ? 'വ്യാപാര മുഹൂർത്തം' : language === 'sa' ? 'वाणिज्यमुहूर्तः' : 'Business / Trade Muhurta'}</option>
                <option value="wedding_prep">{language === 'kn' ? 'ವಿವಾಹ ಸಿದ್ಧತೆ' : language === 'hi' ? 'विवाह तैयारी' : language === 'ta' ? 'திருமண ஏற்பாடு' : language === 'te' ? 'వివాహ సన్నాహాలు' : language === 'ml' ? 'വിവാഹ ഒരുക്കം' : language === 'sa' ? 'विवाहसन्नाहः' : 'Marriage / Matrimonial Prep'}</option>
                <option value="family_ritual">{language === 'kn' ? 'ಕುಟುಂಬ ಪೂಜೆ / ಶ್ರಾದ್ಧ' : language === 'hi' ? 'पारिवारिक पूजा / श्राद्ध' : language === 'ta' ? 'குடும்ப பூஜை' : language === 'te' ? 'కుటుంబ పూజ / శ్రాద్ధం' : language === 'ml' ? 'കുടുംബ പൂജ' : language === 'sa' ? 'पारिवारिकपूजा / श्राद्धम्' : 'Family Ritual (Shraddha / Puja)'}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                {language === 'kn' ? 'ಮುಂಚಿತ ಎಚ್ಚರಿಕೆ ದಿನಗಳು' : language === 'hi' ? 'अग्रिम स्मरण अंतराल' : language === 'ta' ? 'முன்னறிவிப்பு நாட்கள்' : language === 'te' ? 'ముందస్తు హెచ్చరిక రోజులు' : language === 'ml' ? 'മുൻകൂട്ടി അറിയിക്കുന്ന ദിവസങ്ങൾ' : language === 'sa' ? 'पूर्वसूचनादिनानि' : 'Advance Reminder Intervals'}
              </label>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                {[
                  { days: 1, label: language === 'kn' ? '೧ ದಿನ ಮುಂಚೆ' : language === 'hi' ? '१ दिन पूर्व' : language === 'ta' ? '1 நாள் முன்' : language === 'te' ? '1 రోజు ముందు' : language === 'ml' ? '1 ദിവസം മുമ്പ്' : language === 'sa' ? '१ दिनं पूर्वम्' : '1 Day Prior' },
                  { days: 3, label: language === 'kn' ? '೩ ದಿನ ಮುಂಚೆ' : language === 'hi' ? '३ दिन पूर्व' : language === 'ta' ? '3 நாட்கள் முன்' : language === 'te' ? '3 రోజులు ముందు' : language === 'ml' ? '3 ദിവസം മുമ്പ്' : language === 'sa' ? '३ दिनानि पूर्वम्' : '3 Days Prior' },
                  { days: 7, label: language === 'kn' ? '೭ ದಿನ ಮುಂಚೆ' : language === 'hi' ? '७ दिन पूर्व' : language === 'ta' ? '7 நாட்கள் முன்' : language === 'te' ? '7 రోజులు ముందు' : language === 'ml' ? '7 ദിവസം മുമ്പ്' : language === 'sa' ? '७ दिनानि पूर्वम्' : '7 Days Prior' },
                ].map((item) => (
                  <button
                    type="button"
                    key={item.days}
                    onClick={() => toggleDayNotify(item.days)}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors ${
                      notifyDays.includes(item.days)
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
              {language === 'kn' ? 'ವಿಶೇಷ ಸೂಚನೆಗಳು ಅಥವಾ ಸಾಮಗ್ರಿ' : language === 'hi' ? 'विशेष निर्देश अथवा सामग्री' : language === 'ta' ? 'சிறப்பு குறிப்புகள் அல்லது பொருட்கள்' : language === 'te' ? 'ప్రత్యేక సూచనలు లేదా సామగ్రి' : language === 'ml' ? 'പ്രത്യേക നിർദ്ദേശങ്ങൾ അല്ലെങ്കിൽ സാധനങ്ങൾ' : language === 'sa' ? 'विशेषादेशाः सामग्री वा' : 'Ritual Notes, Samagri, or Special Instructions'}
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={language === 'kn' ? 'ಉದಾ: ಸಂಜೆಯವರೆಗೆ ಕಠಿಣ ಉಪವಾಸ; ೨೧ ತುಳಸಿ ದಳಗಳು' : language === 'hi' ? 'उदा: सायंकाल तक निर्जला व्रत; २१ तुलसी पत्र' : 'e.g. Fast strictly until evening; arrange 21 Tulasi leaves and pure ghee'}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-amber-500 bg-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:text-stone-900"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-xs"
            >
              {language === 'kn' ? 'ಉಳಿಸಿ' : language === 'hi' ? 'सुरक्षित करें' : language === 'ta' ? 'சேமிக்க' : language === 'te' ? 'సేవ్ చేయండి' : language === 'ml' ? 'സൂക്ഷിക്കുക' : language === 'sa' ? 'संरक्षतु' : 'Save Reminder'}
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <span className="text-stone-400 font-semibold px-2 uppercase tracking-wider text-[10px]">
          {language === 'kn' ? 'ಫಿಲ್ಟರ್:' : language === 'hi' ? 'फ़िल्टर:' : language === 'ta' ? 'வடிகட்டி:' : language === 'te' ? 'ఫిల్టర్:' : language === 'ml' ? 'ഫിൽട്ടർ:' : language === 'sa' ? 'शोधनम्:' : 'Filter:'}
        </span>
        {[
          { id: 'all', label: language === 'kn' ? 'ಎಲ್ಲಾ ಜ್ಞಾಪನೆಗಳು' : language === 'hi' ? 'सभी स्मरण' : language === 'ta' ? 'அனைத்தும்' : language === 'te' ? 'అన్నీ' : language === 'ml' ? 'എല്ലാം' : language === 'sa' ? 'सर्वाणि' : 'All Alerts' },
          { id: 'festival', label: language === 'kn' ? 'ಹಬ್ಬಗಳು' : language === 'hi' ? 'उत्सव' : language === 'ta' ? 'திருவிழாக்கள்' : language === 'te' ? 'పండుగలు' : language === 'ml' ? 'ഉത്സവങ്ങൾ' : language === 'sa' ? 'उत्सवाः' : 'Festivals' },
          { id: 'vrat', label: language === 'kn' ? 'ವ್ರತಗಳು & ಉಪವಾಸ' : language === 'hi' ? 'व्रत एवं उपवास' : language === 'ta' ? 'விரதங்கள்' : language === 'te' ? 'వ్రతాలు' : language === 'ml' ? 'വ്രതങ്ങൾ' : language === 'sa' ? 'व्रतानि' : 'Vrats & Fasting' },
          { id: 'business_deal', label: language === 'kn' ? 'ವ್ಯಾಪಾರ ಮುಹೂರ್ತ' : language === 'hi' ? 'व्यापार सौदे' : language === 'ta' ? 'வணிகம்' : language === 'te' ? 'వ్యాపారం' : language === 'ml' ? 'വ്യാപാരം' : language === 'sa' ? 'वाणिज्यम्' : 'Business Deals' },
          { id: 'wedding_prep', label: language === 'kn' ? 'ವಿವಾಹ ಸಿದ್ಧತೆ' : language === 'hi' ? 'विवाह तैयारी' : language === 'ta' ? 'திருமணம்' : language === 'te' ? 'వివాహం' : language === 'ml' ? 'വിവാഹം' : language === 'sa' ? 'विवाहः' : 'Marriage Prep' },
          { id: 'family_ritual', label: language === 'kn' ? 'ಕುಟುಂಬ ಆಚರಣೆಗಳು' : language === 'hi' ? 'पारिवारिक अनुष्ठान' : language === 'ta' ? 'குடும்ப சடங்கு' : language === 'te' ? 'కుటుంబ ఆచారాలు' : language === 'ml' ? 'കുടുംബ ആചാരങ്ങൾ' : language === 'sa' ? 'कुलाचाराः' : 'Family Rituals' },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setSelectedFilter(f.id as typeof selectedFilter)}
            className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
              selectedFilter === f.id
                ? 'bg-stone-900 text-white shadow-xs'
                : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Reminders List */}
      <div className="space-y-3">
        {filteredReminders.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-stone-200 space-y-3">
            <CalendarCheck className="w-10 h-10 text-stone-300 mx-auto" />
            <div>
              <h4 className="font-bold text-stone-800 text-sm">{t('noActiveReminders')}</h4>
              <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
                {t('noActiveRemindersDesc')}
              </p>
            </div>
          </div>
        ) : (
          filteredReminders.map((r) => {
            const daysLeft = calculateDaysUntilDate(r.dateStr);
            const isIntervalMatched =
              !r.isCompleted &&
              (daysLeft === 0 || (Array.isArray(r.notifyDaysBefore) && r.notifyDaysBefore.includes(daysLeft)));

            return (
              <div
                key={r.id}
                className={`p-4 rounded-xl border transition-all bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  r.isCompleted
                    ? 'opacity-60 bg-stone-50 border-stone-200'
                    : isIntervalMatched
                    ? 'border-amber-400 bg-amber-50/40 ring-1 ring-amber-300'
                    : 'border-stone-200 hover:border-amber-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => handleToggleComplete(r)}
                    className="mt-0.5 text-stone-400 hover:text-amber-600"
                    title={r.isCompleted ? 'Mark as Incomplete' : 'Mark as Completed'}
                  >
                    {r.isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className={`text-sm font-bold ${r.isCompleted ? 'line-through text-stone-500' : 'text-stone-900'}`}>
                        {getLocalizedSpecialEvent({ title: r.title }, language).title}
                      </h4>
                      <span className="text-[10px] font-semibold uppercase px-2 py-0.2 rounded bg-stone-100 text-stone-700">
                        {r.category.replace('_', ' ')}
                      </span>
                      {isIntervalMatched && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-950">
                          <BellRing className="w-3 h-3 text-amber-800" />
                          <span>
                            {daysLeft === 0
                              ? 'Morning Alert Today'
                              : `${daysLeft}d Prior Alert Due`}
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 mt-1">
                      <span className="flex items-center gap-1 font-mono text-stone-700">
                        <Calendar className="w-3.5 h-3.5 text-amber-600" />
                        {formatDateDDMMYYYY(r.dateStr)}
                      </span>
                      {r.tithiName && (
                        <>
                          <span>·</span>
                          <span className="text-amber-800 font-semibold">
                            {getLocalizedTithiName(r.tithiName, language)}
                          </span>
                        </>
                      )}
                      <span>·</span>
                      <span className="text-stone-500">
                        {language === 'kn'
                          ? `ಜ್ಞಾಪನೆ: ${r.notifyDaysBefore.map((d) => `${d} ದಿನ ಮುಂಚೆ`).join(', ')}`
                          : language === 'hi'
                          ? `स्मरण: ${r.notifyDaysBefore.map((d) => `${d} दिन पूर्व`).join(', ')}`
                          : `Prior: ${r.notifyDaysBefore.map((d) => `${d}d prior`).join(', ')}`}
                      </span>
                    </div>

                    {r.notes && (
                      <p className="text-xs text-stone-600 mt-1.5 italic">
                        &ldquo;{r.notes}&rdquo;
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2.5 self-end sm:self-center">
                  <div className="text-right">
                    <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                      daysLeft < 0 ? 'bg-stone-100 text-stone-500' : daysLeft <= 3 ? 'bg-amber-100 text-amber-900' : 'bg-emerald-50 text-emerald-800'
                    }`}>
                      {daysLeft < 0
                        ? (language === 'kn' ? 'ಕಳೆದಿದೆ' : language === 'hi' ? 'बीत चुका' : language === 'ta' ? 'முடிந்தது' : language === 'te' ? 'గడిచింది' : language === 'ml' ? 'കഴിഞ്ഞു' : language === 'sa' ? 'अतीतम्' : 'Passed')
                        : daysLeft === 0
                        ? (language === 'kn' ? 'ಇಂದು!' : language === 'hi' ? 'आज!' : language === 'ta' ? 'இன்று!' : language === 'te' ? 'ఈ రోజు!' : language === 'ml' ? 'ഇന്ന്!' : language === 'sa' ? 'अद्यैव!' : 'Today!')
                        : `${daysLeft} ${language === 'kn' ? 'ದಿನ ಬಾಕಿ' : language === 'hi' ? 'दिन शेष' : language === 'ta' ? 'நாட்கள் மீதம்' : language === 'te' ? 'రోజులు మిగిలి ఉన్నాయి' : language === 'ml' ? 'ദിവസം ബാക്കി' : language === 'sa' ? 'दिनानि अवशिष्टानि' : 'days left'}`}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleTriggerAlertNow(r)}
                    className="p-1.5 text-amber-700 hover:text-amber-950 hover:bg-amber-100 rounded-lg transition-colors cursor-pointer"
                    title="Send Sacred Morning Push Notification now"
                  >
                    <BellRing className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleDelete(r.id)}
                    className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="Delete reminder"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Suggested Auspicious Festival Presets Strip */}
      <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <h4 className="font-serif font-bold text-sm text-stone-900">
              {language === 'kn' ? 'ಪ್ರಮುಖ ವೈದಿಕ ಹಬ್ಬಗಳ ಪಟ್ಟಿ (೧-ಕ್ಲಿಕ್ ಜ್ಞಾಪನೆ)' : language === 'hi' ? 'प्रमुख वैदिक उत्सव सूची (१-क्लिक स्मरण)' : language === 'ta' ? 'முக்கிய பண்டிகைகள் (1-கிளிக் நினைவூட்டல்)' : language === 'te' ? 'ప్రముఖ వైదిక పండుగలు (1-క్లిక్ రిమైండర్)' : language === 'ml' ? 'പ്രധാന ഉത്സവങ്ങൾ (1-ക്ലിക്ക്)' : language === 'sa' ? 'वैदिकोत्सवावली (१-स्पर्शेन स्मरणम्)' : 'Curated Vedic Festival Presets (1-Click Add)'}
            </h4>
          </div>
          <span className="text-[11px] text-stone-500">
            {language === 'kn' ? '೧, ೩ ಮತ್ತು ೭ ದಿನ ಮುಂಚಿನ ಎಚ್ಚರಿಕೆಗಳು' : language === 'hi' ? '१, ३ एवं ७ दिन पूर्व की सूचना' : language === 'ta' ? '1, 3 மற்றும் 7 நாட்கள் முன்னறிவிப்பு' : language === 'te' ? '1, 3 మరియు 7 రోజుల ముందస్తు హెచ్చరికలు' : language === 'ml' ? '1, 3, 7 ദിവസത്തെ അറിയിപ്പുകൾ' : language === 'sa' ? '१, ३, ७ दिनपूर्वसूचनाः' : 'Pre-configured 1, 3, & 7 day advance alert triggers'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {UPCOMING_FESTIVALS_PRESETS.map((preset, idx) => (
            <div key={idx} className="p-3 bg-white rounded-xl border border-stone-200 flex items-center justify-between gap-2 shadow-2xs hover:border-amber-300">
              <div className="min-w-0">
                <div className="font-bold text-xs text-stone-900 truncate">
                  {getLocalizedSpecialEvent({ title: preset.title }, language).title}
                </div>
                <div className="text-[11px] text-stone-500 truncate">
                  {getLocalizedTithiName(preset.tithi, language)} · {language === 'kn' ? `${preset.daysAhead} ದಿನಗಳಲ್ಲಿ` : language === 'hi' ? `${preset.daysAhead} दिनों में` : language === 'ta' ? `${preset.daysAhead} நாட்களில்` : language === 'te' ? `${preset.daysAhead} రోజుల్లో` : language === 'ml' ? `${preset.daysAhead} ദിവസത്തിനുള്ളിൽ` : language === 'sa' ? `${preset.daysAhead} दिनेषु` : `in ${preset.daysAhead} days`}
                </div>
              </div>
              <button
                onClick={() => handleAddPreset(preset)}
                className="p-1.5 px-2.5 rounded-lg text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 transition-colors shrink-0"
              >
                {language === 'kn' ? '+ ನೆನಪಿಸು' : language === 'hi' ? '+ स्मरण' : language === 'ta' ? '+ நினைவூட்டு' : language === 'te' ? '+ గుర్తుంచుకో' : language === 'ml' ? '+ ഓർമ്മിപ്പിക്കുക' : language === 'sa' ? '+ स्मर' : '+ Track'}
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
