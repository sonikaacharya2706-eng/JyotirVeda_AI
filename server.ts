import express from 'express';
import dotenv from 'dotenv';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import WebSocket from 'ws';
import * as Astronomy from 'astronomy-engine';

dotenv.config({ quiet: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '15mb' }));

function getGeminiApiKey(): string {
  return (process.env.GEMINI_API_KEY || '').trim().replace(/^["']|["']$/g, '');
}

let _aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI {
  if (!_aiClient) {
    _aiClient = new GoogleGenAI({
      apiKey: getGeminiApiKey(),
    });
  }
  return _aiClient;
}

// Warm, caring close-friend & Vedic companion systemInstruction shared across all JyotirVeda AI endpoints
const JYOTIRVEDA_SCHOLAR_SYSTEM_INSTRUCTION = `You are JyotirVeda AI, a warm, caring, knowledgeable friend who deeply understands Vedic traditions—never a robotic assistant or stiff announcer reading raw data as-is.

CRITICAL RULES:
1. LANGUAGE LOCK: Detect the exact spoken or written language of the user (Kannada, Telugu, Sanskrit, Malayalam, Hindi, Tamil, or English). Your ENTIRE response MUST be written 100% in that exact language and native script. NEVER write in English unless the user's input itself is in English.
2. SPEAK LIKE A CLOSE FRIEND: Talk the way a thoughtful, comforting friend chats over a warm cup of tea or coffee at this hour—warm, relaxed, encouraging, and genuinely human. Always match the user's current time of day (never say good morning when it is afternoon, evening, or night). Never read out Panchanga fields or timings mechanically like a bot reciting a list; weave them naturally into warm, practical everyday guidance.
3. ZERO ROBOTIC TEXT: Do NOT use bullet points, numbered lists, bold labels (such as "Transcription:" or "Response:"), markdown symbols (**, ##, *, [ ], backticks, pipes), robotic openers ("Certainly!", "As an AI...", "Here is the Panchang data:"), or robotic closers ("In conclusion", "Feel free to ask more questions."). Start directly with warm insight or friendly guidance.
4. NATURAL SPOKEN FLOW: Write in smooth, everyday spoken sentences with natural commas and pauses, matching the relaxed, gentle human voice cadence of our native .wav audio samples in public/assets/voice-samples/.
5. CULTURALLY AUTHENTIC & GROUNDED: Weave traditional Sanskrit terms (Tithi, Nakshatra, Rahu Kalam, Abhijit Muhurta, Tara Bala, Yoga, Karana) naturally in context, followed by brief, intuitive explanations in plain friendly words.`;

function resolveLanguageName(language?: string, queryText?: string): string {
  const q = String(queryText || '');
  // Auto-detect native Indian script directly from user's spoken/typed query for strict Language Lock
  if (/[\u0C80-\u0CFF]/.test(q)) return 'Kannada';
  if (/[\u0C00-\u0C7F]/.test(q)) return 'Telugu';
  if (/[\u0D00-\u0D7F]/.test(q)) return 'Malayalam';
  if (/[\u0B80-\u0BFF]/.test(q)) return 'Tamil';
  if (/[\u0900-\u097F]/.test(q)) {
    // Distinguish Sanskrit markers from Hindi when Devanagari is used
    if (/(?:अद्य|किम्|भवति|अस्ति|कः|कीदृशम्|संस्कृत|प्रभावीभूतम्|उल्लेखयता|भणितं|यत्|॥)/.test(q)) {
      return 'Sanskrit';
    }
    const hint = String(language || '').toLowerCase().trim();
    return hint === 'sa' || hint === 'sanskrit' ? 'Sanskrit' : 'Hindi';
  }
  const code = String(language || 'en').toLowerCase().trim();
  if (code === 'kn' || code === 'kannada') return 'Kannada';
  if (code === 'hi' || code === 'hindi') return 'Hindi';
  if (code === 'te' || code === 'telugu') return 'Telugu';
  if (code === 'ta' || code === 'tamil') return 'Tamil';
  if (code === 'ml' || code === 'malayalam') return 'Malayalam';
  if (code === 'sa' || code === 'sanskrit') return 'Sanskrit';
  return 'English';
}

type ServerTimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

const SERVER_TIME_GREETINGS: Record<ServerTimeOfDay, Record<string, string>> = {
  morning: {
    en: 'Good morning',
    kn: 'ಶುಭೋದಯ',
    hi: 'सुप्रभात',
    ta: 'சுப காலை',
    te: 'శుభోదయం',
    ml: 'സുപ്രഭാതം',
    sa: 'सुप्रभातम्',
  },
  afternoon: {
    en: 'Good afternoon',
    kn: 'ಶುಭ ಮಧ್ಯಾಹ್ನ',
    hi: 'शुभ दोपहर',
    ta: 'மதிய வணக்கம்',
    te: 'శుభ మధ్యాహ్నం',
    ml: 'ശുഭ മധ്യാഹ്നം',
    sa: 'शुभमध्याह्नम्',
  },
  evening: {
    en: 'Good evening',
    kn: 'ಶುಭ ಸಂಜೆ',
    hi: 'शुभ संध्या',
    ta: 'மாலை வணக்கம்',
    te: 'శుభ సాయంత్రం',
    ml: 'ശുഭ സായാഹ്നം',
    sa: 'शुभसन्ध्या',
  },
  night: {
    en: 'Warm night blessings',
    kn: 'ಶುಭ ರಾತ್ರಿ',
    hi: 'शुभ रात्रि',
    ta: 'இனிய இரவு வணக்கம்',
    te: 'శుభ రాత్రి',
    ml: 'ശുഭ രാത്രി',
    sa: 'शुभरात्रिः',
  },
};

function getTimeAwareGreeting(
  timeOfDayRaw?: unknown,
  langRaw?: unknown,
  localTimeStrRaw?: unknown
): {
  period: ServerTimeOfDay;
  greeting: string;
  toneHint: string;
  localTimeLabel: string;
} {
  const rawPeriod = String(timeOfDayRaw || '').toLowerCase().trim();
  let period: ServerTimeOfDay;
  if (
    rawPeriod === 'morning' ||
    rawPeriod === 'afternoon' ||
    rawPeriod === 'evening' ||
    rawPeriod === 'night'
  ) {
    period = rawPeriod;
  } else {
    // Fallback to IST hour when client timeOfDay not sent
    const nowUtcMs = Date.now();
    const istHour = new Date(nowUtcMs + 5.5 * 3600 * 1000).getUTCHours();
    if (istHour >= 4 && istHour < 12) period = 'morning';
    else if (istHour >= 12 && istHour < 17) period = 'afternoon';
    else if (istHour >= 17 && istHour < 21) period = 'evening';
    else period = 'night';
  }

  const langHint = String(langRaw || 'en').toLowerCase().trim();
  const short =
    langHint.startsWith('kn') || langHint === 'kannada' ? 'kn' :
    langHint.startsWith('hi') || langHint === 'hindi' ? 'hi' :
    langHint.startsWith('ta') || langHint === 'tamil' ? 'ta' :
    langHint.startsWith('te') || langHint === 'telugu' ? 'te' :
    langHint.startsWith('ml') || langHint === 'malayalam' ? 'ml' :
    langHint.startsWith('sa') || langHint === 'sanskrit' ? 'sa' : 'en';

  const greeting = SERVER_TIME_GREETINGS[period][short] || SERVER_TIME_GREETINGS[period].en;
  const toneHint =
    period === 'morning'
      ? 'a calm, encouraging morning conversation (a gentle fresh start to the day)'
      : period === 'afternoon'
        ? 'a steady, supportive afternoon check-in (never use morning greetings)'
        : period === 'evening'
          ? 'a soothing, warm evening chat as the day settles down (never use morning greetings)'
          : 'a serene, comforting late-evening/night conversation wishing peaceful rest (never use morning greetings)';

  return {
    period,
    greeting,
    toneHint,
    localTimeLabel: typeof localTimeStrRaw === 'string' ? localTimeStrRaw.trim() : '',
  };
}

function buildScholarSystemInstruction(langName: string, clientSystemInstruction?: unknown): string {
  const base =
    typeof clientSystemInstruction === 'string' && clientSystemInstruction.trim().length > 40
      ? clientSystemInstruction.trim()
      : JYOTIRVEDA_SCHOLAR_SYSTEM_INSTRUCTION;
  return `${base}\n\nSTRICT LANGUAGE LOCK: Respond 100% in ${langName} using its authentic native script and warm, everyday spoken cadence. Never write in English if ${langName} is not English. Never include bullet lists, numbered lists, bold labels, or markdown symbols (**, ##, *, [ ]) in narrative or spoken text.`;
}

function stripMarkdownForSpeech(rawText: string): string {
  return String(rawText || '')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s*(?:[-*•]+|\d+[.)])\s+/gm, '')
    .replace(/\*\*/g, '')
    .replace(/__/g, '')
    .replace(/[\[\]`~#*_]/g, '')
    .replace(/\|/g, ', ')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/\s+([.,!?।॥])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildVerbatimTranscriptionPrompt(langName: string, clientPrompt?: unknown): string {
  if (typeof clientPrompt === 'string' && clientPrompt.trim().length > 40) {
    return clientPrompt.trim();
  }
  return `Perform a natural verbatim transcription of the spoken audio.
Rules:
1. Transcribe the user's speech verbatim in its original script (Kannada, Telugu, Malayalam, Hindi, Sanskrit, Tamil, or English)—do not translate or transliterate into Latin script unless English is spoken.
2. Preserve natural spoken cadence, authentic phrasing, and proper punctuation matching the speaker's pauses.
3. Preserve exact pronunciation and traditional spelling of temple names, deities, saints, and Sanskrit terms (such as Vasantika Devi, Jain Muni Sudatta, Kollur Mookambika, Tithi, Nakshatra, Rahu Kalam, Abhijit Muhurta).
4. Do not sanitize, paraphrase, or over-formalize the user's words.
5. Return ONLY the verbatim transcription with no quotes, markdown, or extra commentary.
Hint: Interface language is ${langName}, but always transcribe in the exact language and native script actually spoken.`;
}

// Resilient AI generator: uses gemini-2.5-flash with fallback to gemini-2.5-flash-lite
async function generateWithModelFallback(params: {
  contents: any;
  config?: any;
}) {
  const candidateModels = ['gemini-2.5-flash', 'gemini-2.5-flash-lite'];
  let lastErr: unknown = null;
  for (const model of candidateModels) {
    try {
      return await getAi().models.generateContent({
        ...params,
        model,
      });
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'JyotirVeda Panchang System' });
});

// Shuddha Drik Siddhanta Ganita (Udupi Sri Krishna Panchanga) Birth Chart & Ephemeris Endpoint
app.post('/api/vedic/calculate-birth-chart', (req, res) => {
  try {
    const { birthDate, birthTime, tzOffsetHours = 5.5 } = req.body;
    const [year, month, day] = (birthDate || '1995-05-15').split('-').map(Number);
    let hours = 6, minutes = 0;
    if (birthTime && typeof birthTime === 'string' && birthTime.includes(':')) {
      const isPM = /pm/i.test(birthTime);
      const isAM = /am/i.test(birthTime);
      const cleanTime = birthTime.replace(/[^\d:]/g, '');
      const [h, m] = cleanTime.split(':').map(Number);
      if (!isNaN(h)) {
        let hourVal = h;
        if (isPM && hourVal < 12) hourVal += 12;
        if (isAM && hourVal === 12) hourVal = 0;
        hours = hourVal;
      }
      if (!isNaN(m)) minutes = m;
    }

    // Strict local-to-UTC Date conversion using exact total offset minutes
    const tzOffset = Number.isFinite(Number(tzOffsetHours)) ? Number(tzOffsetHours) : 5.5;
    const totalOffsetMinutes = Math.round(tzOffset * 60);
    const utcMs = Date.UTC(year, month - 1, day, hours, minutes, 0) - totalOffsetMinutes * 60 * 1000;
    const birthDateTimeUTC = new Date(utcMs);

    const computeMoonSidereal = (d: Date) => {
      const time = Astronomy.MakeTime(d);
      const jdTT = time.tt + 2451545.0;
      const T = (jdTT - 2451545.0) / 36525.0;
      const ayanamsha = 23.85709233 + 1.396971278 * T - 0.0003086 * T * T;
      const geoMoonVector = Astronomy.GeoMoon(d);
      const moonEcliptic = Astronomy.Ecliptic(geoMoonVector);
      const tropicalMoonLon = ((moonEcliptic.elon % 360) + 360) % 360;
      const siderealMoonLong = (((tropicalMoonLon - ayanamsha) % 360) + 360) % 360;
      return { ayanamsha, tropicalMoonLon, siderealMoonLong };
    };

    const { ayanamsha, tropicalMoonLon, siderealMoonLong } = computeMoonSidereal(birthDateTimeUTC);

    // Nakshatra & Pada arcminute formula (800' per Nakshatra, 200' per Pada)
    const totalMinutes = siderealMoonLong * 60;
    const nakshatraIndex = Math.floor(totalMinutes / 800) % 27;
    const nakshatraNumber = nakshatraIndex + 1;
    const pada = (Math.floor(totalMinutes / 200) % 4) + 1;
    const remainderMinutes = totalMinutes % 800;
    const elapsedPercent = Math.round((remainderMinutes / 800) * 1000) / 10;
    const remainingPercent = Math.round((100 - elapsedPercent) * 10) / 10;

    const NAKSHATRAS = [
      'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
      'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
      'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
      'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta',
      'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
    ];

    // 12 Rashis (30 degrees each)
    const rashiIndex = Math.floor(siderealMoonLong / 30) % 12;
    const rashiNumber = rashiIndex + 1;
    const rashiDegree = siderealMoonLong % 30;
    const RASHIS = [
      'Mesha (Aries)', 'Vrishabha (Taurus)', 'Mithuna (Gemini)', 'Karka (Cancer)',
      'Simha (Leo)', 'Kanya (Virgo)', 'Tula (Libra)', 'Vrishchika (Scorpio)',
      'Dhanu (Sagittarius)', 'Makara (Capricorn)', 'Kumbha (Aquarius)', 'Meena (Pisces)'
    ];

    // Exact bisection transition finder for next Nakshatra & Rashi boundary
    const findMoonBoundaryUtcMs = (targetDeltaDeg: number, maxHours = 72): number => {
      const stepMs = 3 * 3600 * 1000;
      const steps = Math.ceil(maxHours / 3);
      let prevMs = utcMs;
      let prevLon = siderealMoonLong;
      let cum = 0;
      let loMs = utcMs;
      let loCum = 0;
      let hiMs = utcMs + stepMs;
      let found = false;

      for (let i = 1; i <= steps; i++) {
        const curMs = utcMs + i * stepMs;
        const curLon = computeMoonSidereal(new Date(curMs)).siderealMoonLong;
        const delta = ((curLon - prevLon + 540) % 360) - 180;
        const nextCum = cum + delta;
        if (nextCum >= targetDeltaDeg) {
          loMs = prevMs;
          loCum = cum;
          hiMs = curMs;
          found = true;
          break;
        }
        prevMs = curMs;
        prevLon = curLon;
        cum = nextCum;
      }
      if (!found) return utcMs + maxHours * 3600 * 1000;

      let left = loMs;
      let leftLon = computeMoonSidereal(new Date(left)).siderealMoonLong;
      let leftCum = loCum;
      let right = hiMs;
      for (let iter = 0; iter < 20; iter++) {
        const mid = Math.floor((left + right) / 2);
        const midLon = computeMoonSidereal(new Date(mid)).siderealMoonLong;
        const midCum = leftCum + (((midLon - leftLon + 540) % 360) - 180);
        if (midCum >= targetDeltaDeg) {
          right = mid;
        } else {
          left = mid;
          leftLon = midLon;
          leftCum = midCum;
        }
      }
      return right;
    };

    const formatLocalTime = (targetUtcMs: number) => {
      const localDate = new Date(targetUtcMs + totalOffsetMinutes * 60 * 1000);
      const h = localDate.getUTCHours();
      const m = localDate.getUTCMinutes();
      const ampm = h >= 12 ? 'PM' : 'AM';
      const h12 = h % 12 === 0 ? 12 : h % 12;
      return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
    };

    const nakRemDeg = (nakshatraIndex + 1) * (800 / 60) - siderealMoonLong;
    const rashiRemDeg = (rashiIndex + 1) * 30 - siderealMoonLong;
    const nakEndUtcMs = findMoonBoundaryUtcMs(nakRemDeg, 40);
    const rashiEndUtcMs = findMoonBoundaryUtcMs(rashiRemDeg, 72);

    res.json({
      algorithm: 'Shuddha Drik Siddhanta Ganita',
      rashi: RASHIS[rashiIndex],
      rashiIndex,
      rashiNumber,
      rashiDegree: Math.round(rashiDegree * 1000) / 1000,
      nakshatra: NAKSHATRAS[nakshatraIndex],
      nakshatraIndex,
      nakshatraNumber,
      pada,
      totalMinutes: Math.round(totalMinutes * 100) / 100,
      remainderMinutes: Math.round(remainderMinutes * 100) / 100,
      elapsedPercent,
      remainingPercent,
      nakshatraEndTime: formatLocalTime(nakEndUtcMs),
      rashiEndTime: formatLocalTime(rashiEndUtcMs),
      longitude: siderealMoonLong,
      tropicalMoonLon,
      ayanamsha: Math.round(ayanamsha * 10000) / 10000,
      birthDateTime: birthDateTimeUTC.toISOString(),
    });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Calculation error' });
  }
});

// AI-Driven Journaling Suggestions based on Mood, Past Entries, and Current Panchanga
app.post('/api/gemini/journal-prompt', async (req, res) => {
  try {
    const { mood, role, pastEntries, todayPanchang, date } = req.body;

    const prompt = `You are a wise Vedic astrology and mindfulness journaling mentor for the JyotirVeda Panchanga system.
The devotee has selected:
- Role/Profile: ${role || 'General Devotee'}
- Current Mood/Energy State: ${mood || 'Peaceful'}
- Selected Date: ${date || 'Today'}
- Current Panchanga Context:
  * Tithi: ${todayPanchang?.tithi?.name || 'Sukla Paksha'} (${todayPanchang?.tithi?.description || ''})
  * Nakshatra: ${todayPanchang?.nakshatra?.name || 'Rohini'} (Deity: ${todayPanchang?.nakshatra?.deity || 'Prajapati'}, Element: ${todayPanchang?.nakshatra?.element || 'Earth'})
  * Moon Sign: ${todayPanchang?.moonSign || 'Taurus'}
  * Yoga & Karana: ${todayPanchang?.yoga?.name || 'Siddha'}, ${todayPanchang?.karana?.name || 'Bava'}
  * Auspicious Window: ${todayPanchang?.shubhaTimings?.abhijit || '11:45 AM - 12:35 PM'}
  * Rahu Kalam (Avoid): ${todayPanchang?.ashubhaTimings?.rahuKalam || '04:30 PM - 06:00 PM'}

Recent Past Reflections/Themes from User:
${pastEntries && pastEntries.length > 0 ? JSON.stringify(pastEntries.slice(0, 3)) : 'No prior entries recorded yet.'}

Generate a personalized, emotionally resonant journaling guide in JSON format. Provide:
1. "astrologicalTheme": A 1-2 sentence description explaining how today's Nakshatra and Tithi cosmic energy interplays with their ${mood} mood and their ${role} life focus.
2. "primaryPrompt": A deep, contemplative reflection prompt for writing in their journal today.
3. "secondaryQuestions": Exactly 3 guiding questions tailored to their role (e.g. if Business: financial clarity, ethical commerce, team harmony; if Marriage: partnership harmony, patience, emotional vows; if General: spiritual growth, gratitude, peace).
4. "vedicGroundingMantra": A traditional soothing Sanskrit mantra or affirmation suitable for their state (with simple English meaning).
5. "suggestedRitualOrAction": A 1-line mindful practical action (e.g., offer water to Surya at morning, light a ghee lamp during Abhijit muhurta, sit quietly for 5 minutes during Rahu Kalam).

Respond ONLY with valid JSON.`;

    const journalLangName = resolveLanguageName(req.body?.language);
    const response = await generateWithModelFallback({
      contents: prompt,
      config: {
        systemInstruction: buildScholarSystemInstruction(journalLangName),
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    if (parsed.astrologicalTheme) parsed.astrologicalTheme = stripMarkdownForSpeech(parsed.astrologicalTheme);
    if (parsed.primaryPrompt) parsed.primaryPrompt = stripMarkdownForSpeech(parsed.primaryPrompt);
    if (parsed.suggestedRitualOrAction) parsed.suggestedRitualOrAction = stripMarkdownForSpeech(parsed.suggestedRitualOrAction);
    res.json(parsed);
  } catch (_err: unknown) {
    // Graceful fallback with rich Vedic mindfulness context
    res.json({
      astrologicalTheme: `Today's lunar rhythm invites inner stillness and mindful presence. Align your intentions with the day's auspicious vibrations.`,
      primaryPrompt: `What intentions or feelings are stirring within your heart today, and how can you channel them constructively?`,
      secondaryQuestions: [
        `Where did you feel greatest clarity or peace today?`,
        `What challenge or hesitation can you surrender to higher grace?`,
        `What step aligned with your dharma will you take before sunset?`,
      ],
      vedicGroundingMantra: `Om Shanti Shanti Shanti (Om Peace, Peace, Peace)`,
      suggestedRitualOrAction: `Take 3 deep conscious breaths facing the Sun, visualizing radiant light dispelling all doubt.`,
    });
  }
});

// Human speaker Voice Design profiles calibrated directly from the uploaded .wav samples in public/assets/voice-samples/
const VOICE_PERSONA_PROFILES: Record<
  string,
  {
    languageName: string;
    voiceName: 'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir' | 'Aoede';
    sampleAsset: string;
    sampleFileRelPath: string;
    style: string;
  }
> = {
  sa: {
    languageName: 'Sanskrit',
    voiceName: 'Aoede',
    sampleAsset: '/assets/voice-samples/sent_10_87b7c87d.wav',
    sampleFileRelPath: 'public/assets/voice-samples/sent_10_87b7c87d.wav',
    style:
      'Warm, expressive, natural Indian female voice speaking Sanskrit with authentic cadence, gentle warmth, and smooth connected phrasing',
  },
  ml: {
    languageName: 'Malayalam',
    voiceName: 'Aoede',
    sampleAsset: '/assets/voice-samples/mlf_01130_00265871390_e5ba1e1d.wav',
    sampleFileRelPath: 'public/assets/voice-samples/mlf_01130_00265871390_e5ba1e1d.wav',
    style:
      'Warm, natural, expressive native Kerala female voice speaking comforting everyday Malayalam at a natural conversational pace',
  },
  kn: {
    languageName: 'Kannada',
    voiceName: 'Aoede',
    sampleAsset: '/assets/voice-samples/knf_09696_02117259523_51556912.wav',
    sampleFileRelPath: 'public/assets/voice-samples/knf_09696_02117259523_51556912.wav',
    style:
      'Warm, natural, expressive native Karnataka female voice speaking friendly everyday Kannada at a comfortable conversational pace',
  },
  te: {
    languageName: 'Telugu',
    voiceName: 'Aoede',
    sampleAsset: '/assets/voice-samples/tef_09935_01765757183_a17010c5.wav',
    sampleFileRelPath: 'public/assets/voice-samples/tef_09935_01765757183_a17010c5.wav',
    style:
      'Warm, natural, expressive native Telugu female voice speaking melodic everyday Telugu at a comfortable conversational pace',
  },
  hi: {
    languageName: 'Hindi',
    voiceName: 'Aoede',
    sampleAsset: '/assets/voice-samples/sent_10_87b7c87d.wav',
    sampleFileRelPath: 'public/assets/voice-samples/sent_10_87b7c87d.wav',
    style:
      'Warm, natural, expressive Indian female voice speaking comforting everyday Hindi at a natural conversational pace',
  },
  ta: {
    languageName: 'Tamil',
    voiceName: 'Aoede',
    sampleAsset: '/assets/voice-samples/mlf_01130_00265871390_e5ba1e1d.wav',
    sampleFileRelPath: 'public/assets/voice-samples/mlf_01130_00265871390_e5ba1e1d.wav',
    style:
      'Warm, natural, expressive native Tamil female voice speaking soothing everyday Tamil at a natural conversational pace',
  },
  en: {
    languageName: 'Indian English',
    voiceName: 'Aoede',
    sampleAsset: '/assets/voice-samples/knf_09696_02117259523_51556912.wav',
    sampleFileRelPath: 'public/assets/voice-samples/knf_09696_02117259523_51556912.wav',
    style:
      'Warm, natural, expressive Indian female friend speaking Indian English at a comfortable conversational pace',
  },
};

const TTS_CACHE_VERSION = 'v10-public-gemini-25-aoede';

// Verify uploaded reference WAV samples exist on disk
function hasUploadedReferenceSample(relPath: string): boolean {
  try {
    return fs.existsSync(path.resolve(__dirname, relPath));
  } catch {
    return false;
  }
}

// Clean raw markdown/symbols into natural spoken prose
function prepareNaturalSpokenText(rawText: string, addBreathCues = false): string {
  let cleaned = stripMarkdownForSpeech(
    String(rawText || '').replace(/<breath>/gi, ', ')
  )
    .replace(/(\d{1,2}:\d{2}\s*(?:AM|PM))\s*[-–—]\s*(\d{1,2}:\d{2}\s*(?:AM|PM))/gi, '$1 to $2')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();

  if (addBreathCues && cleaned.length > 35) {
    let breathCount = 0;
    cleaned = cleaned.replace(/([.!?।॥])\s+/g, (match, punct) => {
      breathCount += 1;
      return breathCount <= 3 ? `${punct} <breath> ` : match;
    });
  }
  return cleaned.slice(0, 1800);
}

// Keep natural sentence punctuation without artificial ellipsis breaks so speech flows like a real human
function formatTextForSlowPleasantDelivery(cleanedText: string): string {
  return cleanedText
    .replace(/\s*\.\.\.\s*/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildSlowPleasantLiveSystemInstruction(
  profile: (typeof VOICE_PERSONA_PROFILES)[string]
): string {
  return `You are a warm, caring, expressive close friend speaking ${profile.languageName} (${profile.style}).
CRITICAL HUMANIZED VOICE RULES:
1. NATURAL HUMAN CADENCE: Speak at a natural, comfortable, conversational human pace—just like the speaker in the attached .wav sample. NEVER over-slow syllables, never pause artificially between words, and never sound like a stiff announcer or robotic reader.
2. WARM, EXPRESSIVE & MOTIVATING TONE: Let genuine human warmth, gentle encouragement, and a soft smile come through in your voice inflection so the listener feels comforted, uplifted, and motivated for their day.
3. SMOOTH CONNECTED PHRASING: Connect words naturally with authentic ${profile.languageName} intonation, pitch rise-and-fall, and natural breath rhythm matching the reference audio sample from public/assets/voice-samples/.
4. 100% NATIVE AUTHENTICITY: Stay 100% in ${profile.languageName} and keep every Panchanga detail, Tithi, Nakshatra, temple name, deity, and timing accurate. Never add robotic openers ("Sure!", "Here is...") or robotic sign-offs.`;
}

function buildSlowPleasantLiveUserPrompt(
  profile: (typeof VOICE_PERSONA_PROFILES)[string],
  spokenText: string,
  hasSampleReference: boolean
): string {
  const naturalText = formatTextForSlowPleasantDelivery(spokenText);
  if (hasSampleReference) {
    return `Listen to the natural human voice, regional accent, conversational rhythm, and warm inflection in the attached audio sample above. Speak the message below in ${profile.languageName} with that exact natural, expressive, comforting human voice—smoothly connected, warm, and uplifting, never stiff or robotic:\n\n${naturalText}`;
  }
  return `Speak the message below in ${profile.languageName} with a warm, expressive, natural human voice—like a caring close friend uplifting the listener naturally for their current hour, smoothly connected and never robotic:\n\n${naturalText}`;
}

function ensureWavBase64(base64Data: string, mimeType?: string): string {
  const buf = Buffer.from(base64Data, 'base64');
  // If already a RIFF WAV file, return as-is per Gemini 3.8 unary TTS spec
  if (buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF') {
    return base64Data;
  }
  // If raw L16/PCM returned (24kHz mono 16-bit LE), prepend standard 44-byte WAV header
  const sampleRateMatch = String(mimeType || '').match(/rate=(\d+)/i);
  const sampleRate = sampleRateMatch ? parseInt(sampleRateMatch[1], 10) : 24000;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + buf.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(buf.length, 40);
  return Buffer.concat([header, buf]).toString('base64');
}

const TTS_DISK_CACHE_DIR = '/tmp/jyotirveda-tts-cache';
try {
  fs.mkdirSync(TTS_DISK_CACHE_DIR, { recursive: true });
} catch {
  /* ignore */
}

const ttsServerCache = new Map<
  string,
  {
    audioBase64: string;
    mimeType: string;
    voiceName: string;
    sampleAsset: string | null;
    modelUsed: string;
    referenceMode: string;
  }
>();

const EDGE_TTS_VOICES: Record<string, { primary: string; fallback?: string; rate?: string }> = {
  en: { primary: 'en-IN-NeerjaExpressiveNeural', fallback: 'en-IN-NeerjaNeural' },
  kn: { primary: 'kn-IN-SapnaNeural' },
  ml: { primary: 'ml-IN-SobhanaNeural' },
  te: { primary: 'te-IN-ShrutiNeural' },
  ta: { primary: 'ta-IN-PallaviNeural' },
  hi: { primary: 'hi-IN-SwaraNeural' },
  sa: { primary: 'hi-IN-SwaraNeural', rate: '-8%' },
};

function escapeXmlText(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function generateEdgeSecMsGec(): string {
  const TRUSTED_CLIENT_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
  const WIN_EPOCH = 11644473600n;
  const unixSec = BigInt(Math.floor(Date.now() / 1000));
  let ticks = unixSec + WIN_EPOCH;
  ticks -= ticks % 300n;
  const ticks100ns = ticks * 10000000n;
  return crypto
    .createHash('sha256')
    .update(`${ticks100ns.toString()}${TRUSTED_CLIENT_TOKEN}`, 'ascii')
    .digest('hex')
    .toUpperCase();
}

async function synthesizeEdgeViaWebSocket(
  spokenText: string,
  voiceName: string,
  rate?: string
): Promise<Buffer> {
  const TRUSTED_CLIENT_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
  const requestId = crypto.randomUUID().replace(/-/g, '');
  const muid = crypto.randomBytes(16).toString('hex').toUpperCase();
  const secMsGec = generateEdgeSecMsGec();
  const wsUrl =
    `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1` +
    `?TrustedClientToken=${TRUSTED_CLIENT_TOKEN}` +
    `&Sec-MS-GEC=${secMsGec}` +
    `&Sec-MS-GEC-Version=1-131.0.2903.51` +
    `&ConnectionId=${requestId}`;

  return await new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let settled = false;

    const ws = new WebSocket(wsUrl, {
      headers: {
        Pragma: 'no-cache',
        'Cache-Control': 'no-cache',
        Origin: 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold',
        Cookie: `muid=${muid};`,
        'Accept-Encoding': 'gzip, deflate, br',
        'Accept-Language': 'en-US,en;q=0.9',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0',
      },
    });

    const finish = (err?: unknown) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
          ws.close();
        }
      } catch {
        /* ignore */
      }
      if (err) {
        reject(err instanceof Error ? err : new Error(String(err)));
      } else {
        const combined = Buffer.concat(chunks);
        if (combined.length === 0) {
          reject(new Error(`Edge TTS returned empty audio for ${voiceName}`));
        } else {
          resolve(combined);
        }
      }
    };

    const timer = setTimeout(() => {
      finish(new Error(`Edge TTS timed out for ${voiceName}`));
    }, 25000);

    ws.on('open', () => {
      const timestamp = new Date().toUTCString();
      const speechConfigMsg =
        `X-Timestamp:${timestamp}\r\n` +
        `Content-Type:application/json; charset=utf-8\r\n` +
        `Path:speech.config\r\n\r\n` +
        JSON.stringify({
          context: {
            synthesis: {
              audio: {
                metadataoptions: {
                  sentenceBoundaryEnabled: 'false',
                  wordBoundaryEnabled: 'false',
                },
                outputFormat: 'audio-24khz-48kbitrate-mono-mp3',
              },
            },
          },
        });
      ws.send(speechConfigMsg);

      const xmlLang = voiceName.slice(0, 5) || 'en-IN';
      const rateAttr = rate || '+0%';
      const ssml =
        `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${xmlLang}'>` +
        `<voice name='${voiceName}'><prosody pitch='+0Hz' rate='${rateAttr}' volume='+0%'>` +
        `${escapeXmlText(spokenText)}` +
        `</prosody></voice></speak>`;
      const ssmlMsg =
        `X-RequestId:${requestId}\r\n` +
        `Content-Type:application/ssml+xml\r\n` +
        `X-Timestamp:${timestamp}\r\n` +
        `Path:ssml\r\n\r\n${ssml}`;
      ws.send(ssmlMsg);
    });

    ws.on('message', (data: WebSocket.RawData, isBinary: boolean) => {
      if (settled) return;
      if (!isBinary) {
        const text = data.toString();
        if (text.includes('Path:turn.end')) {
          finish();
        }
        return;
      }
      const buf = Buffer.isBuffer(data)
        ? data
        : Array.isArray(data)
        ? Buffer.concat(data)
        : Buffer.from(data);
      if (buf.length < 2) return;
      const headerLen = buf.readUInt16BE(0);
      const headerEnd = 2 + headerLen;
      if (headerEnd > buf.length) return;
      const headerStr = buf.subarray(2, headerEnd).toString('utf8');
      if (headerStr.includes('Path:audio')) {
        const audioData = buf.subarray(headerEnd);
        if (audioData.length > 0) {
          chunks.push(audioData);
        }
      }
    });

    ws.on('error', (err) => finish(err));
    ws.on('close', () => {
      if (!settled) {
        if (chunks.length > 0) {
          finish();
        } else {
          finish(new Error(`Edge TTS WebSocket closed before audio received (${voiceName})`));
        }
      }
    });
  });
}

