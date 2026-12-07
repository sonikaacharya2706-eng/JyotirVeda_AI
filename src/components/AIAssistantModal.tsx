import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Sparkles,
  X,
  Send,
  Volume2,
  VolumeX,
  ThumbsUp,
  ThumbsDown,
  BookOpen,
  Compass,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  ExternalLink,
  Mic,
  Square,
} from 'lucide-react';
import { UserProfile, PanchangaDay } from '../types/panchanga';
import { SupportedLanguage, LANGUAGE_OPTIONS, getTranslation } from '../utils/translations';
import {
  audioNarration,
  playUnifiedNarration,
  stopUnifiedNarration,
} from '../utils/audioNarration';
import { AppRoomDatabase } from '../db/room/AppDatabase';
import { parseJsonResponse } from '../utils/safeApiJson';
import { buildJyotirVedaSystemInstruction } from '../utils/aiVoicePersona';
import {
  generateDailyPanchanga,
  buildMonthlyPanchangSummary,
  generateLocalPanchangaAnswer,
  getRegionalTradition,
  formatDateDDMMYYYY,
} from '../utils/panchangaEngine';
import { calculateTaraBala, calculateChandraBala } from '../utils/personalizedRecommendations';
import { getLocalizedOccupationTitle } from '../utils/translations';
import { getClientTimeContext, getLocalizedTimeOfDayGreeting } from '../utils/timeOfDayGreeting';

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  todayPanchang?: PanchangaDay | null;
  language: SupportedLanguage;
}

