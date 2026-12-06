import { SupportedLanguage } from '../utils/translations';

export type UserRole =
  | 'student'
  | 'business'
  | 'teacher'
  | 'doctor'
  | 'homemaker'
  | 'professional'
  | 'farmer'
  | 'other'
  | 'general'
  | 'priest'
  | 'elder'
  | 'marriage';

export type OccupationType =
  | 'student' // Student / Academic
  | 'business' // Business & Commerce
  | 'teacher' // Teacher / Educator
  | 'doctor' // Doctor / Healthcare
  | 'homemaker' // Homemaker / Housewife
  | 'professional' // IT / Corporate Professional
  | 'farmer' // Agriculture / Farming
  | 'other' // Other
  | 'priest' // Legacy Priests & Vedic Scholars
  | 'elder' // Legacy Elder Devotees
  | 'marriage'; // Legacy Matrimony Planning

export type Sampradaya = 'smartha' | 'vaishnava' | 'shaiva' | 'madhva' | 'general';

export type MoodType =
  | 'sattvic' // Peaceful, serene, meditative
  | 'rajasic' // Ambitious, energetic, driven
  | 'tamasic' // Fatigued, resting, sluggish
  | 'anxious' // Seeking reassurance, stressed
  | 'grateful' // Thankful, fulfilled
  | 'joyful' // Celebratory, high spirits
  | 'seeking_clarity'; // Contemplative, indecisive

export type AuspiciousEventType =
  | 'marriage' // Vivaha
  | 'houseWarming' // Griha Pravesha
  | 'vehiclePurchase' // Vahana Kharidi
  | 'namingCeremony' // Namakarana
  | 'propertyPurchase' // Bhoomi Puja / Property Registration
  | 'businessStart' // Shop Opening / Trade Launch
  | 'upanayana' // Sacred Thread
  | 'goldPurchase' // Gold / Jewellery
  | 'borewell' // Borewell / Water Well
  | 'annaprashana'; // First Feeding

export interface EventShubhaMuhurta {
  eventType: AuspiciousEventType;
  dateStr: string;
  dayName: string;
  tithi: string;
  nakshatra: string;
  lagna: string;
  shubhaWindow: string;
  secondaryWindow?: string;
  suitability: 'Uttama (Highly Auspicious)' | 'Madhyama (Favorable)';
  avoidWindow: string;
  specialNotes: string;
  presidingDeity: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  pinOrPassword?: string;
  isLoggedIn?: boolean;
  /** True when the user chose to continue without personalization (guest mode). */
  isGuestMode?: boolean;
  gmail?: string;
  googleConnected?: boolean;
  avatarUrl?: string;
  role: UserRole;
  occupation?: OccupationType | '';
  sampradaya: Sampradaya;
  country?: string;
  state?: string;
  district?: string;
  location: string;
  latitude: number;
  longitude: number;
  tzOffsetHours?: number;
  birthDate?: string;
  birthTime?: string;
  birthPlace?: string;
  birthLat?: number;
  birthLng?: number;
  birthTzOffset?: number;
  rashi?: string;
  nakshatra?: string;
  pada?: number;
  rulingPlanet?: string;
  gotra?: string;
  bariOrBali?: string;
  familyDeity?: string; // Kuladevata
  language: SupportedLanguage;
  isElderMode?: boolean;
  isOnboarded: boolean;
  hasCompletedOnboarding?: boolean;
  createdAt: string;
}

export interface TithiInfo {
  number: number;
  name: string;
  kannadaName: string;
  paksha: 'Shukla' | 'Krishna';
  endTime: string;
  ghatiVighati?: string;
  nextTithiName?: string;
  deity: string;
  description: string;
  specialSignificance?: string;
}

export interface NakshatraInfo {
  number: number;
  name: string;
  kannadaName: string;
  pada: number;
  endTime: string;
  ghatiVighati?: string;
  nextNakshatraName?: string;
  remainderMinutes?: number;
  elapsedPercent?: number;
  remainingPercent?: number;
  deity: string;
  rulingPlanet: string;
  symbol: string;
  element: string;
  nature: 'Chara' | 'Sthira' | 'Ugra' | 'Mridu' | 'Kshipra' | 'Misra';
  isVivahaAuspicious: boolean;
  businessAuspiciousness: string;
}

export interface YogaInfo {
  number: number;
  name: string;
  kannadaName: string;
  endTime: string;
  ghatiVighati?: string;
  nature: 'Shubha' | 'Ashubha';
  meaning: string;
}

export interface MoonRashiTransition {
  currentRashi: string;
  nextRashi: string;
  transitionTime: string;
  ghatiVighati: string;
  crossesToday: boolean;
}