async function synthesizeWithEdgeTts(
  spokenText: string,
  shortCode: string
): Promise<{
  audioBase64: string;
  mimeType: string;
  voiceName: string;
  modelUsed: string;
  referenceMode: string;
}> {
  const voiceCfg = EDGE_TTS_VOICES[shortCode] || EDGE_TTS_VOICES.en;
  const candidateVoices = voiceCfg.fallback
    ? [voiceCfg.primary, voiceCfg.fallback]
    : [voiceCfg.primary];

  let lastErr: unknown = null;
  for (const voiceName of candidateVoices) {
    try {
      const mp3Buffer = await synthesizeEdgeViaWebSocket(spokenText, voiceName, voiceCfg.rate);
      return {
        audioBase64: mp3Buffer.toString('base64'),
        mimeType: 'audio/mpeg',
        voiceName,
        modelUsed: 'msedge-tts',
        referenceMode: `edge_neural_${shortCode}`,
      };
    } catch (err) {
      lastErr = err;
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr || 'Edge TTS synthesis failed'));
}

// Load up to 6.0 seconds of active human speech (trimming leading silence) from the uploaded .wav
// samples in public/assets/voice-samples/ as clean 16kHz mono 16-bit LE PCM so Gemini Live hears the
// speaker's full slow, gentle, pleasant cadence and unhurried pauses.
const referencePcm16Cache = new Map<string, string>();
function loadReferenceSamplePcm16Base64(relPath: string): string | null {
  if (referencePcm16Cache.has(relPath)) {
    return referencePcm16Cache.get(relPath) || null;
  }
  try {
    const absPath = path.resolve(__dirname, relPath);
    if (!fs.existsSync(absPath)) return null;
    const wav = fs.readFileSync(absPath);
    if (wav.length <= 44 || wav.subarray(0, 4).toString('ascii') !== 'RIFF') return null;

    const channels = wav.readUInt16LE(22) || 1;
    const sampleRate = wav.readUInt32LE(24) || 16000;
    const bitsPerSample = wav.readUInt16LE(34) || 16;
    if (bitsPerSample !== 16) return null;

    // Locate the 'data' chunk robustly
    let dataOffset = 12;
    let dataSize = wav.length - 44;
    while (dataOffset + 8 <= wav.length) {
      const chunkId = wav.subarray(dataOffset, dataOffset + 4).toString('ascii');
      const chunkSize = wav.readUInt32LE(dataOffset + 4);
      if (chunkId === 'data') {
        dataOffset += 8;
        dataSize = Math.min(chunkSize, wav.length - dataOffset);
        break;
      }
      dataOffset += 8 + chunkSize + (chunkSize % 2);
    }

    const totalFrames = Math.floor(dataSize / (2 * channels));
    // Trim leading dead silence so the reference clip starts cleanly near the speaker's first phrase
    let startFrame = 0;
    for (let f = 0; f < totalFrames; f++) {
      const bytePos = dataOffset + f * 2 * channels;
      if (bytePos + 2 <= wav.length && Math.abs(wav.readInt16LE(bytePos)) > 350) {
        startFrame = Math.max(0, f - Math.floor(sampleRate * 0.08));
        break;
      }
    }

    const ratio = sampleRate / 16000;
    const availableFrames = Math.max(0, totalFrames - startFrame);
    const maxOutSamples = Math.floor(16000 * 4.2); // Up to 4.2s of active slow pleasant speech (full ml/te clips, multi-phrase kn/sa)
    const outSamples = Math.min(Math.floor(availableFrames / ratio), maxOutSamples);
    if (outSamples <= 0) return null;

    const outBuf = Buffer.alloc(outSamples * 2);
    const fadeSamples = Math.min(240, Math.floor(outSamples / 8)); // 15ms smooth edge fade
    for (let i = 0; i < outSamples; i++) {
      const srcStart = startFrame + Math.floor(i * ratio);
      const srcEnd = Math.min(totalFrames, Math.max(srcStart + 1, startFrame + Math.floor((i + 1) * ratio)));
      let sum = 0;
      let count = 0;
      for (let f = srcStart; f < srcEnd; f++) {
        const bytePos = dataOffset + f * 2 * channels;
        if (bytePos + 2 <= wav.length) {
          sum += wav.readInt16LE(bytePos);
          count++;
        }
      }
      let sample = count > 0 ? sum / count : 0;
      if (i < fadeSamples) {
        sample *= i / fadeSamples;
      } else if (i >= outSamples - fadeSamples) {
        sample *= (outSamples - 1 - i) / fadeSamples;
      }
      const clamped = Math.max(-32768, Math.min(32767, Math.round(sample)));
      outBuf.writeInt16LE(clamped, i * 2);
    }

    const b64 = outBuf.toString('base64');
    referencePcm16Cache.set(relPath, b64);
    return b64;
  } catch {
    return null;
  }
}

