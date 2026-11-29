import { PanchangaDaoImpl, IPanchangaDao } from './panchangaDao';
import { EventReminderDaoImpl, IEventReminderDao } from './eventDao';
import { JournalMoodDaoImpl, IJournalMoodDao } from './journalDao';
import { UserProfileDaoImpl, IUserProfileDao } from './userProfileDao';
import { UserOpinionDao } from './userOpinionDao';
import { MonthlyPanchangDaoImpl, IMonthlyPanchangDao } from './monthlyPanchangDao';
import { generateDailyPanchanga } from '../../utils/panchangaEngine';
import { UserProfile } from '../../types/panchanga';

/**
 * AppRoomDatabase
 * Equivalent to Android Room:
 *
 * @Database(
 *   entities = [
 *     PanchangaEntity::class,
 *     MonthlyPanchangTableEntity::class,
 *     EventReminderEntity::class,
 *     JournalMoodEntity::class,
 *     UserProfileEntity::class,
 *     UserOpinionEntity::class
 *   ],
 *   version = 2,
 *   exportSchema = true
 * )
 * abstract class AppDatabase : RoomDatabase() {
 *   abstract fun panchangaDao(): PanchangaDao
 *   abstract fun monthlyPanchangDao(): MonthlyPanchangDao
 *   abstract fun eventReminderDao(): EventReminderDao
 *   abstract fun journalMoodDao(): JournalMoodDao
 *   abstract fun userProfileDao(): UserProfileDao
 *   abstract fun userOpinionDao(): UserOpinionDao
 * }
 */
export class AppRoomDatabase {
  private static instance: AppRoomDatabase | null = null;
  private dbName = 'jyotirveda_panchanga_room.db';
  private dbVersion = 2;
  private dbPromise: Promise<IDBDatabase> | null = null;

  public panchangaDao!: IPanchangaDao;
  public monthlyPanchangDao!: IMonthlyPanchangDao;
  public eventReminderDao!: IEventReminderDao;
  public journalMoodDao!: IJournalMoodDao;
  public userProfileDao!: IUserProfileDao;
  public userOpinionDao: UserOpinionDao;

  private listeners: Set<() => void> = new Set();

  private constructor() {
    this.panchangaDao = new PanchangaDaoImpl(() => this.getDb());
    this.monthlyPanchangDao = new MonthlyPanchangDaoImpl(() => this.getDb());
    this.eventReminderDao = new EventReminderDaoImpl(() => this.getDb());
    this.journalMoodDao = new JournalMoodDaoImpl(() => this.getDb());
    this.userProfileDao = new UserProfileDaoImpl(() => this.getDb());
    this.userOpinionDao = new UserOpinionDao();
  }

  public static getInstance(): AppRoomDatabase {
    if (!AppRoomDatabase.instance) {
      AppRoomDatabase.instance = new AppRoomDatabase();
    }
    return AppRoomDatabase.instance;
  }

  public subscribe(callback: () => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  public notifyListeners() {
    this.listeners.forEach((cb) => {
      try {
        cb();
      } catch (err) {
        console.error('Listener notification error:', err);
      }
    });
  }

  private async getDb(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        reject(new Error('IndexedDB is not supported in this runtime environment.'));
        return;
      }

      const request = window.indexedDB.open(this.dbName, this.dbVersion);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Table 1: panchanga_records
        if (!db.objectStoreNames.contains('panchanga_records')) {
          const store = db.createObjectStore('panchanga_records', { keyPath: 'id' });
          store.createIndex('date_str', 'dateStr', { unique: false });
          store.createIndex('location', 'location', { unique: false });
        }

        // Table 2: event_reminders
        if (!db.objectStoreNames.contains('event_reminders')) {
          const store = db.createObjectStore('event_reminders', { keyPath: 'id' });
          store.createIndex('date_str', 'dateStr', { unique: false });
          store.createIndex('category', 'category', { unique: false });
        }

        // Table 3: journal_mood_entries
        if (!db.objectStoreNames.contains('journal_mood_entries')) {
          const store = db.createObjectStore('journal_mood_entries', { keyPath: 'id' });
          store.createIndex('date_str', 'dateStr', { unique: false });
          store.createIndex('mood', 'mood', { unique: false });
        }

        // Table 4: user_profiles
        if (!db.objectStoreNames.contains('user_profiles')) {
          db.createObjectStore('user_profiles', { keyPath: 'id' });
        }

        // Table 5: monthly_panchang_tables (IndexedDB Monthly Cache)
        if (!db.objectStoreNames.contains('monthly_panchang_tables')) {
          const monthStore = db.createObjectStore('monthly_panchang_tables', { keyPath: 'monthKey' });
          monthStore.createIndex('year_month', 'yearMonth', { unique: false });
          monthStore.createIndex('location', 'location', { unique: false });
        }
      };

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });

    return this.dbPromise;
  }

  /**
   * Initializes and seeds database with 60 days of Panchanga data centered on current date,
   * and pre-caches the current and adjacent monthly calendar tables in IndexedDB.
   */
  public async initializeDatabase(defaultProfile?: UserProfile): Promise<void> {
    await this.getDb();

    // Check if Panchanga records exist
    const count = await this.panchangaDao.count();
    if (count < 20) {
      console.log('Room DB: Seeding initial Panchanga records for 60 days...');
      const today = new Date();
      const entitiesToSeed = [];

      for (let i = -15; i <= 45; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        const dayModel = generateDailyPanchanga(d, defaultProfile?.location || 'Bengaluru, Karnataka');
        entitiesToSeed.push(this.panchangaDao.toEntity(dayModel));
      }

      await this.panchangaDao.insertAll(entitiesToSeed);
    }

    // Check user profile
    const existingProfile = await this.userProfileDao.getActiveProfile();
    if (!existingProfile && defaultProfile) {
      await this.userProfileDao.saveProfile(this.userProfileDao.toEntity(defaultProfile));
    }

    // Pre-cache current month table and adjacent months into IndexedDB
    const today = new Date();
    const loc = defaultProfile?.location || 'Bengaluru, Karnataka';
    const lat = defaultProfile?.latitude || 12.9716;
    const lng = defaultProfile?.longitude || 77.5946;
    try {
      await this.monthlyPanchangDao.getOrComputeMonth(today.getFullYear(), today.getMonth(), loc, lat, lng, this.panchangaDao);
      // Asynchronously pre-fetch adjacent months in background
      this.monthlyPanchangDao.prefetchAdjacentMonths(today.getFullYear(), today.getMonth(), loc, lat, lng, this.panchangaDao);
    } catch (_e) {
      // Non-blocking
    }

    // Seed sample event reminder if empty
    const allReminders = await this.eventReminderDao.getAll();
    if (allReminders.length === 0) {
      const in3Days = new Date(today);
      in3Days.setDate(today.getDate() + 3);
      const dateStr = `${in3Days.getFullYear()}-${String(in3Days.getMonth() + 1).padStart(2, '0')}-${String(in3Days.getDate()).padStart(2, '0')}`;

      await this.eventReminderDao.insert({
        id: 'initial_ekadashi_reminder',
        title: 'Upcoming Sacred Ekadashi Preparation',
        dateStr,
        tithiName: 'Shukla Ekadashi',
        category: 'vrat',
        notifyDaysBeforeJson: JSON.stringify([1, 3]),
        notes: 'Shopping for fruits, milk, and Tulasi leaves. 3-day fasting prep per priest instructions.',
        isCompleted: false,
        createdAt: Date.now(),
      });
    }

    this.notifyListeners();
  }
}
