import { MonthlyPanchangTableEntity } from './entities';
import { PanchangaDay } from '../../types/panchanga';
import { generateMonthlyCalendarGrid } from '../../utils/panchangaEngine';
import { IPanchangaDao } from './panchangaDao';

export interface CalendarGridDay {
  date: Date;
  isCurrentMonth: boolean;
  panchang: PanchangaDay;
}

export interface CachedMonthPanchangResult {
  days: CalendarGridDay[];
  isFromCache: boolean;
  cachedAt: number;
  monthKey: string;
}

export function makeMonthKey(year: number, month: number, location: string): string {
  const sanitizedLoc = (location || 'Default').replace(/[^a-zA-Z0-9]/g, '_');
  return `month_${year}_${String(month + 1).padStart(2, '0')}_${sanitizedLoc}`;
}

export interface IMonthlyPanchangDao {
  // @Query("SELECT * FROM monthly_panchang_tables WHERE month_key = :monthKey")
  getByMonthKey(monthKey: string): Promise<MonthlyPanchangTableEntity | null>;

  // @Query("SELECT * FROM monthly_panchang_tables WHERE year = :year AND month = :month AND location = :location")
  getByYearMonth(year: number, month: number, location: string): Promise<MonthlyPanchangTableEntity | null>;

  // @Insert(onConflict = OnConflictStrategy.REPLACE)
  save(entity: MonthlyPanchangTableEntity): Promise<void>;

  // @Delete
  deleteByMonthKey(monthKey: string): Promise<void>;

  // @Query("SELECT * FROM monthly_panchang_tables ORDER BY year_month ASC")
  getAll(): Promise<MonthlyPanchangTableEntity[]>;

  // @Query("SELECT COUNT(*) FROM monthly_panchang_tables")
  count(): Promise<number>;

  // @Query("DELETE FROM monthly_panchang_tables")
  clearAll(): Promise<void>;

  // Main high-level computation & IndexedDB caching
  getOrComputeMonth(
    year: number,
    month: number,
    location: string,
    latitude?: number,
    longitude?: number,
    panchangaDao?: IPanchangaDao
  ): Promise<CachedMonthPanchangResult>;

  // Background pre-fetching for adjacent months (next and previous)
  prefetchAdjacentMonths(
    year: number,
    month: number,
    location: string,
    latitude?: number,
    longitude?: number,
    panchangaDao?: IPanchangaDao
  ): Promise<void>;
}

export class MonthlyPanchangDaoImpl implements IMonthlyPanchangDao {
  private storeName = 'monthly_panchang_tables';
  private getDb: () => Promise<IDBDatabase>;

  constructor(getDb: () => Promise<IDBDatabase>) {
    this.getDb = getDb;
  }

  private isStoreAvailable(db: IDBDatabase): boolean {
    return db.objectStoreNames.contains(this.storeName);
  }