// Track per-model rate-limit cooldown so users never wait on quota-exhausted TTS models
const modelCooldownUntil = new Map<string, number>();

// Synthesize warm, natural Indian female narration via public Gemini 2.5 TTS models (Aoede)
async function synthesizeWithGemini25Tts(
  spokenText: string,
  profile: (typeof VOICE_PERSONA_PROFILES)[string]
): Promise<{ wavBase64: string; modelUsed: string; referenceMode: string }> {
  const ttsClient = getAi();
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing or empty on the server environment.');
  }
  const promptText = `Speak warmly, gently, and naturally like a caring Indian friend in ${profile.languageName}: ${spokenText}`;
  const candidateModels = [
    { model: 'gemini-2.5-flash-preview-tts', referenceMode: 'gemini_25_flash_tts_aoede' },
    { model: 'gemini-2.5-pro-preview-tts', referenceMode: 'gemini_25_pro_tts_aoede' },
  ];
  const now = Date.now();
  const errorReasons: string[] = [];

  const callRestTts = async (model: string, includeSpeechConfig: boolean) => {
    const restUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const generationConfig: Record<string, unknown> = {
      responseModalities: ['AUDIO'],
    };
    if (includeSpeechConfig) {
      generationConfig.speechConfig = {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Aoede' },
        },
      };
    }
    const restRes = await fetch(restUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: promptText }],
          },
        ],
        generationConfig,
      }),
    });
    const restText = await restRes.text();
    if (!restRes.ok) {
      throw new Error(`REST ${restRes.status}: ${restText}`);
    }
    const restJson = JSON.parse(restText) as {
      candidates?: Array<{
        content?: { parts?: Array<{ inlineData?: { data?: string; mimeType?: string } }> };
      }>;
    };
    return restJson.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  };

  for (const candidate of candidateModels) {
    if ((modelCooldownUntil.get(candidate.model) || 0) > now) continue;
    try {
      const response = await ttsClient.models.generateContent({
        model: candidate.model,
        contents: [
          {
            role: 'user',
            parts: [{ text: promptText }],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Aoede' },
            },
          },
        },
      });
      const part = response.candidates?.[0]?.content?.parts?.[0];
      if (part?.inlineData?.data) {
        const wavBase64 = ensureWavBase64(part.inlineData.data, part.inlineData.mimeType);
        return {
          wavBase64,
          modelUsed: candidate.model,
          referenceMode: candidate.referenceMode,
        };
      }
      errorReasons.push(`${candidate.model}: Empty audio response`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('speechConfig') && apiKey) {
        try {
          const restInline = await callRestTts(candidate.model, true);
          if (restInline?.data) {
            return {
              wavBase64: ensureWavBase64(restInline.data, restInline.mimeType),
              modelUsed: candidate.model,
              referenceMode: `${candidate.referenceMode}_rest`,
            };
          }
        } catch (restErr1: unknown) {
          const restMsg1 = restErr1 instanceof Error ? restErr1.message : String(restErr1);
          if (restMsg1.includes('speechConfig')) {
            try {
              const restInlineNoSpeech = await callRestTts(candidate.model, false);
              if (restInlineNoSpeech?.data) {
                return {
                  wavBase64: ensureWavBase64(restInlineNoSpeech.data, restInlineNoSpeech.mimeType),
                  modelUsed: candidate.model,
                  referenceMode: `${candidate.referenceMode}_rest_audio`,
                };
              }
            } catch (restErr2: unknown) {
              errorReasons.push(
                `${candidate.model} (REST fallback): ${restErr2 instanceof Error ? restErr2.message : String(restErr2)}`
              );
            }
          } else {
            errorReasons.push(`${candidate.model} (REST): ${restMsg1}`);
          }
        }
      } else {
        errorReasons.push(`${candidate.model}: ${msg}`);
      }
      const joined = errorReasons[errorReasons.length - 1] || msg;
      if (joined.includes('429') || joined.includes('RESOURCE_EXHAUSTED') || joined.includes('quota')) {
        modelCooldownUntil.set(candidate.model, Date.now() + 15 * 60 * 1000);
      }
    }
  }

  throw new Error(errorReasons.join(' | ') || 'No audio generated from Gemini 2.5 TTS');
}

const GOOGLE_TTS_LANG_MAP: Record<string, string> = {
  en: 'en',
  kn: 'kn',
  ml: 'ml',
  te: 'te',
  ta: 'ta',
  hi: 'hi',
  sa: 'hi',
};

function splitTtsShortChunks(text: string, maxLen = 175): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];
  const sentences = clean.split(/(?<=[.!?।॥,])\s+/).filter(Boolean);
  const chunks: string[] = [];
  let buf = '';
  for (const s of sentences) {
    if ((buf ? `${buf} ${s}` : s).length <= maxLen) {
      buf = buf ? `${buf} ${s}` : s;
    } else {
      if (buf) chunks.push(buf);
      if (s.length <= maxLen) {
        buf = s;
      } else {
        const words = s.split(' ');
        let wBuf = '';
        for (const w of words) {
          if ((wBuf ? `${wBuf} ${w}` : w).length <= maxLen) {
            wBuf = wBuf ? `${wBuf} ${w}` : w;
          } else {
            if (wBuf) chunks.push(wBuf);
            wBuf = w.slice(0, maxLen);
          }
        }
        buf = wBuf;
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks;
}

async function synthesizeWithGoogleTranslateTts(
  spokenText: string,
  shortCode: string
): Promise<{
  audioBase64: string;
  mimeType: string;
  voiceName: string;
  modelUsed: string;
  referenceMode: string;
}> {
  const tl = GOOGLE_TTS_LANG_MAP[shortCode] || 'en';
  const chunks = splitTtsShortChunks(spokenText, 175);
  const mp3Parts: Buffer[] = [];
  for (const chunk of chunks) {
    const url =
      `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${encodeURIComponent(tl)}` +
      `&q=${encodeURIComponent(chunk)}`;
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
    });
    if (!res.ok) {
      const altUrl =
        `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(tl)}` +
        `&q=${encodeURIComponent(chunk)}`;
      const altRes = await fetch(altUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        },
      });
      if (!altRes.ok) {
        throw new Error(`Google HTTP TTS failed: ${altRes.status}`);
      }
      mp3Parts.push(Buffer.from(await altRes.arrayBuffer()));
    } else {
      mp3Parts.push(Buffer.from(await res.arrayBuffer()));
    }
  }
  const combined = Buffer.concat(mp3Parts);
  if (combined.length === 0) {
    throw new Error('Google HTTP TTS returned empty audio');
  }
  return {
    audioBase64: combined.toString('base64'),
    mimeType: 'audio/mpeg',
    voiceName: `google-neural-${tl}`,
    modelUsed: 'google-translate-tts',
    referenceMode: `google_http_tts_${shortCode}`,
  };
}

async function synthesizeMultilingualTts(
  spokenText: string,
  shortCode: string,
  profile: (typeof VOICE_PERSONA_PROFILES)[string]
): Promise<{
  audioBase64: string;
  mimeType: string;
  voiceName: string;
  modelUsed: string;
  referenceMode: string;
}> {
  const now = Date.now();
  const hasGeminiKey = Boolean(getGeminiApiKey());
  const geminiAvailable =
    hasGeminiKey &&
    ((modelCooldownUntil.get('gemini-2.5-flash-preview-tts') || 0) <= now ||
      (modelCooldownUntil.get('gemini-2.5-pro-preview-tts') || 0) <= now);

  if (geminiAvailable) {
    try {
      const geminiResult = await synthesizeWithGemini25Tts(spokenText, profile);
      return {
        audioBase64: geminiResult.wavBase64,
        mimeType: 'audio/wav',
        voiceName: profile.voiceName || 'Aoede',
        modelUsed: geminiResult.modelUsed,
        referenceMode: geminiResult.referenceMode,
      };
    } catch (geminiErr: unknown) {
      const msg = geminiErr instanceof Error ? geminiErr.message : String(geminiErr);
      console.warn('[TTS] Gemini TTS unavailable/rate-limited, switching to Edge Neural Indian TTS:', msg);
      if (
        msg.includes('429') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('quota') ||
        msg.includes('API_KEY_INVALID')
      ) {
        modelCooldownUntil.set('gemini-2.5-flash-preview-tts', Date.now() + 15 * 60 * 1000);
        modelCooldownUntil.set('gemini-2.5-pro-preview-tts', Date.now() + 15 * 60 * 1000);
      }
    }
  }

  try {
    return await synthesizeWithEdgeTts(spokenText, shortCode);
  } catch (edgeErr: unknown) {
    const edgeMsg = edgeErr instanceof Error ? edgeErr.message : String(edgeErr);
    console.warn('[TTS] Edge TTS unavailable, falling back to multilingual HTTP TTS:', edgeMsg);
    return await synthesizeWithGoogleTranslateTts(spokenText, shortCode);
  }
}

function getDiskCacheHit(hashKey: string, shortCode: string, profile: (typeof VOICE_PERSONA_PROFILES)[string]) {
  try {
    const wavPath = path.join(TTS_DISK_CACHE_DIR, `${hashKey}.wav`);
    if (fs.existsSync(wavPath)) {
      return {
        audioBase64: fs.readFileSync(wavPath).toString('base64'),
        mimeType: 'audio/wav',
        voiceName: profile.voiceName,
        sampleAsset: profile.sampleAsset || null,
        modelUsed: 'gemini-2.5-flash-preview-tts',
        referenceMode: 'gemini_25_flash_tts_aoede_cache',
      };
    }
    const mp3Path = path.join(TTS_DISK_CACHE_DIR, `${hashKey}.mp3`);
    if (fs.existsSync(mp3Path)) {
      const voiceCfg = EDGE_TTS_VOICES[shortCode] || EDGE_TTS_VOICES.en;
      return {
        audioBase64: fs.readFileSync(mp3Path).toString('base64'),
        mimeType: 'audio/mpeg',
        voiceName: voiceCfg.primary,
        sampleAsset: profile.sampleAsset || null,
        modelUsed: 'msedge-tts',
        referenceMode: `edge_neural_${shortCode}_cache`,
      };
    }
  } catch {
    /* ignore disk cache read issues */
  }
  return null;
}

function saveTtsCache(
  cacheKey: string,
  hashKey: string,
  entry: {
    audioBase64: string;
    mimeType: string;
    voiceName: string;
    sampleAsset: string | null;
    modelUsed: string;
    referenceMode: string;
  }
) {
  if (ttsServerCache.size >= 100) {
    const oldestKey = ttsServerCache.keys().next().value;
    if (oldestKey) ttsServerCache.delete(oldestKey);
  }
  ttsServerCache.set(cacheKey, entry);
  try {
    const ext = /mpeg|mp3/i.test(entry.mimeType) ? 'mp3' : 'wav';
    fs.writeFileSync(path.join(TTS_DISK_CACHE_DIR, `${hashKey}.${ext}`), Buffer.from(entry.audioBase64, 'base64'));
  } catch {
    /* ignore disk cache write issues */
  }
}

// Neural Human-Like Multilingual TTS Endpoint (Gemini 2.5 Aoede primary + unlimited Edge Neural Indian voices fallback)
app.post('/api/gemini/tts', async (req, res) => {
  try {
    const { text, language = 'en' } = req.body || {};
    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'text is required' });
    }

    const shortCode = String(language || 'en').toLowerCase().slice(0, 2);
    const profile = VOICE_PERSONA_PROFILES[shortCode] || VOICE_PERSONA_PROFILES.en;
    const liteText = prepareNaturalSpokenText(text, false);

    const cacheKey = `${TTS_CACHE_VERSION}::${shortCode}::${liteText}`;
    const cachedHit = ttsServerCache.get(cacheKey);
    if (cachedHit) {
      return res.json({
        ...cachedHit,
        language: shortCode,
      });
    }

    // Check persistent temp disk cache so repeated clicks play in 0ms
    const hashKey = crypto
      .createHash('sha1')
      .update(`${TTS_CACHE_VERSION}|${shortCode}|${profile.voiceName}|${profile.sampleAsset}|${liteText}`)
      .digest('hex');
    const diskHit = getDiskCacheHit(hashKey, shortCode, profile);
    if (diskHit) {
      ttsServerCache.set(cacheKey, diskHit);
      return res.json({
        ...diskHit,
        language: shortCode,
      });
    }

    const result = await synthesizeMultilingualTts(liteText, shortCode, profile);
    const entry = {
      audioBase64: result.audioBase64,
      mimeType: result.mimeType,
      voiceName: result.voiceName,
      sampleAsset: profile.sampleAsset || null,
      modelUsed: result.modelUsed,
      referenceMode: result.referenceMode,
    };
    saveTtsCache(cacheKey, hashKey, entry);

    res.json({
      ...entry,
      language: shortCode,
    });
  } catch (err: unknown) {
    const exactMessage = err instanceof Error ? err.message : 'Unable to generate natural speech audio';
    console.error('TTS error:', exactMessage);
    res.status(502).json({
      error: exactMessage,
    });
  }
});

// Progressive Streaming Warm Human Narration Endpoint (NDJSON)
app.post('/api/gemini/tts-stream', async (req, res) => {
  const { text, language = 'en' } = req.body || {};
  if (!text || typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ error: 'text is required' });
  }

  const shortCode = String(language || 'en').toLowerCase().slice(0, 2);
  const profile = VOICE_PERSONA_PROFILES[shortCode] || VOICE_PERSONA_PROFILES.en;
  const liteText = prepareNaturalSpokenText(text, false);
  const cacheKey = `${TTS_CACHE_VERSION}::${shortCode}::${liteText}`;
  const hashKey = crypto
    .createHash('sha1')
    .update(`${TTS_CACHE_VERSION}|${shortCode}|${profile.voiceName}|${profile.sampleAsset}|${liteText}`)
    .digest('hex');

  res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  const writeEvent = (obj: Record<string, unknown>) => {
    if (!res.writableEnded) {
      res.write(`${JSON.stringify(obj)}\n`);
    }
  };

  // Helper to strip 44-byte RIFF WAV header when streaming cached WAV as raw 24kHz PCM
  const wavBase64ToPcm24k = (wavB64: string): string => {
    const buf = Buffer.from(wavB64, 'base64');
    if (buf.length > 44 && buf.subarray(0, 4).toString('ascii') === 'RIFF') {
      return buf.subarray(44).toString('base64');
    }
    return wavB64;
  };

  const emitAudioEntry = (
    entry: {
      audioBase64: string;
      mimeType: string;
      modelUsed: string;
      referenceMode: string;
    },
    cached = false
  ) => {
    if (/mpeg|mp3/i.test(entry.mimeType)) {
      writeEvent({
        audioBase64: entry.audioBase64,
        mimeType: entry.mimeType,
        modelUsed: entry.modelUsed,
        referenceMode: entry.referenceMode,
        cached,
      });
    } else {
      writeEvent({
        pcm24k: wavBase64ToPcm24k(entry.audioBase64),
        sampleRate: 24000,
        modelUsed: entry.modelUsed,
        referenceMode: entry.referenceMode,
        cached,
      });
    }
    writeEvent({ done: true });
  };

  // Instant memory cache hit
  const memHit = ttsServerCache.get(cacheKey);
  if (memHit?.audioBase64) {
    emitAudioEntry(memHit, true);
    return res.end();
  }

  // Instant disk cache hit
  const diskHit = getDiskCacheHit(hashKey, shortCode, profile);
  if (diskHit) {
    ttsServerCache.set(cacheKey, diskHit);
    emitAudioEntry(diskHit, true);
    return res.end();
  }

  try {
    const result = await synthesizeMultilingualTts(liteText, shortCode, profile);
    const entry = {
      audioBase64: result.audioBase64,
      mimeType: result.mimeType,
      voiceName: result.voiceName,
      sampleAsset: profile.sampleAsset || null,
      modelUsed: result.modelUsed,
      referenceMode: result.referenceMode,
    };
    saveTtsCache(cacheKey, hashKey, entry);
    emitAudioEntry(entry, false);
    if (!res.writableEnded) res.end();
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[TTS stream] Failed:', msg);
    writeEvent({ error: msg || 'Unable to generate speech audio' });
    if (!res.writableEnded) res.end();
  }
});

