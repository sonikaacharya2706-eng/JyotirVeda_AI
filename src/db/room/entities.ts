/**
 * Room Database Entities for Panchanga Information System
 * Models standard Android Room specifications with TypeScript runtime compatibility.
 */

import { UserRole, Sampradaya, OccupationType } from '../../types/panchanga';
import { SupportedLanguage } from '../../utils/translations';

export interface RoomEntityMetadata {
  tableName: string;
  primaryKey: string;
  indices?: string[];
}

/**
 * PanchangaEntity
 * Table: "panchanga_records"
 * Stores Tithi, Nakshatra, Yoga, Karana, Auspicious timings, and role ratings.
 */
export interface PanchangaEntity {
  // @PrimaryKey
  id: string; // e.g. "2026-09-30_Bengaluru"
  
  // @ColumnInfo(name = "date_str", index = true)
  dateStr: string; // YYYY-MM-DD
  
  // @ColumnInfo(name = "location", index = true)
  location: string;
  
  // Astronomical Sun/Moon info
  sunrise: string;
  sunset: string;
  moonrise: string;
  moonset: string;
  sunSign: string;
  moonSign: string;
  ayanamsha: string; // Lahiri
  samvat: string;
  masa: string;
  vara: string;
  varaKannada: string;

  // The 5 Limbs (Panchanga)
  // @ColumnInfo(name = "tithi_json")
  tithiJson: string; // Serialized TithiInfo (number, name, kannadaName, paksha, endTime, deity)
  
  // @ColumnInfo(name = "nakshatra_json")
  nakshatraJson: string; // Serialized NakshatraInfo (number, name, pada, rulingPlanet, vivahaAuspicious)
  
  // @ColumnInfo(name = "yoga_json")
  yogaJson: string; // Serialized YogaInfo (number, name, nature, meaning)
  
  // @ColumnInfo(name = "karana_json")
  karanaJson: string; // Serialized KaranaInfo (number, name, nature, meaning)

  // Timings
  // @ColumnInfo(name = "shubha_timings_json")
  shubhaTimingsJson: string;
  
  // @ColumnInfo(name = "ashubha_timings_json")
  ashubhaTimingsJson: string;
  
  // @ColumnInfo(name = "choghadiya_json")
  choghadiyaJson: string;
  
  // @ColumnInfo(name = "special_events_json")
  specialEventsJson: string;

  // Context-Aware Role Profiles
  // @ColumnInfo(name = "business_suitability_json")
  businessSuitabilityJson: string;
  
  // @ColumnInfo(name = "marriage_suitability_json")
  marriageSuitabilityJson: string;
  
  // @ColumnInfo(name = "general_guidance_json")
  generalGuidanceJson: string;

  // @ColumnInfo(name = "udupi_extras_json")
  udupiExtrasJson?: string;

  // Metadata
  cachedAt: number;
}

/**
 * EventReminderEntity
 * Table: "event_reminders"
 */
export interface EventReminderEntity {
  id: string; // UUID / timestamp string
  title: string;
  dateStr: string; // YYYY-MM-DD
  tithiName?: string;
  category: 'festival' | 'vrat' | 'business_deal' | 'wedding_prep' | 'family_ritual' | 'muhurta';
  notifyDaysBeforeJson: string; // JSON array, e.g. "[1, 3, 7]"
  notes?: string;
  isCompleted: boolean;
  createdAt: number;
}

/**
 * JournalMoodEntity
 * Table: "journal_mood_entries"
 */
export interface JournalMoodEntity {
  id: string;
  dateStr: string;
  createdAt: number;
  mood: string;
  role: string;
  nakshatraName: string;
  tithiName: string;
  astrologicalTheme: string;
  promptUsed: string;
  content: string;
  vedicMantra: string;
  actionTaken?: string;
  aiSuggestedRitual?: string;
}

/**
 * UserProfileEntity
 * Table: "user_profiles"
 */
export interface UserProfileEntity {
  id: string;
  name: string;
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
  familyDeity?: string;
  language: SupportedLanguage;
  isOnboarded: boolean;
  hasCompletedOnboarding?: boolean;
  isElderMode?: boolean;
  email?: string;
  phone?: string;
  pinOrPassword?: string;
  isLoggedIn?: boolean;
  gmail?: string;
  googleConnected?: boolean;
  avatarUrl?: string;
  updatedAt: number;
}

/**
 * UserOpinionEntity
 * Table: "user_opinions"
 * Learns from devotee feedback, likes, dislikes, and spiritual preferences to adapt AI
 */
export interface UserOpinionEntity {
  id: string; // UUID
  category: 'muhurta_advice' | 'temple_events' | 'daily_suggestion' | 'audio_bulletin' | 'ai_assistant';
  sentiment: 'positive' | 'negative' | 'preference';
  featureContext: string; // e.g. "Abhijit Muhurta timing", "Udupi Temple Event", "Tara Bala"
  comment?: string;
  rating?: number; // 1-5
  learnedContextTag?: string; // e.g. "prefers_morning_rituals", "prefers_shiva_temples"
  createdAt: number;
}

/**
 * MonthlyPanchangTableEntity
 * Table: "monthly_panchang_tables"
 * Stores precomputed monthly Panchang tables inside local IndexedDB.
 * Allows devotees to browse future/past tithis, nakshatras, and muhurtas completely offline.
 */
export interface MonthlyPanchangTableEntity {
  // @PrimaryKey
  monthKey: string; // e.g. "month_2026_10_Bengaluru_Urban__Karnataka"
  
  // @ColumnInfo(name = "year_month", index = true)
  yearMonth: string; // "2026-10"
  
  year: number;
  month: number; // 0-indexed (0 = Jan, 11 = Dec)
  
  // @ColumnInfo(name = "location", index = true)
  location: string;
  latitude: number;
  longitude: number;
  
  totalDays: number;
  daysJson: string; // Serialized Array<{ dateIso: string, isCurrentMonth: boolean, panchang: PanchangaDay }>
  cachedAt: number;
}

