import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Briefcase,
  LogIn,
  UserPlus,
  Check,
  Sparkles,
  X,
  LogOut,
  ChevronRight,
  Users,
  Mail,
  Trash2,
  ShieldCheck,
  User,
} from 'lucide-react';
import { UserProfile, OccupationType } from '../types/panchanga';
import {
  SupportedLanguage,
  getTranslation,
  getLocalizedOccupationTitle,
  getLocalizedRashiName,
  getLocalizedNakshatraName,
  RASHI_MAP,
} from '../utils/translations';
import {
  generateDailyPanchanga,
  calculateSiderealPositions,
  calculateSiderealPositionsAtUtc,
  calculateRashiAndNakshatra,
  normalizeBirthTime,
  formatTo12Hour,
  getDaysInMonth,
} from '../utils/panchangaEngine';
import { ALL_INDIA_LOCATIONS, searchAllIndiaLocations } from '../utils/allIndiaLocationsData';
import { POPULAR_INDIA_LOCATIONS } from '../utils/indiaLocations';
import { GoogleAccountChooserModal } from './GoogleAccountChooserModal';
import { IndianLocationAutocomplete } from './IndianLocationAutocomplete';
import { TimePicker12Hour } from './TimePicker12Hour';
import { signInWithGoogle, isFirebasePopupUnavailable, auth } from '../firebase';
import { syncUserProfileToFirestore } from '../utils/firestoreSync';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'add_account';
  currentProfile: UserProfile | null;
  allProfiles: UserProfile[];
  onSelectProfile: (profile: UserProfile) => void;
  onCreateProfile: (newProfile: UserProfile) => Promise<void>;
  onDeleteProfile?: (profileId: string) => Promise<void>;
  onSignOut?: () => void;
  onContinueAsGuest?: () => void;
  onGoogleAuthSuccess?: (payload: {
    email: string;
    name: string;
    uid?: string;
    avatarUrl?: string;
  }) => Promise<void> | void;
  dismissLabel?: string;
  language: SupportedLanguage;
}

const OCCUPATION_OPTIONS: { type: OccupationType }[] = [
  { type: 'business' },
  { type: 'professional' },
  { type: 'farmer' },
  { type: 'priest' },
  { type: 'elder' },
  { type: 'student' },
  { type: 'marriage' },
];

