import { PanchangaEntity } from './entities';
import { PanchangaDay } from '../../types/panchanga';

export interface IPanchangaDao {
  // @Query("SELECT * FROM panchanga_records WHERE id = :id")
  getById(id: string): Promise<PanchangaEntity | null>;

  // @Query("SELECT * FROM panchanga_records WHERE date_str = :dateStr AND location LIKE :location LIMIT 1")
  getByDate(dateStr: string, location: string): Promise<PanchangaEntity | null>;

  // @Query("SELECT * FROM panchanga_records WHERE date_str BETWEEN :startDate AND :endDate ORDER BY date_str ASC")
  getByDateRange(startDate: string, endDate: string): Promise<PanchangaEntity[]>;

  // @Query("SELECT * FROM panchanga_records ORDER BY date_str ASC")
  getAll(): Promise<PanchangaEntity[]>;

  // @Insert(onConflict = OnConflictStrategy.REPLACE)
  insert(entity: PanchangaEntity): Promise<void>;

  // @Insert(onConflict = OnConflictStrategy.REPLACE)
  insertAll(entities: PanchangaEntity[]): Promise<void>;

  // @Delete
  deleteById(id: string): Promise<void>;

  // @Query("SELECT COUNT(*) FROM panchanga_records")
  count(): Promise<number>;

  // Utility to convert domain model to Room entity
  toEntity(day: PanchangaDay): PanchangaEntity;

  // Utility to convert Room entity back to domain model
  toDomain(entity: PanchangaEntity): PanchangaDay;
}

export class PanchangaDaoImpl implements IPanchangaDao {
  private storeName = 'panchanga_records';
  private getDb: () => Promise<IDBDatabase>;

  constructor(getDb: () => Promise<IDBDatabase>) {
    this.getDb = getDb;
  }

  async getById(id: string): Promise<PanchangaEntity | null> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readonly');
      const store = tx.objectStore(this.storeName);
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async getByDate(dateStr: string, location: string): Promise<PanchangaEntity | null> {
    const locPrefix = location.split(',')[0].trim();
    const id = `${dateStr}_${locPrefix}`;
    const direct = await this.getById(id);
    if (direct) return direct;

    const all = await this.getAll();
    return all.find((item) => item.dateStr === dateStr) || null;
  }

  async getByDateRange(startDate: string, endDate: string): Promise<PanchangaEntity[]> {
    const all = await this.getAll();
    return all.filter((item) => item.dateStr >= startDate && item.dateStr <= endDate);
  }

  async getAll(): Promise<PanchangaEntity[]> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readonly');
      const store = tx.objectStore(this.storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async insert(entity: PanchangaEntity): Promise<void> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readwrite');
      const store = tx.objectStore(this.storeName);
      const req = store.put(entity);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  async insertAll(entities: PanchangaEntity[]): Promise<void> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readwrite');
      const store = tx.objectStore(this.storeName);
      entities.forEach((entity) => store.put(entity));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async deleteById(id: string): Promise<void> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readwrite');
      const store = tx.objectStore(this.storeName);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  async count(): Promise<number> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readonly');
      const store = tx.objectStore(this.storeName);
      const req = store.count();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  toEntity(day: PanchangaDay): PanchangaEntity {
    return {
      id: day.id,
      dateStr: day.dateStr,
      location: day.location,
      sunrise: day.sunrise,
      sunset: day.sunset,
      moonrise: day.moonrise,
      moonset: day.moonset,
      sunSign: day.sunSign,
      moonSign: day.moonSign,
      ayanamsha: day.ayanamsha,
      samvat: day.samvat,
      masa: day.masa,
      vara: day.vara,
      varaKannada: day.varaKannada,
      tithiJson: JSON.stringify(day.tithi),
      nakshatraJson: JSON.stringify(day.nakshatra),
      yogaJson: JSON.stringify(day.yoga),
      karanaJson: JSON.stringify(day.karana),
      shubhaTimingsJson: JSON.stringify(day.shubhaTimings),
      ashubhaTimingsJson: JSON.stringify(day.ashubhaTimings),
      choghadiyaJson: JSON.stringify(day.dayChoghadiya),
      specialEventsJson: JSON.stringify(day.specialEvents),
      businessSuitabilityJson: JSON.stringify(day.businessSuitability),
      marriageSuitabilityJson: JSON.stringify(day.marriageSuitability),
      generalGuidanceJson: JSON.stringify(day.generalGuidance),
      udupiExtrasJson: JSON.stringify({
        durMuhurtas: day.durMuhurtas,
        gowriDay: day.gowriDay,
        gowriNight: day.gowriNight,
        horaSchedule: day.horaSchedule,
        agniVasa: day.agniVasa,
        chandraVasa: day.chandraVasa,
        dishaShoola: day.dishaShoola,
        rahukalaVasa: day.rahukalaVasa,
        chandrashtamaRashi: day.chandrashtamaRashi,
        chandrashtamaPadas: day.chandrashtamaPadas,
        hasSarvarthaSiddhi: day.hasSarvarthaSiddhi,
        dravidaSolarDay: day.dravidaSolarDay,
      }),
      cachedAt: Date.now(),
    };
  }

  toDomain(entity: PanchangaEntity): PanchangaDay {
    const udupiExtras = entity.udupiExtrasJson
      ? JSON.parse(entity.udupiExtrasJson)
      : {};
    return {
      id: entity.id,
      dateStr: entity.dateStr,
      location: entity.location,
      sunrise: entity.sunrise,
      sunset: entity.sunset,
      moonrise: entity.moonrise,
      moonset: entity.moonset,
      sunSign: entity.sunSign,
      moonSign: entity.moonSign,
      ayanamsha: (entity.ayanamsha as 'Lahiri' | 'Raman') || 'Lahiri',
      samvat: entity.samvat,
      masa: entity.masa,
      vara: entity.vara,
      varaKannada: entity.varaKannada,
      tithi: JSON.parse(entity.tithiJson),
      nakshatra: JSON.parse(entity.nakshatraJson),
      yoga: JSON.parse(entity.yogaJson),
      karana: JSON.parse(entity.karanaJson),
      shubhaTimings: JSON.parse(entity.shubhaTimingsJson),
      ashubhaTimings: JSON.parse(entity.ashubhaTimingsJson),
      dayChoghadiya: JSON.parse(entity.choghadiyaJson || '[]'),
      specialEvents: JSON.parse(entity.specialEventsJson || '[]'),
      businessSuitability: JSON.parse(entity.businessSuitabilityJson || '{}'),
      marriageSuitability: JSON.parse(entity.marriageSuitabilityJson || '{}'),
      generalGuidance: JSON.parse(entity.generalGuidanceJson || '{}'),
      ...udupiExtras,
    };
  }
}
