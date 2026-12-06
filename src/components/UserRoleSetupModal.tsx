import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  MapPin,
  Check,
  X,
  Calendar,
  Edit3,
  GraduationCap,
  Briefcase,
  BookOpen,
  Stethoscope,
  Home,
  Laptop,
  Sprout,
  UserCheck,
} from 'lucide-react';
import { UserProfile, OccupationType, UserRole } from '../types/panchanga';
import {
  getTranslation,
  getLocalizedRashiName,
  getLocalizedNakshatraName,
  getLocalizedOccupationTitle,
} from '../utils/translations';

const OCCUPATION_CHOICES: {
  id: OccupationType;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'student', label: 'Student / Academic', Icon: GraduationCap },
  { id: 'business', label: 'Business & Commerce', Icon: Briefcase },
  { id: 'teacher', label: 'Teacher / Educator', Icon: BookOpen },
  { id: 'doctor', label: 'Doctor / Healthcare', Icon: Stethoscope },
  { id: 'homemaker', label: 'Homemaker / Housewife', Icon: Home },
  { id: 'professional', label: 'IT / Corporate Professional', Icon: Laptop },
  { id: 'farmer', label: 'Agriculture / Farming', Icon: Sprout },
  { id: 'other', label: 'Other', Icon: UserCheck },
];
import { IndianLocationAutocomplete } from './IndianLocationAutocomplete';
import { TimePicker12Hour } from './TimePicker12Hour';
import {
  calculateJanmaAstrologyFromBirthDetails,
  formatTo12Hour,
  formatDateDDMMYYYY,
} from '../utils/panchangaEngine';
import { lookupLocationCoordinates } from './AuthModal';

interface UserRoleSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialProfile?: UserProfile;
  currentProfile?: UserProfile;
  isEditing?: boolean;
  isOnboarding?: boolean;
  onSaveProfile: (profile: UserProfile) => void;
  onContinueAsGuest?: () => void;
}