// Comprehensive dictionary of common Indian city aliases, historical names, and pilgrim centers
const COMMON_CITY_ALIASES: Record<string, { name: string; lat: number; lng: number; state: string }> = {
  bangalore: { name: 'Bengaluru Urban', lat: 12.9716, lng: 77.5946, state: 'Karnataka' },
  bengaluru: { name: 'Bengaluru Urban', lat: 12.9716, lng: 77.5946, state: 'Karnataka' },
  bombay: { name: 'Mumbai City', lat: 18.9220, lng: 72.8347, state: 'Maharashtra' },
  mumbai: { name: 'Mumbai City', lat: 18.9220, lng: 72.8347, state: 'Maharashtra' },
  madras: { name: 'Chennai', lat: 13.0827, lng: 80.2707, state: 'Tamil Nadu' },
  chennai: { name: 'Chennai', lat: 13.0827, lng: 80.2707, state: 'Tamil Nadu' },
  calcutta: { name: 'Kolkata', lat: 22.5726, lng: 88.3639, state: 'West Bengal' },
  kolkata: { name: 'Kolkata', lat: 22.5726, lng: 88.3639, state: 'West Bengal' },
  kashi: { name: 'Varanasi (Kashi)', lat: 25.3176, lng: 82.9739, state: 'Uttar Pradesh' },
  benares: { name: 'Varanasi (Kashi)', lat: 25.3176, lng: 82.9739, state: 'Uttar Pradesh' },
  banaras: { name: 'Varanasi (Kashi)', lat: 25.3176, lng: 82.9739, state: 'Uttar Pradesh' },
  varanasi: { name: 'Varanasi (Kashi)', lat: 25.3176, lng: 82.9739, state: 'Uttar Pradesh' },
  poona: { name: 'Pune', lat: 18.5204, lng: 73.8567, state: 'Maharashtra' },
  pune: { name: 'Pune', lat: 18.5204, lng: 73.8567, state: 'Maharashtra' },
  baroda: { name: 'Vadodara', lat: 22.3072, lng: 73.1812, state: 'Gujarat' },
  vadodara: { name: 'Vadodara', lat: 22.3072, lng: 73.1812, state: 'Gujarat' },
  cochin: { name: 'Kochi (Ernakulam)', lat: 9.9816, lng: 76.2999, state: 'Kerala' },
  kochi: { name: 'Kochi (Ernakulam)', lat: 9.9816, lng: 76.2999, state: 'Kerala' },
  trivandrum: { name: 'Thiruvananthapuram', lat: 8.5241, lng: 76.9366, state: 'Kerala' },
  thiruvananthapuram: { name: 'Thiruvananthapuram', lat: 8.5241, lng: 76.9366, state: 'Kerala' },
  calicut: { name: 'Kozhikode', lat: 11.2588, lng: 75.7804, state: 'Kerala' },
  kozhikode: { name: 'Kozhikode', lat: 11.2588, lng: 75.7804, state: 'Kerala' },
  trichy: { name: 'Tiruchirappalli (Trichy)', lat: 10.7905, lng: 78.7047, state: 'Tamil Nadu' },
  tiruchirappalli: { name: 'Tiruchirappalli (Trichy)', lat: 10.7905, lng: 78.7047, state: 'Tamil Nadu' },
  tanjore: { name: 'Thanjavur', lat: 10.7870, lng: 79.1378, state: 'Tamil Nadu' },
  thanjavur: { name: 'Thanjavur', lat: 10.7870, lng: 79.1378, state: 'Tamil Nadu' },
  ooty: { name: 'Udhagamandalam (Ooty)', lat: 11.4100, lng: 76.6950, state: 'Tamil Nadu' },
  shimoga: { name: 'Shivamogga (Shimoga)', lat: 13.9299, lng: 75.5681, state: 'Karnataka' },
  shivamogga: { name: 'Shivamogga (Shimoga)', lat: 13.9299, lng: 75.5681, state: 'Karnataka' },
  mysore: { name: 'Mysuru (Mysore)', lat: 12.2958, lng: 76.6394, state: 'Karnataka' },
  mysuru: { name: 'Mysuru (Mysore)', lat: 12.2958, lng: 76.6394, state: 'Karnataka' },
  belgaum: { name: 'Belagavi (Belgaum)', lat: 15.8497, lng: 74.4977, state: 'Karnataka' },
  belagavi: { name: 'Belagavi (Belgaum)', lat: 15.8497, lng: 74.4977, state: 'Karnataka' },
  gulbarga: { name: 'Kalaburagi (Gulbarga)', lat: 17.3297, lng: 76.8343, state: 'Karnataka' },
  kalaburagi: { name: 'Kalaburagi (Gulbarga)', lat: 17.3297, lng: 76.8343, state: 'Karnataka' },
  hubli: { name: 'Dharwad / Hubballi', lat: 15.3647, lng: 75.1240, state: 'Karnataka' },
  hubballi: { name: 'Dharwad / Hubballi', lat: 15.3647, lng: 75.1240, state: 'Karnataka' },
  bellary: { name: 'Ballari (Bellary)', lat: 15.1394, lng: 76.9214, state: 'Karnataka' },
  ballari: { name: 'Ballari (Bellary)', lat: 15.1394, lng: 76.9214, state: 'Karnataka' },
  bijapur: { name: 'Vijayapura (Bijapur)', lat: 16.8302, lng: 75.7100, state: 'Karnataka' },
  vijayapura: { name: 'Vijayapura (Bijapur)', lat: 16.8302, lng: 75.7100, state: 'Karnataka' },
  tumkur: { name: 'Tumakuru (Tumkur)', lat: 13.3379, lng: 77.1173, state: 'Karnataka' },
  tumakuru: { name: 'Tumakuru (Tumkur)', lat: 13.3379, lng: 77.1173, state: 'Karnataka' },
  chikmagalur: { name: 'Chikkamagaluru', lat: 13.3161, lng: 75.7720, state: 'Karnataka' },
  chikkamagaluru: { name: 'Chikkamagaluru', lat: 13.3161, lng: 75.7720, state: 'Karnataka' },
  coorg: { name: 'Kodagu (Madikeri)', lat: 12.4244, lng: 75.7382, state: 'Karnataka' },
  madikeri: { name: 'Kodagu (Madikeri)', lat: 12.4244, lng: 75.7382, state: 'Karnataka' },
  kodagu: { name: 'Kodagu (Madikeri)', lat: 12.4244, lng: 75.7382, state: 'Karnataka' },
  vizag: { name: 'Visakhapatnam (Vizag)', lat: 17.6868, lng: 83.2185, state: 'Andhra Pradesh' },
  visakhapatnam: { name: 'Visakhapatnam (Vizag)', lat: 17.6868, lng: 83.2185, state: 'Andhra Pradesh' },
  tirupati: { name: 'Tirupati (Sri Venkateshwara Balaji)', lat: 13.6288, lng: 79.4192, state: 'Andhra Pradesh' },
  hyderabad: { name: 'Hyderabad', lat: 17.3850, lng: 78.4867, state: 'Telangana' },
  delhi: { name: 'New Delhi', lat: 28.6139, lng: 77.2090, state: 'Delhi NCR' },
  gurgaon: { name: 'Gurugram', lat: 28.4595, lng: 77.0266, state: 'Haryana' },
  gurugram: { name: 'Gurugram', lat: 28.4595, lng: 77.0266, state: 'Haryana' },
  allahabad: { name: 'Prayagraj (Allahabad)', lat: 25.4358, lng: 81.8463, state: 'Uttar Pradesh' },
  prayagraj: { name: 'Prayagraj (Allahabad)', lat: 25.4358, lng: 81.8463, state: 'Uttar Pradesh' },
  ayodhya: { name: 'Ayodhya', lat: 26.7922, lng: 82.1998, state: 'Uttar Pradesh' },
  mathura: { name: 'Mathura (Krishna Janmabhoomi)', lat: 27.4924, lng: 77.6737, state: 'Uttar Pradesh' },
  vrindavan: { name: 'Vrindavan', lat: 27.5806, lng: 77.7006, state: 'Uttar Pradesh' },
  haridwar: { name: 'Haridwar (Ganga Ghat)', lat: 29.9457, lng: 78.1642, state: 'Uttarakhand' },
  rishikesh: { name: 'Rishikesh', lat: 30.0869, lng: 78.2676, state: 'Uttarakhand' },
  puri: { name: 'Puri (Jagannath Dham)', lat: 19.8135, lng: 85.8312, state: 'Odisha' },
  ujjain: { name: 'Ujjain (Mahakaleshwar Jyotirlinga)', lat: 23.1765, lng: 75.7885, state: 'Madhya Pradesh' },
  jaipur: { name: 'Jaipur (Pink City)', lat: 26.9124, lng: 75.7873, state: 'Rajasthan' },
  ahmedabad: { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714, state: 'Gujarat' },
  patna: { name: 'Patna (Pataliputra)', lat: 25.6127, lng: 85.1432, state: 'Bihar' },
  lucknow: { name: 'Lucknow', lat: 26.8467, lng: 80.9462, state: 'Uttar Pradesh' },
  rameswaram: { name: 'Rameswaram (Jyotirlinga)', lat: 9.2876, lng: 79.3129, state: 'Tamil Nadu' },
  kanyakumari: { name: 'Kanyakumari', lat: 8.0883, lng: 77.5385, state: 'Tamil Nadu' },
  somnath: { name: 'Somnath (First Jyotirlinga)', lat: 20.8880, lng: 70.4012, state: 'Gujarat' },
  dwarka: { name: 'Dwarka (Dwarkadhish Temple)', lat: 22.2442, lng: 68.9685, state: 'Gujarat' },
  badrinath: { name: 'Badrinath (Char Dham)', lat: 30.7433, lng: 79.4938, state: 'Uttarakhand' },
  kedarnath: { name: 'Kedarnath (Jyotirlinga)', lat: 30.7352, lng: 79.0669, state: 'Uttarakhand' },
  sringeri: { name: 'Sringeri (Sharada Peetham)', lat: 13.4194, lng: 75.2575, state: 'Karnataka' },
  dharmasthala: { name: 'Dharmasthala (Manjunatha Swamy)', lat: 12.9568, lng: 75.3807, state: 'Karnataka' },
  subrahmanya: { name: 'Kukke Subrahmanya', lat: 12.6644, lng: 75.6178, state: 'Karnataka' },
  horanadu: { name: 'Horanadu (Annapoorneshwari)', lat: 13.2731, lng: 75.3403, state: 'Karnataka' },
  gokarna: { name: 'Gokarna (Mahabaleshwara)', lat: 14.5426, lng: 74.3188, state: 'Karnataka' },
  kollur: { name: 'Kollur (Mookambika Temple)', lat: 13.8654, lng: 74.8142, state: 'Karnataka' },
  udupi: { name: 'Udupi (Sri Krishna Matha)', lat: 13.3409, lng: 74.7421, state: 'Karnataka' },
};

