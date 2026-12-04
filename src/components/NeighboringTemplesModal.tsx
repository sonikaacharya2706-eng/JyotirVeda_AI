import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Sparkles,
  MapPin,
  Calendar,
  X,
  Plus,
  Volume2,
  VolumeX,
  Compass,
  Check,
  Heart,
  Flame,
  Map as MapIcon,
  SlidersHorizontal,
  LocateFixed,
  Search,
} from 'lucide-react';
import { LiveTempleMap } from './LiveTempleMap';
import { parseJsonResponse } from '../utils/safeApiJson';
import {
  getUpcomingTempleEvents,
  getNeighboringTemples,
  TempleEvent,
  NeighboringTempleWithDistance,
} from '../utils/neighboringTemples';
import { UserProfile } from '../types/panchanga';
import { formatDateDDMMYYYY } from '../utils/panchangaEngine';
import {
  SupportedLanguage,
  getTranslation,
  getLocalizedDeityName,
  getLocalizedLocation,
  getLocalizedTempleDescription,
  getLocalizedTempleEventSignificance,
} from '../utils/translations';
import { audioNarration } from '../utils/audioNarration';
import { AppRoomDatabase } from '../db/room/AppDatabase';
import { FEATURE_FLAGS } from '../config/featureFlags';

interface NeighboringTemplesModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  language: SupportedLanguage;
  onAddEventToReminders: (reminder: {
    title: string;
    dateStr: string;
    category: 'festival';
    notifyDaysBefore: number[];
    notes?: string;
  }) => void;
}

const RADIUS_PRESETS = [
  { km: 10, label: '10 km', tier: 'Local Nagar' },
  { km: 50, label: '50 km', tier: 'Sub-Regional' },
  { km: 100, label: '100 km', tier: 'Kshetra Belt' },
  { km: 250, label: '250 km', tier: 'Statewide' },
  { km: 500, label: '500 km', tier: 'Zonal' },
  { km: 1500, label: '1500 km', tier: 'All-India' },
];