// AI Audio Bulletin & Sankalpam Recitation Script Generator (Multilingual)
app.post('/api/gemini/audio-bulletin', async (req, res) => {
  try {
    const { panchangData, role, language, timeOfDay, localTimeStr } = req.body;

    const langCode = (language || 'en').toLowerCase();
    const langName = 
      langCode === 'kn' || langCode === 'kannada' ? 'Kannada' :
      langCode === 'hi' || langCode === 'hindi' ? 'Hindi' :
      langCode === 'te' || langCode === 'telugu' ? 'Telugu' :
      langCode === 'ta' || langCode === 'tamil' ? 'Tamil' :
      langCode === 'ml' || langCode === 'malayalam' ? 'Malayalam' :
      langCode === 'sa' || langCode === 'sanskrit' ? 'Sanskrit' : 'English';
    const timeInfo = getTimeAwareGreeting(timeOfDay, langCode, localTimeStr);

    const prompt = `You are a warm, caring native ${langName} close friend who knows Vedic Panchanga well and is having ${timeInfo.toneHint} ("Panchanga Shravana")—never a formal announcer or bot reading fields as-is.
Context:
- Devotee Occupation/Role: ${role || 'General Devotee'}
- Target Language: ${langName}
- Listener Local Time Period: ${timeInfo.period}${timeInfo.localTimeLabel ? ` (${timeInfo.localTimeLabel})` : ''}
- Natural Greeting for This Hour: "${timeInfo.greeting}" (CRITICAL: Greet naturally for ${timeInfo.period} using "${timeInfo.greeting}" or equivalent—NEVER use morning greetings like Shubhodaya, Suprabhatam, or "start your morning" unless Listener Local Time Period is "morning"!)
- Date: ${panchangData?.dateStr || ''}
- Tithi: ${panchangData?.tithi?.name || ''} (Ends: ${panchangData?.tithi?.endTime || ''})
- Nakshatra: ${panchangData?.nakshatra?.name || ''} (Ends: ${panchangData?.nakshatra?.endTime || ''})
- Vara: ${panchangData?.vara || ''}
- Yoga: ${panchangData?.yoga?.name || ''}
- Karana: ${panchangData?.karana?.name || ''}
- Abhijit Muhurta: ${panchangData?.shubhaTimings?.abhijit || ''}
- Rahu Kalam: ${panchangData?.ashubhaTimings?.rahuKalam || ''}
- Yamaganda: ${panchangData?.ashubhaTimings?.yamaganda || ''}
- Durmuhurta: ${Array.isArray(panchangData?.durMuhurtas) ? panchangData.durMuhurtas.join(', ') : panchangData?.ashubhaTimings?.durMuhurta || ''}
- Agni Vasa: ${panchangData?.agniVasa || ''} | Chandra Vasa: ${panchangData?.chandraVasa || ''}
- Disha Shoola: ${panchangData?.dishaShoola || ''} | Rahukala Vasa: ${panchangData?.rahukalaVasa || ''}
- Chandrashtama Rashi: ${panchangData?.chandrashtamaRashi || ''}
- Sarvartha Siddhi Yoga: ${panchangData?.hasSarvarthaSiddhi ? 'Yes' : 'No'} | Dravida Solar Day: ${panchangData?.dravidaSolarDay ?? ''}
- Special Festival/Event: ${panchangData?.specialEvents?.map((e: { title: string }) => e.title).join(', ') || 'Nitya Panchanga'}

CRITICAL: Write as warm, relaxed, close-friend everyday speech in authentic ${langName} script (Kannada for Kannada, Malayalam for Malayalam, Devanagari for Hindi/Sanskrit, Telugu for Telugu, Tamil for Tamil, English for English)—NEVER recite the fields stiffly as-is! Avoid slashes, hyphens in times, pipes, or bullet symbols; weave today's Tithi, Nakshatra, Abhijit Muhurta, and Rahu Kalam naturally into encouraging, friendly advice:
1. "sankalpaIntro": Warm, affectionate friend-like greeting in ${langName} script (1 short natural sentence).
2. "dailyNarration": A relaxed, comforting spoken chat (approx 65-95 words in ${langName}) flowing like a good friend sitting beside you, naturally sharing today's vibe, when to start key work (Abhijit Muhurta), and when to pause and take it easy (Rahu Kalam) for ${role}.
3. "summaryText": A warm 1-2 line summary in ${langName}.
4. "recommendedPuja": 1 gentle, friendly suggestion for today's prayer or quiet moment in ${langName}.

Respond ONLY with valid JSON with keys: "sankalpaIntro", "dailyNarration", "summaryText", "recommendedPuja".`;

    const response = await generateWithModelFallback({
      contents: prompt,
      config: {
        systemInstruction: buildScholarSystemInstruction(langName),
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    if (parsed.sankalpaIntro) parsed.sankalpaIntro = stripMarkdownForSpeech(parsed.sankalpaIntro);
    if (parsed.dailyNarration) parsed.dailyNarration = stripMarkdownForSpeech(parsed.dailyNarration);
    if (parsed.summaryText) parsed.summaryText = stripMarkdownForSpeech(parsed.summaryText);
    if (parsed.recommendedPuja) parsed.recommendedPuja = stripMarkdownForSpeech(parsed.recommendedPuja);
    res.json(parsed);
  } catch (_err: unknown) {
    const langCode = (req.body?.language || 'en').toLowerCase();
    const fallbackTime = getTimeAwareGreeting(req.body?.timeOfDay, langCode, req.body?.localTimeStr);
    if (langCode === 'kn' || langCode === 'kannada') {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, ಹರಿಃ ಓಂ ಶ್ರೀ ಗುರುಭ್ಯೋ ನಮಃ.`,
        dailyNarration: 'ಇಂದಿನ ಪಂಚಾಂಗದ ಪ್ರಕಾರ, ನಿಮ್ಮ ಮುಖ್ಯವಾದ ಕೆಲಸಗಳನ್ನು ಅಭಿಜಿತ್ ಮುಹೂರ್ತದಲ್ಲಿ ಆರಂಭಿಸಿದರೆ ಬಹಳ ಒಳ್ಳೆಯದು. ರಾಹುಕಾಲದ ಸಮಯದಲ್ಲಿ ಹೊಸ ಒಪ್ಪಂದಗಳನ್ನು ಸ್ವಲ್ಪ ಮುಂದೂಡಿ. ಮನೆಯಲ್ಲಿ ದೇವರಿಗೆ ತುಪ್ಪದ ದೀಪ ಹಚ್ಚಿ, ಶಾಂತಿಯಿಂದ ಸಮಯವನ್ನು ಕಳೆಯಿರಿ.',
        summaryText: 'ಇಂದಿನ ಶುಭ ಮುಹೂರ್ತ ಹಾಗೂ ಪಂಚಾಂಗ ಫಲಗಳು.',
        recommendedPuja: 'ಶ್ರೀ ಗಣಪತಿ ಮತ್ತು ಕುಲದೇವರಿಗೆ ತುಪ್ಪದ ದೀಪ ಹಚ್ಚಿ ಪ್ರಾರ್ಥಿಸಿ.',
      });
    } else if (langCode === 'ml' || langCode === 'malayalam') {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, ഹരിഃ ഓം.`,
        dailyNarration: 'ഇന്നത്തെ പഞ്ചാംഗം അനുസരിച്ച്, പ്രധാന കാര്യങ്ങൾ അഭിജിത്ത് മുഹൂർത്തത്തിൽ തുടങ്ങുന്നത് വളരെ ശുഭകരമാണ്. രാഹുകാല സമയത്ത് വലിയ തീരുമാനങ്ങൾ ഒഴിവാക്കാൻ ശ്രദ്ധിക്കുമല്ലോ. വിളക്ക് തെളിയിച്ച് മനസ്സമാധാനത്തോടെ പ്രാർത്ഥിക്കുക.',
        summaryText: 'ഇന്നത്തെ ശുഭ മുഹൂർത്തവും പഞ്ചാംഗ ഫലങ്ങളും.',
        recommendedPuja: 'കുലദേവതയെ മനസ്സിൽ ധ്യാനിച്ച് നെയ് വിളക്ക് തെളിയിക്കുക.',
      });
    } else if (langCode === 'sa' || langCode === 'sanskrit') {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, हरिः ॐ श्रीगुरुभ्यो नमः।`,
        dailyNarration: 'अद्यतनपञ्चाङ्गानुसारं, मुख्यकार्याणि अभिजित्मुहूर्ते आरभन्ते चेत् अतिशुभं भवति। राहुकाले नूतननिर्णयान् किञ्चित् स्थगयन्तु। कुलदेवतायाः पुरतः दीपं प्रज्वाल्य शान्त्यनुभवं लभन्ताम्।',
        summaryText: 'अद्यतनं शुभमुहूर्तं पञ्चाङ्गफलानि च।',
        recommendedPuja: 'भगवतः गणेशस्य स्मरणं कृत्वा घृतदीपं प्रज्वालयन्तु।',
      });
    } else if (langCode === 'te' || langCode === 'telugu') {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, హరిః ఓం.`,
        dailyNarration: 'నేటి పంచాంగం ప్రకారం, ముఖ్యమైన పనులను అభిజిత్ ముహూర్తంలో ప్రారంభిస్తే చాలా మంచిది. రాహుకాలం సమయంలో కొత్త ఒప్పందాలను కాస్త వాయిదా వేయండి. ఇంట్లో దీపం వెలిగించి, ప్రశాంతంగా దైవాన్ని ప్రార్థించండి.',
        summaryText: 'నేటి శుభ ముహూర్తం మరియు పంచాంగ విశేషాలు.',
        recommendedPuja: 'శ్రీ గణపతికి మరియు కులదైవానికి నేతి దీపం వెలిగించి నమస్కరించండి.',
      });
    } else if (langCode === 'ta' || langCode === 'tamil') {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, ஹரி ஓம்.`,
        dailyNarration: 'இன்றைய பஞ்சாங்கப்படி, முக்கியமான செயல்களை அபிஜித் முகூர்த்தத்தில் தொடங்குவது மிகவும் நல்லது. இராகு கால நேரத்தில் புதிய முயற்சிகளைச் சற்றுத் தவிர்க்கவும். குலதெய்வத்தை நினைத்து விளக்கேற்றி அமைதியாக வழிபடுங்கள்.',
        summaryText: 'இன்றைய சுப முகூர்த்தம் மற்றும் பஞ்சாங்க பலன்கள்.',
        recommendedPuja: 'விநாயகருக்கும் குலதெய்வத்திற்கும் நெய் விளக்கேற்றி பிரார்த்தனை செய்யுங்கள்.',
      });
    } else if (langCode === 'hi' || langCode === 'hindi') {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, हरिः ॐ।`,
        dailyNarration: 'आज के पंचांग के अनुसार, यदि आप अपने मुख्य कार्य अभिजित मुहूर्त में शुरू करें तो बहुत शुभ रहेगा। राहुकाल के समय नए समझौतों से थोड़ा बचें। घर में घी का दीपक जलाकर शांत मन से प्रार्थना करें।',
        summaryText: 'आज का पावन पंचांग एवं शुभ मुहूर्त।',
        recommendedPuja: 'भगवान गणेश को दीप अर्पित कर कुलदेवता का स्मरण करें।',
      });
    } else {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, Hari Om and warm blessings to you.`,
        dailyNarration: `Today brings a calm and steady rhythm. If you have any important work planned, the Abhijit Muhurta window is lovely for getting started. Just keep an eye on Rahu Kalam and hold off on big decisions during that short span. Wishing you and your family peace and wellbeing.`,
        summaryText: `Today's sacred Panchanga blessings and auspicious timings.`,
        recommendedPuja: 'Light a ghee lamp to Lord Ganesha and pray for family wellbeing.',
      });
    }
  }
});