// Helper to lookup exact geographic coordinates (lat, lng) from the all-India location database
export const lookupLocationCoordinates = (placeStr: string): {
  lat: number;
  lng: number;
  locationName: string;
  tzOffsetHours: number;
} => {
  if (!placeStr || !placeStr.trim()) {
    return {
      lat: 12.9716,
      lng: 77.5946,
      locationName: 'Bengaluru Urban, Karnataka',
      tzOffsetHours: 5.5,
    };
  }

  const raw = placeStr.trim();
  const lower = raw.toLowerCase();

  // 1. Direct coordinate numeric pattern check (e.g., "12.9716, 77.5946" or "13.08, 80.27")
  const coordMatch = raw.match(/^(-?\d+(\.\d+)?)\s*,\s*(-?\d+(\.\d+)?)$/);
  if (coordMatch) {
    const lat = parseFloat(coordMatch[1]);
    const lng = parseFloat(coordMatch[3]);
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return {
        lat,
        lng,
        locationName: raw,
        tzOffsetHours: 5.5,
      };
    }
  }

  // 2. Extract primary search token (strip parentheses and state parts for base city matching)
  const primaryToken = lower.split(',')[0].replace(/\(.*?\)/g, '').trim();

  // 3. Fast lookup in common city / pilgrim alias database
  if (COMMON_CITY_ALIASES[primaryToken]) {
    const a = COMMON_CITY_ALIASES[primaryToken];
    return {
      lat: a.lat,
      lng: a.lng,
      locationName: `${a.name}, ${a.state}`,
      tzOffsetHours: 5.5,
    };
  }

  // 4. Exact match in ALL_INDIA_LOCATIONS
  for (const loc of ALL_INDIA_LOCATIONS) {
    const locNameLower = loc.name.toLowerCase();
    const fullLocLower = `${loc.name}, ${loc.state || ''}`.toLowerCase();
    const distLocLower = `${loc.name}, ${loc.district || ''}, ${loc.state || ''}`.toLowerCase();
    if (locNameLower === lower || fullLocLower === lower || distLocLower === lower) {
      return {
        lat: loc.lat,
        lng: loc.lng,
        locationName: `${loc.name}${loc.state && !loc.name.includes(loc.state) ? `, ${loc.state}` : ''}`,
        tzOffsetHours: loc.tzOffsetHours || 5.5,
      };
    }
  }

  // 5. Match in POPULAR_INDIA_LOCATIONS
  for (const loc of POPULAR_INDIA_LOCATIONS) {
    const locNameLower = loc.name.toLowerCase();
    if (locNameLower === lower || lower.includes(locNameLower)) {
      return {
        lat: loc.lat,
        lng: loc.lng,
        locationName: loc.name,
        tzOffsetHours: loc.tzOffsetHours || 5.5,
      };
    }
  }

  // 6. Match by primary city / town token against ALL_INDIA_LOCATIONS
  if (primaryToken.length >= 2) {
    for (const loc of ALL_INDIA_LOCATIONS) {
      const cleanLocName = loc.name.toLowerCase().replace(/\(.*?\)/g, '').trim();
      const distLower = (loc.district || '').toLowerCase();
      if (
        cleanLocName === primaryToken ||
        distLower === primaryToken ||
        cleanLocName.startsWith(primaryToken) ||
        loc.name.toLowerCase().includes(primaryToken)
      ) {
        return {
          lat: loc.lat,
          lng: loc.lng,
          locationName: `${loc.name}${loc.state && !loc.name.includes(loc.state) ? `, ${loc.state}` : ''}`,
          tzOffsetHours: loc.tzOffsetHours || 5.5,
        };
      }
    }
  }

  // 7. Fallback search with searchAllIndiaLocations (searches all districts, towns, villages)
  const candidates = searchAllIndiaLocations(primaryToken || lower, 5);
  if (candidates.length > 0) {
    const best = candidates[0];
    return {
      lat: best.lat,
      lng: best.lng,
      locationName: `${best.name}${best.state && !best.name.includes(best.state) ? `, ${best.state}` : ''}`,
      tzOffsetHours: best.tzOffsetHours || 5.5,
    };
  }

  // 8. Default fallback to Bengaluru Urban coordinates if completely unrecognized
  return {
    lat: 12.9716,
    lng: 77.5946,
    locationName: raw || 'Bengaluru Urban, Karnataka',
    tzOffsetHours: 5.5,
  };
};

