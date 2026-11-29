/**
 * Real Android Room Database Architecture in Kotlin
 * Ready to drop into an Android Studio project (app/src/main/java/...)
 */

export const KOTLIN_ROOM_ENTITY = `package com.jyotirveda.panchanga.data.local.entity

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.Index
import androidx.room.PrimaryKey

/**
 * Room Database Entity representing a single day's Panchanga record.
 * Stores Tithi, Nakshatra, Yoga, Karana, and context-aware auspicious timings.
 */
@Entity(
    tableName = "panchanga_records",
    indices = [
        Index(value = ["date_str", "location"], unique = true),
        Index(value = ["date_str"])
    ]
)
data class PanchangaEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String, // e.g. "2026-09-30_Bengaluru"

    @ColumnInfo(name = "date_str")
    val dateStr: String, // ISO date "YYYY-MM-DD"

    @ColumnInfo(name = "location")
    val location: String,

    @ColumnInfo(name = "sunrise")
    val sunrise: String,

    @ColumnInfo(name = "sunset")
    val sunset: String,

    @ColumnInfo(name = "moonrise")
    val moonrise: String,

    @ColumnInfo(name = "moonset")
    val moonset: String,

    @ColumnInfo(name = "sun_sign")
    val sunSign: String,

    @ColumnInfo(name = "moon_sign")
    val moonSign: String,

    @ColumnInfo(name = "ayanamsha")
    val ayanamsha: String = "Lahiri",

    @ColumnInfo(name = "samvat")
    val samvat: String,

    @ColumnInfo(name = "masa")
    val masa: String,

    @ColumnInfo(name = "vara")
    val vara: String,

    @ColumnInfo(name = "vara_kannada")
    val varaKannada: String,

    // The Five Limbs (Panchanga) stored via TypeConverters or JSON
    @ColumnInfo(name = "tithi_json")
    val tithiJson: String,

    @ColumnInfo(name = "nakshatra_json")
    val nakshatraJson: String,

    @ColumnInfo(name = "yoga_json")
    val yogaJson: String,

    @ColumnInfo(name = "karana_json")
    val karanaJson: String,

    // Auspicious and Inauspicious Timings
    @ColumnInfo(name = "shubha_timings_json")
    val shubhaTimingsJson: String,

    @ColumnInfo(name = "ashubha_timings_json")
    val ashubhaTimingsJson: String,

    @ColumnInfo(name = "choghadiya_json")
    val choghadiyaJson: String,

    @ColumnInfo(name = "special_events_json")
    val specialEventsJson: String,

    // Personalized Context-Aware Role Profiles
    @ColumnInfo(name = "business_suitability_json")
    val businessSuitabilityJson: String,

    @ColumnInfo(name = "marriage_suitability_json")
    val marriageSuitabilityJson: String,

    @ColumnInfo(name = "general_guidance_json")
    val generalGuidanceJson: String,

    @ColumnInfo(name = "cached_at")
    val cachedAt: Long = System.currentTimeMillis()
)
`;

export const KOTLIN_ROOM_DAO = `package com.jyotirveda.panchanga.data.local.dao

import androidx.room.*
import com.jyotirveda.panchanga.data.local.entity.PanchangaEntity
import kotlinx.coroutines.flow.Flow

/**
 * Data Access Object (DAO) for querying, inserting, and caching Panchanga data.
 * Supports reactive Kotlin Coroutines Flow and direct suspend functions.
 */
@Dao
interface PanchangaDao {

    @Query("SELECT * FROM panchanga_records WHERE id = :id LIMIT 1")
    suspend fun getById(id: String): PanchangaEntity?

    @Query("SELECT * FROM panchanga_records WHERE date_str = :dateStr AND location LIKE '%' || :location || '%' LIMIT 1")
    suspend fun getByDate(dateStr: String, location: String): PanchangaEntity?

    @Query("SELECT * FROM panchanga_records WHERE date_str = :dateStr AND location LIKE '%' || :location || '%' LIMIT 1")
    fun observeByDate(dateStr: String, location: String): Flow<PanchangaEntity?>

    @Query("SELECT * FROM panchanga_records WHERE date_str BETWEEN :startDate AND :endDate ORDER BY date_str ASC")
    suspend fun getByDateRange(startDate: String, endDate: String): List<PanchangaEntity>

    @Query("SELECT * FROM panchanga_records WHERE date_str BETWEEN :startDate AND :endDate ORDER BY date_str ASC")
    fun observeByDateRange(startDate: String, endDate: String): Flow<List<PanchangaEntity>>

    @Query("SELECT * FROM panchanga_records ORDER BY date_str ASC")
    fun getAllRecords(): Flow<List<PanchangaEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertPanchang(entity: PanchangaEntity): Long

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(entities: List<PanchangaEntity>)

    @Update
    suspend fun update(entity: PanchangaEntity)

    @Delete
    suspend fun delete(entity: PanchangaEntity)

    @Query("DELETE FROM panchanga_records WHERE date_str < :cutoffDate")
    suspend fun deleteOldCache(cutoffDate: String): Int

    @Query("SELECT COUNT(*) FROM panchanga_records")
    suspend fun getRecordCount(): Int
}
`;

export const KOTLIN_ROOM_DATABASE = `package com.jyotirveda.panchanga.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.TypeConverters
import com.jyotirveda.panchanga.data.local.dao.PanchangaDao
import com.jyotirveda.panchanga.data.local.dao.EventReminderDao
import com.jyotirveda.panchanga.data.local.dao.JournalMoodDao
import com.jyotirveda.panchanga.data.local.entity.PanchangaEntity
import com.jyotirveda.panchanga.data.local.entity.EventReminderEntity
import com.jyotirveda.panchanga.data.local.entity.JournalMoodEntity
import com.jyotirveda.panchanga.data.local.entity.UserProfileEntity

@Database(
    entities = [
        PanchangaEntity::class,
        EventReminderEntity::class,
        JournalMoodEntity::class,
        UserProfileEntity::class
    ],
    version = 1,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {

    abstract fun panchangaDao(): PanchangaDao
    abstract fun eventReminderDao(): EventReminderDao
    abstract fun journalMoodDao(): JournalMoodDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getDatabase(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "jyotirveda_panchanga_database"
                )
                .fallbackToDestructiveMigration()
                .build()
                INSTANCE = instance
                instance
            }
        }
    }
}
`;