export interface KaranaInfo {
  number: number;
  name: string;
  kannadaName: string;
  type: 'Chara' | 'Sthira';
  nature: 'Shubha' | 'Ashubha' | 'Vishti';
  meaning: string;
}

export interface ChoghadiyaSlot {
  name: 'Amrit' | 'Shubh' | 'Labh' | 'Char' | 'Rog' | 'Kaal' | 'Udveg';
  nature: 'Amrit (Best)' | 'Shubh (Good)' | 'Labh (Gain)' | 'Char (Neutral)' | 'Rog (Evil)' | 'Kaal (Loss)' | 'Udveg (Anxiety)';
  isAuspicious: boolean;
  startTime: string;
  endTime: string;
}

export interface ShubhaTimings {
  abhijit: string;
  brahmaMuhurta: string;
  amritKaal: string;
  vijayaMuhurta: string;
  godhuliMuhurta: string;
}

export interface AshubhaTimings {
  rahuKalam: string;
  yamaganda: string;
  gulikaKalam: string;
  durMuhurta: string;
  varjyam?: string;
}

export interface SpecialEvent {
  id: string;
  title: string;
  kannadaTitle: string;
  category: 'festival' | 'vrat' | 'jayanti' | 'muhurta';
  description: string;
  ritualDos: string[];
  ritualDonts: string[];
  recommendedPuja: string;
  fastingRules?: string;
  roleSuitability: UserRole[];
}

export interface GowriSlot {
  label: string;
  time: string;
}

export interface HoraSlot {
  hourIndex: number;
  period: string;
  planet: string;
  time: string;
}

export interface UdupiPanchangaExtras {
  durMuhurtas: string[];
  gowriDay: GowriSlot[];
  gowriNight: GowriSlot[];
  horaSchedule: HoraSlot[];
  agniVasa: string;
  chandraVasa: string;
  dishaShoola: string;
  rahukalaVasa: string;
  chandrashtamaRashi: string;
  chandrashtamaPadas: string[];
  hasSarvarthaSiddhi: boolean;
  dravidaSolarDay: number;
}

export interface PanchangaDay {
  id: string;
  dateStr: string; // YYYY-MM-DD
  location: string;
  state?: string;
  country?: string;
  sunrise: string;
  sunset: string;
  moonrise: string;
  moonset: string;
  sunSign: string;
  moonSign: string;
  moonLongitudeDeg?: number;
  ayanamshaDeg?: number;
  rashiDegree?: number;
  moonRashiTransition?: MoonRashiTransition;
  ayanamsha: 'Lahiri' | 'Raman';
  samvat: string;
  masa: string;
  vara: string;
  varaKannada: string;
  tithi: TithiInfo;
  nakshatra: NakshatraInfo;
  yoga: YogaInfo;
  karana: KaranaInfo;
  shubhaTimings: ShubhaTimings;
  ashubhaTimings: AshubhaTimings;
  dayChoghadiya: ChoghadiyaSlot[];
  specialEvents: SpecialEvent[];
  businessSuitability: {
    rating: 'Excellent' | 'Favorable' | 'Neutral' | 'Caution';
    reason: string;
    recommendedActions: string[];
    contractSigningWindow: string;
  };
  marriageSuitability: {
    isVivahaMuhurta: boolean;
    muhurtaWindow?: string;
    lagna?: string;
    nakshatraSuitability: string;
    doshaAlerts: string[];
  };
  generalGuidance: {
    dailyDevotion: string;
    mantraOfDay: string;
    recommendedCharity: string;
  };
  // Udupi Sri Krishna Panchanga extended daily details
  durMuhurtas?: string[];
  gowriDay?: GowriSlot[];
  gowriNight?: GowriSlot[];
  horaSchedule?: HoraSlot[];
  agniVasa?: string;
  chandraVasa?: string;
  dishaShoola?: string;
  rahukalaVasa?: string;
  chandrashtamaRashi?: string;
  chandrashtamaPadas?: string[];
  hasSarvarthaSiddhi?: boolean;
  dravidaSolarDay?: number;
}

export interface EventReminder {
  id: string;
  title: string;
  dateStr: string; // YYYY-MM-DD
  tithiName?: string;
  category: 'festival' | 'vrat' | 'business_deal' | 'wedding_prep' | 'family_ritual' | 'muhurta';
  notifyDaysBefore: number[]; // e.g. [1, 3, 7]
  notes?: string;
  isCompleted: boolean;
  createdAt: string;
}

export interface JournalEntry {
  id: string;
  dateStr: string;
  createdAt: string;
  mood: MoodType;
  role: UserRole;
  nakshatraName: string;
  tithiName: string;
  astrologicalTheme: string;
  promptUsed: string;
  content: string;
  vedicMantra: string;
  actionTaken?: string;
  aiSuggestedRitual?: string;
}