  async getByMonthKey(monthKey: string): Promise<MonthlyPanchangTableEntity | null> {
    const db = await this.getDb();
    if (!this.isStoreAvailable(db)) return null;

    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction(this.storeName, 'readonly');
        const store = tx.objectStore(this.storeName);
        const req = store.get(monthKey);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      } catch (e) {
        resolve(null);
      }
    });
  }

  async getByYearMonth(year: number, month: number, location: string): Promise<MonthlyPanchangTableEntity | null> {
    const key = makeMonthKey(year, month, location);
    return this.getByMonthKey(key);
  }

  async save(entity: MonthlyPanchangTableEntity): Promise<void> {
    const db = await this.getDb();
    if (!this.isStoreAvailable(db)) return;

    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction(this.storeName, 'readwrite');
        const store = tx.objectStore(this.storeName);
        const req = store.put(entity);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      } catch (e) {
        resolve();
      }
    });
  }

  async deleteByMonthKey(monthKey: string): Promise<void> {
    const db = await this.getDb();
    if (!this.isStoreAvailable(db)) return;

    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction(this.storeName, 'readwrite');
        const store = tx.objectStore(this.storeName);
        const req = store.delete(monthKey);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      } catch (e) {
        resolve();
      }
    });
  }

  async getAll(): Promise<MonthlyPanchangTableEntity[]> {
    const db = await this.getDb();
    if (!this.isStoreAvailable(db)) return [];

    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction(this.storeName, 'readonly');
        const store = tx.objectStore(this.storeName);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      } catch (e) {
        resolve([]);
      }
    });
  }

  async count(): Promise<number> {
    const db = await this.getDb();
    if (!this.isStoreAvailable(db)) return 0;

    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction(this.storeName, 'readonly');
        const store = tx.objectStore(this.storeName);
        const req = store.count();
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      } catch (e) {
        resolve(0);
      }
    });
  }

  async clearAll(): Promise<void> {
    const db = await this.getDb();
    if (!this.isStoreAvailable(db)) return;

    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction(this.storeName, 'readwrite');
        const store = tx.objectStore(this.storeName);
        const req = store.clear();
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      } catch (e) {
        resolve();
      }
    });
  }

  /**
   * Checks IndexedDB first. If present, returns cached month data instantly without calculation.
   * If not present, computes the calendar month grid and caches it in local IndexedDB.
   */
  async getOrComputeMonth(
    year: number,
    month: number,
    location: string,
    latitude = 12.9716,
    longitude = 77.5946,
    panchangaDao?: IPanchangaDao
  ): Promise<CachedMonthPanchangResult> {
    const monthKey = makeMonthKey(year, month, location);

    // 1. Check local IndexedDB first
    try {
      const cached = await this.getByMonthKey(monthKey);
      if (cached && cached.daysJson) {
        const parsed: Array<{ dateIso: string; isCurrentMonth: boolean; panchang: PanchangaDay }> = JSON.parse(cached.daysJson);
        const days: CalendarGridDay[] = parsed.map((item) => {
          // Reconstruct Date from canonical YYYY-MM-DD at local noon (12:00:00) so leap days (Feb 29)
          // and weekday indices never shift when opened across different international timezones
          const parts = (item.panchang?.dateStr || '').split('-').map(Number);
          const safeDate =
            parts.length === 3 && !parts.some(Number.isNaN)
              ? new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0)
              : new Date(item.dateIso);
          return {
            date: safeDate,
            isCurrentMonth: item.isCurrentMonth,
            panchang: item.panchang,
          };
        });

        return {
          days,
          isFromCache: true,
          cachedAt: cached.cachedAt,
          monthKey,
        };
      }
    } catch (_e) {
      // Continue to computation if IndexedDB read encounters transient issue
    }

    // 2. Compute the complete calendar grid for this month (leap-year & international timezone aware)
    const days: CalendarGridDay[] = generateMonthlyCalendarGrid(
      year,
      month,
      location,
      latitude,
      longitude
    );
    const serializableDays: Array<{ dateIso: string; isCurrentMonth: boolean; panchang: PanchangaDay }> = [];
    const dayEntitiesToPersist = [];

    for (const cell of days) {
      serializableDays.push({
        dateIso: cell.date.toISOString(),
        isCurrentMonth: cell.isCurrentMonth,
        panchang: cell.panchang,
      });
      if (panchangaDao) {
        dayEntitiesToPersist.push(panchangaDao.toEntity(cell.panchang));
      }
    }

    const now = Date.now();
    const monthEntity: MonthlyPanchangTableEntity = {
      monthKey,
      year,
      month,
      yearMonth: `${year}-${String(month + 1).padStart(2, '0')}`,
      location,
      latitude,
      longitude,
      totalDays: days.length,
      daysJson: JSON.stringify(serializableDays),
      cachedAt: now,
    };

    // 3. Persist to local IndexedDB for instant offline access
    try {
      await this.save(monthEntity);
      if (panchangaDao && dayEntitiesToPersist.length > 0) {
        await panchangaDao.insertAll(dayEntitiesToPersist);
      }
    } catch (_saveErr) {
      // Non-blocking save
    }

    return {
      days,
      isFromCache: false,
      cachedAt: now,
      monthKey,
    };
  }

  /**
   * Pre-fetches and caches adjacent months into IndexedDB in the background.
   */
  async prefetchAdjacentMonths(
    year: number,
    month: number,
    location: string,
    latitude = 12.9716,
    longitude = 77.5946,
    panchangaDao?: IPanchangaDao
  ): Promise<void> {
    const nextDate = new Date(year, month + 1, 1);
    const prevDate = new Date(year, month - 1, 1);

    const targets = [
      { y: nextDate.getFullYear(), m: nextDate.getMonth() },
      { y: prevDate.getFullYear(), m: prevDate.getMonth() },
    ];

    for (const target of targets) {
      const key = makeMonthKey(target.y, target.m, location);
      try {
        const exists = await this.getByMonthKey(key);
        if (!exists) {
          await this.getOrComputeMonth(target.y, target.m, location, latitude, longitude, panchangaDao);
        }
      } catch (_e) {
        // Background task ignore
      }
    }
  }
}
