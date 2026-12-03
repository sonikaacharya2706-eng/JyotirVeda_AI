import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Sparkles,
  Calendar as CalendarIcon,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Briefcase,
  Heart,
  User,
  FileDown,
  Volume2,
  VolumeX,
  ArrowRight,
  Database,
  WifiOff,
  DownloadCloud,
  Check,
} from 'lucide-react';
import { PanchangaDay, UserRole, UserProfile } from '../types/panchanga';
import {
  SupportedLanguage,
  LANGUAGE_OPTIONS,
  getTranslation,
  getMonthName,
  getWeekdayNames,
  getLocalizedTithiName,
  getLocalizedNakshatraName,
  getLocalizedVaraName,
  getLocalizedPaksha,
  getLocalizedSpecialEvent,
  getLocalizedYoga,
  getLocalizedSamvat,
  getLocalizedLocation,
} from '../utils/translations';
import { exportMonthlyPanchangToPDF } from '../utils/pdfExport';
import { generateDailyPanchanga, generateMonthlyCalendarGrid, getRegionalTradition } from '../utils/panchangaEngine';
import { audioNarration } from '../utils/audioNarration';
import { buildPanchangaSpokenText } from '../utils/panchangaNarration';
import { PersonalizedRecommendationsView } from './PersonalizedRecommendationsView';
import { AppRoomDatabase } from '../db/room/AppDatabase';
import { CalendarGridDay } from '../db/room/monthlyPanchangDao';

interface PanchangCalendarProps {
  onSelectDate: (day: PanchangaDay) => void;
  userRole: UserRole;
  profile: UserProfile;
  onOpenJournal: (dateStr: string, nakshatra: string, tithi: string) => void;
  onOpenAddReminder: (dateStr: string, tithi: string) => void;
  onNavigateToMuhurta: () => void;
  onPlayTodayAudio: (day: PanchangaDay) => void;
  isTodayAudioPlaying?: boolean;
  isTodayAudioLoading?: boolean;
  onOpenAIAssistant?: () => void;
  onOpenNeighboringTemples?: () => void;
  onRequestSignIn?: () => void;
}