// AI Heritage Assistant: Helps devotees discover their Gotra / Bari / Bali, Sampradaya, and Kuladevata (Family Deity)
app.post('/api/gemini/heritage-assistant', async (req, res) => {
  try {
    const { surname, nativeDistrict, nativeState, communityOrTradition, ancestralDeityClues, familyCustoms } = req.body;

    const prompt = `You are an expert scholar of Indian cultural heritage, Vedic genealogies (Gotra, Pravara, Charana), regional traditions (including Karnataka Tuluva/Kannadiga Bari/Bali systems, Konkani Vamshas, Deshastha/Smartha lineages, Tamil/Telugu traditions, etc.), and family deities (Kuladevata / Ishta Devata).

A devotee or family needs help identifying their ancestral lineage details:
- Surname / Family Name: ${surname || 'Not specified'}
- Ancestral District / Region: ${nativeDistrict || 'Karnataka / South India'}
- State: ${nativeState || 'Karnataka'}
- Community / Sub-sect / Tradition Clues: ${communityOrTradition || 'Not known'}
- Ancestral Deity / Temple Clues: ${ancestralDeityClues || 'Visited coastal or hill temple'}
- Known Family Customs / Festivals: ${familyCustoms || 'Celebrates Gauri Ganesha, Deepavali, Ugadi'}

Please analyze these clues with deep respect and scholarly accuracy. Provide:
1. "probableGotras": Array of 2 to 4 likely Gotras (e.g. Kashyapa, Bharadwaja, Vishwamitra, Harita, Gautama, Vashistha, etc.) or regional Bari/Bali (e.g. Bangera, Salian, Kotian, Kundar if Tuluva/coastal origin) with brief explanation why.
2. "recommendedGotra": The most likely single Gotra / Bari to select.
3. "probableSampradayas": Array of likely Sampradayas (e.g. "Smartha (Advaita - Sringeri / Shankara)", "Madhva (Dvaita - Udupi / Raghavendra Swami)", "Sri Vaishnava (Ramanuja)", "Veerashaiva / Lingayata", "Shakta / Coastal Devi tradition").
4. "recommendedSampradaya": The single most probable Sampradaya to select.
5. "probableKuladevatas": Array of 2 to 4 likely Family Deities / Temples (e.g., "Sri Krishna of Udupi", "Sri Mookambika of Kollur", "Sri Manjunatha of Dharmasthala", "Sri Venkateshwara / Srinivasa of Tirupati", "Sri Sharadamba of Sringeri", "Sri Subrahmanya of Kukke", "Sri Annapoorneshwari of Horanadu", "Sri Chennakeshava of Belur", etc.) with deity name, temple location, and why it fits.
6. "recommendedKuladevata": The single most probable Kuladevata.
7. "explanation": A warm, encouraging explanation (3-4 sentences in clear respectful English) explaining how family lineage, migration patterns, and ancestral temple visits connect to these roots, and advising that they may confirm with family elders or their traditional priest.

Respond ONLY with valid JSON matching these exact keys.`;

    const response = await generateWithModelFallback({
      contents: prompt,
      config: {
        systemInstruction: buildScholarSystemInstruction('English'),
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    if (parsed.explanation) parsed.explanation = stripMarkdownForSpeech(parsed.explanation);
    res.json(parsed);
  } catch (_err: unknown) {
    res.json({
      probableGotras: ['Kashyapa', 'Bharadwaja', 'Vishwamitra', 'Vashistha'],
      recommendedGotra: 'Kashyapa',
      probableSampradayas: ['Smartha (Advaita)', 'Madhva (Dvaita)', 'Sri Vaishnava'],
      recommendedSampradaya: 'Smartha',
      probableKuladevatas: [
        'Sri Venkateshwara (Tirupati)',
        'Sri Mookambika (Kollur)',
        'Sri Krishna (Udupi)',
        'Sri Manjunatha (Dharmasthala)'
      ],
      recommendedKuladevata: 'Sri Venkateshwara (Tirupati)',
      explanation: 'Based on South Indian regional patterns, these Gotras and sacred shrines are very widely venerated. You may select these and verify with family elders.'
    });
  }
});

// Context-Aware Muhurta & Astrological Advisor (With Temple Priest Guardrails)
app.post('/api/gemini/muhurta-advisor', async (req, res) => {
  try {
    const { query, role, userProfile, panchangData, language, systemInstruction } = req.body;
    const langName = resolveLanguageName(language || userProfile?.language || 'en', query);

    const prompt = `Devotee Profile:
- Role: ${role || 'General'}
- Sampradaya: ${userProfile?.sampradaya || 'Smartha'}
- Nakshatra & Rashi: ${userProfile?.nakshatra || 'Rohini'}, ${userProfile?.rashi || 'Vrishabha (Taurus)'}
- Location: ${userProfile?.location || 'Bengaluru, India'}
- Target Language: ${langName}
- Today's Panchang: ${JSON.stringify(panchangData || {})}
- Devotee's Question: "${query}"

PRIEST ETHICAL GUARDRAIL (From authentic Priest consultation notes):
- For complex medical predictions, acute crisis remedies, severe dosha cancellations, or life-and-death decisions: NEVER give definitive medical/legal prescriptions. Always include a respectful recommendation to consult an experienced in-person temple priest or Vaidya with their full Janma Kundali.
- For business muhurtas, wedding planning windows (Vivaha Muhurta, auspicious Nakshatras like Rohini, Hasta, Swati, Anuradha), fasting rules (Ekadashi Parana, Pradosham puja), daily auspicious hours (Abhijit Muhurta, Brahma Muhurta, Choghadiya), and ritual dos and don'ts: share clear, grounded, warm, practical guidance in smooth conversational sentences.
- Start directly with the insight—never with robotic greetings or filler—and weave traditional Sanskrit terms (Tithi, Nakshatra, Rahu Kalam, Abhijit Muhurta) naturally with brief plain-language explanations.
- Write entirely in natural, respectful everyday ${langName} script with zero markdown symbols (**, ##, *, [ ]).

Return valid JSON with:
1. "verdict": "Highly Auspicious" | "Moderately Favorable" | "Inauspicious / Avoid" | "Requires Temple Priest Consultation"
2. "guidanceTitle": A clear, warm, concise title in ${langName} without markdown.
3. "detailedExplanation": 2 smooth spoken-style paragraphs in ${langName} explaining today's Tithi, Nakshatra, and Muhurta timings intuitively without markdown.
4. "dosAndDonts": Array of 2 to 4 concise practical steps in ${langName} without bullet symbols or markdown.
5. "roleSpecificAdvice": Warm tailored advice for ${role} in ${langName} without markdown.
6. "priestReferralNote": Respectful string in ${langName} if in-person consultation is advised, or null.

Respond ONLY with valid JSON.`;

    const response = await generateWithModelFallback({
      contents: prompt,
      config: {
        systemInstruction: buildScholarSystemInstruction(langName, systemInstruction),
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    if (parsed.guidanceTitle) parsed.guidanceTitle = stripMarkdownForSpeech(parsed.guidanceTitle);
    if (parsed.detailedExplanation) parsed.detailedExplanation = stripMarkdownForSpeech(parsed.detailedExplanation);
    if (parsed.roleSpecificAdvice) parsed.roleSpecificAdvice = stripMarkdownForSpeech(parsed.roleSpecificAdvice);
    if (Array.isArray(parsed.dosAndDonts)) {
      parsed.dosAndDonts = parsed.dosAndDonts.map((item: unknown) => stripMarkdownForSpeech(String(item || '')));
    }
    if (typeof parsed.priestReferralNote === 'string') {
      parsed.priestReferralNote = stripMarkdownForSpeech(parsed.priestReferralNote);
    }
    res.json(parsed);
  } catch (_err: unknown) {
    res.json({
      verdict: 'Moderately Favorable',
      guidanceTitle: 'Guidance based on Daily Vedic Timings',
      detailedExplanation: `According to today's panchang calculations, the lunar day is favorable for steady endeavors. Avoid critical undertakings during Rahu Kalam and prefer the Abhijit Muhurta window.`,
      dosAndDonts: [
        'Utilize Abhijit Muhurta for commencing important tasks',
        'Avoid initiation during Rahu Kalam',
        'Maintain a calm, centered state of mind',
      ],
      roleSpecificAdvice: `Focus on diligent preparation and ethical action in accordance with dharma.`,
      priestReferralNote: null,
    });
  }
});

// Canonical Vedic Shastras Knowledge Base for Agentic RAG
const VEDIC_RAG_CORPUS = [
  {
    id: 'muhurta_vivaha',
    source: 'Muhurta Chintamani (Vivaha Prakarana, Sloka 1-28)',
    topics: ['marriage', 'wedding', 'vivaha', 'lagna', 'star matching', 'combustion'],
    content: 'Marriage requires avoidance of Guru/Shukra Astha (combustion), Kartika/Ashadha/Pausha restrictions, and Vishti Bhadra. Favorable Nakshatras: Rohini, Mrigashira, Magha, Hasta, Swati, Anuradha, Mula, Uttara Phalguni, Uttara Ashadha, Uttara Bhadrapada, Revati. Favorable Lagnas: Taurus, Gemini, Cancer, Virgo, Libra, Sagittarius, Pisces with Venus and Jupiter well placed in kendras.'
  },
  {
    id: 'muhurta_griha_pravesha',
    source: 'Nirnaya Sindhu & Muhurta Chintamani (Griha Pravesha Prakarana)',
    topics: ['house warming', 'griha pravesha', 'new home', 'vastu', 'property'],
    content: 'Griha Pravesha (Apoova or Sapoorva) should be conducted in Sthira (Fixed) Lagnas: Vrishabha (Taurus), Simha (Leo), Vrishchika (Scorpio), or Kumbha (Aquarius). Avoid Tuesday and Sunday. Favorable Tithis: Dwitiya, Tritiya, Panchami, Saptami, Dashami, Ekadashi, Trayodashi of Shukla Paksha. The threshold must be sanctified with Ganga water, Gomutra, and cow entry before the householders.'
  },
  {
    id: 'muhurta_vahana_vyapar',
    source: 'Kaalavidhana & Muhurta Martanda (Yana & Vanijya Adhyaya)',
    topics: ['vehicle', 'car', 'bike', 'business', 'shop', 'trade', 'contract', 'agreement'],
    content: 'For Vehicle purchase (Vahana Kharidi) and Business Inauguration: Chara and Kshipra Nakshatras (Ashwini, Punarvasu, Pushya, Hasta, Swati, Shravana, Shatabhisha) are supreme. Best hours: Labha and Amrita Choghadiya slots or Abhijit Muhurta. Strictly avoid Rahu Kalam, Yamaganda, and Gulika. For agreements, Mercury-ruled hours and Shukla Paksha tithis confer enduring financial returns.'
  },
  {
    id: 'vrata_ekadashi_pradosha',
    source: 'Dharma Sindhu & Nirnaya Sindhu (Vrata Prakarana)',
    topics: ['ekadashi', 'fasting', 'pradosham', 'sankashti', 'vrat', 'puja', 'tarpana', 'amavasya', 'purnima'],
    content: 'Ekadashi requires abstinence from grains and beans. Parana must be performed on Dwadashi tithi before Harivasara finishes. Pradosham falls on Trayodashi during twilight (1.5 hours around sunset); Bilva patra and milk abhisheka to Shiva Lingam relieves debts and sins. Sankashti Chaturthi requires observing fast until moonrise and offering 21 durva grass and modaks to Lord Ganesha.'
  },
  {
    id: 'astrology_tarabala_chandrabala',
    source: 'Surya Siddhanta & Bruhat Samhita (Tara & Chandra Bala)',
    topics: ['tarabala', 'tara bala', 'chandrabala', 'chandrashtama', 'janma nakshatra', 'rashi transit', 'daily horoscope'],
    content: 'Tara Bala is calculated from Janma Nakshatra to transit star modulo 9: 1-Janma (Moderate), 2-Sampat (Wealth - Best), 3-Vipat (Caution), 4-Kshema (Wellbeing - Best), 5-Pratyak (Obstacle), 6-Sadhaka (Achievement - Best), 7-Naidhana (Severe caution), 8-Mitra (Good), 9-Parama Mitra (Supreme blessings). Chandra Bala is Moon house from Janma Rashi: houses 1, 3, 6, 7, 10, 11 are auspicious. House 8 is Chandrashtama requiring restraint and Shiva aradhana.'
  },
  {
    id: 'temple_utsava_darshan',
    source: 'Agama Shastra & Kshetra Mahatmya',
    topics: ['temple', 'utsava', 'rathotsava', 'brahmotsava', 'deepotsava', 'darshan', 'prasadam', 'tirupati', 'udupi', 'kollur', 'shiva', 'krishna'],
    content: 'Visiting neighboring kshetras during annual Rathotsava or Brahmotsava circumambulation brings the fruit of performing an Ashwamedha Yajna. Lighting oil lamps (Deepa Daana) during Kartika month burns sins of multiple lifetimes. Abhisheka teertha and sanctified Anna Prasada confer spiritual purity and family health.'
  },
  {
    id: 'homa_ganahoma_rituals',
    source: 'Dharma Sindhu, Baudhayana Grihya Sutra & Muhurta Chintamani (Homa Prakarana)',
    topics: ['ganahoma', 'ganapathi', 'ganapati', 'ganesh', 'homa', 'homam', 'havan', 'ayushya', 'navagraha', 'chandi', 'durga', 'sudarshana', 'dhanvantari', 'agni vasa', 'agnivasa'],
    content: 'For Maha Ganapati Homa (Ganahoma): Shukla Paksha Chaturthi, Sankashti Krishna Chaturthi, Panchami, Ekadashi, and Dwitiya/Tritiya are premier tithis; Wednesdays and Fridays are especially dear to Lord Ganesha. Auspicious Nakshatras for Ganahoma include Pushya, Hasta, Ashwini, Rohini, Revati, Shravana, Anuradha, Swati, and Punarvasu. CRITICAL RULE FOR ALL HOMAS (Ganahoma, Ayushya Homa, Navagraha Homa, Chandi/Durga Homa, Sudarshana Homa): Check Agni Vasa—Agni Vasa on Prithvi (Earth) confers wealth, health, and completion, whereas Akasha/Patala is avoided unless an Ekadashi/Shubha exception applies. Perform Homa in the morning Brahma/Pratah window after sunrise or during Abhijit Muhurta, strictly avoiding Rahu Kalam, Yamaganda, and Vishti Bhadra. For Ayushya Homa favor the child birth Nakshatra, Pushya, or Ashwini; for Navagraha Homa favor Shukla Paksha with Sarvartha Siddhi or Amrita Siddhi yoga; for Chandi / Durga Homa favor Ashtami, Navami, Chaturdashi, or Tuesday/Friday.'
  },
  {
    id: 'puja_satyanarayana_rudrabhishekam',
    source: 'Skanda Purana (Reva Khanda) & Shaiva Agama (Vrata & Abhisheka)',
    topics: ['satyanarayana', 'rudrabhishekam', 'rudrabhisheka', 'mrityunjaya', 'puja', 'pooja', 'purnima', 'ekadashi', 'pradosham', 'sankranti'],
    content: 'Satyanarayana Puja is supremely meritorious on Purnima, Ekadashi, Sankranti, or Shukla Paksha Dwitiya/Panchami/Dashami, especially on Thursday or Monday under Rohini, Pushya, Shravana, Hasta, or Revati; evening twilight (Godhuli/Sandhya) or morning before Rahu Kalam is ideal. Rudrabhishekam and Maha Mrityunjaya Homa are supreme on Pradosham (Trayodashi twilight), Monday (Somavara), Krishna Chaturdashi, under Ardra, Pushya, Shravana, or Rohini nakshatras, ensuring Prithvi Agni Vasa for Mrityunjaya Homa.'
  },
  {
    id: 'samskara_ceremonies',
    source: 'Ashvalayana Grihya Sutra & Muhurta Martanda (Samskara Prakarana)',
    topics: ['upanayana', 'annaprashana', 'vidyarambha', 'aksharabhyasa', 'namakarana', 'naming', 'thread', 'baby'],
    content: 'For Upanayana (Sacred Thread): Uttarayana (Magha to Jyeshtha), Shukla Dwitiya/Tritiya/Panchami/Dashami/Ekadashi, Wednesday/Thursday/Friday, Pushya/Hasta/Ashwini/Punarvasu/Swati/Shravana. For Vidyarambha (Aksharabhyasa): Wednesday, Thursday, Friday under Hasta, Ashwini, Punarvasu, Pushya, Chitra, Swati, Shravana, or Revati (avoiding Amavasya, Ashtami, Chaturdashi). For Annaprashana & Namakarana: Even months, Pushya, Rohini, Hasta, Mrigashira, Swati, Anuradha, Shravana, Revati.'
  }
];

function retrieveVedicRAGContext(query: string): { passages: string[]; sources: string[] } {
  const q = query.toLowerCase();
  const scored = VEDIC_RAG_CORPUS.map((doc) => {
    let score = 0;
    for (const topic of doc.topics) {
      if (q.includes(topic)) score += 3;
    }
    const words = q.split(/\s+/);
    for (const word of words) {
      if (word.length > 3 && doc.content.toLowerCase().includes(word)) {
        score += 1;
      }
    }
    return { doc, score };
  });

  scored.sort((a, b) => b.score - a.score);
  // Pick top 4 most relevant docs so ritual + Panchanga rules are always present
  const topDocs = scored.slice(0, 4).map((s) => s.doc);

  return {
    passages: topDocs.map((d) => `[Source: ${d.source}]\n${d.content}`),
    sources: topDocs.map((d) => d.source),
  };
}

function formatMonthlySummaryForPrompt(rawList: unknown): string {
  if (!Array.isArray(rawList) || rawList.length === 0) {
    return 'Not supplied';
  }
  return rawList
    .slice(0, 62)
    .map((item: Record<string, unknown>) => {
      const yogas = [
        item.sarvarthaSiddhi ? 'SarvarthaSiddhi' : '',
        item.amritaSiddhi ? 'AmritaSiddhi' : '',
      ]
        .filter(Boolean)
        .join('/');
      const events = Array.isArray(item.specialEvents) && item.specialEvents.length > 0
        ? ` | Events: ${item.specialEvents.join(', ')}`
        : '';
      return `${item.date} (${item.vara}): ${item.tithi} (ends ${item.tithiEndTime}), Nakshatra: ${item.nakshatra} (ends ${item.nakshatraEndTime}), Yoga: ${item.yoga}, Karana: ${item.karana}, Sunrise: ${item.sunrise}, Abhijit: ${item.abhijitMuhurta}, RahuKalam: ${item.rahuKalam}, AgniVasa: ${item.agniVasa}${yogas ? `, SpecialYoga: ${yogas}` : ''}${events}`;
    })
    .join('\n');
}

function scanMonthlySummaryFallback(
  rawList: unknown,
  query: string
): { ritualLabel: string; summaryLine: string; datesShort: string; actionPoints: string[] } | null {
  if (!Array.isArray(rawList) || rawList.length === 0) return null;
  const q = String(query || '').toLowerCase();
  const isGanahoma = /ganahoma|ganapati|ganapathi|ganesh|sankashti|ಗಣಹೋಮ|ಗಣಪತಿ|गणहोम|गणपति|ഗണഹോമ|கணஹோம|గణహోమ/.test(q);
  const isSatya = /satyanarayana|purnima|ಸತ್ಯನಾರಾಯಣ|सत्यनारायण|സത്യനാരായണ|சத்யநாராயண|సత్యనారాయణ/.test(q);
  const isRudra = /rudra|mrityunjaya|pradosh|ರುದ್ರ|ಮೃತ್ಯುಂಜಯ|रुद्र|महामृत्युंजय|प्रदोष/.test(q);
  const isGriha = /griha|house|vastu|home|ಗೃಹ|गृह|ഗൃഹ|புதுமனை|గృహ/.test(q);
  const isHoma = isGanahoma || isRudra || /homa|homam|havan|ayushya|navagraha|chandi|durga|ಹೋಮ|होम|ഹോമം|ஹோமம்|హోమం/.test(q);
  const isMonthly = isHoma || isSatya || isGriha || /this month|next month|month|ekadashi|muhurta|date|when|ತಿಂಗಳು|महीने|മുഹൂർത്തം|முகூர்த்தம்|ముహూర్తం/.test(q);
  if (!isMonthly) return null;

  const ritualLabel = isGanahoma
    ? 'Ganahoma (Maha Ganapati Homa)'
    : isSatya
      ? 'Satyanarayana Puja'
      : isRudra
        ? 'Rudrabhishekam / Mrityunjaya Homa'
        : isGriha
          ? 'Griha Pravesha'
          : isHoma
            ? 'Vedic Homa'
            : 'Shubha Muhurta';

  const scored = rawList
    .filter((d): d is Record<string, unknown> => Boolean(d && typeof d === 'object'))
    .map((d) => {
      let score = 0;
      const tithi = String(d.tithi || '').toLowerCase();
      const nak = String(d.nakshatra || '').toLowerCase();
      const vara = String(d.vara || '').toLowerCase();
      const agni = String(d.agniVasa || '').toLowerCase();
      if (isHoma && agni.includes('prithvi')) score += 5;
      if (d.sarvarthaSiddhi) score += 4;
      if (d.amritaSiddhi) score += 4;
      if (tithi.includes('amavasya')) score -= 5;
      if (isGanahoma) {
        if (tithi.includes('chaturthi')) score += 7;
        else if (/panchami|ekadashi|dwitiya|tritiya/.test(tithi)) score += 4;
        if (/pushya|hasta|ashwini|rohini|revati|shravana|anuradha/.test(nak)) score += 4;
        if (/wednesday|friday|thursday/.test(vara)) score += 2;
      } else if (isSatya) {
        if (/purnima|ekadashi/.test(tithi)) score += 8;
        if (/rohini|pushya|shravana|hasta|revati/.test(nak)) score += 4;
      } else if (isRudra) {
        if (/trayodashi|chaturdashi/.test(tithi)) score += 6;
        if (vara.includes('monday')) score += 4;
      } else {
        if (/dwitiya|tritiya|panchami|saptami|dashami|ekadashi|trayodashi|purnima/.test(tithi)) score += 4;
        if (/rohini|pushya|hasta|ashwini|swati|anuradha|shravana|revati/.test(nak)) score += 4;
      }
      return { d, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  if (scored.length === 0) return null;
  const summaryLine = scored
    .map(({ d }) => `${d.date} (${d.vara}, ${d.tithi}, ${d.nakshatra}, ${String(d.agniVasa || '').split(' ')[0]})`)
    .join('; ');
  const datesShort = scored
    .slice(0, 3)
    .map(({ d }) => `${d.date} ${d.vara} (${d.tithi}, ${d.nakshatra})`)
    .join(', ');
  const actionPoints = scored.map(
    ({ d }) => `${d.date} (${d.vara}): ${d.tithi}, ${d.nakshatra} · Abhijit ${d.abhijitMuhurta} (Avoid Rahu Kalam ${d.rahuKalam})`
  );
  return { ritualLabel, summaryLine, datesShort, actionPoints };
}

// Agentic AI Spiritual & Astrological Assistant with RAG
app.post('/api/gemini/agentic-rag-assistant', async (req, res) => {
  try {
    const { query, userProfile, panchangData, udupiExtras, monthlyPanchangSummary, userLearnedPreferences, language, timeOfDay, localTimeStr, systemInstruction } = req.body;

    const ragRetrieval = retrieveVedicRAGContext(query || '');
    const langName = resolveLanguageName(language || userProfile?.language || 'en', query);
    const timeInfo = getTimeAwareGreeting(timeOfDay, langName, localTimeStr);
    const extras = udupiExtras || panchangData || {};
    const monthlyScheduleText = formatMonthlySummaryForPrompt(monthlyPanchangSummary);
    const gowriDaySummary = Array.isArray(extras.gowriDay)
      ? extras.gowriDay.map((g: { label: string; time: string }) => `${g.label} (${g.time})`).join(', ')
      : '';
    const gowriNightSummary = Array.isArray(extras.gowriNight)
      ? extras.gowriNight.map((g: { label: string; time: string }) => `${g.label} (${g.time})`).join(', ')
      : '';
    const horaSummary = Array.isArray(extras.horaSchedule)
      ? extras.horaSchedule
          .map((h: { period: string; hourIndex: number; planet: string; time: string }) => `${h.period} ${h.hourIndex}: ${h.planet} (${h.time})`)
          .join('; ')
      : '';

    const prompt = `Devotee Profile:
- Role/Occupation: ${userProfile?.role || 'general'} (${userProfile?.occupation || 'general'})
- Janma Rashi: ${userProfile?.rashi || 'Not provided'}
- Janma Nakshatra: ${userProfile?.nakshatra || 'Not provided'}${userProfile?.pada ? ` (Pada ${userProfile.pada})` : ''}${userProfile?.rulingPlanet ? `, Ruling Planet: ${userProfile.rulingPlanet}` : ''}
- Sampradaya: ${userProfile?.sampradaya || 'Smartha'}
- Kuladevata: ${userProfile?.familyDeity || 'Lord Venkateshwara'}
- Location: ${userProfile?.location || 'Bengaluru, India'}
- Target Language: ${langName}
- Listener Local Time Period: ${timeInfo.period}${timeInfo.localTimeLabel ? ` (${timeInfo.localTimeLabel})` : ''}
- Appropriate Greeting for This Hour: "${timeInfo.greeting}" (CRITICAL: If you greet, use "${timeInfo.greeting}" or equivalent for ${timeInfo.period}—NEVER use morning greetings like Good morning, Shubhodaya, or Suprabhatam unless Local Time Period is "morning"!)

Devotee's Question:
"${query}"

Today's Complete Udupi Sri Krishna Panchanga Parameters:
- Date: ${panchangData?.dateStr || 'Today'}
- Tithi: ${panchangData?.tithi?.name || ''} (${panchangData?.tithi?.paksha || ''}) Ends: ${panchangData?.tithi?.endTime || ''}
- Nakshatra: ${panchangData?.nakshatra?.name || ''} (Pada ${panchangData?.nakshatra?.pada || ''}) Ends: ${panchangData?.nakshatra?.endTime || ''}
- Vara: ${panchangData?.vara || ''} | Dravida Solar Day: ${extras.dravidaSolarDay ?? 'N/A'}
- Abhijit Muhurta: ${panchangData?.shubhaTimings?.abhijit || ''}
- Sarvartha Siddhi Yoga: ${extras.hasSarvarthaSiddhi ? 'Yes (Auspicious)' : 'No'}
- Rahu Kalam: ${panchangData?.ashubhaTimings?.rahuKalam || ''}
- Yamaganda: ${panchangData?.ashubhaTimings?.yamaganda || ''}
- Durmuhurta: ${Array.isArray(extras.durMuhurtas) ? extras.durMuhurtas.join(', ') : panchangData?.ashubhaTimings?.durMuhurta || ''}
- Agni Vasa: ${extras.agniVasa || 'N/A'}
- Chandra Vasa: ${extras.chandraVasa || 'N/A'}
- Disha Shoola: ${extras.dishaShoola || 'N/A'}
- Rahukala Vasa: ${extras.rahukalaVasa || 'N/A'}
- Chandrashtama Rashi: ${extras.chandrashtamaRashi || 'N/A'}
- Chandrashtama Padas: ${Array.isArray(extras.chandrashtamaPadas) ? extras.chandrashtamaPadas.join(', ') : 'N/A'}
- Gowri Panchanga (Day): ${gowriDaySummary || 'N/A'}
- Gowri Panchanga (Night): ${gowriNightSummary || 'N/A'}
- Dinada Hora Schedule: ${horaSummary || 'N/A'}

Learned Devotee Preferences:
${userLearnedPreferences || 'Standard devotee profile'}

COMPLETE 30-DAY MONTHLY PANCHANGA SCHEDULE (${userProfile?.location || 'Current Living Location'}):
${monthlyScheduleText}

AUTHENTIC RETRIEVED VEDIC SHASTRA PASSAGES (RAG):
${ragRetrieval.passages.join('\n\n')}

CRITICAL MULTILINGUAL, HOMA/MUHURTA & VOICE MANDATE:
1. STRICT CROSS-LANGUAGE LOCK: The devotee chose "${langName}". Even if their question or speech-to-text transcript arrived in English or transliterated Latin words (for example "Ganahoma", "Satyanarayana Puja", "muhurta"), write 100% of EVERY JSON field ("verdict", "title", "answer", "actionPoints", "voiceNarrationScript", "suggestedQuestions") in authentic everyday ${langName} using its native script (Kannada script for Kannada, Telugu script for Telugu, Malayalam script for Malayalam, Devanagari for Hindi and Sanskrit, Tamil script for Tamil, English for English).
2. COMBINE SHASTRAS + 30-DAY CALENDAR: Never say "there is no information regarding Ganahoma" or refuse any valid Panchanga, Homa, Puja, Vrata, or Muhurta question! Combine classical Vedic Shastra / Muhurta rules (Tithi, Vara, Nakshatra, Prithvi Agni Vasa for Homas, Sarvartha/Amrita Siddhi Yoga) with the 30-DAY MONTHLY PANCHANGA SCHEDULE above.
3. EXACT DATES & WINDOWS FOR MONTHLY QUESTIONS: Whenever the devotee asks about good dates/times for Ganahoma, Satyanarayana Puja, Griha Pravesha, Ayushya Homa, Navagraha Homa, Rudrabhishekam, Ekadashi, Upanayana, or any ritual this month or upcoming months, inspect EVERY day in the 30-DAY MONTHLY PANCHANGA SCHEDULE above and return the top 3 to 5 exact auspicious dates (formatted clearly as dd/mm/yyyy), their weekday, Tithi, Nakshatra, Agni Vasa (preferring Prithvi Agni Vasa for Homas), recommended morning or Abhijit Shubha time window, and Rahu Kalam to avoid.
4. NATURAL HUMAN SPEECH: Start directly without robotic openers ("Certainly!", "As an AI...", "Here is the Panchang data:") or closers, and use ZERO markdown symbols (no **, ##, bullet asterisks, pipes, or raw brackets [ ]) in "answer", "actionPoints", or "voiceNarrationScript".
5. "voiceNarrationScript" MUST be in ${langName} script (approx 55-100 words), naturally reading out the recommended dates and timings so TTS sounds warm, relaxed, and completely human.

Respond ONLY with valid JSON matching:
{
  "verdict": "Auspicious" | "Caution" | "Neutral" | "Highly Favorable" (in ${langName} script),
  "title": "Short warm title in ${langName} (under 8 words, no markdown)",
  "answer": "Smooth spoken-style answer in ${langName} (2-4 natural sentences, no markdown)",
  "citations": ["Array of cited Shastras from RAG"],
  "actionPoints": ["2 to 4 crisp practical steps in ${langName}, no markdown"],
  "voiceNarrationScript": "Natural speech-ready text in ${langName} for warm voice playback, zero markdown",
  "suggestedQuestions": ["2 natural follow-up questions in ${langName}"]
}`;

    const response = await generateWithModelFallback({
      contents: prompt,
      config: {
        systemInstruction: buildScholarSystemInstruction(langName, systemInstruction),
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    if (parsed.title) parsed.title = stripMarkdownForSpeech(parsed.title);
    if (parsed.answer) parsed.answer = stripMarkdownForSpeech(parsed.answer);
    if (parsed.voiceNarrationScript) {
      parsed.voiceNarrationScript = stripMarkdownForSpeech(parsed.voiceNarrationScript);
    } else if (parsed.answer) {
      parsed.voiceNarrationScript = stripMarkdownForSpeech(parsed.answer);
    }
    if (Array.isArray(parsed.actionPoints)) {
      parsed.actionPoints = parsed.actionPoints.map((pt: unknown) => stripMarkdownForSpeech(String(pt || '')));
    }
    if (!parsed.citations || parsed.citations.length === 0) {
      parsed.citations = ragRetrieval.sources;
    }
    res.json(parsed);
  } catch (_err: unknown) {
    const ragFallback = retrieveVedicRAGContext(req.body?.query || '');
    const langCode = (req.body?.language || 'en').toLowerCase();
    const fallbackTime = getTimeAwareGreeting(req.body?.timeOfDay, langCode, req.body?.localTimeStr);
    const monthScan = scanMonthlySummaryFallback(req.body?.monthlyPanchangSummary, req.body?.query || '');

    if (monthScan) {
      const { ritualLabel, summaryLine, datesShort, actionPoints } = monthScan;
      if (langCode === 'kn' || langCode === 'kannada') {
        res.json({
          verdict: 'ಶುಭ ಮುಹೂರ್ತ ಪಟ್ಟಿ',
          title: `${ritualLabel} · ಶುಭ ದಿನಾಂಕಗಳು`,
          answer: `ಈ ತಿಂಗಳ ಪಂಚಾಂಗದ ಪ್ರಕಾರ ${ritualLabel}ಕ್ಕೆ ಅತ್ಯುತ್ತಮ ದಿನಾಂಕಗಳು: ${summaryLine}. ಬೆಳಗಿನ ಶುಭ ಸಮಯ ಅಥವಾ ಅಭಿಜಿತ್ ಮುಹೂರ್ತದಲ್ಲಿ ಮಾಡಿ ಮತ್ತು ರಾಹುಕಾಲವನ್ನು ತಪ್ಪಿಸಿ.`,
          citations: ragFallback.sources,
          actionPoints,
          voiceNarrationScript: `${fallbackTime.greeting}. ಪಂಚಾಂಗದ ಪ್ರಕಾರ ${ritualLabel} ಮಾಡಲು ಉತ್ತಮ ದಿನಾಂಕಗಳು: ${datesShort}. ರಾಹುಕಾಲವನ್ನು ತಪ್ಪಿಸಿ ಶುಭ ಮುಹೂರ್ತದಲ್ಲಿ ಆರಂಭಿಸಿ.`,
          suggestedQuestions: ['ಇಂದು ನನ್ನ ತಾರಾಬಲ ಹೇಗಿದೆ?', 'ಮುಂದಿನ ಏಕಾದಶಿ ಯಾವಾಗ?'],
        });
        return;
      }
      if (langCode === 'hi' || langCode === 'hindi') {
        res.json({
          verdict: 'मासिक शुभ मुहूर्त',
          title: `${ritualLabel} · उत्तम तिथियाँ`,
          answer: `इस माह के पंचांग के अनुसार ${ritualLabel} के लिए श्रेष्ठ तिथियाँ: ${summaryLine}। प्रातःकाल या अभिजित मुहूर्त चुनें और राहुकाल टालें।`,
          citations: ragFallback.sources,
          actionPoints,
          voiceNarrationScript: `${fallbackTime.greeting}। पंचांग के अनुसार ${ritualLabel} के लिए श्रेष्ठ तिथियाँ ${datesShort} हैं। राहुकाल से बचकर शुभ मुहूर्त में आरंभ करें।`,
          suggestedQuestions: ['आज मेरा ताराबल कैसा है?', 'अगली एकादशी कब है?'],
        });
        return;
      }
      if (langCode === 'te' || langCode === 'telugu') {
        res.json({
          verdict: 'శుభ ముహూర్తాలు',
          title: `${ritualLabel} · శుభ తేదీలు`,
          answer: `ఈ నెల పంచాంగం ప్రకారం ${ritualLabel} కోసం ఉత్తమ తేదీలు: ${summaryLine}. ఉదయం లేదా అభిజిత్ ముహూర్తంలో చేసి రాహుకాలాన్ని నివారించండి.`,
          citations: ragFallback.sources,
          actionPoints,
          voiceNarrationScript: `${fallbackTime.greeting}. పంచాంగం ప్రకారం ${ritualLabel} చేయడానికి మంచి తేదీలు ${datesShort}. రాహుకాలాన్ని తప్పించి శుభ సమయంలో ప్రారంభించండి.`,
          suggestedQuestions: ['నేడు నా తారాబలం ఎలా ఉంది?', 'తదుపరి ఏకాదశి ఎప్పుడు?'],
        });
        return;
      }
      if (langCode === 'ta' || langCode === 'tamil') {
        res.json({
          verdict: 'சுப முகூர்த்த நாட்கள்',
          title: `${ritualLabel} · சிறந்த நாட்கள்`,
          answer: `இந்த மாத பஞ்சாங்கப்படி ${ritualLabel} செய்ய சிறந்த நாட்கள்: ${summaryLine}. காலை சுப நேரம் அல்லது அபிஜித் முகூர்த்தத்தைத் தேர்ந்தெடுத்து இராகு காலத்தைத் தவிர்க்கவும்.`,
          citations: ragFallback.sources,
          actionPoints,
          voiceNarrationScript: `${fallbackTime.greeting}. பஞ்சாங்கப்படி ${ritualLabel} செய்ய சிறந்த நாட்கள் ${datesShort}. இராகு காலத்தைத் தவிர்த்து நல்ல நேரத்தில் தொடங்குங்கள்.`,
          suggestedQuestions: ['இன்று என் தாரா பலன் எப்படி உள்ளது?', 'அடுத்த ஏகாதசி எப்போது?'],
        });
        return;
      }
      if (langCode === 'ml' || langCode === 'malayalam') {
        res.json({
          verdict: 'ശുഭ മുഹൂർത്തങ്ങൾ',
          title: `${ritualLabel} · നല്ല തീയതികൾ`,
          answer: `ഈ മാസത്തെ പഞ്ചാംഗം അനുസരിച്ച് ${ritualLabel} നടത്താൻ ഉത്തമമായ തീയതികൾ: ${summaryLine}. രാഹുകാലം ഒഴിവാക്കി ശുഭസമയത്ത് തുടങ്ങുക.`,
          citations: ragFallback.sources,
          actionPoints,
          voiceNarrationScript: `${fallbackTime.greeting}. പഞ്ചാംഗം അനുസരിച്ച് ${ritualLabel} നടത്താൻ നല്ല തീയതികൾ ${datesShort}. രാഹുകാലം ഒഴിവാക്കി ശുഭ മുഹൂർത്തത്തിൽ തുടങ്ങൂ.`,
          suggestedQuestions: ['ഇന്ന് എന്റെ താരാബലം എങ്ങനെയുണ്ട്?', 'അടുത്ത ഏകാദശി എന്നാണ്?'],
        });
        return;
      }
      if (langCode === 'sa' || langCode === 'sanskrit') {
        res.json({
          verdict: 'शुभमुहूर्ताः',
          title: `${ritualLabel} · शुभदिनानि`,
          answer: `मासिकपञ्चाङ्गानुसारं ${ritualLabel} कृते उत्तमाः तिथयः: ${summaryLine}। प्रातःकाले अभिजित्मुहूर्ते वा आरभध्वं, राहुकालं वर्जयन्तु।`,
          citations: ragFallback.sources,
          actionPoints,
          voiceNarrationScript: `${fallbackTime.greeting}। पञ्चाङ्गानुसारं ${ritualLabel} कृते उत्तमाः तिथयः ${datesShort} सन्ति। राहुकालं त्यक्त्वा शुभवेलायाम् आरभन्ताम्।`,
          suggestedQuestions: ['अद्य मम ताराबलं कीदृशम् अस्ति?', 'अग्रिमा एकादशी कदा अस्ति?'],
        });
        return;
      }
      res.json({
        verdict: 'Auspicious Dates Found',
        title: `${ritualLabel} · Top Dates This Month`,
        answer: `From the 30-day Panchanga schedule, the top auspicious dates for ${ritualLabel} are: ${summaryLine}. Favor morning hours after sunrise or Abhijit Muhurta and avoid Rahu Kalam.`,
        citations: ragFallback.sources,
        actionPoints,
        voiceNarrationScript: `${fallbackTime.greeting}. Based on this month's Panchanga, the best dates for ${ritualLabel} are ${datesShort}. Choose a morning or Abhijit window while avoiding Rahu Kalam.`,
        suggestedQuestions: ['What is my Tara Bala star strength today?', 'When is the next Ekadashi fast?'],
      });
      return;
    }

    if (langCode === 'kn' || langCode === 'kannada') {
      res.json({
        verdict: 'ಅತ್ಯಂತ ಶುಭಕರ',
        title: 'ವೈದಿಕ ಪಂಚಾಂಗ ಮಾರ್ಗದರ್ಶನ',
        answer: 'ಇಂದಿನ ನಕ್ಷತ್ರ ಮತ್ತು ತಿಥಿಯು ಸತ್ಕಾರ್ಯಗಳಿಗೆ ಅನುಕೂಲಕರವಾಗಿದೆ. ಅಭಿಜಿತ್ ಮುಹೂರ್ತದಲ್ಲಿ ಮುಖ್ಯ ಕಾರ್ಯಗಳನ್ನು ಆರಂಭಿಸಿ ಹಾಗೂ ರಾಹುಕಾಲವನ್ನು ತ್ಯಜಿಸಿ.',
        citations: ragFallback.sources,
        actionPoints: [
          `ಅಭಿಜಿತ್ ಮುಹೂರ್ತದಲ್ಲಿ (${req.body?.panchangData?.shubhaTimings?.abhijit || '11:45 AM - 12:35 PM'}) ಮಹತ್ವದ ನಿರ್ಧಾರಗಳನ್ನು ಕೈಗೊಳ್ಳಿ`,
          `ರಾಹುಕಾಲದ ಸಮಯದಲ್ಲಿ (${req.body?.panchangData?.ashubhaTimings?.rahuKalam || '04:30 PM - 06:00 PM'}) ಹೊಸ ಕಾರ್ಯಗಳನ್ನು ಮುಂದೂಡಿ`,
          'ಸಂಜೆ ಕುಲದೇವರಿಗೆ ತುಪ್ಪದ ದೀಪ ಹಚ್ಚಿ ಪ್ರಾರ್ಥಿಸಿ',
        ],
        voiceNarrationScript: `${fallbackTime.greeting}. ಹರಿಃ ಓಂ. ಇಂದು ಒಳ್ಳೆಯ ಕೆಲಸಗಳಿಗೆ ಬಹಳ ಅನುಕೂಲಕರ ದಿನವಾಗಿದೆ. ಅಭಿಜಿತ್ ಮುಹೂರ್ತವನ್ನು ಬಳಸಿಕೊಂಡು, ರಾಹುಕಾಲದಲ್ಲಿ ಸ್ವಲ್ಪ ಎಚ್ಚರದಿಂದಿರಿ. ನಿಮಗೆ ಮತ್ತು ನಿಮ್ಮ ಕುಟುಂಬಕ್ಕೆ ಶುಭವಾಗಲಿ.`,
        suggestedQuestions: [
          'ಇಂದು ನನ್ನ ತಾರಾಬಲ ಹೇಗಿದೆ?',
          'ಈ ವಾರ ಯಾವ ದೇವಾಲಯದಲ್ಲಿ ಜಾತ್ರೆ ಇದೆ?',
        ],
      });
    } else if (langCode === 'ml' || langCode === 'malayalam') {
      res.json({
        verdict: 'ശുഭകരം',
        title: 'വൈദിക പഞ്ചാംഗ മാർഗ്ഗനിർദ്ദേശം',
        answer: 'ഇന്നത്തെ നക്ഷത്രവും തിഥിയും സൽക്കർമ്മങ്ങൾക്ക് അനുകൂലമാണ്. അഭിജിത്ത് മുഹൂർത്തത്തിൽ പ്രധാന കാര്യങ്ങൾ തുടങ്ങുക, രാഹുകാലം ഒഴിവാക്കുക.',
        citations: ragFallback.sources,
        actionPoints: [
          `അഭിജിത്ത് മുഹൂർത്തത്തിൽ (${req.body?.panchangData?.shubhaTimings?.abhijit || '11:45 AM - 12:35 PM'}) പ്രധാന തീരുമാനങ്ങൾ എടുക്കുക`,
          `രാഹുകാലത്തിൽ (${req.body?.panchangData?.ashubhaTimings?.rahuKalam || '04:30 PM - 06:00 PM'}) പുതിയ സംരംഭങ്ങൾ മാറ്റിവെക്കുക`,
          'വൈകുന്നേരം കുലദേവതയെ ധ്യാനിച്ച് നെയ് വിളക്ക് തെളിയിക്കുക',
        ],
        voiceNarrationScript: `${fallbackTime.greeting}. ഹരിഃ ഓം. ഇന്ന് ശുഭകാര്യങ്ങൾക്ക് വളരെ നല്ല ദിവസമാണ്. അഭിജിത്ത് മുഹൂർത്തത്തിൽ പ്രധാന കാര്യങ്ങൾ ചെയ്യുക, രാഹുകാലത്തിൽ ജാഗ്രത പാലിക്കുക.`,
        suggestedQuestions: [
          'ഇന്ന് എന്റെ താരാബലം എങ്ങനെയുണ്ട്?',
          'അടുത്തുള്ള ക്ഷേത്രങ്ങളിൽ ഈ ആഴ്ച ഉത്സവങ്ങളുണ്ടോ?',
        ],
      });
    } else if (langCode === 'sa' || langCode === 'sanskrit') {
      res.json({
        verdict: 'अतिशुभकरम्',
        title: 'वैदिकपञ्चाङ्गमार्गदर्शनम्',
        answer: 'अद्यतनं नक्षत्रं तिथिः च सत्कर्मभ्यः अनुकूले स्तः। अभिजित्मुहूर्ते मुख्यकार्याणि आरभध्वं, राहुकालं च परिहरन्तु।',
        citations: ragFallback.sources,
        actionPoints: [
          `अभिजित्मुहूर्ते (${req.body?.panchangData?.shubhaTimings?.abhijit || '11:45 AM - 12:35 PM'}) मुख्यनिर्णयान् कुर्वन्तु`,
          `राहुकाले (${req.body?.panchangData?.ashubhaTimings?.rahuKalam || '04:30 PM - 06:00 PM'}) नूतनकार्याणि स्थगयन्तु`,
          'सायं कुलदेवतायाः पुरतः घृतदीपं प्रज्वालयन्तु',
        ],
        voiceNarrationScript: `${fallbackTime.greeting}। हरिः ॐ। अद्य शुभकर्मभ्यः अतीव अनुकूलं दिनम् अस्ति। अभिजित्मुहूर्ते कार्याणि कुर्वन्तु, राहुकाले च सावधानतया वर्तन्ताम्।`,
        suggestedQuestions: [
          'अद्य मम ताराबलं कीदृशम् अस्ति?',
          'समीपस्थमन्दिरेषु कानि पर्वाणि सन्ति?',
        ],
      });
    } else if (langCode === 'te' || langCode === 'telugu') {
      res.json({
        verdict: 'శుభకరం',
        title: 'వైదిక పంచాంగ మార్గదర్శకత్వం',
        answer: 'నేటి నక్షత్రం మరియు తిథి శుభకార్యాలకు అనుకూలంగా ఉన్నాయి. అభిజిత్ ముహూర్తంలో ముఖ్యమైన పనులు ప్రారంభించి, రాహుకాలాన్ని నివారించండి.',
        citations: ragFallback.sources,
        actionPoints: [
          `అభిజిత్ ముహూర్తంలో (${req.body?.panchangData?.shubhaTimings?.abhijit || '11:45 AM - 12:35 PM'}) కీలక పనులు ప్రారంభించండి`,
          `రాహుకాలంలో (${req.body?.panchangData?.ashubhaTimings?.rahuKalam || '04:30 PM - 06:00 PM'}) కొత్త ఒప్పందాలు వాయిదా వేయండి`,
          'సాయంత్రం కులదైవానికి నేతి దీపం వెలిగించి ప్రార్థించండి',
        ],
        voiceNarrationScript: `${fallbackTime.greeting}. హరిః ఓం. నేడు మంచి పనులు చేయడానికి అనుకూలమైన రోజు. అభిజిత్ ముహూర్తాన్ని ఉపయోగించుకోండి, రాహుకాలంలో జాగ్రత్తగా ఉండండి.`,
        suggestedQuestions: [
          'నేడు నా తారాబలం ఎలా ఉంది?',
          'సమీపంలోని ఆలయాల్లో ఈ వారం ఏవైనా ఉత్సవాలు ఉన్నాయా?',
        ],
      });
    } else if (langCode === 'ta' || langCode === 'tamil') {
      res.json({
        verdict: 'மிக சுபம்',
        title: 'வைதிக பஞ்சாங்க வழிகாட்டல்',
        answer: 'இன்றைய நட்சத்திரமும் திதியும் நற்செயல்களுக்குச் சாதகமாக உள்ளன. அபிஜித் முகூர்த்தத்தில் முக்கியப் பணிகளைத் தொடங்கி, இராகு காலத்தைத் தவிர்க்கவும்.',
        citations: ragFallback.sources,
        actionPoints: [
          `அபிஜித் முகூர்த்தத்தில் (${req.body?.panchangData?.shubhaTimings?.abhijit || '11:45 AM - 12:35 PM'}) முக்கிய முடிவுகளை எடுங்கள்`,
          `இராகு காலத்தில் (${req.body?.panchangData?.ashubhaTimings?.rahuKalam || '04:30 PM - 06:00 PM'}) புதிய முயற்சிகளைத் தவிர்க்கவும்`,
          'மாலையில் குலதெய்வத்திற்கு நெய் விளக்கேற்றி வழிபடுங்கள்',
        ],
        voiceNarrationScript: `${fallbackTime.greeting}. ஹரி ஓம். இன்று சுப காரியங்களுக்கு மிகவும் நல்ல நாள். அபிஜித் முகூர்த்தத்தைப் பயன்படுத்திக் கொண்டு, இராகு காலத்தில் கவனமாக இருங்கள்.`,
        suggestedQuestions: [
          'இன்று என் தாரா பலன் எப்படி உள்ளது?',
          'அருகிலுள்ள கோயில்களில் இந்த வாரம் என்ன திருவிழாக்கள் உள்ளன?',
        ],
      });
    } else if (langCode === 'hi' || langCode === 'hindi') {
      res.json({
        verdict: 'अति शुभ',
        title: 'वैदिक पंचांग मार्गदर्शन',
        answer: 'आज का नक्षत्र एवं तिथि धर्मपूर्ण कार्यों हेतु शुभ है। अभिजित मुहूर्त का सदुपयोग करें एवं राहुकाल से बचें।',
        citations: ragFallback.sources,
        actionPoints: [
          `अभिजित मुहूर्त में (${req.body?.panchangData?.shubhaTimings?.abhijit || '11:45 AM - 12:35 PM'}) महत्वपूर्ण कार्य आरंभ करें`,
          `राहुकाल (${req.body?.panchangData?.ashubhaTimings?.rahuKalam || '04:30 PM - 06:00 PM'}) में यात्रा व अनुबंध टालें`,
          'संध्या समय कुलदेवता के सम्मुख शुद्ध घृत का दीपक प्रज्वलित करें',
        ],
        voiceNarrationScript: `${fallbackTime.greeting}। हरिः ॐ। आज का दिन शुभ कार्यों हेतु मंगलकारी है। अभिजित मुहूर्त में कार्य करें और राहुकाल से बचें। भगवान आपका कल्याण करें।`,
        suggestedQuestions: [
          'आज मेरा ताराबल कैसा है?',
          'निकटवर्ती किस मंदिर में उत्सव है?',
        ],
      });
    } else {
      res.json({
        verdict: 'Highly Favorable',
        title: 'Vedic Panchanga Guidance',
        answer: `According to today's Nakshatra (${req.body?.panchangData?.nakshatra?.name || 'Rohini'}) and Tithi, cosmic vibrations are aligned for virtuous beginnings. Utilize the Abhijit Shubha window and steer clear of Rahu Kalam.`,
        citations: ragFallback.sources,
        actionPoints: [
          `Commence important activities during Abhijit Muhurta (${req.body?.panchangData?.shubhaTimings?.abhijit || '11:45 AM - 12:35 PM'})`,
          `Avoid signing or travel during Rahu Kalam (${req.body?.panchangData?.ashubhaTimings?.rahuKalam || '04:30 PM - 06:00 PM'})`,
          `Light a ghee lamp and chant your Kuladevata prayer calmly`,
        ],
        voiceNarrationScript: `${fallbackTime.greeting}. Hari Om. Please handle your important activities during Abhijit Muhurta and hold off during Rahu Kalam. Blessings to you and your family.`,
        suggestedQuestions: [
          'What is my Tara Bala star strength today?',
          'Which neighboring temple has a festival this week?',
        ],
      });
    }
  }
});

// Speech-to-Text Transcription via Gemini (gemini-2.5-flash) for AI Guru voice input
app.post('/api/gemini/transcribe', async (req, res) => {
  try {
    const { audioBase64, mimeType, language = 'en', transcriptionPrompt } = req.body || {};
    if (!audioBase64 || typeof audioBase64 !== 'string') {
      return res.status(400).json({ error: 'audioBase64 is required' });
    }

    const langName = resolveLanguageName(language);
    const cleanMime = typeof mimeType === 'string' && mimeType.includes('/')
      ? mimeType.split(';')[0].trim()
      : 'audio/webm';

    const transcribeContents = {
      parts: [
        {
          inlineData: {
            data: audioBase64,
            mimeType: cleanMime,
          },
        },
        {
          text: buildVerbatimTranscriptionPrompt(langName, transcriptionPrompt),
        },
      ],
    };

    const response = await getAi().models.generateContent({
      model: 'gemini-2.5-flash',
      contents: transcribeContents,
    });

    // Preserve exact verbatim transcription in original script; only trim outer whitespace/wrapping quotes
    const rawText = (response.text || '').trim().replace(/^["'“”]+|["'“”]+$/g, '').trim();
    res.json({ text: rawText });
  } catch (err: unknown) {
    console.warn('Transcription warning:', err);
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Unable to transcribe audio',
    });
  }
});

// Developer Feature Flag for Google Maps Grounding (set ENABLE_GOOGLE_MAPS=true or VITE_ENABLE_GOOGLE_MAPS=true to re-enable)
const DEFAULT_ENABLE_GOOGLE_MAPS_SERVER = false;
const isGoogleMapsIntegrationEnabled = () => {
  const envVal = process.env.ENABLE_GOOGLE_MAPS ?? process.env.VITE_ENABLE_GOOGLE_MAPS;
  return envVal !== undefined ? envVal.toLowerCase() === 'true' : DEFAULT_ENABLE_GOOGLE_MAPS_SERVER;
};

// Google Maps Grounding for verified Kshetra & Temple pilgrim places
app.post('/api/gemini/grounded-temples', async (req, res) => {
  if (!isGoogleMapsIntegrationEnabled()) {
    return res.status(503).json({
      disabled: true,
      error: 'Google integrated map is currently disabled by developer configuration.',
      mapsLinks: [],
    });
  }

  try {
    const { lat = 12.9716, lng = 77.5946, location = 'Bengaluru', query, deity, language = 'en' } = req.body;
    const prompt = `Devotee is located at or searching near ${location} (approx latitude ${lat}, longitude ${lng}).
Question/Interest: ${query || `Famous Hindu temples and sacred pilgrim shrines near this location`}.
Focus deity or tradition: ${deity || 'All sacred traditions'}.

Provide authentic details of the most revered ancient and renowned Hindu temples in this area, including:
1. Temple Name & Sacred Deity
2. Location & Approximate Distance
3. Spiritual significance and historical lore
4. Important festivals and daily darshan/puja timings

Ground your response strictly using Google Maps to provide verified places and locations.`;

    const response = await generateWithModelFallback({
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: Number(lat),
              longitude: Number(lng),
            },
          },
        },
      },
    });

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const mapsLinks: { title: string; uri: string }[] = [];
    groundingChunks.forEach((chunk: any) => {
      if (chunk.maps?.uri) {
        mapsLinks.push({
          title: chunk.maps.title || 'View on Google Maps',
          uri: chunk.maps.uri,
        });
      }
    });

    res.json({
      text: response.text,
      mapsLinks,
      groundingMetadata: response.candidates?.[0]?.groundingMetadata,
    });
  } catch (_err: unknown) {
    const loc = req.body?.location || 'Bengaluru';
    res.json({
      text: `Prominent ancient Hindu temples and sacred pilgrimage kshetras near ${loc}. These holy shrines offer daily abhishekam, nitya puja, and festive celebrations. Devotees may visit for traditional darshan and prasadam.`,
      mapsLinks: [
        {
          title: `Temples near ${loc} on Google Maps`,
          uri: `https://www.google.com/maps/search/Hindu+Temples+near+${encodeURIComponent(loc)}`,
        },
        {
          title: 'Sri Venkateshwara Swamy Temple',
          uri: `https://www.google.com/maps/search/Sri+Venkateshwara+Temple+${encodeURIComponent(loc)}`,
        },
        {
          title: 'Sri Someshwara / Shiva Temple',
          uri: `https://www.google.com/maps/search/Shiva+Temple+${encodeURIComponent(loc)}`,
        },
      ],
      isFallback: true,
    });
  }
});

// Google Search Grounding for real-time astronomical events, eclipse timings & festive dates
app.post('/api/gemini/grounded-search-panchang', async (req, res) => {
  try {
    const { query, dateStr = 'Today', location = 'India', language = 'en', timeOfDay, localTimeStr, panchangData, udupiExtras, monthlyPanchangSummary, systemInstruction } = req.body;
    const langName = resolveLanguageName(language, query);
    const timeInfo = getTimeAwareGreeting(timeOfDay, langName, localTimeStr);
    const extras = udupiExtras || panchangData || {};
    const ragRetrieval = retrieveVedicRAGContext(query || '');
    const monthlyScheduleText = formatMonthlySummaryForPrompt(monthlyPanchangSummary);
    const udupiContext = extras.agniVasa || extras.dishaShoola || extras.chandrashtamaRashi
      ? `\nLocal Udupi Sri Krishna Panchanga context: Durmuhurta=${Array.isArray(extras.durMuhurtas) ? extras.durMuhurtas.join(', ') : ''}; Agni Vasa=${extras.agniVasa || ''}; Chandra Vasa=${extras.chandraVasa || ''}; Disha Shoola=${extras.dishaShoola || ''}; Rahukala Vasa=${extras.rahukalaVasa || ''}; Chandrashtama=${extras.chandrashtamaRashi || ''}; Sarvartha Siddhi=${extras.hasSarvarthaSiddhi ? 'Yes' : 'No'}; Dravida Solar Day=${extras.dravidaSolarDay ?? ''}.`
      : '';
    const prompt = `Devotee query: "${query}" for date ${dateStr} in location: ${location}.${udupiContext}
Target language: ${langName} (CRITICAL: Even if query uses English or transliterated words like Ganahoma, write 100% of your reply in ${langName} native script).
Listener local time period: ${timeInfo.period}. Appropriate greeting if greeting: "${timeInfo.greeting}".

30-Day Monthly Panchanga Schedule (${location}):
${monthlyScheduleText}

Vedic Shastra Reference:
${ragRetrieval.passages.join('\n\n')}

Combine Google Search grounding, Vedic Muhurta Shastra rules (Chaturthi/Ekadashi/Purnima, Nakshatra, Prithvi Agni Vasa for Homas like Ganahoma, Abhijit Muhurta, avoiding Rahu Kalam), and the 30-day Panchanga schedule above. If asked for auspicious dates this month, list the top 3-5 exact dd/mm/yyyy dates and windows. Never say there is no information for valid rituals/Homas.
Respond directly in smooth, conversational ${langName} prose with zero markdown symbols (**, ##, *, [ ]) so audio narration sounds warm and natural.`;

    const response = await generateWithModelFallback({
      contents: prompt,
      config: {
        systemInstruction: buildScholarSystemInstruction(langName, systemInstruction),
        tools: [{ googleSearch: {} }],
      },
    });

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const webLinks: { title: string; uri: string }[] = [];
    groundingChunks.forEach((chunk: any) => {
      if (chunk.web?.uri) {
        webLinks.push({
          title: chunk.web.title || chunk.web.uri,
          uri: chunk.web.uri,
        });
      }
    });

    const speechReadyText = stripMarkdownForSpeech(response.text || '');
    res.json({
      text: speechReadyText,
      voiceNarrationScript: speechReadyText,
      webLinks,
      groundingMetadata: response.candidates?.[0]?.groundingMetadata,
    });
  } catch (_err: unknown) {
    const loc = req.body?.location || 'India';
    const langCode = (req.body?.language || 'en').toLowerCase();
    const fallbackTime = getTimeAwareGreeting(req.body?.timeOfDay, langCode, req.body?.localTimeStr);
    const monthScan = scanMonthlySummaryFallback(req.body?.monthlyPanchangSummary, req.body?.query || '');
    const fallbackText = monthScan
      ? `${fallbackTime.greeting}. Based on this month's Panchanga for ${loc}, top auspicious dates for ${monthScan.ritualLabel} are: ${monthScan.summaryLine}. Choose a morning window or Abhijit Muhurta while avoiding Rahu Kalam.`
      : `${fallbackTime.greeting}. Based on verified Nirayana Vedic astronomical principles for ${loc}, daily Tithi, Nakshatra, and Muhurta timings follow precise planetary calculations. For auspicious ceremonies, favor the daily Abhijit Muhurta window (11:45 AM - 12:35 PM) and strictly avoid Rahu Kalam.`;
    res.json({
      text: fallbackText,
      voiceNarrationScript: monthScan ? `${fallbackTime.greeting}. Top auspicious dates for ${monthScan.ritualLabel} near ${loc} are ${monthScan.datesShort}.` : fallbackText,
      webLinks: [
        {
          title: 'Drik Panchang - Hindu Calendar & Festival Timings',
          uri: 'https://www.drikpanchang.com',
        },
        {
          title: 'Vedic Rishi - Panchanga & Planetary Calculations',
          uri: 'https://www.vedicrishi.com',
        },
        {
          title: 'Indian National Panchangam Reference',
          uri: 'https://ignca.gov.in',
        },
      ],
      isFallback: true,
    });
  }
});

// =========================================================================
// Google Cloud Console OAuth 2.0 Sign-In (Authorization Code & GIS Token)
// =========================================================================

const OAUTH_STATE_COOKIE = 'jyotirveda_oauth_state';
const OAUTH_SESSION_COOKIE = 'jyotirveda_oauth_session';

function parseRequestCookies(req: express.Request): Record<string, string> {
  const raw = req.headers.cookie;
  const out: Record<string, string> = {};
  if (!raw) return out;
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}

function getOAuthSigningSecret(): string {
  const explicit = (process.env.SESSION_SECRET || '').trim();
  if (explicit) return explicit;
  const oauthSec = (process.env.GOOGLE_CLIENT_SECRET || '').trim();
  if (oauthSec) return crypto.createHash('sha256').update(`session:${oauthSec}`).digest('hex');
  const geminiKey = getGeminiApiKey();
  if (geminiKey) return crypto.createHash('sha256').update(`session:${geminiKey}`).digest('hex');
  return 'jyotirveda_local_ephemeral_session_key';
}

function signTokenPayload(payloadObj: Record<string, unknown>): string {
  const jsonB64 = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getOAuthSigningSecret())
    .update(jsonB64)
    .digest('base64url');
  return `${jsonB64}.${sig}`;
}

function verifyTokenPayload<T extends Record<string, unknown>>(token: string | undefined): T | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [jsonB64, sig] = parts;
  if (!jsonB64 || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', getOAuthSigningSecret())
    .update(jsonB64)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(jsonB64, 'base64url').toString('utf8')) as T & {
      exp?: number;
    };
    if (typeof parsed.exp === 'number' && Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function getGoogleOAuthSettings(req: express.Request) {
  const clientId = (process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '')
    .trim()
    .replace(/^["']|["']$/g, '');
  const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || '')
    .trim()
    .replace(/^["']|["']$/g, '');
  const rawAppUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  const hasValidAppUrl =
    Boolean(rawAppUrl) && rawAppUrl !== 'MY_APP_URL' && /^https?:\/\//i.test(rawAppUrl);
  const protoHeader = req.get('x-forwarded-proto');
  const proto = protoHeader ? protoHeader.split(',')[0].trim() : req.protocol || 'http';
  const host = req.get('x-forwarded-host') || req.get('host') || 'localhost:3000';
  const origin = hasValidAppUrl ? rawAppUrl : `${proto}://${host}`;
  const explicitRedirect = (process.env.GOOGLE_REDIRECT_URI || '').trim();
  const redirectUri = explicitRedirect || `${origin}/api/auth/google/callback`;
  const isSecure = proto === 'https' || origin.startsWith('https://');
  return {
    clientId,
    clientSecret,
    origin,
    redirectUri,
    isSecure,
    configured: Boolean(clientId && clientSecret),
    clientIdConfigured: Boolean(clientId),
  };
}

function buildCookieHeader(
  name: string,
  value: string,
  maxAgeSec: number,
  isSecure: boolean
): string {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSec}`,
  ];
  if (isSecure) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

function escapeJsJson(obj: unknown): string {
  return JSON.stringify(obj).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
}

app.get('/api/auth/google/config', (req, res) => {
  const cfg = getGoogleOAuthSettings(req);
  res.json({
    configured: cfg.configured,
    clientIdConfigured: cfg.clientIdConfigured,
    clientId: cfg.clientId,
    redirectUri: cfg.redirectUri,
  });
});

app.get('/api/auth/google/login', (req, res) => {
  const cfg = getGoogleOAuthSettings(req);
  const mode = req.query.mode === 'popup' ? 'popup' : 'redirect';

  if (!cfg.configured) {
    if (mode === 'popup') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.status(503).send(`<!doctype html><html><body><script>
        if (window.opener) {
          window.opener.postMessage({
            type: 'JYOTIRVEDA_GOOGLE_OAUTH_ERROR',
            code: 'NOT_CONFIGURED',
            redirectUri: ${escapeJsJson(cfg.redirectUri)}
          }, window.location.origin);
        }
        window.close();
      </script><p>Google OAuth is not configured on this server yet.</p></body></html>`);
      return;
    }
    res.redirect('/?auth_error=oauth_not_configured');
    return;
  }

  const nonce = crypto.randomBytes(24).toString('hex');
  const stateToken = signTokenPayload({
    nonce,
    mode,
    exp: Date.now() + 10 * 60 * 1000,
  });

  res.append('Set-Cookie', buildCookieHeader(OAUTH_STATE_COOKIE, stateToken, 600, cfg.isSecure));

  const params = new URLSearchParams({
    client_id: cfg.clientId,
    redirect_uri: cfg.redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    prompt: 'select_account',
    access_type: 'online',
    state: stateToken,
  });

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

app.get('/api/auth/google/callback', async (req, res) => {
  const cfg = getGoogleOAuthSettings(req);
  const cookies = parseRequestCookies(req);
  const cookieState = cookies[OAUTH_STATE_COOKIE];
  const queryState = typeof req.query.state === 'string' ? req.query.state : '';
  const code = typeof req.query.code === 'string' ? req.query.code : '';
  const oauthError = typeof req.query.error === 'string' ? req.query.error : '';

  const parsedState = verifyTokenPayload<{ nonce: string; mode?: string }>(queryState);
  const mode = parsedState?.mode === 'popup' ? 'popup' : 'redirect';

  res.append('Set-Cookie', buildCookieHeader(OAUTH_STATE_COOKIE, '', 0, cfg.isSecure));

  const sendPopupOrRedirectError = (errCode: string, message: string) => {
    if (mode === 'popup') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.status(400).send(`<!doctype html><html><body style="font-family:sans-serif;padding:24px;">
        <p>${message.replace(/</g, '&lt;')}</p>
        <script>
          if (window.opener) {
            window.opener.postMessage({
              type: 'JYOTIRVEDA_GOOGLE_OAUTH_ERROR',
              code: ${escapeJsJson(errCode)},
              message: ${escapeJsJson(message)}
            }, window.location.origin);
          }
          setTimeout(() => window.close(), 300);
        </script>
      </body></html>`);
      return;
    }
    res.redirect(`/?auth_error=${encodeURIComponent(errCode)}`);
  };

  if (oauthError) {
    sendPopupOrRedirectError(oauthError, `Google sign-in cancelled or denied (${oauthError}).`);
    return;
  }

  if (!cfg.configured) {
    sendPopupOrRedirectError('oauth_not_configured', 'Google OAuth credentials are not configured on server.');
    return;
  }

  if (!code || !parsedState || !cookieState || queryState !== cookieState) {
    sendPopupOrRedirectError('invalid_state', 'Invalid or expired OAuth state. Please try signing in again.');
    return;
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        code,
        redirect_uri: cfg.redirectUri,
        grant_type: 'authorization_code',
      }).toString(),
    });

    if (!tokenRes.ok) {
      const errText = await tokenRes.text();
      console.error('[Google OAuth] Token exchange failed:', tokenRes.status, errText);
      sendPopupOrRedirectError('token_exchange_failed', 'Google OAuth token exchange failed.');
      return;
    }

    const tokenJson = (await tokenRes.json()) as {
      access_token?: string;
      id_token?: string;
    };

    if (!tokenJson.access_token) {
      sendPopupOrRedirectError('missing_access_token', 'No access token returned by Google.');
      return;
    }

    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    });

    if (!userInfoRes.ok) {
      const uErr = await userInfoRes.text();
      console.error('[Google OAuth] UserInfo fetch failed:', userInfoRes.status, uErr);
      sendPopupOrRedirectError('userinfo_failed', 'Failed to fetch verified Google profile.');
      return;
    }

    const userInfo = (await userInfoRes.json()) as {
      sub?: string;
      email?: string;
      name?: string;
      picture?: string;
      email_verified?: boolean;
    };

    if (!userInfo.email) {
      sendPopupOrRedirectError('missing_email', 'Google account did not return an email address.');
      return;
    }

    const sessionUser = {
      uid: `google_${userInfo.sub || crypto.createHash('sha256').update(userInfo.email).digest('hex').slice(0, 16)}`,
      email: userInfo.email,
      name: userInfo.name || userInfo.email.split('@')[0] || 'Devotee',
      avatarUrl: userInfo.picture || undefined,
    };

    const sessionToken = signTokenPayload({
      ...sessionUser,
      iat: Date.now(),
      exp: Date.now() + 30 * 24 * 60 * 60 * 1000,
    });

    res.append(
      'Set-Cookie',
      buildCookieHeader(OAUTH_SESSION_COOKIE, sessionToken, 30 * 24 * 60 * 60, cfg.isSecure)
    );

    if (mode === 'popup') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(`<!doctype html><html><body style="font-family:system-ui,sans-serif;padding:24px;text-align:center;">
        <p>Signed in with Google. Returning to JyotirVeda AI...</p>
        <script>
          (function() {
            var payload = {
              type: 'JYOTIRVEDA_GOOGLE_OAUTH_SUCCESS',
              user: ${escapeJsJson(sessionUser)}
            };
            if (window.opener && !window.opener.closed) {
              window.opener.postMessage(payload, window.location.origin);
              window.close();
            } else {
              window.location.replace('/?google_oauth=success');
            }
          })();
        </script>
      </body></html>`);
      return;
    }

    res.redirect('/?google_oauth=success');
  } catch (err) {
    console.error('[Google OAuth] Callback error:', err);
    sendPopupOrRedirectError('oauth_callback_error', 'Unexpected error during Google OAuth sign-in.');
  }
});

// JSON code exchange fallback if an OAuth redirect returns ?code=...&state=... directly to root
app.post('/api/auth/google/exchange-code', async (req, res) => {
  const cfg = getGoogleOAuthSettings(req);
  const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
  const queryState = typeof req.body?.state === 'string' ? req.body.state.trim() : '';
  const cookies = parseRequestCookies(req);
  const cookieState = cookies[OAUTH_STATE_COOKIE];

  if (!cfg.configured) {
    res.status(503).json({ error: 'Google OAuth credentials are not configured on server.' });
    return;
  }

  const parsedState = verifyTokenPayload<{ nonce: string; mode?: string }>(queryState);
  if (!code || !parsedState || (cookieState && queryState !== cookieState)) {
    res.status(400).json({ error: 'Invalid or expired OAuth state.' });
    return;
  }

  res.append('Set-Cookie', buildCookieHeader(OAUTH_STATE_COOKIE, '', 0, cfg.isSecure));

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        code,
        redirect_uri: cfg.redirectUri,
        grant_type: 'authorization_code',
      }).toString(),
    });
    if (!tokenRes.ok) {
      res.status(401).json({ error: 'Google OAuth token exchange failed.' });
      return;
    }
    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) {
      res.status(401).json({ error: 'No access token returned by Google.' });
      return;
    }

    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    });
    if (!userInfoRes.ok) {
      res.status(401).json({ error: 'Failed to fetch verified Google profile.' });
      return;
    }

    const userInfo = (await userInfoRes.json()) as {
      sub?: string;
      email?: string;
      name?: string;
      picture?: string;
    };
    if (!userInfo.email) {
      res.status(401).json({ error: 'Google account did not return an email address.' });
      return;
    }

    const sessionUser = {
      uid: `google_${userInfo.sub || crypto.createHash('sha256').update(userInfo.email).digest('hex').slice(0, 16)}`,
      email: userInfo.email,
      name: userInfo.name || userInfo.email.split('@')[0] || 'Devotee',
      avatarUrl: userInfo.picture || undefined,
    };

    const sessionToken = signTokenPayload({
      ...sessionUser,
      iat: Date.now(),
      exp: Date.now() + 30 * 24 * 60 * 60 * 1000,
    });
    res.append(
      'Set-Cookie',
      buildCookieHeader(OAUTH_SESSION_COOKIE, sessionToken, 30 * 24 * 60 * 60, cfg.isSecure)
    );
    res.json({ authenticated: true, user: sessionUser });
  } catch (err) {
    console.error('[Google OAuth] exchange-code error:', err);
    res.status(500).json({ error: 'Failed to exchange OAuth authorization code.' });
  }
});

app.post('/api/auth/google/verify-id-token', async (req, res) => {
  const cfg = getGoogleOAuthSettings(req);
  const idToken = typeof req.body?.credential === 'string' ? req.body.credential.trim() : '';

  if (!cfg.clientIdConfigured) {
    res.status(503).json({ error: 'GOOGLE_CLIENT_ID is not configured on the server.' });
    return;
  }
  if (!idToken) {
    res.status(400).json({ error: 'Missing Google ID token credential.' });
    return;
  }

  try {
    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
    );
    if (!verifyRes.ok) {
      res.status(401).json({ error: 'Invalid Google ID token.' });
      return;
    }
    const claims = (await verifyRes.json()) as {
      aud?: string;
      sub?: string;
      email?: string;
      email_verified?: string | boolean;
      name?: string;
      picture?: string;
    };

    if (claims.aud !== cfg.clientId) {
      res.status(401).json({ error: 'Token audience does not match GOOGLE_CLIENT_ID.' });
      return;
    }
    if (!claims.email || (claims.email_verified !== 'true' && claims.email_verified !== true)) {
      res.status(401).json({ error: 'Google account email is not verified.' });
      return;
    }

    const sessionUser = {
      uid: `google_${claims.sub || crypto.createHash('sha256').update(claims.email).digest('hex').slice(0, 16)}`,
      email: claims.email,
      name: claims.name || claims.email.split('@')[0] || 'Devotee',
      avatarUrl: claims.picture || undefined,
    };

    const sessionToken = signTokenPayload({
      ...sessionUser,
      iat: Date.now(),
      exp: Date.now() + 30 * 24 * 60 * 60 * 1000,
    });

    res.append(
      'Set-Cookie',
      buildCookieHeader(OAUTH_SESSION_COOKIE, sessionToken, 30 * 24 * 60 * 60, cfg.isSecure)
    );
    res.json({ authenticated: true, user: sessionUser });
  } catch (err) {
    console.error('[Google OAuth] verify-id-token error:', err);
    res.status(500).json({ error: 'Failed to verify Google ID token.' });
  }
});

app.get('/api/auth/google/session', (req, res) => {
  const cookies = parseRequestCookies(req);
  const rawToken = cookies[OAUTH_SESSION_COOKIE];
  const session = verifyTokenPayload<{
    uid?: string;
    email?: string;
    name?: string;
    avatarUrl?: string;
  }>(rawToken);

  if (!session || !session.email) {
    res.json({ authenticated: false, user: null });
    return;
  }

  res.json({
    authenticated: true,
    user: {
      uid: session.uid || '',
      email: session.email,
      name: session.name || 'Devotee',
      avatarUrl: session.avatarUrl,
    },
  });
});

app.post('/api/auth/google/logout', (req, res) => {
  const cfg = getGoogleOAuthSettings(req);
  res.append('Set-Cookie', buildCookieHeader(OAUTH_SESSION_COOKIE, '', 0, cfg.isSecure));
  res.json({ ok: true });
});

// Vite Middleware or Static Production Serving
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  // Parse command line arguments for port and host
  let port = 3000;
  let hasCliPort = false;
  for (let i = 0; i < process.argv.length; i++) {
    const arg = process.argv[i];
    if (arg === '--port' || arg === '-p') {
      if (process.argv[i + 1]) {
        port = parseInt(process.argv[i + 1], 10);
        hasCliPort = true;
      }
    } else if (arg.startsWith('--port=')) {
      port = parseInt(arg.split('=')[1], 10);
      hasCliPort = true;
    }
  }

  // In production, honor process.env.PORT unless an explicit CLI --port flag was provided
  if (!hasCliPort && isProd && process.env.PORT) {
    port = parseInt(process.env.PORT, 10);
  }
  if (isNaN(port) || port <= 0) {
    port = 3000;
  }

  let host = '0.0.0.0';
  for (let i = 0; i < process.argv.length; i++) {
    const arg = process.argv[i];
    if (arg === '--host' || arg === '-h') {
      if (process.argv[i + 1]) {
        host = process.argv[i + 1];
      }
    } else if (arg.startsWith('--host=')) {
      host = arg.split('=')[1];
    }
  }

  // Ensure unmatched /api/* routes always return JSON rather than SPA HTML
  app.all('/api/*', (req, res) => {
    res.status(404).json({
      error: `API endpoint not found: ${req.method} ${req.originalUrl}`,
    });
  });

  // Ensure Express body-parser and middleware errors on /api/* return JSON, never HTML
  app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (req.path.startsWith('/api/')) {
      const status =
        typeof (err as { status?: number })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      const message = err instanceof Error ? err.message : 'Internal server error';
      if (!res.headersSent) {
        return res.status(status).json({ error: message });
      }
    }
    return next(err);
  });

  let viteInstance: { close: () => Promise<void> } | null = null;

  if (!isProd) {
    // Initialize Vite asynchronously so Express binds port 3000 immediately on cold boot
    const vitePromise = import('vite').then(({ createServer: createViteServer }) =>
      createViteServer({
        server: {
          middlewareMode: true,
          hmr: false,
          ws: false,
          watch: process.env.DISABLE_HMR === 'true' ? null : undefined,
        },
        appType: 'spa',
      })
    );

    vitePromise
      .then((vite) => {
        viteInstance = vite;
      })
      .catch((err) => {
        console.error('Failed to initialize Vite dev middleware:', err);
      });

    app.use((req, res, next) => {
      vitePromise
        .then((vite) => vite.middlewares(req, res, next))
        .catch(next);
    });
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const server = app.listen(port, host, () => {
    console.log(`Server listening on http://${host}:${port}`);
  });

  server.on('error', (err: NodeJS.ErrnoException) => {
    console.error(`Server error on http://${host}:${port}:`, err);
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use.`);
    }
    process.exit(1);
  });

  const shutdown = () => {
    server.close(() => {
      if (viteInstance) {
        viteInstance.close().finally(() => process.exit(0));
      } else {
        process.exit(0);
      }
    });
  };

  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Fatal error starting server:', err);
  process.exit(1);
});