export const NeighboringTemplesModal: React.FC<NeighboringTemplesModalProps> = ({
  isOpen,
  onClose,
  profile,
  language,
  onAddEventToReminders,
}) => {
  const [activeTab, setActiveTab] = useState<'events' | 'temples' | 'maps'>('temples');
  const [selectedDistance, setSelectedDistance] = useState<number>(100);
  const [addedEvents, setAddedEvents] = useState<Set<string>>(new Set());
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [favoriteTemples, setFavoriteTemples] = useState<Set<string>>(new Set());

  // Live online/offline tracking for automatic Google Map <-> Proximity Radar switching
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [mapLoadFailed, setMapLoadFailed] = useState<boolean>(false);
  const [selectedMapTempleId, setSelectedMapTempleId] = useState<string | null>(null);
  const [hoveredTempleId, setHoveredTempleId] = useState<string | null>(null);
  const [selectionSeq, setSelectionSeq] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const templeCardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setMapLoadFailed(false);
    };
    const handleOffline = () => {
      setIsOnline(false);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Google Maps Grounding state
  const [mapsQuery, setMapsQuery] = useState('');
  const [isMapsLoading, setIsMapsLoading] = useState(false);
  const [mapsResult, setMapsResult] = useState<{
    text: string;
    mapsLinks: { title: string; uri: string }[];
  } | null>(null);

  const userLat = profile.latitude || 12.9716;
  const userLng = profile.longitude || 77.5946;
  const isKannada = language === 'kn';

  const allTemplesSorted = useMemo(() => {
    return getNeighboringTemples(userLat, userLng, 2500);
  }, [userLat, userLng]);

  const nearestTemples = useMemo(() => {
    const base = getNeighboringTemples(userLat, userLng, selectedDistance);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.deity.toLowerCase().includes(q) ||
        t.town.toLowerCase().includes(q) ||
        t.district.toLowerCase().includes(q) ||
        t.state.toLowerCase().includes(q)
    );
  }, [userLat, userLng, selectedDistance, searchQuery]);

  const upcomingEvents = useMemo(() => {
    const base = getUpcomingTempleEvents(userLat, userLng, selectedDistance);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      ({ temple, event }) =>
        temple.name.toLowerCase().includes(q) ||
        temple.deity.toLowerCase().includes(q) ||
        temple.town.toLowerCase().includes(q) ||
        event.title.toLowerCase().includes(q)
    );
  }, [userLat, userLng, selectedDistance, searchQuery]);

  // Keep a valid selected temple for the map inspector
  const activeSelectedTemple: NeighboringTempleWithDistance | null = useMemo(() => {
    if (nearestTemples.length === 0) return null;
    if (selectedMapTempleId) {
      const found = nearestTemples.find((t) => t.id === selectedMapTempleId);
      if (found) return found;
    }
    return nearestTemples[0];
  }, [nearestTemples, selectedMapTempleId]);

  const handleSelectTemple = (templeId: string, fromMapPin: boolean) => {
    setSelectedMapTempleId(templeId);
    setSelectionSeq((seq) => seq + 1);
    if (fromMapPin) {
      window.setTimeout(() => {
        const el = templeCardRefs.current[templeId];
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 40);
    }
  };

  useEffect(() => {
    setSelectionSeq(0);
  }, [selectedDistance, searchQuery, userLat, userLng]);

  useEffect(() => {
    if (!FEATURE_FLAGS.ENABLE_GOOGLE_MAPS && activeTab === 'maps') {
      setActiveTab('temples');
    }
  }, [activeTab]);

  useEffect(() => {
    if (nearestTemples.length > 0 && (!selectedMapTempleId || !nearestTemples.some((t) => t.id === selectedMapTempleId))) {
      setSelectedMapTempleId(nearestTemples[0].id);
    }
  }, [nearestTemples, selectedMapTempleId]);

  const handleSearchGoogleMaps = async (customQuery?: string) => {
    if (!FEATURE_FLAGS.ENABLE_GOOGLE_MAPS) return;
    const q = customQuery !== undefined ? customQuery : mapsQuery;
    setIsMapsLoading(true);
    try {
      const res = await fetch('/api/gemini/grounded-temples', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lat: userLat,
          lng: userLng,
          location: profile.location || 'Bengaluru',
          query:
            q ||
            `Prominent ancient Hindu temples and sacred kshetras within ${selectedDistance} km of ${profile.location}`,
          deity: profile.familyDeity,
          language,
        }),
      });
      const data = await parseJsonResponse<{ text?: string; mapsLinks?: { title: string; uri: string }[] }>(res);
      if (data && data.text) {
        setMapsResult({
          text: data.text,
          mapsLinks: data.mapsLinks || [],
        });
      }
    } catch (_err) {
      // Graceful fallback
    } finally {
      setIsMapsLoading(false);
    }
  };

  if (!isOpen) return null;

  const handlePlayAudio = (id: string, text: string) => {
    if (playingAudioId === id) {
      audioNarration.stop();
      setPlayingAudioId(null);
    } else {
      audioNarration.stop();
      setPlayingAudioId(id);
      const speechCode =
        language === 'kn'
          ? 'kn-IN'
          : language === 'hi'
          ? 'hi-IN'
          : language === 'te'
          ? 'te-IN'
          : language === 'ta'
          ? 'ta-IN'
          : language === 'ml'
          ? 'ml-IN'
          : language === 'sa'
          ? 'sa-IN'
          : 'en-IN';

      audioNarration.speak(text, {
        lang: speechCode,
        onEnd: () => setPlayingAudioId(null),
        onError: () => setPlayingAudioId(null),
      });
    }
  };

  const handleAddReminder = (temple: NeighboringTempleWithDistance, event: TempleEvent) => {
    onAddEventToReminders({
      title: `${temple.name}: ${event.title}`,
      dateStr: event.dateStr,
      category: 'festival',
      notifyDaysBefore: [1, 3],
      notes: `${event.significance} Ritual: ${event.ritualGuide}`,
    });

    setAddedEvents((prev) => new Set(prev).add(event.id));

    const roomDb = AppRoomDatabase.getInstance();
    roomDb.userOpinionDao.insert({
      id: `op_temple_${Date.now()}`,
      category: 'temple_events',
      sentiment: 'positive',
      featureContext: `${temple.name} - ${event.title}`,
      comment: 'Devotee added neighboring temple festival to reminders',
      rating: 5,
      learnedContextTag: `prefers_${temple.deity.toLowerCase().replace(/[^a-z]/g, '_')}`,
      createdAt: Date.now(),
    });
  };

  const handleToggleFavorite = async (temple: NeighboringTempleWithDistance) => {
    const isFav = favoriteTemples.has(temple.id);
    const updated = new Set(favoriteTemples);
    if (isFav) {
      updated.delete(temple.id);
    } else {
      updated.add(temple.id);
    }
    setFavoriteTemples(updated);

    const roomDb = AppRoomDatabase.getInstance();
    await roomDb.userOpinionDao.insert({
      id: `op_fav_temple_${Date.now()}`,
      category: 'temple_events',
      sentiment: isFav ? 'negative' : 'positive',
      featureContext: temple.name,
      comment: isFav ? 'Removed from favorites' : 'Favorited neighboring temple',
      rating: isFav ? 2 : 5,
      learnedContextTag: `favorite_temple_${temple.town.toLowerCase()}`,
      createdAt: Date.now(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-t-2xl sm:rounded-3xl shadow-2xl border border-amber-300 w-full max-w-6xl h-[92dvh] sm:h-auto sm:max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95">
        {/* Compact Sticky Header */}
        <div className="sticky top-0 z-10 bg-gradient-to-r from-red-800 via-amber-700 to-orange-700 px-4 sm:px-6 py-2.5 sm:py-4 text-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20 shrink-0">
              <Compass className="w-4 h-4 sm:w-6 sm:h-6 text-amber-200" />
            </div>
            <div className="min-w-0">
              <h2 className="font-serif text-sm sm:text-xl font-bold truncate">
                {language === 'kn'
                  ? 'ಹತ್ತಿರದ ದೇವಾಲಯಗಳು ಮತ್ತು ನಕ್ಷೆ'
                  : language === 'hi'
                  ? 'निकटवर्ती मंदिर एवं भारत मानचित्र'
                  : 'Neighboring Sacred Kshetras & India Map'}
              </h2>
              <p className="hidden sm:flex text-xs text-amber-100/90 items-center gap-1.5 mt-0.5 truncate">
                <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>
                  {getTranslation(language, 'relativeTo')}{' '}
                  <strong className="text-white">{getLocalizedLocation(profile.location, language)}</strong>
                </span>
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              audioNarration.stop();
              onClose();
            }}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-white/20 text-white/90 hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Entire Modal Body Scrolls Vertically on Mobile so Map Never Gets Squished */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-4 sm:space-y-5">
          {/* Interactive Visual Distance Radius Selector & Mode Controls */}
          <div className="p-3 sm:p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-2.5 sm:space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
              {/* Navigation Tabs */}
              <div className="flex items-center gap-1 bg-stone-200/80 p-1 rounded-xl text-xs font-bold overflow-x-auto scrollbar-none">
                <button
                  type="button"
                  onClick={() => setActiveTab('temples')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    activeTab === 'temples'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5 text-amber-700" />
                  <span>
                    {getTranslation(language, 'allTemplesByDistance')} ({nearestTemples.length})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('events')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    activeTab === 'events'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5 text-red-600" />
                  <span>
                    {getTranslation(language, 'upcomingFestivals')} ({upcomingEvents.length})
                  </span>
                </button>
              </div>

              {/* Active Location Pill */}
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-900/10 border border-amber-300 text-amber-950 text-[11px] font-bold self-start lg:self-auto">
                <LocateFixed className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span className="truncate max-w-[200px]">
                  {getLocalizedLocation(profile.location, language)} · {selectedDistance} km
                </span>
              </div>
            </div>

            {/* Single Compact Row for Distance Pills (10km, 50km, 100km, 250km, 500km, 1500km) + Slider */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {RADIUS_PRESETS.map((preset) => {
                  const countInPreset = allTemplesSorted.filter((t) => t.distanceKm <= preset.km).length;
                  const isActive = selectedDistance === preset.km;
                  return (
                    <button
                      key={preset.km}
                      type="button"
                      onClick={() => setSelectedDistance(preset.km)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-amber-600 text-white border-amber-600 shadow-2xs'
                          : 'bg-white text-stone-700 border-stone-200 hover:border-amber-400'
                      }`}
                    >
                      <span>{preset.label}</span>
                      <span className={`text-[10px] font-mono ${isActive ? 'text-amber-100' : 'text-stone-400'}`}>
                        ({countInPreset})
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2.5">
                <span className="text-[10px] font-mono text-stone-500 shrink-0">10 km</span>
                <input
                  type="range"
                  min={10}
                  max={1500}
                  step={10}
                  value={Math.min(1500, selectedDistance)}
                  onChange={(e) => setSelectedDistance(Number(e.target.value))}
                  className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                  aria-label="Select Kshetra Distance Radius in Kilometers"
                />
                <span className="text-[10px] font-mono text-stone-500 shrink-0">1500 km</span>
              </div>
            </div>

            {/* Search Filter Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isKannada
                    ? 'ದೇವಾಲಯ, ದೇವತೆ ಅಥವಾ ಊರಿನ ಹೆಸರಿನಿಂದ ಹುಡುಕಿ...'
                    : 'Filter listed temples by name, deity, or town...'
                }
                className="w-full pl-9 pr-8 py-1.5 rounded-xl border border-stone-200 bg-white text-xs text-slate-900 focus:ring-2 focus:ring-amber-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                  aria-label="Clear temple search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Split Two-Column Layout (Mobile: Generous h-[320px] Map on Top / List Below; Desktop: List Left / Map Right) */}
          {(activeTab === 'temples' || activeTab === 'events') && (
            <div className={`grid gap-4 items-start ${FEATURE_FLAGS.ENABLE_INTERACTIVE_MAP ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'}`}>
              {/* Temple Cards / Festival Cards */}
              <div className={`${FEATURE_FLAGS.ENABLE_INTERACTIVE_MAP ? 'order-2 lg:order-1 lg:col-span-6 lg:max-h-[560px] lg:overflow-y-auto lg:pr-1.5' : ''} space-y-3`}>

          {/* Tab 1: Upcoming Festivals within Radius */}
          {activeTab === 'events' && (
            <>
              {upcomingEvents.length === 0 ? (
                <div className="py-10 text-center space-y-3 bg-stone-50 rounded-2xl border border-stone-200">
                  <p className="text-stone-600 text-xs">
                    {getTranslation(language, 'noTemplesFound')} ({selectedDistance} km)
                  </p>
                  <div className="flex justify-center gap-2">
                    {[50, 100, 500].map((km) => (
                      <button
                        key={km}
                        type="button"
                        onClick={() => setSelectedDistance(km)}
                        className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Expand to {km} km
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                upcomingEvents.map(({ temple, event }) => {
                  const isAdded = addedEvents.has(event.id);
                  const isAudioActive = playingAudioId === event.id;
                  const audioDesc = isKannada
                    ? `${temple.kannadaName || temple.name}. ${event.kannadaTitle || event.title}. ${event.dateStr}. ${event.significance}`
                    : `${temple.name}. ${event.title} on ${event.dateStr}. ${event.significance}`;

                  return (
                    <div
                      key={event.id}
                      ref={(el) => {
                        if (el) templeCardRefs.current[temple.id] = el;
                      }}
                      onClick={() => handleSelectTemple(temple.id, false)}
                      onMouseEnter={() => setHoveredTempleId(temple.id)}
                      onMouseLeave={() => setHoveredTempleId((prev) => (prev === temple.id ? null : prev))}
                      className={`p-4 rounded-2xl bg-white border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer ${
                        (selectionSeq > 0 && activeSelectedTemple?.id === temple.id) || hoveredTempleId === temple.id
                          ? 'border-amber-500 ring-2 ring-amber-400/50 shadow-sm'
                          : 'border-amber-200 hover:border-amber-400 hover:shadow-sm'
                      }`}
                    >
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                          <span className="font-bold text-red-800 uppercase tracking-wider flex items-center gap-1">
                            <Flame className="w-3.5 h-3.5 text-red-600" />
                            {event.category}
                          </span>
                          <span>·</span>
                          <span className="font-bold text-amber-800">
                            {temple.distanceKm} km ({temple.compassDirection})
                          </span>
                          <span>·</span>
                          <span>
                            {temple.town}, {temple.district}
                          </span>
                        </div>

                        <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                          {isKannada ? event.kannadaTitle || event.title : event.title}
                        </h3>

                        <div className="text-xs text-amber-900 font-semibold flex flex-wrap items-center gap-2">
                          <span className="font-serif">
                            {isKannada ? temple.kannadaName : temple.name}
                          </span>
                          <span>·</span>
                          <span className="text-stone-500 font-normal">Deity: {temple.deity}</span>
                        </div>

                        <p className="text-xs text-stone-600 line-clamp-2">
                          {getLocalizedTempleEventSignificance(
                            event.category,
                            event.id,
                            event.significance,
                            language
                          )}
                        </p>

                        <div className="pt-1 flex flex-wrap items-center gap-3 text-[11px] text-stone-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-amber-600" />
                            <span>
                              Date: <strong>{formatDateDDMMYYYY(event.dateStr)}</strong> ({event.tithiDesc})
                            </span>
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div
                        className="flex sm:flex-col items-center gap-2 flex-shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => handlePlayAudio(event.id, audioDesc)}
                          onPointerEnter={() => {
                            const speechCode =
                              language === 'kn' ? 'kn-IN' : language === 'hi' ? 'hi-IN' : language === 'te' ? 'te-IN' : language === 'ta' ? 'ta-IN' : language === 'ml' ? 'ml-IN' : language === 'sa' ? 'sa-IN' : 'en-IN';
                            audioNarration.prefetch(audioDesc, speechCode);
                          }}
                          className={`p-2 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
                            isAudioActive
                              ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                              : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-300'
                          }`}
                          title="Listen to Festival Description"
                        >
                          {isAudioActive ? (
                            <VolumeX className="w-4 h-4 animate-pulse" />
                          ) : (
                            <Volume2 className="w-4 h-4 text-amber-700" />
                          )}
                          <span className="text-[11px]">{isAudioActive ? 'Stop' : 'Audio'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleAddReminder(temple, event)}
                          disabled={isAdded}
                          className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap shadow-xs cursor-pointer ${
                            isAdded
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-slate-900 hover:bg-slate-800 text-white'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>{isKannada ? 'ಜ್ಞಾಪನೆಗೆ ಸೇರಿಸಿ' : 'Set Reminder'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </>
          )}

          {/* Tab 2: All Temples by Distance with Interactive Map Pinpoint Selection */}
          {activeTab === 'temples' && (
            <div className="space-y-3">
              {nearestTemples.length === 0 ? (
                <div className="py-10 text-center space-y-3 bg-stone-50 rounded-2xl border border-stone-200">
                  <p className="text-stone-600 text-xs">
                    {getTranslation(language, 'noTemplesFound')} ({selectedDistance} km)
                  </p>
                  <div className="flex justify-center gap-2">
                    {[100, 500, 1500].map((km) => (
                      <button
                        key={km}
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedDistance(km);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Expand to {km} km
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                nearestTemples.map((temple) => {
                  const isFav = favoriteTemples.has(temple.id);
                  const isSelectedOnMap =
                    (selectionSeq > 0 && activeSelectedTemple?.id === temple.id) ||
                    hoveredTempleId === temple.id;

                  return (
                    <div
                      key={temple.id}
                      ref={(el) => {
                        templeCardRefs.current[temple.id] = el;
                      }}
                      onClick={() => handleSelectTemple(temple.id, false)}
                      onMouseEnter={() => setHoveredTempleId(temple.id)}
                      onMouseLeave={() => setHoveredTempleId((prev) => (prev === temple.id ? null : prev))}
                      className={`p-4 rounded-2xl bg-white border transition-all space-y-2.5 flex flex-col justify-between cursor-pointer ${
                        isSelectedOnMap
                          ? 'border-amber-500 ring-2 ring-amber-400/50 shadow-md bg-amber-50/30'
                          : 'border-stone-200 hover:border-amber-300'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 text-xs text-stone-500">
                              <span className="font-bold text-amber-800">
                                {temple.distanceKm} km · {temple.compassDirection}
                              </span>
                              <span>·</span>
                              <span>
                                {temple.town}, {temple.state}
                              </span>
                            </div>
                            <h4 className="font-serif font-bold text-slate-900 text-sm sm:text-base mt-1">
                              {isKannada ? temple.kannadaName : temple.name}
                            </h4>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleFavorite(temple);
                            }}
                            className={`p-1.5 rounded-full border transition-colors cursor-pointer ${
                              isFav
                                ? 'bg-rose-50 text-rose-600 border-rose-200'
                                : 'text-stone-400 hover:text-stone-600 border-stone-200'
                            }`}
                            title={isFav ? 'Favorited' : 'Add to favorite temples'}
                          >
                            <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500' : ''}`} />
                          </button>
                        </div>

                        <div className="text-xs text-amber-900 font-semibold mt-1.5">
                          {getTranslation(language, 'deity')}:{' '}
                          {getLocalizedDeityName(temple.deity, language)}
                        </div>
                        <p className="text-xs text-stone-600 mt-1 line-clamp-2">
                          {getLocalizedTempleDescription(temple, language)}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-stone-500 font-medium truncate">
                          {temple.tradition}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold shrink-0">
                          {temple.upcomingFestivals.length}{' '}
                          {language === 'kn' ? 'ಉತ್ಸವಗಳು' : temple.upcomingFestivals.length === 1 ? 'Festival' : 'Festivals'}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

              </div>

              {/* Map Panel (Above List on Mobile, Sticky Right Column on Desktop) */}
              {FEATURE_FLAGS.ENABLE_INTERACTIVE_MAP && (
                <div className="order-1 lg:order-2 lg:col-span-6 space-y-3 lg:sticky lg:top-0">
                  <div className="rounded-2xl border border-amber-200 dark:border-[#3D3731] bg-white dark:bg-[#1E1B18] overflow-hidden shadow-xs">
                    <div className="px-3.5 py-2.5 bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 text-amber-50 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs">
                        <MapIcon className="w-4 h-4 text-amber-400" />
                        <span className="font-bold">
                          {isOnline && !mapLoadFailed
                            ? `Live Temple Map (${nearestTemples.length} Pins · ${selectedDistance} km)`
                            : `Proximity Radar (${nearestTemples.length} Pins · ${selectedDistance} km)`}
                        </span>
                      </div>
                      <span className="text-[11px] text-amber-200/90 font-medium truncate">
                        {getLocalizedLocation(profile.location, language)}
                      </span>
                    </div>

                    <div className="p-3 space-y-3">
                      {isOnline && !mapLoadFailed ? (
                        <LiveTempleMap
                          userLat={userLat}
                          userLng={userLng}
                          userLocationLabel={getLocalizedLocation(profile.location, language)}
                          temples={nearestTemples}
                          selectedTempleId={activeSelectedTemple?.id || null}
                          hoveredTempleId={hoveredTempleId}
                          selectionSeq={selectionSeq}
                          selectedDistance={selectedDistance}
                          onSelectTemple={handleSelectTemple}
                          onMapError={() => setMapLoadFailed(true)}
                          language={language}
                        />
                      ) : (
                        <div className="p-4 rounded-xl bg-stone-950 text-amber-50 flex flex-col items-center justify-center h-[340px] lg:h-[520px] w-full relative overflow-hidden">
                          <div className="w-full max-w-[340px] aspect-square relative">
                            <svg
                              viewBox="0 0 240 240"
                              className="w-full h-full overflow-visible"
                              role="img"
                              aria-label="Geodesic Kshetra Proximity Radar around active location"
                            >
                              {[0.25, 0.5, 0.75, 1].map((fraction) => {
                                const r = Math.round(fraction * 96);
                                const ringKm = Math.max(1, Math.round(selectedDistance * fraction));
                                return (
                                  <g key={fraction}>
                                    <circle
                                      cx="120"
                                      cy="120"
                                      r={r}
                                      fill="none"
                                      stroke="rgba(251, 191, 36, 0.28)"
                                      strokeWidth={fraction === 1 ? '1.5' : '1'}
                                      strokeDasharray={fraction === 1 ? undefined : '3 3'}
                                    />
                                    <text x="123" y={120 - r + 9} fill="rgba(253, 230, 138, 0.8)" fontSize="7" fontFamily="monospace">
                                      {ringKm}km
                                    </text>
                                  </g>
                                );
                              })}
                              <line x1="120" y1="16" x2="120" y2="224" stroke="rgba(251, 191, 36, 0.22)" strokeWidth="1" />
                              <line x1="16" y1="120" x2="224" y2="120" stroke="rgba(251, 191, 36, 0.22)" strokeWidth="1" />
                              <text x="120" y="12" textAnchor="middle" fill="#fde68a" fontSize="8" fontWeight="bold">N</text>
                              <text x="120" y="235" textAnchor="middle" fill="#fde68a" fontSize="8" fontWeight="bold">S</text>
                              <text x="231" y="123" textAnchor="middle" fill="#fde68a" fontSize="8" fontWeight="bold">E</text>
                              <text x="9" y="123" textAnchor="middle" fill="#fde68a" fontSize="8" fontWeight="bold">W</text>
                              {nearestTemples.map((temple) => {
                                const angleRad = ((temple.bearingDeg - 90) * Math.PI) / 180;
                                const normRatio = Math.min(0.96, Math.max(0.12, temple.distanceKm / selectedDistance));
                                const px = 120 + Math.cos(angleRad) * (normRatio * 96);
                                const py = 120 + Math.sin(angleRad) * (normRatio * 96);
                                const isSelected =
                                  activeSelectedTemple?.id === temple.id || hoveredTempleId === temple.id;
                                return (
                                  <g
                                    key={temple.id}
                                    onClick={() => handleSelectTemple(temple.id, true)}
                                    onMouseEnter={() => setHoveredTempleId(temple.id)}
                                    onMouseLeave={() => setHoveredTempleId((prev) => (prev === temple.id ? null : prev))}
                                    className="cursor-pointer"
                                  >
                                    {isSelected && (
                                      <circle
                                        cx={px}
                                        cy={py}
                                        r="10"
                                        fill="rgba(245,158,11,0.35)"
                                        stroke="#fbbf24"
                                        strokeWidth="1.5"
                                      />
                                    )}
                                    <circle
                                      cx={px}
                                      cy={py}
                                      r={isSelected ? '5.5' : '4'}
                                      fill={isSelected ? '#fbbf24' : '#f97316'}
                                      stroke="#fff"
                                      strokeWidth="1.2"
                                    />
                                    <title>{`${temple.name} (${temple.distanceKm} km · ${temple.compassDirection})`}</title>
                                  </g>
                                );
                              })}
                              <circle cx="120" cy="120" r="6" fill="#2563eb" stroke="#f59e0b" strokeWidth="2" />
                            </svg>
                          </div>
                        </div>
                      )}

                      {/* Selected Temple Quick Summary Bar under Map */}
                      {activeSelectedTemple && (
                        <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-amber-800">
                              {activeSelectedTemple.distanceKm} km · {activeSelectedTemple.compassDirection} · {activeSelectedTemple.town}
                            </div>
                            <div className="font-serif font-bold text-slate-900 text-xs sm:text-sm truncate">
                              {isKannada && activeSelectedTemple.kannadaName
                                ? activeSelectedTemple.kannadaName
                                : activeSelectedTemple.name}
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 text-[11px] font-semibold shrink-0">
                            {getLocalizedDeityName(activeSelectedTemple.deity, language).split('(')[0].trim()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Live Google Maps Grounding + Kshetra Links */}
          {FEATURE_FLAGS.ENABLE_GOOGLE_MAPS && activeTab === 'maps' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>
                      Live Google Maps Grounding ({selectedDistance} km around {profile.location})
                    </span>
                  </span>
                  <span className="text-xs text-amber-900 font-mono">
                    {userLat.toFixed(4)}°N, {userLng.toFixed(4)}°E
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={mapsQuery}
                    onChange={(e) => setMapsQuery(e.target.value)}
                    placeholder={`Search specific deity or temple within ${selectedDistance} km (e.g., Shiva temples, Narasimha kshetras)...`}
                    className="flex-1 px-3.5 py-2 rounded-xl border border-amber-300 text-xs text-slate-800 bg-white focus:ring-2 focus:ring-amber-500 shadow-2xs"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSearchGoogleMaps();
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleSearchGoogleMaps()}
                    disabled={isMapsLoading}
                    className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 shadow-2xs"
                  >
                    {isMapsLoading ? 'Searching...' : 'Search Google Maps'}
                  </button>
                </div>
              </div>

              {isMapsLoading && (
                <div className="py-10 flex flex-col items-center justify-center space-y-3">
                  <div className="w-8 h-8 border-3 border-amber-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs font-medium text-stone-500">
                    Retrieving verified temples from Google Maps Grounding...
                  </p>
                </div>
              )}

              {/* Direct Google Maps Links for Mapped Kshetras in Selected Radius */}
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-stone-600 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-amber-700" />
                    <span>
                      Mapped Sacred Kshetras within {selectedDistance} km ({nearestTemples.length})
                    </span>
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {nearestTemples.map((temple) => (
                    <div
                      key={temple.id}
                      onClick={() => handleSelectTemple(temple.id, false)}
                      className="p-2.5 rounded-xl border border-stone-200 bg-white hover:border-amber-400 flex items-center justify-between gap-2 text-xs cursor-pointer transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">
                          {isKannada ? temple.kannadaName : temple.name}
                        </div>
                        <div className="text-[11px] text-stone-500">
                          {temple.distanceKm} km {temple.compassDirection} · {temple.town}
                        </div>
                      </div>
                      <span className="px-2 py-1 rounded-lg bg-amber-50 text-amber-900 font-semibold shrink-0">
                        {temple.upcomingFestivals.length} Festivals
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {mapsResult && !isMapsLoading && (
                <div className="space-y-4">
                  {mapsResult.mapsLinks && mapsResult.mapsLinks.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-stone-600 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-amber-600" />
                        <span>
                          Discovered Sacred Places ({mapsResult.mapsLinks.length})
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {mapsResult.mapsLinks.map((link, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-xl border border-stone-200 bg-stone-50 text-stone-800 text-xs font-semibold flex items-center gap-2 shadow-2xs"
                          >
                            <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            <span className="truncate">{link.title}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs text-xs sm:text-sm text-slate-800 space-y-2 leading-relaxed whitespace-pre-wrap">
                    {mapsResult.text}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="bg-stone-50 px-6 py-3 border-t border-stone-200 flex items-center justify-between text-xs text-stone-500">
          <span>{getTranslation(language, 'geodesicNotice')}</span>
          <button
            type="button"
            onClick={() => {
              audioNarration.stop();
              onClose();
            }}
            className="px-4 py-1.5 rounded-xl text-xs font-bold text-slate-800 hover:bg-stone-200 transition-colors cursor-pointer"
          >
            {getTranslation(language, 'close')}
          </button>
        </div>
      </div>
    </div>
  );
};
