import React, { useState } from 'react';
import {
  Sparkles,
  MapPin,
  Check,
  Briefcase,
  Laptop,
  Wheat,
  BookOpen,
  Heart,
  Smile,
  Globe,
  X,
  Mail,
  HelpCircle,
  Edit3,
  Calendar,
  Clock,
} from 'lucide-react';
import {
  UserProfile,
  OccupationType,
  Sampradaya,
} from '../types/panchanga';
import {
  SupportedLanguage,
  LANGUAGE_OPTIONS,
  getTranslation,
  getLocalizedOccupationDesc,
  getLocalizedOccupationTitle,
} from '../utils/translations';
import { LocationSelectorModal } from './LocationSelectorModal';
import { HeritageAssistantModal } from './HeritageAssistantModal';
import { IndianLocationAutocomplete } from './IndianLocationAutocomplete';
import { GoogleAccountChooserModal } from './GoogleAccountChooserModal';
import { TimePicker12Hour } from './TimePicker12Hour';
import { calculateJanmaAstrologyFromBirthDetails } from '../utils/panchangaEngine';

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
      occupation: 'business',
      sampradaya: 'smartha',
      country: 'India',
      location: 'Bengaluru Urban, Karnataka',
      latitude: 12.9716,
      longitude: 77.5946,
      language: 'en',
      isOnboarded: false,
      createdAt: new Date().toISOString(),
    }
  );

  React.useEffect(() => {
    if (activeInitial) {
      setProfile(activeInitial);
    }
  }, [activeInitial, isOpen]);

  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [showHeritageAssistant, setShowHeritageAssistant] = useState(false);
  const [isGmailInputOpen, setIsGmailInputOpen] = useState(false);
  const [isGoogleChooserOpen, setIsGoogleChooserOpen] = useState(false);
  const [gmailInput, setGmailInput] = useState('');

  if (!isOpen) return null;

  const t = (k: string) => getTranslation(profile.language, k);

  const occupations: {
    type: OccupationType;
    label: string;
    kannadaLabel: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      type: 'business',
      label: 'Business & Commerce',
      kannadaLabel: 'ವ್ಯಾಪಾರ / ವಾಣಿಜ್ಯ',
      desc: 'Highlights Labh/Amrit Choghadiyas, contract windows, wealth muhurtas & trade warnings.',
      icon: <Briefcase className="w-5 h-5 text-amber-600" />,
    },
    {
      type: 'professional',
      label: 'Working Professional & IT',
      kannadaLabel: 'ಉದ್ಯೋಗಿ / ಐಟಿ / ಕಾರ್ಪೊರೇಟ್',
      desc: 'Focus on interview timings, daily productive hours, and travel muhurtas.',
      icon: <Laptop className="w-5 h-5 text-blue-600" />,
    },
    {
      type: 'farmer',
      label: 'Agriculture & Farming',
      kannadaLabel: 'ಕೃಷಿ / ರೈತ',
      desc: 'Sowing/harvesting nakshatras, monsoon lunar phases, borewell digging & cattle rites.',
      icon: <Wheat className="w-5 h-5 text-emerald-600" />,
    },
    {
      type: 'priest',
      label: 'Priest & Astrologer',
      kannadaLabel: 'ಪುರೋಹಿತ / ಜ್ಯೋತಿಷಿ',
      desc: 'Deep Panchanga metrics, Sankalpa mantras, Lagna shuddhi & Vedic rites.',
      icon: <BookOpen className="w-5 h-5 text-violet-600" />,
    },
    {
      type: 'elder',
      label: 'Elder Devotee & Homemaker',
      kannadaLabel: 'ಹಿರಿಯರು / ಗೃಹಸ್ಥರು',
      desc: 'Clean large-font layout, nitya puja deities, Ekadashi/Pradosham fasting rules & easy voice player.',
      icon: <Smile className="w-5 h-5 text-rose-600" />,
    },
    {
      type: 'student',
      label: 'Student & Academic',
      kannadaLabel: 'ವಿದ್ಯಾರ್ಥಿ / ಅಧ್ಯಯನ',
      desc: 'Saraswati blessings, study focus hours, and auspicious exam departure windows.',
      icon: <BookOpen className="w-5 h-5 text-cyan-600" />,
    },
    {
      type: 'marriage',
      label: 'Marriage & Matrimony Planning',
      kannadaLabel: 'ವಿವಾಹ ಯೋಜನೆ',
      desc: 'Approved Vivaha Muhurtas, Nakshatra compatibility & Bhadra Karana alerts.',
      icon: <Heart className="w-5 h-5 text-pink-600" />,
    },
  ];

  const handleConnectGmail = (emailToUse?: string, nameToUse?: string) => {
    const email = (emailToUse || gmailInput).trim();
    if (!email || !email.includes('@')) {
      setIsGoogleChooserOpen(true);
      return;
    }
    // Connect strictly this user's Google/Gmail account
    setProfile(prev => ({
      ...prev,
      name: nameToUse || prev.name,
      gmail: email,
      email: email,
      googleConnected: true,
    }));
    setIsGmailInputOpen(false);
    setIsGoogleChooserOpen(false);
    setGmailInput('');
  };

  const handleDisconnectGmail = () => {
    setProfile(prev => ({
      ...prev,
      gmail: undefined,
      email: undefined,
      googleConnected: false,
    }));
  };

  const applyJanmaAstrology = (nextProfile: UserProfile): UserProfile => {
    if (!nextProfile.birthDate) return nextProfile;
    const janma = calculateJanmaAstrologyFromBirthDetails({
      dob: nextProfile.birthDate,
      tob: nextProfile.birthTime,
      pobName: nextProfile.birthPlace || nextProfile.location,
      lat: nextProfile.latitude,
      lng: nextProfile.longitude,
    });
    if (!janma) return nextProfile;
    return {
      ...nextProfile,
      rashi: janma.rashi || nextProfile.rashi,
      nakshatra: janma.nakshatra || nextProfile.nakshatra,
      pada: janma.pada ?? nextProfile.pada,
      rulingPlanet: janma.rulingPlanet || nextProfile.rulingPlanet,
      latitude: janma.resolvedLocation?.lat ?? nextProfile.latitude,
      longitude: janma.resolvedLocation?.lng ?? nextProfile.longitude,
    };
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    let finalProfile = profile;
    let resolvedTime = profile.birthTime || '06:00';

    if (profile.birthDate) {
      const janma = calculateJanmaAstrologyFromBirthDetails({
        dob: profile.birthDate,
        tob: profile.birthTime,
        pobName: profile.birthPlace || profile.location,
        lat: profile.latitude,
        lng: profile.longitude,
      });
      if (janma) {
        resolvedTime = janma.resolvedBirthTime || resolvedTime;
        finalProfile = {
          ...profile,
          birthTime: resolvedTime,
          rashi: janma.rashi || profile.rashi,
          nakshatra: janma.nakshatra || profile.nakshatra,
          pada: janma.pada ?? profile.pada,
          rulingPlanet: janma.rulingPlanet || profile.rulingPlanet,
          latitude: janma.resolvedLocation?.lat ?? profile.latitude,
          longitude: janma.resolvedLocation?.lng ?? profile.longitude,
        };
      }
    }

    onSaveProfile({
      ...finalProfile,
      birthTime: resolvedTime,
      role: finalProfile.occupation === 'marriage' ? 'marriage' : finalProfile.occupation === 'business' ? 'business' : 'general',
      isLoggedIn: true,
      isGuestMode: false,
      isOnboarded: true,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full my-8 overflow-hidden border border-amber-300 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-amber-800 via-amber-700 to-orange-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/30 rounded-2xl border border-amber-300/30">
              {isCurrentlyEditing ? <Edit3 className="w-6 h-6 text-amber-200" /> : <Sparkles className="w-6 h-6 text-amber-200" />}
            </div>
            <div>
              <h2 className="text-xl font-bold">
                {isCurrentlyEditing ? t('editProfileTitle') : t('createAccountTitle')}
              </h2>
              <p className="text-xs text-amber-100">
                {isCurrentlyEditing
                  ? t('appSubtitle')
                  : 'Enter birth details & role to compute your Janma Rashi, Nakshatra, Pada, Tara Bala & Chandra Bala'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full cursor-pointer"
            title={t('close') || 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Gmail / Google Account Integration */}
          <div className="bg-gradient-to-r from-slate-50 to-amber-50/40 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {profile.googleConnected && profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  className="w-11 h-11 rounded-full border-2 border-amber-500 shadow-sm"
                />
              ) : (
                <div className="w-11 h-11 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700">
                  <Mail className="w-5 h-5" />
                </div>
              )}
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {t('googleAccount')}
                </div>
                <div className="text-sm font-bold text-slate-800">
                  {profile.gmail ? profile.gmail : t('notConnected')}
                </div>
              </div>
            </div>

            {profile.googleConnected ? (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full text-xs font-bold">
                  <Check className="w-3.5 h-3.5" />
                  {t('connectedWithGmail')}
                </span>
                <button
                  type="button"
                  onClick={handleDisconnectGmail}
                  className="px-2.5 py-1 text-xs text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-lg font-semibold transition-colors"
                >
                  {t('disconnectGmail')}
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsGoogleChooserOpen(true)}
                  className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>{t('signInWithGmail')}</span>
                </button>

                {/* 1-Tap Device Account Chip */}
                <button
                  type="button"
                  onClick={() => handleConnectGmail('sonikaacharya2706@gmail.com', 'Sonika Acharya')}
                  className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span className="w-4 h-4 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px]">S</span>
                  <span className="font-mono text-[11px]">sonikaacharya2706@gmail.com</span>
                  <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1 py-0.2 rounded-full font-bold">1-Tap</span>
                </button>
              </div>
            )}
          </div>

          {/* Name & Preferred Language */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('devoteeName')} ({t('fullName')}) *
              </label>
              <input
                type="text"
                required
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:bg-white text-slate-800"
                placeholder={t('devoteeNamePlaceholder')}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Globe className="w-3.5 h-3.5 text-amber-600" />
                <span>{t('preferredLanguage')}</span>
              </label>
              <select
                value={profile.language}
                onChange={(e) => setProfile({ ...profile, language: e.target.value as SupportedLanguage })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:bg-white text-slate-800 font-medium"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.nativeName} ({opt.name})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Location Selector */}
          <div className="bg-amber-50/60 border border-amber-200 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-amber-600" />
                <span>{t('location')}</span>
              </label>
              <button
                type="button"
                onClick={() => setShowLocationPicker(true)}
                className="text-xs font-bold text-amber-700 hover:text-amber-900 underline"
              >
                {t('changeLocation')}
              </button>
            </div>

            <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-amber-200">
              <div>
                <div className="font-bold text-slate-800 text-sm">{profile.location}</div>
                <div className="text-xs text-slate-500">
                  {profile.district ? `${profile.district}, ` : ''}{profile.state ? `${profile.state}, ` : ''}{profile.country || 'India'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowLocationPicker(true)}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
              >
                {t('search')}
              </button>
            </div>
          </div>

          {/* Birth Details: Date of Birth, Time of Birth, Place of Birth */}
          <div className="bg-amber-50/70 border border-amber-300 rounded-2xl p-4 space-y-3">
            <div className="text-xs font-bold text-amber-950 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-amber-700" />
              <span>{t('birthDetailsLoginNote')}</span>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-amber-700" />
                    <span>{t('dateOfBirth')}</span>
                  </label>
                  <input
                    type="date"
                    value={profile.birthDate || ''}
                    onChange={(e) =>
                      setProfile((prev) => applyJanmaAstrology({ ...prev, birthDate: e.target.value }))
                    }
                    className="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-medium text-slate-800 focus:ring-2 focus:ring-amber-500 shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-700" />
                    <span>{t('placeOfBirth')}</span>
                  </label>
                  <IndianLocationAutocomplete
                    value={profile.birthPlace || profile.location}
                    onChange={(val) =>
                      setProfile((prev) =>
                        applyJanmaAstrology({ ...prev, birthPlace: val, location: val })
                      )
                    }
                    language={profile.language}
                  />
                </div>
              </div>

              <div>
                <TimePicker12Hour
                  value={profile.birthTime || ''}
                  onChange={(val) =>
                    setProfile((prev) => applyJanmaAstrology({ ...prev, birthTime: val }))
                  }
                  language={profile.language}
                  label={t('timeOfBirth')}
                />
              </div>
            </div>
          </div>

          {/* Occupation Dropdown */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-amber-700" />
              <span>{t('selectOccupation')}</span>
            </label>
            <p className="text-xs text-slate-500 mb-2">
              {t('occupationSubtitle')}
            </p>
            <select
              value={profile.occupation}
              onChange={(e) => {
                const nextOcc = e.target.value as OccupationType;
                setProfile({
                  ...profile,
                  occupation: nextOcc,
                  role: nextOcc === 'marriage' ? 'marriage' : nextOcc === 'business' ? 'business' : 'general',
                  isElderMode: nextOcc === 'elder',
                });
              }}
              className="w-full px-3.5 py-2.5 bg-white border border-amber-300 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-amber-500 shadow-2xs"
            >
              {occupations.map((occ) => (
                <option key={occ.type} value={occ.type}>
                  {getLocalizedOccupationTitle(occ.type, profile.language)} ({getLocalizedOccupationDesc(occ.type, profile.language)})
                </option>
              ))}
            </select>
          </div>

          {/* Heritage Lineage (Gotra, Sampradaya, Family God) */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                  {t('heritageTitle')}
                </label>
                <p className="text-[11px] text-slate-500">
                  {t('heritageSubtitle')}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowHeritageAssistant(true)}
                className="px-3 py-1.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t('askAiAssistant')}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {t('gotra')}
                </label>
                <input
                  type="text"
                  placeholder="e.g. Kashyapa, Harita..."
                  value={profile.gotra || ''}
                  onChange={(e) => setProfile({ ...profile, gotra: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {t('sampradaya')}
                </label>
                <select
                  value={profile.sampradaya}
                  onChange={(e) => setProfile({ ...profile, sampradaya: e.target.value as Sampradaya })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-amber-500 font-medium"
                >
                  <option value="smartha">Smartha (Advaita)</option>
                  <option value="madhva">Madhva (Dvaita - Udupi)</option>
                  <option value="vaishnava">Sri Vaishnava (Ramanuja)</option>
                  <option value="shaiva">Shaiva / Veerashaiva</option>
                  <option value="general">General Devotee</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {t('familyDeity')}
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sri Krishna (Udupi)..."
                  value={profile.familyDeity || ''}
                  onChange={(e) => setProfile({ ...profile, familyDeity: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
              <span>
                {profile.language === 'kn'
                  ? 'ತಿಳಿದಿಲ್ಲದಿದ್ದರೆ ಮೇಲಿನ "AI ಸಹಾಯ ಪಡೆಯಿರಿ" ಬಟನ್ ಒತ್ತಿ, ನಿಮ್ಮ ಊರು ಮತ್ತು ಉಪನಾಮದಿಂದ ಸುಲಭವಾಗಿ ಕಂಡುಹಿಡಿಯಬಹುದು.'
                  : profile.language === 'hi'
                  ? 'यदि ज्ञात नहीं है, तो ऊपर "AI सहायक से पूछें" पर क्लिक करके अपने मूल स्थान से गोत्र जान सकते हैं।'
                  : profile.language === 'ta'
                  ? 'தெரியவில்லை என்றால், மேலே உள்ள "AI உதவியாளரிடம் கேளுங்கள்" பொத்தானைக் கிளிக் செய்யவும்.'
                  : profile.language === 'te'
                  ? 'తెలియకపోతే, పైన ఉన్న "AI అసిస్టెంట్‌ని అడగండి" క్లిక్ చేసి తెలుసుకోవచ్చు.'
                  : profile.language === 'ml'
                  ? 'അറിയില്ലെങ്കിൽ, മുകളിലെ "AI അസിസ്റ്റന്റിനോട് ചോദിക്കുക" ക്ലിക്ക് ചെയ്ത് അറിയാം.'
                  : profile.language === 'sa'
                  ? 'यदि गोत्रं न ज्ञायते, तर्हि उपरि "AI सहाय्यं स्वीकुरुत" नुदन्तु।'
                  : "If you don't know your Gotra, click 'Ask AI Assistant' to discover it from your native place and surname."}
              </span>
            </div>
          </div>

          {/* Elder Mode Toggle */}
          <div className="flex items-center justify-between p-3.5 bg-amber-100/50 border border-amber-300 rounded-2xl">
            <div>
              <div className="font-bold text-slate-800 text-xs">
                {t('elderMode')}
              </div>
              <div className="text-[11px] text-slate-500">
                {t('elderModeDesc')}
              </div>
            </div>
            <input
              type="checkbox"
              checked={profile.isElderMode || false}
              onChange={(e) => setProfile({ ...profile, isElderMode: e.target.checked })}
              className="w-5 h-5 accent-amber-600 rounded cursor-pointer"
            />
          </div>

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
                className="flex-1 py-3 bg-gradient-to-r from-amber-600 via-amber-700 to-orange-700 hover:from-amber-700 hover:to-orange-800 text-white font-bold rounded-2xl shadow-lg transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>{isCurrentlyEditing ? t('saveChanges') : t('completeSetup')}</span>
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

      {/* Location Picker Sub-Modal */}
      {showLocationPicker && (
        <LocationSelectorModal
          isOpen={showLocationPicker}
          onClose={() => setShowLocationPicker(false)}
          currentLocation={profile.location}
          currentCountry={profile.country}
          currentLat={profile.latitude}
          currentLng={profile.longitude}
          language={profile.language}
          onSelectLocation={(loc) => {
            setProfile({
              ...profile,
              location: loc.location,
              country: loc.country,
              state: loc.state,
              district: loc.district,
              latitude: loc.latitude,
              longitude: loc.longitude,
            });
          }}
        />
      )}

      {/* AI Heritage Assistant Sub-Modal */}
      {showHeritageAssistant && (
        <HeritageAssistantModal
          isOpen={showHeritageAssistant}
          onClose={() => setShowHeritageAssistant(false)}
          language={profile.language}
          currentSurname={profile.name.split(' ').slice(1).join(' ') || profile.name}
          currentDistrict={profile.district || profile.location}
          currentState={profile.state || 'Karnataka'}
          onApplyHeritage={(data) => {
            setProfile({
              ...profile,
              gotra: data.gotra,
              bariOrBali: data.bariOrBali,
              sampradaya: data.sampradaya || profile.sampradaya,
              familyDeity: data.familyDeity,
            });
          }}
        />
      )}

      {/* Google Account Chooser for device Gmail */}
      <GoogleAccountChooserModal
        isOpen={isGoogleChooserOpen}
        onClose={() => setIsGoogleChooserOpen(false)}
        onSelectAccount={(email, name) => handleConnectGmail(email, name)}
        language={profile.language}
      />
    </div>
  );
};