// Helper to compute precise Vedic Moon Rashi & Janma Nakshatra from exact birth date, time and location coordinates.
// If birthTime is left blank or unknown, gracefully defaults to sunrise ('06:00') or noon ('12:00') without throwing errors.
export const computeVedicBirthDetails = (
  dateStr?: string | null,
  timeStr?: string | null,
  placeStr: string = 'Bengaluru, Karnataka',
  fallbackMode: 'sunrise' | 'noon' = 'sunrise'
) => {
  const coords = lookupLocationCoordinates(placeStr);
  const normalizedTime = normalizeBirthTime(timeStr, fallbackMode);

  try {
    const birthDate =
      dateStr && /^\d{4}-\d{1,2}-\d{1,2}$/.test(dateStr.trim()) ? dateStr.trim() : '1995-05-15';
    const birthTime = normalizedTime.timeStr;
    const tzOffsetHours = coords.tzOffsetHours;

    // Ensure proper strict UTC normalization from local birth date, time and timezone offset
    const [year, month, day] = birthDate.split('-').map(Number);
    const [hours, minutes] = birthTime.split(':').map(Number);

    const tzOffset = Number.isFinite(Number(tzOffsetHours)) ? Number(tzOffsetHours) : 5.5;
    const totalOffsetMinutes = Math.round(tzOffset * 60);
    const utcMs = Date.UTC(year, month - 1, day, hours, minutes, 0) - totalOffsetMinutes * 60 * 1000;
    const birthDateTimeUTC = new Date(utcMs);

    // Compute true Nirayana sidereal position with Lahiri Ayanamsha via astronomy-engine at exact UTC timestamp
    const sidereal = calculateSiderealPositionsAtUtc(birthDateTimeUTC.getTime());

    // Calculate exact Rashi and Nakshatra strictly using true sidereal zodiac math
    // (each Rashi = 30°, each Nakshatra = 13°20', resolving boundary signs like Dhanishta and Punarvasu)
    const zodiac = calculateRashiAndNakshatra(sidereal.moonSiderealLong);

    return {
      rashi: zodiac.rashi,
      rashiDegree: zodiac.rashiDegree,
      nakshatra: zodiac.nakshatra,
      pada: zodiac.pada,
      remainingPercent: zodiac.remainingPercent,
      longitude: zodiac.longitude,
      ayanamshaDeg: sidereal.ayanamsha,
      latitude: coords.lat,
      longitudeCoords: coords.lng,
      location: coords.locationName,
      resolvedBirthTime: normalizedTime.timeStr,
      isTimeFallback: normalizedTime.isFallback,
      fallbackMode: normalizedTime.fallbackMode,
    };
  } catch (err) {
    console.error('Error computing Vedic birth details:', err);
    return {
      rashi: 'Vrishabha (Taurus)',
      rashiDegree: 10.0,
      nakshatra: 'Rohini',
      pada: 1,
      remainingPercent: 100,
      longitude: 40.0,
      ayanamshaDeg: 24.22,
      latitude: coords.lat,
      longitudeCoords: coords.lng,
      location: coords.locationName,
      resolvedBirthTime: normalizedTime.timeStr,
      isTimeFallback: normalizedTime.isFallback,
      fallbackMode: normalizedTime.fallbackMode,
    };
  }
};

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'signin',
  currentProfile,
  allProfiles,
  onSelectProfile,
  onCreateProfile,
  onDeleteProfile,
  onSignOut,
  onContinueAsGuest,
  onGoogleAuthSuccess,
  dismissLabel,
  language,
}) => {
  const [activeTab, setActiveTab] = useState<'signin' | 'add_account'>(initialMode);

  // Form states: Devotee Name, Date of Birth, Time of Birth, Place of Birth, Occupation
  const [devoteeName, setDevoteeName] = useState(
    currentProfile?.name &&
      currentProfile.name !== 'Devotee' &&
      currentProfile.name !== 'Guest Devotee' &&
      !currentProfile.name.includes('(')
      ? currentProfile.name
      : 'Sonika Acharya'
  );
  const [birthDate, setBirthDate] = useState(currentProfile?.birthDate || '1995-05-15');
  const [birthTime, setBirthTime] = useState(currentProfile?.birthTime ?? '06:30');
  const [birthTimeFallbackMode, setBirthTimeFallbackMode] = useState<'sunrise' | 'noon'>('sunrise');
  const [birthPlace, setBirthPlace] = useState(
    currentProfile?.birthPlace || currentProfile?.location || 'Bengaluru, Karnataka'
  );
  const [occupation, setOccupation] = useState<OccupationType>(
    currentProfile?.occupation || 'business'
  );

  // Gmail states - Strictly tied to this particular user only
  const [isGmailInputOpen, setIsGmailInputOpen] = useState(false);
  const [isGoogleChooserOpen, setIsGoogleChooserOpen] = useState(false);
  const [gmailInput, setGmailInput] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Memoized live computed details for preview (Called unconditionally before early return)
  const liveVedicPreview = useMemo(() => {
    return computeVedicBirthDetails(birthDate, birthTime, birthPlace, birthTimeFallbackMode);
  }, [birthDate, birthTime, birthPlace, birthTimeFallbackMode]);

  if (!isOpen) return null;

  const t = (k: string) => getTranslation(language, k);

  const placePlaceholder =
    language === 'kn'
      ? 'ಉದಾ: ಬೆಂಗಳೂರು, ಕರ್ನಾಟಕ ಅಥವಾ ವಾರಣಾಸಿ'
      : language === 'hi'
      ? 'उदा: वाराणसी, उप्र अथवा बेंगलुरु'
      : language === 'ta'
      ? 'எ.கா: மதுரை, தமிழ்நாடு அல்லது காசி'
      : language === 'te'
      ? 'ఉదా: తిరుపతి, ఆంధ్రప్రదేశ్ లేదా బెంగళూరు'
      : language === 'ml'
      ? 'ഉദാ: ഗുരുവായൂർ, കേരളം അല്ലെങ്കിൽ ബാംഗ്ലൂർ'
      : language === 'sa'
      ? 'उदा: काशी, उत्तरप्रदेशः अथवा बेङ्गलूरु'
      : 'e.g. Bengaluru, Karnataka or Varanasi, UP';

  // Sign In / Register strictly through user's own Gmail
  const handleSignInWithGmail = async (emailToUse: string, nameToUse?: string) => {
    const email = emailToUse.trim();
    if (!email || !email.includes('@')) {
      setIsGoogleChooserOpen(true);
      return;
    }

    setIsSubmitting(true);

    // Check if an existing profile on this device matches this specific email
    const matched = allProfiles.find(
      (p) =>
        (p.gmail && p.gmail.toLowerCase() === email.toLowerCase()) ||
        (p.email && p.email.toLowerCase() === email.toLowerCase())
    );

    const chosenDevoteeName =
      devoteeName.trim() ||
      nameToUse ||
      (matched?.name && !matched.name.includes('(') ? matched.name : '') ||
      'Sonika Acharya';

    if (matched) {
      // Connect to this matched profile only
      const updated: UserProfile = {
        ...matched,
        name: chosenDevoteeName,
        isLoggedIn: true,
        googleConnected: true,
        gmail: email,
        email,
      };
      await onCreateProfile(updated);
      setFeedbackMsg(`${t('welcomeBack')} ${updated.name} (${email})`);
    } else {
      // Create a brand new user authenticated with their own Gmail and precise Vedic birth details
      const { rashi, nakshatra, latitude, longitudeCoords, location, resolvedBirthTime } =
        computeVedicBirthDetails(
          birthDate || '1995-05-15',
          birthTime,
          birthPlace || 'Bengaluru, Karnataka',
          birthTimeFallbackMode
        );

      const newProfile: UserProfile = {
        id: `profile_gmail_${Date.now()}`,
        name: chosenDevoteeName,
        email,
        gmail: email, // Connected to this user only
        googleConnected: true,
        birthDate: birthDate || '1995-05-15',
        birthTime: resolvedBirthTime,
        birthPlace: birthPlace.trim() || 'Bengaluru, Karnataka',
        occupation,
        role:
          occupation === 'marriage'
            ? 'marriage'
            : occupation === 'business'
            ? 'business'
            : 'general',
        sampradaya: 'smartha',
        location: location || birthPlace.trim() || 'Bengaluru, Karnataka',
        latitude,
        longitude: longitudeCoords,
        rashi,
        nakshatra,
        language,
        isElderMode: occupation === 'elder',
        isLoggedIn: true,
        isOnboarded: true,
        createdAt: new Date().toISOString(),
      };

      await onCreateProfile(newProfile);
      try {
        const uid = auth.currentUser?.uid || newProfile.id;
        await syncUserProfileToFirestore(newProfile, uid);
      } catch (e) {
        console.warn('Firestore sync warning:', e);
      }
      setFeedbackMsg(`${t('welcomeBack')} ${newProfile.name} (${email})`);
    }

    setTimeout(() => {
      setIsSubmitting(false);
      setIsGmailInputOpen(false);
      setFeedbackMsg(null);
      onClose();
    }, 600);
  };

  // Google Sign-In with Firebase Auth Popup (falls back to chooser only if popup auth is unavailable)
  const handleFirebaseGoogleSignIn = async () => {
    setIsSubmitting(true);
    try {
      const user = await signInWithGoogle();
      const email = user.email || '';
      const name = user.displayName || devoteeName.trim() || 'Devotee';
      if (onGoogleAuthSuccess) {
        await onGoogleAuthSuccess({
          email,
          name,
          uid: user.uid,
          avatarUrl: user.photoURL || undefined,
        });
        setIsSubmitting(false);
        onClose();
        return;
      }
      await handleSignInWithGmail(email || 'sonikaacharya2706@gmail.com', name);
    } catch (err) {
      setIsSubmitting(false);
      if (isFirebasePopupUnavailable(err)) {
        console.warn('Firebase popup auth unavailable in this environment, falling back to account chooser:', err);
        setIsGoogleChooserOpen(true);
      } else {
        console.warn('Google Sign-In popup dismissed or cancelled:', err);
      }
    }
  };

  // Connect or Disconnect Gmail for the currently active profile only
  const handleToggleCurrentProfileGmail = async () => {
    if (!currentProfile) return;
    setIsSubmitting(true);

    if (currentProfile.gmail) {
      // Disconnect Gmail from this particular user
      const updated: UserProfile = {
        ...currentProfile,
        gmail: undefined,
        googleConnected: false,
      };
      await onCreateProfile(updated);
      setFeedbackMsg(t('disconnectGmail') + ' ✓');
    } else {
      // Connect Gmail to this particular user
      if (!gmailInput || !gmailInput.includes('@')) {
        setIsGmailInputOpen(true);
        setIsSubmitting(false);
        return;
      }
      const updated: UserProfile = {
        ...currentProfile,
        gmail: gmailInput.trim(),
        googleConnected: true,
      };
      await onCreateProfile(updated);
      setFeedbackMsg(t('connectGmail') + ` (${gmailInput.trim()}) ✓`);
      setGmailInput('');
      setIsGmailInputOpen(false);
    }

    setTimeout(() => {
      setIsSubmitting(false);
      setFeedbackMsg(null);
    }, 600);
  };

  // 1-Tap select an existing saved account
  const handleQuickSelectAccount = (profile: UserProfile) => {
    onSelectProfile(profile);
    setFeedbackMsg(`${t('welcomeBack')} ${profile.name || 'Devotee'}`);
    setTimeout(() => {
      setFeedbackMsg(null);
      onClose();
    }, 500);
  };

  // Remove Account
  const handleRemoveAccount = async (profileId: string) => {
    if (!onDeleteProfile) return;
    setIsSubmitting(true);
    try {
      await onDeleteProfile(profileId);
      setConfirmDeleteId(null);
      setFeedbackMsg(t('accountRemoved'));
      setTimeout(() => {
        setIsSubmitting(false);
        setFeedbackMsg(null);
        // If current profile was removed and no profiles remain, close
        if (currentProfile?.id === profileId && allProfiles.length <= 1) {
          onClose();
        }
      }, 600);
    } catch (err) {
      console.error('Failed to remove account:', err);
      setIsSubmitting(false);
    }
  };

  // Sign In with Birth Date, Time of Birth, Place of Birth & Occupation
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!birthDate || !birthPlace.trim()) return;

    setIsSubmitting(true);

    // Search for a matching profile by birth date & place of birth
    const normPlace = birthPlace.trim().toLowerCase();
    const matched = allProfiles.find((p) => {
      const matchDate = p.birthDate === birthDate;
      const matchPlace =
        p.birthPlace &&
        (p.birthPlace.toLowerCase().includes(normPlace) ||
          normPlace.includes(p.birthPlace.toLowerCase()));
      return matchDate && (matchPlace || !p.birthPlace);
    });

    const chosenDevoteeName =
      devoteeName.trim() ||
      (matched?.name && !matched.name.includes('(') ? matched.name : '') ||
      'Sonika Acharya';

    // Compute precise Vedic birth coordinates, Moon Rashi, and Nakshatra (gracefully defaults blank birthTime to 06:00 or 12:00)
    const { rashi, nakshatra, latitude, longitudeCoords, location, resolvedBirthTime } =
      computeVedicBirthDetails(
        birthDate,
        birthTime,
        birthPlace,
        birthTimeFallbackMode
      );

    if (matched) {
      // Update with selected devotee name, occupation, precise birth coordinates, and select
      const updated: UserProfile = {
        ...matched,
        name: chosenDevoteeName,
        birthDate,
        birthTime: birthTime.trim() ? resolvedBirthTime : matched.birthTime || resolvedBirthTime,
        birthPlace: birthPlace.trim(),
        location: location || matched.location || birthPlace.trim(),
        latitude: latitude || matched.latitude || 12.9716,
        longitude: longitudeCoords || matched.longitude || 77.5946,
        rashi: rashi || matched.rashi,
        nakshatra: nakshatra || matched.nakshatra,
        occupation,
        role:
          occupation === 'marriage'
            ? 'marriage'
            : occupation === 'business'
            ? 'business'
            : 'general',
        isLoggedIn: true,
      };
      await onCreateProfile(updated);
      setFeedbackMsg(`${t('welcomeBack')} ${updated.name}`);
      setTimeout(() => {
        setIsSubmitting(false);
        setFeedbackMsg(null);
        onClose();
      }, 500);
    } else {
      // If not yet registered, register and sign in seamlessly with the devotee name and precise birth details
      const newProfile: UserProfile = {
        id: `profile_${Date.now()}`,
        name: chosenDevoteeName,
        birthDate,
        birthTime: resolvedBirthTime,
        birthPlace: birthPlace.trim(),
        occupation,
        role:
          occupation === 'marriage'
            ? 'marriage'
            : occupation === 'business'
            ? 'business'
            : 'general',
        sampradaya: 'smartha',
        location: location || birthPlace.trim(),
        latitude,
        longitude: longitudeCoords,
        rashi,
        nakshatra,
        language,
        isElderMode: occupation === 'elder',
        isLoggedIn: true,
        isOnboarded: true,
        createdAt: new Date().toISOString(),
      };

      await onCreateProfile(newProfile);
      setFeedbackMsg(`${t('welcomeBack')} ${newProfile.name}`);
      setTimeout(() => {
        setIsSubmitting(false);
        setFeedbackMsg(null);
        onClose();
      }, 600);
    }
  };

  // Register / Add Account with Devotee Name, Birth Date, Time of Birth, Place of Birth & Occupation
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!birthDate || !birthPlace.trim()) return;

    setIsSubmitting(true);
    const { rashi, nakshatra, latitude, longitudeCoords, location, resolvedBirthTime } =
      computeVedicBirthDetails(
        birthDate,
        birthTime,
        birthPlace,
        birthTimeFallbackMode
      );
    const chosenDevoteeName = devoteeName.trim() || 'Sonika Acharya';

    const newProfile: UserProfile = {
      id: `profile_${Date.now()}`,
      name: chosenDevoteeName,
      birthDate,
      birthTime: resolvedBirthTime,
      birthPlace: birthPlace.trim(),
      occupation,
      role:
        occupation === 'marriage'
          ? 'marriage'
          : occupation === 'business'
          ? 'business'
          : 'general',
      sampradaya: 'smartha',
      location: location || birthPlace.trim(),
      latitude,
      longitude: longitudeCoords,
      rashi,
      nakshatra,
      language,
      isElderMode: occupation === 'elder',
      isLoggedIn: true,
      isOnboarded: true,
      createdAt: new Date().toISOString(),
    };

    try {
      await onCreateProfile(newProfile);
      setFeedbackMsg(`${t('welcomeBack')} ${newProfile.name} ✓`);
      setTimeout(() => {
        setIsSubmitting(false);
        setFeedbackMsg(null);
        onClose();
      }, 600);
    } catch (err) {
      console.error('Failed to create account:', err);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full my-6 overflow-hidden border-2 border-amber-400 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-amber-800 via-amber-700 to-orange-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/30 rounded-2xl border border-amber-300/30">
              {activeTab === 'signin' ? (
                <LogIn className="w-6 h-6 text-amber-200" />
              ) : (
                <UserPlus className="w-6 h-6 text-amber-200" />
              )}
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold font-serif">
                {activeTab === 'signin'
                  ? `${t('signIn')} / ${t('login')}`
                  : t('createAccount')}
              </h2>
              <p className="text-xs text-amber-100">
                {t('birthDetailsLoginNote')}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-amber-100 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-amber-200 bg-amber-50/70 p-1.5 gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('signin')}
            className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'signin'
                ? 'bg-white text-amber-950 shadow-sm border border-amber-300'
                : 'text-stone-600 hover:bg-amber-100/60'
            }`}
          >
            <LogIn className="w-4 h-4 text-amber-700" />
            <span>
              {t('signIn')} / {t('login')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('add_account')}
            className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'add_account'
                ? 'bg-white text-amber-950 shadow-sm border border-amber-300'
                : 'text-stone-600 hover:bg-amber-100/60'
            }`}
          >
            <UserPlus className="w-4 h-4 text-amber-700" />
            <span>
              + {t('addAccount')} / {t('createAccount')}
            </span>
          </button>
        </div>

        {/* Feedback Banner */}
        {feedbackMsg && (
          <div className="mx-6 mt-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{feedbackMsg}</span>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Active Account Status & Account Actions */}
          {currentProfile && currentProfile.isLoggedIn !== false && (
            <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-300 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-white font-bold flex items-center justify-center text-xs shrink-0 shadow-2xs">
                    {currentProfile.name ? currentProfile.name[0].toUpperCase() : 'D'}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-xs truncate">
                        {currentProfile.name || 'Devotee'}
                      </span>
                      <span className="px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-extrabold uppercase">
                        {t('active')}
                      </span>
                      {currentProfile.gmail && (
                        <span className="px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800 text-[9px] font-bold">
                          Gmail
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-stone-500 truncate">
                      {currentProfile.gmail ? `${currentProfile.gmail} · ` : ''}
                      {`${getLocalizedOccupationTitle(
                        currentProfile.occupation,
                        language
                      )} · ${currentProfile.birthPlace || currentProfile.location}`}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {onSignOut && (
                    <button
                      type="button"
                      onClick={() => {
                        onSignOut();
                        onClose();
                      }}
                      className="px-2 py-1 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-stone-700 text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                      title={t('signOut')}
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{t('signOut')}</span>
                    </button>
                  )}

                  {onDeleteProfile && (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(currentProfile.id)}
                      className="px-2 py-1 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                      title={t('removeAccount')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t('removeAccount')}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Account Deletion Confirmation Warning for Active Profile */}
              {confirmDeleteId === currentProfile.id && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs space-y-2 animate-in fade-in">
                  <div className="font-bold flex items-center gap-1.5">
                    <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                    <span>{t('confirmRemoveAccount')}</span>
                  </div>
                  <div className="flex items-center gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2.5 py-1 rounded-lg border border-stone-300 bg-white text-stone-700 font-semibold"
                    >
                      {t('cancel')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveAccount(currentProfile.id)}
                      className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold hover:bg-rose-700"
                    >
                      {t('removeAccount')}
                    </button>
                  </div>
                </div>
              )}

              {/* Dedicated Gmail Connection for this active user only */}
              <div className="pt-1.5 border-t border-amber-200/60 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5 text-stone-600">
                  <Mail className="w-3.5 h-3.5 text-amber-700" />
                  <span>
                    {currentProfile.gmail
                      ? `${currentProfile.gmail}`
                      : t('gmailConnectedToThisUserOnly')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleToggleCurrentProfileGmail}
                  className="font-bold text-amber-800 hover:text-amber-950 underline cursor-pointer"
                >
                  {currentProfile.gmail ? t('disconnectGmail') : t('connectGmail')}
                </button>
              </div>
            </div>
          )}

          {/* User's Dedicated Gmail Sign In / Connect Section */}
          <div className="space-y-2.5 bg-gradient-to-br from-slate-50 via-amber-50/40 to-orange-50/40 p-4 rounded-2xl border border-slate-200">
            <div className="text-xs font-bold text-slate-700 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-amber-700" />
                <span>{t('googleAccount')}</span>
              </span>
              <span className="text-[10px] text-stone-500 font-medium">
                {t('fastSignIn')}
              </span>
            </div>

            {/* Google / Gmail Sign In Trigger - Primary One-Click Action */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleFirebaseGoogleSignIn}
                disabled={isSubmitting}
                className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-slate-50 border-2 border-amber-400 hover:border-amber-500 text-slate-900 font-bold text-sm shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-3 cursor-pointer group disabled:opacity-60"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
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
                <span>{isSubmitting ? 'Signing in...' : 'Sign in with Google'}</span>
              </button>

              {onContinueAsGuest && (
                <button
                  type="button"
                  onClick={() => {
                    onContinueAsGuest();
                    onClose();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-stone-700 text-xs font-semibold transition-colors cursor-pointer"
                >
                  {dismissLabel || 'Continue without Personalization (Daily Panchanga Only)'}
                </button>
              )}
            </div>
          </div>

          {/* Visual Divider */}
          <div className="relative flex items-center justify-center my-1">
            <div className="border-t border-stone-200 w-full" />
            <span className="bg-white px-3 text-[10px] font-bold uppercase tracking-wider text-stone-400 shrink-0">
              {t('orSignInWithBirthDetails')}
            </span>
            <div className="border-t border-stone-200 w-full" />
          </div>

          {/* Form: Devotee Name, Date of Birth, Time of Birth, Place of Birth, Occupation Dropdown */}
          <form
            onSubmit={activeTab === 'signin' ? handleSignIn : handleRegister}
            className="space-y-4"
          >
            <div className="text-xs font-bold text-amber-950 uppercase tracking-wider flex items-center gap-1.5 border-b border-amber-100 pb-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>
                {activeTab === 'signin'
                  ? `${t('login')} (${t('birthDetailsLoginNote')})`
                  : t('enterDevoteeDetails')}
              </span>
            </div>

            {/* Devotee Name */}
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-amber-700" />
                <span>{t('devoteeName')} *</span>
              </label>
              <input
                type="text"
                required
                value={devoteeName}
                onChange={(e) => setDevoteeName(e.target.value)}
                placeholder={t('devoteeNamePlaceholder')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-amber-300 text-xs sm:text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-amber-500 bg-white shadow-2xs placeholder:text-stone-400"
              />
            </div>

            {/* 1. Date of Birth */}
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-700" />
                <span>{t('dateOfBirth')} *</span>
              </label>
              <input
                type="date"
                required
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-amber-300 text-xs sm:text-sm font-medium text-slate-900 focus:ring-2 focus:ring-amber-500 bg-white shadow-2xs"
              />
            </div>

            {/* 2. Time of Birth (12-Hour System with AM/PM — gracefully defaults to Sunrise 06:00 AM or Noon 12:00 PM if unknown) */}
            <div>
              <TimePicker12Hour
                value={birthTime}
                onChange={(newTime24) => setBirthTime(newTime24)}
                language={language}
                fallbackMode={birthTimeFallbackMode}
                onFallbackModeChange={(mode) => setBirthTimeFallbackMode(mode)}
              />
              {liveVedicPreview.isTimeFallback && (
                <p className="mt-1 text-[10px] text-amber-800 font-medium">
                  {language === 'kn'
                    ? `ಜನ್ಮ ಸಮಯ ಖಾಲಿಯಾಗಿದೆ — ಸೂರ್ಯೋದಯ/ಮಧ್ಯಾಹ್ನ (${formatTo12Hour(liveVedicPreview.resolvedBirthTime)}) ಸಮಯವನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಬಳಸಲಾಗುತ್ತಿದೆ.`
                    : `Birth time left blank — defaulting to ${
                        liveVedicPreview.fallbackMode === 'noon' ? 'Noon (12:00 PM)' : 'Sunrise (06:00 AM)'
                      } for ephemeris calculation.`}
                </p>
              )}
            </div>

            {/* 3. Place of Birth - Live Dropdown from all of India from 1st letter typed */}
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-700" />
                <span>{t('placeOfBirth')} *</span>
              </label>
              <IndianLocationAutocomplete
                value={birthPlace}
                onChange={(val) => setBirthPlace(val)}
                placeholder={placePlaceholder}
                language={language}
              />
            </div>

            {/* 4. Occupation Dropdown */}
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-amber-700" />
                <span>{t('selectOccupation')} *</span>
              </label>
              <select
                required
                value={occupation}
                onChange={(e) => setOccupation(e.target.value as OccupationType)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-amber-300 text-xs sm:text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-amber-500 bg-white shadow-2xs"
              >
                {OCCUPATION_OPTIONS.map((opt) => (
                  <option key={opt.type} value={opt.type}>
                    {getLocalizedOccupationTitle(opt.type, language)}
                  </option>
                ))}
              </select>
            </div>

            {/* Live Vedic Birth Astrology Preview Card */}
            <div className="p-3 bg-gradient-to-r from-amber-50 via-orange-50/70 to-amber-50/50 rounded-2xl border border-amber-200/90 shadow-2xs space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-amber-950">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>
                    {language === 'kn'
                      ? 'ನಿಖರ ಜನ್ಮ ಕುಂಡಲಿ ಅಂಗಗಳು'
                      : language === 'hi'
                      ? 'सटीक जन्म कुंडली विवरण'
                      : 'Precise Vedic Birth Details'}
                  </span>
                </span>
                <span className="font-mono text-[10px] text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-full border border-amber-300/60">
                  {liveVedicPreview.latitude.toFixed(2)}°N, {liveVedicPreview.longitudeCoords.toFixed(2)}°E · {formatTo12Hour(liveVedicPreview.resolvedBirthTime)}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="bg-white px-2.5 py-1 rounded-xl border border-amber-200 text-slate-800 font-semibold shadow-2xs flex items-center gap-1">
                  <span>🌙</span>
                  <span className="text-[10px] text-stone-500 uppercase">{t('moonSign')}:</span>
                  <span className="font-bold text-amber-900">
                    {getLocalizedRashiName(liveVedicPreview.rashi, language)}
                  </span>
                  <span className="text-[10px] font-mono text-amber-700/80">
                    ({liveVedicPreview.rashiDegree.toFixed(1)}°)
                  </span>
                </div>
                <div className="bg-white px-2.5 py-1 rounded-xl border border-amber-200 text-slate-800 font-semibold shadow-2xs flex items-center gap-1">
                  <span>✨</span>
                  <span className="text-[10px] text-stone-500 uppercase">{t('nakshatra')}:</span>
                  <span className="font-bold text-amber-900">
                    {getLocalizedNakshatraName(liveVedicPreview.nakshatra, language)}
                    {liveVedicPreview.pada ? ` (${language === 'kn' ? 'ಪಾದ' : language === 'hi' ? 'पाद' : 'Pada'} ${liveVedicPreview.pada})` : ''}
                  </span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {activeTab === 'signin' ? (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>
                      {isSubmitting
                        ? '...'
                        : `${t('signIn')} / ${t('login')}`}
                    </span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>
                      {isSubmitting ? '...' : `+ ${t('createAccount')}`}
                    </span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick 1-Tap Switch or Remove Saved Accounts on this Device */}
          {allProfiles.length > 0 && (
            <div className="pt-3 border-t border-amber-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-amber-700" />
                  <span>
                    {t('accountsOnDevice')} ({allProfiles.length})
                  </span>
                </span>
              </div>

              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {allProfiles.map((p) => {
                  const isActive =
                    currentProfile?.id === p.id &&
                    currentProfile.isLoggedIn !== false;

                  return (
                    <div
                      key={p.id}
                      className={`w-full p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2.5 ${
                        isActive
                          ? 'bg-amber-100/70 border-amber-400 text-amber-950 font-bold'
                          : 'bg-stone-50 hover:bg-amber-50/70 border-stone-200 text-slate-700'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleQuickSelectAccount(p)}
                        className="min-w-0 flex-1 text-left flex items-center gap-2.5 cursor-pointer"
                      >
                        <div className="w-7 h-7 rounded-full bg-amber-200 text-amber-900 font-bold text-xs flex items-center justify-center shrink-0">
                          {p.name ? p.name[0].toUpperCase() : 'D'}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate flex items-center gap-1.5">
                            <span className="truncate">{p.name || 'Devotee'}</span>
                            {p.gmail && (
                              <span className="text-[9px] bg-blue-100 text-blue-800 px-1 rounded font-normal shrink-0">
                                Gmail
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-stone-500 truncate">
                            {p.birthDate ? `${p.birthDate} · ` : ''}
                            {getLocalizedOccupationTitle(p.occupation, language)}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isActive ? (
                          <Check className="w-4 h-4 text-amber-700 shrink-0" />
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleQuickSelectAccount(p)}
                            className="p-1 text-stone-400 hover:text-stone-700"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}

                        {onDeleteProfile && (
                          <button
                            type="button"
                            onClick={() => handleRemoveAccount(p.id)}
                            className="p-1 rounded-md text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title={t('removeAccount')}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Authentic Google Account Chooser for this Device (fallback when Firebase popup is unavailable) */}
      <GoogleAccountChooserModal
        isOpen={isGoogleChooserOpen}
        onClose={() => setIsGoogleChooserOpen(false)}
        onSelectAccount={async (email, name) => {
          if (onGoogleAuthSuccess) {
            await onGoogleAuthSuccess({ email, name });
            onClose();
            return;
          }
          await handleSignInWithGmail(email, name);
        }}
        onContinueAsGuest={onContinueAsGuest}
        existingProfiles={allProfiles}
        language={language}
      />
    </div>
  );
};
