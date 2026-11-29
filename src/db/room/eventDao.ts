import { EventReminderEntity } from './entities';
import { EventReminder } from '../../types/panchanga';

export interface IEventReminderDao {
  // @Query("SELECT * FROM event_reminders ORDER BY date_str ASC")
  getAll(): Promise<EventReminderEntity[]>;

  // @Query("SELECT * FROM event_reminders WHERE date_str = :dateStr")
  getByDate(dateStr: string): Promise<EventReminderEntity[]>;

  // @Query("SELECT * FROM event_reminders WHERE category = :category")
  getByCategory(category: string): Promise<EventReminderEntity[]>;

  // @Query("SELECT * FROM event_reminders WHERE id = :id")
  getById(id: string): Promise<EventReminderEntity | null>;

  // @Insert(onConflict = OnConflictStrategy.REPLACE)
  insert(entity: EventReminderEntity): Promise<void>;

  // @Delete
  delete(id: string): Promise<void>;

  // @Update
  update(entity: EventReminderEntity): Promise<void>;

  toEntity(reminder: EventReminder): EventReminderEntity;
  toDomain(entity: EventReminderEntity): EventReminder;
}

export class EventReminderDaoImpl implements IEventReminderDao {
  private storeName = 'event_reminders';
  private getDb: () => Promise<IDBDatabase>;

  constructor(getDb: () => Promise<IDBDatabase>) {
    this.getDb = getDb;
  }

  async getAll(): Promise<EventReminderEntity[]> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readonly');
      const store = tx.objectStore(this.storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async getByDate(dateStr: string): Promise<EventReminderEntity[]> {
    const all = await this.getAll();
    return all.filter((item) => item.dateStr === dateStr);
  }

  async getByCategory(category: string): Promise<EventReminderEntity[]> {
    const all = await this.getAll();
    return all.filter((item) => item.category === category);
  }

  async getById(id: string): Promise<EventReminderEntity | null> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readonly');
      const store = tx.objectStore(this.storeName);
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async insert(entity: EventReminderEntity): Promise<void> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readwrite');
      const store = tx.objectStore(this.storeName);
      const req = store.put(entity);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  async update(entity: EventReminderEntity): Promise<void> {
    return this.insert(entity);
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

  toEntity(reminder: EventReminder): EventReminderEntity {
    return {
      id: reminder.id,
      title: reminder.title,
      dateStr: reminder.dateStr,
      tithiName: reminder.tithiName,
      category: reminder.category,
      notifyDaysBeforeJson: JSON.stringify(reminder.notifyDaysBefore || [1, 3]),
      notes: reminder.notes,
      isCompleted: reminder.isCompleted,
      createdAt: reminder.createdAt ? new Date(reminder.createdAt).getTime() : Date.now(),
    };
  }

  toDomain(entity: EventReminderEntity): EventReminder {
    return {
      id: entity.id,
      title: entity.title,
      dateStr: entity.dateStr,
      tithiName: entity.tithiName,
      category: entity.category,
      notifyDaysBefore: JSON.parse(entity.notifyDaysBeforeJson || '[1]'),
      notes: entity.notes,
      isCompleted: entity.isCompleted,
      createdAt: new Date(entity.createdAt).toISOString(),
    };
  }
}