interface AssistantResponse {
  userTranscript?: string;
  badge?: string;
  verdict?: string;
  title: string;
  answer: string;
  citations: string[];
  actionPoints: string[];
  voiceNarrationScript?: string;
  suggestedQuestions?: string[];
  webLinks?: { title: string; uri: string }[];
  source?: 'gemini-live' | 'local-fallback';
  modelUsed?: string;
  debugReason?: string;
}

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({
  isOpen,
  onClose,
  profile,
  todayPanchang,
  language,
}) => {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<AssistantResponse | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState<'liked' | 'disliked' | null>(null);
  const [useSearchGrounding, setUseSearchGrounding] = useState(false);

  // Hybrid MediaRecorder + Gemini Multimodal Audio Voice Input + VAD Silence Detection
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [isTranscribingVoice, setIsTranscribingVoice] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [spokenTranscript, setSpokenTranscript] = useState<string | null>(null);
  const [voiceWaveform, setVoiceWaveform] = useState<number[]>([0.25, 0.45, 0.3, 0.55, 0.35, 0.4, 0.25]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const dictationStreamRef = useRef<MediaStream | null>(null);
  const vadCtxRef = useRef<AudioContext | null>(null);
  const vadRafRef = useRef<number | null>(null);
  const hasSpokenRef = useRef<boolean>(false);
  const lastSpeechAtRef = useRef<number>(0);
  const maxRecordTimerRef = useRef<number | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const liveVoiceTextRef = useRef<string>('');
  const audioLockRef = useRef<boolean>(false);

  const stopDictationResources = () => {
    if (vadRafRef.current !== null) {
      cancelAnimationFrame(vadRafRef.current);
      vadRafRef.current = null;
    }
    if (maxRecordTimerRef.current !== null) {
      window.clearTimeout(maxRecordTimerRef.current);
      maxRecordTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.stop();
      } catch (_) {}
      recognitionRef.current = null;
    }
    if (vadCtxRef.current) {
      try {
        void vadCtxRef.current.close();
      } catch (_) {}
      vadCtxRef.current = null;
    }
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    } catch (_) {}
    mediaRecorderRef.current = null;
    if (dictationStreamRef.current) {
      dictationStreamRef.current.getTracks().forEach((t) => t.stop());
      dictationStreamRef.current = null;
    }
    hasSpokenRef.current = false;
    setIsRecordingVoice(false);
  };

  useEffect(() => {
    if (!isOpen) {
      stopDictationResources();
      audioLockRef.current = false;
      stopUnifiedNarration();
      setIsPlayingAudio(false);
    }
    return () => {
      stopDictationResources();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !response) return;
    // Prefetch intentionally disabled to preserve free-tier TTS quota
  }, [isOpen, response, language]);

  const wantsExtendedCalendar = /next month|upcoming months?|ಮುಂದಿನ ತಿಂಗಳು|अगले महीने|അടുത്ത മാസം|அடுத்த மாதம்|తర్వాతి నెల|अग्रिममास/.test(
    query.toLowerCase()
  );

  const monthlyPanchangSummary = useMemo(() => {
    if (!isOpen) return [];
    return buildMonthlyPanchangSummary(
      new Date(),
      {
        location: profile.location || 'Bengaluru Urban, Karnataka',
        latitude: profile.latitude || 12.9716,
        longitude: profile.longitude || 77.5946,
        tzOffsetHours: profile.tzOffsetHours,
      },
      wantsExtendedCalendar ? 60 : 30
    );
  }, [isOpen, profile.location, profile.latitude, profile.longitude, profile.tzOffsetHours, wantsExtendedCalendar]);

  if (!isOpen) return null;

  const t = (k: string) => getTranslation(language, k);

  const getQuickPrompts = () => {
    switch (language) {
      case 'kn':
        return [
          { label: '🌟 ಇಂದಿನ ಶುಭ ಮುಹೂರ್ತ', text: 'ಇಂದಿನ ಅತ್ಯಂತ ಶುಭ ಸಮಯ ಮತ್ತು ಮುಹೂರ್ತ ಯಾವುದು?' },
          { label: '⭐ ನನ್ನ ತಾರಾಬಲ', text: `ನನ್ನ ಜನ್ಮ ನಕ್ಷತ್ರ ${profile.nakshatra || 'ರೋಹಿಣಿ'}ಗೆ ಇಂದಿನ ತಾರಾಬಲ ಹೇಗಿದೆ?` },
          { label: '🚗 ವಾಹನ / ಗೃಹಪ್ರವೇಶ', text: 'ಇಂದು ವಾಹನ ಖರೀದಿ ಅಥವಾ ಗೃಹಪ್ರವೇಶ ಮಾಡಲು ಶುಭವೇ?' },
          { label: '🛕 ದೇವಾಲಯ ಉತ್ಸವಗಳು', text: 'ನನ್ನ ಜಿಲ್ಲೆಯ ಸಮೀಪದ ದೇವಾಲಯಗಳಲ್ಲಿ ಯಾವ ಪೂಜೆ ಅಥವಾ ಜಾತ್ರೆ ಇದೆ?' },
          { label: '🪔 ವ್ರತ & ಉಪವಾಸ ನಿಯಮ', text: 'ಇಂದಿನ ತಿಥಿಗೆ ಸಂಬಂಧಿಸಿದ ವ್ರತ ಮತ್ತು ಉಪವಾಸ ನಿಯಮಗಳೇನು?' },
        ];
      case 'hi':
        return [
          { label: '🌟 आज का श्रेष्ठ मुहूर्त', text: 'आज महत्वपूर्ण कार्यों हेतु सर्वाधिक शुभ मुहूर्त कौन सा है?' },
          { label: '⭐ मेरा ताराबल', text: `मेरे जन्म नक्षत्र ${profile.nakshatra || 'रोहिणी'} के लिए आज का ताराबल कैसा है?` },
          { label: '🚗 वाहन / गृहप्रवेश', text: 'क्या आज वाहन क्रय अथवा गृहप्रवेश हेतु शुभ समय है?' },
          { label: '🛕 निकटवर्ती मंदिर उत्सव', text: 'मेरे क्षेत्र के निकटवर्ती मंदिरों में कौन से उत्सव व पूजा हैं?' },
          { label: '🪔 व्रत एवं उपवास नियम', text: 'आज की तिथि के अनुसार व्रत एवं पूजा के क्या नियम हैं?' },
        ];
      case 'te':
        return [
          { label: '🌟 నేటి శుభ ముహూర్తం', text: 'నేడు ముఖ్యమైన పనులకు అత్యంత శుభ ముహూర్తం ఏది?' },
          { label: '⭐ నా తారాబలం', text: `నా జన్మ నక్షత్రం ${profile.nakshatra || 'రోహిణి'}కి నేటి తారాబలం ఎలా ఉంది?` },
          { label: '🚗 వాహనం / గృహప్రవేశం', text: 'నేడు వాహనం కొనడానికి లేదా గృహప్రవేశానికి మంచిదా?' },
          { label: '🛕 సమీప ఆలయ ఉత్సవాలు', text: 'నా ప్రాంతానికి సమీపంలో ఏ దేవాలయాల్లో ఉత్సవాలు జరుగుతున్నాయి?' },
          { label: '🪔 వ్రత నియమాలు', text: 'నేటి తిథికి సంబంధించిన వ్రత మరియు పూజా నియమాలు ఏమిటి?' },
        ];
      case 'ta':
        return [
          { label: '🌟 இன்றைய சுப முகூர்த்தம்', text: 'இன்று முக்கியமான காரியங்களுக்கான சிறந்த முகூர்த்தம் எது?' },
          { label: '⭐ எனது தாராபலம்', text: `எனது ஜென்ம நட்சத்திரம் ${profile.nakshatra || 'ரோகிணி'}க்கு இன்றைய பலன் என்ன?` },
          { label: '🚗 வாகனம் / புதுமனை', text: 'இன்று வாகனம் வாங்க அல்லது புதுமனை புகுவிழா செய்யலாமா?' },
          { label: '🛕 கோவில் திருவிழாக்கள்', text: 'எனது மாவட்டத்திற்கு அருகில் என்ன கோவில் திருவிழாக்கள் உள்ளன?' },
          { label: '🪔 விரத வழிபாட்டு முறை', text: 'இன்றைய திதிக்கான விரத மற்றும் பூஜை முறைகள் என்ன?' },
        ];
      case 'ml':
        return [
          { label: '🌟 ഇന്നത്തെ ശുഭ മുഹൂർത്തം', text: 'ഇന്നത്തെ പ്രധാന കാര്യങ്ങൾക്കുള്ള ഏറ്റവും നല്ല ശുഭ സമയം ഏതാണ്?' },
          { label: '⭐ എൻ്റെ താരാബലം', text: `എൻ്റെ ജന്മ നക്ഷത്രം ${profile.nakshatra || 'രോഹിണി'}ക്ക് ഇന്നത്തെ താരാബലം എങ്ങനെയുണ്ട്?` },
          { label: '🚗 വാഹനം / ഗൃഹപ്രവേശം', text: 'ഇന്ന് വാഹനം വാങ്ങാനോ ഗൃഹപ്രവേശം നടത്താനോ ശുഭമാണോ?' },
          { label: '🛕 സമീപ ക്ഷേത്രങ്ങൾ', text: 'എൻ്റെ ജില്ലയ്ക്ക് സമീപമുള്ള ക്ഷേത്രങ്ങളിൽ എന്തൊക്കെ വിശേഷ പൂജകളും ഉത്സവങ്ങളുമുണ്ട്?' },
          { label: '🪔 വ്രത നിയമങ്ങൾ', text: 'ഇന്നത്തെ തിഥിയുടെ വ്രത പൂജാ നിയമങ്ങൾ എന്തൊക്കെയാണ്?' },
        ];
      case 'sa':
        return [
          { label: '🌟 अद्यतनः शुभमुहूर्तः', text: 'अद्य महत्वपूर्णकार्यार्थं सर्वोत्तमः शुभमुहूर्तः कः?' },
          { label: '⭐ मम ताराबलम्', text: `मम जन्मक्षेत्रस्य नक्षत्रस्य ${profile.nakshatra || 'रोहिणी'} कृते अद्यतनं ताराबलं कीदृशम्?` },
          { label: '🚗 वाहनक्रयः गृहप्रवेशश्च', text: 'किम् अद्य वाहनक्रयाय गृहप्रवेशाय वा शुभसमयः अस्ति?' },
          { label: '🛕 समीपस्थमन्दिराणि', text: 'मम मण्डलस्य समीपस्थेषु मन्दिरेषु कानि पर्वाणि पूजानुष्ठानानि च सन्ति?' },
          { label: '🪔 व्रतोपवासनियमाः', text: 'अद्यतनतिथ्यनुसारं व्रतोपवासस्य पूजायाः च नियमाः के सन्ति?' },
        ];
      default:
        return [
          { label: "🌟 Today's Best Muhurta", text: 'What is the most auspicious time window for important activities today?' },
          { label: '⭐ My Tara Bala', text: `What is my Tara Bala today for my birth star ${profile.nakshatra || 'Rohini'}?` },
          { label: '🚗 Vehicle / House Timing', text: 'Can I purchase a vehicle or perform house warming today?' },
          { label: '🛕 Neighboring Temples', text: 'What temple rituals and festivals are happening near my district?' },
          { label: '🪔 Vrata & Fasting Rules', text: "What are the fasting rules and puja guidelines for today's tithi?" },
        ];
    }
  };

  const quickPrompts = getQuickPrompts();

  const activeLanguageName =
    LANGUAGE_OPTIONS.find((l) => l.code === language)?.name || 'English';

  const speakResponse = (resp: AssistantResponse) => {
    const rawSpeech = resp.voiceNarrationScript || `${resp.title}. ${resp.answer}`;
    audioLockRef.current = true;
    setIsPlayingAudio(true);
    playUnifiedNarration(rawSpeech, language, {
      onEnd: () => {
        audioLockRef.current = false;
        setIsPlayingAudio(false);
      },
      onError: () => {
        audioLockRef.current = false;
        setIsPlayingAudio(false);
      },
    });
  };

  const handleAsk = async (
    textToAsk: string,
    autoSpeak = false,
    voicePayload?: { audioBase64: string; audioMimeType: string }
  ) => {
    const q = textToAsk.trim();
    const hasAudio = Boolean(voicePayload?.audioBase64);
    if (!q && !hasAudio) return;

    audioNarration.unlock();
    setVoiceError(null);
    setSpokenTranscript(null);
    setIsLoading(true);
    setResponse(null);
    setFeedbackGiven(null);
    audioNarration.stop();
    setIsPlayingAudio(false);

    const activeOccupation = profile.occupation || profile.role || 'other';
    const regionalTradition = getRegionalTradition(profile.location, profile.state, profile.district);
    const systemInstruction = buildJyotirVedaSystemInstruction(activeLanguageName);
    const enrichedPanchang: PanchangaDay | null = (() => {
      if (todayPanchang) {
        if (todayPanchang.gowriDay && todayPanchang.horaSchedule && todayPanchang.agniVasa) {
          return todayPanchang;
        }
        const [y, m, d] = (todayPanchang.dateStr || '').split('-').map(Number);
        if (y && m && d) {
          const computed = generateDailyPanchanga(
            new Date(y, m - 1, d, 12, 0, 0),
            todayPanchang.location || profile.location,
            profile.latitude,
            profile.longitude
          );
          return {
            ...todayPanchang,
            durMuhurtas: todayPanchang.durMuhurtas ?? computed.durMuhurtas,
            gowriDay: todayPanchang.gowriDay ?? computed.gowriDay,
            gowriNight: todayPanchang.gowriNight ?? computed.gowriNight,
            horaSchedule: todayPanchang.horaSchedule ?? computed.horaSchedule,
            agniVasa: todayPanchang.agniVasa ?? computed.agniVasa,
            chandraVasa: todayPanchang.chandraVasa ?? computed.chandraVasa,
            dishaShoola: todayPanchang.dishaShoola ?? computed.dishaShoola,
            rahukalaVasa: todayPanchang.rahukalaVasa ?? computed.rahukalaVasa,
            chandrashtamaRashi: todayPanchang.chandrashtamaRashi ?? computed.chandrashtamaRashi,
            chandrashtamaPadas: todayPanchang.chandrashtamaPadas ?? computed.chandrashtamaPadas,
            hasSarvarthaSiddhi: todayPanchang.hasSarvarthaSiddhi ?? computed.hasSarvarthaSiddhi,
            dravidaSolarDay: todayPanchang.dravidaSolarDay ?? computed.dravidaSolarDay,
          };
        }
        return todayPanchang;
      }
      return generateDailyPanchanga(
        new Date(),
        profile.location || 'Bengaluru Urban, Karnataka',
        profile.latitude,
        profile.longitude
      );
    })();

    const todayTaraBala = enrichedPanchang
      ? calculateTaraBala(profile.nakshatra, enrichedPanchang.nakshatra.name)
      : null;
    const todayChandraBala = enrichedPanchang
      ? calculateChandraBala(profile.rashi, enrichedPanchang.moonSign)
      : null;

    const udupiExtras = enrichedPanchang
      ? {
          durMuhurtas: enrichedPanchang.durMuhurtas,
          gowriDay: enrichedPanchang.gowriDay,
          gowriNight: enrichedPanchang.gowriNight,
          horaSchedule: enrichedPanchang.horaSchedule,
          agniVasa: enrichedPanchang.agniVasa,
          chandraVasa: enrichedPanchang.chandraVasa,
          dishaShoola: enrichedPanchang.dishaShoola,
          rahukalaVasa: enrichedPanchang.rahukalaVasa,
          chandrashtamaRashi: enrichedPanchang.chandrashtamaRashi,
          chandrashtamaPadas: enrichedPanchang.chandrashtamaPadas,
          hasSarvarthaSiddhi: enrichedPanchang.hasSarvarthaSiddhi,
          dravidaSolarDay: enrichedPanchang.dravidaSolarDay,
          taraBala: todayTaraBala,
          chandraBala: todayChandraBala,
        }
      : undefined;

    const buildOfflineLocalResponse = (debugReason?: string): AssistantResponse => {
      const timeCtx = getClientTimeContext();
      const offlineGreeting = getLocalizedTimeOfDayGreeting(language);
      const localResult = generateLocalPanchangaAnswer({
        query: q,
        todayPanchang: enrichedPanchang,
        monthlySummary: monthlyPanchangSummary,
        profile: {
          janmaRashi: profile.rashi,
          janmaNakshatra: profile.nakshatra,
          pada: profile.pada,
          occupation: profile.occupation || '',
          currentLivingCity: profile.location || 'Bengaluru Urban, Karnataka',
          currentLivingState: profile.state,
          regionalTradition: regionalTradition.badgeLabel,
        },
        language,
        timeGreeting: offlineGreeting,
        timeOfDay: timeCtx.timeOfDay,
        quickSuggestions: quickPrompts.map((item) => item.text),
      });
      return {
        ...localResult,
        badge: localResult.verdict,
        source: 'local-fallback',
        debugReason,
      };
    };

    const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    if (!isOnline) {
      if (hasAudio) {
        setVoiceError('You are offline. Voice audio needs an internet connection; type your question to use the local offline calculator.');
        setIsLoading(false);
        return;
      }
      const localResp = buildOfflineLocalResponse('Device is offline (navigator.onLine === false)');
      setResponse(localResp);
      if (autoSpeak) speakResponse(localResp);
      setIsLoading(false);
      return;
    }

    if (useSearchGrounding && !hasAudio) {
      try {
        const { timeOfDay, localTimeStr } = getClientTimeContext();
        const res = await fetch('/api/gemini/grounded-search-panchang', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: q,
            dateStr: enrichedPanchang?.dateStr || 'Today',
            location: profile.location || 'India',
            language,
            timeOfDay,
            localTimeStr,
            panchangData: enrichedPanchang,
            udupiExtras,
            monthlyPanchangSummary,
            systemInstruction,
          }),
        });
        const data = await parseJsonResponse<{
          text?: string;
          voiceNarrationScript?: string;
          source?: 'gemini-live' | 'local-fallback';
          webLinks?: { title: string; uri: string }[];
        }>(res);
        if (res.ok && data && data.text && data.source === 'gemini-live') {
            const speechScript = audioNarration.formatForSpeech(
              data.voiceNarrationScript || data.text
            ).slice(0, 900);
            const groundedResp: AssistantResponse = {
              badge: 'VERIFIED ONLINE',
              verdict: 'Verified Online',
              title: 'Google Search Grounded Result',
              answer: audioNarration.formatForSpeech(data.text),
              citations: ['Google Search Live Web', 'Nirayana Astronomical Ephemeris'],
              actionPoints: [
                'Verified live with Google Search and JyotirVeda Panchanga data',
                'Cross-check regional sunrise and sunset timings before starting your puja',
              ],
              webLinks: Array.isArray(data.webLinks) ? data.webLinks : [],
              voiceNarrationScript: speechScript,
              source: 'gemini-live',
            };
            setResponse(groundedResp);
            if (autoSpeak) speakResponse(groundedResp);
            setIsLoading(false);
            return;
          }
      } catch (_err) {
        // Fall through cleanly to /api/gemini/agentic-rag-assistant
      }
    }

    try {
      const roomDb = AppRoomDatabase.getInstance();
      const learnedSummary = await roomDb.userOpinionDao.getLearnedPreferenceSummary();

      const needsMonthlyCalendar =
        hasAudio ||
        /\b(when|date|dates|which day|this month|next month|upcoming|calendar|saturday|sunday|monday|tuesday|wednesday|thursday|friday|somavara|mangalavara|budhavara|guruvara|shukravara|shanivara|ravivara|ekadashi|purnima|amavasya|pradosh|pradosham|chaturthi|sankashti|muhurta|homa|homam|puja|pooja|vrata|haircut|kshaur|travel|griha|wedding|marriage)\b/i.test(
          q
        ) ||
        /ದಿನಾಂಕ|ತಿಂಗಳು|ಮುಹೂರ್ತ|ಹೋಮ|ಪೂಜೆ|शनि|सोम|तिथि|मुहूर्त|होम|पूजा|एकादशी|पूर्णिमा|अमावस्या|నెల|ముహూర్తం|హోమం|பூஜை|முகூர்த்தம்|മാസം|മുഹൂർത്തം|तिथिः|मुഹूर्तः/.test(
          q
        );

      const compactUserProfile = {
        janmaRashi: profile.rashi || '',
        janmaNakshatra: profile.nakshatra || '',
        pada: profile.pada,
        occupation: activeOccupation,
        currentLivingCity: profile.location || 'Bengaluru Urban, Karnataka',
        currentLivingState: profile.state || '',
        regionalTradition: regionalTradition.badgeLabel,
      };

      const compactTodayPanchang = enrichedPanchang
        ? {
            dateStr: enrichedPanchang.dateStr,
            vara: enrichedPanchang.vara,
            sunrise: enrichedPanchang.sunrise,
            sunset: enrichedPanchang.sunset,
            tithi: {
              name: enrichedPanchang.tithi.name,
              paksha: enrichedPanchang.tithi.paksha,
              endTime: enrichedPanchang.tithi.endTime,
            },
            nakshatra: {
              name: enrichedPanchang.nakshatra.name,
              pada: enrichedPanchang.nakshatra.pada,
              endTime: enrichedPanchang.nakshatra.endTime,
            },
            moonSign: enrichedPanchang.moonSign,
            yoga: { name: enrichedPanchang.yoga.name },
            karana: { name: enrichedPanchang.karana?.name || '' },
            abhijitMuhurta: enrichedPanchang.shubhaTimings?.abhijit || '',
            rahuKalam: enrichedPanchang.ashubhaTimings?.rahuKalam || '',
            yamagandam: enrichedPanchang.ashubhaTimings?.yamaganda || '',
            gulikaKalam: enrichedPanchang.ashubhaTimings?.gulikaKalam || '',
            dishaShoola: enrichedPanchang.dishaShoola || '',
            agniVasa: enrichedPanchang.agniVasa || '',
            taraBala: todayTaraBala
              ? { name: todayTaraBala.name, nature: todayTaraBala.nature }
              : null,
            chandraBala: todayChandraBala
              ? {
                  houseNumber: todayChandraBala.houseNumber,
                  nature: todayChandraBala.nature,
                  isChandrashtama: todayChandraBala.isChandrashtama,
                }
              : null,
          }
        : null;

      const compactMonthlyText = needsMonthlyCalendar
        ? monthlyPanchangSummary
            .slice(0, 30)
            .map((item) => {
              const cleanTithi = `${item.paksha || ''} ${item.tithi || ''}`
                .replace(/^(Shukla|Krishna)\s+(Shukla|Krishna)\b/i, '$1')
                .trim();
              const events =
                Array.isArray(item.specialEvents) && item.specialEvents.length > 0
                  ? ` | ${item.specialEvents.join(', ')}`
                  : '';
              return `${item.date} (${item.vara}): ${cleanTithi}, ${item.nakshatra} | Abhijit ${item.abhijitMuhurta} | Rahu ${item.rahuKalam}${events}`;
            })
            .join('\n')
        : undefined;

      const { timeOfDay, localTimeStr } = getClientTimeContext();
      const res = await fetch('/api/gemini/agentic-rag-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          ...(voicePayload?.audioBase64
            ? {
                audioBase64: voicePayload.audioBase64,
                audioMimeType: voicePayload.audioMimeType,
              }
            : {}),
          language,
          timeOfDay,
          localTimeStr,
          userProfile: compactUserProfile,
          todayPanchang: compactTodayPanchang,
          ...(compactMonthlyText ? { monthlyPanchangSummary: compactMonthlyText } : {}),
          ...(learnedSummary ? { userLearnedPreferences: learnedSummary } : {}),
        }),
      });

      const data = await parseJsonResponse<AssistantResponse & { error?: string }>(res);
      if (!res.ok || !data || data.error) {
        const errMsg = data?.error || `AI Guru could not complete your request (Status ${res.status}). Please try again.`;
        throw new Error(errMsg);
      }

      if (hasAudio && data.userTranscript && data.userTranscript.trim()) {
        const transcriptClean = data.userTranscript.trim();
        setSpokenTranscript(transcriptClean);
        setQuery(transcriptClean);
      }

      const resolvedBadge = (data.badge || data.verdict || 'VEDIC PANCHANGA').trim();
      const speechSafeResp: AssistantResponse = {
        ...data,
        badge: resolvedBadge,
        verdict: resolvedBadge,
        source: data.source || 'gemini-live',
        answer: audioNarration.formatForSpeech(data.answer || ''),
        voiceNarrationScript: audioNarration.formatForSpeech(
          data.voiceNarrationScript || data.answer || ''
        ),
      };
      setResponse(speechSafeResp);
      if (autoSpeak) speakResponse(speechSafeResp);
    } catch (err) {
      const debugReason = err instanceof Error ? err.message : 'Unable to reach Gemini API right now.';
      if (q || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
        const fallbackResp = buildOfflineLocalResponse(debugReason);
        setResponse(fallbackResp);
        if (autoSpeak) speakResponse(fallbackResp);
      } else {
        setVoiceError(debugReason);
      }
    } finally {
      setIsLoading(false);
      setIsTranscribingVoice(false);
    }
  };

  // --- Hybrid MediaRecorder + Concurrent SpeechRecognition + Silence VAD -> Gemini Multimodal Audio Input ---
  const handleToggleVoiceDictation = async () => {
    if (isRecordingVoice) {
      try {
        if (recognitionRef.current) {
          try {
            recognitionRef.current.stop();
          } catch (_) {}
        }
        mediaRecorderRef.current?.stop();
      } catch (_) {
        stopDictationResources();
      }
      return;
    }

    setVoiceError(null);
    setSpokenTranscript(null);
    liveVoiceTextRef.current = '';
    audioNarration.stop();
    setIsPlayingAudio(false);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setVoiceError('Voice input requires an internet connection. Please type or tap a quick question below for instant offline Vedic answers.');
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setVoiceError('Voice input is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      dictationStreamRef.current = stream;
      recordedChunksRef.current = [];
      hasSpokenRef.current = false;
      lastSpeechAtRef.current = performance.now();

      const supportedMime =
        typeof MediaRecorder !== 'undefined' && typeof MediaRecorder.isTypeSupported === 'function'
          ? MediaRecorder.isTypeSupported('audio/webm')
            ? 'audio/webm'
            : MediaRecorder.isTypeSupported('audio/mp4')
              ? 'audio/mp4'
              : ''
          : '';
      const cleanChosenMime = supportedMime ? supportedMime.split(';')[0].trim() : '';
      const recorder = cleanChosenMime
        ? new MediaRecorder(stream, { mimeType: cleanChosenMime })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      // Concurrent best-effort SpeechRecognition for live interim transcript preview while speaking
      try {
        const SpeechRecognitionCtor =
          (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).SpeechRecognition ||
          (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).webkitSpeechRecognition;
        if (SpeechRecognitionCtor) {
          const recognition = new SpeechRecognitionCtor();
          recognition.lang = LANGUAGE_OPTIONS.find((l) => l.code === language)?.speechCode || 'en-IN';
          recognition.continuous = true;
          recognition.interimResults = true;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          recognition.onresult = (event: any) => {
            let fullText = '';
            for (let i = 0; i < event.results.length; i++) {
              fullText += event.results[i][0]?.transcript || '';
            }
            const trimmed = fullText.trim();
            if (trimmed) {
              liveVoiceTextRef.current = trimmed;
              hasSpokenRef.current = true;
              lastSpeechAtRef.current = performance.now();
              setQuery(trimmed);
            }
          };
          recognition.onerror = () => {
            // Best-effort live preview only; Gemini multimodal audio still processes all 7 languages
          };
          recognition.start();
          recognitionRef.current = recognition;
        }
      } catch {
        // Browser SpeechRecognition unavailable — Gemini multimodal audio handles transcription
      }

      // Setup live waveform visualizer & ~2-second post-speech silence auto-stop
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const audioCtx = new AudioCtx();
          vadCtxRef.current = audioCtx;
          const source = audioCtx.createMediaStreamSource(stream);
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 1024;
          source.connect(analyser);
          const dataArr = new Uint8Array(analyser.fftSize);

          let lastBarUpdate = 0;
          const tick = () => {
            if (!mediaRecorderRef.current || mediaRecorderRef.current.state !== 'recording') return;
            analyser.getByteTimeDomainData(dataArr);
            let sumSq = 0;
            for (let i = 0; i < dataArr.length; i++) {
              const norm = (dataArr[i] - 128) / 128;
              sumSq += norm * norm;
            }
            const rms = Math.sqrt(sumSq / dataArr.length);
            const nowMs = performance.now();

            if (nowMs - lastBarUpdate > 75) {
              lastBarUpdate = nowMs;
              const amp = Math.min(1, Math.max(0.18, rms * 10));
              setVoiceWaveform([
                Math.max(0.2, amp * 0.65),
                Math.max(0.25, amp * 0.9),
                amp,
                Math.max(0.28, amp * 0.95),
                Math.max(0.22, amp * 0.8),
                Math.max(0.25, amp * 0.85),
                Math.max(0.2, amp * 0.6),
              ]);
            }

            if (rms > 0.022) {
              hasSpokenRef.current = true;
              lastSpeechAtRef.current = nowMs;
            } else if (hasSpokenRef.current && nowMs - lastSpeechAtRef.current > 2000) {
              try {
                recognitionRef.current?.stop();
              } catch (_) {}
              try {
                mediaRecorderRef.current?.stop();
              } catch (_) {
                stopDictationResources();
              }
              return;
            }

            vadRafRef.current = requestAnimationFrame(tick);
          };
          vadRafRef.current = requestAnimationFrame(tick);
        }
      } catch {
        // Non-fatal if AudioContext analyser blocked; manual stop still works
      }

      maxRecordTimerRef.current = window.setTimeout(() => {
        if (mediaRecorderRef.current?.state === 'recording') {
          try {
            recognitionRef.current?.stop();
          } catch (_) {}
          try {
            mediaRecorderRef.current.stop();
          } catch (_) {
            stopDictationResources();
          }
        }
      }, 25000);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          recordedChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        if (vadRafRef.current !== null) {
          cancelAnimationFrame(vadRafRef.current);
          vadRafRef.current = null;
        }
        if (maxRecordTimerRef.current !== null) {
          window.clearTimeout(maxRecordTimerRef.current);
          maxRecordTimerRef.current = null;
        }
        if (recognitionRef.current) {
          try {
            recognitionRef.current.stop();
          } catch (_) {}
          recognitionRef.current = null;
        }
        if (vadCtxRef.current) {
          try {
            void vadCtxRef.current.close();
          } catch (_) {}
          vadCtxRef.current = null;
        }
        setIsRecordingVoice(false);

        // Allow any trailing ondataavailable event flush before assembling the final Blob
        await new Promise((r) => window.setTimeout(r, 90));

        stream.getTracks().forEach((t) => t.stop());
        dictationStreamRef.current = null;

        const baseMimeType = (recorder.mimeType || cleanChosenMime || 'audio/webm').split(';')[0].trim() || 'audio/webm';
        const audioBlob = new Blob(recordedChunksRef.current, { type: baseMimeType });
        const fallbackVoiceText = liveVoiceTextRef.current.trim();
        recordedChunksRef.current = [];

        if (audioBlob.size < 250) {
          if (fallbackVoiceText) {
            await handleAsk(fallbackVoiceText, true);
          } else {
            setVoiceError('No audio captured. Please speak clearly after tapping the mic and try again.');
          }
          return;
        }

        setIsTranscribingVoice(true);
        try {
          const base64Audio: string = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const result = typeof reader.result === 'string' ? reader.result : '';
              const payload = result.includes(',') ? result.split(',')[1] : result;
              resolve(payload);
            };
            reader.onerror = () => reject(new Error('Failed to encode audio recording'));
            reader.readAsDataURL(audioBlob);
          });

          if (!base64Audio) {
            if (fallbackVoiceText) {
              await handleAsk(fallbackVoiceText, true);
              return;
            }
            throw new Error('Could not encode spoken audio. Please speak again or type.');
          }

          // Always strip codec suffix before sending to backend for Gemini inlineData compatibility
          const cleanPayloadMime = (audioBlob.type || baseMimeType || 'audio/webm').split(';')[0].trim() || 'audio/webm';

          // Directly invoke multimodal AI Guru endpoint with recorded audio (+ interim text hint if available)
          await handleAsk(fallbackVoiceText, true, {
            audioBase64: base64Audio,
            audioMimeType: cleanPayloadMime,
          });
        } catch (err) {
          setVoiceError(err instanceof Error ? err.message : 'Voice question could not be processed.');
          setIsTranscribingVoice(false);
        }
      };

      recorder.start(250);
      setIsRecordingVoice(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Microphone permission denied.';
      setVoiceError(
        msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('not allowed')
          ? 'Microphone permission denied. Please allow mic access or type below.'
          : msg
      );
      stopDictationResources();
    }
  };

  const handleToggleAudio = () => {
    if (audioLockRef.current || isPlayingAudio) {
      audioLockRef.current = false;
      stopUnifiedNarration();
      setIsPlayingAudio(false);
    } else if (response) {
      speakResponse(response);
    }
  };

  const handleSendFeedback = async (type: 'liked' | 'disliked') => {
    if (!response) return;
    setFeedbackGiven(type);

    try {
      const roomDb = AppRoomDatabase.getInstance();
      await roomDb.userOpinionDao.insert({
        id: `op_${Date.now()}`,
        category: 'ai_assistant',
        sentiment: type === 'liked' ? 'positive' : 'negative',
        featureContext: `${response.title}: ${query.slice(0, 40)}`,
        comment: type === 'liked' ? 'Devotee found advice clear and helpful' : 'Devotee desired different timing or approach',
        rating: type === 'liked' ? 5 : 2,
        learnedContextTag: type === 'liked' ? 'prefers_concise_vedic_guidance' : 'desires_alternate_muhurta',
        createdAt: Date.now(),
      });
    } catch (e) {
      console.warn('Failed to save opinion feedback:', e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-t-2xl sm:rounded-3xl shadow-2xl border border-amber-300 w-full max-w-2xl h-[92dvh] sm:h-auto sm:max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-gradient-to-r from-amber-700 via-orange-600 to-amber-800 px-4 sm:px-6 py-3.5 sm:py-4 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-xs shrink-0">
              <Sparkles className="w-6 h-6 text-amber-200" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-serif text-lg font-bold">
                  {t('appTitle')} · {t('aiGuru')}
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-300/30 text-amber-100 border border-amber-300/40 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-amber-200" />
                  Voice & Text
                </span>
              </div>
              <p className="text-[11px] text-amber-100/90">
                {language === 'kn'
                  ? 'ಧ್ವನಿ ಮತ್ತು ಪಠ್ಯದ ಮೂಲಕ ಶಾಸ್ತ್ರೋಕ್ತ ಮುಹೂರ್ತ, ತಾರಾಬಲ ಮಾರ್ಗದರ್ಶಿ'
                  : language === 'hi'
                  ? 'आवाज़ एवं पाठ द्वारा शास्त्रोक्त मुहूर्त व ताराबल मार्गदर्शक'
                  : language === 'ta'
                  ? 'குரல் மற்றும் உரை வழி சாஸ்திர முகூர்த்த வழிகாட்டி'
                  : language === 'te'
                  ? 'వాయిస్ మరియు టెక్స్ట్ ద్వారా శాస్త్రోక్త ముహూర్త మార్గదర్శి'
                  : language === 'ml'
                  ? 'ശബ്ദത്തിലൂടെയും എഴുത്തിലൂടെയും ശാസ്ത്രീയ മുഹൂർത്ത മാർഗ്ഗനിർദ്ദേശം'
                  : 'Ask by voice (mic) or text — Panchanga, Muhurta & Shastra Guide'}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              stopDictationResources();
              stopUnifiedNarration();
              onClose();
            }}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-white/20 text-white/90 hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label="Close AI Guru modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Suggestion Chips */}
        <div className="p-3 bg-amber-50/60 border-b border-amber-200/60 overflow-x-auto scrollbar-none flex gap-2">
          {quickPrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => {
                setQuery(p.text);
                handleAsk(p.text);
              }}
              disabled={isLoading || isTranscribingVoice || isRecordingVoice}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap bg-white hover:bg-amber-100 text-amber-950 border border-amber-200/80 shadow-2xs hover:border-amber-300 transition-all flex items-center gap-1.5 disabled:opacity-50 shrink-0 cursor-pointer"
            >
              <span>{p.label}</span>
            </button>
          ))}
        </div>

        {/* Response Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {spokenTranscript && (
            <div className="flex justify-end animate-in fade-in">
              <div className="max-w-[85%] rounded-2xl rounded-br-md bg-amber-600 text-white px-4 py-2.5 text-xs sm:text-sm shadow-xs">
                <div className="text-[10px] uppercase tracking-wider text-amber-100 font-bold mb-0.5 flex items-center gap-1">
                  <Mic className="w-3 h-3" />
                  <span>Spoken Question</span>
                </div>
                <p className="font-medium leading-relaxed">{spokenTranscript}</p>
              </div>
            </div>
          )}

          {(isLoading || isTranscribingVoice) && (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
              <Loader2 className="w-8 h-8 text-amber-600 animate-spin" />
              <div className="text-xs font-bold text-slate-700">
                {isTranscribingVoice ? 'Listening to your voice & consulting Shastras...' : t('consultingShastras')}
              </div>
              <p className="text-[11px] text-stone-500 max-w-xs">
                {language === 'kn'
                  ? 'ತಿಥಿ, ನಕ್ಷತ್ರ, ತಾರಾಬಲ ಹಾಗೂ ಧರ್ಮಶಾಸ್ತ್ರಗಳ ಸೂತ್ರಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ.'
                  : language === 'hi'
                  ? 'तिथि, नक्षत्र, ताराबल एवं धर्मशास्त्र के सूत्रों का विश्लेषण किया जा रहा है।'
                  : language === 'ta'
                  ? 'திதி, நட்சத்திரம், தாராபலம் மற்றும் சாஸ்திர விதிகள் ஆராயப்படுகின்றன.'
                  : language === 'te'
                  ? 'తిథి, నక్షత్రం, తారాబలం మరియు ధర్మశాస్త్ర సూత్రాలను విశ్లేషిస్తున్నారు.'
                  : language === 'ml'
                  ? 'തിഥി, നക്ഷത്രം, താരാബലം, ധർമ്മശാസ്ത്ര സൂത്രങ്ങൾ എന്നിവ പരിശോധിക്കുന്നു.'
                  : 'Analyzing Tithi, Nakshatra, Tara Bala, and canonical shastras for your profile.'}
              </p>
            </div>
          )}

          {!isLoading && !isTranscribingVoice && !response && (
            <div className="py-10 text-center space-y-3 max-w-sm mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
                <Compass className="w-6 h-6 animate-pulse" />
              </div>
              <h3 className="font-serif font-bold text-slate-900 text-sm sm:text-base">
                {t('askAiGuru')}
              </h3>
              <p className="text-xs text-stone-500">
                {language === 'kn'
                  ? 'ಬರೆಯಿರಿ ಅಥವಾ ಮೈಕ್ ಒತ್ತಿ ಮಾತನಾಡಿ — ಮುಹೂರ್ತ, ತಾರಾಬಲ ಮತ್ತು ವ್ರತ ಮಾಹಿತಿ ಪಡೆಯಿರಿ.'
                  : language === 'hi'
                  ? 'टाइप करें या माइक दबाकर बोलें — मुहूर्त, ताराबल और व्रत नियम जानें।'
                  : language === 'ta'
                  ? 'தட்டச்சு செய்யவும் அல்லது மைக் மூலம் பேசவும் — முகூர்த்தம், தாராபலம் விவரங்களைப் பெறுங்கள்.'
                  : language === 'te'
                  ? 'టైప్ చేయండి లేదా మైక్‌తో మాట్లాడండి — ముహూర్తం, తారాబలం మరియు వ్రత వివరాలు పొందండి.'
                  : language === 'ml'
                  ? 'ടൈപ്പ് ചെയ്യുക അല്ലെങ്കിൽ മൈക്ക് വഴി സംസാരിക്കുക — മുഹൂർത്തം, താരാബലം വിവരങ്ങൾ നേടുക.'
                  : 'Type your question or tap the mic to speak — grounded in canonical Vedic texts and your personalized profile.'}
              </p>
            </div>
          )}

          {!isLoading && !isTranscribingVoice && response && (
            <div className="space-y-4 animate-in fade-in">
              {/* Verdict Header */}
              <div className="flex items-center justify-between gap-2 p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                        (response.badge || response.verdict || '').toLowerCase().includes('auspicious') ||
                        (response.badge || response.verdict || '').toLowerCase().includes('favorable') ||
                        (response.badge || response.verdict || '').toLowerCase().includes('muhurta') ||
                        (response.badge || response.verdict || '').includes('ಶುಭ')
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : (response.badge || response.verdict || '').toLowerCase().includes('out of scope')
                          ? 'bg-stone-200 text-stone-700 border border-stone-300'
                          : 'bg-amber-100 text-amber-800 border border-amber-300'
                      }`}
                    >
                      {response.badge || response.verdict || 'VEDIC PANCHANGA'}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                        response.source === 'gemini-live'
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                          : 'bg-stone-100 text-stone-600 border-stone-300'
                      }`}
                      title={
                        response.source === 'gemini-live'
                          ? `Powered live by ${response.modelUsed || 'gemini-2.5-flash'}`
                          : response.debugReason || 'Computed by local Panchanga engine'
                      }
                    >
                      {response.source === 'gemini-live' ? 'Gemini AI Guru' : 'Offline Panchanga Engine'}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base mt-1">
                    {response.title}
                  </h3>
                  {response.source === 'local-fallback' && response.debugReason && (
                    <p className="text-[10px] text-amber-700/90 mt-0.5">
                      Fallback reason: {response.debugReason}
                    </p>
                  )}
                </div>

                {/* Audio Button */}
                <button
                  onClick={handleToggleAudio}
                  onPointerEnter={() => {
                    const text = response.voiceNarrationScript || response.answer;
                    const speechCode = LANGUAGE_OPTIONS.find((l) => l.code === language)?.speechCode || 'en-IN';
                    audioNarration.prefetch(text, speechCode);
                  }}
                  className={`p-2 px-3 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                    isPlayingAudio
                      ? 'bg-amber-600 text-white border-amber-600 shadow-md'
                      : 'bg-white hover:bg-amber-50 text-amber-900 border-amber-300'
                  }`}
                  title={isPlayingAudio ? 'Stop Speech' : 'Listen with Multilingual Audio'}
                >
                  {isPlayingAudio ? (
                    <VolumeX className="w-4 h-4 animate-pulse text-white" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-amber-700" />
                  )}
                  <span className="text-xs font-bold">
                    {isPlayingAudio ? 'Stop' : t('listenAudio')}
                  </span>
                </button>
              </div>

              {/* Direct Concise Answer */}
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
                {response.answer}
              </div>

              {/* Actionable Points */}
              {response.actionPoints && response.actionPoints.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
                  <div className="text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-2">
                    {t('actionPoints')}
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {response.actionPoints.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Shastric RAG Citations */}
              {response.citations && response.citations.length > 0 && (
                <div className="px-3 py-2 rounded-xl bg-amber-100/50 border border-amber-200/80 flex items-center gap-2 text-[11px] text-amber-950 font-medium">
                  <BookOpen className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <span className="text-amber-800 font-bold">{t('ragCitations')}</span>
                  <span className="truncate">{response.citations.join(' · ')}</span>
                </div>
              )}

              {/* Verified Web Grounding Sources */}
              {useSearchGrounding && response.source === 'gemini-live' && response.webLinks && response.webLinks.length > 0 && (
                <div className="space-y-2 p-3 rounded-2xl bg-blue-50/70 border border-blue-200">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-blue-900 flex items-center justify-between">
                    <span>🌐 Verified Google Search Sources ({response.webLinks.length})</span>
                    <span className="text-[9px] bg-blue-200 text-blue-900 px-1.5 py-0.5 rounded font-semibold">Live Search</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {response.webLinks.map((wl, idx) => (
                      <a
                        key={idx}
                        href={wl.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-xl bg-white border border-blue-200 hover:border-blue-400 text-[11px] text-blue-900 font-semibold flex items-center justify-between gap-1.5 shadow-2xs hover:bg-blue-50 transition-colors group"
                      >
                        <span className="truncate">{wl.title || wl.uri}</span>
                        <ExternalLink className="w-3 h-3 text-blue-600 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Train AI from User Opinion Buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-stone-200 text-xs">
                <span className="text-stone-500 text-[11px]">
                  {feedbackGiven ? (
                    <span className="text-emerald-700 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {t('aiFeedbackLearned')}
                    </span>
                  ) : (
                    t('trainAiOpinion')
                  )}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleSendFeedback('liked')}
                    disabled={Boolean(feedbackGiven)}
                    className={`p-1.5 px-2.5 rounded-lg border text-xs flex items-center gap-1 transition-colors cursor-pointer ${
                      feedbackGiven === 'liked'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold'
                        : 'bg-white hover:bg-stone-100 text-stone-600 border-stone-200'
                    }`}
                    title="Helpful advice"
                  >
                    <ThumbsUp className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-[11px]">
                      {language === 'kn' ? 'ಉಪಯುಕ್ತ' : language === 'hi' ? 'उपयोगी' : language === 'ta' ? 'பயனுள்ளது' : language === 'te' ? 'ఉపయోగకరం' : language === 'ml' ? 'ഉപയോഗപ്രദം' : language === 'sa' ? 'उपयुक्तम्' : 'Helpful'}
                    </span>
                  </button>
                  <button
                    onClick={() => handleSendFeedback('disliked')}
                    disabled={Boolean(feedbackGiven)}
                    className={`p-1.5 px-2.5 rounded-lg border text-xs flex items-center gap-1 transition-colors cursor-pointer ${
                      feedbackGiven === 'disliked'
                        ? 'bg-rose-100 text-rose-800 border-rose-300 font-bold'
                        : 'bg-white hover:bg-stone-100 text-stone-600 border-stone-200'
                    }`}
                    title="Unhelpful"
                  >
                    <ThumbsDown className="w-3.5 h-3.5 text-rose-600" />
                    <span className="text-[11px]">
                      {language === 'kn' ? 'ಅನುಪಯುಕ್ತ' : language === 'hi' ? 'अनुपयोगी' : language === 'ta' ? 'பயனற்றது' : language === 'te' ? 'అనుపయోగకరం' : language === 'ml' ? 'ഉപയോഗശൂന്യം' : language === 'sa' ? 'अनुपयुक्तम्' : 'Unhelpful'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Unified Gemini-Style Input Bar (Mic Voice Input + Text Input) */}
        <div className="p-3 sm:p-4 bg-stone-50 border-t border-stone-200 space-y-2">
          {/* Grounding Mode Switch */}
          <div className="flex items-center justify-between text-xs gap-2">
            <button
              type="button"
              onClick={() => setUseSearchGrounding(!useSearchGrounding)}
              className={`px-2.5 py-1 rounded-xl font-bold text-[11px] flex items-center gap-1.5 transition-all cursor-pointer ${
                useSearchGrounding
                  ? 'bg-blue-600 text-white shadow-2xs border border-blue-700'
                  : 'bg-white text-stone-600 border border-stone-300 hover:bg-stone-100'
              }`}
            >
              <span>🌐 Google Search Grounding</span>
              <span
                className={`text-[9px] px-1 py-0.2 rounded font-mono ${
                  useSearchGrounding ? 'bg-blue-800 text-white' : 'bg-stone-200 text-stone-700'
                }`}
              >
                {useSearchGrounding ? 'ON' : 'OFF'}
              </span>
            </button>
            <span className="text-[10px] text-stone-400">
              {isRecordingVoice
                ? 'Listening... tap mic again to send'
                : useSearchGrounding
                ? 'Live verified web search'
                : 'Mic or text · Canonical Shastras RAG'}
            </span>
          </div>

          {isRecordingVoice && (
            <div className="px-3.5 py-2 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-3 animate-in fade-in">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping shrink-0" />
                <span className="text-xs font-bold text-rose-900 truncate">
                  Listening... Speak your Panchanga question
                </span>
              </div>
              <div className="flex items-center gap-1 h-6 shrink-0" aria-hidden="true">
                {voiceWaveform.map((bar, idx) => (
                  <span
                    key={idx}
                    style={{ height: `${Math.round(bar * 22)}px` }}
                    className="w-1 rounded-full bg-rose-500 transition-all duration-75"
                  />
                ))}
              </div>
            </div>
          )}

          {voiceError && (
            <div className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] flex items-center justify-between gap-2">
              <span>{voiceError}</span>
              <button
                type="button"
                onClick={() => setVoiceError(null)}
                className="text-rose-500 hover:text-rose-800 font-bold cursor-pointer"
              >
                ×
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk(query);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder={
                isRecordingVoice
                  ? 'Listening to your voice... tap stop to send'
                  : language === 'kn'
                  ? 'ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಬರೆಯಿರಿ ಅಥವಾ ಮೈಕ್ ಒತ್ತಿ...'
                  : language === 'hi'
                  ? 'अपना प्रश्न लिखें या माइक दबाएँ...'
                  : language === 'te'
                  ? 'మీ ప్రశ్నను రాయండి లేదా మైక్ నొక్కండి...'
                  : language === 'ta'
                  ? 'உங்கள் கேள்வியை எழுதவும் அல்லது மைக்கை அழுத்தவும்...'
                  : language === 'ml'
                  ? 'നിങ്ങളുടെ ചോദ്യം എഴുതുക അല്ലെങ്കിൽ മൈക്ക് അമർത്തുക...'
                  : 'Ask AI Guru by typing or tapping the mic...'
              }
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={isLoading || isTranscribingVoice}
              className="flex-1 px-4 py-2.5 bg-white border border-stone-300 rounded-2xl text-xs sm:text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-xs"
            />

            {/* Mic Voice Input Button (Gemini style) */}
            <button
              type="button"
              onClick={handleToggleVoiceDictation}
              disabled={isLoading || isTranscribingVoice}
              title={isRecordingVoice ? 'Stop & Send Voice Query' : 'Speak Question'}
              className={`p-2.5 rounded-2xl border transition-all shrink-0 cursor-pointer flex items-center justify-center ${
                isRecordingVoice
                  ? 'bg-rose-600 text-white border-rose-700 animate-pulse shadow-md'
                  : 'bg-white hover:bg-amber-50 text-amber-800 border-stone-300 hover:border-amber-400'
              }`}
            >
              {isRecordingVoice ? (
                <Square className="w-4 h-4 fill-current" />
              ) : isTranscribingVoice ? (
                <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
            </button>

            {/* Submit Text Button */}
            <button
              type="submit"
              disabled={!query.trim() || isLoading || isTranscribingVoice || isRecordingVoice}
              className="px-4 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 disabled:opacity-50 transition-all shadow-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {language === 'kn'
                  ? 'ಕೇಳಿ'
                  : language === 'hi'
                  ? 'पूछें'
                  : language === 'te'
                  ? 'అడగండి'
                  : language === 'ta'
                  ? 'கேட்க'
                  : language === 'ml'
                  ? 'ചോദിക്കുക'
                  : 'Ask'}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
