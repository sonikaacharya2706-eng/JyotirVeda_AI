import React, { useState, useEffect } from 'react';
import {
  X,
  Volume2,
  VolumeX,
  Play,
  Square,
  Sparkles,
  Calendar,
  Clock,
  Sun,
  Moon,
  AlertTriangle,
  CheckCircle2,
  Briefcase,
  Heart,
  User,
  ShieldAlert,
  Flame,
  Plus,
  BookOpen,
  Share2,
  Compass,
  ArrowRight,
  FileDown,
  Download,
  Bell,
  BellRing,
  Check,
} from 'lucide-react';
import { PanchangaDay, UserRole, UserProfile, EventReminder } from '../types/panchanga';
import { exportMonthlyPanchangToPDF } from '../utils/pdfExport';
import { getClientTimeContext } from '../utils/timeOfDayGreeting';
import { AppRoomDatabase } from '../db/room/AppDatabase';
import {
  isPushAlertsEnabled,
  requestFestivalNotificationPermission,
  calculateDaysUntilDate,
  triggerImmediateFestivalAlert,
  syncAndEvaluateFestivalReminders,
} from '../utils/notificationService';
import {
  SupportedLanguage,
  LANGUAGE_OPTIONS,
  getTranslation,
  getLocalizedTithiName,
  getLocalizedNakshatraName,
  getLocalizedVaraName,
  getLocalizedPaksha,
  getLocalizedRashiName,
  getLocalizedTithiDescription,
  getLocalizedSpecialEvent,
  getLocalizedYoga,
  getLocalizedKarana,
  getLocalizedGeneralGuidance,
  getLocalizedOccupationTitle,
  getLocalizedDeityName,
  getLocalizedSamvat,
  getLocalizedLocation,
  getLocalizedPada,
  getLocalizedPlanet,
  getLocalizedNakshatraNature,
  getLocalizedKaranaType,
  getLocalizedEventCategory,
  getLocalizedChoghadiyaName,
  getLocalizedChoghadiyaNature,
} from '../utils/translations';
import { audioNarration } from '../utils/audioNarration';
import { buildPanchangaNarrationScript, buildPanchangaSpokenText } from '../utils/panchangaNarration';
import { parseJsonResponse } from '../utils/safeApiJson';
import { generateDailyPanchanga, formatDateDDMMYYYY } from '../utils/panchangaEngine';
import { FEATURE_FLAGS } from '../config/featureFlags';

interface DailyPanchangaModalProps {
  day: PanchangaDay | null;
  onClose: () => void;
  userRole: UserRole;
  profile: UserProfile;
  onAddReminder: (dateStr: string, tithiName: string) => void;
  onOpenJournal: (dateStr: string, nakshatraName: string, tithiName: string) => void;
  onOpenAdvisor: (day: PanchangaDay) => void;
  onNavigateToMuhurta?: () => void;
}

