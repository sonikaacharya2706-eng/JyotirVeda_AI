import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Sparkles,
  Heart,
  Smile,
  Zap,
  Moon,
  Compass,
  Save,
  Trash2,
  Calendar,
  Flame,
  CheckCircle,
  HelpCircle,
  RefreshCw,
} from 'lucide-react';
import { MoodType, JournalEntry, UserRole, UserProfile } from '../types/panchanga';
import { generateDailyPanchanga } from '../utils/panchangaEngine';
import { AppRoomDatabase } from '../db/room/AppDatabase';
import { auth } from '../firebase';
import { syncJournalEntryToFirestore } from '../utils/firestoreSync';
import { parseJsonResponse } from '../utils/safeApiJson';
import {
  getLocalizedMoodDesc,
  getLocalizedMoodLabel,
  getTranslation,
  getLocalizedNakshatraName,
  getLocalizedTithiName,
} from '../utils/translations';

interface AstrologicalJournalProps {
  userRole: UserRole;
  profile: UserProfile;
  prefillDate?: string;
  prefillNakshatra?: string;
  prefillTithi?: string;
}

export const AstrologicalJournal: React.FC<AstrologicalJournalProps> = ({
  userRole,
  profile,
  prefillDate,
  prefillNakshatra,
  prefillTithi,
}) => {
  const [mood, setMood] = useState<MoodType>('sattvic');
  const [selectedDate, setSelectedDate] = useState<string>(
    prefillDate || new Date().toISOString().split('T')[0]
  );
  const [journalContent, setJournalContent] = useState('');
  const [actionTaken, setActionTaken] = useState('');
  const [pastEntries, setPastEntries] = useState<JournalEntry[]>([]);
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
  const [aiGuide, setAiGuide] = useState<{
    astrologicalTheme: string;
    primaryPrompt: string;
    secondaryQuestions: string[];
    vedicGroundingMantra: string;
    suggestedRitualOrAction: string;
  } | null>(null);

  const roomDb = AppRoomDatabase.getInstance();

  const loadPastEntries = async () => {
    const entities = await roomDb.journalMoodDao.getAll();
    const domain = entities.map((e) => roomDb.journalMoodDao.toDomain(e));
    setPastEntries(domain);
  };

  useEffect(() => {
    loadPastEntries();
    const unsubscribe = roomDb.subscribe(loadPastEntries);
    return () => unsubscribe();
  }, []);

  // Compute daily Panchanga for the journal date
  const dayPanchang = React.useMemo(() => {
    const d = new Date(selectedDate);
    return generateDailyPanchanga(isNaN(d.getTime()) ? new Date() : d, profile.location);
  }, [selectedDate, profile.location]);

  const nakshatraName = prefillNakshatra || dayPanchang.nakshatra.name;
  const tithiName = prefillTithi || dayPanchang.tithi.name;

  // Call Gemini to generate context-aware journaling prompt
  const handleGenerateAiPrompt = async (forcedMood?: MoodType) => {
    try {
      setIsGeneratingPrompt(true);
      const activeMood = forcedMood || mood;

      const res = await fetch('/api/gemini/journal-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mood: activeMood,
          role: userRole,
          date: selectedDate,
          todayPanchang: dayPanchang,
          pastEntries: pastEntries.slice(0, 3).map((e) => ({
            date: e.dateStr,
            mood: e.mood,
            reflectionSnippet: e.content.slice(0, 140),
          })),
        }),
      });

      const data = await parseJsonResponse<any>(res);
      if (data) {
        setAiGuide(data);
      } else {
        setAiGuide({
          astrologicalTheme: `Mindful alignment under ${nakshatraName} Nakshatra and ${tithiName} Tithi`,
          primaryPrompt: `As you feel ${activeMood} today under ${nakshatraName}, what one dharmic intention or gratitude practice will bring clarity to your mind?`,
          secondaryQuestions: [
            'What am I most grateful for in this lunar phase?',
            'Which small compassionate action can I take today?',
          ],
          vedicGroundingMantra: 'Om Shanti Shanti Shantihi',
          suggestedRitualOrAction: 'Light a lamp in the evening and spend five quiet minutes reflecting on gratitude.',
        });
      }
    } catch {
      setAiGuide({
        astrologicalTheme: `Mindful alignment under ${nakshatraName} Nakshatra and ${tithiName} Tithi`,
        primaryPrompt: `Reflect gently on your intentions today under ${nakshatraName} and ${tithiName}.`,
        secondaryQuestions: [
          'What brings peace to my mind today?',
          'How can I align my actions with dharma?',
        ],
        vedicGroundingMantra: 'Om Shanti Shanti Shantihi',
        suggestedRitualOrAction: 'Spend five peaceful minutes in prayer or quiet breathing.',
      });
    } finally {
      setIsGeneratingPrompt(false);
    }
  };

  const handleSaveEntry = async () => {
    if (!journalContent.trim()) return;

    const newEntry: JournalEntry = {
      id: `entry_${Date.now()}`,
      dateStr: selectedDate,
      createdAt: new Date().toISOString(),
      mood,
      role: userRole,
      nakshatraName,
      tithiName,
      astrologicalTheme: aiGuide?.astrologicalTheme || `Lunar reflection under ${nakshatraName}`,
      promptUsed: aiGuide?.primaryPrompt || `Reflecting on my intentions and dharmic actions.`,
      content: journalContent.trim(),
      vedicMantra: aiGuide?.vedicGroundingMantra || `Om Namah Shivaya`,
      actionTaken: actionTaken.trim() || undefined,
      aiSuggestedRitual: aiGuide?.suggestedRitualOrAction || undefined,
    };

    await roomDb.journalMoodDao.insert(roomDb.journalMoodDao.toEntity(newEntry));
    roomDb.notifyListeners();

    if (auth.currentUser) {
      syncJournalEntryToFirestore(newEntry, auth.currentUser.uid).catch((err) =>
        console.warn('Failed to sync journal entry to Firestore:', err)
      );
    }

    setJournalContent('');
    setActionTaken('');
  };

  const handleDeleteEntry = async (id: string) => {
    await roomDb.journalMoodDao.delete(id);
    roomDb.notifyListeners();
  };

  const MOOD_OPTIONS: Array<{
    id: MoodType;
    label: string;
    kannada: string;
    desc: string;
    color: string;
    icon: React.ReactNode;
  }> = [
    { id: 'sattvic', label: 'Sattvic (Serene / Meditative)', kannada: 'ಶಾಂತಿಯುತ', desc: 'Harmonious, pure, and spiritually centered', color: 'border-emerald-500 bg-emerald-50 text-emerald-950', icon: <Moon className="w-4 h-4 text-emerald-600" /> },
    { id: 'rajasic', label: 'Rajasic (Driven / Ambitious)', kannada: 'ಉತ್ಸಾಹಭರಿತ', desc: 'High momentum, passion, action-oriented', color: 'border-amber-500 bg-amber-50 text-amber-950', icon: <Zap className="w-4 h-4 text-amber-600" /> },
    { id: 'tamasic', label: 'Tamasic (Fatigued / Resting)', kannada: 'ಆಯಾಸ / ವಿಶ್ರಾಂತಿ', desc: 'Seeking renewal, low energy, needing stillness', color: 'border-stone-400 bg-stone-100 text-stone-900', icon: <Flame className="w-4 h-4 text-stone-500" /> },
    { id: 'anxious', label: 'Seeking Reassurance', kannada: 'ಗೊಂದಲ / ಆತಂಕ', desc: 'Unsettled thoughts, seeking divine clarity', color: 'border-rose-400 bg-rose-50 text-rose-950', icon: <HelpCircle className="w-4 h-4 text-rose-500" /> },
    { id: 'grateful', label: 'Grateful & Blessed', kannada: 'ಕೃತಜ್ಞತೆ', desc: 'Full of gratitude for gifts and protection', color: 'border-teal-500 bg-teal-50 text-teal-950', icon: <Heart className="w-4 h-4 text-teal-600" /> },
    { id: 'joyful', label: 'Joyful & Celebratory', kannada: 'ಸಂಭ್ರಮ', desc: 'Celebrating milestones and auspicious luck', color: 'border-orange-500 bg-orange-50 text-orange-950', icon: <Smile className="w-4 h-4 text-orange-600" /> },
    { id: 'seeking_clarity', label: 'Contemplative / Discernment', kannada: 'ವಿವೇಕ / ಚಿಂತನೆ', desc: 'Standing at a crossroad, seeking dharma', color: 'border-indigo-400 bg-indigo-50 text-indigo-950', icon: <Compass className="w-4 h-4 text-indigo-600" /> },
  ];

  const language = profile.language;
  const t = (k: string) => getTranslation(profile.language, k);

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-stone-200 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 uppercase tracking-wider mb-1">
              <BookOpen className="w-4 h-4" />
              <span>{t('journalTab')}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 tracking-tight">
              {t('journalBannerTitle')}
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              {profile.language === 'kn'
                ? `ನಿಮ್ಮ ಇಂದಿನ ಮನಸ್ಥಿತಿ, ಗತ ದಿನಗಳ ಚಿಂತನೆ ಮತ್ತು ಇಂದಿನ ನಕ್ಷತ್ರ (${getLocalizedNakshatraName(nakshatraName, profile.language)}) ಆಧಾರಿತ ಆತ್ಮಾವಲೋಕನ.`
                : profile.language === 'hi'
                ? `आपकी वर्तमान मनोदशा, पिछले चिंतन एवं आज के नक्षत्र (${getLocalizedNakshatraName(nakshatraName, profile.language)}) पर आधारित आत्म-चिंतन।`
                : profile.language === 'ta'
                ? `உங்கள் தற்போதைய மனநிலை மற்றும் இன்றைய நட்சத்திரம் (${getLocalizedNakshatraName(nakshatraName, profile.language)}) அடிப்படையிலான சுய சிந்தனை.`
                : profile.language === 'te'
                ? `మీ ప్రస్తుత మానసిక స్థితి మరియు నేటి నక్షత్రం (${getLocalizedNakshatraName(nakshatraName, profile.language)}) ఆధారిత ఆత్మపరిశీలన.`
                : profile.language === 'ml'
                ? `ഇന്നത്തെ മാനസികാവസ്ഥയും ഇന്നത്തെ നക്ഷത്രവും (${nakshatraName}) അടിസ്ഥാനമാക്കിയുള്ള ആത്മപരിശോധന.`
                : profile.language === 'sa'
                ? `चित्तवृत्तिः अद्यतननक्षत्रं (${nakshatraName}) चाश्रित्य आत्मनिरीक्षणम्।`
                : `Powered by Gemini AI: Integrates your current mood, past journal patterns, and today's Nakshatra (${nakshatraName}) to prompt meaningful self-inquiry.`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-2 rounded-xl border border-stone-300 text-xs font-semibold text-stone-700 bg-stone-50"
            />
          </div>
        </div>
      </div>

      {/* STEP 1: CURRENT MOOD SELECTION */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-stone-200 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700 flex items-center gap-2">
            <span>
              {profile.language === 'kn'
                ? '೧. ಇಂದು ನಿಮ್ಮ ಮನಸ್ಥಿತಿ ಮತ್ತು ಶಕ್ತಿ ಹೇಗಿದೆ?'
                : profile.language === 'hi'
                ? '१. आज आपकी मानसिक स्थिति और ऊर्जा का स्तर क्या है?'
                : profile.language === 'ta'
                ? '1. இன்று உங்கள் மனநிலை மற்றும் ஆற்றல் நிலை என்ன?'
                : profile.language === 'te'
                ? '1. నేడు మీ మానసిక స్థితి మరియు శక్తి ఎలా ఉంది?'
                : profile.language === 'ml'
                ? '1. ഇന്ന് നിങ്ങളുടെ മാനസികാവസ്ഥയും ഊർജ്ജവും എങ്ങനെയാണ്?'
                : profile.language === 'sa'
                ? '१. अद्य भवतः चित्तवृत्तिः ऊर्जा च कीदृशी?'
                : '1. What is your current emotional state / energy today?'}
            </span>
          </h3>
          <span className="text-[11px] text-stone-400">
            {profile.language === 'kn'
              ? 'ವೈದಿಕ ತ್ರಿಗುಣ & ಸತ್ತ್ವ ಜಾಗೃತಿ'
              : profile.language === 'hi'
              ? 'वैदिक त्रिगुण एवं आत्म-जागरूकता'
              : profile.language === 'ta'
              ? 'வேத முக்குணம் & விழிப்புணர்வு'
              : profile.language === 'te'
              ? 'వైదిక త్రిగుణ & అంతశ్చేతన'
              : profile.language === 'ml'
              ? 'വേദ ത്രിഗുണവും ബോധവൽക്കരണവും'
              : profile.language === 'sa'
              ? 'वैदिकत्रिगुणाः चित्तजागरूकता च'
              : 'Vedic Triguna & Mindful Awareness'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {MOOD_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setMood(opt.id);
                handleGenerateAiPrompt(opt.id);
              }}
              className={`p-3 rounded-xl border-2 text-left transition-all flex items-start gap-2.5 ${
                mood === opt.id
                  ? `${opt.color} shadow-xs font-semibold`
                  : 'border-stone-200 hover:border-amber-300 bg-white text-stone-700'
              }`}
            >
              <div className="mt-0.5">{opt.icon}</div>
              <div className="min-w-0">
                <div className="text-xs font-bold">
                  {getLocalizedMoodLabel(opt.id, profile.language)}
                </div>
                <div className="text-[11px] opacity-75 font-normal">
                  {getLocalizedMoodDesc(opt.id, profile.language) || opt.desc}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* STEP 2: AI-GENERATED ASTROLOGICAL PROMPT & GUIDANCE */}
      <div className="bg-gradient-to-br from-amber-50 via-stone-50 to-orange-50/60 rounded-2xl p-5 sm:p-6 border border-amber-200/80 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-600 animate-spin" />
            <h3 className="font-serif font-bold text-stone-900 text-base">
              {language === 'kn' ? `ಇಂದಿನ ಕಾಸ್ಮಿಕ್ ಪ್ರೇರಣೆ (${getLocalizedNakshatraName(nakshatraName, profile.language)}):` : language === 'hi' ? `आज की ज्योतिषीय प्रेरणा (${getLocalizedNakshatraName(nakshatraName, profile.language)}):` : `Today's Cosmic Prompt for Nakshatra: ${getLocalizedNakshatraName(nakshatraName, profile.language)}`}
            </h3>
          </div>

          <button
            onClick={() => handleGenerateAiPrompt()}
            disabled={isGeneratingPrompt}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-800 bg-amber-100 hover:bg-amber-200 transition-colors self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingPrompt ? 'animate-spin' : ''}`} />
            <span>{isGeneratingPrompt ? (language === 'kn' ? 'ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...' : language === 'hi' ? 'विश्लेषण जारी...' : 'Consulting...') : t('regeneratePrompt')}</span>
          </button>
        </div>

        {aiGuide ? (
          <div className="space-y-3.5 text-xs text-stone-800">
            <div className="p-3 bg-white/90 rounded-xl border border-amber-200 text-stone-700 leading-relaxed">
              <strong className="text-amber-900 block mb-1">
                {language === 'kn' ? 'ಜ್ಯೋತಿಷ್ಯ ಶಕ್ತಿಯ ಸಾರಾಂಶ:' : language === 'hi' ? 'ज्योतिषीय ऊर्जा सारांश:' : 'Astrological Energy Synthesis:'}
              </strong>
              {aiGuide.astrologicalTheme}
            </div>

            <div className="p-4 bg-amber-600 text-white rounded-xl shadow-xs">
              <div className="text-[11px] uppercase tracking-wider text-amber-200 font-semibold mb-1">
                {language === 'kn' ? 'ಪ್ರಮುಖ ಆತ್ಮಾವಲೋಕನ ಪ್ರಶ್ನೆ:' : language === 'hi' ? 'प्रमुख आत्म-चिंतन प्रश्न:' : 'Primary Contemplation Question:'}
              </div>
              <div className="font-serif font-semibold text-sm sm:text-base leading-snug">
                &ldquo;{aiGuide.primaryPrompt}&rdquo;
              </div>
            </div>

            {aiGuide.secondaryQuestions?.length > 0 && (
              <div className="space-y-1 pl-1">
                <span className="font-bold text-stone-700">
                  {language === 'kn' ? 'ಚಿಂತನೆಗೆ ಮಾರ್ಗದರ್ಶಿ ಪ್ರಶ್ನೆಗಳು:' : language === 'hi' ? 'चिंतन हेतु सहायक प्रश्न:' : 'Guiding Inquiries:'}
                </span>
                <ul className="list-disc list-inside text-stone-600 space-y-1">
                  {aiGuide.secondaryQuestions.map((q, idx) => (
                    <li key={idx}>{q}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-3 bg-white/90 rounded-xl border border-stone-200">
                <span className="font-semibold text-stone-600 block text-[11px]">
                  {language === 'kn' ? 'ಶಾಂತಿದಾಯಕ ಮಂತ್ರ:' : language === 'hi' ? 'शांतिदायक वैदिक मंत्र:' : 'Recommended Soothing Mantra:'}
                </span>
                <span className="font-serif italic font-bold text-amber-900 text-sm mt-0.5 block">
                  {aiGuide.vedicGroundingMantra}
                </span>
              </div>
              <div className="p-3 bg-white/90 rounded-xl border border-stone-200">
                <span className="font-semibold text-stone-600 block text-[11px]">
                  {language === 'kn' ? 'ಸೂಚಿಸಲಾದ ಸತ್ಕಾರ್ಯ:' : language === 'hi' ? 'सुझाया गया सत्कर्म:' : 'Suggested Grounding Action:'}
                </span>
                <span className="text-stone-800 text-xs mt-0.5 block">
                  {aiGuide.suggestedRitualOrAction}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-4 text-center">
            <button
              onClick={() => handleGenerateAiPrompt()}
              disabled={isGeneratingPrompt}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-md transition-all inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isGeneratingPrompt ? (language === 'kn' ? 'ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ...' : language === 'hi' ? 'तैयार किया जा रहा है...' : 'Generating...') : (language === 'kn' ? 'ಜ್ಯೋತಿಷ್ಯ ಆತ್ಮಾವಲೋಕನ ಪ್ರೇರಣೆ ಪಡೆಯಿರಿ' : language === 'hi' ? 'ज्योतिषीय आत्म-चिंतन प्रेरणा प्राप्त करें' : 'Generate AI Astrological Journal Prompt')}</span>
            </button>
          </div>
        )}
      </div>

      {/* STEP 3: WRITE JOURNAL ENTRY */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-stone-200 space-y-4 shadow-xs">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
            {t('journalEntryTitle')}
          </label>
          <textarea
            rows={5}
            value={journalContent}
            onChange={(e) => setJournalContent(e.target.value)}
            placeholder={t('journalPlaceholder')}
            className="w-full p-3.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 leading-relaxed font-sans"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
            {t('commitmentTitle')}
          </label>
          <input
            type="text"
            value={actionTaken}
            onChange={(e) => setActionTaken(e.target.value)}
            placeholder={language === 'kn' ? 'ಉದಾ: ಸೂರ್ಯ ಅರ್ಘ್ಯ ಸಮರ್ಪಣೆ; ರಾಹುಕಾಲದಲ್ಲಿ ಶಾಂತಚಿತ್ತರಾಗಿದ್ದೆ' : language === 'hi' ? 'उदा: सूर्य अर्घ्य दिया; राहुकाल में संयम रखा' : 'e.g. Completed Surya Arghya; paused during Rahu Kalam'}
            className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={handleSaveEntry}
            disabled={!journalContent.trim()}
            className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-md transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{language === 'kn' ? 'ದಿನಚರಿ ಉಳಿಸಿ' : language === 'hi' ? 'डायरी सुरक्षित करें' : language === 'ta' ? 'டைரி சேமிக்க' : language === 'te' ? 'డైరీని సేవ్ చేయండి' : language === 'ml' ? 'ഡയറി സൂക്ഷിക്കുക' : language === 'sa' ? 'दैनन्दिनीं संरक्षतु' : 'Save to Journal'}</span>
          </button>
        </div>
      </div>

      {/* PAST ENTRIES TIMELINE */}
      <div className="space-y-4">
        <h3 className="font-serif font-bold text-lg text-stone-900 tracking-tight flex items-center justify-between">
          <span>{t('pastReflectionsTitle')} ({pastEntries.length})</span>
        </h3>

        {pastEntries.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-stone-200 text-xs text-stone-500">
            {t('noPastReflections')}
          </div>
        ) : (
          <div className="space-y-3">
            {pastEntries.map((entry) => (
              <div key={entry.id} className="p-4 sm:p-5 bg-white rounded-xl border border-stone-200 shadow-2xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-stone-900">{entry.dateStr}</span>
                    <span className="text-stone-400">·</span>
                    <span className="text-amber-800 font-semibold">{getLocalizedTithiName(entry.tithiName, profile.language)}</span>
                    <span className="text-stone-400">·</span>
                    <span className="text-stone-600">{getLocalizedNakshatraName(entry.nakshatraName, profile.language)}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200">
                      {getLocalizedMoodLabel(entry.mood, profile.language)}
                    </span>
                    <button
                      onClick={() => handleDeleteEntry(entry.id)}
                      className="p-1 text-stone-400 hover:text-rose-600 rounded transition-colors"
                      title={t('removeAccount')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {entry.promptUsed && (
                  <div className="text-xs text-stone-700 font-serif italic text-amber-900">
                    &ldquo;{entry.promptUsed}&rdquo;
                  </div>
                )}

                <p className="text-xs sm:text-sm text-stone-800 whitespace-pre-wrap leading-relaxed">
                  {entry.content}
                </p>

                {entry.actionTaken && (
                  <div className="text-xs text-emerald-800 bg-emerald-50/70 p-2 rounded-lg flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span><strong>{t('commitmentTitle')}:</strong> {entry.actionTaken}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
