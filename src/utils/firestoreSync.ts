import {
  doc,
  setDoc,
  getDoc,
  collection,
  getDocs,
  deleteDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { UserProfile, JournalEntry, EventReminder } from '../types/panchanga';

export async function syncUserProfileToFirestore(profile: UserProfile, userId: string): Promise<void> {
  const path = `users/${userId}`;
  try {
    const dataToSave = {
      id: profile.id,
      userId: userId,
      devoteeName: profile.name || 'Devotee',
      email: profile.email || '',
      gmail: profile.gmail || profile.email || '',
      avatarUrl: profile.avatarUrl || '',
      googleConnected: profile.googleConnected ?? true,
      birthDate: profile.birthDate || '',
      birthTime: profile.birthTime || '',
      birthPlace: profile.birthPlace || '',
      birthLat: profile.birthLat,
      birthLng: profile.birthLng,
      birthTzOffset: profile.birthTzOffset,
      occupation: profile.occupation || '',
      role: profile.role || 'general',
      sampradaya: profile.sampradaya || 'smartha',
      gotra: profile.gotra || '',
      familyDeity: profile.familyDeity || '',
      location: profile.location || '',
      latitude: profile.latitude || 12.9716,
      longitude: profile.longitude || 77.5946,
      rashi: profile.rashi || '',
      nakshatra: profile.nakshatra || '',
      pada: profile.pada,
      rulingPlanet: profile.rulingPlanet || '',
      hasCompletedOnboarding: Boolean(
        profile.hasCompletedOnboarding ||
          (profile.birthDate && profile.birthTime && profile.birthPlace && profile.occupation)
      ),
      isOnboarded: Boolean(
        profile.hasCompletedOnboarding ||
          profile.isOnboarded ||
          (profile.birthDate && profile.birthTime && profile.birthPlace && profile.occupation)
      ),
      language: profile.language || 'en',
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'users', userId), dataToSave, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserProfileFromFirestore(userId: string): Promise<Partial<UserProfile> | null> {
  const path = `users/${userId}`;
  try {
    const snap = await getDoc(doc(db, 'users', userId));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      id: d.id || userId,
      name: d.devoteeName || 'Devotee',
      email: d.email,
      gmail: d.gmail || d.email,
      avatarUrl: d.avatarUrl,
      birthDate: d.birthDate,
      birthTime: d.birthTime,
      birthPlace: d.birthPlace,
      birthLat: typeof d.birthLat === 'number' ? d.birthLat : undefined,
      birthLng: typeof d.birthLng === 'number' ? d.birthLng : undefined,
      birthTzOffset: typeof d.birthTzOffset === 'number' ? d.birthTzOffset : undefined,
      occupation: d.occupation,
      role: d.role,
      sampradaya: d.sampradaya,
      gotra: d.gotra,
      familyDeity: d.familyDeity,
      location: d.location,
      latitude: d.latitude,
      longitude: d.longitude,
      rashi: d.rashi,
      nakshatra: d.nakshatra,
      pada: typeof d.pada === 'number' ? d.pada : undefined,
      rulingPlanet: d.rulingPlanet,
      hasCompletedOnboarding:
        typeof d.hasCompletedOnboarding === 'boolean'
          ? d.hasCompletedOnboarding
          : Boolean(d.isOnboarded && d.birthDate && d.birthTime && d.birthPlace && d.occupation),
      isOnboarded:
        typeof d.hasCompletedOnboarding === 'boolean'
          ? d.hasCompletedOnboarding
          : typeof d.isOnboarded === 'boolean'
            ? d.isOnboarded
            : Boolean(d.birthDate && d.birthTime && d.birthPlace && d.occupation),
      language: d.language,
      isLoggedIn: true,
      googleConnected: d.googleConnected ?? true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
}

export async function syncJournalEntryToFirestore(entry: JournalEntry, userId: string): Promise<void> {
  const path = `users/${userId}/journal/${entry.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'journal', entry.id), {
      id: entry.id,
      userId,
      date: entry.dateStr,
      mood: entry.mood,
      content: entry.content,
      promptUsed: entry.promptUsed,
      astrologicalTheme: entry.astrologicalTheme,
      createdAt: entry.createdAt,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchJournalEntriesFromFirestore(userId: string): Promise<JournalEntry[]> {
  const path = `users/${userId}/journal`;
  try {
    const snap = await getDocs(collection(db, 'users', userId, 'journal'));
    const list: JournalEntry[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      list.push({
        id: docSnap.id,
        dateStr: d.date || '',
        createdAt: d.createdAt || new Date().toISOString(),
        mood: d.mood || 'sattvic',
        role: 'general',
        nakshatraName: '',
        tithiName: '',
        astrologicalTheme: d.astrologicalTheme || '',
        promptUsed: d.promptUsed || '',
        content: d.content || '',
        vedicMantra: '',
      });
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return [];
  }
}

export async function syncReminderToFirestore(reminder: EventReminder, userId: string): Promise<void> {
  const path = `users/${userId}/reminders/${reminder.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'reminders', reminder.id), {
      id: reminder.id,
      userId,
      title: reminder.title,
      dateStr: reminder.dateStr,
      category: reminder.category,
      notes: reminder.notes || '',
      isCompleted: reminder.isCompleted || false,
      createdAt: reminder.createdAt || new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchRemindersFromFirestore(userId: string): Promise<EventReminder[]> {
  const path = `users/${userId}/reminders`;
  try {
    const snap = await getDocs(collection(db, 'users', userId, 'reminders'));
    const list: EventReminder[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      list.push({
        id: docSnap.id,
        title: d.title,
        dateStr: d.dateStr,
        category: d.category || 'festival',
        notifyDaysBefore: [1, 3],
        notes: d.notes,
        isCompleted: d.isCompleted || false,
        createdAt: d.createdAt || new Date().toISOString(),
      });
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return [];
  }
}

export async function deleteReminderFromFirestore(reminderId: string, userId: string): Promise<void> {
  const path = `users/${userId}/reminders/${reminderId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'reminders', reminderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
