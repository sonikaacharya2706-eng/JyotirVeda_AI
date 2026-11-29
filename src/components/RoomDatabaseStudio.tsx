import React, { useState, useEffect } from 'react';
import {
  Database,
  Code2,
  Table,
  Terminal,
  Copy,
  Check,
  Download,
  RefreshCw,
  Search,
  Layers,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { AppRoomDatabase } from '../db/room/AppDatabase';
import {
  PanchangaEntity,
  EventReminderEntity,
  JournalMoodEntity,
  UserOpinionEntity,
  MonthlyPanchangTableEntity,
} from '../db/room/entities';
import { KOTLIN_ROOM_ENTITY, KOTLIN_ROOM_DAO, KOTLIN_ROOM_DATABASE } from '../db/room/kotlinCode';

export const RoomDatabaseStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'inspector' | 'query_console' | 'kotlin_source'>('inspector');
  const [activeTable, setActiveTable] = useState<'panchanga' | 'monthly_tables' | 'events' | 'journal' | 'opinions'>('monthly_tables');
  const [activeKotlinTab, setActiveKotlinTab] = useState<'entity' | 'dao' | 'database'>('entity');
  
  const [panchangaRecords, setPanchangaRecords] = useState<PanchangaEntity[]>([]);
  const [monthlyRecords, setMonthlyRecords] = useState<MonthlyPanchangTableEntity[]>([]);
  const [eventRecords, setEventRecords] = useState<EventReminderEntity[]>([]);
  const [journalRecords, setJournalRecords] = useState<JournalMoodEntity[]>([]);
  const [opinionRecords, setOpinionRecords] = useState<UserOpinionEntity[]>([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Query Console State
  const [consoleQuery, setConsoleQuery] = useState<'getByDate' | 'getByDateRange' | 'getAll' | 'getReminders' | 'getMoodLogs'>('getByDate');
  const [testDate, setTestDate] = useState(new Date().toISOString().split('T')[0]);
  const [queryResultJson, setQueryResultJson] = useState<string>('');

  const roomDb = AppRoomDatabase.getInstance();

  const loadData = async () => {
    setLoading(true);
    try {
      const pRecords = await roomDb.panchangaDao.getAll();
      const mRecords = await roomDb.monthlyPanchangDao.getAll();
      const eRecords = await roomDb.eventReminderDao.getAll();
      const jRecords = await roomDb.journalMoodDao.getAll();
      const oRecords = await roomDb.userOpinionDao.getAll();
      setPanchangaRecords(pRecords);
      setMonthlyRecords(mRecords);
      setEventRecords(eRecords);
      setJournalRecords(jRecords);
      setOpinionRecords(oRecords);
    } catch (_err) {
      // Ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const unsubscribe = roomDb.subscribe(loadData);
    return () => unsubscribe();
  }, []);

  const executeDaoQuery = async () => {
    try {
      if (consoleQuery === 'getByDate') {
        const result = await roomDb.panchangaDao.getByDate(testDate, 'Bengaluru');
        setQueryResultJson(JSON.stringify(result, null, 2));
      } else if (consoleQuery === 'getByDateRange') {
        const end = new Date(testDate);
        end.setDate(end.getDate() + 7);
        const endStr = end.toISOString().split('T')[0];
        const result = await roomDb.panchangaDao.getByDateRange(testDate, endStr);
        setQueryResultJson(JSON.stringify(result, null, 2));
      } else if (consoleQuery === 'getAll') {
        const result = await roomDb.panchangaDao.getAll();
        setQueryResultJson(JSON.stringify(result.slice(0, 5), null, 2) + `\n// ... Total ${result.length} records in Room database`);
      } else if (consoleQuery === 'getReminders') {
        const result = await roomDb.eventReminderDao.getAll();
        setQueryResultJson(JSON.stringify(result, null, 2));
      } else if (consoleQuery === 'getMoodLogs') {
        const result = await roomDb.journalMoodDao.getAll();
        setQueryResultJson(JSON.stringify(result, null, 2));
      }
    } catch (err) {
      setQueryResultJson(String(err));
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCode = (fileName: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-stone-200 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 uppercase tracking-wider mb-1">
              <Database className="w-4 h-4" />
              <span>Room Database Entity &amp; DAO Architecture</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 tracking-tight">
              Local Room Persistence &amp; Kotlin Source
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Production Room architecture storing Tithi, Nakshatra, Yoga, and Auspicious timings with reactive queries, offline caching, and Android Kotlin DAO exports.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              disabled={loading}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Tables</span>
            </button>
          </div>
        </div>

        {/* Live Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-5 pt-5 border-t border-stone-100">
          <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">Cached Months</span>
            <div className="text-xl font-bold font-mono text-emerald-900 mt-0.5">{monthlyRecords.length}</div>
            <span className="text-[10px] text-emerald-700">monthly_panchang_tables</span>
          </div>

          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">Panchang Days</span>
            <div className="text-xl font-bold font-mono text-stone-900 mt-0.5">{panchangaRecords.length}</div>
            <span className="text-[10px] text-stone-500">panchanga_records</span>
          </div>

          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">Event Reminders</span>
            <div className="text-xl font-bold font-mono text-amber-800 mt-0.5">{eventRecords.length}</div>
            <span className="text-[10px] text-stone-500">event_reminders</span>
          </div>

          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">Journal Mood Logs</span>
            <div className="text-xl font-bold font-mono text-indigo-800 mt-0.5">{journalRecords.length}</div>
            <span className="text-[10px] text-stone-500">journal_mood_entries</span>
          </div>

          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">DB Schema Version</span>
            <div className="text-xl font-bold font-mono text-emerald-800 mt-0.5">v2.0</div>
            <span className="text-[10px] text-stone-500">IndexedDB Offline</span>
          </div>
        </div>
      </div>

      {/* Main Studio Tabs */}
      <div className="flex border-b border-stone-200 bg-white rounded-t-2xl px-5 pt-2">
        <button
          onClick={() => setActiveTab('inspector')}
          className={`py-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'inspector'
              ? 'border-amber-600 text-amber-900'
              : 'border-transparent text-stone-500 hover:text-stone-900'
          }`}
        >
          <Table className="w-4 h-4" />
          <span>Live Database Browser</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('query_console');
            executeDaoQuery();
          }}
          className={`py-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'query_console'
              ? 'border-amber-600 text-amber-900'
              : 'border-transparent text-stone-500 hover:text-stone-900'
          }`}
        >
          <Terminal className="w-4 h-4" />
          <span>Interactive DAO Query Console</span>
        </button>

        <button
          onClick={() => setActiveTab('kotlin_source')}
          className={`py-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'kotlin_source'
              ? 'border-amber-600 text-amber-900'
              : 'border-transparent text-stone-500 hover:text-stone-900'
          }`}
        >
          <Code2 className="w-4 h-4" />
          <span>Android Kotlin Room Code</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-mono">Kotlin</span>
        </button>
      </div>

      {/* TAB 1: LIVE TABLE BROWSER */}
      {activeTab === 'inspector' && (
        <div className="bg-white rounded-b-2xl p-5 sm:p-6 border border-t-0 border-stone-200 space-y-4 shadow-xs">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider">Select Table:</span>
              <button
                onClick={() => setActiveTable('monthly_tables')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  activeTable === 'monthly_tables' ? 'bg-emerald-600 text-white' : 'bg-stone-100 text-stone-700'
                }`}
              >
                monthly_panchang_tables ({monthlyRecords.length})
              </button>
              <button
                onClick={() => setActiveTable('panchanga')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  activeTable === 'panchanga' ? 'bg-amber-600 text-white' : 'bg-stone-100 text-stone-700'
                }`}
              >
                panchanga_records ({panchangaRecords.length})
              </button>
              <button
                onClick={() => setActiveTable('events')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  activeTable === 'events' ? 'bg-amber-600 text-white' : 'bg-stone-100 text-stone-700'
                }`}
              >
                event_reminders ({eventRecords.length})
              </button>
              <button
                onClick={() => setActiveTable('journal')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  activeTable === 'journal' ? 'bg-amber-600 text-white' : 'bg-stone-100 text-stone-700'
                }`}
              >
                journal_mood_entries ({journalRecords.length})
              </button>
              <button
                onClick={() => setActiveTable('opinions')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  activeTable === 'opinions' ? 'bg-amber-600 text-white' : 'bg-stone-100 text-stone-700'
                }`}
              >
                user_opinions ({opinionRecords.length})
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-stone-200">
            {activeTable === 'monthly_tables' && (
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="p-3">Primary Key (monthKey)</th>
                    <th className="p-3">Year-Month</th>
                    <th className="p-3">Location</th>
                    <th className="p-3">Grid Cells</th>
                    <th className="p-3">Cached Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 font-sans">
                  {monthlyRecords.map((row) => (
                    <tr key={row.monthKey} className="hover:bg-emerald-50/40">
                      <td className="p-3 font-mono text-stone-600 font-semibold">{row.monthKey}</td>
                      <td className="p-3 font-bold text-stone-900">{row.yearMonth}</td>
                      <td className="p-3 text-stone-700">{row.location}</td>
                      <td className="p-3 font-mono text-emerald-700 font-bold">{row.totalDays} days</td>
                      <td className="p-3 text-stone-500">{new Date(row.cachedAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTable === 'panchanga' && (
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="p-3">Primary Key (id)</th>
                    <th className="p-3">Date (date_str)</th>
                    <th className="p-3">Vara</th>
                    <th className="p-3">Tithi (JSON)</th>
                    <th className="p-3">Nakshatra (JSON)</th>
                    <th className="p-3">Yoga</th>
                    <th className="p-3">Karana</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 font-sans">
                  {panchangaRecords.slice(0, 15).map((row) => {
                    const tithi = JSON.parse(row.tithiJson || '{}');
                    const nakshatra = JSON.parse(row.nakshatraJson || '{}');
                    const yoga = JSON.parse(row.yogaJson || '{}');
                    const karana = JSON.parse(row.karanaJson || '{}');

                    return (
                      <tr key={row.id} className="hover:bg-amber-50/40">
                        <td className="p-3 font-mono text-stone-500 font-semibold">{row.id}</td>
                        <td className="p-3 font-bold text-stone-900">{row.dateStr}</td>
                        <td className="p-3 text-stone-700">{row.vara}</td>
                        <td className="p-3">
                          <span className="font-semibold text-amber-900">{tithi.name}</span>
                          <span className="text-[10px] text-stone-400 block">ends: {tithi.endTime}</span>
                        </td>
                        <td className="p-3">
                          <span className="font-semibold text-stone-800">{nakshatra.name}</span>
                          <span className="text-[10px] text-stone-400 block">pada {nakshatra.pada}</span>
                        </td>
                        <td className="p-3 text-stone-600">{yoga.name}</td>
                        <td className="p-3 text-stone-600">{karana.name}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {activeTable === 'events' && (
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="p-3">ID</th>
                    <th className="p-3">Title</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Alerts</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 font-sans">
                  {eventRecords.map((row) => (
                    <tr key={row.id} className="hover:bg-stone-50">
                      <td className="p-3 font-mono text-stone-500">{row.id}</td>
                      <td className="p-3 font-bold text-stone-900">{row.title}</td>
                      <td className="p-3 font-mono text-stone-700">{row.dateStr}</td>
                      <td className="p-3 uppercase text-[10px] font-semibold text-stone-600">{row.category}</td>
                      <td className="p-3 text-stone-500 font-mono text-[11px]">{row.notifyDaysBeforeJson}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${row.isCompleted ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                          {row.isCompleted ? 'Completed' : 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTable === 'journal' && (
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="p-3">ID</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Mood</th>
                    <th className="p-3">Nakshatra</th>
                    <th className="p-3">Reflection Content</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 font-sans">
                  {journalRecords.map((row) => (
                    <tr key={row.id} className="hover:bg-stone-50">
                      <td className="p-3 font-mono text-stone-500">{row.id}</td>
                      <td className="p-3 font-mono font-bold text-stone-900">{row.dateStr}</td>
                      <td className="p-3 font-semibold text-amber-800 capitalize">{row.mood}</td>
                      <td className="p-3 text-stone-700">{row.nakshatraName}</td>
                      <td className="p-3 text-stone-600 max-w-xs truncate">{row.content}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTable === 'opinions' && (
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="p-3">ID</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Sentiment</th>
                    <th className="p-3">Feature Context</th>
                    <th className="p-3">Comment / Learning</th>
                    <th className="p-3">Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 font-sans">
                  {opinionRecords.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-stone-400">
                        No user opinions recorded yet. Give thumbs up/down on AI advice or mark favorite temples to train the AI!
                      </td>
                    </tr>
                  ) : (
                    opinionRecords.map((row) => (
                      <tr key={row.id} className="hover:bg-stone-50">
                        <td className="p-3 font-mono text-stone-500">{row.id}</td>
                        <td className="p-3 uppercase text-[10px] font-semibold text-stone-600">{row.category}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${row.sentiment === 'positive' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                            {row.sentiment}
                          </span>
                        </td>
                        <td className="p-3 font-semibold text-stone-900">{row.featureContext}</td>
                        <td className="p-3 text-stone-600 max-w-xs truncate">{row.comment || '-'}</td>
                        <td className="p-3 font-mono font-bold text-amber-700">{row.rating ? `★ ${row.rating}` : '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: INTERACTIVE DAO QUERY CONSOLE */}
      {activeTab === 'query_console' && (
        <div className="bg-white rounded-b-2xl p-5 sm:p-6 border border-t-0 border-stone-200 space-y-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider">Execute DAO Method:</span>
              <select
                value={consoleQuery}
                onChange={(e) => setConsoleQuery(e.target.value as typeof consoleQuery)}
                className="px-3 py-1.5 rounded-lg border border-stone-300 text-xs font-mono font-semibold bg-stone-50"
              >
                <option value="getByDate">panchangaDao.getByDate(dateStr, location)</option>
                <option value="getByDateRange">panchangaDao.getByDateRange(startDate, endDate)</option>
                <option value="getAll">panchangaDao.getAll()</option>
                <option value="getReminders">eventReminderDao.getAll()</option>
                <option value="getMoodLogs">journalMoodDao.getAll()</option>
              </select>

              {(consoleQuery === 'getByDate' || consoleQuery === 'getByDateRange') && (
                <input
                  type="date"
                  value={testDate}
                  onChange={(e) => setTestDate(e.target.value)}
                  className="px-2.5 py-1 rounded-lg border border-stone-300 text-xs font-mono bg-white"
                />
              )}
            </div>

            <button
              onClick={executeDaoQuery}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-xs transition-colors flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Run DAO Query</span>
            </button>
          </div>

          <div className="p-4 rounded-xl bg-stone-950 text-stone-100 font-mono text-xs overflow-x-auto max-h-[450px]">
            <div className="text-stone-500 mb-2">// Query Output (JSON Entity Record):</div>
            <pre className="text-amber-300 whitespace-pre-wrap">{queryResultJson || '// Click "Run DAO Query" above to fetch result'}</pre>
          </div>
        </div>
      )}

      {/* TAB 3: ANDROID KOTLIN SOURCE VIEWER */}
      {activeTab === 'kotlin_source' && (
        <div className="bg-white rounded-b-2xl p-5 sm:p-6 border border-t-0 border-stone-200 space-y-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveKotlinTab('entity')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors ${
                  activeKotlinTab === 'entity' ? 'bg-amber-600 text-white' : 'bg-stone-100 text-stone-700'
                }`}
              >
                PanchangaEntity.kt
              </button>
              <button
                onClick={() => setActiveKotlinTab('dao')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors ${
                  activeKotlinTab === 'dao' ? 'bg-amber-600 text-white' : 'bg-stone-100 text-stone-700'
                }`}
              >
                PanchangaDao.kt
              </button>
              <button
                onClick={() => setActiveKotlinTab('database')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors ${
                  activeKotlinTab === 'database' ? 'bg-amber-600 text-white' : 'bg-stone-100 text-stone-700'
                }`}
              >
                AppDatabase.kt
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  handleCopyCode(
                    activeKotlinTab === 'entity'
                      ? KOTLIN_ROOM_ENTITY
                      : activeKotlinTab === 'dao'
                      ? KOTLIN_ROOM_DAO
                      : KOTLIN_ROOM_DATABASE
                  )
                }
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Kotlin Code'}</span>
              </button>

              <button
                onClick={() =>
                  handleDownloadCode(
                    activeKotlinTab === 'entity'
                      ? 'PanchangaEntity.kt'
                      : activeKotlinTab === 'dao'
                      ? 'PanchangaDao.kt'
                      : 'AppDatabase.kt',
                    activeKotlinTab === 'entity'
                      ? KOTLIN_ROOM_ENTITY
                      : activeKotlinTab === 'dao'
                      ? KOTLIN_ROOM_DAO
                      : KOTLIN_ROOM_DATABASE
                  )
                }
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .kt</span>
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-stone-900 text-stone-100 font-mono text-xs overflow-x-auto max-h-[500px] border border-stone-800">
            <pre className="text-emerald-400">
              {activeKotlinTab === 'entity'
                ? KOTLIN_ROOM_ENTITY
                : activeKotlinTab === 'dao'
                ? KOTLIN_ROOM_DAO
                : KOTLIN_ROOM_DATABASE}
            </pre>
          </div>
        </div>
      )}

    </div>
  );
};