export const PanchangCalendar: React.FC<PanchangCalendarProps> = ({
  onSelectDate,
  userRole,
  profile,
  onOpenJournal,
  onOpenAddReminder,
  onNavigateToMuhurta,
  onPlayTodayAudio,
  isTodayAudioPlaying = false,
  isTodayAudioLoading = false,
  onOpenAIAssistant,
  onOpenNeighboringTemples,
  onRequestSignIn,
}) => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [calendarDays, setCalendarDays] = useState<CalendarGridDay[]>([]);
  const [cacheMetadata, setCacheMetadata] = useState<{
    isFromCache: boolean;
    cachedAt: number | null;
    totalCachedMonths: number;
  }>({
    isFromCache: false,
    cachedAt: null,
    totalCachedMonths: 0,
  });
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [isPreCachingYear, setIsPreCachingYear] = useState<boolean>(false);
  const [yearPreCachedSuccess, setYearPreCachedSuccess] = useState<boolean>(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const lang = profile.language || 'en';
  const isElder = profile.isElderMode || false;

  const t = (k: string) => getTranslation(lang, k);

  // Track online/offline network status for offline Panchang browsing
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Generate today's Panchanga for the top living dashboard
  const todayDate = useMemo(() => new Date(), []);
  const [todayPanchang, setTodayPanchang] = useState<PanchangaDay>(() =>
    generateDailyPanchanga(todayDate, profile.location, profile.latitude, profile.longitude)
  );

  // Pre-warm today's Panchanga audio in the background so clicking Audio starts immediately
  useEffect(() => {
    const speechCode = LANGUAGE_OPTIONS.find((l) => l.code === lang)?.speechCode || 'en-IN';
    audioNarration.prefetch(buildPanchangaSpokenText(todayPanchang, lang), speechCode);
  }, [todayPanchang.dateStr, todayPanchang.tithi.name, todayPanchang.nakshatra.name, lang]);

  // Check IndexedDB first for today's Panchang or persist it
  useEffect(() => {
    let active = true;
    const syncTodayFromIndexedDB = async () => {
      try {
        const roomDb = AppRoomDatabase.getInstance();
        const tStr = `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, '0')}-${String(todayDate.getDate()).padStart(2, '0')}`;
        const existing = await roomDb.panchangaDao.getByDate(tStr, profile.location);
        if (existing && existing.location === profile.location) {
          if (active) setTodayPanchang(roomDb.panchangaDao.toDomain(existing));
        } else {
          const computed = generateDailyPanchanga(
            todayDate,
            profile.location,
            profile.latitude,
            profile.longitude
          );
          if (active) setTodayPanchang(computed);
          await roomDb.panchangaDao.insert(roomDb.panchangaDao.toEntity(computed));
        }
      } catch (_e) {
        if (active) {
          setTodayPanchang(
            generateDailyPanchanga(todayDate, profile.location, profile.latitude, profile.longitude)
          );
        }
      }
    };
    syncTodayFromIndexedDB();
    return () => {
      active = false;
    };
  }, [todayDate, profile.location, profile.latitude, profile.longitude]);

  // Month navigation (anchored at local noon to prevent DST/timezone day shifts)
  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1, 12, 0, 0));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1, 12, 0, 0));
  };

  const jumpToToday = () => {
    setCurrentDate(new Date());
  };

  // Synchronous fallback grid while IndexedDB resolves on very first mount
  const fallbackDays = useMemo(() => {
    return generateMonthlyCalendarGrid(
      year,
      month,
      profile.location,
      profile.latitude,
      profile.longitude
    );
  }, [year, month, profile.location, profile.latitude, profile.longitude]);

  // Load monthly Panchang table from local IndexedDB first, or compute & cache it
  useEffect(() => {
    let isMounted = true;
    const loadMonthlyTableFromIndexedDB = async () => {
      try {
        const roomDb = AppRoomDatabase.getInstance();
        const result = await roomDb.monthlyPanchangDao.getOrComputeMonth(
          year,
          month,
          profile.location,
          profile.latitude,
          profile.longitude,
          roomDb.panchangaDao
        );
        const totalCached = await roomDb.monthlyPanchangDao.count();

        if (isMounted) {
          setCalendarDays(result.days);
          setCacheMetadata({
            isFromCache: result.isFromCache,
            cachedAt: result.cachedAt,
            totalCachedMonths: totalCached,
          });
        }

        // Pre-fetch next and previous months into IndexedDB for zero-latency offline navigation
        roomDb.monthlyPanchangDao
          .prefetchAdjacentMonths(
            year,
            month,
            profile.location,
            profile.latitude,
            profile.longitude,
            roomDb.panchangaDao
          )
          .then(async () => {
            if (isMounted) {
              const updatedCount = await roomDb.monthlyPanchangDao.count();
              setCacheMetadata((prev) => ({ ...prev, totalCachedMonths: updatedCount }));
            }
          })
          .catch(() => {});
      } catch (_err) {
        if (isMounted) {
          setCalendarDays(fallbackDays);
        }
      }
    };

    loadMonthlyTableFromIndexedDB();
    return () => {
      isMounted = false;
    };
  }, [year, month, profile.location, profile.latitude, profile.longitude, fallbackDays]);

  // Pre-cache 12 future months in IndexedDB for complete offline readiness
  const handlePreCacheNext12Months = useCallback(async () => {
    if (isPreCachingYear) return;
    setIsPreCachingYear(true);
    setYearPreCachedSuccess(false);
    try {
      const roomDb = AppRoomDatabase.getInstance();
      for (let offset = 0; offset < 12; offset++) {
        const target = new Date(year, month + offset, 1);
        await roomDb.monthlyPanchangDao.getOrComputeMonth(
          target.getFullYear(),
          target.getMonth(),
          profile.location,
          profile.latitude,
          profile.longitude,
          roomDb.panchangaDao
        );
      }
      const totalCached = await roomDb.monthlyPanchangDao.count();
      setCacheMetadata((prev) => ({
        ...prev,
        isFromCache: true,
        totalCachedMonths: totalCached,
      }));
      setYearPreCachedSuccess(true);
      roomDb.notifyListeners();
      setTimeout(() => setYearPreCachedSuccess(false), 4000);
    } catch (_e) {
      // Ignore
    } finally {
      setIsPreCachingYear(false);
    }
  }, [year, month, profile.location, profile.latitude, profile.longitude, isPreCachingYear]);

  const displayedDays = calendarDays.length > 0 ? calendarDays : fallbackDays;

  const monthLabel = getMonthName(month, lang);
  const weekdays = getWeekdayNames(lang);

  const todayStr = useMemo(() => {
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  }, []);

  const handleExportPDF = () => {
    const currentMonthPanchangs = displayedDays
      .filter(d => d.isCurrentMonth)
      .map(d => d.panchang);
    exportMonthlyPanchangToPDF(currentMonthPanchangs, year, month, profile, []);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Living Panchang Banner - Today's Divine Overview */}
      <div className="bg-gradient-to-br from-amber-900/90 via-stone-900 to-orange-950/90 dark:from-amber-900/90 dark:via-stone-900 dark:to-orange-950/90 rounded-3xl p-5 sm:p-7 text-white shadow-xl border border-amber-500/25 relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-amber-500/20 text-amber-300 border border-amber-400/30">
                  {t('todayPanchang')}
                </span>
                <span className="text-stone-400 text-xs">•</span>
                <span className="text-xs text-amber-100 font-bold">{getLocalizedLocation(profile.location, lang)}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/10 text-amber-200 border border-white/15">
                  {getRegionalTradition(profile.location, profile.state, profile.district).badgeLabel}
                </span>
                <span className="text-stone-400 text-xs">•</span>
                <span className="text-xs text-amber-200/80">{getLocalizedSamvat(todayPanchang.samvat, lang)}</span>
              </div>

              <h2 className={`${isElder ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'} font-serif font-black text-white tracking-tight flex items-baseline gap-2 flex-wrap`}>
                <span>{getLocalizedTithiName(todayPanchang.tithi.name, lang)}</span>
                <span className="text-sm font-sans font-normal text-amber-300">
                  ({getLocalizedPaksha(todayPanchang.tithi.paksha, lang)})
                </span>
              </h2>

              <p className="text-stone-300 text-xs sm:text-sm mt-1">
                {getLocalizedVaraName(todayPanchang.vara, lang)} • {t('nakshatra')}: <strong className="text-white">{getLocalizedNakshatraName(todayPanchang.nakshatra.name, lang)}</strong> • {t('yoga')}: <strong className="text-white">{getLocalizedYoga(todayPanchang.yoga, lang).name}</strong>
              </p>
            </div>

            {/* Quick Actions & Timings - Vertical stack & full-width buttons on mobile */}
            <div className="w-full lg:w-auto flex flex-col sm:grid sm:grid-cols-2 lg:flex lg:flex-row lg:items-center gap-2.5 sm:gap-3">
              <div className="grid grid-cols-1 xs:grid-cols-2 sm:contents gap-2.5">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 sm:px-4 border border-white/15 min-w-0">
                  <div className="text-[11px] text-amber-300 font-bold">{t('abhijitMuhurta')}</div>
                  <div className="text-sm sm:text-base font-mono font-bold text-white whitespace-nowrap">
                    {todayPanchang.shubhaTimings.abhijit}
                  </div>
                </div>

                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 sm:px-4 border border-white/15 min-w-0">
                  <div className="text-[11px] text-rose-300 font-bold">{t('rahuKalam')}</div>
                  <div className="text-sm sm:text-base font-mono font-bold text-rose-200 whitespace-nowrap">
                    {todayPanchang.ashubhaTimings.rahuKalam}
                  </div>
                </div>
              </div>

              <button
                onClick={() => onSelectDate(todayPanchang)}
                className="w-full sm:w-auto min-h-[44px] justify-center px-4 py-3 rounded-2xl text-xs font-black bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-slate-950 shadow-lg shadow-amber-500/25 transition-all flex items-center gap-2 whitespace-nowrap"
              >
                <span>{t('viewDetails')}</span>
              </button>

              <button
                onClick={() => onPlayTodayAudio(todayPanchang)}
                onPointerEnter={() => {
                  const speechCode = LANGUAGE_OPTIONS.find((l) => l.code === lang)?.speechCode || 'en-IN';
                  audioNarration.prefetch(buildPanchangaSpokenText(todayPanchang, lang), speechCode);
                }}
                className={`w-full sm:w-auto min-h-[44px] justify-center p-3 rounded-2xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  isTodayAudioPlaying && !isTodayAudioLoading
                    ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-400 shadow-lg shadow-rose-600/30 animate-pulse'
                    : 'bg-white/15 hover:bg-white/25 text-white border-white/20'
                }`}
                title={isTodayAudioPlaying ? t('stopAudio') : t('listenAudio')}
              >
                {isTodayAudioLoading ? (
                  <Sparkles className="w-4 h-4 animate-spin text-amber-300" />
                ) : isTodayAudioPlaying ? (
                  <VolumeX className="w-4 h-4 text-white" />
                ) : (
                  <Volume2 className="w-4 h-4 text-amber-300" />
                )}
                <span className="text-xs font-semibold">
                  {isTodayAudioLoading
                    ? 'Loading voice...'
                    : isTodayAudioPlaying
                    ? t('stopAudio')
                    : t('audio')}
                </span>
              </button>
            </div>
          </div>

          {/* Quick Muhurta Finder Banner */}
          <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="text-amber-100 font-medium">
                {t('muhurtaBannerPrompt')}
              </span>
            </div>

            <button
              onClick={onNavigateToMuhurta}
              className="text-xs font-bold text-amber-300 hover:text-white flex items-center gap-1 bg-white/10 px-3 py-1.5 rounded-xl border border-amber-300/30 transition-colors"
            >
              <span>{t('muhurtaTab')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Living Personalized Recommendations (Tara Bala, Chandra Bala & Role Timing) */}
      <PersonalizedRecommendationsView
        day={todayPanchang}
        profile={profile}
        language={profile.language}
        onOpenAdvisor={onOpenAIAssistant}
        onOpenTemples={onOpenNeighboringTemples}
        onRequestSignIn={onRequestSignIn}
      />

      {/* Calendar Header with Navigation */}
      <div className="bg-white rounded-3xl p-4 sm:p-6 border border-amber-200 shadow-sm">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="font-serif font-black text-xl sm:text-2xl text-slate-900 tracking-tight flex items-center gap-2">
                <span>{monthLabel} {year}</span>
              </h3>

              {/* IndexedDB Local Cache Status Pill */}
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${
                  isOffline
                    ? 'bg-amber-50 text-amber-900 border-amber-300'
                    : cacheMetadata.isFromCache
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
                title="Monthly Panchang table cached in local IndexedDB for instant offline browsing"
              >
                {isOffline ? (
                  <>
                    <WifiOff className="w-3 h-3 text-amber-700" />
                    <span>Offline • Loaded from IndexedDB</span>
                  </>
                ) : (
                  <>
                    <Database className="w-3 h-3 text-emerald-600" />
                    <span>
                      {cacheMetadata.isFromCache ? 'IndexedDB Instant Cache' : 'Cached to IndexedDB'}
                      {cacheMetadata.totalCachedMonths > 0 ? ` (${cacheMetadata.totalCachedMonths} mo)` : ''}
                    </span>
                  </>
                )}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {t('calendarHelpText')}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
            <button
              onClick={handlePreCacheNext12Months}
              disabled={isPreCachingYear}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                yearPreCachedSuccess
                  ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                  : 'bg-stone-100 hover:bg-stone-200 text-stone-800 border-stone-300'
              }`}
              title="Compute and save the next 12 monthly Panchang tables into local IndexedDB for offline access"
            >
              {yearPreCachedSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>12 Months Cached Offline</span>
                </>
              ) : (
                <>
                  <DownloadCloud className={`w-3.5 h-3.5 text-stone-700 ${isPreCachingYear ? 'animate-bounce' : ''}`} />
                  <span>{isPreCachingYear ? 'Caching 12 Months...' : 'Offline Sync (12 Mo)'}</span>
                </>
              )}
            </button>

            <button
              onClick={jumpToToday}
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              {t('today')}
            </button>

            <button
              onClick={handleExportPDF}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 transition-colors shadow-2xs"
            >
              <FileDown className="w-3.5 h-3.5 text-amber-700" />
              <span>{t('exportPdf')}</span>
            </button>

            <div className="flex items-center rounded-xl border border-slate-200 overflow-hidden bg-white shadow-2xs">
              <button
                onClick={prevMonth}
                className="p-2 hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors"
                title={t('previousMonth')}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="w-[1px] h-4 bg-slate-200" />
              <button
                onClick={nextMonth}
                className="p-2 hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors"
                title={t('nextMonth')}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Days of week header */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 mt-4 text-center">
          {weekdays.map((w, idx) => (
            <div
              key={w}
              className={`py-2 text-xs font-bold uppercase tracking-wider ${
                idx === 0 ? 'text-rose-600 bg-rose-50/50 rounded-xl' : idx === 6 ? 'text-amber-800 bg-amber-50/50 rounded-xl' : 'text-slate-600'
              }`}
            >
              {w}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 mt-2">
          {displayedDays.map((cell, idx) => {
            const { date, isCurrentMonth, panchang } = cell;
            const dateStr = panchang.dateStr;
            const isToday = dateStr === todayStr;
            const hasSpecialEvent = panchang.specialEvents && panchang.specialEvents.length > 0;
            const isEkadashi = panchang.tithi.name.includes('Ekadashi');
            const isPurnima = panchang.tithi.name === 'Purnima';
            const isAmavasya = panchang.tithi.name === 'Amavasya';
            const isShukla = panchang.tithi.paksha === 'Shukla';

            return (
              <div
                key={idx}
                onClick={() => onSelectDate(panchang)}
                className={`group relative rounded-xl sm:rounded-2xl border transition-all cursor-pointer flex flex-col justify-between min-w-0 overflow-hidden ${
                  isElder ? 'min-h-[82px] sm:min-h-[105px] p-1.5 sm:p-3' : 'min-h-[68px] sm:min-h-[92px] p-1 sm:p-2.5'
                } ${
                  isToday
                    ? 'bg-amber-100/60 border-amber-500 shadow-md ring-2 ring-amber-400/50'
                    : isCurrentMonth
                    ? 'bg-white hover:bg-amber-50/40 border-slate-200/90 hover:border-amber-400'
                    : 'bg-slate-50/60 border-slate-100 opacity-40 hover:opacity-80'
                }`}
              >
                {/* Cell Top Header: Date number & Moon icon */}
                <div className="flex items-center justify-between gap-0.5">
                  <span
                    className={`font-bold rounded-md sm:rounded-lg text-xs sm:text-sm flex items-center justify-center ${
                      isToday
                        ? 'w-5 h-5 sm:w-6 sm:h-6 bg-amber-600 text-white font-extrabold shadow-xs'
                        : isCurrentMonth
                        ? 'text-slate-800'
                        : 'text-slate-400'
                    }`}
                  >
                    {date.getDate()}
                  </span>

                  <div className="flex items-center gap-0.5 shrink-0">
                    {isPurnima ? (
                      <span className="text-amber-500 font-bold text-[10px] sm:text-xs" title={t('purnima')}>🌕</span>
                    ) : isAmavasya ? (
                      <span className="text-slate-700 font-bold text-[10px] sm:text-xs" title={t('amavasya')}>🌑</span>
                    ) : isShukla ? (
                      <span className="text-amber-500 text-[9px] sm:text-[11px]" title={t('shuklaPaksha')}>🌓</span>
                    ) : (
                      <span className="text-slate-400 text-[9px] sm:text-[11px]" title={t('krishnaPaksha')}>🌗</span>
                    )}
                  </div>
                </div>

                {/* Compact Tithi label (plus Nakshatra on tablet/desktop) */}
                <div className="my-0.5 sm:my-1 space-y-0.5 min-w-0">
                  <div
                    className={`${isElder ? 'text-[10px] sm:text-xs' : 'text-[9px] sm:text-[11px]'} font-bold leading-tight truncate ${
                      isEkadashi ? 'text-indigo-700' : isPurnima ? 'text-amber-800' : 'text-slate-800'
                    }`}
                  >
                    {getLocalizedTithiName(panchang.tithi.name, lang).split(' ')[0]}
                  </div>
                  <div className={`hidden sm:block ${isElder ? 'text-[11px]' : 'text-[10px]'} text-slate-500 truncate`}>
                    {getLocalizedNakshatraName(panchang.nakshatra.name, lang)}
                  </div>
                </div>

                {/* Mobile Auspicious Dot Indicator & Desktop Event Tag */}
                <div className="min-h-[10px] sm:min-h-[18px] flex items-center">
                  {/* Compact Dot on Mobile (< 640px) */}
                  <div className="sm:hidden flex items-center gap-1">
                    {hasSpecialEvent ? (
                      <span className="w-2 h-2 rounded-full bg-amber-500 ring-1 ring-amber-300" title={panchang.specialEvents[0]?.title} />
                    ) : panchang.marriageSuitability.isVivahaMuhurta ? (
                      <span className="w-2 h-2 rounded-full bg-rose-500" title="Marriage Muhurta" />
                    ) : panchang.businessSuitability.rating === 'Excellent' ? (
                      <span className="w-2 h-2 rounded-full bg-emerald-500" title="Good" />
                    ) : null}
                  </div>

                  {/* Full Tag on Tablet/Desktop (sm+) */}
                  <div className="hidden sm:block w-full min-w-0">
                    {hasSpecialEvent ? (
                      (() => {
                        const locEv = getLocalizedSpecialEvent(panchang.specialEvents[0], lang);
                        return (
                          <div
                            className="text-[10px] font-bold text-amber-950 bg-amber-200/90 rounded px-1.5 py-0.5 truncate border border-amber-300"
                            title={locEv.description}
                          >
                            {locEv.title}
                          </div>
                        );
                      })()
                    ) : panchang.marriageSuitability.isVivahaMuhurta ? (
                      <div className="text-[10px] font-semibold text-rose-800 bg-rose-100 rounded px-1 py-0.5 truncate">
                        {t('marriage').split(' ')[0]}
                      </div>
                    ) : panchang.businessSuitability.rating === 'Excellent' ? (
                      <div className="text-[10px] font-semibold text-emerald-800 bg-emerald-100 rounded px-1 py-0.5 truncate">
                        {t('good')}
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
};
