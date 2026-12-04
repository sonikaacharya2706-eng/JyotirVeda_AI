import React, { useState, useEffect, useRef } from 'react';
import {
  Compass,
  Calendar as CalendarIcon,
  CalendarCheck,
  BookOpen,
  MapPin,
  Sparkles,
  Volume2,
  VolumeX,
  FileDown,
  Globe,
  Eye,
  ChevronDown,
  Navigation,
  Loader2,
  Check,
  User,
  LogIn,
  LogOut,
  UserPlus,
  Users,
  Settings,
  Trash2,
  Sun,
  Moon,
  MoreVertical,
  WifiOff,
  CheckCircle2,
} from 'lucide-react';
import { FEATURE_FLAGS } from '../config/featureFlags';
import { UserProfile } from '../types/panchanga';
import {
  SupportedLanguage,
  LANGUAGE_OPTIONS,
  getTranslation,
  getLocalizedOccupationTitle,
  getLocalizedLocation,
  getLocalizedUserName,
  getLocalizedRashiName,
  getLocalizedNakshatraName,
} from '../utils/translations';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  profile: UserProfile;
  isGuestMode?: boolean;
  allProfiles?: UserProfile[];
  onSelectProfile?: (profile: UserProfile) => void;
  onOpenAuthModal?: (mode?: 'signin' | 'add_account') => void;
  onOneClickGoogleSignIn?: () => void;
  onSignOut?: () => void;
  onDeleteProfile?: (profileId: string) => Promise<void>;
  onUpdateLanguage: (lang: SupportedLanguage) => void;
  onOpenLocationPicker: () => void;
  onAutoGPS?: () => void;
  isDetectingGPS?: boolean;
  onOpenNeighboringTemples?: () => void;
  onOpenProfileEditor: () => void;
  onToggleElderMode: () => void;
  onExportPdf: () => void;
  isAudioPlaying: boolean;
  onToggleTanpura: () => void;
  isTanpuraActive: boolean;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  onOpenTranslationCorpus?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  profile,
  allProfiles = [],
  onSelectProfile,
  onOpenAuthModal,
  onSignOut,
  onDeleteProfile,
  onUpdateLanguage,
  onOpenLocationPicker,
  onAutoGPS,
  isDetectingGPS,
  onOpenNeighboringTemples,
  onOpenProfileEditor,
  onToggleElderMode,
  onExportPdf,
  onToggleTanpura,
  isTanpuraActive,
  isDarkMode = false,
  onToggleDarkMode,
  onOpenTranslationCorpus,
}) => {
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; right: number } | null>(null);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [profileDropdownCoords, setProfileDropdownCoords] = useState<{ top: number; right: number } | null>(null);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [moreMenuCoords, setMoreMenuCoords] = useState<{ top: number; right: number } | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [isSwReady, setIsSwReady] = useState<boolean>(false);
  const langButtonRef = useRef<HTMLButtonElement>(null);
  const profileButtonRef = useRef<HTMLButtonElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const langContainerRef = useRef<HTMLDivElement>(null);
  const profileContainerRef = useRef<HTMLDivElement>(null);
  const moreContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if ('serviceWorker' in navigator) {
      if (navigator.serviceWorker.controller) {
        setIsSwReady(true);
      }
      navigator.serviceWorker.ready
        .then(() => setIsSwReady(true))
        .catch(() => {});
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const t = (k: string) => getTranslation(profile.language, k);

  const currentLangObj =
    LANGUAGE_OPTIONS.find((l) => l.code === profile.language) || LANGUAGE_OPTIONS[0];

  const updateDropdownPosition = () => {
    if (langButtonRef.current) {
      const rect = langButtonRef.current.getBoundingClientRect();
      const rightOffset = Math.max(12, window.innerWidth - rect.right);
      setDropdownCoords({
        top: rect.bottom + 8,
        right: rightOffset,
      });
    }
  };

  const updateProfileDropdownPosition = () => {
    if (profileButtonRef.current) {
      const rect = profileButtonRef.current.getBoundingClientRect();
      const rightOffset = Math.max(12, window.innerWidth - rect.right);
      setProfileDropdownCoords({
        top: rect.bottom + 8,
        right: rightOffset,
      });
    }
  };

  const updateMoreMenuPosition = () => {
    if (moreButtonRef.current) {
      const rect = moreButtonRef.current.getBoundingClientRect();
      const rightOffset = Math.max(12, window.innerWidth - rect.right);
      setMoreMenuCoords({
        top: rect.bottom + 8,
        right: rightOffset,
      });
    }
  };

  const handleToggleLanguageDropdown = () => {
    if (!showLanguageDropdown) {
      updateDropdownPosition();
      setShowLanguageDropdown(true);
      setShowProfileDropdown(false);
      setShowMoreMenu(false);
    } else {
      setShowLanguageDropdown(false);
    }
  };

  const handleToggleProfileDropdown = () => {
    if (!showProfileDropdown) {
      updateProfileDropdownPosition();
      setShowProfileDropdown(true);
      setShowLanguageDropdown(false);
      setShowMoreMenu(false);
    } else {
      setShowProfileDropdown(false);
    }
  };

  const handleToggleMoreMenu = () => {
    if (!showMoreMenu) {
      updateMoreMenuPosition();
      setShowMoreMenu(true);
      setShowLanguageDropdown(false);
      setShowProfileDropdown(false);
    } else {
      setShowMoreMenu(false);
    }
  };

  // Re-calculate position when window resizes or scrolls, and close dropdowns on outside click/tap or Escape
  useEffect(() => {
    if (!showLanguageDropdown && !showProfileDropdown && !showMoreMenu) return;

    const handleReposition = () => {
      if (showLanguageDropdown) updateDropdownPosition();
      if (showProfileDropdown) updateProfileDropdownPosition();
      if (showMoreMenu) updateMoreMenuPosition();
    };

    const handleOutsidePointer = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (!target) return;

      if (showLanguageDropdown && langContainerRef.current && !langContainerRef.current.contains(target)) {
        setShowLanguageDropdown(false);
      }
      if (showMoreMenu && moreContainerRef.current && !moreContainerRef.current.contains(target)) {
        setShowMoreMenu(false);
      }
      if (showProfileDropdown && profileContainerRef.current && !profileContainerRef.current.contains(target)) {
        setShowProfileDropdown(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowLanguageDropdown(false);
        setShowMoreMenu(false);
        setShowProfileDropdown(false);
      }
    };

    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    document.addEventListener('mousedown', handleOutsidePointer);
    document.addEventListener('touchstart', handleOutsidePointer, { passive: true });
    document.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
      document.removeEventListener('mousedown', handleOutsidePointer);
      document.removeEventListener('touchstart', handleOutsidePointer);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [showLanguageDropdown, showProfileDropdown, showMoreMenu]);


  return (
    <header className="sticky top-0 z-40 w-full max-w-full bg-white/95 backdrop-blur-md border-b border-amber-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Main Header Bar - Ultra clean on mobile (3 items: Logo+City left, Menu+Avatar right) */}
        <div className="flex items-center justify-between min-h-14 sm:min-h-20 gap-2 sm:gap-3 py-1">
          
          {/* Logo & Compact City Selector */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div
              className="flex items-center gap-2 sm:gap-2.5 cursor-pointer group min-w-0"
              onClick={() => setActiveTab('calendar')}
            >
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-gradient-to-br from-amber-600 via-orange-600 to-red-700 flex items-center justify-center text-white shadow-md shadow-amber-600/25 ring-2 ring-amber-400/40 group-hover:scale-105 transition-transform shrink-0">
                <Compass className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <h1 className="font-serif font-black text-base sm:text-xl tracking-tight text-slate-900 leading-tight truncate">
                    {t('appTitle')}
                  </h1>
                  <span className="hidden sm:inline-block text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 shrink-0">
                    {t('vedic')}
                  </span>
                </div>

                {/* Compact City Selector directly below title */}
                <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenLocationPicker();
                    }}
                    className="flex items-center gap-1 text-[11px] font-semibold text-amber-900 hover:text-amber-950 bg-amber-50 hover:bg-amber-100/90 px-2 py-0.5 rounded-lg border border-amber-200 transition-colors max-w-[155px] sm:max-w-[220px]"
                    title={t('changeLocation')}
                  >
                    <MapPin className="w-3 h-3 text-amber-600 shrink-0" />
                    <span className="truncate font-medium">
                      {getLocalizedLocation(profile.location.split(',')[0], profile.language)}
                    </span>
                  </button>

                  {onAutoGPS && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onAutoGPS();
                      }}
                      disabled={isDetectingGPS}
                      className="hidden md:inline-flex p-1 rounded-md bg-stone-100 hover:bg-amber-100 text-stone-600 hover:text-amber-900 border border-stone-200 transition-colors shrink-0"
                      title={t('autoGps')}
                    >
                      {isDetectingGPS ? (
                        <Loader2 className="w-3 h-3 animate-spin text-amber-700" />
                      ) : (
                        <Navigation className="w-3 h-3 text-amber-700" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Controls Bar: Inline on wide desktop, grouped into More menu on mobile/tablet beside Profile Avatar */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="hidden lg:flex items-center gap-2 shrink-0">
            {/* Language Selector Dropdown - Floating & Unblocked */}
            <div ref={langContainerRef} className="relative shrink-0">
              <button
                ref={langButtonRef}
                onClick={handleToggleLanguageDropdown}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold text-slate-800 bg-amber-50 hover:bg-amber-100 border border-amber-300 shadow-2xs transition-colors shrink-0 cursor-pointer"
                title={t('selectLanguageTitle')}
                aria-haspopup="true"
                aria-expanded={showLanguageDropdown}
              >
                <Globe className="w-3.5 h-3.5 text-amber-700" />
                <span className="font-semibold">{currentLangObj.nativeName}</span>
                <ChevronDown
                  className={`w-3 h-3 text-slate-500 transition-transform duration-200 ${
                    showLanguageDropdown ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showLanguageDropdown && (
                <>
                  {/* Backdrop for click-away and clear layering */}
                  <div
                    className="fixed inset-0 z-[9998] bg-black/10 backdrop-blur-[0.5px]"
                    onClick={() => setShowLanguageDropdown(false)}
                    aria-hidden="true"
                  />

                  {/* Fully Visible Floating Dropdown - Positioned relative to viewport with highest z-index */}
                  <div
                    style={{
                      position: 'fixed',
                      top: dropdownCoords?.top ?? 68,
                      right: dropdownCoords?.right ?? 12,
                    }}
                    className="z-[9999] w-64 max-w-[calc(100vw-24px)] bg-white rounded-2xl shadow-2xl border-2 border-amber-400 py-2 animate-in fade-in zoom-in-95"
                    role="menu"
                    aria-label="Select Language"
                  >
                    <div className="px-3.5 py-1.5 border-b border-amber-100 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-amber-950">
                        <Globe className="w-3.5 h-3.5 text-amber-700" />
                        <span>{t('selectLanguageTitle')}</span>
                      </div>
                      <span className="text-[10px] uppercase font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded-md border border-amber-200">
                        {currentLangObj.nativeName}
                      </span>
                    </div>

                    <div className="py-1 max-h-[65vh] overflow-y-auto">
                      {LANGUAGE_OPTIONS.map((lang) => {
                        const isSelected = profile.language === lang.code;
                        return (
                          <button
                            key={lang.code}
                            onClick={() => {
                              onUpdateLanguage(lang.code);
                              setShowLanguageDropdown(false);
                            }}
                            className={`w-full text-left px-3.5 py-2.5 text-xs flex items-center justify-between transition-colors ${
                              isSelected
                                ? 'bg-amber-100/80 text-amber-950 font-bold'
                                : 'hover:bg-amber-50/80 text-slate-700'
                            }`}
                            role="menuitem"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="text-sm font-bold text-slate-900">{lang.nativeName}</span>
                              <span className="text-[11px] text-slate-500 font-medium">({lang.name})</span>
                            </div>
                            {isSelected ? (
                              <Check className="w-4 h-4 text-amber-700 stroke-[2.5]" />
                            ) : (
                              <span className="w-2 h-2 rounded-full border border-stone-300" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {onOpenTranslationCorpus && (
                      <div className="border-t border-amber-100 p-2 bg-amber-50/55">
                        <button
                          onClick={() => {
                            setShowLanguageDropdown(false);
                            onOpenTranslationCorpus();
                          }}
                          className="w-full text-center px-3 py-2 text-xs font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 rounded-xl border border-amber-300 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5 text-amber-700" />
                          <span>Indic Translation Corpora (IndiaAI / AI4Bharat)</span>
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Quick Neighboring Temples Button (Full desktop element visibility) */}
            {onOpenNeighboringTemples && (
              <button
                onClick={onOpenNeighboringTemples}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-stone-700 bg-stone-50 hover:bg-stone-100 border border-stone-200 transition-colors shrink-0"
                title={t('templesTab')}
              >
                <Compass className="w-3.5 h-3.5 text-red-600" />
                <span className="text-[11px] font-bold">{t('temples')}</span>
              </button>
            )}



            {/* Elder-Friendly Mode Toggle */}
            <button
              onClick={onToggleElderMode}
              className={`p-2 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 shrink-0 ${
                profile.isElderMode
                  ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
              title={
                profile.isElderMode
                  ? t('elderModeActive')
                  : t('enableElderMode')
              }
            >
              <Eye className="w-4 h-4" />
            </button>

            {/* PDF Export Calendar Button (Always showing full label like on desktop) */}
            <button
              onClick={onExportPdf}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-700 hover:to-amber-700 shadow-sm transition-all flex items-center gap-1.5 shrink-0"
              title={t('exportPDF')}
            >
              <FileDown className="w-3.5 h-3.5" />
              <span className="text-[11px] font-bold">{t('exportPDF')}</span>
            </button>

            {/* Tanpura Meditative Drone Toggle */}
            <button
              onClick={onToggleTanpura}
              className={`p-2 rounded-xl text-xs font-medium border transition-all shrink-0 ${
                isTanpuraActive
                  ? 'bg-amber-600 text-white border-amber-600 shadow-sm shadow-amber-500/30'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
              title={
                isTanpuraActive ? t('stop') : t('audio')
              }
            >
              {isTanpuraActive ? (
                <Volume2 className="w-4 h-4 animate-pulse" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            {/* Compact Dark / Light Mode Toggle */}
            {onToggleDarkMode && (
              <button
                onClick={onToggleDarkMode}
                className={`p-2 rounded-xl text-xs font-medium border transition-all shrink-0 cursor-pointer ${
                  isDarkMode
                    ? 'bg-slate-800 text-amber-300 border-amber-500/40 hover:bg-slate-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
                title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            )}

            {/* Desktop Offline Ready / Offline Mode Status Pill */}
            <span
              className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold border shrink-0 ${
                isOffline
                  ? 'bg-amber-50 text-amber-900 border-amber-300'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
              }`}
              title={isOffline ? 'Using cached offline Panchanga & ephemeris' : 'Service worker caching active for offline mode'}
            >
              {isOffline ? (
                <>
                  <WifiOff className="w-3 h-3 text-amber-700" />
                  <span>Offline Mode</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>{isSwReady ? 'Offline Ready' : 'Syncing Offline'}</span>
                </>
              )}
            </span>
            </div>

            {/* Responsive More / Menu Dropdown beside Profile Avatar (for mobile & tablet) */}
            <div ref={moreContainerRef} className="relative lg:hidden shrink-0">
              <button
                ref={moreButtonRef}
                onClick={handleToggleMoreMenu}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-slate-800 transition-colors cursor-pointer"
                title="Menu & Controls"
                aria-haspopup="true"
                aria-expanded={showMoreMenu}
              >
                <MoreVertical className="w-4 h-4 text-amber-800" />
              </button>

              {showMoreMenu && (
                <>
                  <div
                    className="fixed inset-0 z-[9998] bg-black/15 backdrop-blur-[0.5px]"
                    onClick={() => setShowMoreMenu(false)}
                    aria-hidden="true"
                  />
                  <div
                    style={{
                      position: 'fixed',
                      top: moreMenuCoords?.top ?? 64,
                      right: moreMenuCoords?.right ?? 12,
                    }}
                    className="z-[9999] w-68 max-w-[calc(100vw-24px)] bg-white rounded-2xl shadow-2xl border-2 border-amber-400 py-2 animate-in fade-in zoom-in-95 divide-y divide-stone-100"
                    role="menu"
                    aria-label="Controls Menu"
                  >
                    {/* Offline Ready / Offline Mode Status Banner inside Mobile Dropdown */}
                    <div className="px-3 py-2 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border w-full justify-center ${
                          isOffline
                            ? 'bg-amber-50 text-amber-900 border-amber-300'
                            : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        {isOffline ? (
                          <>
                            <WifiOff className="w-3.5 h-3.5 text-amber-700" />
                            <span>Offline Mode (Local Ephemeris)</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{isSwReady ? 'Offline Ready' : 'Caching App Shell...'}</span>
                          </>
                        )}
                      </span>
                    </div>
                    {/* Language Picker */}
                    <div className="px-3 py-2 space-y-1.5">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                        <Globe className="w-3 h-3 text-amber-700" />
                        <span>{t('selectLanguageTitle')}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        {LANGUAGE_OPTIONS.map((lang) => (
                          <button
                            key={lang.code}
                            onClick={() => {
                              onUpdateLanguage(lang.code);
                              setShowMoreMenu(false);
                            }}
                            className={`text-left px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-colors truncate ${
                              profile.language === lang.code
                                ? 'bg-amber-100 text-amber-950 font-bold border border-amber-300'
                                : 'hover:bg-amber-50 text-slate-700'
                            }`}
                          >
                            {lang.nativeName}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Quick Controls */}
                    <div className="p-2 space-y-1">
                      {onOpenNeighboringTemples && (
                        <button
                          onClick={() => {
                            setShowMoreMenu(false);
                            onOpenNeighboringTemples();
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-amber-50 flex items-center gap-2.5"
                        >
                          <Compass className="w-4 h-4 text-red-600" />
                          <span>{t('temples')}</span>
                        </button>
                      )}

                      <button
                        onClick={() => {
                          setShowMoreMenu(false);
                          onExportPdf();
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-amber-50 flex items-center gap-2.5"
                      >
                        <FileDown className="w-4 h-4 text-amber-700" />
                        <span>{t('exportPDF')}</span>
                      </button>

                      <button
                        onClick={() => {
                          onToggleTanpura();
                          setShowMoreMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-amber-50 flex items-center justify-between"
                      >
                        <span className="flex items-center gap-2.5">
                          {isTanpuraActive ? <Volume2 className="w-4 h-4 text-amber-700" /> : <VolumeX className="w-4 h-4 text-stone-500" />}
                          <span>{isTanpuraActive ? `${t('audio')} (On)` : `${t('audio')} / Tanpura`}</span>
                        </span>
                      </button>

                      <button
                        onClick={() => {
                          onToggleElderMode();
                          setShowMoreMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-amber-50 flex items-center justify-between"
                      >
                        <span className="flex items-center gap-2.5">
                          <Eye className="w-4 h-4 text-amber-700" />
                          <span>{profile.isElderMode ? t('elderModeActive') : t('enableElderMode')}</span>
                        </span>
                      </button>

                      {onToggleDarkMode && (
                        <button
                          onClick={() => {
                            onToggleDarkMode();
                            setShowMoreMenu(false);
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-amber-50 flex items-center gap-2.5"
                        >
                          {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-slate-600" />}
                          <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Profile Avatar & Interactive Account Dropdown Anchor */}
            <div ref={profileContainerRef} className="relative shrink-0">
              <button
                ref={profileButtonRef}
                onClick={handleToggleProfileDropdown}
                className="flex flex-col items-center justify-center group focus:outline-hidden px-1 shrink-0 relative"
                title={profile.isLoggedIn !== false ? `${getLocalizedUserName(profile.name, profile.language)} (${t('signedInAs')})` : t('guestMode')}
                aria-haspopup="true"
                aria-expanded={showProfileDropdown}
              >
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full ring-2 ring-amber-400 group-hover:ring-amber-500 overflow-hidden shadow-xs flex items-center justify-center bg-gradient-to-br from-amber-200 to-orange-200 text-amber-900 font-bold text-xs sm:text-sm transition-transform group-hover:scale-105 relative">
                  {profile.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt={profile.name || 'Devotee'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : (
                    <span>{profile.name ? profile.name[0].toUpperCase() : 'D'}</span>
                  )}

                  {/* Active Signed-in green indicator dot */}
                  {!profile.isGuestMode && profile.isLoggedIn !== false && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full" />
                  )}
                </div>
                <span className="text-[10px] sm:text-[11px] font-semibold text-slate-800 group-hover:text-amber-900 tracking-tight mt-0.5 max-w-[75px] truncate text-center leading-none">
                  {profile.isGuestMode || profile.isLoggedIn === false
                    ? t('guest')
                    : (profile.name ? profile.name.split(' ')[0] : 'Devotee')}
                </span>
              </button>

              {/* Floating Profile & Accounts Menu */}
              {showProfileDropdown && (
                <>
                  {/* Backdrop */}
                  <div
                    className="fixed inset-0 z-[9998] bg-black/10 backdrop-blur-[0.5px]"
                    onClick={() => setShowProfileDropdown(false)}
                    aria-hidden="true"
                  />

                  {/* Floating Container */}
                  <div
                    style={{
                      position: 'fixed',
                      top: profileDropdownCoords?.top ?? 68,
                      right: profileDropdownCoords?.right ?? 12,
                    }}
                    className="z-[9999] w-72 sm:w-80 max-w-[calc(100vw-24px)] bg-white rounded-2xl shadow-2xl border-2 border-amber-400 py-3 animate-in fade-in zoom-in-95 divide-y divide-stone-100"
                    role="menu"
                    aria-label="Devotee Accounts"
                  >
                    {/* Active Devotee Summary Header */}
                    <div className="px-4 pb-3">
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white font-bold text-base flex items-center justify-center shadow-xs shrink-0 ring-2 ring-amber-300 overflow-hidden">
                          {profile.avatarUrl ? (
                            <img
                              src={profile.avatarUrl}
                              alt={profile.name || 'Devotee'}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span>{profile.name ? profile.name[0].toUpperCase() : 'D'}</span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <h3 className="font-bold text-slate-900 text-sm truncate">
                              {profile.isGuestMode || profile.isLoggedIn === false
                                ? t('guestMode')
                                : (profile.name || 'Devotee')}
                            </h3>
                            <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full ${
                              !profile.isGuestMode && profile.isLoggedIn !== false
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : 'bg-stone-100 text-stone-600'
                            }`}>
                              {!profile.isGuestMode && profile.isLoggedIn !== false ? t('signedIn') : t('guest')}
                            </span>
                          </div>

                          {!profile.isGuestMode && profile.isLoggedIn !== false && (profile.rashi || profile.nakshatra) ? (
                            <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200 text-[10px] font-extrabold max-w-full truncate">
                              <Sparkles className="w-3 h-3 text-amber-700 shrink-0" />
                              <span className="truncate">
                                {[
                                  profile.rashi ? getLocalizedRashiName(profile.rashi, profile.language) : null,
                                  profile.nakshatra ? getLocalizedNakshatraName(profile.nakshatra, profile.language) : null,
                                ]
                                  .filter(Boolean)
                                  .join(' • ')}
                              </span>
                            </div>
                          ) : (
                            <div className="text-xs text-amber-900 font-medium truncate mt-0.5">
                              {getLocalizedOccupationTitle(profile.occupation, profile.language)}
                            </div>
                          )}

                          <div className="text-[11px] text-stone-500 truncate mt-0.5">
                            {profile.gmail ? `${profile.gmail} · ` : (profile.gotra ? `${profile.gotra} · ` : '')}{getLocalizedLocation(profile.location, profile.language)}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Saved Accounts on this Device */}
                    {allProfiles && allProfiles.length > 0 && (
                      <div className="py-2.5 px-3">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400 px-1 mb-1.5 flex items-center justify-between">
                          <span>{t('accountsOnDevice')}</span>
                          <span className="font-mono text-[9px] bg-stone-100 px-1.5 py-0.2 rounded-md">
                            {allProfiles.length}
                          </span>
                        </div>

                        <div className="space-y-1 max-h-40 overflow-y-auto pr-0.5">
                          {allProfiles.map((p) => {
                            const isCurrent = profile.id === p.id && profile.isLoggedIn !== false;

                            return (
                              <button
                                key={p.id}
                                onClick={() => {
                                  if (!isCurrent) {
                                    onSelectProfile?.(p);
                                  }
                                  setShowProfileDropdown(false);
                                }}
                                className={`w-full text-left px-2.5 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                                  isCurrent
                                    ? 'bg-amber-100/70 text-amber-950 font-bold border border-amber-300'
                                    : 'hover:bg-amber-50 text-slate-700'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div className="w-6 h-6 rounded-full bg-stone-200 text-stone-700 font-bold text-[10px] flex items-center justify-center shrink-0">
                                    {p.name ? p.name[0].toUpperCase() : 'D'}
                                  </div>
                                  <div className="truncate">
                                    <div className="truncate font-semibold">{getLocalizedUserName(p.name, profile.language)}</div>
                                    <div className="text-[10px] text-stone-400 truncate">
                                      {getLocalizedOccupationTitle(p.occupation, profile.language)}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0 ml-1.5">
                                  {isCurrent ? (
                                    <Check className="w-4 h-4 text-amber-700 stroke-[2.5]" />
                                  ) : onDeleteProfile ? (
                                    <span
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onDeleteProfile(p.id);
                                      }}
                                      className="p-1 rounded text-stone-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                                      title={t('removeAccount')}
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </span>
                                  ) : null}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Primary Actions: Add Account, Settings, Sign Out / Sign In */}
                    <div className="pt-2 px-2 space-y-1">
                      {/* Add Account Option */}
                      <button
                        onClick={() => {
                          setShowProfileDropdown(false);
                          onOpenAuthModal?.('add_account');
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-amber-900 hover:bg-amber-50 transition-colors flex items-center gap-2.5"
                      >
                        <UserPlus className="w-4 h-4 text-amber-700" />
                        <span>+ {t('addAccount')}</span>
                      </button>

                      {/* Switch Account / Sign In */}
                      <button
                        onClick={() => {
                          setShowProfileDropdown(false);
                          onOpenAuthModal?.('signin');
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-stone-50 transition-colors flex items-center gap-2.5"
                      >
                        <LogIn className="w-4 h-4 text-stone-600" />
                        <span>{t('switchAccount')} / {t('signIn')}</span>
                      </button>

                      {/* Edit Birth Details */}
                      <button
                        onClick={() => {
                          setShowProfileDropdown(false);
                          onOpenProfileEditor();
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-stone-50 transition-colors flex items-center gap-2.5"
                      >
                        <Settings className="w-4 h-4 text-stone-600" />
                        <span>{!profile.isGuestMode && profile.isLoggedIn !== false ? 'Edit Birth Details' : t('profileSettings')}</span>
                      </button>

                      {/* Remove Account Option (for currently active account) */}
                      {!profile.isGuestMode && profile.isLoggedIn !== false && onDeleteProfile && (
                        <button
                          onClick={() => {
                            setShowProfileDropdown(false);
                            onDeleteProfile(profile.id);
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors flex items-center gap-2.5"
                        >
                          <Trash2 className="w-4 h-4 text-rose-600" />
                          <span>{t('removeAccount')}</span>
                        </button>
                      )}

                      {/* Sign Out button (only if signed in) */}
                      {!profile.isGuestMode && profile.isLoggedIn !== false ? (
                        <button
                          onClick={() => {
                            setShowProfileDropdown(false);
                            onSignOut?.();
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors flex items-center gap-2.5"
                        >
                          <LogOut className="w-4 h-4 text-rose-600" />
                          <span>Sign Out</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            setShowProfileDropdown(false);
                            onOpenAuthModal?.('signin');
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 transition-colors flex items-center gap-2.5"
                        >
                          <LogIn className="w-4 h-4 text-amber-700" />
                          <span>{t('signIn')}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

          </div>
        </div>

        {/* Primary Navigation Tabs - Hidden on mobile (handled by sticky bottom bar) */}
        <nav className="hidden md:flex items-center gap-2 overflow-x-auto pb-2.5 pt-1 scrollbar-none border-t border-amber-100">
          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
              activeTab === 'calendar'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>{t('calendarTab')}</span>
          </button>

          {/* Dedicated Shubha Muhurta Finder */}
          <button
            onClick={() => setActiveTab('muhurta')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
              activeTab === 'muhurta'
                ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-sm'
                : 'text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>{t('muhurtaTab')}</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-200 text-amber-900 font-extrabold">
              {t('marriageSub')}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('reminders')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
              activeTab === 'reminders'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>{t('eventsTab')}</span>
          </button>

          {FEATURE_FLAGS.ENABLE_ASTROLOGICAL_JOURNAL && (
            <button
              onClick={() => setActiveTab('journal')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
                activeTab === 'journal'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{t('journalTab')}</span>
            </button>
          )}
        </nav>
      </div>
    </header>
  );
};
