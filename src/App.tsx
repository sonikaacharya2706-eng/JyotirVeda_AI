/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { PanchangCalendar } from './components/PanchangCalendar';
import { DailyPanchangaModal } from './components/DailyPanchangaModal';
import { UserRoleSetupModal } from './components/UserRoleSetupModal';
import { LocationSelectorModal } from './components/LocationSelectorModal';
import { ShubhaMuhurtaFinder } from './components/ShubhaMuhurtaFinder';
import { EventsManager } from './components/EventsManager';
import { AstrologicalJournal } from './components/AstrologicalJournal';
import { FEATURE_FLAGS } from './config/featureFlags';
import { MuhurtaAdvisorModal } from './components/MuhurtaAdvisorModal';
import { AIAssistantModal } from './components/AIAssistantModal';
import { NeighboringTemplesModal } from './components/NeighboringTemplesModal';
import { AuthModal } from './components/AuthModal';
import { TranslationCorpusModal } from './components/TranslationCorpusModal';
import { UserProfile, PanchangaDay, EventReminder } from './types/panchanga';
import { SupportedLanguage, LANGUAGE_OPTIONS, getTranslation } from './utils/translations';
import { AppRoomDatabase } from './db/room/AppDatabase';
import {
  audioNarration,
  playUnifiedNarration,
  stopUnifiedNarration,
} from './utils/audioNarration';
import { buildPanchangaSpokenText } from './utils/panchangaNarration';
import {
  generateDailyPanchanga,
  generateDailyPanchangaForLivingLocation,
  calculateJanmaAstrologyFromBirthDetails,
  getRegionalTradition,
} from './utils/panchangaEngine';
import { exportMonthlyPanchangToPDF } from './utils/pdfExport';
import {
  detectUserGPSLocation,
  LivingLocation,
  readStoredLivingLocation,
  saveStoredLivingLocation,
} from './utils/gpsLocation';
import {
  fetchGoogleOAuthSession,
  signOutGoogleOAuth,
} from './utils/googleOAuth';
import {
  auth,
  readFirebaseRedirectUser,
  onAuthStateChanged,
  signInWithGoogleRedirectFallback,
  signOutFromFirebase,
} from './firebase';
import {
  syncUserProfileToFirestore,
  fetchUserProfileFromFirestore,
} from './utils/firestoreSync';
import {
  registerServiceWorker,
  syncAndEvaluateFestivalReminders,
  requestFestivalNotificationPermission,
  isPushAlertsEnabled,
  TriggeredFestivalAlert,
} from './utils/notificationService';
import { Sparkles, BellRing, Bell, Check, X, Calendar, CalendarCheck, Compass } from 'lucide-react';

const GUEST_MODE_STORAGE_KEY = 'jyotirveda_guest_mode';
const SIGNED_IN_PROFILE_STORAGE_KEY = 'jyotirveda_signed_in_profile';
const SAVED_PROFILES_STORAGE_KEY = 'jyotirveda_saved_profiles';
const ACTIVE_UID_STORAGE_KEY = 'jyotirveda_active_uid';
const DARK_MODE_STORAGE_KEY = 'jyotirveda_dark_mode';

function isProfileOnboardingComplete(p?: Partial<UserProfile> | null): boolean {
  if (!p) return false;
  const completedFlag = p.hasCompletedOnboarding === true || p.isOnboarded === true;
  return Boolean(
    completedFlag &&
      p.birthDate?.trim() &&
      p.birthTime?.trim() &&
      p.birthPlace?.trim() &&
      p.occupation &&
      String(p.occupation).trim().length > 0
  );
}

function readSavedProfilesMap(): Record<string, UserProfile> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(SAVED_PROFILES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, UserProfile>) : {};
  } catch {
    return {};
  }
}

function upsertSavedProfileInMap(profile: UserProfile): void {
  if (typeof window === 'undefined' || !profile.id || profile.isGuestMode) return;
  try {
    const map = readSavedProfilesMap();
    const recordToStore: UserProfile = {
      ...profile,
      hasCompletedOnboarding: isProfileOnboardingComplete(profile),
      isOnboarded: isProfileOnboardingComplete(profile),
    };
    map[profile.id] = recordToStore;
    const lowerEmail = (profile.email || profile.gmail || '').trim().toLowerCase();
    if (lowerEmail) {
      map[`email:${lowerEmail}`] = recordToStore;
    }
    localStorage.setItem(SAVED_PROFILES_STORAGE_KEY, JSON.stringify(map));
  } catch {
    /* ignore storage quota */
  }
}

function removeSavedProfileFromMap(profileId: string): void {
  if (typeof window === 'undefined' || !profileId) return;
  try {
    const map = readSavedProfilesMap();
    const existing = map[profileId];
    delete map[profileId];
    const lowerEmail = (existing?.email || existing?.gmail || '').trim().toLowerCase();
    if (lowerEmail) {
      delete map[`email:${lowerEmail}`];
    }
    localStorage.setItem(SAVED_PROFILES_STORAGE_KEY, JSON.stringify(map));
  } catch {
    /* ignore */
  }
}

function findSavedProfileForUser(uid?: string, email?: string): UserProfile | null {
  const map = readSavedProfilesMap();
  if (uid && map[uid]) return map[uid];
  const lowerEmail = (email || '').trim().toLowerCase();
  if (lowerEmail && map[`email:${lowerEmail}`]) return map[`email:${lowerEmail}`];
  if (lowerEmail) {
    const byEmailScan = Object.values(map).find(
      (p) =>
        p &&
        ((p.email && p.email.toLowerCase() === lowerEmail) ||
          (p.gmail && p.gmail.toLowerCase() === lowerEmail))
    );
    if (byEmailScan) return byEmailScan;
  }
  return null;
}

function mergeProfilesPreferPopulated(...sources: Array<Partial<UserProfile> | null | undefined>): Partial<UserProfile> {
  const merged: Partial<UserProfile> = {};
  for (const src of sources) {
    if (!src) continue;
    for (const [k, v] of Object.entries(src)) {
      if (v === undefined || v === null) continue;
      if (typeof v === 'string' && v.trim() === '') continue;
      (merged as Record<string, unknown>)[k] = v;
    }
  }
  return merged;
}

function readStoredSignedInProfile(): UserProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    if (localStorage.getItem(GUEST_MODE_STORAGE_KEY) !== 'false') return null;
    const activeUid = localStorage.getItem(ACTIVE_UID_STORAGE_KEY);
    if (activeUid) {
      const fromMap = findSavedProfileForUser(activeUid);
      if (fromMap) {
        return { ...fromMap, isLoggedIn: true, isGuestMode: false };
      }
    }
    const raw = localStorage.getItem(SIGNED_IN_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserProfile;
    if (!parsed || !parsed.id || parsed.isGuestMode || parsed.isLoggedIn === false) return null;
    return { ...parsed, isLoggedIn: true, isGuestMode: false };
  } catch {
    return null;
  }
}

function writeStoredSignedInProfile(profile: UserProfile): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(GUEST_MODE_STORAGE_KEY, 'false');
    localStorage.setItem(ACTIVE_UID_STORAGE_KEY, profile.id);
    localStorage.setItem(SIGNED_IN_PROFILE_STORAGE_KEY, JSON.stringify(profile));
    upsertSavedProfileInMap(profile);
  } catch {
    /* ignore storage quota */
  }
}

