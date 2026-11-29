import { JournalMoodEntity } from './entities';
import { JournalEntry, MoodType, UserRole } from '../../types/panchanga';

export interface IJournalMoodDao {
  // @Query("SELECT * FROM journal_mood_entries ORDER BY createdAt DESC")
  getAll(): Promise<JournalMoodEntity[]>;

  // @Query("SELECT * FROM journal_mood_entries WHERE dateStr = :dateStr")
  getByDate(dateStr: string): Promise<JournalMoodEntity[]>;

  // @Query("SELECT * FROM journal_mood_entries WHERE mood = :mood")
  getByMood(mood: string): Promise<JournalMoodEntity[]>;

  // @Insert(onConflict = OnConflictStrategy.REPLACE)
  insert(entity: JournalMoodEntity): Promise<void>;

  // @Delete
  delete(id: string): Promise<void>;

  toEntity(entry: JournalEntry): JournalMoodEntity;
  toDomain(entity: JournalMoodEntity): JournalEntry;
}

export class JournalMoodDaoImpl implements IJournalMoodDao {
  private storeName = 'journal_mood_entries';
  private getDb: () => Promise<IDBDatabase>;

  constructor(getDb: () => Promise<IDBDatabase>) {
    this.getDb = getDb;
  }

  async getAll(): Promise<JournalMoodEntity[]> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readonly');
      const store = tx.objectStore(this.storeName);
      const req = store.getAll();
      req.onsuccess = () => {
        const sorted = (req.result || []).sort((a, b) => b.createdAt - a.createdAt);
        resolve(sorted);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async getByDate(dateStr: string): Promise<JournalMoodEntity[]> {
    const all = await this.getAll();
    return all.filter((e) => e.dateStr === dateStr);
  }

  async getByMood(mood: string): Promise<JournalMoodEntity[]> {
    const all = await this.getAll();
    return all.filter((e) => e.mood === mood);
  }

  async insert(entity: JournalMoodEntity): Promise<void> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readwrite');
      const store = tx.objectStore(this.storeName);
      const req = store.put(entity);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  async delete(id: string): Promise<void> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readwrite');
      const store = tx.objectStore(this.storeName);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  toEntity(entry: JournalEntry): JournalMoodEntity {
    return {
      id: entry.id,
      dateStr: entry.dateStr,
      createdAt: entry.createdAt ? new Date(entry.createdAt).getTime() : Date.now(),
      mood: entry.mood,
      role: entry.role,
      nakshatraName: entry.nakshatraName,
      tithiName: entry.tithiName,
      astrologicalTheme: entry.astrologicalTheme,
      promptUsed: entry.promptUsed,
      content: entry.content,
      vedicMantra: entry.vedicMantra,
      actionTaken: entry.actionTaken,
      aiSuggestedRitual: entry.aiSuggestedRitual,
    };
  }

  toDomain(entity: JournalMoodEntity): JournalEntry {
    return {
      id: entity.id,
      dateStr: entity.dateStr,
      createdAt: new Date(entity.createdAt).toISOString(),
      mood: entity.mood as MoodType,
      role: entity.role as UserRole,
      nakshatraName: entity.nakshatraName,
      tithiName: entity.tithiName,
      astrologicalTheme: entity.astrologicalTheme,
      promptUsed: entity.promptUsed,
      content: entity.content,
      vedicMantra: entity.vedicMantra,
      actionTaken: entity.actionTaken,
      aiSuggestedRitual: entity.aiSuggestedRitual,
    };
  }
}
