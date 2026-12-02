import React, { useState, useMemo, useEffect } from 'react';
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
  Navigation,
  ExternalLink,
  Flame,
  Map as MapIcon,
  Radar,
  Route,
  SlidersHorizontal,
  LocateFixed,
} from 'lucide-react';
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

  // Interactive Map View state (always visible so users cannot hide location)
  const [mapRenderMode, setMapRenderMode] = useState<'radar' | 'embed' | 'split'>('split');
  const [selectedMapTempleId, setSelectedMapTempleId] = useState<string | null>(null);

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
    return getNeighboringTemples(userLat, userLng, selectedDistance);
  }, [userLat, userLng, selectedDistance]);

  const upcomingEvents = useMemo(() => {
    return getUpcomingTempleEvents(userLat, userLng, selectedDistance);
  }, [userLat, userLng, selectedDistance]);

  // Keep a valid selected temple for the map inspector
  const activeSelectedTemple: NeighboringTempleWithDistance | null = useMemo(() => {
    if (nearestTemples.length === 0) return null;
    if (selectedMapTempleId) {
      const found = nearestTemples.find((t) => t.id === selectedMapTempleId);
      if (found) return found;
    }
    return nearestTemples[0];
  }, [nearestTemples, selectedMapTempleId]);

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

  // Compute bounding box for embedded OpenStreetMap view based on selected temple or active radius
  const getEmbeddedMapUrl = () => {
    const targetLat = activeSelectedTemple ? activeSelectedTemple.lat : userLat;
    const targetLng = activeSelectedTemple ? activeSelectedTemple.lng : userLng;
    // Scale degree span to match selectedDistance or focus on selected kshetra
    const degDelta = activeSelectedTemple
      ? Math.max(0.03, Math.min(1.2, (activeSelectedTemple.distanceKm || 15) / 110))
      : Math.max(0.05, Math.min(2.5, selectedDistance / 111));
    const minLon = (targetLng - degDelta).toFixed(4);
    const minLat = (targetLat - degDelta * 0.75).toFixed(4);
    const maxLon = (targetLng + degDelta).toFixed(4);
    const maxLat = (targetLat + degDelta * 0.75).toFixed(4);
    return `https://www.openstreetmap.org/export/embed.html?bbox=${minLon}%2C${minLat}%2C${maxLon}%2C${maxLat}&layer=mapnik&marker=${targetLat}%2C${targetLng}`;
  };

  const userAreaGoogleMapsUrl = FEATURE_FLAGS.ENABLE_GOOGLE_MAPS
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `Hindu Temples near ${profile.location || `${userLat},${userLng}`}`
      )}`
    : '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-amber-300 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-800 via-amber-700 to-orange-700 px-5 sm:px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20">
              <Compass className="w-6 h-6 text-amber-200" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-serif text-lg sm:text-xl font-bold">
                  {FEATURE_FLAGS.ENABLE_INTERACTIVE_MAP
                    ? language === 'kn'
                      ? 'ಹತ್ತಿರದ ದೇವಾಲಯಗಳು ಮತ್ತು ಪವಿತ್ರ ಕ್ಷೇತ್ರಗಳ ನಕ್ಷೆ'
                      : language === 'hi'
                      ? 'निकटवर्ती मंदिर एवं पावन क्षेत्र मानचित्र'
                      : language === 'ta'
                      ? 'அருகிலுள்ள கோவில்கள் மற்றும் திருத்தல வரைபடம்'
                      : language === 'te'
                      ? 'సమీప దేవాలయాలు మరియు పవిత్ర క్షేత్ర పటం'
                      : language === 'ml'
                      ? 'സമീപത്തെ ക്ഷേത്രങ്ങളും പുണ്യക്ഷേത്ര ഭൂപടവും'
                      : language === 'sa'
                      ? 'निकटस्थ-मन्दिराणि पावनक्षेत्र-मानचित्रम्'
                      : 'Neighboring Sacred Kshetras & Interactive Map'
                    : language === 'kn'
                    ? 'ಹತ್ತಿರದ ದೇವಾಲಯಗಳು ಮತ್ತು ಪವಿತ್ರ ಕ್ಷೇತ್ರಗಳು'
                    : language === 'hi'
                    ? 'निकटवर्ती मंदिर एवं पावन क्षेत्र'
                    : language === 'ta'
                    ? 'அருகிலுள்ள கோவில்கள் மற்றும் திருத்தலங்கள்'
                    : language === 'te'
                    ? 'సమీప దేవాలయాలు మరియు పవిత్ర క్షేత్రాలు'
                    : language === 'ml'
                    ? 'സമീപത്തെ ക്ഷേത്രങ്ങളും പുണ്യക്ഷേത്രങ്ങളും'
                    : language === 'sa'
                    ? 'निकटस्थ-मन्दिराणि पावनक्षेत्राणि च'
                    : 'Neighboring Sacred Kshetras & Temples'}
                </h2>
                <span className="text-[11px] text-amber-200/90 font-medium">
                  · {getTranslation(language, 'gpsProximity')}
                </span>
              </div>
              <p className="text-xs text-amber-100/90 flex flex-wrap items-center gap-1.5 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-amber-300" />
                <span>
                  {getTranslation(language, 'relativeTo')}{' '}
                  <strong className="text-white">{getLocalizedLocation(profile.location, language)}</strong>
                </span>
                <span className="font-mono text-[11px] text-amber-200/80">
                  ({userLat.toFixed(4)}°N, {userLng.toFixed(4)}°E)
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {FEATURE_FLAGS.ENABLE_GOOGLE_MAPS && (
              <a
                href={userAreaGoogleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors border border-white/20"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Area on Google Maps</span>
              </a>
            )}
            <button
              onClick={() => {
                audioNarration.stop();
                onClose();
              }}
              className="p-2 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Interactive Visual Distance Radius Selector & Mode Controls */}
        <div className="px-5 sm:px-6 py-3.5 bg-stone-50 border-b border-stone-200 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center gap-1 bg-stone-200/80 p-1 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveTab('temples')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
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
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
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
              {FEATURE_FLAGS.ENABLE_GOOGLE_MAPS && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('maps');
                    if (!mapsResult && !isMapsLoading) {
                      handleSearchGoogleMaps();
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'maps'
                      ? 'bg-amber-700 text-white shadow-2xs font-bold'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Google Maps Grounded</span>
                </button>
              )}
            </div>

            {/* Always-Visible Active Location Badge (Location cannot be hidden by users) */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-900/10 border border-amber-300 text-amber-950 text-xs font-bold">
              <LocateFixed className="w-3.5 h-3.5 text-amber-700" />
              <span className="truncate max-w-[200px]">
                {getLocalizedLocation(profile.location, language)}
              </span>
              <span className="font-mono text-[10px] text-amber-800 hidden sm:inline">
                ({userLat.toFixed(2)}°N, {userLng.toFixed(2)}°E)
              </span>
            </div>
          </div>

          {/* Interactive Visual Distance Radius Selector Bar (10km, 50km, 100km, 250km, 500km, 1500km + Slider) */}
          <div className="p-3 rounded-2xl bg-white border border-amber-200/80 shadow-2xs space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-amber-700" />
                <span className="text-xs font-bold text-slate-900">
                  Visual Distance Radius Selector:
                </span>
                <span className="text-xs font-mono font-bold text-amber-800">
                  {selectedDistance} km
                </span>
                <span className="text-[11px] text-stone-500">
                  · {nearestTemples.length} Sacred Kshetras & {upcomingEvents.length} Festivals in range
                </span>
              </div>

              {/* Preset Distance Buttons */}
              <div className="flex flex-wrap items-center gap-1.5">
                {RADIUS_PRESETS.map((preset) => {
                  const countInPreset = allTemplesSorted.filter((t) => t.distanceKm <= preset.km).length;
                  const isActive = selectedDistance === preset.km;
                  return (
                    <button
                      key={preset.km}
                      type="button"
                      onClick={() => setSelectedDistance(preset.km)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1 ${
                        isActive
                          ? 'bg-amber-600 text-white border-amber-600 shadow-2xs'
                          : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-amber-400 hover:bg-amber-50/40'
                      }`}
                      title={`${preset.tier} (${countInPreset} kshetras)`}
                    >
                      <span>{preset.label}</span>
                      <span
                        className={`text-[10px] font-mono ${
                          isActive ? 'text-amber-100' : 'text-stone-400'
                        }`}
                      >
                        ({countInPreset})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Range Slider with Visual Scale */}
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-mono text-stone-500 w-10">10 km</span>
                <div className="relative flex-1 flex items-center">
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
                </div>
                <span className="text-[10px] font-mono text-stone-500 w-14 text-right">1500 km</span>
              </div>
              <div className="flex justify-between text-[10px] text-stone-400 px-10">
                <span>Local (10 km)</span>
                <span>Sub-Regional (50 km)</span>
                <span>Kshetra Belt (100 km)</span>
                <span>Regional (250–500 km)</span>
                <span>Maha-Kshetras (1500 km)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Main Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Embedded Map View & Kshetra Spatial Layout (Disabled when ENABLE_INTERACTIVE_MAP is false) */}
          {FEATURE_FLAGS.ENABLE_INTERACTIVE_MAP && (
            <div className="rounded-2xl border border-amber-200 bg-stone-50/70 overflow-hidden shadow-xs">
              {/* Map Toolbar */}
              <div className="px-4 py-2.5 bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 text-amber-50 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <LocateFixed className="w-4 h-4 text-amber-400" />
                  <span className="font-bold">
                    Sacred Kshetra Spatial Map ({selectedDistance} km Radius)
                  </span>
                  <span className="text-amber-300/80 hidden sm:inline">
                    {FEATURE_FLAGS.ENABLE_GOOGLE_MAPS
                      ? '· Click any temple pin to inspect & open in Google Maps'
                      : '· Click any temple pin to inspect Kshetra details'}
                  </span>
                </div>

                <div className="flex items-center gap-1 bg-white/10 p-0.5 rounded-lg text-[11px]">
                  <button
                    type="button"
                    onClick={() => setMapRenderMode('split')}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                      mapRenderMode === 'split'
                        ? 'bg-amber-500 text-stone-950 font-bold'
                        : 'text-amber-100 hover:bg-white/10'
                    }`}
                  >
                    Radar + Live Map
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapRenderMode('radar')}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                      mapRenderMode === 'radar'
                        ? 'bg-amber-500 text-stone-950 font-bold'
                        : 'text-amber-100 hover:bg-white/10'
                    }`}
                  >
                    <Radar className="w-3 h-3" />
                    <span>Geodesic Radar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapRenderMode('embed')}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                      mapRenderMode === 'embed'
                        ? 'bg-amber-500 text-stone-950 font-bold'
                        : 'text-amber-100 hover:bg-white/10'
                    }`}
                  >
                    <MapIcon className="w-3 h-3" />
                    <span>Embedded Street Map</span>
                  </button>
                </div>
              </div>

              {/* Map Body: Geodesic Radar + Embedded Map + Selected Kshetra Inspector */}
              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-stone-200">
                {/* Left / Center Map Canvas */}
                <div className="lg:col-span-7 p-4 bg-stone-950 text-amber-50 flex flex-col justify-between">
                  <div
                    className={`grid gap-4 items-center ${
                      mapRenderMode === 'split' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                    }`}
                  >
                    {/* 1. Interactive Geodesic Kshetra Radar SVG */}
                    {(mapRenderMode === 'radar' || mapRenderMode === 'split') && (
                      <div className="flex flex-col items-center">
                        <div className="w-full max-w-[260px] aspect-square relative">
                          <svg
                            viewBox="0 0 240 240"
                            className="w-full h-full overflow-visible"
                            role="img"
                            aria-label="Geodesic Kshetra Radar around active GPS"
                          >
                            <defs>
                              <radialGradient id="kshetraRadarGlow" cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stopColor="rgba(245, 158, 11, 0.28)" />
                                <stop offset="65%" stopColor="rgba(217, 119, 6, 0.10)" />
                                <stop offset="100%" stopColor="rgba(28, 25, 23, 0.0)" />
                              </radialGradient>
                            </defs>

                            {/* Radar Background Glow */}
                            <circle cx="120" cy="120" r="102" fill="url(#kshetraRadarGlow)" />

                            {/* Concentric Distance Rings (25%, 50%, 75%, 100% of selectedDistance) */}
                            {[0.25, 0.5, 0.75, 1].map((fraction) => {
                              const r = Math.round(fraction * 96);
                              const ringKm = Math.round(selectedDistance * fraction);
                              return (
                                <g key={fraction}>
                                  <circle
                                    cx="120"
                                    cy="120"
                                    r={r}
                                    fill="none"
                                    stroke="rgba(251, 191, 36, 0.24)"
                                    strokeWidth={fraction === 1 ? '1.5' : '1'}
                                    strokeDasharray={fraction === 1 ? undefined : '3 3'}
                                  />
                                  <text
                                    x="123"
                                    y={120 - r + 9}
                                    fill="rgba(253, 230, 138, 0.65)"
                                    fontSize="7"
                                    fontFamily="monospace"
                                  >
                                    {ringKm}km
                                  </text>
                                </g>
                              );
                            })}

                            {/* Cardinal Axes (Uttara N, Purva E, Dakshina S, Paschima W) */}
                            <line
                              x1="120"
                              y1="16"
                              x2="120"
                              y2="224"
                              stroke="rgba(251, 191, 36, 0.2)"
                              strokeWidth="1"
                            />
                            <line
                              x1="16"
                              y1="120"
                              x2="224"
                              y2="120"
                              stroke="rgba(251, 191, 36, 0.2)"
                              strokeWidth="1"
                            />
                            <text
                              x="120"
                              y="12"
                              textAnchor="middle"
                              fill="#fcd34d"
                              fontSize="8"
                              fontWeight="bold"
                            >
                              N (Uttara)
                            </text>
                            <text
                              x="232"
                              y="123"
                              textAnchor="end"
                              fill="#fcd34d"
                              fontSize="8"
                              fontWeight="bold"
                            >
                              E
                            </text>
                            <text
                              x="120"
                              y="235"
                              textAnchor="middle"
                              fill="#fcd34d"
                              fontSize="8"
                              fontWeight="bold"
                            >
                              S (Dakshina)
                            </text>
                            <text
                              x="8"
                              y="123"
                              textAnchor="start"
                              fill="#fcd34d"
                              fontSize="8"
                              fontWeight="bold"
                            >
                              W
                            </text>

                            {/* Vector line to currently selected temple */}
                            {activeSelectedTemple && (() => {
                              const angleRad = ((activeSelectedTemple.bearingDeg - 90) * Math.PI) / 180;
                              const normRatio = Math.min(
                                0.96,
                                Math.max(0.12, activeSelectedTemple.distanceKm / selectedDistance)
                              );
                              const px = 120 + Math.cos(angleRad) * (normRatio * 96);
                              const py = 120 + Math.sin(angleRad) * (normRatio * 96);
                              return (
                                <line
                                  x1="120"
                                  y1="120"
                                  x2={px}
                                  y2={py}
                                  stroke="#f59e0b"
                                  strokeWidth="1.5"
                                  strokeDasharray="2 2"
                                />
                              );
                            })()}

                            {/* Plot Temple Pins */}
                            {nearestTemples.map((temple) => {
                              const angleRad = ((temple.bearingDeg - 90) * Math.PI) / 180;
                              const normRatio = Math.min(
                                0.96,
                                Math.max(0.12, temple.distanceKm / selectedDistance)
                              );
                              const px = 120 + Math.cos(angleRad) * (normRatio * 96);
                              const py = 120 + Math.sin(angleRad) * (normRatio * 96);
                              const isSelected = activeSelectedTemple?.id === temple.id;

                              return (
                                <g
                                  key={temple.id}
                                  onClick={() => setSelectedMapTempleId(temple.id)}
                                  className="cursor-pointer group"
                                >
                                  {isSelected && (
                                    <circle
                                      cx={px}
                                      cy={py}
                                      r="10"
                                      fill="rgba(245, 158, 11, 0.35)"
                                      stroke="#fbbf24"
                                      strokeWidth="1.5"
                                    />
                                  )}
                                  <circle
                                    cx={px}
                                    cy={py}
                                    r={isSelected ? '5.5' : '4'}
                                    fill={isSelected ? '#fbbf24' : '#f97316'}
                                    stroke="#ffffff"
                                    strokeWidth="1.2"
                                  />
                                  <text
                                    x={px}
                                    y={py - 7}
                                    textAnchor="middle"
                                    fill={isSelected ? '#fef3c7' : 'rgba(254, 243, 199, 0.8)'}
                                    fontSize={isSelected ? '7.5' : '6.5'}
                                    fontWeight={isSelected ? 'bold' : 'normal'}
                                  >
                                    {temple.town.split(',')[0].slice(0, 12)} ({temple.distanceKm}km)
                                  </text>
                                </g>
                              );
                            })}

                            {/* Center Active GPS Node */}
                            <circle
                              cx="120"
                              cy="120"
                              r="6"
                              fill="#10b981"
                              stroke="#ffffff"
                              strokeWidth="2"
                            />
                            <circle
                              cx="120"
                              cy="120"
                              r="11"
                              fill="none"
                              stroke="rgba(16, 185, 129, 0.55)"
                              strokeWidth="1.5"
                            />
                          </svg>
                        </div>
                        <div className="mt-2 flex items-center gap-4 text-[11px] text-amber-200/80">
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                            <span>Your GPS</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                            <span>Selected Kshetra</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block" />
                            <span>Nearby Shrine</span>
                          </span>
                        </div>
                      </div>
                    )}

                    {/* 2. Live Embedded Street/Terrain Map Iframe */}
                    {(mapRenderMode === 'embed' || mapRenderMode === 'split') && (
                      <div className="w-full h-[250px] rounded-xl overflow-hidden border border-amber-500/30 bg-stone-900 relative">
                        <iframe
                          key={`${activeSelectedTemple?.id || 'gps'}-${selectedDistance}`}
                          title="Embedded Kshetra Map View"
                          src={getEmbeddedMapUrl()}
                          className="w-full h-full border-0"
                          loading="lazy"
                        />
                        <div className="absolute bottom-2 left-2 right-2 px-2.5 py-1 rounded-lg bg-stone-950/85 backdrop-blur-xs text-[10px] text-amber-100 flex items-center justify-between">
                          <span className="truncate">
                            {activeSelectedTemple
                              ? `${activeSelectedTemple.name} (${activeSelectedTemple.distanceKm} km ${activeSelectedTemple.compassDirection})`
                              : `Centered at ${profile.location}`}
                          </span>
                          {FEATURE_FLAGS.ENABLE_GOOGLE_MAPS && activeSelectedTemple && (
                            <a
                              href={activeSelectedTemple.googleMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-amber-300 hover:text-amber-200 font-bold ml-2 shrink-0 flex items-center gap-1"
                            >
                              <span>Google Maps</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column: Selected Kshetra Inspector & Google Maps Direct Links */}
                <div className="lg:col-span-5 p-4 bg-white flex flex-col justify-between space-y-3">
                  {activeSelectedTemple ? (
                    <>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs text-stone-500">
                          <span className="font-bold text-amber-800">
                            {activeSelectedTemple.distanceKm} km · {activeSelectedTemple.compassDirection} ({activeSelectedTemple.bearingDeg}°)
                          </span>
                          <span className="font-mono text-[11px]">
                            {activeSelectedTemple.lat.toFixed(3)}°N, {activeSelectedTemple.lng.toFixed(3)}°E
                          </span>
                        </div>

                        <h3 className="font-serif font-bold text-slate-900 text-base leading-snug">
                          {isKannada
                            ? activeSelectedTemple.kannadaName || activeSelectedTemple.name
                            : activeSelectedTemple.name}
                        </h3>

                        <div className="text-xs text-amber-900 font-semibold">
                          {getTranslation(language, 'deity')}:{' '}
                          {getLocalizedDeityName(activeSelectedTemple.deity, language)}
                        </div>

                        <p className="text-xs text-stone-600 leading-relaxed">
                          {getLocalizedTempleDescription(activeSelectedTemple, language)}
                        </p>

                        {activeSelectedTemple.upcomingFestivals.length > 0 && (
                          <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs space-y-1">
                            <div className="font-bold text-amber-950 flex items-center justify-between">
                              <span>
                                Next Utsava: {activeSelectedTemple.upcomingFestivals[0].title}
                              </span>
                              <span className="font-mono text-[11px] text-amber-800">
                                {formatDateDDMMYYYY(activeSelectedTemple.upcomingFestivals[0].dateStr)}
                              </span>
                            </div>
                            <p className="text-[11px] text-stone-600">
                              {activeSelectedTemple.upcomingFestivals[0].significance}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Direct Google Maps Links & Actions */}
                      <div className="pt-2 border-t border-stone-200 space-y-2">
                        {FEATURE_FLAGS.ENABLE_GOOGLE_MAPS && (
                          <div className="grid grid-cols-2 gap-2">
                            <a
                              href={activeSelectedTemple.googleMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                            >
                              <MapPin className="w-3.5 h-3.5" />
                              <span>Open Google Maps</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                            <a
                              href={activeSelectedTemple.directionsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                            >
                              <Route className="w-3.5 h-3.5 text-amber-400" />
                              <span>Route Directions</span>
                            </a>
                          </div>
                        )}

                        {/* Quick Kshetra Selector Strip */}
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1">
                          {nearestTemples.slice(0, 6).map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setSelectedMapTempleId(t.id)}
                              className={`px-2 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                                activeSelectedTemple.id === t.id
                                  ? 'bg-amber-100 text-amber-950 border-amber-400 font-bold'
                                  : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                              }`}
                            >
                              {t.town.split(',')[0]} · {t.distanceKm}km
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="py-8 text-center space-y-3">
                      <p className="text-xs text-stone-500">
                        No mapped kshetras within {selectedDistance} km. Expand the radius selector above (e.g., 50 km or 100 km) to visualize regional temples.
                      </p>
                      <div className="flex justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedDistance(50)}
                          className="px-3 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-bold cursor-pointer"
                        >
                          Try 50 km
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedDistance(100)}
                          className="px-3 py-1.5 rounded-xl bg-stone-800 text-white text-xs font-bold cursor-pointer"
                        >
                          Try 100 km
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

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
                      onClick={() => setSelectedMapTempleId(temple.id)}
                      className={`p-4 rounded-2xl bg-white border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer ${
                        activeSelectedTemple?.id === temple.id
                          ? 'border-amber-500 ring-1 ring-amber-400/50 shadow-sm'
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
                          {FEATURE_FLAGS.ENABLE_GOOGLE_MAPS && (
                            <>
                              <a
                                href={temple.googleMapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="text-blue-700 hover:text-blue-900 font-semibold inline-flex items-center gap-1"
                              >
                                <MapPin className="w-3 h-3" />
                                <span>Google Maps</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                              <a
                                href={temple.directionsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="text-amber-800 hover:text-amber-950 font-semibold inline-flex items-center gap-1"
                              >
                                <Navigation className="w-3 h-3" />
                                <span>Directions</span>
                              </a>
                            </>
                          )}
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

          {/* Tab 2: All Temples by Distance with Pin Selection & Google Maps Links */}
          {activeTab === 'temples' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {nearestTemples.map((temple) => {
                const isFav = favoriteTemples.has(temple.id);
                const isSelectedOnMap = activeSelectedTemple?.id === temple.id;

                return (
                  <div
                    key={temple.id}
                    onClick={() => {
                      setSelectedMapTempleId(temple.id);
                    }}
                    className={`p-4 rounded-2xl bg-white border transition-all space-y-2.5 flex flex-col justify-between cursor-pointer ${
                      isSelectedOnMap
                        ? 'border-amber-500 ring-1 ring-amber-400/50 shadow-sm'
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

                    <div className="pt-2.5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-3">
                        {FEATURE_FLAGS.ENABLE_GOOGLE_MAPS ? (
                          <>
                            <a
                              href={temple.googleMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-blue-700 hover:text-blue-900 font-bold inline-flex items-center gap-1"
                            >
                              <MapPin className="w-3.5 h-3.5" />
                              <span>Google Maps</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                            <a
                              href={temple.directionsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-stone-700 hover:text-slate-950 font-semibold inline-flex items-center gap-1"
                            >
                              <Route className="w-3.5 h-3.5 text-amber-700" />
                              <span>Directions</span>
                            </a>
                          </>
                        ) : (
                          <span className="text-stone-500 font-mono text-[10px] inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-amber-700" />
                            <span>
                              {temple.lat.toFixed(2)}°N, {temple.lng.toFixed(2)}°E
                            </span>
                          </span>
                        )}
                      </div>

                      <span className="font-semibold text-amber-800">
                        {temple.upcomingFestivals.length}{' '}
                        {language === 'kn' ? 'ಉತ್ಸವಗಳು' : 'Festivals'}
                      </span>
                    </div>
                  </div>
                );
              })}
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
                  <a
                    href={userAreaGoogleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-700 hover:underline lowercase font-normal flex items-center gap-1"
                  >
                    <span>Explore all on Google Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {nearestTemples.map((temple) => (
                    <div
                      key={temple.id}
                      onClick={() => setSelectedMapTempleId(temple.id)}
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
                      <div className="flex items-center gap-1.5 shrink-0">
                        <a
                          href={temple.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 font-semibold flex items-center gap-1"
                        >
                          <span>Map</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <a
                          href={temple.directionsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold flex items-center gap-1"
                        >
                          <span>Route</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {mapsResult && !isMapsLoading && (
                <div className="space-y-4">
                  {mapsResult.mapsLinks && mapsResult.mapsLinks.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-stone-600 flex items-center gap-1.5">
                        <Navigation className="w-3.5 h-3.5 text-blue-600" />
                        <span>
                          AI-Grounded Google Maps Places ({mapsResult.mapsLinks.length})
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {mapsResult.mapsLinks.map((link, idx) => (
                          <a
                            key={idx}
                            href={link.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2.5 rounded-xl border border-blue-200 bg-blue-50/60 hover:bg-blue-100 text-blue-900 text-xs font-semibold flex items-center justify-between gap-2 transition-colors group shadow-2xs"
                          >
                            <span className="truncate">{link.title}</span>
                            <ExternalLink className="w-3.5 h-3.5 text-blue-600 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                          </a>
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