export const DailyPanchangaModal: React.FC<DailyPanchangaModalProps> = ({
  day,
  onClose,
  userRole,
  profile,
  onAddReminder,
  onOpenJournal,
  onOpenAdvisor,
  onNavigateToMuhurta,
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioScript, setAudioScript] = useState<{
    sankalpaIntro?: string;
    dailyNarration?: string;
    summaryText?: string;
    kannadaSummary?: string;
    recommendedPuja?: string;
  } | null>(null);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'choghadiya' | 'events' | 'rituals'>('overview');
  const [selectedNotifyIntervals, setSelectedNotifyIntervals] = useState<number[]>([1, 3]);
  const [pushEnabled, setPushEnabled] = useState<boolean>(() => isPushAlertsEnabled());
  const [modalAlertStatus, setModalAlertStatus] = useState<string | null>(null);
  const [showEnablePushPrompt, setShowEnablePushPrompt] = useState<boolean>(false);

  const lang = profile.language || 'en';
  const t = (k: string) => getTranslation(lang, k);
  const isElder = profile.isElderMode || false;

  useEffect(() => {
    setAudioScript(null);
    audioNarration.stop();
    setIsPlayingAudio(false);

    if (day) {
      const speechCode = LANGUAGE_OPTIONS.find((l) => l.code === lang)?.speechCode || 'en-IN';
      audioNarration.prefetch(buildPanchangaSpokenText(day, lang), speechCode);
    }
  }, [day?.dateStr, lang]);

  useEffect(() => {
    return () => {
      audioNarration.stop();
      setIsPlayingAudio(false);
    };
  }, []);

  if (!day) return null;

  const toggleInterval = (intervalDays: number) => {
    if (selectedNotifyIntervals.includes(intervalDays)) {
      const next = selectedNotifyIntervals.filter((d) => d !== intervalDays);
      setSelectedNotifyIntervals(next.length > 0 ? next : [1]);
    } else {
      setSelectedNotifyIntervals([...selectedNotifyIntervals, intervalDays].sort((a, b) => a - b));
    }
  };

  const handleSaveFestivalWithPushAlert = async (
    eventTitle: string,
    eventCategory: EventReminder['category'] = 'festival',
    eventNotes?: string
  ) => {
    const roomDb = AppRoomDatabase.getInstance();
    const intervals = selectedNotifyIntervals.length > 0 ? selectedNotifyIntervals : [1, 3];
    const newRem: EventReminder = {
      id: `modal_rem_${Date.now()}`,
      title: eventTitle,
      dateStr: day.dateStr,
      tithiName: day.tithi.name,
      category: eventCategory,
      notifyDaysBefore: intervals,
      notes: eventNotes || `Sunrise: ${day.sunrise} • Abhijit: ${day.shubhaTimings.abhijit}`,
      isCompleted: false,
      createdAt: new Date().toISOString(),
    };

    await roomDb.eventReminderDao.insert(roomDb.eventReminderDao.toEntity(newRem));
    roomDb.notifyListeners();

    const allEntities = await roomDb.eventReminderDao.getAll();
    const allReminders = allEntities.map((e) => roomDb.eventReminderDao.toDomain(e));
    await syncAndEvaluateFestivalReminders(allReminders);

    const daysUntil = calculateDaysUntilDate(day.dateStr);
    const isMatched = daysUntil === 0 || intervals.includes(daysUntil);

    if (!pushEnabled) {
      setShowEnablePushPrompt(true);
    }

    if (isMatched && pushEnabled) {
      const triggered = await triggerImmediateFestivalAlert(newRem);
      setModalAlertStatus(`🔔 ${triggered.title} — ${triggered.body}`);
    } else if (isMatched && !pushEnabled) {
      setModalAlertStatus(
        `⏰ Saved "${eventTitle}" (${daysUntil === 0 ? 'Today' : `in ${daysUntil}d`}, matching your ${intervals.join('d/') + 'd'} interval). Enable Push Alerts below for sacred festival mornings!`
      );
    } else {
      setModalAlertStatus(
        `✓ Saved "${eventTitle}" with ${intervals.map((d) => `${d}-day prior`).join(' & ')} sacred morning alert intervals.`
      );
    }
  };

  const handleEnablePushInModal = async () => {
    const res = await requestFestivalNotificationPermission();
    setPushEnabled(res.pushEnabled);
    setShowEnablePushPrompt(false);

    const primaryTitle =
      day.specialEvents.length > 0 ? day.specialEvents[0].title : `${day.tithi.name} Observance`;
    const sampleRem: EventReminder = {
      id: `modal_push_${Date.now()}`,
      title: primaryTitle,
      dateStr: day.dateStr,
      tithiName: day.tithi.name,
      category: 'festival',
      notifyDaysBefore: selectedNotifyIntervals,
      notes: `Sunrise: ${day.sunrise} • Nakshatra: ${day.nakshatra.name}`,
      isCompleted: false,
      createdAt: new Date().toISOString(),
    };
    const triggered = await triggerImmediateFestivalAlert(sampleRem);
    setModalAlertStatus(`🔔 Sacred Morning Push Alerts Enabled! ${triggered.title}`);
  };

  const dateObj = new Date(day.dateStr);
  const formattedDate = formatDateDDMMYYYY(day.dateStr) || dateObj.toLocaleDateString('en-GB');

  const enrichedDay: PanchangaDay = (() => {
    if (day.gowriDay && day.horaSchedule && day.agniVasa) {
      return day;
    }
    const [y, m, d] = (day.dateStr || '').split('-').map(Number);
    if (y && m && d) {
      const computed = generateDailyPanchanga(
        new Date(y, m - 1, d, 12, 0, 0),
        day.location || profile.location,
        profile.latitude,
        profile.longitude
      );
      return {
        ...day,
        durMuhurtas: day.durMuhurtas ?? computed.durMuhurtas,
        gowriDay: day.gowriDay ?? computed.gowriDay,
        gowriNight: day.gowriNight ?? computed.gowriNight,
        horaSchedule: day.horaSchedule ?? computed.horaSchedule,
        agniVasa: day.agniVasa ?? computed.agniVasa,
        chandraVasa: day.chandraVasa ?? computed.chandraVasa,
        dishaShoola: day.dishaShoola ?? computed.dishaShoola,
        rahukalaVasa: day.rahukalaVasa ?? computed.rahukalaVasa,
        chandrashtamaRashi: day.chandrashtamaRashi ?? computed.chandrashtamaRashi,
        chandrashtamaPadas: day.chandrashtamaPadas ?? computed.chandrashtamaPadas,
        hasSarvarthaSiddhi: day.hasSarvarthaSiddhi ?? computed.hasSarvarthaSiddhi,
        dravidaSolarDay: day.dravidaSolarDay ?? computed.dravidaSolarDay,
      };
    }
    return day;
  })();

  const handlePlayAudio = () => {
    audioNarration.unlock();

    if (isPlayingAudio || loadingAudio) {
      audioNarration.stop();
      setIsPlayingAudio(false);
      setLoadingAudio(false);
      return;
    }

    const immediateScript = audioScript || buildPanchangaNarrationScript(enrichedDay, lang);
    if (!audioScript) {
      setAudioScript(immediateScript);
    }

    const textToSpeak = `${immediateScript.sankalpaIntro || ''} ${immediateScript.dailyNarration || ''}`.trim();
    const speechCode = LANGUAGE_OPTIONS.find((l) => l.code === lang)?.speechCode || 'en-IN';

    setLoadingAudio(true);
    setIsPlayingAudio(true);

    // Start speaking immediately inside the user click gesture (zero waiting for LLM bulletin)
    audioNarration.speak(textToSpeak, {
      lang: speechCode,
      withTanpura: false,
      onLoadingChange: (loading) => setLoadingAudio(loading),
      onEnd: () => {
        setLoadingAudio(false);
        setIsPlayingAudio(false);
      },
      onError: () => {
        setLoadingAudio(false);
        setIsPlayingAudio(false);
      },
    });

    // Optionally enrich the written Sankalpa/Puja transcript card in the background without blocking audio
    if (!audioScript) {
      const { timeOfDay, localTimeStr } = getClientTimeContext();
      fetch('/api/gemini/audio-bulletin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          panchangData: enrichedDay,
          role: profile.occupation || userRole,
          language: lang,
          timeOfDay,
          localTimeStr,
        }),
      })
        .then((res) =>
          parseJsonResponse<{
            sankalpaIntro?: string;
            dailyNarration?: string;
            summaryText?: string;
            kannadaSummary?: string;
            recommendedPuja?: string;
          }>(res)
        )
        .then((parsed) => {
          if (parsed && (parsed.dailyNarration || parsed.sankalpaIntro)) {
            setAudioScript(parsed);
          }
        })
        .catch(() => {
          /* keep immediate localized script */
        });
    }
  };

  const handleExportDayPDF = () => {
    try {
      const year = dateObj.getFullYear();
      const month = dateObj.getMonth();
      exportMonthlyPanchangToPDF([enrichedDay], year, month, profile);
    } catch (err) {
      console.error('Failed to export daily PDF:', err);
    }
  };

  const handleDownloadBulletin = () => {
    try {
      const durMuhurtaLine = enrichedDay.durMuhurtas?.length
        ? enrichedDay.durMuhurtas.join(', ')
        : enrichedDay.ashubhaTimings.durMuhurta;
      const gowriDayLines = (enrichedDay.gowriDay || [])
        .map((slot) => `  - ${slot.label}: ${slot.time}`)
        .join('\n');
      const gowriNightLines = (enrichedDay.gowriNight || [])
        .map((slot) => `  - ${slot.label}: ${slot.time}`)
        .join('\n');
      const horaLines = (enrichedDay.horaSchedule || [])
        .map((h) => `  - ${h.period} Hora ${h.hourIndex} (${h.planet}): ${h.time}`)
        .join('\n');

      const bulletinText = [
        `JYOTIRVEDA VEDIC PANCHANGA (UDUPI SRI KRISHNA PANCHANGA)`,
        `Date: ${formatDateDDMMYYYY(enrichedDay.dateStr)}`,
        `Location: ${enrichedDay.location}`,
        `Tithi: ${enrichedDay.tithi.name} (${enrichedDay.tithi.paksha} Paksha) | Ends: ${enrichedDay.tithi.endTime}`,
        `Nakshatra: ${enrichedDay.nakshatra.name} (Pada ${enrichedDay.nakshatra.pada}) | Ends: ${enrichedDay.nakshatra.endTime}`,
        `Yoga: ${enrichedDay.yoga.name} | Karana: ${enrichedDay.karana.name}`,
        `Vara: ${enrichedDay.vara} | Dravida Solar Day: ${enrichedDay.dravidaSolarDay ?? ''}`,
        `Sunrise: ${enrichedDay.sunrise} | Sunset: ${enrichedDay.sunset}`,
        `Auspicious Abhijit: ${enrichedDay.shubhaTimings.abhijit}`,
        `Sarvartha Siddhi Yoga: ${enrichedDay.hasSarvarthaSiddhi ? 'Yes (Auspicious)' : 'No'}`,
        `Rahu Kalam: ${enrichedDay.ashubhaTimings.rahuKalam}`,
        `Yamaganda: ${enrichedDay.ashubhaTimings.yamaganda} | Gulika Kalam: ${enrichedDay.ashubhaTimings.gulikaKalam}`,
        `Durmuhurta: ${durMuhurtaLine}`,
        ``,
        `UDUPI PANCHANGA VASA & CHANDRASHTAMA DETAILS:`,
        `Agni Vasa: ${enrichedDay.agniVasa || ''}`,
        `Chandra Vasa: ${enrichedDay.chandraVasa || ''}`,
        `Disha Shoola: ${enrichedDay.dishaShoola || ''}`,
        `Rahukala Vasa: ${enrichedDay.rahukalaVasa || ''}`,
        `Chandrashtama Rashi: ${enrichedDay.chandrashtamaRashi || ''}`,
        `Chandrashtama Padas: ${(enrichedDay.chandrashtamaPadas || []).join(', ')}`,
        ``,
        `GOWRI PANCHANGA (DAY):`,
        gowriDayLines,
        ``,
        `GOWRI PANCHANGA (NIGHT):`,
        gowriNightLines,
        ``,
        `DINADA HORA MUHURTA (24 HORAS):`,
        horaLines,
      ].join('\n');

      const blob = new Blob([bulletinText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Panchanga_${enrichedDay.dateStr}.txt`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download bulletin:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-3xl rounded-t-2xl sm:rounded-3xl shadow-2xl border border-amber-200 overflow-hidden flex flex-col h-[92dvh] sm:h-auto sm:max-h-[92vh]">
        
        {/* Sticky Modal Header Banner */}
        <div className="sticky top-0 z-10 shrink-0 relative bg-gradient-to-r from-amber-900 via-amber-800 to-orange-900 text-white p-4 sm:p-6">
          <button
            onClick={() => {
              audioNarration.stop();
              onClose();
            }}
            className="absolute top-3 right-3 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-amber-200 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
            aria-label="Close Daily Panchanga"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-2 pr-12 text-xs font-medium text-amber-200">
            <span className="font-serif tracking-widest uppercase text-amber-300">
              {getLocalizedSamvat(day.samvat, lang)}
            </span>
            <span>•</span>
            <span>{t('lahiriAyanamsha')}</span>
            <span>•</span>
            <span className="text-amber-100 font-semibold">{getLocalizedLocation(day.location, lang)}</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className={`${isElder ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'} font-serif font-black tracking-tight text-white`}>
                {getLocalizedTithiName(day.tithi.name, lang)}
              </h2>
              <p className="text-amber-200 text-sm font-sans mt-0.5 font-medium">
                {formattedDate} • {getLocalizedVaraName(day.vara, lang)}
              </p>
            </div>

            {/* Audio Recitation Button */}
            <div className="flex items-center gap-2">
              <button
                onClick={handlePlayAudio}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all shadow-md cursor-pointer ${
                  isPlayingAudio && !loadingAudio
                    ? 'bg-rose-600 text-white hover:bg-rose-700 animate-pulse'
                    : 'bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-slate-950 font-black'
                }`}
              >
                {loadingAudio ? (
                  <Sparkles className="w-4 h-4 animate-spin text-slate-900" />
                ) : isPlayingAudio ? (
                  <Square className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current" />
                )}
                <span>
                  {loadingAudio
                    ? 'Loading voice...'
                    : isPlayingAudio
                    ? t('stopAudio')
                    : `${t('listenAudio')} (${LANGUAGE_OPTIONS.find(l => l.code === lang)?.nativeName || 'Audio'})`}
                </span>
              </button>

              {/* Export PDF System Action */}
              <button
                onClick={handleExportDayPDF}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs font-bold bg-amber-950/60 hover:bg-amber-950/90 text-amber-100 hover:text-white border border-amber-300/30 transition-all shadow-md cursor-pointer shrink-0"
                title={t('exportPDF')}
              >
                <FileDown className="w-4 h-4 text-amber-300" />
                <span className="hidden sm:inline font-bold">{t('exportPDF')}</span>
              </button>
            </div>
          </div>

          {/* Quick Sun & Moon Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-4 border-t border-amber-300/20 text-xs">
            <div className="flex items-center gap-1.5 text-amber-100">
              <Sun className="w-3.5 h-3.5 text-amber-300" />
              <span>{t('sunrise')}: <strong className="text-white">{day.sunrise}</strong></span>
            </div>
            <div className="flex items-center gap-1.5 text-amber-100">
              <Sun className="w-3.5 h-3.5 text-orange-300" />
              <span>{t('sunset')}: <strong className="text-white">{day.sunset}</strong></span>
            </div>
            <div className="flex items-center gap-1.5 text-amber-100">
              <Moon className="w-3.5 h-3.5 text-sky-200" />
              <span>{t('moonrise')}: <strong className="text-white">{day.moonrise}</strong></span>
            </div>
            <div className="flex items-center gap-1.5 text-amber-100">
              <span className="text-amber-300">{t('rashi')}:</span>
              <strong className="text-white">
                {getLocalizedRashiName(day.moonSign, lang)}
                {typeof day.rashiDegree === 'number' ? ` (${day.rashiDegree.toFixed(1)}°)` : ''}
              </strong>
              {day.moonRashiTransition?.crossesToday && (
                <span className="text-[10px] text-amber-200/90 ml-1">
                  → {getLocalizedRashiName(day.moonRashiTransition.nextRashi, lang)} ({day.moonRashiTransition.transitionTime})
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Role Focus Alert Banner */}
        <div className="bg-amber-50 border-b border-amber-200 px-5 py-2.5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-amber-700" />
            <span className="font-bold text-slate-800">
              {t('filteredFor')} <span>{getLocalizedOccupationTitle(profile.occupation || userRole, lang)}</span>
            </span>
            <span className="text-slate-500 text-xs">
              • {t('filterByRole')}
            </span>
          </div>

          {onNavigateToMuhurta && (
            <button
              onClick={() => {
                onClose();
                onNavigateToMuhurta();
              }}
              className="text-xs font-bold text-amber-800 hover:text-amber-950 flex items-center gap-1 underline"
            >
              <span>{t('checkEventMuhurtas')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Compact Horizontal Scroll Sub-Tabs */}
        <div className="flex items-center overflow-x-auto scrollbar-none border-b border-slate-200 px-3 sm:px-5 bg-slate-50 gap-1 shrink-0">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-2.5 px-3 text-[11px] sm:text-xs font-bold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'overview'
                ? 'border-amber-600 text-amber-900 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('overview')}
          </button>
          <button
            onClick={() => setActiveTab('choghadiya')}
            className={`py-2.5 px-3 text-[11px] sm:text-xs font-bold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'choghadiya'
                ? 'border-amber-600 text-amber-900 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('choghadiya')}
          </button>
          <button
            onClick={() => setActiveTab('events')}
            className={`py-2.5 px-3 text-[11px] sm:text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'events'
                ? 'border-amber-600 text-amber-900 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>{t('eventsTab')}</span>
            {day.specialEvents.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-amber-600" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('rituals')}
            className={`py-2.5 px-3 text-[11px] sm:text-xs font-bold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'rituals'
                ? 'border-amber-600 text-amber-900 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('rituals')}
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* The Five Limbs (Pancha-Anga) Grid */}
              <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                  {t('fiveLimbsTitle')}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {/* Tithi */}
                  <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4">
                    <div className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">
                      {t('tithi')} ({getLocalizedPaksha(day.tithi.paksha, lang)})
                    </div>
                    <div className={`${isElder ? 'text-lg' : 'text-base'} font-black text-slate-900 mt-1`}>
                      {getLocalizedTithiName(day.tithi.name, lang)}
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      {t('endsAt')} <strong className="text-amber-900">{day.tithi.endTime}</strong>
                      {day.tithi.ghatiVighati && (
                        <span className="ml-1.5 text-[10px] font-mono text-amber-800/80">({day.tithi.ghatiVighati})</span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {t('deity')} {getLocalizedDeityName(day.tithi.deity, lang)}
                    </div>
                    <div className="text-[11px] text-amber-900/80 mt-1.5 pt-1.5 border-t border-amber-200/60 leading-tight">
                      {getLocalizedTithiDescription(day.tithi.name, lang)}
                    </div>
                  </div>

                  {/* Nakshatra */}
                  <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4">
                    <div className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">
                      {t('nakshatra')} ({getLocalizedPada(day.nakshatra.pada, lang)})
                    </div>
                    <div className={`${isElder ? 'text-lg' : 'text-base'} font-black text-slate-900 mt-1`}>
                      {getLocalizedNakshatraName(day.nakshatra.name, lang)}
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      {t('endsAt')} <strong className="text-amber-900">{day.nakshatra.endTime}</strong>
                      {day.nakshatra.ghatiVighati && (
                        <span className="ml-1.5 text-[10px] font-mono text-amber-800/80">({day.nakshatra.ghatiVighati})</span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {t('rulingPlanet')} {getLocalizedPlanet(day.nakshatra.rulingPlanet, lang)} • {getLocalizedNakshatraNature(day.nakshatra.nature, lang)}
                    </div>
                  </div>

                  {/* Vara */}
                  <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4">
                    <div className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">
                      {t('vara')}
                    </div>
                    <div className={`${isElder ? 'text-lg' : 'text-base'} font-black text-slate-900 mt-1`}>
                      {getLocalizedVaraName(day.vara, lang)}
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      {t('ruling')} <strong>{getLocalizedRashiName(day.sunSign, lang)}</strong>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {t('ayanam')}:{' '}
                      {day.samvat.includes('Uttarayana')
                        ? lang === 'kn' ? 'ಉತ್ತರಾಯಣ' : lang === 'hi' ? 'उತ್ತरायण' : lang === 'ta' ? 'உத்தராயணம்' : lang === 'te' ? 'ఉత్తరాయణం' : lang === 'ml' ? 'ഉത്തരായണം' : lang === 'sa' ? 'उत्तरायणम्' : 'Uttarayana'
                        : lang === 'kn' ? 'ದಕ್ಷಿಣಾಯನ' : lang === 'hi' ? 'दक्षिणायन' : lang === 'ta' ? 'தட்சிணாயனம்' : lang === 'te' ? 'దక్షిణాయనం' : lang === 'ml' ? 'ദക്ഷിണായനം' : lang === 'sa' ? 'दक्षिणायनम्' : 'Dakshinayana'}
                    </div>
                  </div>

                  {/* Yoga */}
                  {(() => {
                    const locYoga = getLocalizedYoga(day.yoga, lang);
                    return (
                      <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4">
                        <div className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">
                          {t('yoga')} ({locYoga.nature})
                        </div>
                        <div className={`${isElder ? 'text-lg' : 'text-base'} font-black text-slate-900 mt-1`}>
                          {locYoga.name}
                        </div>
                        <div className="text-xs text-slate-600 mt-1">
                          {t('endsAt')} <strong className="text-amber-900">{day.yoga.endTime}</strong>
                          {day.yoga.ghatiVighati && (
                            <span className="ml-1.5 text-[10px] font-mono text-amber-800/80">({day.yoga.ghatiVighati})</span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-600 mt-1 line-clamp-2">
                          {locYoga.meaning}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Karana */}
                  {(() => {
                    const locKarana = getLocalizedKarana(day.karana, lang);
                    return (
                      <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 sm:col-span-2 lg:col-span-2">
                        <div className="text-[11px] font-bold text-amber-800 uppercase tracking-wider flex items-center justify-between">
                          <span>{t('karana')} ({getLocalizedKaranaType(day.karana.type, lang)})</span>
                          {locKarana.alertText && (
                            <span className="text-rose-700 bg-rose-100 px-2 py-0.5 rounded text-[10px] font-extrabold">
                              {locKarana.alertText}
                            </span>
                          )}
                        </div>
                        <div className={`${isElder ? 'text-lg' : 'text-base'} font-black text-slate-900 mt-1`}>
                          {locKarana.name}
                        </div>
                        <div className="text-xs text-slate-600 mt-1">
                          {t('nature')} {locKarana.meaning}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Auspicious and Inauspicious Timings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Shubha Timings */}
                <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4">
                  <div className="text-xs font-bold text-emerald-900 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{t('auspiciousTimings')}</span>
                  </div>
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between items-center pb-2 border-b border-emerald-200/50">
                      <span className="font-semibold text-slate-700">{t('abhijitMuhurta')}:</span>
                      <strong className="text-emerald-900 font-bold bg-white px-2 py-0.5 rounded border border-emerald-300">
                        {day.shubhaTimings.abhijit}
                      </strong>
                    </div>
                    <div className="flex justify-between items-center pb-2 border-b border-emerald-200/50">
                      <span className="font-medium text-slate-700">{t('brahmaMuhurta')}:</span>
                      <span className="text-slate-800 font-semibold">{day.shubhaTimings.brahmaMuhurta}</span>
                    </div>
                    <div className="flex justify-between items-center pb-2 border-b border-emerald-200/50">
                      <span className="font-medium text-slate-700">{t('amritKaal')}:</span>
                      <span className="text-slate-800 font-semibold">{day.shubhaTimings.amritKaal}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-slate-700">{t('vijayaMuhurta')}:</span>
                      <span className="text-slate-800 font-semibold">{day.shubhaTimings.vijayaMuhurta}</span>
                    </div>
                  </div>
                </div>

                {/* Ashubha Timings */}
                <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-4">
                  <div className="text-xs font-bold text-rose-900 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <span>{t('inauspiciousTimings')}</span>
                  </div>
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between items-center pb-2 border-b border-rose-200/50">
                      <span className="font-semibold text-slate-700">{t('rahuKalam')}:</span>
                      <strong className="text-rose-900 font-bold bg-white px-2 py-0.5 rounded border border-rose-300">
                        {day.ashubhaTimings.rahuKalam}
                      </strong>
                    </div>
                    <div className="flex justify-between items-center pb-2 border-b border-rose-200/50">
                      <span className="font-medium text-slate-700">{t('yamaganda')}:</span>
                      <span className="text-slate-800 font-semibold">{day.ashubhaTimings.yamaganda}</span>
                    </div>
                    <div className="flex justify-between items-center pb-2 border-b border-rose-200/50">
                      <span className="font-medium text-slate-700">{t('gulikaKalam')}:</span>
                      <span className="text-slate-800 font-semibold">{day.ashubhaTimings.gulikaKalam}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-slate-700">{t('durMuhurta')}:</span>
                      <span className="text-slate-800 font-semibold">
                        {enrichedDay.durMuhurtas?.length
                          ? enrichedDay.durMuhurtas.join(', ')
                          : day.ashubhaTimings.durMuhurta}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'choghadiya' && (
            <div className="space-y-3">
              <div className="text-xs text-slate-500 mb-2">
                {lang === 'kn'
                  ? 'ಸೂರ್ಯೋದಯದಿಂದ ಪ್ರಾರಂಭವಾಗುವ ೮ ಹಗಲಿನ ಚೋಘಡಿಯಾ ಕಾಲಗಳು (ಅಮೃತ, ಶುಭ, ಲಾಭ ಶ್ರೇಷ್ಠ):'
                  : lang === 'hi'
                  ? 'सूर्योदय से सूर्यास्त तक ८ दिन चौघड़िया काल (अमृत, शुभ व लाभ उत्तम हैं):'
                  : lang === 'ta'
                  ? 'சூரியோதயம் முதல் சூரிய அஸ்தமனம் வரையிலான 8 பகல் சௌகடியா காலங்கள் (அமிர்தம், சுபம், லாபம் உகந்தது):'
                  : lang === 'te'
                  ? 'సూర్యోదయం నుండి సూర్యాస్తమయం వరకు 8 పగటి చౌఘడియా సమయాలు (అమృత, శుభ, లాభ శ్రేష్ఠం):'
                  : lang === 'ml'
                  ? 'സൂര്യോദയം മുതൽ സൂര്യാസ്തമയം വരെയുള്ള 8 പകൽ ചോഘടിയ സമയങ്ങൾ (അമൃതം, ശുഭം, ലാഭം ഉത്തമം):'
                  : lang === 'sa'
                  ? 'सूर्योदयादारभ्य सूर्यास्तपर्यन्तं ८ दिनचौघडियावेलाः (अमृतं शुभं लाभं च श्रेष्ठम्):'
                  : '8 Day Choghadiya slots from sunrise to sunset (Amrit, Shubh & Labh are auspicious):'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {day.dayChoghadiya.map((c, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-2xl border flex items-center justify-between text-xs ${
                      c.isAuspicious
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950 font-medium'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-bold flex items-center gap-1.5">
                        <span>{getLocalizedChoghadiyaName(c.name, lang)}</span>
                        <span className="text-[10px] text-slate-500 font-normal">({getLocalizedChoghadiyaNature(c.nature, lang)})</span>
                      </div>
                      <div className="text-slate-600 mt-0.5">{c.startTime} - {c.endTime}</div>
                    </div>
                    {c.isAuspicious ? (
                      <span className="px-2 py-0.5 bg-emerald-200 text-emerald-900 rounded-full text-[10px] font-bold">
                        {t('good')}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-slate-200 text-slate-700 rounded-full text-[10px]">
                        {t('avoidTime')}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notification Status or Push Opt-in Prompt Banner inside DailyPanchangaModal */}
          {(modalAlertStatus || showEnablePushPrompt) && (
            <div className="mb-4 p-3.5 rounded-2xl bg-gradient-to-r from-amber-900 via-amber-800 to-orange-900 text-white border border-amber-400/50 shadow-sm space-y-2 animate-in fade-in">
              {modalAlertStatus && (
                <div className="flex items-center justify-between gap-2 text-xs font-medium text-amber-100">
                  <span className="flex items-center gap-2">
                    <BellRing className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>{modalAlertStatus}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setModalAlertStatus(null)}
                    className="text-amber-200 hover:text-white p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              {showEnablePushPrompt && !pushEnabled && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-amber-700/60">
                  <span className="text-[11px] text-amber-200">
                    {lang === 'kn'
                      ? 'ಪವಿತ್ರ ಹಬ್ಬಗಳ ಬೆಳಗಿನ ಪುಶ್ ಎಚ್ಚರಿಕೆಗಳನ್ನು ಸಕ್ರಿಯಗೊಳಿಸುವುದೇ?'
                      : 'Enable Sacred Push Alerts for Festival Mornings (1d & 3d prior)?'}
                  </span>
                  <button
                    type="button"
                    onClick={handleEnablePushInModal}
                    className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <BellRing className="w-3.5 h-3.5" />
                    <span>{lang === 'kn' ? 'ಪುಶ್ ಎಚ್ಚರಿಕೆ ಸಕ್ರಿಯಗೊಳಿಸಿ' : 'Enable Push Alerts'}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'events' && (
            <div className="space-y-4">
              {/* Interval selector bar for 1 Day Prior / 3 Days Prior festival alerts */}
              <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-stone-800">
                  <Bell className="w-4 h-4 text-amber-700" />
                  <span>
                    {lang === 'kn'
                      ? 'ಹಬ್ಬದ ಬೆಳಗಿನ ಎಚ್ಚರಿಕೆ ಅವಧಿ:'
                      : 'Sacred Morning Notification Intervals:'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {[1, 3].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggleInterval(d)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                        selectedNotifyIntervals.includes(d)
                          ? 'bg-amber-600 text-white border-amber-600'
                          : 'bg-white text-stone-700 border-stone-300 hover:bg-amber-50'
                      }`}
                    >
                      {d === 1
                        ? lang === 'kn'
                          ? '1 ದಿನ ಮುಂಚೆ'
                          : '1 Day Prior'
                        : lang === 'kn'
                        ? '3 ದಿನ ಮುಂಚೆ'
                        : '3 Days Prior'}
                    </button>
                  ))}
                </div>
              </div>

              {day.specialEvents.length === 0 ? (
                <div className="text-center py-8 text-slate-500 space-y-3">
                  <Calendar className="w-8 h-8 mx-auto mb-1 opacity-50" />
                  <p className="text-sm font-medium">{t('dailyPanchanga')}</p>
                  <p className="text-xs text-slate-400">{t('calendarHelpText')}</p>
                  <button
                    type="button"
                    onClick={() =>
                      handleSaveFestivalWithPushAlert(
                        `${day.tithi.name} (${day.nakshatra.name})`,
                        'vrat',
                        day.tithi.description
                      )
                    }
                    className="mx-auto px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <BellRing className="w-3.5 h-3.5" />
                    <span>
                      {lang === 'kn'
                        ? 'ಈ ತಿಥಿಗೆ ಬೆಳಗಿನ ಜ್ಞಾಪನೆ ಉಳಿಸಿ (1d / 3d)'
                        : 'Save Tithi Morning Push Alert (1d / 3d Prior)'}
                    </span>
                  </button>
                </div>
              ) : (
                day.specialEvents.map((e) => {
                  const locEv = getLocalizedSpecialEvent(e, lang);
                  return (
                    <div key={e.id} className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-base font-bold text-amber-950">
                          {locEv.title}
                        </h4>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 bg-amber-200 text-amber-900 rounded-full">
                            {getLocalizedEventCategory(e.category, lang)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleSaveFestivalWithPushAlert(
                                e.title,
                                e.category === 'festival' ? 'festival' : 'vrat',
                                e.fastingRules || e.description
                              )
                            }
                            className="px-3 py-1 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                          >
                            <BellRing className="w-3.5 h-3.5" />
                            <span>
                              {lang === 'kn'
                                ? 'ಬೆಳಗಿನ ಎಚ್ಚರಿಕೆ ಉಳಿಸಿ'
                                : `Notify (${selectedNotifyIntervals.join('d/')}d Prior)`}
                            </span>
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">{locEv.description}</p>
                      {locEv.fastingRules && (
                        <div className="bg-white p-3 rounded-xl border border-amber-200 text-xs text-amber-950">
                          <strong className="block text-amber-800 mb-0.5 font-bold">{t('rituals')}:</strong>
                          {locEv.fastingRules}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === 'rituals' && (() => {
            const dateObjForGuidance = new Date(day.dateStr);
            const dayOfWeekNum = dateObjForGuidance.getDay();
            const locGuidance = getLocalizedGeneralGuidance(day.generalGuidance, day.tithi.deity, dayOfWeekNum, lang);
            return (
              <div className="space-y-4 text-xs">
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2">
                  <div className="font-bold text-amber-900 text-sm flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-amber-600" />
                    <span>{locGuidance.sectionTitle}</span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">{locGuidance.dailyDevotion}</p>
                  <div className="bg-white p-2.5 rounded-xl border border-amber-200 font-mono text-amber-900 font-semibold mt-2">
                    {lang === 'kn' ? 'ಮಂತ್ರ' : lang === 'hi' ? 'मंत्र' : lang === 'ta' ? 'மந்திரம்' : lang === 'te' ? 'మంత్రం' : lang === 'ml' ? 'മന്ത്രം' : lang === 'sa' ? 'मन्त्रः' : 'Mantra'}: {locGuidance.mantraOfDay}
                  </div>
                  <p className="text-slate-600 mt-1 font-medium">
                    {locGuidance.charityLabel} <strong>{locGuidance.recommendedCharity}</strong>
                  </p>
                </div>

                {/* Action shortcuts */}
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleSaveFestivalWithPushAlert(
                        day.specialEvents[0]?.title || `${day.tithi.name} Vrata`,
                        day.specialEvents[0]?.category === 'festival' ? 'festival' : 'vrat',
                        day.tithi.description
                      )
                    }
                    className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <BellRing className="w-4 h-4" />
                    <span>
                      {lang === 'kn'
                        ? 'ಪುಶ್ ಎಚ್ಚರಿಕೆ ಉಳಿಸಿ (1d / 3d ಮುಂಚೆ)'
                        : 'Save Push Alert (1d & 3d Prior)'}
                    </span>
                  </button>
                  <button
                    onClick={() => onAddReminder(day.dateStr, day.tithi.name)}
                    className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>
                      {lang === 'kn' ? 'ಜ್ಞಾಪನೆಗೆ ಸೇರಿಸಿ' : lang === 'hi' ? 'स्मरण में जोड़ें' : lang === 'ta' ? 'நினைவூட்டலில் சேர்க்க' : lang === 'te' ? 'రిమైండర్ జోడించండి' : lang === 'ml' ? 'ഓർമ്മപ്പെടുത്തൽ ചേർക്കുക' : lang === 'sa' ? 'स्मरणे योजयतु' : 'Add to Reminders'}
                    </span>
                  </button>
                  {FEATURE_FLAGS.ENABLE_ASTROLOGICAL_JOURNAL && (
                    <button
                      onClick={() => onOpenJournal(day.dateStr, day.nakshatra.name, day.tithi.name)}
                      className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>
                        {lang === 'kn' ? 'ದೈನಿಕ ಡೈರಿಯಲ್ಲಿ ದಾಖಲಿಸಿ' : lang === 'hi' ? 'दैनिक डायरी में लिखें' : lang === 'ta' ? 'தினசரி டைரியில் பதிவு செய்ய' : lang === 'te' ? 'డైరీలో నమోదు చేయండి' : lang === 'ml' ? 'ഡയറിയിൽ രേഖപ്പെടുത്തുക' : lang === 'sa' ? 'दैनन्दिनी-लेखनम्' : 'Reflect in AI Journal'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-slate-500 shrink-0">
          <div className="truncate">
            <span>{t('location')}: </span>
            <strong className="text-slate-700">{getLocalizedLocation(day.location, lang)}</strong>
          </div>
          <div className="grid grid-cols-3 sm:flex items-center gap-2">
            <button
              onClick={handleExportDayPDF}
              className="min-h-[40px] justify-center px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs whitespace-nowrap"
              title={t('exportPDF')}
            >
              <FileDown className="w-3.5 h-3.5 text-amber-800 shrink-0" />
              <span>{t('exportPDF')}</span>
            </button>
            <button
              onClick={handleDownloadBulletin}
              className="min-h-[40px] justify-center px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs whitespace-nowrap"
              title={t('download')}
            >
              <Download className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span>{t('download')}</span>
            </button>
            <button
              onClick={() => {
                audioNarration.stop();
                onClose();
              }}
              className="min-h-[40px] justify-center px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-lg transition-colors cursor-pointer"
            >
              {t('close')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
