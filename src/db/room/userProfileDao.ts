import { UserProfileEntity } from './entities';
import { UserProfile } from '../../types/panchanga';

export interface IUserProfileDao {
  // @Query("SELECT * FROM user_profiles")
  getAllProfiles(): Promise<UserProfileEntity[]>;

  // @Query("SELECT * FROM user_profiles WHERE id = :id LIMIT 1")
  getProfileById(id: string): Promise<UserProfileEntity | null>;

  // @Query("SELECT * FROM user_profiles WHERE id = :activeId LIMIT 1")
  getActiveProfile(): Promise<UserProfileEntity | null>;

  // @Insert(onConflict = OnConflictStrategy.REPLACE)
  saveProfile(entity: UserProfileEntity): Promise<void>;

  // @Delete
  deleteProfile(id: string): Promise<void>;

  getActiveProfileId(): string | null;
  setActiveProfileId(id: string | null): void;

  toEntity(profile: UserProfile): UserProfileEntity;
  toDomain(entity: UserProfileEntity): UserProfile;
}

export class UserProfileDaoImpl implements IUserProfileDao {
  private storeName = 'user_profiles';
  private getDb: () => Promise<IDBDatabase>;
  private activeIdStorageKey = 'jyotirveda_active_profile_id';

  constructor(getDb: () => Promise<IDBDatabase>) {
    this.getDb = getDb;
  }

  getActiveProfileId(): string | null {
    if (typeof window === 'undefined') return 'active_profile';
    return localStorage.getItem(this.activeIdStorageKey);
  }

  setActiveProfileId(id: string | null): void {
    if (typeof window === 'undefined') return;
    if (id) {
      localStorage.setItem(this.activeIdStorageKey, id);
    } else {
      localStorage.removeItem(this.activeIdStorageKey);
    }
  }

  async getAllProfiles(): Promise<UserProfileEntity[]> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readonly');
      const store = tx.objectStore(this.storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async getProfileById(id: string): Promise<UserProfileEntity | null> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readonly');
      const store = tx.objectStore(this.storeName);
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async getActiveProfile(): Promise<UserProfileEntity | null> {
    const activeId = this.getActiveProfileId();
    // If explicitly set to guest or null, user is signed out
    if (activeId === '__guest__') {
      return null;
    }

    const db = await this.getDb();

    // If an active ID is specified, retrieve that profile
    if (activeId) {
      const profile = await this.getProfileById(activeId);
      if (profile) return profile;
    }

    // Fallback: check 'active_profile'
    const fallback = await this.getProfileById('active_profile');
    if (fallback) {
      this.setActiveProfileId('active_profile');
      return fallback;
    }

    // Fallback 2: first profile in store if any
    const all = await this.getAllProfiles();
    if (all.length > 0) {
      this.setActiveProfileId(all[0].id);
      return all[0];
    }

    return null;
  }

  async saveProfile(entity: UserProfileEntity): Promise<void> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readwrite');
      const store = tx.objectStore(this.storeName);
      const req = store.put(entity);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  async deleteProfile(id: string): Promise<void> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readwrite');
      const store = tx.objectStore(this.storeName);
      const req = store.delete(id);
      req.onsuccess = () => {
        if (this.getActiveProfileId() === id) {
          this.setActiveProfileId(null);
        }
        resolve();
      };
      req.onerror = () => reject(req.error);
    });
  }

  toEntity(profile: UserProfile): UserProfileEntity {
    return {
      id: profile.id || 'active_profile',
      name: profile.name,
      role: profile.role,
      occupation: profile.occupation,
      sampradaya: profile.sampradaya,
      country: profile.country,
      state: profile.state,
      district: profile.district,
      location: profile.location,
      latitude: profile.latitude,
      longitude: profile.longitude,
      tzOffsetHours: profile.tzOffsetHours,
      birthDate: profile.birthDate,
      birthTime: profile.birthTime,
      birthPlace: profile.birthPlace,
      birthLat: profile.birthLat,
      birthLng: profile.birthLng,
      birthTzOffset: profile.birthTzOffset,
      rashi: profile.rashi,
      nakshatra: profile.nakshatra,
      pada: profile.pada,
      rulingPlanet: profile.rulingPlanet,
      gotra: profile.gotra,
      bariOrBali: profile.bariOrBali,
      familyDeity: profile.familyDeity,
      language: profile.language,
      isOnboarded: profile.isOnboarded,
      hasCompletedOnboarding: Boolean(profile.hasCompletedOnboarding ?? profile.isOnboarded),
      isElderMode: profile.isElderMode,
      email: profile.email,
      phone: profile.phone,
      pinOrPassword: profile.pinOrPassword,
      isLoggedIn: profile.isLoggedIn !== false,
      gmail: profile.gmail,
      googleConnected: profile.googleConnected,
      avatarUrl: profile.avatarUrl,
      updatedAt: Date.now(),
    };
  }

  toDomain(entity: UserProfileEntity): UserProfile {
    return {
      id: entity.id,
      name: entity.name,
      role: entity.role,
      occupation: (entity.occupation ?? '') as UserProfile['occupation'],
      sampradaya: entity.sampradaya,
      country: entity.country || 'India',
      state: entity.state,
      district: entity.district,
      location: entity.location,
      latitude: entity.latitude,
      longitude: entity.longitude,
      tzOffsetHours: entity.tzOffsetHours,
      birthDate: entity.birthDate,
      birthTime: entity.birthTime,
      birthPlace: entity.birthPlace,
      birthLat: entity.birthLat,
      birthLng: entity.birthLng,
      birthTzOffset: entity.birthTzOffset,
      rashi: entity.rashi,
      nakshatra: entity.nakshatra,
      pada: entity.pada,
      rulingPlanet: entity.rulingPlanet,
      gotra: entity.gotra,
      bariOrBali: entity.bariOrBali,
      familyDeity: entity.familyDeity,
      language: entity.language,
      isOnboarded: entity.isOnboarded,
      hasCompletedOnboarding: Boolean(
        entity.hasCompletedOnboarding ??
          (entity.isOnboarded && entity.birthDate && entity.birthTime && entity.birthPlace && entity.occupation)
      ),
      isElderMode: entity.isElderMode,
      email: entity.email,
      phone: entity.phone,
      pinOrPassword: entity.pinOrPassword,
      isLoggedIn: entity.isLoggedIn !== false,
      gmail: entity.gmail,
      googleConnected: entity.googleConnected,
      avatarUrl: entity.avatarUrl,
      createdAt: new Date(entity.updatedAt).toISOString(),
    };
  }
}