export const UserRoleSetupModal: React.FC<UserRoleSetupModalProps> = ({
  isOpen,
  onClose,
  initialProfile,
  currentProfile,
  isEditing,
  isOnboarding,
  onSaveProfile,
  onContinueAsGuest,
}) => {
  const activeInitial = currentProfile || initialProfile;
  const isCurrentlyEditing = isEditing !== undefined ? isEditing : !isOnboarding;
  const [profile, setProfile] = useState<UserProfile>(
    activeInitial || {
      id: 'active_profile',
      name: 'Devotee',
      role: 'general',
      occupation: '',
      sampradaya: 'smartha',
      country: 'India',
      location: 'Bengaluru Urban, Karnataka',
      latitude: 12.9716,
      longitude: 77.5946,
      birthDate: '',
      birthTime: '',
      birthPlace: '',
      language: 'en',
      isOnboarded: false,
      hasCompletedOnboarding: false,
      createdAt: new Date().toISOString(),
    }
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  React.useEffect(() => {
    setValidationError(null);
    if (activeInitial) {
      setProfile({
        ...activeInitial,
        occupation: activeInitial.occupation || '',
      });
    }
  }, [activeInitial, isOpen]);

  const liveJanmaPreview = useMemo(() => {
    const dob = (profile.birthDate || '').trim();
    if (!dob) return null;
    const pob = (profile.birthPlace || '').trim();
    const coords = pob
      ? lookupLocationCoordinates(pob)
      : {
          lat: profile.birthLat ?? 12.9716,
          lng: profile.birthLng ?? 77.5946,
          tzOffsetHours: profile.birthTzOffset ?? 5.5,
          locationName: '',
        };
    const janma = calculateJanmaAstrologyFromBirthDetails({
      dob,
      tob: profile.birthTime || '06:00',
      pobName: pob || undefined,
      lat: coords.lat,
      lng: coords.lng,
      tzOffsetHours: coords.tzOffsetHours,
    });
    if (!janma) return null;
    return {
      rashi: janma.rashi,
      nakshatra: janma.nakshatra,
      pada: janma.pada,
      rulingPlanet: janma.rulingPlanet,
      resolvedTime: janma.resolvedBirthTime || profile.birthTime || '06:00',
      coords,
    };
  }, [profile.birthDate, profile.birthTime, profile.birthPlace, profile.birthLat, profile.birthLng, profile.birthTzOffset]);

  if (!isOpen) return null;

  const t = (k: string) => getTranslation(profile.language, k);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const birthDate = (profile.birthDate || '').trim();
    const birthTimeRaw = (profile.birthTime || '').trim();
    const birthPlace = (profile.birthPlace || '').trim();
    const selectedOcc = profile.occupation ? String(profile.occupation).trim() : '';

    if (!birthDate) {
      setValidationError('Please enter your Date of Birth.');
      return;
    }
    if (!birthTimeRaw) {
      setValidationError('Please enter your Time of Birth.');
      return;
    }
    if (!birthPlace) {
      setValidationError('Please select or enter your Place of Birth.');
      return;
    }
    if (!selectedOcc) {
      setValidationError('Please select your Occupation to personalize daily guidance.');
      return;
    }

    setIsSubmitting(true);

    const coords = lookupLocationCoordinates(birthPlace);
    const localJanma = calculateJanmaAstrologyFromBirthDetails({
      dob: birthDate,
      tob: birthTimeRaw,
      pobName: birthPlace,
      lat: coords.lat,
      lng: coords.lng,
      tzOffsetHours: coords.tzOffsetHours,
    });
    const resolvedTime = liveJanmaPreview?.resolvedTime || localJanma?.resolvedBirthTime || birthTimeRaw;

    let rashi = liveJanmaPreview?.rashi || localJanma?.rashi || profile.rashi || '';
    let nakshatra = liveJanmaPreview?.nakshatra || localJanma?.nakshatra || profile.nakshatra || '';
    let pada = liveJanmaPreview?.pada ?? localJanma?.pada ?? profile.pada ?? 1;
    const rulingPlanet = liveJanmaPreview?.rulingPlanet || localJanma?.rulingPlanet || profile.rulingPlanet;

    try {
      const res = await fetch('/api/vedic/calculate-birth-chart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          birthDate,
          birthTime: resolvedTime,
          birthPlace,
          latitude: coords.lat,
          longitude: coords.lng,
          tzOffsetHours: coords.tzOffsetHours,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.rashi) rashi = data.rashi;
        if (data?.nakshatra) nakshatra = data.nakshatra;
        if (typeof data?.pada === 'number') pada = data.pada;
      }
    } catch {
      // Fallback to local calculation already computed above
    }

    const activeOcc = selectedOcc as OccupationType;
    // Store Place of Birth separately so saving it NEVER overwrites active living location
    onSaveProfile({
      ...profile,
      birthDate,
      birthTime: resolvedTime,
      birthPlace,
      birthLat: coords.lat,
      birthLng: coords.lng,
      birthTzOffset: coords.tzOffsetHours,
      rashi,
      nakshatra,
      pada,
      rulingPlanet,
      occupation: activeOcc,
      role: activeOcc as UserRole,
      isLoggedIn: true,
      isGuestMode: false,
      isOnboarded: true,
      hasCompletedOnboarding: true,
    });
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/75 backdrop-blur-sm p-0 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-t-2xl sm:rounded-3xl shadow-2xl max-w-lg w-full sm:my-8 overflow-hidden border border-amber-300 flex flex-col h-[92dvh] sm:h-auto sm:max-h-[92vh]">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 shrink-0 px-4 sm:px-6 py-4 sm:py-5 bg-gradient-to-r from-amber-800 via-amber-700 to-orange-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/30 rounded-2xl border border-amber-300/30">
              {isCurrentlyEditing ? <Edit3 className="w-6 h-6 text-amber-200" /> : <Sparkles className="w-6 h-6 text-amber-200" />}
            </div>
            <div>
              <h2 className="text-xl font-bold">
                {isCurrentlyEditing ? t('editProfileTitle') : t('createAccountTitle')}
              </h2>
              <p className="text-xs text-amber-100">
                Enter your birth details &amp; occupation to personalize Janma Rashi &amp; daily guidance
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-white/90 hover:text-white hover:bg-white/15 rounded-full cursor-pointer shrink-0"
            title={t('close') || 'Close'}
            aria-label="Close Profile Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form: Only 3 Birth Detail Fields */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* 1. Date of Birth */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5 flex items-center justify-between gap-1.5">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-700" />
                <span>{t('dateOfBirth')} *</span>
              </span>
              <span className="text-[11px] font-mono text-amber-800 normal-case">
                {profile.birthDate ? formatDateDDMMYYYY(profile.birthDate) : 'dd/mm/yyyy'}
              </span>
            </label>
            <input
              type="date"
              required
              value={profile.birthDate || ''}
              onChange={(e) => setProfile((prev) => ({ ...prev, birthDate: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-white border border-amber-300 rounded-xl text-sm font-medium text-slate-900 focus:ring-2 focus:ring-amber-500 shadow-2xs"
            />
          </div>

          {/* 2. Time of Birth */}
          <div>
            <TimePicker12Hour
              value={profile.birthTime || ''}
              onChange={(val) => setProfile((prev) => ({ ...prev, birthTime: val }))}
              language={profile.language}
              label={t('timeOfBirth')}
            />
          </div>

          {/* 3. Place of Birth (Indian Location Autocomplete) */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-amber-700" />
              <span>{t('placeOfBirth')} *</span>
            </label>
            <IndianLocationAutocomplete
              value={profile.birthPlace || ''}
              onChange={(val) => setProfile((prev) => ({ ...prev, birthPlace: val }))}
              language={profile.language}
            />
            <p className="mt-1.5 text-[11px] text-stone-500 leading-snug">
              Used solely to compute your Janma Rashi &amp; Nakshatra—your daily Panchang uses your current living location.
            </p>
          </div>

          {/* 4. Occupation (Clean Pill Selector — No Pre-Selected Default) */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-amber-700" />
              <span>Occupation *</span>
              {!profile.occupation && (
                <span className="text-[10px] font-normal normal-case text-amber-700">
                  (Choose one)
                </span>
              )}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {OCCUPATION_CHOICES.map(({ id, label, Icon }) => {
                const isSelected = profile.occupation === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setValidationError(null);
                      setProfile((prev) => ({
                        ...prev,
                        occupation: id,
                        role: id as UserRole,
                      }));
                    }}
                    className={`px-3 py-2.5 rounded-xl border text-left text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                        : 'bg-white hover:bg-amber-50 text-slate-800 border-amber-200'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-white' : 'text-amber-700'}`} />
                    <span className="truncate">
                      {profile.language && profile.language !== 'en'
                        ? getLocalizedOccupationTitle(id, profile.language)
                        : label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Computed Janma Rashi, Nakshatra & Pada Preview */}
          <div className="p-3.5 bg-gradient-to-r from-amber-50 via-orange-50/70 to-amber-50/50 rounded-2xl border border-amber-200/90 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-amber-950">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Janma Rashi, Nakshatra &amp; Pada</span>
              </span>
              {liveJanmaPreview && (
                <span className="font-mono text-[10px] text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-full border border-amber-300/60">
                  {formatTo12Hour(liveJanmaPreview.resolvedTime)}
                </span>
              )}
            </div>
            {liveJanmaPreview ? (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="bg-white px-2.5 py-1 rounded-xl border border-amber-200 text-slate-800 font-semibold shadow-2xs flex items-center gap-1">
                  <span>🌙</span>
                  <span className="text-[10px] text-stone-500 uppercase">{t('moonSign')}:</span>
                  <span className="font-bold text-amber-900">
                    {getLocalizedRashiName(liveJanmaPreview.rashi, profile.language)}
                  </span>
                </div>
                <div className="bg-white px-2.5 py-1 rounded-xl border border-amber-200 text-slate-800 font-semibold shadow-2xs flex items-center gap-1">
                  <span>✨</span>
                  <span className="text-[10px] text-stone-500 uppercase">{t('nakshatra')}:</span>
                  <span className="font-bold text-amber-900">
                    {getLocalizedNakshatraName(liveJanmaPreview.nakshatra, profile.language)} (Pada {liveJanmaPreview.pada})
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-stone-600">
                Enter your Date of Birth, Time &amp; Place of Birth above to calculate your Janma Rashi, Nakshatra &amp; Pada.
              </p>
            )}
          </div>

          {validationError && (
            <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
              {validationError}
            </div>
          )}

          {/* Actions */}
          <div className="space-y-2.5 pt-2">
            <div className="flex items-center gap-3">
              {isCurrentlyEditing && (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-3 border border-slate-300 text-slate-700 font-bold rounded-2xl hover:bg-slate-50 text-sm transition-colors cursor-pointer"
                >
                  {t('cancel')}
                </button>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-3 bg-gradient-to-r from-amber-600 via-amber-700 to-orange-700 hover:from-amber-700 hover:to-orange-800 text-white font-bold rounded-2xl shadow-lg transition-all text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Check className="w-5 h-5" />
                <span>{isSubmitting ? '...' : isCurrentlyEditing ? t('saveChanges') : t('completeSetup')}</span>
              </button>
            </div>
            {onContinueAsGuest && !isCurrentlyEditing && (
              <button
                type="button"
                onClick={() => {
                  onContinueAsGuest();
                  onClose();
                }}
                className="w-full py-2.5 px-4 rounded-2xl border border-stone-300 bg-stone-50 hover:bg-stone-100 text-stone-700 text-xs font-semibold transition-colors cursor-pointer"
              >
                Continue without Personalization (Daily Panchanga Only)
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