function clearStoredSignedInProfile(): void {
  if (typeof window === 'undefined') return;
  try {
    // Only clear active session keys — NEVER erase jyotirveda_saved_profiles!
    localStorage.setItem(GUEST_MODE_STORAGE_KEY, 'true');
    localStorage.removeItem(ACTIVE_UID_STORAGE_KEY);
    localStorage.removeItem(SIGNED_IN_PROFILE_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

const DEFAULT_LIVING_LOCATION: LivingLocation = {
  location: 'Bengaluru Urban, Karnataka',
  state: 'Karnataka',
  district: 'Bengaluru Urban',
  country: 'India',
  latitude: 12.9716,
  longitude: 77.5946,
  tzOffsetHours: 5.5,
  source: 'default',
};

function applyLivingLocation(p: UserProfile, loc: LivingLocation): UserProfile {
  return {
    ...p,
    location: loc.location,
    state: loc.state,
    district: loc.district,
    country: loc.country,
    latitude: loc.latitude,
    longitude: loc.longitude,
    tzOffsetHours: loc.tzOffsetHours,
  };
}

const DEFAULT_PROFILE: UserProfile = {
  id: 'active_profile',
  name: 'Devotee',
  isLoggedIn: false,
  isGuestMode: true,
  role: 'general',
  occupation: '',
  sampradaya: 'smartha',
  country: 'India',
  state: 'Karnataka',
  district: 'Bengaluru Urban',
  location: 'Bengaluru Urban, Karnataka',
  latitude: 12.9716,
  longitude: 77.5946,
  tzOffsetHours: 5.5,
  rashi: '',
  nakshatra: '',
  gotra: '',
  birthDate: '',
  birthTime: '',
  birthPlace: '',
  language: 'en',
  isOnboarded: false,
  hasCompletedOnboarding: false,
  isElderMode: false,
  createdAt: new Date().toISOString(),
};

export default function App() {
  const isOAuthPopupWindow = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const hasOpener = Boolean(window.opener && window.opener !== window);
    if (!hasOpener) return false;
    return (
      /[?&](?:code|state|auth_error|google_oauth)=/.test(window.location.search) ||
      /#(?:.*&)?(?:access_token|id_token)=/.test(window.location.hash)
    );
  }, []);

  const [activeTab, setActiveTab] = useState<string>('calendar');
  const [currentLocation, setCurrentLocation] = useState<LivingLocation>(() => {
    return readStoredLivingLocation() || DEFAULT_LIVING_LOCATION;
  });
  const currentLocationRef = React.useRef<LivingLocation>(currentLocation);
  currentLocationRef.current = currentLocation;

  const [isGuestMode, setIsGuestMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return localStorage.getItem(GUEST_MODE_STORAGE_KEY) !== 'false';
  });
  const [profile, setProfile] = useState<UserProfile>(() => {
    const initialLiving = readStoredLivingLocation() || DEFAULT_LIVING_LOCATION;
    const storedSignedIn = readStoredSignedInProfile();
    if (storedSignedIn) {
      return applyLivingLocation(storedSignedIn, initialLiving);
    }
    return applyLivingLocation(
      {
        ...DEFAULT_PROFILE,
        id: 'guest_devotee',
        name: 'Guest Devotee',
        isLoggedIn: false,
        isGuestMode: true,
      },
      initialLiving
    );
  });
  const profileRef = React.useRef<UserProfile>(profile);
  profileRef.current = profile;
  const todayAudioLockRef = React.useRef<boolean>(false);

  const livingProfile = useMemo(
    () => applyLivingLocation(profile, currentLocation),
    [profile, currentLocation]
  );
  const [allProfiles, setAllProfiles] = useState<UserProfile[]>([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'add_account'>('signin');
  const [authDismissLabel, setAuthDismissLabel] = useState<string | undefined>(undefined);
  const [selectedDay, setSelectedDay] = useState<PanchangaDay | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isLocationPickerOpen, setIsLocationPickerOpen] = useState(false);
  const [isAdvisorOpen, setIsAdvisorOpen] = useState(false);
  const [advisorDay, setAdvisorDay] = useState<PanchangaDay | null>(null);

  // New Feature States
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
  const [isTemplesOpen, setIsTemplesOpen] = useState(false);
  const [isDetectingGPS, setIsDetectingGPS] = useState(false);
  const [isTranslationCorpusOpen, setIsTranslationCorpusOpen] = useState(false);
  const [isTodayAudioPlaying, setIsTodayAudioPlaying] = useState(false);
  const [isTodayAudioLoading, setIsTodayAudioLoading] = useState(false);
  const [audioToastMessage, setAudioToastMessage] = useState<string | null>(null);
  // Cross-tab interaction prefill state
  const [reminderPrefill, setReminderPrefill] = useState<{ date: string; tithi: string } | null>(null);
  const [journalPrefill, setJournalPrefill] = useState<{ date: string; nakshatra: string; tithi: string } | null>(null);

  // Audio / Tanpura drone state
  const [isTanpuraActive, setIsTanpuraActive] = useState(false);

  // Dark / Light mode state persisted in localStorage
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(DARK_MODE_STORAGE_KEY) === 'true';
  });

  const handleToggleDarkMode = useCallback(() => {
    setIsDarkMode((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem(DARK_MODE_STORAGE_KEY, String(next));
      }
      return next;
    });
  }, []);

  // Today's Panchang memoized strictly from Current Living Location (never Place of Birth)
  const todayPanchang = useMemo(() => {
    return generateDailyPanchangaForLivingLocation(new Date(), currentLocation);
  }, [currentLocation]);

  const loadAllProfiles = useCallback(async () => {
    try {
      const roomDb = AppRoomDatabase.getInstance();
      const entities = await roomDb.userProfileDao.getAllProfiles();
      const domainProfiles = entities.map((e) => roomDb.userProfileDao.toDomain(e));
      setAllProfiles(domainProfiles);
      return domainProfiles;
    } catch (err) {
      console.error('Failed to load profiles:', err);
      return [];
    }
  }, []);

  const handleContinueAsGuest = useCallback(() => {
    setIsGuestMode(true);
    clearStoredSignedInProfile();
    void signOutFromFirebase().catch(() => {});
    try {
      const roomDb = AppRoomDatabase.getInstance();
      roomDb.userProfileDao.setActiveProfileId('__guest__');
    } catch {
      // Ignore if DB not yet initialized
    }
    setProfile((prev) =>
      applyLivingLocation(
        {
          ...DEFAULT_PROFILE,
          id: 'guest_devotee',
          name: 'Guest Devotee',
          isLoggedIn: false,
          isGuestMode: true,
          language: prev.language,
        },
        currentLocationRef.current
      )
    );
    setIsAuthModalOpen(false);
    setIsOnboardingOpen(false);
  }, []);

  const handleSelectProfile = useCallback(async (selected: UserProfile) => {
    const savedMapMatch = findSavedProfileForUser(selected.id, selected.email || selected.gmail);
    const mergedSelected = mergeProfilesPreferPopulated(selected, savedMapMatch);
    const completed = isProfileOnboardingComplete(mergedSelected);

    const updated = applyLivingLocation(
      {
        ...DEFAULT_PROFILE,
        ...mergedSelected,
        id: selected.id,
        name: mergedSelected.name || selected.name || 'Devotee',
        isLoggedIn: true,
        isGuestMode: false,
        isOnboarded: completed,
        hasCompletedOnboarding: completed,
      } as UserProfile,
      currentLocationRef.current
    );
    setIsGuestMode(false);
    writeStoredSignedInProfile(updated);
    setProfile(updated);
    setIsOnboardingOpen(!completed);
    try {
      const roomDb = AppRoomDatabase.getInstance();
      roomDb.userProfileDao.setActiveProfileId(updated.id);
      await roomDb.userProfileDao.saveProfile(roomDb.userProfileDao.toEntity(updated));
      await loadAllProfiles();
      roomDb.notifyListeners();
    } catch (err) {
      console.error('Failed to switch profile:', err);
    }
  }, [loadAllProfiles]);

  const handleCreateProfile = useCallback(async (newProfile: UserProfile) => {
    const completed = isProfileOnboardingComplete(newProfile);
    const updated = applyLivingLocation(
      {
        ...newProfile,
        isLoggedIn: true,
        isGuestMode: false,
        isOnboarded: completed,
        hasCompletedOnboarding: completed,
      },
      currentLocationRef.current
    );
    setIsGuestMode(false);
    writeStoredSignedInProfile(updated);
    setProfile(updated);
    try {
      const roomDb = AppRoomDatabase.getInstance();
      roomDb.userProfileDao.setActiveProfileId(updated.id);
      await roomDb.userProfileDao.saveProfile(roomDb.userProfileDao.toEntity(updated));
      if (auth.currentUser) {
        void syncUserProfileToFirestore(updated, auth.currentUser.uid);
      }
      await loadAllProfiles();
      roomDb.notifyListeners();
    } catch (err) {
      console.error('Failed to create profile:', err);
    }
  }, [loadAllProfiles]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOutGoogleOAuth();
      await signOutFromFirebase().catch(() => {});
      const roomDb = AppRoomDatabase.getInstance();
      // Always preserve saved profile in jyotirveda_saved_profiles, RoomDB & Firestore
      if (profile.id && !profile.isGuestMode) {
        upsertSavedProfileInMap(profile);
        const entity = await roomDb.userProfileDao.getProfileById(profile.id);
        if (entity) {
          await roomDb.userProfileDao.saveProfile({ ...entity, isLoggedIn: false });
        }
      }
      roomDb.userProfileDao.setActiveProfileId('__guest__');
      setIsGuestMode(true);
      setIsOnboardingOpen(false);
      clearStoredSignedInProfile();
      setProfile(
        applyLivingLocation(
          {
            ...DEFAULT_PROFILE,
            id: 'guest_devotee',
            name: 'Guest Devotee',
            isLoggedIn: false,
            isGuestMode: true,
            language: profile.language,
          },
          currentLocationRef.current
        )
      );
      await loadAllProfiles();
      roomDb.notifyListeners();
    } catch (err) {
      console.error('Failed to sign out:', err);
    }
  }, [profile, loadAllProfiles]);

  const handleDeleteProfile = useCallback(async (profileId: string) => {
    try {
      const roomDb = AppRoomDatabase.getInstance();
      await roomDb.userProfileDao.deleteProfile(profileId);
      removeSavedProfileFromMap(profileId);
      const remainingProfiles = await loadAllProfiles();

      // If the deleted profile was the active one
      if (profile.id === profileId) {
        if (remainingProfiles.length > 0) {
          const nextProfile = { ...remainingProfiles[0], isGuestMode: false };
          roomDb.userProfileDao.setActiveProfileId(nextProfile.id);
          setIsGuestMode(false);
          writeStoredSignedInProfile(nextProfile);
          setProfile(nextProfile);
        } else {
          handleContinueAsGuest();
        }
      }
      roomDb.notifyListeners();
    } catch (err) {
      console.error('Failed to delete profile:', err);
    }
  }, [profile, loadAllProfiles, handleContinueAsGuest]);

  const handleOpenAuthModal = useCallback((mode: 'signin' | 'add_account' = 'signin', dismissText?: string) => {
    setAuthModalMode(mode);
    setAuthDismissLabel(dismissText);
    setIsAuthModalOpen(true);
  }, []);

  // Unified post-Google-Sign-In flow: check Firestore, jyotirveda_saved_profiles & RoomDB for completed onboarding
  const handleGoogleAuthSuccess = useCallback(async (payload: {
    email: string;
    name: string;
    uid?: string;
    avatarUrl?: string;
  }) => {
    const email = (payload.email || '').trim();
    const roomDb = AppRoomDatabase.getInstance();
    const localEntities = await roomDb.userProfileDao.getAllProfiles();
    const localProfiles = localEntities.map((e) => roomDb.userProfileDao.toDomain(e));

    const localMatch = localProfiles.find(
      (p) =>
        (payload.uid && p.id === payload.uid) ||
        (email && p.gmail && p.gmail.toLowerCase() === email.toLowerCase()) ||
        (email && p.email && p.email.toLowerCase() === email.toLowerCase())
    );

    const savedMapMatch = findSavedProfileForUser(payload.uid, email);

    const storedSnapshot = readStoredSignedInProfile();
    const storedMatch =
      storedSnapshot &&
      ((payload.uid && storedSnapshot.id === payload.uid) ||
        (email &&
          ((storedSnapshot.gmail && storedSnapshot.gmail.toLowerCase() === email.toLowerCase()) ||
            (storedSnapshot.email && storedSnapshot.email.toLowerCase() === email.toLowerCase()))))
        ? storedSnapshot
        : null;

    let remoteMatch: Partial<UserProfile> | null = null;
    const activeFbUid = auth.currentUser?.uid || payload.uid;
    if (activeFbUid && auth.currentUser?.uid === activeFbUid) {
      try {
        remoteMatch = await fetchUserProfileFromFirestore(activeFbUid);
      } catch {
        // Offline / Firestore unavailable — local match suffices
      }
    }

    const mergedBase = mergeProfilesPreferPopulated(
      remoteMatch,
      localMatch,
      storedMatch,
      savedMapMatch
    );

    const hasCompletedOnboarding = isProfileOnboardingComplete(mergedBase);

    setIsGuestMode(false);

    if (hasCompletedOnboarding) {
      let computedRashi = mergedBase.rashi;
      let computedNakshatra = mergedBase.nakshatra;
      let computedPada = mergedBase.pada;
      let computedRulingPlanet = mergedBase.rulingPlanet;

      if (!computedRashi || !computedNakshatra) {
        const janma = calculateJanmaAstrologyFromBirthDetails({
          dob: mergedBase.birthDate!,
          tob: mergedBase.birthTime,
          pobName: mergedBase.birthPlace,
          lat: mergedBase.birthLat,
          lng: mergedBase.birthLng,
          tzOffsetHours: mergedBase.birthTzOffset,
        });
        if (janma) {
          computedRashi = janma.rashi;
          computedNakshatra = janma.nakshatra;
          computedPada = janma.pada;
          computedRulingPlanet = janma.rulingPlanet;
        }
      }

      const fullProfile: UserProfile = applyLivingLocation(
        {
          ...DEFAULT_PROFILE,
          ...mergedBase,
          id: payload.uid || mergedBase.id || `profile_gmail_${Date.now()}`,
          name: payload.name || mergedBase.name || 'Devotee',
          email: email || mergedBase.email,
          gmail: email || mergedBase.gmail,
          avatarUrl: payload.avatarUrl || mergedBase.avatarUrl,
          googleConnected: true,
          isLoggedIn: true,
          isGuestMode: false,
          isOnboarded: true,
          hasCompletedOnboarding: true,
          rashi: computedRashi,
          nakshatra: computedNakshatra,
          pada: computedPada,
          rulingPlanet: computedRulingPlanet,
        } as UserProfile,
        currentLocationRef.current
      );

      setProfile(fullProfile);
      writeStoredSignedInProfile(fullProfile);
      roomDb.userProfileDao.setActiveProfileId(fullProfile.id);
      await roomDb.userProfileDao.saveProfile(roomDb.userProfileDao.toEntity(fullProfile));
      if (auth.currentUser) {
        void syncUserProfileToFirestore(fullProfile, auth.currentUser.uid);
      }
      await loadAllProfiles();
      roomDb.notifyListeners();
      setIsAuthModalOpen(false);
      // Returning user with saved onboarding -> skip UserRoleSetupModal completely
      setIsOnboardingOpen(false);
    } else {
      // First-time user without completed onboarding -> empty birth details + unselected occupation, open setup modal
      const partialProfile: UserProfile = applyLivingLocation(
        {
          ...DEFAULT_PROFILE,
          ...(mergedBase || {}),
          id: payload.uid || mergedBase.id || `profile_gmail_${Date.now()}`,
          name: payload.name || mergedBase.name || 'Devotee',
          email: email || mergedBase.email,
          gmail: email || mergedBase.gmail,
          avatarUrl: payload.avatarUrl || mergedBase.avatarUrl,
          googleConnected: true,
          isLoggedIn: true,
          isGuestMode: false,
          isOnboarded: false,
          hasCompletedOnboarding: false,
          occupation: (mergedBase.occupation as UserProfile['occupation']) || '',
          role: (mergedBase.occupation as UserProfile['role']) || 'general',
          birthDate: mergedBase.birthDate || '',
          birthTime: mergedBase.birthTime || '',
          birthPlace: mergedBase.birthPlace || '',
          birthLat: mergedBase.birthLat,
          birthLng: mergedBase.birthLng,
          birthTzOffset: mergedBase.birthTzOffset,
          rashi: mergedBase.birthDate ? mergedBase.rashi : '',
          nakshatra: mergedBase.birthDate ? mergedBase.nakshatra : '',
          pada: mergedBase.birthDate ? mergedBase.pada : undefined,
          language: profileRef.current.language,
        } as UserProfile,
        currentLocationRef.current
      );

      setProfile(partialProfile);
      writeStoredSignedInProfile(partialProfile);
      roomDb.userProfileDao.setActiveProfileId(partialProfile.id);
      await roomDb.userProfileDao.saveProfile(roomDb.userProfileDao.toEntity(partialProfile));
      if (auth.currentUser) {
        void syncUserProfileToFirestore(partialProfile, auth.currentUser.uid);
      }
      await loadAllProfiles();
      roomDb.notifyListeners();
      setIsAuthModalOpen(false);
      setIsOnboardingOpen(true);
    }
  }, [loadAllProfiles]);

  // Direct one-click Google Sign-In using Firebase Auth signInWithPopup(auth, googleProvider)
  // (automatically falls back to signInWithRedirect only when browser blocks popups)
  const handleOneClickGoogleSignIn = useCallback(async () => {
    try {
      const fbUser = await signInWithGoogleRedirectFallback();
      if (fbUser) {
        await handleGoogleAuthSuccess({
          uid: fbUser.uid,
          email: fbUser.email || '',
          name: fbUser.displayName || 'Devotee',
          avatarUrl: fbUser.photoURL || undefined,
        });
      }
    } catch (fbErr) {
      const code = (fbErr as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      console.warn('Firebase Google Sign-In failed:', fbErr);
      handleOpenAuthModal('signin', 'Keep viewing Daily Panchanga only');
    }
  }, [handleGoogleAuthSuccess, handleOpenAuthModal]);

  // Initialize Room Database on startup (non-blocking: guest mode by default if not signed in)
  useEffect(() => {
    const initDb = async () => {
      try {
        const roomDb = AppRoomDatabase.getInstance();
        await roomDb.initializeDatabase(DEFAULT_PROFILE);

        // Load all profiles
        await loadAllProfiles();

        const guestStored =
          typeof window !== 'undefined' && localStorage.getItem(GUEST_MODE_STORAGE_KEY);
        const activeId = roomDb.userProfileDao.getActiveProfileId();

        if (guestStored === 'true' || activeId === '__guest__') {
          setIsGuestMode(true);
          setProfile((prev) => ({
            ...DEFAULT_PROFILE,
            id: 'guest_devotee',
            name: 'Guest Devotee',
            isLoggedIn: false,
            isGuestMode: true,
            language: prev.language,
            location: prev.location,
            latitude: prev.latitude,
            longitude: prev.longitude,
          }));
        } else {
          const storedSignedIn = readStoredSignedInProfile();
          const savedEntity = await roomDb.userProfileDao.getActiveProfile();
          if (savedEntity && savedEntity.isLoggedIn !== false) {
            const loadedProfile = roomDb.userProfileDao.toDomain(savedEntity);
            const savedMapMatch = findSavedProfileForUser(
              loadedProfile.id,
              loadedProfile.email || loadedProfile.gmail
            );
            const mergedActive = mergeProfilesPreferPopulated(
              loadedProfile,
              savedMapMatch,
              storedSignedIn
            );
            const completed = isProfileOnboardingComplete(mergedActive);
            const activeProfile: UserProfile = {
              ...DEFAULT_PROFILE,
              ...mergedActive,
              id: loadedProfile.id,
              name: mergedActive.name || loadedProfile.name || 'Devotee',
              isLoggedIn: true,
              isGuestMode: false,
              isOnboarded: completed,
              hasCompletedOnboarding: completed,
            } as UserProfile;
            setIsGuestMode(false);
            writeStoredSignedInProfile(activeProfile);
            setProfile(activeProfile);
            if (!completed) {
              setIsOnboardingOpen(true);
            }
          } else if (storedSignedIn) {
            const completed = isProfileOnboardingComplete(storedSignedIn);
            setIsGuestMode(false);
            setProfile({
              ...storedSignedIn,
              isOnboarded: completed,
              hasCompletedOnboarding: completed,
            });
            if (!completed) {
              setIsOnboardingOpen(true);
            }
          } else {
            // Default to non-blocking Guest Mode (no login wall on startup)
            setIsGuestMode(true);
            clearStoredSignedInProfile();
            setProfile((prev) => ({
              ...DEFAULT_PROFILE,
              id: 'guest_devotee',
              name: 'Guest Devotee',
              isLoggedIn: false,
              isGuestMode: true,
              language: prev.language,
              location: prev.location,
              latitude: prev.latitude,
              longitude: prev.longitude,
            }));
          }
        }

        // Clean up any old notification test seed reminder if present
        const seedEntity = await roomDb.eventReminderDao.getById('rem_initial_seed');
        if (seedEntity) {
          await roomDb.eventReminderDao.delete('rem_initial_seed');
          roomDb.notifyListeners();
        }
      } catch (err) {
        console.error('Room DB initialization error:', err);
      }
    };

    initDb();
  }, [loadAllProfiles]);

  // Subscribe to Firebase Auth (onAuthStateChanged + getRedirectResult), handle OAuth popup callbacks cleanly, and sync opener messages
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let isMounted = true;

    const urlParams = new URLSearchParams(window.location.search);
    const oauthCallbackStatus = urlParams.get('google_oauth');
    const oauthCode = urlParams.get('code');
    const oauthState = urlParams.get('state');
    const authError = urlParams.get('auth_error');
    const hashParams = new URLSearchParams(window.location.hash.startsWith('#') ? window.location.hash.slice(1) : '');
    const hashAccessToken = hashParams.get('access_token');
    const hashIdToken = hashParams.get('id_token');

    // Popup fallback guard: if OAuth redirect returned to /?state=... or #access_token=... inside a popup window,
    // exchange token / resolve redirect result, postMessage to opener, and close popup without rendering the main app.
    if (isOAuthPopupWindow && window.opener && window.opener !== window) {
      const completePopupOAuthAndClose = async () => {
        try {
          if (oauthCode && oauthState) {
            const exRes = await fetch('/api/auth/google/exchange-code', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify({ code: oauthCode, state: oauthState }),
            });
            if (exRes.ok) {
              const data = (await exRes.json()) as {
                user?: { uid?: string; email: string; name: string; avatarUrl?: string };
              };
              if (data?.user?.email) {
                window.opener.postMessage(
                  { type: 'JYOTIRVEDA_GOOGLE_OAUTH_SUCCESS', user: data.user },
                  window.location.origin
                );
                return;
              }
            }
          }

          if (hashAccessToken || hashIdToken) {
            if (hashAccessToken) {
              const uRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { Authorization: `Bearer ${hashAccessToken}` },
              });
              if (uRes.ok) {
                const u = (await uRes.json()) as {
                  sub?: string;
                  email?: string;
                  name?: string;
                  picture?: string;
                };
                if (u.email) {
                  window.opener.postMessage(
                    {
                      type: 'JYOTIRVEDA_GOOGLE_OAUTH_SUCCESS',
                      user: {
                        uid: u.sub || `google_${Date.now()}`,
                        email: u.email,
                        name: u.name || u.email.split('@')[0] || 'Devotee',
                        avatarUrl: u.picture || undefined,
                      },
                    },
                    window.location.origin
                  );
                  return;
                }
              }
            }
            window.opener.postMessage(
              {
                type: 'JYOTIRVEDA_GOOGLE_OAUTH_TOKEN',
                accessToken: hashAccessToken,
                idToken: hashIdToken,
              },
              window.location.origin
            );
            return;
          }

          const popupFbUser = await readFirebaseRedirectUser();
          if (popupFbUser) {
            window.opener.postMessage(
              {
                type: 'JYOTIRVEDA_GOOGLE_OAUTH_SUCCESS',
                user: {
                  uid: popupFbUser.uid,
                  email: popupFbUser.email || '',
                  name: popupFbUser.displayName || 'Devotee',
                  avatarUrl: popupFbUser.photoURL || undefined,
                },
              },
              window.location.origin
            );
            return;
          }
        } catch (err) {
          console.error('[OAuth Popup Callback] Failed:', err);
        } finally {
          window.close();
        }
      };

      void completePopupOAuthAndClose();
      return;
    }

    if (oauthCallbackStatus || oauthCode || oauthState || authError) {
      urlParams.delete('google_oauth');
      urlParams.delete('code');
      urlParams.delete('state');
      urlParams.delete('scope');
      urlParams.delete('authuser');
      urlParams.delete('prompt');
      urlParams.delete('auth_error');
      const cleanedSearch = urlParams.toString();
      const newUrl = `${window.location.pathname}${cleanedSearch ? `?${cleanedSearch}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', newUrl);
    }

    if (authError) {
      if (authError === 'oauth_not_configured') {
        setIsAuthModalOpen(true);
      } else {
        setAudioToastMessage(`Google OAuth sign-in interrupted (${authError}). Please try again.`);
      }
      return;
    }

    const handlePopupPostMessage = async (event: MessageEvent) => {
      if (event.origin !== window.location.origin || !isMounted) return;
      const msg = event.data as {
        type?: string;
        user?: { uid?: string; email: string; name: string; avatarUrl?: string };
        accessToken?: string;
      };
      if (msg?.type === 'JYOTIRVEDA_GOOGLE_OAUTH_SUCCESS' && msg.user?.email) {
        await handleGoogleAuthSuccess(msg.user);
      } else if (msg?.type === 'JYOTIRVEDA_GOOGLE_OAUTH_TOKEN' && msg.accessToken) {
        try {
          const uRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${msg.accessToken}` },
          });
          if (uRes.ok) {
            const u = (await uRes.json()) as {
              sub?: string;
              email?: string;
              name?: string;
              picture?: string;
            };
            if (u.email && isMounted) {
              await handleGoogleAuthSuccess({
                uid: u.sub || `google_${Date.now()}`,
                email: u.email,
                name: u.name || u.email.split('@')[0] || 'Devotee',
                avatarUrl: u.picture || undefined,
              });
            }
          }
        } catch {
          /* ignore */
        }
      }
    };

    window.addEventListener('message', handlePopupPostMessage);

    const syncAllGoogleAuth = async () => {
      // 1. Exchange root OAuth code if browser returned from full-page redirect with ?code=...&state=...
      if (oauthCode && oauthState) {
        try {
          const exRes = await fetch('/api/auth/google/exchange-code', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ code: oauthCode, state: oauthState }),
          });
          if (exRes.ok && isMounted) {
            const data = (await exRes.json()) as {
              user?: { uid?: string; email: string; name: string; avatarUrl?: string };
            };
            if (data?.user?.email) {
              await handleGoogleAuthSuccess(data.user);
              return;
            }
          }
        } catch {
          /* fall through */
        }
      }

      // 2. Check Firebase Auth redirect result immediately on mount
      const redirectUser = await readFirebaseRedirectUser();
      if (isMounted && redirectUser) {
        await handleGoogleAuthSuccess({
          uid: redirectUser.uid,
          email: redirectUser.email || '',
          name: redirectUser.displayName || 'Devotee',
          avatarUrl: redirectUser.photoURL || undefined,
        });
      }

      // 3. Check Google Cloud Console OAuth 2.0 session
      const guestStored = localStorage.getItem(GUEST_MODE_STORAGE_KEY) === 'true';
      if (guestStored && oauthCallbackStatus !== 'success') return;
      const oauthUser = await fetchGoogleOAuthSession();
      if (isMounted && oauthUser) {
        await handleGoogleAuthSuccess(oauthUser);
      }
    };

    void syncAllGoogleAuth();

    // 4. Subscribe to Firebase Auth state changes so popup & redirect sign-ins immediately hydrate active user
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!isMounted || !firebaseUser) return;
      const current = profileRef.current;
      const alreadyActive =
        !current.isGuestMode &&
        current.isLoggedIn !== false &&
        current.id === firebaseUser.uid &&
        current.googleConnected === true;
      if (alreadyActive) return;

      await handleGoogleAuthSuccess({
        uid: firebaseUser.uid,
        email: firebaseUser.email || '',
        name: firebaseUser.displayName || 'Devotee',
        avatarUrl: firebaseUser.photoURL || undefined,
      });
    });

    return () => {
      isMounted = false;
      window.removeEventListener('message', handlePopupPostMessage);
      unsubscribeAuth();
    };
  }, [handleGoogleAuthSuccess, isOAuthPopupWindow]);

  const saveProfileToRoom = useCallback(async (updated: UserProfile) => {
    const withLiving = applyLivingLocation(updated, currentLocationRef.current);
    const isStayingGuest = Boolean(withLiving.isGuestMode || withLiving.isLoggedIn === false);
    if (isStayingGuest) {
      setProfile(withLiving);
      return;
    }

    const completed = isProfileOnboardingComplete({
      ...withLiving,
      isOnboarded: true,
      hasCompletedOnboarding: true,
    });
    const saved: UserProfile = {
      ...withLiving,
      isGuestMode: false,
      isLoggedIn: true,
      isOnboarded: completed,
      hasCompletedOnboarding: completed,
    };
    setIsGuestMode(false);
    writeStoredSignedInProfile(saved);
    setProfile(saved);
    try {
      const roomDb = AppRoomDatabase.getInstance();
      roomDb.userProfileDao.setActiveProfileId(saved.id);
      await roomDb.userProfileDao.saveProfile(roomDb.userProfileDao.toEntity(saved));
      if (auth.currentUser) {
        await syncUserProfileToFirestore(saved, auth.currentUser.uid);
      }
      await loadAllProfiles();
      roomDb.notifyListeners();
    } catch (err) {
      console.error('Failed to save profile to Room DB / Firestore:', err);
    }
  }, [loadAllProfiles]);

  // First-load GPS detection for Current Living Location when user has no stored living city yet
  useEffect(() => {
    if (typeof window === 'undefined' || isOAuthPopupWindow) return;
    if (readStoredLivingLocation()) return;

    let cancelled = false;
    detectUserGPSLocation()
      .then((gps) => {
        if (cancelled) return;
        const nextLoc: LivingLocation = {
          location: gps.location,
          state: gps.state,
          district: gps.district,
          country: gps.country,
          latitude: gps.latitude,
          longitude: gps.longitude,
          tzOffsetHours: gps.tzOffsetHours,
          source: 'gps',
        };
        saveStoredLivingLocation(nextLoc);
        currentLocationRef.current = nextLoc;
        setCurrentLocation(nextLoc);
        setProfile((prev) => applyLivingLocation(prev, nextLoc));
      })
      .catch(() => {
        // User denied permission or geolocation unavailable — keep default living city cleanly
      });

    return () => {
      cancelled = true;
    };
  }, [isOAuthPopupWindow]);

  // Universally apply elder-mode and dark-mode across the document
  useEffect(() => {
    document.documentElement.classList.toggle('elder-mode', !!profile.isElderMode);
  }, [profile.isElderMode]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let dismissTimer: number | undefined;
    const handleAudioToast = (ev: Event) => {
      const detail = (ev as CustomEvent<{ message?: string }>).detail;
      const msg = detail?.message;
      if (!msg) return;
      setAudioToastMessage(msg);
      if (dismissTimer) window.clearTimeout(dismissTimer);
      dismissTimer = window.setTimeout(() => setAudioToastMessage(null), 4500);
    };
    window.addEventListener('jyotirveda:audio-toast', handleAudioToast);
    return () => {
      window.removeEventListener('jyotirveda:audio-toast', handleAudioToast);
      if (dismissTimer) window.clearTimeout(dismissTimer);
    };
  }, []);

  // Register Service Worker (sw.js) and evaluate saved festival reminders for 1-day / 3-day prior alerts
  const [activeFestivalAlerts, setActiveFestivalAlerts] = useState<TriggeredFestivalAlert[]>([]);
  const [needsPushOptInPrompt, setNeedsPushOptInPrompt] = useState(false);
  const [dismissedAlertBanner, setDismissedAlertBanner] = useState(false);

  const evaluateSavedReminders = useCallback(async () => {
    try {
      const roomDb = AppRoomDatabase.getInstance();
      const entities = await roomDb.eventReminderDao.getAll();
      const allReminders = entities.map((e) => roomDb.eventReminderDao.toDomain(e));
      const { matchingAlerts, needsPermissionPrompt } = await syncAndEvaluateFestivalReminders(allReminders, {
        forceTrigger: false,
      });
      setActiveFestivalAlerts(matchingAlerts);
      setNeedsPushOptInPrompt(needsPermissionPrompt || (!isPushAlertsEnabled() && allReminders.some((r) => !r.isCompleted)));
    } catch (err) {
      console.warn('Error evaluating festival reminders:', err);
    }
  }, []);

  useEffect(() => {
    registerServiceWorker().then(() => {
      evaluateSavedReminders();
    });

    const roomDb = AppRoomDatabase.getInstance();
    const unsubscribe = roomDb.subscribe(() => {
      evaluateSavedReminders();
    });

    const handleSwMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'NOTIFICATION_CLICKED') {
        setActiveTab('reminders');
      }
    };

    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleSwMessage);
    }

    return () => {
      unsubscribe();
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleSwMessage);
      }
    };
  }, [evaluateSavedReminders]);

  const handleEnableGlobalPushAlerts = async () => {
    await requestFestivalNotificationPermission();
    setNeedsPushOptInPrompt(false);
    const roomDb = AppRoomDatabase.getInstance();
    const entities = await roomDb.eventReminderDao.getAll();
    const allReminders = entities.map((e) => roomDb.eventReminderDao.toDomain(e));
    const { matchingAlerts } = await syncAndEvaluateFestivalReminders(allReminders, {
      forceTrigger: true,
    });
    setActiveFestivalAlerts(matchingAlerts);
  };

  const handleUpdateLanguage = (lang: SupportedLanguage) => {
    saveProfileToRoom({ ...profile, language: lang });
  };

  const handleToggleElderMode = () => {
    saveProfileToRoom({ ...profile, isElderMode: !profile.isElderMode });
  };

  const handleSelectLocation = (loc: {
    location: string;
    state?: string;
    district?: string;
    country: string;
    latitude: number;
    longitude: number;
    tzOffsetHours: number;
  }) => {
    const nextLiving: LivingLocation = {
      location: loc.location,
      state: loc.state,
      district: loc.district,
      country: loc.country,
      latitude: loc.latitude,
      longitude: loc.longitude,
      tzOffsetHours: loc.tzOffsetHours,
      source: 'manual',
    };
    saveStoredLivingLocation(nextLiving);
    currentLocationRef.current = nextLiving;
    setCurrentLocation(nextLiving);
    saveProfileToRoom(applyLivingLocation(profile, nextLiving));
  };

  // Automated GPS detection handler
  const handleAutoGPS = async () => {
    setIsDetectingGPS(true);
    try {
      const result = await detectUserGPSLocation();
      handleSelectLocation({
        location: result.location,
        state: result.state,
        district: result.district,
        country: result.country,
        latitude: result.latitude,
        longitude: result.longitude,
        tzOffsetHours: result.tzOffsetHours,
      });
    } catch (err) {
      console.error('GPS detection failed:', err);
      setIsLocationPickerOpen(true);
    } finally {
      setIsDetectingGPS(false);
    }
  };

  const handleToggleTanpura = () => {
    if (isTanpuraActive) {
      audioNarration.stopTanpuraDrone();
      setIsTanpuraActive(false);
    } else {
      audioNarration.startTanpuraDrone(0.06);
      setIsTanpuraActive(true);
    }
  };

  const handleExportPDF = async () => {
    try {
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth();
      const totalDays = new Date(year, month + 1, 0).getDate();

      const monthDays: PanchangaDay[] = [];
      for (let i = 1; i <= totalDays; i++) {
        const d = new Date(year, month, i);
        monthDays.push(generateDailyPanchangaForLivingLocation(d, currentLocation));
      }

      const roomDb = AppRoomDatabase.getInstance();
      const reminderEntities = await roomDb.eventReminderDao.getAll();
      const reminders = reminderEntities.map((e) => roomDb.eventReminderDao.toDomain(e));

      exportMonthlyPanchangToPDF(monthDays, year, month, livingProfile, reminders);
    } catch (err) {
      console.error('PDF export failed:', err);
    }
  };

  const handleAddReminderFromModal = (dateStr: string, tithiName: string) => {
    setSelectedDay(null);
    setReminderPrefill({ date: dateStr, tithi: tithiName });
    setActiveTab('reminders');
  };

  const handleOpenJournalFromModal = (dateStr: string, nakshatraName: string, tithiName: string) => {
    setSelectedDay(null);
    setJournalPrefill({ date: dateStr, nakshatra: nakshatraName, tithi: tithiName });
    setActiveTab('journal');
  };

  const handleOpenAdvisorFromModal = (day: PanchangaDay) => {
    setAdvisorDay(day);
    setIsAdvisorOpen(true);
  };

  const handlePlayTodayAudio = (day: PanchangaDay) => {
    audioNarration.unlock();
    if (todayAudioLockRef.current || isTodayAudioPlaying || isTodayAudioLoading) {
      todayAudioLockRef.current = false;
      stopUnifiedNarration();
      setIsTodayAudioPlaying(false);
      setIsTodayAudioLoading(false);
      return;
    }

    todayAudioLockRef.current = true;
    const lang = profile.language || 'en';
    const textToSpeak = buildPanchangaSpokenText(day, lang);

    setIsTodayAudioPlaying(true);
    setIsTodayAudioLoading(true);
    playUnifiedNarration(textToSpeak, lang, {
      onLoadingChange: (loading) => setIsTodayAudioLoading(loading),
      onEnd: () => {
        todayAudioLockRef.current = false;
        setIsTodayAudioLoading(false);
        setIsTodayAudioPlaying(false);
      },
      onError: () => {
        todayAudioLockRef.current = false;
        setIsTodayAudioLoading(false);
        setIsTodayAudioPlaying(false);
      },
    });
  };

  const handleAddReminderFromMuhurta = async (newRem: {
    title: string;
    dateStr: string;
    category: 'muhurta';
    notifyDaysBefore: number[];
    notes?: string;
  }) => {
    const fullReminder: EventReminder = {
      id: `muhurta_${Date.now()}`,
      title: newRem.title,
      dateStr: newRem.dateStr,
      category: 'muhurta',
      notifyDaysBefore: newRem.notifyDaysBefore,
      notes: newRem.notes,
      isCompleted: false,
      createdAt: new Date().toISOString(),
    };

    const roomDb = AppRoomDatabase.getInstance();
    await roomDb.eventReminderDao.insert(roomDb.eventReminderDao.toEntity(fullReminder));
    roomDb.notifyListeners();
  };

  const handleAddTempleEventToReminders = async (newRem: {
    title: string;
    dateStr: string;
    category: 'festival';
    notifyDaysBefore: number[];
    notes?: string;
  }) => {
    const fullReminder: EventReminder = {
      id: `temple_${Date.now()}`,
      title: newRem.title,
      dateStr: newRem.dateStr,
      category: 'festival',
      notifyDaysBefore: newRem.notifyDaysBefore,
      notes: newRem.notes,
      isCompleted: false,
      createdAt: new Date().toISOString(),
    };

    const roomDb = AppRoomDatabase.getInstance();
    await roomDb.eventReminderDao.insert(roomDb.eventReminderDao.toEntity(fullReminder));
    roomDb.notifyListeners();
  };

  if (isOAuthPopupWindow) {
    return (
      <div className="min-h-screen w-full bg-stone-50 dark:bg-[#141210] text-stone-900 dark:text-[#F5F2EB] flex items-center justify-center p-6">
        <div className="max-w-sm w-full bg-white dark:bg-[#1E1B18] border border-amber-200 dark:border-[#3D3731] rounded-2xl p-6 text-center shadow-lg space-y-2">
          <div className="w-8 h-8 mx-auto rounded-full border-2 border-amber-600 border-t-transparent animate-spin" />
          <p className="font-serif text-base font-bold">Completing Google Sign-In...</p>
          <p className="text-xs text-stone-500 dark:text-[#A8A095]">
            Passing verified account details back to JyotirVeda AI and closing this window.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen w-full max-w-full overflow-x-hidden bg-stone-100/70 dark:bg-[#141210] text-stone-900 dark:text-[#F5F2EB] font-sans flex flex-col selection:bg-amber-200 selection:text-amber-950 ${
        profile.isElderMode ? 'text-base sm:text-lg' : ''
      }`}
    >
      {/* Navigation Header with Language Dropdown, GPS Auto-detect & Full Controls */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        profile={livingProfile}
        allProfiles={allProfiles}
        onSelectProfile={handleSelectProfile}
        onOpenAuthModal={handleOpenAuthModal}
        onSignOut={handleSignOut}
        onUpdateLanguage={handleUpdateLanguage}
        onOpenLocationPicker={() => setIsLocationPickerOpen(true)}
        onAutoGPS={handleAutoGPS}
        isDetectingGPS={isDetectingGPS}
        onOpenNeighboringTemples={() => setIsTemplesOpen(true)}
        onOpenProfileEditor={() => setIsSettingsOpen(true)}
        onToggleElderMode={handleToggleElderMode}
        onExportPdf={handleExportPDF}
        isAudioPlaying={isTodayAudioPlaying}
        onToggleTanpura={handleToggleTanpura}
        isTanpuraActive={isTanpuraActive}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        onOpenTranslationCorpus={() => setIsTranslationCorpusOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-5 sm:space-y-6 pb-24 md:pb-8">
        {/* Top Personalization Callout Card when user is not signed in */}
        {(isGuestMode || profile.isLoggedIn === false) && (
          <div className="bg-gradient-to-br from-amber-50 via-orange-50/70 to-stone-50 dark:from-[#27231F] dark:via-[#1E1B18] dark:to-[#27231F] rounded-3xl p-5 sm:p-6 border border-amber-200/90 dark:border-[#3D3731] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-600 text-white flex items-center justify-center shadow-xs shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-base sm:text-lg font-bold text-slate-900 dark:text-[#F5F2EB]">
                  Personalize Tara Bala, Chandra Bala &amp; Daily Muhurta
                </h2>
                <p className="text-xs text-stone-600 dark:text-[#C7C0B6]">
                  Sign in with Google and add your birth details to compute your Janma Rashi, Nakshatra, Pada &amp; daily recommendations.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleOneClickGoogleSignIn}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition-colors shrink-0 self-start sm:self-center cursor-pointer"
            >
              Sign In with Google to Personalize
            </button>
          </div>
        )}
        {/* Sacred Festival Morning Notification & Push Opt-in Banner */}
        {!dismissedAlertBanner && (activeFestivalAlerts.length > 0 || needsPushOptInPrompt) && (
          <div className="bg-gradient-to-r from-amber-900/90 via-stone-900 to-orange-950/90 text-amber-50 rounded-2xl p-4 sm:p-5 border border-amber-700/60 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0 mt-0.5">
                <BellRing className="w-5 h-5 animate-pulse" />
              </div>
              <div className="space-y-1">
                {activeFestivalAlerts.length > 0 ? (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-400/30">
                        Sacred Festival Alert ({activeFestivalAlerts.length})
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white/10 text-amber-200 border border-white/15">
                        {getRegionalTradition(currentLocation.location, currentLocation.state, currentLocation.district).badgeLabel}
                      </span>
                      <h3 className="text-sm font-serif font-bold text-white">
                        {activeFestivalAlerts[0].title}
                      </h3>
                    </div>
                    <p className="text-xs text-amber-100/90 leading-relaxed">
                      {activeFestivalAlerts[0].body}
                    </p>
                  </>
                ) : (
                  <>
                    <h3 className="text-sm font-serif font-bold text-white">
                      Enable Push Alerts for Sacred Festival Mornings
                    </h3>
                    <p className="text-xs text-amber-200/80 leading-relaxed">
                      Receive automatic browser alerts <strong>1 day prior</strong>, <strong>3 days prior</strong>, and on <strong>sacred festival mornings</strong> for your saved Tithis and Sankalpas.
                    </p>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              {needsPushOptInPrompt && (
                <button
                  type="button"
                  onClick={handleEnableGlobalPushAlerts}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold transition-colors shadow-sm cursor-pointer"
                >
                  <Bell className="w-3.5 h-3.5" />
                  Enable Push Alerts
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveTab('reminders')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-amber-100 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                View Reminders
              </button>
              <button
                type="button"
                onClick={() => setDismissedAlertBanner(true)}
                className="p-2 rounded-lg text-amber-300/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                title="Dismiss notification banner"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'calendar' && (
          <PanchangCalendar
            onSelectDate={(day) => setSelectedDay(day)}
            userRole={livingProfile.role}
            profile={livingProfile}
            onOpenJournal={(dateStr, nakshatra, tithi) => {
              setJournalPrefill({ date: dateStr, nakshatra, tithi });
              setActiveTab('journal');
            }}
            onOpenAddReminder={(dateStr, tithi) => {
              setReminderPrefill({ date: dateStr, tithi });
              setActiveTab('reminders');
            }}
            onNavigateToMuhurta={() => setActiveTab('muhurta')}
            onPlayTodayAudio={handlePlayTodayAudio}
            isTodayAudioPlaying={isTodayAudioPlaying}
            isTodayAudioLoading={isTodayAudioLoading}
            onOpenAIAssistant={() => setIsAIAssistantOpen(true)}
            onOpenNeighboringTemples={() => setIsTemplesOpen(true)}
            onRequestSignIn={() => handleOpenAuthModal('signin', 'Keep viewing Daily Panchanga only')}
          />
        )}

        {/* Dedicated Shubha Muhurta Finder for Marriage, House Warming, Vehicle, etc. */}
        {activeTab === 'muhurta' && (
          <ShubhaMuhurtaFinder
            userProfile={livingProfile}
            language={livingProfile.language}
            onSelectDate={(dateStr) => {
              const d = new Date(dateStr);
              const dayPanchang = generateDailyPanchangaForLivingLocation(d, currentLocation);
              setSelectedDay(dayPanchang);
            }}
            onAddReminder={handleAddReminderFromMuhurta}
          />
        )}

        {activeTab === 'reminders' && (
          <EventsManager
            userRole={livingProfile.role}
            language={livingProfile.language}
            location={currentLocation.location}
            state={currentLocation.state}
            district={currentLocation.district}
            prefillDate={reminderPrefill?.date}
            prefillTithi={reminderPrefill?.tithi}
            onClearPrefill={() => setReminderPrefill(null)}
          />
        )}

        {FEATURE_FLAGS.ENABLE_ASTROLOGICAL_JOURNAL && activeTab === 'journal' && (
          <AstrologicalJournal
            userRole={profile.role}
            profile={profile}
            prefillDate={journalPrefill?.date}
            prefillNakshatra={journalPrefill?.nakshatra}
            prefillTithi={journalPrefill?.tithi}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-stone-200 pt-6 pb-24 md:pb-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <div>
            <strong className="text-stone-800">{getTranslation(profile.language, 'appTitle')}</strong> · {getTranslation(profile.language, 'appSubtitle')}
          </div>
          <div className="flex items-center gap-4">
            <span>{getTranslation(profile.language, 'lahiriAyanamsha')}</span>
            <span>·</span>
            <span>{getTranslation(profile.language, 'autoGps')}</span>
            <span>·</span>
            <span>{getTranslation(profile.language, 'vedic')}</span>
          </div>
        </div>
      </footer>

      {/* Popup 1: Daily Panchanga Popup Screen with Multilingual Audio */}
      {selectedDay && (
        <DailyPanchangaModal
          day={selectedDay}
          onClose={() => setSelectedDay(null)}
          userRole={livingProfile.role}
          profile={livingProfile}
          onAddReminder={handleAddReminderFromModal}
          onOpenJournal={handleOpenJournalFromModal}
          onOpenAdvisor={handleOpenAdvisorFromModal}
          onNavigateToMuhurta={() => {
            setSelectedDay(null);
            setActiveTab('muhurta');
          }}
        />
      )}

      {/* Popup 2: Account Creation / Profile Setup / Edit Profile Modal */}
      <UserRoleSetupModal
        isOpen={isSettingsOpen || isOnboardingOpen}
        onClose={() => {
          setIsSettingsOpen(false);
          setIsOnboardingOpen(false);
        }}
        currentProfile={livingProfile}
        onSaveProfile={saveProfileToRoom}
        onContinueAsGuest={handleContinueAsGuest}
        isOnboarding={isOnboardingOpen}
        isEditing={isSettingsOpen && !isOnboardingOpen}
      />

      {/* Popup 3: Location Selector Modal (Current Living Location: India States, Districts, Worldwide & GPS) */}
      <LocationSelectorModal
        isOpen={isLocationPickerOpen}
        onClose={() => setIsLocationPickerOpen(false)}
        currentLocation={currentLocation.location}
        currentCountry={currentLocation.country || 'India'}
        currentLat={currentLocation.latitude}
        currentLng={currentLocation.longitude}
        language={livingProfile.language}
        onSelectLocation={handleSelectLocation}
      />

      {/* Popup 4: Astrological Advisor Modal */}
      {isAdvisorOpen && advisorDay && (
        <MuhurtaAdvisorModal
          day={advisorDay}
          onClose={() => setIsAdvisorOpen(false)}
          userRole={livingProfile.role}
          profile={livingProfile}
        />
      )}

      {/* Popup 5: Agentic AI Assistant Modal (RAG Grounded with Multilingual Audio & Opinion Learning) */}
      <AIAssistantModal
        isOpen={isAIAssistantOpen}
        onClose={() => setIsAIAssistantOpen(false)}
        profile={livingProfile}
        todayPanchang={todayPanchang}
        language={livingProfile.language}
      />

      {/* Popup 6: Neighboring Temples & Upcoming Sacred Festivals Modal */}
      <NeighboringTemplesModal
        isOpen={isTemplesOpen}
        onClose={() => setIsTemplesOpen(false)}
        profile={livingProfile}
        language={livingProfile.language}
        onAddEventToReminders={handleAddTempleEventToReminders}
      />

      {/* Devotee Authentication, Login/Logout & Multi-Account Modal (Google Cloud Console OAuth 2.0) */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => {
          setIsAuthModalOpen(false);
          setAuthDismissLabel(undefined);
        }}
        initialMode={authModalMode}
        currentProfile={profile}
        allProfiles={allProfiles}
        onSelectProfile={handleSelectProfile}
        onCreateProfile={handleCreateProfile}
        onDeleteProfile={handleDeleteProfile}
        onSignOut={handleSignOut}
        onContinueAsGuest={handleContinueAsGuest}
        onGoogleAuthSuccess={handleGoogleAuthSuccess}
        dismissLabel={authDismissLabel}
        language={profile.language}
      />

      {/* Translation Corpora & Glossaries Modal */}
      <TranslationCorpusModal
        isOpen={isTranslationCorpusOpen}
        onClose={() => setIsTranslationCorpusOpen(false)}
        language={profile.language}
      />

      {/* Non-blocking Offline / Audio Status Toast */}
      {audioToastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-36 md:bottom-20 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-24px)] px-4 py-2.5 rounded-2xl bg-stone-900/95 text-amber-100 border border-amber-500/40 shadow-xl text-xs font-semibold flex items-center gap-2.5 animate-in fade-in"
        >
          <span>{audioToastMessage}</span>
          <button
            type="button"
            onClick={() => setAudioToastMessage(null)}
            className="text-amber-300 hover:text-white p-0.5 cursor-pointer"
            aria-label="Dismiss message"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Floating AI Guru Helper in Bottom Right Corner (Mobile above bottom nav, & Desktop) */}
      <aside aria-label="AI Spiritual Assistant" className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40">
        <button
          onClick={() => setIsAIAssistantOpen(true)}
          className="group flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white font-bold shadow-xl shadow-amber-950/25 hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 border-2 border-amber-300/60 cursor-pointer"
          title={getTranslation(profile.language, 'askAiGuru')}
        >
          <div className="relative flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-amber-200 animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full ring-2 ring-white animate-pulse" />
          </div>
          <span className="font-serif tracking-wide text-xs sm:text-sm font-extrabold pr-0.5">
            {getTranslation(profile.language, 'aiGuru')}
          </span>
        </button>
      </aside>

      {/* Mobile Sticky 4-Tab Bottom Navigation Bar (Panchang, Muhurta, Temples, Vrats) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#1E1B18]/95 backdrop-blur-md border-t border-amber-200 dark:border-[#332E29] pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.08)]"
      >
        <div className="grid grid-cols-4 items-stretch max-w-full">
          <button
            type="button"
            onClick={() => {
              setIsTemplesOpen(false);
              setIsAIAssistantOpen(false);
              setActiveTab('calendar');
            }}
            className={`min-h-[52px] py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
              activeTab === 'calendar' && !isTemplesOpen && !isAIAssistantOpen
                ? 'text-amber-700 dark:text-amber-400 bg-amber-50/70 dark:bg-[#27231F]'
                : 'text-stone-500 dark:text-[#968E84]'
            }`}
          >
            <Calendar className="w-5 h-5" />
            <span className="truncate max-w-full">Panchang</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsTemplesOpen(false);
              setIsAIAssistantOpen(false);
              setActiveTab('muhurta');
            }}
            className={`min-h-[52px] py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
              activeTab === 'muhurta' && !isTemplesOpen && !isAIAssistantOpen
                ? 'text-amber-700 dark:text-amber-400 bg-amber-50/70 dark:bg-[#27231F]'
                : 'text-stone-500 dark:text-[#968E84]'
            }`}
          >
            <Sparkles className="w-5 h-5" />
            <span className="truncate max-w-full">Muhurta</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsAIAssistantOpen(false);
              setIsTemplesOpen(true);
            }}
            className={`min-h-[52px] py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
              isTemplesOpen
                ? 'text-amber-700 dark:text-amber-400 bg-amber-50/70 dark:bg-[#27231F]'
                : 'text-stone-500 dark:text-[#968E84]'
            }`}
          >
            <Compass className="w-5 h-5" />
            <span className="truncate max-w-full">Temples</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsTemplesOpen(false);
              setIsAIAssistantOpen(false);
              setActiveTab('reminders');
            }}
            className={`min-h-[52px] py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
              activeTab === 'reminders' && !isTemplesOpen && !isAIAssistantOpen
                ? 'text-amber-700 dark:text-amber-400 bg-amber-50/70 dark:bg-[#27231F]'
                : 'text-stone-500 dark:text-[#968E84]'
            }`}
          >
            <CalendarCheck className="w-5 h-5" />
            <span className="truncate max-w-full">Vrats</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
