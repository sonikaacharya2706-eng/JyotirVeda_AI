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
import { audioNarration } from './utils/audioNarration';
import { buildPanchangaSpokenText } from './utils/panchangaNarration';
import { generateDailyPanchanga, calculateJanmaAstrologyFromBirthDetails, getRegionalTradition } from './utils/panchangaEngine';
import { exportMonthlyPanchangToPDF } from './utils/pdfExport';
import { detectUserGPSLocation } from './utils/gpsLocation';
import { auth, signInWithGoogle, isFirebasePopupUnavailable, signOutFromFirebase } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { GoogleAccountChooserModal } from './components/GoogleAccountChooserModal';
import {
  fetchUserProfileFromFirestore,
  syncUserProfileToFirestore,
  syncReminderToFirestore,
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
const DARK_MODE_STORAGE_KEY = 'jyotirveda_dark_mode';

const DEFAULT_PROFILE: UserProfile = {
  id: 'active_profile',
  name: 'Devotee',
  isLoggedIn: false,
  isGuestMode: true,
  role: 'general',
  occupation: 'business',
  sampradaya: 'smartha',
  country: 'India',
  state: 'Karnataka',
  district: 'Bengaluru Urban',
  location: 'Bengaluru Urban, Karnataka',
  latitude: 12.9716,
  longitude: 77.5946,
  rashi: 'Vrishabha (Taurus)',
  nakshatra: 'Rohini',
  gotra: 'Kashyapa',
  familyDeity: 'Lord Venkateshwara',
  birthDate: '1995-05-15',
  birthTime: '06:30',
  birthPlace: 'Bengaluru Urban, Karnataka',
  language: 'en',
  isOnboarded: false,
  isElderMode: false,
  createdAt: new Date().toISOString(),
};

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('calendar');
  const [isGuestMode, setIsGuestMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return localStorage.getItem(GUEST_MODE_STORAGE_KEY) !== 'false';
  });
  const [profile, setProfile] = useState<UserProfile>({
    ...DEFAULT_PROFILE,
    id: 'guest_devotee',
    name: 'Guest Devotee',
    isLoggedIn: false,
    isGuestMode: true,
  });
  const [allProfiles, setAllProfiles] = useState<UserProfile[]>([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'add_account'>('signin');
  const [authDismissLabel, setAuthDismissLabel] = useState<string | undefined>(undefined);
  const [isGoogleChooserOpen, setIsGoogleChooserOpen] = useState(false);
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

  // Today's Panchang memoized for AI assistant and quick views
  const todayPanchang = useMemo(() => {
    return generateDailyPanchanga(new Date(), profile.location, profile.latitude, profile.longitude);
  }, [profile.location, profile.latitude, profile.longitude]);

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
    if (typeof window !== 'undefined') {
      localStorage.setItem(GUEST_MODE_STORAGE_KEY, 'true');
    }
    try {
      const roomDb = AppRoomDatabase.getInstance();
      roomDb.userProfileDao.setActiveProfileId('__guest__');
    } catch {
      // Ignore if DB not yet initialized
    }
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
    setIsAuthModalOpen(false);
    setIsOnboardingOpen(false);
  }, []);

  const handleSelectProfile = useCallback(async (selected: UserProfile) => {
    const updated = { ...selected, isLoggedIn: true, isGuestMode: false };
    setIsGuestMode(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem(GUEST_MODE_STORAGE_KEY, 'false');
    }
    setProfile(updated);
    try {
      const roomDb = AppRoomDatabase.getInstance();
      roomDb.userProfileDao.setActiveProfileId(selected.id);
      await roomDb.userProfileDao.saveProfile(roomDb.userProfileDao.toEntity(updated));
      await loadAllProfiles();
      roomDb.notifyListeners();
    } catch (err) {
      console.error('Failed to switch profile:', err);
    }
  }, [loadAllProfiles]);

  const handleCreateProfile = useCallback(async (newProfile: UserProfile) => {
    const updated = { ...newProfile, isLoggedIn: true, isGuestMode: false };
    setIsGuestMode(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem(GUEST_MODE_STORAGE_KEY, 'false');
    }
    setProfile(updated);
    try {
      const roomDb = AppRoomDatabase.getInstance();
      roomDb.userProfileDao.setActiveProfileId(updated.id);
      await roomDb.userProfileDao.saveProfile(roomDb.userProfileDao.toEntity(updated));
      await loadAllProfiles();
      roomDb.notifyListeners();
    } catch (err) {
      console.error('Failed to create profile:', err);
    }
  }, [loadAllProfiles]);

  const handleSignOut = useCallback(async () => {
    try {
      if (auth.currentUser) {
        signOutFromFirebase().catch(() => {});
      }
      const roomDb = AppRoomDatabase.getInstance();
      roomDb.userProfileDao.setActiveProfileId('__guest__');
      if (profile.id) {
        const entity = await roomDb.userProfileDao.getProfileById(profile.id);
        if (entity) {
          await roomDb.userProfileDao.saveProfile({ ...entity, isLoggedIn: false });
        }
      }
      setIsGuestMode(true);
      if (typeof window !== 'undefined') {
        localStorage.setItem(GUEST_MODE_STORAGE_KEY, 'true');
      }
      setProfile({
        ...DEFAULT_PROFILE,
        id: 'guest_devotee',
        name: 'Guest Devotee',
        isLoggedIn: false,
        isGuestMode: true,
        language: profile.language,
        location: profile.location,
        latitude: profile.latitude,
        longitude: profile.longitude,
      });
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
      const remainingProfiles = await loadAllProfiles();

      // If the deleted profile was the active one
      if (profile.id === profileId) {
        if (remainingProfiles.length > 0) {
          const nextProfile = { ...remainingProfiles[0], isGuestMode: false };
          roomDb.userProfileDao.setActiveProfileId(nextProfile.id);
          setIsGuestMode(false);
          if (typeof window !== 'undefined') {
            localStorage.setItem(GUEST_MODE_STORAGE_KEY, 'false');
          }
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

  // Unified post-Google-Sign-In flow: check userProfileDao & Firestore for birth details
  const handleGoogleAuthSuccess = useCallback(async (payload: {
    email: string;
    name: string;
    uid?: string;
    avatarUrl?: string;
  }) => {
    const email = payload.email.trim();
    const roomDb = AppRoomDatabase.getInstance();
    const localEntities = await roomDb.userProfileDao.getAllProfiles();
    const localProfiles = localEntities.map((e) => roomDb.userProfileDao.toDomain(e));

    const localMatch = localProfiles.find(
      (p) =>
        (payload.uid && p.id === payload.uid) ||
        (email && p.gmail && p.gmail.toLowerCase() === email.toLowerCase()) ||
        (email && p.email && p.email.toLowerCase() === email.toLowerCase())
    );

    let remoteProfile: Partial<UserProfile> | null = null;
    if (payload.uid) {
      try {
        remoteProfile = await fetchUserProfileFromFirestore(payload.uid);
      } catch (err) {
        console.warn('Firestore profile lookup failed, using local profile if available:', err);
      }
    }

    const mergedBase: Partial<UserProfile> = {
      ...(localMatch || {}),
      ...(remoteProfile || {}),
    };

    const hasBirthDetails = Boolean(
      mergedBase.birthDate &&
        mergedBase.birthDate.trim() &&
        (mergedBase.birthPlace || mergedBase.location) &&
        mergedBase.role &&
        (localMatch?.isOnboarded || remoteProfile?.birthDate)
    );

    setIsGuestMode(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem(GUEST_MODE_STORAGE_KEY, 'false');
    }

    if (hasBirthDetails) {
      let computedRashi = mergedBase.rashi;
      let computedNakshatra = mergedBase.nakshatra;
      let computedPada = mergedBase.pada;
      let computedRulingPlanet = mergedBase.rulingPlanet;

      if (!computedRashi || !computedNakshatra) {
        const janma = calculateJanmaAstrologyFromBirthDetails({
          dob: mergedBase.birthDate!,
          tob: mergedBase.birthTime,
          pobName: mergedBase.birthPlace || mergedBase.location,
          lat: mergedBase.latitude,
          lng: mergedBase.longitude,
        });
        if (janma) {
          computedRashi = janma.rashi;
          computedNakshatra = janma.nakshatra;
          computedPada = janma.pada;
          computedRulingPlanet = janma.rulingPlanet;
        }
      }

      const fullProfile: UserProfile = {
        ...DEFAULT_PROFILE,
        ...mergedBase,
        id: localMatch?.id || payload.uid || `profile_gmail_${Date.now()}`,
        name: mergedBase.name || payload.name || 'Devotee',
        email: email || mergedBase.email,
        gmail: email || mergedBase.gmail,
        avatarUrl: payload.avatarUrl || mergedBase.avatarUrl,
        googleConnected: true,
        isLoggedIn: true,
        isGuestMode: false,
        isOnboarded: true,
        rashi: computedRashi,
        nakshatra: computedNakshatra,
        pada: computedPada,
        rulingPlanet: computedRulingPlanet,
      };

      setProfile(fullProfile);
      roomDb.userProfileDao.setActiveProfileId(fullProfile.id);
      await roomDb.userProfileDao.saveProfile(roomDb.userProfileDao.toEntity(fullProfile));
      await loadAllProfiles();
      roomDb.notifyListeners();
      setIsAuthModalOpen(false);
      setIsOnboardingOpen(false);
    } else {
      // Signed-in user does not yet have saved birth details -> open UserRoleSetupModal
      const partialProfile: UserProfile = {
        ...DEFAULT_PROFILE,
        id: localMatch?.id || payload.uid || `profile_gmail_${Date.now()}`,
        name: payload.name || localMatch?.name || 'Devotee',
        email: email || localMatch?.email,
        gmail: email || localMatch?.gmail,
        avatarUrl: payload.avatarUrl || localMatch?.avatarUrl,
        googleConnected: true,
        isLoggedIn: true,
        isGuestMode: false,
        isOnboarded: false,
        birthDate: localMatch?.birthDate || '',
        birthTime: localMatch?.birthTime || '',
        birthPlace: localMatch?.birthPlace || '',
        language: profile.language,
        location: profile.location,
        latitude: profile.latitude,
        longitude: profile.longitude,
      };

      setProfile(partialProfile);
      roomDb.userProfileDao.setActiveProfileId(partialProfile.id);
      await roomDb.userProfileDao.saveProfile(roomDb.userProfileDao.toEntity(partialProfile));
      await loadAllProfiles();
      roomDb.notifyListeners();
      setIsAuthModalOpen(false);
      setIsOnboardingOpen(true);
    }
  }, [loadAllProfiles, profile.language, profile.location, profile.latitude, profile.longitude]);

  // Direct one-click Google Sign-In from Navbar / Banner (falls back to chooser only if popup unavailable)
  const handleOneClickGoogleSignIn = useCallback(async () => {
    try {
      const user = await signInWithGoogle();
      await handleGoogleAuthSuccess({
        email: user.email || '',
        name: user.displayName || 'Devotee',
        uid: user.uid,
        avatarUrl: user.photoURL || undefined,
      });
    } catch (err) {
      if (isFirebasePopupUnavailable(err)) {
        console.warn('Firebase popup auth unavailable, opening account chooser fallback:', err);
        setIsGoogleChooserOpen(true);
      } else {
        console.warn('Google Sign-In popup dismissed or cancelled:', err);
      }
    }
  }, [handleGoogleAuthSuccess]);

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
          const savedEntity = await roomDb.userProfileDao.getActiveProfile();
          if (savedEntity && savedEntity.isOnboarded && savedEntity.isLoggedIn !== false) {
            const loadedProfile = roomDb.userProfileDao.toDomain(savedEntity);
            setIsGuestMode(false);
            if (typeof window !== 'undefined') {
              localStorage.setItem(GUEST_MODE_STORAGE_KEY, 'false');
            }
            setProfile({ ...loadedProfile, isGuestMode: false });
          } else {
            // Default to non-blocking Guest Mode (no login wall on startup)
            setIsGuestMode(true);
            if (typeof window !== 'undefined') {
              localStorage.setItem(GUEST_MODE_STORAGE_KEY, 'true');
            }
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

  // Firebase Auth state listener & Firestore remote sync (respects explicit Guest Mode)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const guestStored =
          typeof window !== 'undefined' && localStorage.getItem(GUEST_MODE_STORAGE_KEY) === 'true';
        if (guestStored) return;
        try {
          const remoteProfile = await fetchUserProfileFromFirestore(firebaseUser.uid);
          if (remoteProfile && remoteProfile.birthDate) {
            setIsGuestMode(false);
            setProfile((prev) => ({
              ...prev,
              ...remoteProfile,
              isLoggedIn: true,
              isGuestMode: false,
              isOnboarded: true,
              email: firebaseUser.email || prev.email,
              name: remoteProfile.name || firebaseUser.displayName || prev.name,
            }));
          }
        } catch (err) {
          console.warn('Failed to load profile from Firestore:', err);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const saveProfileToRoom = useCallback(async (updated: UserProfile) => {
    const saved = { ...updated, isGuestMode: false, isLoggedIn: true };
    setIsGuestMode(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem(GUEST_MODE_STORAGE_KEY, 'false');
    }
    setProfile(saved);
    try {
      const roomDb = AppRoomDatabase.getInstance();
      roomDb.userProfileDao.setActiveProfileId(saved.id);
      await roomDb.userProfileDao.saveProfile(roomDb.userProfileDao.toEntity(saved));
      await loadAllProfiles();
      roomDb.notifyListeners();

      if (auth.currentUser) {
        syncUserProfileToFirestore(saved, auth.currentUser.uid).catch((err) =>
          console.warn('Failed to sync profile to Firestore:', err)
        );
      }
    } catch (err) {
      console.error('Failed to save profile to Room DB:', err);
    }
  }, [loadAllProfiles]);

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
    saveProfileToRoom({
      ...profile,
      location: loc.location,
      country: loc.country,
      state: loc.state,
      district: loc.district,
      latitude: loc.latitude,
      longitude: loc.longitude,
    });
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
        monthDays.push(generateDailyPanchanga(d, profile.location, profile.latitude, profile.longitude));
      }

      const roomDb = AppRoomDatabase.getInstance();
      const reminderEntities = await roomDb.eventReminderDao.getAll();
      const reminders = reminderEntities.map((e) => roomDb.eventReminderDao.toDomain(e));

      exportMonthlyPanchangToPDF(monthDays, year, month, profile, reminders);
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
    if (isTodayAudioPlaying || isTodayAudioLoading) {
      audioNarration.stop();
      setIsTodayAudioPlaying(false);
      setIsTodayAudioLoading(false);
      return;
    }

    const lang = profile.language || 'en';
    const textToSpeak = buildPanchangaSpokenText(day, lang);
    const speechCode = LANGUAGE_OPTIONS.find((l) => l.code === lang)?.speechCode || 'en-IN';

    setIsTodayAudioPlaying(true);
    setIsTodayAudioLoading(true);
    audioNarration.speak(textToSpeak, {
      lang: speechCode,
      withTanpura: false,
      onLoadingChange: (loading) => setIsTodayAudioLoading(loading),
      onEnd: () => {
        setIsTodayAudioLoading(false);
        setIsTodayAudioPlaying(false);
      },
      onError: () => {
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

    if (auth.currentUser) {
      syncReminderToFirestore(fullReminder, auth.currentUser.uid).catch((err) =>
        console.warn('Failed to sync reminder to Firestore:', err)
      );
    }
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

    if (auth.currentUser) {
      syncReminderToFirestore(fullReminder, auth.currentUser.uid).catch((err) =>
        console.warn('Failed to sync temple event to Firestore:', err)
      );
    }
  };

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
        profile={profile}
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
                        {getRegionalTradition(profile.location, profile.state, profile.district).badgeLabel}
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
            userRole={profile.role}
            profile={profile}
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
            userProfile={profile}
            language={profile.language}
            onSelectDate={(dateStr) => {
              const d = new Date(dateStr);
              const dayPanchang = generateDailyPanchanga(d, profile.location, profile.latitude, profile.longitude);
              setSelectedDay(dayPanchang);
            }}
            onAddReminder={handleAddReminderFromMuhurta}
          />
        )}

        {activeTab === 'reminders' && (
          <EventsManager
            userRole={profile.role}
            language={profile.language}
            location={profile.location}
            state={profile.state}
            district={profile.district}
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
          userRole={profile.role}
          profile={profile}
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
        currentProfile={profile}
        onSaveProfile={saveProfileToRoom}
        onContinueAsGuest={handleContinueAsGuest}
        isOnboarding={isOnboardingOpen}
        isEditing={isSettingsOpen && !isOnboardingOpen}
      />

      {/* Popup 3: Location Selector Modal (India States, Districts, Towns, Worldwide, Custom & GPS) */}
      <LocationSelectorModal
        isOpen={isLocationPickerOpen}
        onClose={() => setIsLocationPickerOpen(false)}
        currentLocation={profile.location}
        currentCountry={profile.country || 'India'}
        language={profile.language}
        onSelectLocation={handleSelectLocation}
      />

      {/* Popup 4: Astrological Advisor Modal */}
      {isAdvisorOpen && advisorDay && (
        <MuhurtaAdvisorModal
          day={advisorDay}
          onClose={() => setIsAdvisorOpen(false)}
          userRole={profile.role}
          profile={profile}
        />
      )}

      {/* Popup 5: Agentic AI Assistant Modal (RAG Grounded with Multilingual Audio & Opinion Learning) */}
      <AIAssistantModal
        isOpen={isAIAssistantOpen}
        onClose={() => setIsAIAssistantOpen(false)}
        profile={profile}
        todayPanchang={todayPanchang}
        language={profile.language}
      />

      {/* Popup 6: Neighboring Temples & Upcoming Sacred Festivals Modal */}
      <NeighboringTemplesModal
        isOpen={isTemplesOpen}
        onClose={() => setIsTemplesOpen(false)}
        profile={profile}
        language={profile.language}
        onAddEventToReminders={handleAddTempleEventToReminders}
      />

      {/* Devotee Authentication, Login/Logout & Multi-Account Modal */}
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

      {/* Fallback Google Account Chooser when Firebase popup auth is unavailable */}
      <GoogleAccountChooserModal
        isOpen={isGoogleChooserOpen}
        onClose={() => setIsGoogleChooserOpen(false)}
        onSelectAccount={(email, name) => handleGoogleAuthSuccess({ email, name })}
        onContinueAsGuest={handleContinueAsGuest}
        existingProfiles={allProfiles}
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
