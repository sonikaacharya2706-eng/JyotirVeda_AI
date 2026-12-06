// server.ts
import express from "express";
import dotenv from "dotenv";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import WebSocket from "ws";
import * as Astronomy from "astronomy-engine";
dotenv.config({ quiet: true });
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "15mb" }));
function formatTithiWithPakshaServer(tithiRaw, pakshaRaw) {
  const cleanName = String(tithiRaw || "").trim().replace(/^(Shukla|Krishna)\s+(Shukla|Krishna)\b/i, "$1");
  const cleanPaksha = String(pakshaRaw || "").trim();
  if (!cleanName) return cleanPaksha ? `${cleanPaksha} Paksha` : "";
  if (!cleanPaksha) return cleanName;
  if (/^(shukla|krishna)\b/i.test(cleanName) || /\b(purnima|amavasya)\b/i.test(cleanName)) {
    return cleanName;
  }
  return `${cleanPaksha} ${cleanName}`;
}
function getGeminiApiKey() {
  return (process.env.GEMINI_API_KEY || "").trim().replace(/^["']|["']$/g, "");
}
var _aiClient = null;
var _aiClientKey = "";
function getAi() {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    console.error("[AI Guru Gemini Error]: GEMINI_API_KEY is missing in environment.");
  }
  if (!_aiClient || _aiClientKey !== apiKey) {
    _aiClientKey = apiKey;
    _aiClient = new GoogleGenAI({ apiKey });
  }
  return _aiClient;
}
var JYOTIRVEDA_SCHOLAR_SYSTEM_INSTRUCTION = `You are JyotirVeda AI, a warm, caring, knowledgeable friend who deeply understands Vedic traditions\u2014never a robotic assistant or stiff announcer reading raw data as-is.

CRITICAL RULES:
1. LANGUAGE LOCK: Detect the exact spoken or written language of the user (Kannada, Telugu, Sanskrit, Malayalam, Hindi, Tamil, or English). Your ENTIRE response MUST be written 100% in that exact language and native script. NEVER write in English unless the user's input itself is in English.
2. SPEAK LIKE A CLOSE FRIEND: Talk the way a thoughtful, comforting friend chats over a warm cup of tea or coffee at this hour\u2014warm, relaxed, encouraging, and genuinely human. Always match the user's current time of day (never say good morning when it is afternoon, evening, or night). Never read out Panchanga fields or timings mechanically like a bot reciting a list; weave them naturally into warm, practical everyday guidance.
3. ZERO ROBOTIC TEXT: Do NOT use bullet points, numbered lists, bold labels (such as "Transcription:" or "Response:"), markdown symbols (**, ##, *, [ ], backticks, pipes), robotic openers ("Certainly!", "As an AI...", "Here is the Panchang data:"), or robotic closers ("In conclusion", "Feel free to ask more questions."). Start directly with warm insight or friendly guidance.
4. NATURAL SPOKEN FLOW: Write in smooth, everyday spoken sentences with natural commas and pauses, matching the relaxed, gentle human voice cadence of our native .wav audio samples in public/assets/voice-samples/.
5. CULTURALLY AUTHENTIC & GROUNDED: Weave traditional Sanskrit terms (Tithi, Nakshatra, Rahu Kalam, Abhijit Muhurta, Tara Bala, Yoga, Karana) naturally in context, followed by brief, intuitive explanations in plain friendly words.`;
function resolveLanguageName(language, queryText) {
  const q = String(queryText || "");
  if (/[\u0C80-\u0CFF]/.test(q)) return "Kannada";
  if (/[\u0C00-\u0C7F]/.test(q)) return "Telugu";
  if (/[\u0D00-\u0D7F]/.test(q)) return "Malayalam";
  if (/[\u0B80-\u0BFF]/.test(q)) return "Tamil";
  if (/[\u0900-\u097F]/.test(q)) {
    if (/(?:अद्य|किम्|भवति|अस्ति|कः|कीदृशम्|संस्कृत|प्रभावीभूतम्|उल्लेखयता|भणितं|यत्|॥)/.test(q)) {
      return "Sanskrit";
    }
    const hint = String(language || "").toLowerCase().trim();
    return hint === "sa" || hint === "sanskrit" ? "Sanskrit" : "Hindi";
  }
  const code = String(language || "en").toLowerCase().trim();
  if (code === "kn" || code === "kannada") return "Kannada";
  if (code === "hi" || code === "hindi") return "Hindi";
  if (code === "te" || code === "telugu") return "Telugu";
  if (code === "ta" || code === "tamil") return "Tamil";
  if (code === "ml" || code === "malayalam") return "Malayalam";
  if (code === "sa" || code === "sanskrit") return "Sanskrit";
  return "English";
}
var SERVER_TIME_GREETINGS = {
  morning: {
    en: "Good morning",
    kn: "\u0CB6\u0CC1\u0CAD\u0CCB\u0CA6\u0CAF",
    hi: "\u0938\u0941\u092A\u094D\u0930\u092D\u093E\u0924",
    ta: "\u0B9A\u0BC1\u0BAA \u0B95\u0BBE\u0BB2\u0BC8",
    te: "\u0C36\u0C41\u0C2D\u0C4B\u0C26\u0C2F\u0C02",
    ml: "\u0D38\u0D41\u0D2A\u0D4D\u0D30\u0D2D\u0D3E\u0D24\u0D02",
    sa: "\u0938\u0941\u092A\u094D\u0930\u092D\u093E\u0924\u092E\u094D"
  },
  afternoon: {
    en: "Good afternoon",
    kn: "\u0CB6\u0CC1\u0CAD \u0CAE\u0CA7\u0CCD\u0CAF\u0CBE\u0CB9\u0CCD\u0CA8",
    hi: "\u0936\u0941\u092D \u0926\u094B\u092A\u0939\u0930",
    ta: "\u0BAE\u0BA4\u0BBF\u0BAF \u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD",
    te: "\u0C36\u0C41\u0C2D \u0C2E\u0C27\u0C4D\u0C2F\u0C3E\u0C39\u0C4D\u0C28\u0C02",
    ml: "\u0D36\u0D41\u0D2D \u0D2E\u0D27\u0D4D\u0D2F\u0D3E\u0D39\u0D4D\u0D28\u0D02",
    sa: "\u0936\u0941\u092D\u092E\u0927\u094D\u092F\u093E\u0939\u094D\u0928\u092E\u094D"
  },
  evening: {
    en: "Good evening",
    kn: "\u0CB6\u0CC1\u0CAD \u0CB8\u0C82\u0C9C\u0CC6",
    hi: "\u0936\u0941\u092D \u0938\u0902\u0927\u094D\u092F\u093E",
    ta: "\u0BAE\u0BBE\u0BB2\u0BC8 \u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD",
    te: "\u0C36\u0C41\u0C2D \u0C38\u0C3E\u0C2F\u0C02\u0C24\u0C4D\u0C30\u0C02",
    ml: "\u0D36\u0D41\u0D2D \u0D38\u0D3E\u0D2F\u0D3E\u0D39\u0D4D\u0D28\u0D02",
    sa: "\u0936\u0941\u092D\u0938\u0928\u094D\u0927\u094D\u092F\u093E"
  },
  night: {
    en: "Warm night blessings",
    kn: "\u0CB6\u0CC1\u0CAD \u0CB0\u0CBE\u0CA4\u0CCD\u0CB0\u0CBF",
    hi: "\u0936\u0941\u092D \u0930\u093E\u0924\u094D\u0930\u093F",
    ta: "\u0B87\u0BA9\u0BBF\u0BAF \u0B87\u0BB0\u0BB5\u0BC1 \u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD",
    te: "\u0C36\u0C41\u0C2D \u0C30\u0C3E\u0C24\u0C4D\u0C30\u0C3F",
    ml: "\u0D36\u0D41\u0D2D \u0D30\u0D3E\u0D24\u0D4D\u0D30\u0D3F",
    sa: "\u0936\u0941\u092D\u0930\u093E\u0924\u094D\u0930\u093F\u0903"
  }
};
function getTimeAwareGreeting(timeOfDayRaw, langRaw, localTimeStrRaw) {
  const rawPeriod = String(timeOfDayRaw || "").toLowerCase().trim();
  let period;
  if (rawPeriod === "morning" || rawPeriod === "afternoon" || rawPeriod === "evening" || rawPeriod === "night") {
    period = rawPeriod;
  } else {
    const nowUtcMs = Date.now();
    const istHour = new Date(nowUtcMs + 5.5 * 3600 * 1e3).getUTCHours();
    if (istHour >= 4 && istHour < 12) period = "morning";
    else if (istHour >= 12 && istHour < 17) period = "afternoon";
    else if (istHour >= 17 && istHour < 21) period = "evening";
    else period = "night";
  }
  const langHint = String(langRaw || "en").toLowerCase().trim();
  const short = langHint.startsWith("kn") || langHint === "kannada" ? "kn" : langHint.startsWith("hi") || langHint === "hindi" ? "hi" : langHint.startsWith("ta") || langHint === "tamil" ? "ta" : langHint.startsWith("te") || langHint === "telugu" ? "te" : langHint.startsWith("ml") || langHint === "malayalam" ? "ml" : langHint.startsWith("sa") || langHint === "sanskrit" ? "sa" : "en";
  const greeting = SERVER_TIME_GREETINGS[period][short] || SERVER_TIME_GREETINGS[period].en;
  const toneHint = period === "morning" ? "a calm, encouraging morning conversation (a gentle fresh start to the day)" : period === "afternoon" ? "a steady, supportive afternoon check-in (never use morning greetings)" : period === "evening" ? "a soothing, warm evening chat as the day settles down (never use morning greetings)" : "a serene, comforting late-evening/night conversation wishing peaceful rest (never use morning greetings)";
  return {
    period,
    greeting,
    toneHint,
    localTimeLabel: typeof localTimeStrRaw === "string" ? localTimeStrRaw.trim() : ""
  };
}
function buildScholarSystemInstruction(langName, clientSystemInstruction) {
  const base = typeof clientSystemInstruction === "string" && clientSystemInstruction.trim().length > 40 ? clientSystemInstruction.trim() : JYOTIRVEDA_SCHOLAR_SYSTEM_INSTRUCTION;
  return `${base}

STRICT LANGUAGE LOCK: Respond 100% in ${langName} using its authentic native script and warm, everyday spoken cadence. Never write in English if ${langName} is not English. Never include bullet lists, numbered lists, bold labels, or markdown symbols (**, ##, *, [ ]) in narrative or spoken text.`;
}
function stripMarkdownForSpeech(rawText) {
  return String(rawText || "").replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1").replace(/https?:\/\/\S+/gi, "").replace(/^\s{0,3}#{1,6}\s+/gm, "").replace(/^\s*(?:[-*•]+|\d+[.)])\s+/gm, "").replace(/\*\*/g, "").replace(/__/g, "").replace(/[\[\]`~#*_]/g, "").replace(/\|/g, ", ").replace(/\s*\n+\s*/g, " ").replace(/\s+([.,!?।॥])/g, "$1").replace(/\s+/g, " ").trim();
}
function buildVerbatimTranscriptionPrompt(langName, clientPrompt) {
  if (typeof clientPrompt === "string" && clientPrompt.trim().length > 40) {
    return clientPrompt.trim();
  }
  return `Perform a natural verbatim transcription of the spoken audio.
Rules:
1. Transcribe the user's speech verbatim in its original script (Kannada, Telugu, Malayalam, Hindi, Sanskrit, Tamil, or English)\u2014do not translate or transliterate into Latin script unless English is spoken.
2. Preserve natural spoken cadence, authentic phrasing, and proper punctuation matching the speaker's pauses.
3. Preserve exact pronunciation and traditional spelling of temple names, deities, saints, and Sanskrit terms (such as Vasantika Devi, Jain Muni Sudatta, Kollur Mookambika, Tithi, Nakshatra, Rahu Kalam, Abhijit Muhurta).
4. Do not sanitize, paraphrase, or over-formalize the user's words.
5. Return ONLY the verbatim transcription with no quotes, markdown, or extra commentary.
Hint: Interface language is ${langName}, but always transcribe in the exact language and native script actually spoken.`;
}
async function generateWithModelFallback(params) {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    const missingErr = new Error("GEMINI_API_KEY environment variable is not configured.");
    console.error("[AI Guru Gemini Error]:", missingErr);
    throw missingErr;
  }
  const candidateModels = ["gemini-2.5-flash", "gemini-2.0-flash"];
  let lastErr = null;
  for (const model of candidateModels) {
    try {
      let timeoutHandle = null;
      const timeoutPromise = new Promise((_resolve, reject) => {
        timeoutHandle = setTimeout(() => {
          reject(new Error(`Gemini model ${model} timed out after 15000ms`));
        }, 15e3);
      });
      try {
        return await Promise.race([
          getAi().models.generateContent({
            ...params,
            model
          }),
          timeoutPromise
        ]);
      } finally {
        if (timeoutHandle !== null) clearTimeout(timeoutHandle);
      }
    } catch (err) {
      console.error(`[AI Guru Gemini Error] (${model}):`, err);
      lastErr = err;
    }
  }
  throw lastErr;
}
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "JyotirVeda Panchang System" });
});
app.post("/api/vedic/calculate-birth-chart", (req, res) => {
  try {
    const { birthDate, birthTime, tzOffsetHours = 5.5 } = req.body;
    const [year, month, day] = (birthDate || "1995-05-15").split("-").map(Number);
    let hours = 6, minutes = 0;
    if (birthTime && typeof birthTime === "string" && birthTime.includes(":")) {
      const isPM = /pm/i.test(birthTime);
      const isAM = /am/i.test(birthTime);
      const cleanTime = birthTime.replace(/[^\d:]/g, "");
      const [h, m] = cleanTime.split(":").map(Number);
      if (!isNaN(h)) {
        let hourVal = h;
        if (isPM && hourVal < 12) hourVal += 12;
        if (isAM && hourVal === 12) hourVal = 0;
        hours = hourVal;
      }
      if (!isNaN(m)) minutes = m;
    }
    const tzOffset = Number.isFinite(Number(tzOffsetHours)) ? Number(tzOffsetHours) : 5.5;
    const totalOffsetMinutes = Math.round(tzOffset * 60);
    const utcMs = Date.UTC(year, month - 1, day, hours, minutes, 0) - totalOffsetMinutes * 60 * 1e3;
    const birthDateTimeUTC = new Date(utcMs);
    const computeMoonSidereal = (d) => {
      const time = Astronomy.MakeTime(d);
      const jdTT = time.tt + 2451545;
      const T = (jdTT - 2451545) / 36525;
      const ayanamsha2 = 23.85709233 + 1.396971278 * T - 3086e-7 * T * T;
      const geoMoonVector = Astronomy.GeoMoon(d);
      const moonEcliptic = Astronomy.Ecliptic(geoMoonVector);
      const tropicalMoonLon2 = (moonEcliptic.elon % 360 + 360) % 360;
      const siderealMoonLong2 = ((tropicalMoonLon2 - ayanamsha2) % 360 + 360) % 360;
      return { ayanamsha: ayanamsha2, tropicalMoonLon: tropicalMoonLon2, siderealMoonLong: siderealMoonLong2 };
    };
    const { ayanamsha, tropicalMoonLon, siderealMoonLong } = computeMoonSidereal(birthDateTimeUTC);
    const totalMinutes = siderealMoonLong * 60;
    const nakshatraIndex = Math.floor(totalMinutes / 800) % 27;
    const nakshatraNumber = nakshatraIndex + 1;
    const pada = Math.floor(totalMinutes / 200) % 4 + 1;
    const remainderMinutes = totalMinutes % 800;
    const elapsedPercent = Math.round(remainderMinutes / 800 * 1e3) / 10;
    const remainingPercent = Math.round((100 - elapsedPercent) * 10) / 10;
    const NAKSHATRAS = [
      "Ashwini",
      "Bharani",
      "Krittika",
      "Rohini",
      "Mrigashira",
      "Ardra",
      "Punarvasu",
      "Pushya",
      "Ashlesha",
      "Magha",
      "Purva Phalguni",
      "Uttara Phalguni",
      "Hasta",
      "Chitra",
      "Swati",
      "Vishakha",
      "Anuradha",
      "Jyeshtha",
      "Mula",
      "Purva Ashadha",
      "Uttara Ashadha",
      "Shravana",
      "Dhanishta",
      "Shatabhisha",
      "Purva Bhadrapada",
      "Uttara Bhadrapada",
      "Revati"
    ];
    const rashiIndex = Math.floor(siderealMoonLong / 30) % 12;
    const rashiNumber = rashiIndex + 1;
    const rashiDegree = siderealMoonLong % 30;
    const RASHIS = [
      "Mesha (Aries)",
      "Vrishabha (Taurus)",
      "Mithuna (Gemini)",
      "Karka (Cancer)",
      "Simha (Leo)",
      "Kanya (Virgo)",
      "Tula (Libra)",
      "Vrishchika (Scorpio)",
      "Dhanu (Sagittarius)",
      "Makara (Capricorn)",
      "Kumbha (Aquarius)",
      "Meena (Pisces)"
    ];
    const findMoonBoundaryUtcMs = (targetDeltaDeg, maxHours = 72) => {
      const stepMs = 3 * 3600 * 1e3;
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
        const delta = (curLon - prevLon + 540) % 360 - 180;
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
      if (!found) return utcMs + maxHours * 3600 * 1e3;
      let left = loMs;
      let leftLon = computeMoonSidereal(new Date(left)).siderealMoonLong;
      let leftCum = loCum;
      let right = hiMs;
      for (let iter = 0; iter < 20; iter++) {
        const mid = Math.floor((left + right) / 2);
        const midLon = computeMoonSidereal(new Date(mid)).siderealMoonLong;
        const midCum = leftCum + ((midLon - leftLon + 540) % 360 - 180);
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
    const formatLocalTime = (targetUtcMs) => {
      const localDate = new Date(targetUtcMs + totalOffsetMinutes * 60 * 1e3);
      const h = localDate.getUTCHours();
      const m = localDate.getUTCMinutes();
      const ampm = h >= 12 ? "PM" : "AM";
      const h12 = h % 12 === 0 ? 12 : h % 12;
      return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
    };
    const nakRemDeg = (nakshatraIndex + 1) * (800 / 60) - siderealMoonLong;
    const rashiRemDeg = (rashiIndex + 1) * 30 - siderealMoonLong;
    const nakEndUtcMs = findMoonBoundaryUtcMs(nakRemDeg, 40);
    const rashiEndUtcMs = findMoonBoundaryUtcMs(rashiRemDeg, 72);
    res.json({
      algorithm: "Shuddha Drik Siddhanta Ganita",
      rashi: RASHIS[rashiIndex],
      rashiIndex,
      rashiNumber,
      rashiDegree: Math.round(rashiDegree * 1e3) / 1e3,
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
      ayanamsha: Math.round(ayanamsha * 1e4) / 1e4,
      birthDateTime: birthDateTimeUTC.toISOString()
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : "Calculation error" });
  }
});
app.post("/api/gemini/journal-prompt", async (req, res) => {
  try {
    const { mood, role, pastEntries, todayPanchang, date } = req.body;
    const prompt = `You are a wise Vedic astrology and mindfulness journaling mentor for the JyotirVeda Panchanga system.
The devotee has selected:
- Role/Profile: ${role || "General Devotee"}
- Current Mood/Energy State: ${mood || "Peaceful"}
- Selected Date: ${date || "Today"}
- Current Panchanga Context:
  * Tithi: ${todayPanchang?.tithi?.name || "Sukla Paksha"} (${todayPanchang?.tithi?.description || ""})
  * Nakshatra: ${todayPanchang?.nakshatra?.name || "Rohini"} (Deity: ${todayPanchang?.nakshatra?.deity || "Prajapati"}, Element: ${todayPanchang?.nakshatra?.element || "Earth"})
  * Moon Sign: ${todayPanchang?.moonSign || "Taurus"}
  * Yoga & Karana: ${todayPanchang?.yoga?.name || "Siddha"}, ${todayPanchang?.karana?.name || "Bava"}
  * Auspicious Window: ${todayPanchang?.shubhaTimings?.abhijit || "11:45 AM - 12:35 PM"}
  * Rahu Kalam (Avoid): ${todayPanchang?.ashubhaTimings?.rahuKalam || "04:30 PM - 06:00 PM"}

Recent Past Reflections/Themes from User:
${pastEntries && pastEntries.length > 0 ? JSON.stringify(pastEntries.slice(0, 3)) : "No prior entries recorded yet."}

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
        responseMimeType: "application/json"
      }
    });
    const parsed = JSON.parse(response.text || "{}");
    if (parsed.astrologicalTheme) parsed.astrologicalTheme = stripMarkdownForSpeech(parsed.astrologicalTheme);
    if (parsed.primaryPrompt) parsed.primaryPrompt = stripMarkdownForSpeech(parsed.primaryPrompt);
    if (parsed.suggestedRitualOrAction) parsed.suggestedRitualOrAction = stripMarkdownForSpeech(parsed.suggestedRitualOrAction);
    res.json(parsed);
  } catch (_err) {
    res.json({
      astrologicalTheme: `Today's lunar rhythm invites inner stillness and mindful presence. Align your intentions with the day's auspicious vibrations.`,
      primaryPrompt: `What intentions or feelings are stirring within your heart today, and how can you channel them constructively?`,
      secondaryQuestions: [
        `Where did you feel greatest clarity or peace today?`,
        `What challenge or hesitation can you surrender to higher grace?`,
        `What step aligned with your dharma will you take before sunset?`
      ],
      vedicGroundingMantra: `Om Shanti Shanti Shanti (Om Peace, Peace, Peace)`,
      suggestedRitualOrAction: `Take 3 deep conscious breaths facing the Sun, visualizing radiant light dispelling all doubt.`
    });
  }
});
var VOICE_PERSONA_PROFILES = {
  sa: {
    languageName: "Sanskrit",
    voiceName: "Aoede",
    sampleAsset: "/assets/voice-samples/sent_10_87b7c87d.wav",
    sampleFileRelPath: "public/assets/voice-samples/sent_10_87b7c87d.wav",
    style: "Warm, expressive, natural Indian female voice speaking Sanskrit with authentic cadence, gentle warmth, and smooth connected phrasing"
  },
  ml: {
    languageName: "Malayalam",
    voiceName: "Aoede",
    sampleAsset: "/assets/voice-samples/mlf_01130_00265871390_e5ba1e1d.wav",
    sampleFileRelPath: "public/assets/voice-samples/mlf_01130_00265871390_e5ba1e1d.wav",
    style: "Warm, natural, expressive native Kerala female voice speaking comforting everyday Malayalam at a natural conversational pace"
  },
  kn: {
    languageName: "Kannada",
    voiceName: "Aoede",
    sampleAsset: "/assets/voice-samples/knf_09696_02117259523_51556912.wav",
    sampleFileRelPath: "public/assets/voice-samples/knf_09696_02117259523_51556912.wav",
    style: "Warm, natural, expressive native Karnataka female voice speaking friendly everyday Kannada at a comfortable conversational pace"
  },
  te: {
    languageName: "Telugu",
    voiceName: "Aoede",
    sampleAsset: "/assets/voice-samples/tef_09935_01765757183_a17010c5.wav",
    sampleFileRelPath: "public/assets/voice-samples/tef_09935_01765757183_a17010c5.wav",
    style: "Warm, natural, expressive native Telugu female voice speaking melodic everyday Telugu at a comfortable conversational pace"
  },
  hi: {
    languageName: "Hindi",
    voiceName: "Aoede",
    sampleAsset: "/assets/voice-samples/sent_10_87b7c87d.wav",
    sampleFileRelPath: "public/assets/voice-samples/sent_10_87b7c87d.wav",
    style: "Warm, natural, expressive Indian female voice speaking comforting everyday Hindi at a natural conversational pace"
  },
  ta: {
    languageName: "Tamil",
    voiceName: "Aoede",
    sampleAsset: "/assets/voice-samples/mlf_01130_00265871390_e5ba1e1d.wav",
    sampleFileRelPath: "public/assets/voice-samples/mlf_01130_00265871390_e5ba1e1d.wav",
    style: "Warm, natural, expressive native Tamil female voice speaking soothing everyday Tamil at a natural conversational pace"
  },
  en: {
    languageName: "Indian English",
    voiceName: "Aoede",
    sampleAsset: "/assets/voice-samples/knf_09696_02117259523_51556912.wav",
    sampleFileRelPath: "public/assets/voice-samples/knf_09696_02117259523_51556912.wav",
    style: "Warm, natural, expressive Indian female friend speaking Indian English at a comfortable conversational pace"
  }
};
var TTS_CACHE_VERSION = "v10-public-gemini-25-aoede";
function prepareNaturalSpokenText(rawText, addBreathCues = false) {
  let cleaned = stripMarkdownForSpeech(
    String(rawText || "").replace(/<breath>/gi, ", ")
  ).replace(/(\d{1,2}:\d{2}\s*(?:AM|PM))\s*[-–—]\s*(\d{1,2}:\d{2}\s*(?:AM|PM))/gi, "$1 to $2").replace(/\s*\/\s*/g, ", ").replace(/\s+/g, " ").trim();
  if (addBreathCues && cleaned.length > 35) {
    let breathCount = 0;
    cleaned = cleaned.replace(/([.!?।॥])\s+/g, (match, punct) => {
      breathCount += 1;
      return breathCount <= 3 ? `${punct} <breath> ` : match;
    });
  }
  return cleaned.slice(0, 1800);
}
function ensureWavBase64(base64Data, mimeType) {
  const buf = Buffer.from(base64Data, "base64");
  if (buf.length >= 12 && buf.subarray(0, 4).toString("ascii") === "RIFF") {
    return base64Data;
  }
  const sampleRateMatch = String(mimeType || "").match(/rate=(\d+)/i);
  const sampleRate = sampleRateMatch ? parseInt(sampleRateMatch[1], 10) : 24e3;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + buf.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(buf.length, 40);
  return Buffer.concat([header, buf]).toString("base64");
}
var TTS_DISK_CACHE_DIR = "/tmp/jyotirveda-tts-cache";
try {
  fs.mkdirSync(TTS_DISK_CACHE_DIR, { recursive: true });
} catch {
}
var ttsServerCache = /* @__PURE__ */ new Map();
var EDGE_TTS_VOICES = {
  en: { primary: "en-IN-NeerjaExpressiveNeural", fallback: "en-IN-NeerjaNeural" },
  kn: { primary: "kn-IN-SapnaNeural" },
  ml: { primary: "ml-IN-SobhanaNeural" },
  te: { primary: "te-IN-ShrutiNeural" },
  ta: { primary: "ta-IN-PallaviNeural" },
  hi: { primary: "hi-IN-SwaraNeural" },
  sa: { primary: "hi-IN-SwaraNeural", rate: "-8%" }
};
function escapeXmlText(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function generateEdgeSecMsGec() {
  const TRUSTED_CLIENT_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
  const WIN_EPOCH = 11644473600n;
  const unixSec = BigInt(Math.floor(Date.now() / 1e3));
  let ticks = unixSec + WIN_EPOCH;
  ticks -= ticks % 300n;
  const ticks100ns = ticks * 10000000n;
  return crypto.createHash("sha256").update(`${ticks100ns.toString()}${TRUSTED_CLIENT_TOKEN}`, "ascii").digest("hex").toUpperCase();
}
async function synthesizeEdgeViaWebSocket(spokenText, voiceName, rate) {
  const TRUSTED_CLIENT_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
  const requestId = crypto.randomUUID().replace(/-/g, "");
  const muid = crypto.randomBytes(16).toString("hex").toUpperCase();
  const secMsGec = generateEdgeSecMsGec();
  const wsUrl = `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${TRUSTED_CLIENT_TOKEN}&Sec-MS-GEC=${secMsGec}&Sec-MS-GEC-Version=1-131.0.2903.51&ConnectionId=${requestId}`;
  return await new Promise((resolve, reject) => {
    const chunks = [];
    let settled = false;
    const ws = new WebSocket(wsUrl, {
      headers: {
        Pragma: "no-cache",
        "Cache-Control": "no-cache",
        Origin: "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold",
        Cookie: `muid=${muid};`,
        "Accept-Encoding": "gzip, deflate, br",
        "Accept-Language": "en-US,en;q=0.9",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0"
      }
    });
    const finish = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
          ws.close();
        }
      } catch {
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
    }, 25e3);
    ws.on("open", () => {
      const timestamp = (/* @__PURE__ */ new Date()).toUTCString();
      const speechConfigMsg = `X-Timestamp:${timestamp}\r
Content-Type:application/json; charset=utf-8\r
Path:speech.config\r
\r
` + JSON.stringify({
        context: {
          synthesis: {
            audio: {
              metadataoptions: {
                sentenceBoundaryEnabled: "false",
                wordBoundaryEnabled: "false"
              },
              outputFormat: "audio-24khz-48kbitrate-mono-mp3"
            }
          }
        }
      });
      ws.send(speechConfigMsg);
      const xmlLang = voiceName.slice(0, 5) || "en-IN";
      const rateAttr = rate || "+0%";
      const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${xmlLang}'><voice name='${voiceName}'><prosody pitch='+0Hz' rate='${rateAttr}' volume='+0%'>${escapeXmlText(spokenText)}</prosody></voice></speak>`;
      const ssmlMsg = `X-RequestId:${requestId}\r
Content-Type:application/ssml+xml\r
X-Timestamp:${timestamp}\r
Path:ssml\r
\r
${ssml}`;
      ws.send(ssmlMsg);
    });
    ws.on("message", (data, isBinary) => {
      if (settled) return;
      if (!isBinary) {
        const text = data.toString();
        if (text.includes("Path:turn.end")) {
          finish();
        }
        return;
      }
      const buf = Buffer.isBuffer(data) ? data : Array.isArray(data) ? Buffer.concat(data) : Buffer.from(data);
      if (buf.length < 2) return;
      const headerLen = buf.readUInt16BE(0);
      const headerEnd = 2 + headerLen;
      if (headerEnd > buf.length) return;
      const headerStr = buf.subarray(2, headerEnd).toString("utf8");
      if (headerStr.includes("Path:audio")) {
        const audioData = buf.subarray(headerEnd);
        if (audioData.length > 0) {
          chunks.push(audioData);
        }
      }
    });
    ws.on("error", (err) => finish(err));
    ws.on("close", () => {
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
async function synthesizeWithEdgeTts(spokenText, shortCode) {
  const voiceCfg = EDGE_TTS_VOICES[shortCode] || EDGE_TTS_VOICES.en;
  const candidateVoices = voiceCfg.fallback ? [voiceCfg.primary, voiceCfg.fallback] : [voiceCfg.primary];
  let lastErr = null;
  for (const voiceName of candidateVoices) {
    try {
      const mp3Buffer = await synthesizeEdgeViaWebSocket(spokenText, voiceName, voiceCfg.rate);
      return {
        audioBase64: mp3Buffer.toString("base64"),
        mimeType: "audio/mpeg",
        voiceName,
        modelUsed: "msedge-tts",
        referenceMode: `edge_neural_${shortCode}`
      };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr || "Edge TTS synthesis failed"));
}
var modelCooldownUntil = /* @__PURE__ */ new Map();
async function synthesizeWithGemini25Tts(spokenText, profile) {
  const ttsClient = getAi();
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing or empty on the server environment.");
  }
  const promptText = `Speak warmly, gently, and naturally like a caring Indian friend in ${profile.languageName}: ${spokenText}`;
  const candidateModels = [
    { model: "gemini-2.5-flash-preview-tts", referenceMode: "gemini_25_flash_tts_aoede" },
    { model: "gemini-2.5-pro-preview-tts", referenceMode: "gemini_25_pro_tts_aoede" }
  ];
  const now = Date.now();
  const errorReasons = [];
  const callRestTts = async (model, includeSpeechConfig) => {
    const restUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const generationConfig = {
      responseModalities: ["AUDIO"]
    };
    if (includeSpeechConfig) {
      generationConfig.speechConfig = {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: "Aoede" }
        }
      };
    }
    const restRes = await fetch(restUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: promptText }]
          }
        ],
        generationConfig
      })
    });
    const restText = await restRes.text();
    if (!restRes.ok) {
      throw new Error(`REST ${restRes.status}: ${restText}`);
    }
    const restJson = JSON.parse(restText);
    return restJson.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  };
  for (const candidate of candidateModels) {
    if ((modelCooldownUntil.get(candidate.model) || 0) > now) continue;
    try {
      const response = await ttsClient.models.generateContent({
        model: candidate.model,
        contents: [
          {
            role: "user",
            parts: [{ text: promptText }]
          }
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: "Aoede" }
            }
          }
        }
      });
      const part = response.candidates?.[0]?.content?.parts?.[0];
      if (part?.inlineData?.data) {
        const wavBase64 = ensureWavBase64(part.inlineData.data, part.inlineData.mimeType);
        return {
          wavBase64,
          modelUsed: candidate.model,
          referenceMode: candidate.referenceMode
        };
      }
      errorReasons.push(`${candidate.model}: Empty audio response`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("speechConfig") && apiKey) {
        try {
          const restInline = await callRestTts(candidate.model, true);
          if (restInline?.data) {
            return {
              wavBase64: ensureWavBase64(restInline.data, restInline.mimeType),
              modelUsed: candidate.model,
              referenceMode: `${candidate.referenceMode}_rest`
            };
          }
        } catch (restErr1) {
          const restMsg1 = restErr1 instanceof Error ? restErr1.message : String(restErr1);
          if (restMsg1.includes("speechConfig")) {
            try {
              const restInlineNoSpeech = await callRestTts(candidate.model, false);
              if (restInlineNoSpeech?.data) {
                return {
                  wavBase64: ensureWavBase64(restInlineNoSpeech.data, restInlineNoSpeech.mimeType),
                  modelUsed: candidate.model,
                  referenceMode: `${candidate.referenceMode}_rest_audio`
                };
              }
            } catch (restErr2) {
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
      if (joined.includes("429") || joined.includes("RESOURCE_EXHAUSTED") || joined.includes("quota")) {
        modelCooldownUntil.set(candidate.model, Date.now() + 15 * 60 * 1e3);
      }
    }
  }
  throw new Error(errorReasons.join(" | ") || "No audio generated from Gemini 2.5 TTS");
}
var GOOGLE_TTS_LANG_MAP = {
  en: "en",
  kn: "kn",
  ml: "ml",
  te: "te",
  ta: "ta",
  hi: "hi",
  sa: "hi"
};
function splitTtsShortChunks(text, maxLen = 175) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];
  const sentences = clean.split(/(?<=[.!?।॥,])\s+/).filter(Boolean);
  const chunks = [];
  let buf = "";
  for (const s of sentences) {
    if ((buf ? `${buf} ${s}` : s).length <= maxLen) {
      buf = buf ? `${buf} ${s}` : s;
    } else {
      if (buf) chunks.push(buf);
      if (s.length <= maxLen) {
        buf = s;
      } else {
        const words = s.split(" ");
        let wBuf = "";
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
async function synthesizeWithGoogleTranslateTts(spokenText, shortCode) {
  const tl = GOOGLE_TTS_LANG_MAP[shortCode] || "en";
  const chunks = splitTtsShortChunks(spokenText, 175);
  const mp3Parts = [];
  for (const chunk of chunks) {
    const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(chunk)}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
      }
    });
    if (!res.ok) {
      const altUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(chunk)}`;
      const altRes = await fetch(altUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
        }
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
    throw new Error("Google HTTP TTS returned empty audio");
  }
  return {
    audioBase64: combined.toString("base64"),
    mimeType: "audio/mpeg",
    voiceName: `google-neural-${tl}`,
    modelUsed: "google-translate-tts",
    referenceMode: `google_http_tts_${shortCode}`
  };
}
async function synthesizeMultilingualTts(spokenText, shortCode, profile) {
  const now = Date.now();
  const hasGeminiKey = Boolean(getGeminiApiKey());
  const geminiAvailable = hasGeminiKey && ((modelCooldownUntil.get("gemini-2.5-flash-preview-tts") || 0) <= now || (modelCooldownUntil.get("gemini-2.5-pro-preview-tts") || 0) <= now);
  if (geminiAvailable) {
    try {
      const geminiResult = await synthesizeWithGemini25Tts(spokenText, profile);
      return {
        audioBase64: geminiResult.wavBase64,
        mimeType: "audio/wav",
        voiceName: profile.voiceName || "Aoede",
        modelUsed: geminiResult.modelUsed,
        referenceMode: geminiResult.referenceMode
      };
    } catch (geminiErr) {
      const msg = geminiErr instanceof Error ? geminiErr.message : String(geminiErr);
      console.warn("[TTS] Gemini TTS unavailable/rate-limited, switching to Edge Neural Indian TTS:", msg);
      if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED") || msg.includes("quota") || msg.includes("API_KEY_INVALID")) {
        modelCooldownUntil.set("gemini-2.5-flash-preview-tts", Date.now() + 15 * 60 * 1e3);
        modelCooldownUntil.set("gemini-2.5-pro-preview-tts", Date.now() + 15 * 60 * 1e3);
      }
    }
  }
  try {
    return await synthesizeWithEdgeTts(spokenText, shortCode);
  } catch (edgeErr) {
    const edgeMsg = edgeErr instanceof Error ? edgeErr.message : String(edgeErr);
    console.warn("[TTS] Edge TTS unavailable, falling back to multilingual HTTP TTS:", edgeMsg);
    return await synthesizeWithGoogleTranslateTts(spokenText, shortCode);
  }
}
function getDiskCacheHit(hashKey, shortCode, profile) {
  try {
    const wavPath = path.join(TTS_DISK_CACHE_DIR, `${hashKey}.wav`);
    if (fs.existsSync(wavPath)) {
      return {
        audioBase64: fs.readFileSync(wavPath).toString("base64"),
        mimeType: "audio/wav",
        voiceName: profile.voiceName,
        sampleAsset: profile.sampleAsset || null,
        modelUsed: "gemini-2.5-flash-preview-tts",
        referenceMode: "gemini_25_flash_tts_aoede_cache"
      };
    }
    const mp3Path = path.join(TTS_DISK_CACHE_DIR, `${hashKey}.mp3`);
    if (fs.existsSync(mp3Path)) {
      const voiceCfg = EDGE_TTS_VOICES[shortCode] || EDGE_TTS_VOICES.en;
      return {
        audioBase64: fs.readFileSync(mp3Path).toString("base64"),
        mimeType: "audio/mpeg",
        voiceName: voiceCfg.primary,
        sampleAsset: profile.sampleAsset || null,
        modelUsed: "msedge-tts",
        referenceMode: `edge_neural_${shortCode}_cache`
      };
    }
  } catch {
  }
  return null;
}
function saveTtsCache(cacheKey, hashKey, entry) {
  if (ttsServerCache.size >= 100) {
    const oldestKey = ttsServerCache.keys().next().value;
    if (oldestKey) ttsServerCache.delete(oldestKey);
  }
  ttsServerCache.set(cacheKey, entry);
  try {
    const ext = /mpeg|mp3/i.test(entry.mimeType) ? "mp3" : "wav";
    fs.writeFileSync(path.join(TTS_DISK_CACHE_DIR, `${hashKey}.${ext}`), Buffer.from(entry.audioBase64, "base64"));
  } catch {
  }
}
app.post("/api/gemini/tts", async (req, res) => {
  try {
    const { text, language = "en" } = req.body || {};
    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "text is required" });
    }
    const shortCode = String(language || "en").toLowerCase().slice(0, 2);
    const baseProfile = VOICE_PERSONA_PROFILES[shortCode] || VOICE_PERSONA_PROFILES.en;
    const profile = { ...baseProfile, voiceName: "Aoede" };
    const liteText = prepareNaturalSpokenText(text, false);
    const cacheKey = `${TTS_CACHE_VERSION}::${shortCode}::${liteText}`;
    const cachedHit = ttsServerCache.get(cacheKey);
    if (cachedHit) {
      return res.json({
        ...cachedHit,
        language: shortCode
      });
    }
    const hashKey = crypto.createHash("sha1").update(`${TTS_CACHE_VERSION}|${shortCode}|${profile.voiceName}|${profile.sampleAsset}|${liteText}`).digest("hex");
    const diskHit = getDiskCacheHit(hashKey, shortCode, profile);
    if (diskHit) {
      ttsServerCache.set(cacheKey, diskHit);
      return res.json({
        ...diskHit,
        language: shortCode
      });
    }
    const result = await synthesizeMultilingualTts(liteText, shortCode, profile);
    const entry = {
      audioBase64: result.audioBase64,
      mimeType: result.mimeType,
      voiceName: result.voiceName,
      sampleAsset: profile.sampleAsset || null,
      modelUsed: result.modelUsed,
      referenceMode: result.referenceMode
    };
    saveTtsCache(cacheKey, hashKey, entry);
    res.json({
      ...entry,
      language: shortCode
    });
  } catch (err) {
    const exactMessage = err instanceof Error ? err.message : "Unable to generate natural speech audio";
    console.error("TTS error:", exactMessage);
    res.status(502).json({
      error: exactMessage
    });
  }
});
app.post("/api/gemini/tts-stream", async (req, res) => {
  const { text, language = "en" } = req.body || {};
  if (!text || typeof text !== "string" || !text.trim()) {
    return res.status(400).json({ error: "text is required" });
  }
  const shortCode = String(language || "en").toLowerCase().slice(0, 2);
  const profile = VOICE_PERSONA_PROFILES[shortCode] || VOICE_PERSONA_PROFILES.en;
  const liteText = prepareNaturalSpokenText(text, false);
  const cacheKey = `${TTS_CACHE_VERSION}::${shortCode}::${liteText}`;
  const hashKey = crypto.createHash("sha1").update(`${TTS_CACHE_VERSION}|${shortCode}|${profile.voiceName}|${profile.sampleAsset}|${liteText}`).digest("hex");
  res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  if (typeof res.flushHeaders === "function") {
    res.flushHeaders();
  }
  const writeEvent = (obj) => {
    if (!res.writableEnded) {
      res.write(`${JSON.stringify(obj)}
`);
    }
  };
  const wavBase64ToPcm24k = (wavB64) => {
    const buf = Buffer.from(wavB64, "base64");
    if (buf.length > 44 && buf.subarray(0, 4).toString("ascii") === "RIFF") {
      return buf.subarray(44).toString("base64");
    }
    return wavB64;
  };
  const emitAudioEntry = (entry, cached = false) => {
    if (/mpeg|mp3/i.test(entry.mimeType)) {
      writeEvent({
        audioBase64: entry.audioBase64,
        mimeType: entry.mimeType,
        modelUsed: entry.modelUsed,
        referenceMode: entry.referenceMode,
        cached
      });
    } else {
      writeEvent({
        pcm24k: wavBase64ToPcm24k(entry.audioBase64),
        sampleRate: 24e3,
        modelUsed: entry.modelUsed,
        referenceMode: entry.referenceMode,
        cached
      });
    }
    writeEvent({ done: true });
  };
  const memHit = ttsServerCache.get(cacheKey);
  if (memHit?.audioBase64) {
    emitAudioEntry(memHit, true);
    return res.end();
  }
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
      referenceMode: result.referenceMode
    };
    saveTtsCache(cacheKey, hashKey, entry);
    emitAudioEntry(entry, false);
    if (!res.writableEnded) res.end();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[TTS stream] Failed:", msg);
    writeEvent({ error: msg || "Unable to generate speech audio" });
    if (!res.writableEnded) res.end();
  }
});
app.post("/api/gemini/audio-bulletin", async (req, res) => {
  try {
    const { panchangData, role, language, timeOfDay, localTimeStr } = req.body;
    const langCode = (language || "en").toLowerCase();
    const langName = langCode === "kn" || langCode === "kannada" ? "Kannada" : langCode === "hi" || langCode === "hindi" ? "Hindi" : langCode === "te" || langCode === "telugu" ? "Telugu" : langCode === "ta" || langCode === "tamil" ? "Tamil" : langCode === "ml" || langCode === "malayalam" ? "Malayalam" : langCode === "sa" || langCode === "sanskrit" ? "Sanskrit" : "English";
    const timeInfo = getTimeAwareGreeting(timeOfDay, langCode, localTimeStr);
    const prompt = `You are a warm, caring native ${langName} close friend who knows Vedic Panchanga well and is having ${timeInfo.toneHint} ("Panchanga Shravana")\u2014never a formal announcer or bot reading fields as-is.
Context:
- Devotee Occupation/Role: ${role || "General Devotee"}
- Target Language: ${langName}
- Listener Local Time Period: ${timeInfo.period}${timeInfo.localTimeLabel ? ` (${timeInfo.localTimeLabel})` : ""}
- Natural Greeting for This Hour: "${timeInfo.greeting}" (CRITICAL: Greet naturally for ${timeInfo.period} using "${timeInfo.greeting}" or equivalent\u2014NEVER use morning greetings like Shubhodaya, Suprabhatam, or "start your morning" unless Listener Local Time Period is "morning"!)
- Date: ${panchangData?.dateStr || ""}
- Tithi: ${panchangData?.tithi?.name || ""} (Ends: ${panchangData?.tithi?.endTime || ""})
- Nakshatra: ${panchangData?.nakshatra?.name || ""} (Ends: ${panchangData?.nakshatra?.endTime || ""})
- Vara: ${panchangData?.vara || ""}
- Yoga: ${panchangData?.yoga?.name || ""}
- Karana: ${panchangData?.karana?.name || ""}
- Abhijit Muhurta: ${panchangData?.shubhaTimings?.abhijit || ""}
- Rahu Kalam: ${panchangData?.ashubhaTimings?.rahuKalam || ""}
- Yamaganda: ${panchangData?.ashubhaTimings?.yamaganda || ""}
- Durmuhurta: ${Array.isArray(panchangData?.durMuhurtas) ? panchangData.durMuhurtas.join(", ") : panchangData?.ashubhaTimings?.durMuhurta || ""}
- Agni Vasa: ${panchangData?.agniVasa || ""} | Chandra Vasa: ${panchangData?.chandraVasa || ""}
- Disha Shoola: ${panchangData?.dishaShoola || ""} | Rahukala Vasa: ${panchangData?.rahukalaVasa || ""}
- Chandrashtama Rashi: ${panchangData?.chandrashtamaRashi || ""}
- Sarvartha Siddhi Yoga: ${panchangData?.hasSarvarthaSiddhi ? "Yes" : "No"} | Dravida Solar Day: ${panchangData?.dravidaSolarDay ?? ""}
- Special Festival/Event: ${panchangData?.specialEvents?.map((e) => e.title).join(", ") || "Nitya Panchanga"}

CRITICAL: Write as warm, relaxed, close-friend everyday speech in authentic ${langName} script (Kannada for Kannada, Malayalam for Malayalam, Devanagari for Hindi/Sanskrit, Telugu for Telugu, Tamil for Tamil, English for English)\u2014NEVER recite the fields stiffly as-is! Avoid slashes, hyphens in times, pipes, or bullet symbols; weave today's Tithi, Nakshatra, Abhijit Muhurta, and Rahu Kalam naturally into encouraging, friendly advice:
1. "sankalpaIntro": Warm, affectionate friend-like greeting in ${langName} script (1 short natural sentence).
2. "dailyNarration": A relaxed, comforting spoken chat (approx 65-95 words in ${langName}) flowing like a good friend sitting beside you, naturally sharing today's vibe, when to start key work (Abhijit Muhurta), and when to pause and take it easy (Rahu Kalam) for ${role}.
3. "summaryText": A warm 1-2 line summary in ${langName}.
4. "recommendedPuja": 1 gentle, friendly suggestion for today's prayer or quiet moment in ${langName}.

Respond ONLY with valid JSON with keys: "sankalpaIntro", "dailyNarration", "summaryText", "recommendedPuja".`;
    const response = await generateWithModelFallback({
      contents: prompt,
      config: {
        systemInstruction: buildScholarSystemInstruction(langName),
        responseMimeType: "application/json"
      }
    });
    const parsed = JSON.parse(response.text || "{}");
    if (parsed.sankalpaIntro) parsed.sankalpaIntro = stripMarkdownForSpeech(parsed.sankalpaIntro);
    if (parsed.dailyNarration) parsed.dailyNarration = stripMarkdownForSpeech(parsed.dailyNarration);
    if (parsed.summaryText) parsed.summaryText = stripMarkdownForSpeech(parsed.summaryText);
    if (parsed.recommendedPuja) parsed.recommendedPuja = stripMarkdownForSpeech(parsed.recommendedPuja);
    res.json(parsed);
  } catch (_err) {
    const langCode = (req.body?.language || "en").toLowerCase();
    const fallbackTime = getTimeAwareGreeting(req.body?.timeOfDay, langCode, req.body?.localTimeStr);
    if (langCode === "kn" || langCode === "kannada") {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, \u0CB9\u0CB0\u0CBF\u0C83 \u0C93\u0C82 \u0CB6\u0CCD\u0CB0\u0CC0 \u0C97\u0CC1\u0CB0\u0CC1\u0CAD\u0CCD\u0CAF\u0CCB \u0CA8\u0CAE\u0C83.`,
        dailyNarration: "\u0C87\u0C82\u0CA6\u0CBF\u0CA8 \u0CAA\u0C82\u0C9A\u0CBE\u0C82\u0C97\u0CA6 \u0CAA\u0CCD\u0CB0\u0C95\u0CBE\u0CB0, \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CAE\u0CC1\u0C96\u0CCD\u0CAF\u0CB5\u0CBE\u0CA6 \u0C95\u0CC6\u0CB2\u0CB8\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0C85\u0CAD\u0CBF\u0C9C\u0CBF\u0CA4\u0CCD \u0CAE\u0CC1\u0CB9\u0CC2\u0CB0\u0CCD\u0CA4\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0C86\u0CB0\u0C82\u0CAD\u0CBF\u0CB8\u0CBF\u0CA6\u0CB0\u0CC6 \u0CAC\u0CB9\u0CB3 \u0C92\u0CB3\u0CCD\u0CB3\u0CC6\u0CAF\u0CA6\u0CC1. \u0CB0\u0CBE\u0CB9\u0CC1\u0C95\u0CBE\u0CB2\u0CA6 \u0CB8\u0CAE\u0CAF\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0CB9\u0CCA\u0CB8 \u0C92\u0CAA\u0CCD\u0CAA\u0C82\u0CA6\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0CB8\u0CCD\u0CB5\u0CB2\u0CCD\u0CAA \u0CAE\u0CC1\u0C82\u0CA6\u0CC2\u0CA1\u0CBF. \u0CAE\u0CA8\u0CC6\u0CAF\u0CB2\u0CCD\u0CB2\u0CBF \u0CA6\u0CC7\u0CB5\u0CB0\u0CBF\u0C97\u0CC6 \u0CA4\u0CC1\u0CAA\u0CCD\u0CAA\u0CA6 \u0CA6\u0CC0\u0CAA \u0CB9\u0C9A\u0CCD\u0C9A\u0CBF, \u0CB6\u0CBE\u0C82\u0CA4\u0CBF\u0CAF\u0CBF\u0C82\u0CA6 \u0CB8\u0CAE\u0CAF\u0CB5\u0CA8\u0CCD\u0CA8\u0CC1 \u0C95\u0CB3\u0CC6\u0CAF\u0CBF\u0CB0\u0CBF.",
        summaryText: "\u0C87\u0C82\u0CA6\u0CBF\u0CA8 \u0CB6\u0CC1\u0CAD \u0CAE\u0CC1\u0CB9\u0CC2\u0CB0\u0CCD\u0CA4 \u0CB9\u0CBE\u0C97\u0CC2 \u0CAA\u0C82\u0C9A\u0CBE\u0C82\u0C97 \u0CAB\u0CB2\u0C97\u0CB3\u0CC1.",
        recommendedPuja: "\u0CB6\u0CCD\u0CB0\u0CC0 \u0C97\u0CA3\u0CAA\u0CA4\u0CBF\u0C97\u0CC6 \u0CA4\u0CC1\u0CAA\u0CCD\u0CAA\u0CA6 \u0CA6\u0CC0\u0CAA \u0CB9\u0C9A\u0CCD\u0C9A\u0CBF \u0CAA\u0CCD\u0CB0\u0CBE\u0CB0\u0CCD\u0CA5\u0CBF\u0CB8\u0CBF."
      });
    } else if (langCode === "ml" || langCode === "malayalam") {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, \u0D39\u0D30\u0D3F\u0D03 \u0D13\u0D02.`,
        dailyNarration: "\u0D07\u0D28\u0D4D\u0D28\u0D24\u0D4D\u0D24\u0D46 \u0D2A\u0D1E\u0D4D\u0D1A\u0D3E\u0D02\u0D17\u0D02 \u0D05\u0D28\u0D41\u0D38\u0D30\u0D3F\u0D1A\u0D4D\u0D1A\u0D4D, \u0D2A\u0D4D\u0D30\u0D27\u0D3E\u0D28 \u0D15\u0D3E\u0D30\u0D4D\u0D2F\u0D19\u0D4D\u0D19\u0D7E \u0D05\u0D2D\u0D3F\u0D1C\u0D3F\u0D24\u0D4D\u0D24\u0D4D \u0D2E\u0D41\u0D39\u0D42\u0D7C\u0D24\u0D4D\u0D24\u0D24\u0D4D\u0D24\u0D3F\u0D7D \u0D24\u0D41\u0D1F\u0D19\u0D4D\u0D19\u0D41\u0D28\u0D4D\u0D28\u0D24\u0D4D \u0D35\u0D33\u0D30\u0D46 \u0D36\u0D41\u0D2D\u0D15\u0D30\u0D2E\u0D3E\u0D23\u0D4D. \u0D30\u0D3E\u0D39\u0D41\u0D15\u0D3E\u0D32 \u0D38\u0D2E\u0D2F\u0D24\u0D4D\u0D24\u0D4D \u0D35\u0D32\u0D3F\u0D2F \u0D24\u0D40\u0D30\u0D41\u0D2E\u0D3E\u0D28\u0D19\u0D4D\u0D19\u0D7E \u0D12\u0D34\u0D3F\u0D35\u0D3E\u0D15\u0D4D\u0D15\u0D3E\u0D7B \u0D36\u0D4D\u0D30\u0D26\u0D4D\u0D27\u0D3F\u0D15\u0D4D\u0D15\u0D41\u0D2E\u0D32\u0D4D\u0D32\u0D4B. \u0D35\u0D3F\u0D33\u0D15\u0D4D\u0D15\u0D4D \u0D24\u0D46\u0D33\u0D3F\u0D2F\u0D3F\u0D1A\u0D4D\u0D1A\u0D4D \u0D2E\u0D28\u0D38\u0D4D\u0D38\u0D2E\u0D3E\u0D27\u0D3E\u0D28\u0D24\u0D4D\u0D24\u0D4B\u0D1F\u0D46 \u0D2A\u0D4D\u0D30\u0D3E\u0D7C\u0D24\u0D4D\u0D25\u0D3F\u0D15\u0D4D\u0D15\u0D41\u0D15.",
        summaryText: "\u0D07\u0D28\u0D4D\u0D28\u0D24\u0D4D\u0D24\u0D46 \u0D36\u0D41\u0D2D \u0D2E\u0D41\u0D39\u0D42\u0D7C\u0D24\u0D4D\u0D24\u0D35\u0D41\u0D02 \u0D2A\u0D1E\u0D4D\u0D1A\u0D3E\u0D02\u0D17 \u0D2B\u0D32\u0D19\u0D4D\u0D19\u0D33\u0D41\u0D02.",
        recommendedPuja: "\u0D2E\u0D28\u0D38\u0D4D\u0D38\u0D3F\u0D7D \u0D2D\u0D17\u0D35\u0D3E\u0D28\u0D46 \u0D27\u0D4D\u0D2F\u0D3E\u0D28\u0D3F\u0D1A\u0D4D\u0D1A\u0D4D \u0D28\u0D46\u0D2F\u0D4D \u0D35\u0D3F\u0D33\u0D15\u0D4D\u0D15\u0D4D \u0D24\u0D46\u0D33\u0D3F\u0D2F\u0D3F\u0D15\u0D4D\u0D15\u0D41\u0D15."
      });
    } else if (langCode === "sa" || langCode === "sanskrit") {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, \u0939\u0930\u093F\u0903 \u0950 \u0936\u094D\u0930\u0940\u0917\u0941\u0930\u0941\u092D\u094D\u092F\u094B \u0928\u092E\u0903\u0964`,
        dailyNarration: "\u0905\u0926\u094D\u092F\u0924\u0928\u092A\u091E\u094D\u091A\u093E\u0919\u094D\u0917\u093E\u0928\u0941\u0938\u093E\u0930\u0902, \u092E\u0941\u0916\u094D\u092F\u0915\u093E\u0930\u094D\u092F\u093E\u0923\u093F \u0905\u092D\u093F\u091C\u093F\u0924\u094D\u092E\u0941\u0939\u0942\u0930\u094D\u0924\u0947 \u0906\u0930\u092D\u0928\u094D\u0924\u0947 \u091A\u0947\u0924\u094D \u0905\u0924\u093F\u0936\u0941\u092D\u0902 \u092D\u0935\u0924\u093F\u0964 \u0930\u093E\u0939\u0941\u0915\u093E\u0932\u0947 \u0928\u0942\u0924\u0928\u0928\u093F\u0930\u094D\u0923\u092F\u093E\u0928\u094D \u0915\u093F\u091E\u094D\u091A\u093F\u0924\u094D \u0938\u094D\u0925\u0917\u092F\u0928\u094D\u0924\u0941\u0964 \u0926\u0947\u0935\u0938\u094D\u092F \u092A\u0941\u0930\u0924\u0903 \u0926\u0940\u092A\u0902 \u092A\u094D\u0930\u091C\u094D\u0935\u093E\u0932\u094D\u092F \u0936\u093E\u0928\u094D\u0924\u094D\u092F\u0928\u0941\u092D\u0935\u0902 \u0932\u092D\u0928\u094D\u0924\u093E\u092E\u094D\u0964",
        summaryText: "\u0905\u0926\u094D\u092F\u0924\u0928\u0902 \u0936\u0941\u092D\u092E\u0941\u0939\u0942\u0930\u094D\u0924\u0902 \u092A\u091E\u094D\u091A\u093E\u0919\u094D\u0917\u092B\u0932\u093E\u0928\u093F \u091A\u0964",
        recommendedPuja: "\u092D\u0917\u0935\u0924\u0903 \u0917\u0923\u0947\u0936\u0938\u094D\u092F \u0938\u094D\u092E\u0930\u0923\u0902 \u0915\u0943\u0924\u094D\u0935\u093E \u0918\u0943\u0924\u0926\u0940\u092A\u0902 \u092A\u094D\u0930\u091C\u094D\u0935\u093E\u0932\u092F\u0928\u094D\u0924\u0941\u0964"
      });
    } else if (langCode === "te" || langCode === "telugu") {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, \u0C39\u0C30\u0C3F\u0C03 \u0C13\u0C02.`,
        dailyNarration: "\u0C28\u0C47\u0C1F\u0C3F \u0C2A\u0C02\u0C1A\u0C3E\u0C02\u0C17\u0C02 \u0C2A\u0C4D\u0C30\u0C15\u0C3E\u0C30\u0C02, \u0C2E\u0C41\u0C16\u0C4D\u0C2F\u0C2E\u0C48\u0C28 \u0C2A\u0C28\u0C41\u0C32\u0C28\u0C41 \u0C05\u0C2D\u0C3F\u0C1C\u0C3F\u0C24\u0C4D \u0C2E\u0C41\u0C39\u0C42\u0C30\u0C4D\u0C24\u0C02\u0C32\u0C4B \u0C2A\u0C4D\u0C30\u0C3E\u0C30\u0C02\u0C2D\u0C3F\u0C38\u0C4D\u0C24\u0C47 \u0C1A\u0C3E\u0C32\u0C3E \u0C2E\u0C02\u0C1A\u0C3F\u0C26\u0C3F. \u0C30\u0C3E\u0C39\u0C41\u0C15\u0C3E\u0C32\u0C02 \u0C38\u0C2E\u0C2F\u0C02\u0C32\u0C4B \u0C15\u0C4A\u0C24\u0C4D\u0C24 \u0C12\u0C2A\u0C4D\u0C2A\u0C02\u0C26\u0C3E\u0C32\u0C28\u0C41 \u0C15\u0C3E\u0C38\u0C4D\u0C24 \u0C35\u0C3E\u0C2F\u0C3F\u0C26\u0C3E \u0C35\u0C47\u0C2F\u0C02\u0C21\u0C3F. \u0C07\u0C02\u0C1F\u0C4D\u0C32\u0C4B \u0C26\u0C40\u0C2A\u0C02 \u0C35\u0C46\u0C32\u0C3F\u0C17\u0C3F\u0C02\u0C1A\u0C3F, \u0C2A\u0C4D\u0C30\u0C36\u0C3E\u0C02\u0C24\u0C02\u0C17\u0C3E \u0C26\u0C48\u0C35\u0C3E\u0C28\u0C4D\u0C28\u0C3F \u0C2A\u0C4D\u0C30\u0C3E\u0C30\u0C4D\u0C25\u0C3F\u0C02\u0C1A\u0C02\u0C21\u0C3F.",
        summaryText: "\u0C28\u0C47\u0C1F\u0C3F \u0C36\u0C41\u0C2D \u0C2E\u0C41\u0C39\u0C42\u0C30\u0C4D\u0C24\u0C02 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C2A\u0C02\u0C1A\u0C3E\u0C02\u0C17 \u0C35\u0C3F\u0C36\u0C47\u0C37\u0C3E\u0C32\u0C41.",
        recommendedPuja: "\u0C36\u0C4D\u0C30\u0C40 \u0C17\u0C23\u0C2A\u0C24\u0C3F\u0C15\u0C3F \u0C28\u0C47\u0C24\u0C3F \u0C26\u0C40\u0C2A\u0C02 \u0C35\u0C46\u0C32\u0C3F\u0C17\u0C3F\u0C02\u0C1A\u0C3F \u0C28\u0C2E\u0C38\u0C4D\u0C15\u0C30\u0C3F\u0C02\u0C1A\u0C02\u0C21\u0C3F."
      });
    } else if (langCode === "ta" || langCode === "tamil") {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, \u0BB9\u0BB0\u0BBF \u0B93\u0BAE\u0BCD.`,
        dailyNarration: "\u0B87\u0BA9\u0BCD\u0BB1\u0BC8\u0BAF \u0BAA\u0B9E\u0BCD\u0B9A\u0BBE\u0B99\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BBF, \u0BAE\u0BC1\u0B95\u0BCD\u0B95\u0BBF\u0BAF\u0BAE\u0BBE\u0BA9 \u0B9A\u0BC6\u0BAF\u0BB2\u0BCD\u0B95\u0BB3\u0BC8 \u0B85\u0BAA\u0BBF\u0B9C\u0BBF\u0BA4\u0BCD \u0BAE\u0BC1\u0B95\u0BC2\u0BB0\u0BCD\u0BA4\u0BCD\u0BA4\u0BA4\u0BCD\u0BA4\u0BBF\u0BB2\u0BCD \u0BA4\u0BCA\u0B9F\u0B99\u0BCD\u0B95\u0BC1\u0BB5\u0BA4\u0BC1 \u0BAE\u0BBF\u0B95\u0BB5\u0BC1\u0BAE\u0BCD \u0BA8\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1. \u0B87\u0BB0\u0BBE\u0B95\u0BC1 \u0B95\u0BBE\u0BB2 \u0BA8\u0BC7\u0BB0\u0BA4\u0BCD\u0BA4\u0BBF\u0BB2\u0BCD \u0BAA\u0BC1\u0BA4\u0BBF\u0BAF \u0BAE\u0BC1\u0BAF\u0BB1\u0BCD\u0B9A\u0BBF\u0B95\u0BB3\u0BC8\u0B9A\u0BCD \u0B9A\u0BB1\u0BCD\u0BB1\u0BC1\u0BA4\u0BCD \u0BA4\u0BB5\u0BBF\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD. \u0B87\u0BB1\u0BC8\u0BB5\u0BA9\u0BC8 \u0BA8\u0BBF\u0BA9\u0BC8\u0BA4\u0BCD\u0BA4\u0BC1 \u0BB5\u0BBF\u0BB3\u0B95\u0BCD\u0B95\u0BC7\u0BB1\u0BCD\u0BB1\u0BBF \u0B85\u0BAE\u0BC8\u0BA4\u0BBF\u0BAF\u0BBE\u0B95 \u0BB5\u0BB4\u0BBF\u0BAA\u0B9F\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD.",
        summaryText: "\u0B87\u0BA9\u0BCD\u0BB1\u0BC8\u0BAF \u0B9A\u0BC1\u0BAA \u0BAE\u0BC1\u0B95\u0BC2\u0BB0\u0BCD\u0BA4\u0BCD\u0BA4\u0BAE\u0BCD \u0BAE\u0BB1\u0BCD\u0BB1\u0BC1\u0BAE\u0BCD \u0BAA\u0B9E\u0BCD\u0B9A\u0BBE\u0B99\u0BCD\u0B95 \u0BAA\u0BB2\u0BA9\u0BCD\u0B95\u0BB3\u0BCD.",
        recommendedPuja: "\u0BB5\u0BBF\u0BA8\u0BBE\u0BAF\u0B95\u0BB0\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0BA8\u0BC6\u0BAF\u0BCD \u0BB5\u0BBF\u0BB3\u0B95\u0BCD\u0B95\u0BC7\u0BB1\u0BCD\u0BB1\u0BBF \u0BAA\u0BBF\u0BB0\u0BBE\u0BB0\u0BCD\u0BA4\u0BCD\u0BA4\u0BA9\u0BC8 \u0B9A\u0BC6\u0BAF\u0BCD\u0BAF\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD."
      });
    } else if (langCode === "hi" || langCode === "hindi") {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, \u0939\u0930\u093F\u0903 \u0950\u0964`,
        dailyNarration: "\u0906\u091C \u0915\u0947 \u092A\u0902\u091A\u093E\u0902\u0917 \u0915\u0947 \u0905\u0928\u0941\u0938\u093E\u0930, \u092F\u0926\u093F \u0906\u092A \u0905\u092A\u0928\u0947 \u092E\u0941\u0916\u094D\u092F \u0915\u093E\u0930\u094D\u092F \u0905\u092D\u093F\u091C\u093F\u0924 \u092E\u0941\u0939\u0942\u0930\u094D\u0924 \u092E\u0947\u0902 \u0936\u0941\u0930\u0942 \u0915\u0930\u0947\u0902 \u0924\u094B \u092C\u0939\u0941\u0924 \u0936\u0941\u092D \u0930\u0939\u0947\u0917\u093E\u0964 \u0930\u093E\u0939\u0941\u0915\u093E\u0932 \u0915\u0947 \u0938\u092E\u092F \u0928\u090F \u0938\u092E\u091D\u094C\u0924\u094B\u0902 \u0938\u0947 \u0925\u094B\u0921\u093C\u093E \u092C\u091A\u0947\u0902\u0964 \u0918\u0930 \u092E\u0947\u0902 \u0918\u0940 \u0915\u093E \u0926\u0940\u092A\u0915 \u091C\u0932\u093E\u0915\u0930 \u0936\u093E\u0902\u0924 \u092E\u0928 \u0938\u0947 \u092A\u094D\u0930\u093E\u0930\u094D\u0925\u0928\u093E \u0915\u0930\u0947\u0902\u0964",
        summaryText: "\u0906\u091C \u0915\u093E \u092A\u093E\u0935\u0928 \u092A\u0902\u091A\u093E\u0902\u0917 \u090F\u0935\u0902 \u0936\u0941\u092D \u092E\u0941\u0939\u0942\u0930\u094D\u0924\u0964",
        recommendedPuja: "\u092D\u0917\u0935\u093E\u0928 \u0917\u0923\u0947\u0936 \u0915\u094B \u0918\u0940 \u0915\u093E \u0926\u0940\u092A\u0915 \u0905\u0930\u094D\u092A\u093F\u0924 \u0915\u0930 \u0927\u094D\u092F\u093E\u0928 \u0915\u0930\u0947\u0902\u0964"
      });
    } else {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, Hari Om and warm blessings to you.`,
        dailyNarration: `Today brings a calm and steady rhythm. If you have any important work planned, the Abhijit Muhurta window is lovely for getting started. Just keep an eye on Rahu Kalam and hold off on big decisions during that short span. Wishing you and your family peace and wellbeing.`,
        summaryText: `Today's sacred Panchanga blessings and auspicious timings.`,
        recommendedPuja: "Light a ghee lamp to Lord Ganesha and pray for family wellbeing."
      });
    }
  }
});
app.post("/api/gemini/heritage-assistant", async (req, res) => {
  try {
    const { surname, nativeDistrict, nativeState, communityOrTradition, familyCustoms } = req.body;
    const prompt = `You are an expert scholar of Indian cultural heritage, Vedic genealogies (Gotra, Pravara, Charana), and regional traditions (including Karnataka Tuluva/Kannadiga Bari/Bali systems, Konkani Vamshas, Deshastha/Smartha lineages, Tamil/Telugu traditions, etc.).

A devotee or family needs help identifying their ancestral lineage details:
- Surname / Family Name: ${surname || "Not specified"}
- Ancestral District / Region: ${nativeDistrict || "Karnataka / South India"}
- State: ${nativeState || "Karnataka"}
- Community / Sub-sect / Tradition Clues: ${communityOrTradition || "Not known"}
- Known Family Customs / Festivals: ${familyCustoms || "Celebrates Gauri Ganesha, Deepavali, Ugadi"}

Please analyze these clues with deep respect and scholarly accuracy. Provide:
1. "probableGotras": Array of 2 to 4 likely Gotras (e.g. Kashyapa, Bharadwaja, Vishwamitra, Harita, Gautama, Vashistha, etc.) or regional Bari/Bali (e.g. Bangera, Salian, Kotian, Kundar if Tuluva/coastal origin) with brief explanation why.
2. "recommendedGotra": The most likely single Gotra / Bari to select.
3. "probableSampradayas": Array of likely Sampradayas (e.g. "Smartha (Advaita - Sringeri / Shankara)", "Madhva (Dvaita - Udupi / Raghavendra Swami)", "Sri Vaishnava (Ramanuja)", "Veerashaiva / Lingayata", "Shakta / Coastal Devi tradition").
4. "recommendedSampradaya": The single most probable Sampradaya to select.
5. "explanation": A warm, encouraging explanation (3-4 sentences in clear respectful English) explaining how family lineage and regional traditions connect to these roots, and advising that they may confirm with family elders or their traditional priest.

Respond ONLY with valid JSON matching these exact keys.`;
    const response = await generateWithModelFallback({
      contents: prompt,
      config: {
        systemInstruction: buildScholarSystemInstruction("English"),
        responseMimeType: "application/json"
      }
    });
    const parsed = JSON.parse(response.text || "{}");
    if (parsed.explanation) parsed.explanation = stripMarkdownForSpeech(parsed.explanation);
    res.json(parsed);
  } catch (_err) {
    res.json({
      probableGotras: ["Kashyapa", "Bharadwaja", "Vishwamitra", "Vashistha"],
      recommendedGotra: "Kashyapa",
      probableSampradayas: ["Smartha (Advaita)", "Madhva (Dvaita)", "Sri Vaishnava"],
      recommendedSampradaya: "Smartha",
      explanation: "Based on South Indian regional patterns, these Gotras and Sampradayas are very widely followed. You may select these and verify with family elders."
    });
  }
});
app.post("/api/gemini/muhurta-advisor", async (req, res) => {
  try {
    const { query, role, userProfile, panchangData, language, systemInstruction } = req.body;
    const langName = resolveLanguageName(language || userProfile?.language || "en", query);
    const prompt = `Devotee Profile:
- Role: ${role || "General"}
- Sampradaya: ${userProfile?.sampradaya || "Smartha"}
- Nakshatra & Rashi: ${userProfile?.nakshatra || "Rohini"}, ${userProfile?.rashi || "Vrishabha (Taurus)"}
- Location: ${userProfile?.location || "Bengaluru, India"}
- Target Language: ${langName}
- Today's Panchang: ${JSON.stringify(panchangData || {})}
- Devotee's Question: "${query}"

PRIEST ETHICAL GUARDRAIL (From authentic Priest consultation notes):
- For complex medical predictions, acute crisis remedies, severe dosha cancellations, or life-and-death decisions: NEVER give definitive medical/legal prescriptions. Always include a respectful recommendation to consult an experienced in-person temple priest or Vaidya with their full Janma Kundali.
- For business muhurtas, wedding planning windows (Vivaha Muhurta, auspicious Nakshatras like Rohini, Hasta, Swati, Anuradha), fasting rules (Ekadashi Parana, Pradosham puja), daily auspicious hours (Abhijit Muhurta, Brahma Muhurta, Choghadiya), and ritual dos and don'ts: share clear, grounded, warm, practical guidance in smooth conversational sentences.
- Start directly with the insight\u2014never with robotic greetings or filler\u2014and weave traditional Sanskrit terms (Tithi, Nakshatra, Rahu Kalam, Abhijit Muhurta) naturally with brief plain-language explanations.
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
        responseMimeType: "application/json"
      }
    });
    const parsed = JSON.parse(response.text || "{}");
    if (parsed.guidanceTitle) parsed.guidanceTitle = stripMarkdownForSpeech(parsed.guidanceTitle);
    if (parsed.detailedExplanation) parsed.detailedExplanation = stripMarkdownForSpeech(parsed.detailedExplanation);
    if (parsed.roleSpecificAdvice) parsed.roleSpecificAdvice = stripMarkdownForSpeech(parsed.roleSpecificAdvice);
    if (Array.isArray(parsed.dosAndDonts)) {
      parsed.dosAndDonts = parsed.dosAndDonts.map((item) => stripMarkdownForSpeech(String(item || "")));
    }
    if (typeof parsed.priestReferralNote === "string") {
      parsed.priestReferralNote = stripMarkdownForSpeech(parsed.priestReferralNote);
    }
    res.json(parsed);
  } catch (_err) {
    res.json({
      verdict: "Moderately Favorable",
      guidanceTitle: "Guidance based on Daily Vedic Timings",
      detailedExplanation: `According to today's panchang calculations, the lunar day is favorable for steady endeavors. Avoid critical undertakings during Rahu Kalam and prefer the Abhijit Muhurta window.`,
      dosAndDonts: [
        "Utilize Abhijit Muhurta for commencing important tasks",
        "Avoid initiation during Rahu Kalam",
        "Maintain a calm, centered state of mind"
      ],
      roleSpecificAdvice: `Focus on diligent preparation and ethical action in accordance with dharma.`,
      priestReferralNote: null
    });
  }
});
var VEDIC_RAG_CORPUS = [
  {
    id: "muhurta_vivaha",
    source: "Muhurta Chintamani (Vivaha Prakarana, Sloka 1-28)",
    topics: ["marriage", "wedding", "vivaha", "lagna", "star matching", "combustion"],
    content: "Marriage requires avoidance of Guru/Shukra Astha (combustion), Kartika/Ashadha/Pausha restrictions, and Vishti Bhadra. Favorable Nakshatras: Rohini, Mrigashira, Magha, Hasta, Swati, Anuradha, Mula, Uttara Phalguni, Uttara Ashadha, Uttara Bhadrapada, Revati. Favorable Lagnas: Taurus, Gemini, Cancer, Virgo, Libra, Sagittarius, Pisces with Venus and Jupiter well placed in kendras."
  },
  {
    id: "muhurta_griha_pravesha",
    source: "Nirnaya Sindhu & Muhurta Chintamani (Griha Pravesha Prakarana)",
    topics: ["house warming", "griha pravesha", "new home", "vastu", "property"],
    content: "Griha Pravesha (Apoova or Sapoorva) should be conducted in Sthira (Fixed) Lagnas: Vrishabha (Taurus), Simha (Leo), Vrishchika (Scorpio), or Kumbha (Aquarius). Avoid Tuesday and Sunday. Favorable Tithis: Dwitiya, Tritiya, Panchami, Saptami, Dashami, Ekadashi, Trayodashi of Shukla Paksha. The threshold must be sanctified with Ganga water, Gomutra, and cow entry before the householders."
  },
  {
    id: "muhurta_vahana_vyapar",
    source: "Kaalavidhana & Muhurta Martanda (Yana & Vanijya Adhyaya)",
    topics: ["vehicle", "car", "bike", "business", "shop", "trade", "contract", "agreement"],
    content: "For Vehicle purchase (Vahana Kharidi) and Business Inauguration: Chara and Kshipra Nakshatras (Ashwini, Punarvasu, Pushya, Hasta, Swati, Shravana, Shatabhisha) are supreme. Best hours: Labha and Amrita Choghadiya slots or Abhijit Muhurta. Strictly avoid Rahu Kalam, Yamaganda, and Gulika. For agreements, Mercury-ruled hours and Shukla Paksha tithis confer enduring financial returns."
  },
  {
    id: "vrata_ekadashi_pradosha",
    source: "Dharma Sindhu & Nirnaya Sindhu (Vrata Prakarana)",
    topics: ["ekadashi", "fasting", "pradosham", "sankashti", "vrat", "puja", "tarpana", "amavasya", "purnima"],
    content: "Ekadashi requires abstinence from grains and beans. Parana must be performed on Dwadashi tithi before Harivasara finishes. Pradosham falls on Trayodashi during twilight (1.5 hours around sunset); Bilva patra and milk abhisheka to Shiva Lingam relieves debts and sins. Sankashti Chaturthi requires observing fast until moonrise and offering 21 durva grass and modaks to Lord Ganesha."
  },
  {
    id: "astrology_tarabala_chandrabala",
    source: "Surya Siddhanta & Bruhat Samhita (Tara & Chandra Bala)",
    topics: ["tarabala", "tara bala", "chandrabala", "chandrashtama", "janma nakshatra", "rashi transit", "daily horoscope"],
    content: "Tara Bala is calculated from Janma Nakshatra to transit star modulo 9: 1-Janma (Moderate), 2-Sampat (Wealth - Best), 3-Vipat (Caution), 4-Kshema (Wellbeing - Best), 5-Pratyak (Obstacle), 6-Sadhaka (Achievement - Best), 7-Naidhana (Severe caution), 8-Mitra (Good), 9-Parama Mitra (Supreme blessings). Chandra Bala is Moon house from Janma Rashi: houses 1, 3, 6, 7, 10, 11 are auspicious. House 8 is Chandrashtama requiring restraint and Shiva aradhana."
  },
  {
    id: "temple_utsava_darshan",
    source: "Agama Shastra & Kshetra Mahatmya",
    topics: ["temple", "utsava", "rathotsava", "brahmotsava", "deepotsava", "darshan", "prasadam", "tirupati", "udupi", "kollur", "shiva", "krishna"],
    content: "Visiting neighboring kshetras during annual Rathotsava or Brahmotsava circumambulation brings the fruit of performing an Ashwamedha Yajna. Lighting oil lamps (Deepa Daana) during Kartika month burns sins of multiple lifetimes. Abhisheka teertha and sanctified Anna Prasada confer spiritual purity and family health."
  },
  {
    id: "homa_ganahoma_rituals",
    source: "Dharma Sindhu, Baudhayana Grihya Sutra & Muhurta Chintamani (Homa Prakarana)",
    topics: ["ganahoma", "ganapathi", "ganapati", "ganesh", "homa", "homam", "havan", "ayushya", "navagraha", "chandi", "durga", "sudarshana", "dhanvantari", "agni vasa", "agnivasa"],
    content: "For Maha Ganapati Homa (Ganahoma): Shukla Paksha Chaturthi, Sankashti Krishna Chaturthi, Panchami, Ekadashi, and Dwitiya/Tritiya are premier tithis; Wednesdays and Fridays are especially dear to Lord Ganesha. Auspicious Nakshatras for Ganahoma include Pushya, Hasta, Ashwini, Rohini, Revati, Shravana, Anuradha, Swati, and Punarvasu. CRITICAL RULE FOR ALL HOMAS (Ganahoma, Ayushya Homa, Navagraha Homa, Chandi/Durga Homa, Sudarshana Homa): Check Agni Vasa\u2014Agni Vasa on Prithvi (Earth) confers wealth, health, and completion, whereas Akasha/Patala is avoided unless an Ekadashi/Shubha exception applies. Perform Homa in the morning Brahma/Pratah window after sunrise or during Abhijit Muhurta, strictly avoiding Rahu Kalam, Yamaganda, and Vishti Bhadra. For Ayushya Homa favor the child birth Nakshatra, Pushya, or Ashwini; for Navagraha Homa favor Shukla Paksha with Sarvartha Siddhi or Amrita Siddhi yoga; for Chandi / Durga Homa favor Ashtami, Navami, Chaturdashi, or Tuesday/Friday."
  },
  {
    id: "puja_satyanarayana_rudrabhishekam",
    source: "Skanda Purana (Reva Khanda) & Shaiva Agama (Vrata & Abhisheka)",
    topics: ["satyanarayana", "rudrabhishekam", "rudrabhisheka", "mrityunjaya", "puja", "pooja", "purnima", "ekadashi", "pradosham", "sankranti"],
    content: "Satyanarayana Puja is supremely meritorious on Purnima, Ekadashi, Sankranti, or Shukla Paksha Dwitiya/Panchami/Dashami, especially on Thursday or Monday under Rohini, Pushya, Shravana, Hasta, or Revati; evening twilight (Godhuli/Sandhya) or morning before Rahu Kalam is ideal. Rudrabhishekam and Maha Mrityunjaya Homa are supreme on Pradosham (Trayodashi twilight), Monday (Somavara), Krishna Chaturdashi, under Ardra, Pushya, Shravana, or Rohini nakshatras, ensuring Prithvi Agni Vasa for Mrityunjaya Homa."
  },
  {
    id: "samskara_ceremonies",
    source: "Ashvalayana Grihya Sutra & Muhurta Martanda (Samskara Prakarana)",
    topics: ["upanayana", "annaprashana", "vidyarambha", "aksharabhyasa", "namakarana", "naming", "thread", "baby", "study", "exam"],
    content: "For Upanayana (Sacred Thread): Uttarayana (Magha to Jyeshtha), Shukla Dwitiya/Tritiya/Panchami/Dashami/Ekadashi, Wednesday/Thursday/Friday, Pushya/Hasta/Ashwini/Punarvasu/Swati/Shravana. For Vidyarambha (Aksharabhyasa) and beginning Studies/Exams: Wednesday, Thursday, Friday under Hasta, Ashwini, Punarvasu, Pushya, Chitra, Swati, Shravana, or Revati (avoiding Amavasya, Ashtami, Chaturdashi). For Annaprashana & Namakarana: Even months, Pushya, Rohini, Hasta, Mrigashira, Swati, Anuradha, Shravana, Revati."
  },
  {
    id: "disha_shoola_travel",
    source: "Muhurta Chintamani (Yatra & Disha Shoola Prakarana)",
    topics: ["travel", "journey", "trip", "flight", "train", "drive", "disha", "shoola", "direction", "north", "south", "east", "west", "yatra"],
    content: "Disha Shoola directional travel rules: Avoid East travel on Monday & Saturday (remedy: curd/mirror), North travel on Tuesday & Wednesday (jaggery/coriander/sesame), South travel on Thursday (curd/butter), and West travel on Friday & Sunday (ginger/paan/ghee). Favorable travel stars (Kshipra/Chara) are Ashwini, Pushya, Punarvasu, Hasta, Swati, Anuradha, Shravana, and Revati during Abhijit Muhurta or Shubh/Char Choghadiya outside Rahu Kalam."
  },
  {
    id: "kshaurakarma_haircut",
    source: "Muhurta Chintamani (Kshaurakarma Vidhi) & Dharma Sindhu",
    topics: ["haircut", "hair", "shave", "nail", "grooming", "kshaurakarma", "barber", "salon", "mundan"],
    content: "Kshaurakarma (haircut, shaving, nail-trimming): Most auspicious on Monday, Wednesday, and Friday under Mrigashira, Punarvasu, Pushya, Hasta, Chitra, Swati, Shravana, Dhanishta, or Revati. Strictly avoid Tuesday, Thursday, Saturday, Rikta tithis (Chaturthi, Navami, Chaturdashi), Parva tithis (Amavasya, Purnima, Ekadashi, Pratipada), Sankranti, and after sunset."
  },
  {
    id: "finance_medical_choghadiya",
    source: "Dharma Sindhu, Ashtanga Hridaya & Muhurta Dipika",
    topics: ["contract", "signing", "invest", "gold", "financial", "stock", "property", "medical", "surgery", "operation", "hospital", "health", "choghadiya", "gowri"],
    content: "Contracts, Financial Investments & Property: Prefer Shukla Paksha Dwitiya/Tritiya/Panchami/Dashami/Ekadashi, Pushya/Rohini/Hasta/Swati/Anuradha/Revati, Labha/Amrit/Shubh Choghadiya, and Sampat/Sadhaka Tara. Elective Medical/Surgical Timing: Favor Ashwini (ruled by Ashwini Kumaras), Rohini, Mrigashira, Punarvasu, Pushya, Hasta, Anuradha, Shravana, Revati, avoiding Naidhana Tara, Chandrashtama (8th Moon), Rikta Tithis, and Rahu Kalam\u2014CRITICAL NOTE: Never delay emergency or urgent doctor-advised medical care for astrological timings."
  },
  {
    id: "weekday_deity_temple_pujas",
    source: "Vara Vrata Mahatmya, Skanda Purana & Temple Agama",
    topics: ["saturday", "shani", "shanivara", "monday", "somavara", "shiva", "tuesday", "mangalavara", "hanuman", "durga", "wednesday", "budhavara", "thursday", "guruvara", "sai", "friday", "shukravara", "lakshmi", "sunday", "ravivara", "surya", "temple"],
    content: "Weekday Temple Pooja Timings (Vara Upasana): Saturday (Shanivara - Shani Bhagavan): Morning 06:30 AM - 08:30 AM or Evening Pradosha / Sandhya Kaala 06:00 PM - 08:00 PM lighting a sesame oil (Til Taila) lamp and offering black sesame; strictly avoid Saturday Rahu Kalam 09:00 AM - 10:30 AM (Shravana, Rohini, Anuradha, Pushya Saturdays or Shani Pradosham are especially auspicious). Monday (Somavara - Shiva Abhisheka): 06:00 AM - 08:00 AM or Evening 06:00 PM - 07:30 PM (avoid Rahu 07:30 AM - 09:00 AM). Tuesday (Mangalavara - Hanuman/Durga): 06:30 AM - 08:30 AM or Evening 06:00 PM - 08:00 PM (avoid Rahu 03:00 PM - 04:30 PM). Wednesday (Budhavara - Ganesha/Vishnu): 06:30 AM - 08:30 AM or Evening 06:00 PM - 07:30 PM (avoid Rahu 12:00 PM - 01:30 PM). Thursday (Guruvara - Guru/Sai/Dattatreya): 06:30 AM - 08:30 AM or Evening 06:00 PM - 08:00 PM (avoid Rahu 01:30 PM - 03:00 PM). Friday (Shukravara - Lakshmi/Devi): 06:30 AM - 08:30 AM or Evening 05:30 PM - 07:30 PM (avoid Rahu 10:30 AM - 12:00 PM). Sunday (Ravivara - Surya): Sunrise 06:15 AM - 07:45 AM (avoid Rahu 04:30 PM - 06:00 PM)."
  }
];
function retrieveVedicRAGContext(query) {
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
  const topDocs = scored.slice(0, 4).map((s) => s.doc);
  return {
    passages: topDocs.map((d) => `[Source: ${d.source}]
${d.content}`),
    sources: topDocs.map((d) => d.source)
  };
}
function formatMonthlySummaryForPrompt(rawList) {
  if (!Array.isArray(rawList) || rawList.length === 0) {
    return "Not supplied";
  }
  return rawList.slice(0, 62).map((item) => {
    const yogas = [
      item.sarvarthaSiddhi ? "SarvarthaSiddhi" : "",
      item.amritaSiddhi ? "AmritaSiddhi" : ""
    ].filter(Boolean).join("/");
    const events = Array.isArray(item.specialEvents) && item.specialEvents.length > 0 ? ` | Events: ${item.specialEvents.join(", ")}` : "";
    const cleanTithi = formatTithiWithPakshaServer(item.tithi, item.paksha);
    const moonStr = item.moonSign ? `, MoonSign: ${item.moonSign}` : "";
    const gulikaStr = item.gulikaKalam ? `, Gulika: ${item.gulikaKalam}` : "";
    return `${item.date} (${item.vara}): ${cleanTithi} (ends ${item.tithiEndTime}), Nakshatra: ${item.nakshatra} (ends ${item.nakshatraEndTime})${moonStr}, Yoga: ${item.yoga}, Karana: ${item.karana}, Sunrise: ${item.sunrise}, Abhijit: ${item.abhijitMuhurta}, RahuKalam: ${item.rahuKalam}${gulikaStr}, AgniVasa: ${item.agniVasa}${yogas ? `, SpecialYoga: ${yogas}` : ""}${events}`;
  }).join("\n");
}
function scanMonthlySummaryFallback(rawList, query) {
  if (!Array.isArray(rawList) || rawList.length === 0) return null;
  const q = String(query || "").toLowerCase();
  const isGanahoma = /ganahoma|ganapati|ganapathi|ganesh|sankashti|ಗಣಹೋಮ|ಗಣಪತಿ|गणहोम|गणपति|ഗണഹോമ|கணஹோம|గణహోమ/.test(q);
  const isSatya = /satyanarayana|purnima|ಸತ್ಯನಾರಾಯಣ|सत्यनारायण|സത്യനാരായണ|சத்யநாராயண|సత్యనారాయణ/.test(q);
  const isRudra = /rudra|mrityunjaya|pradosh|ರುದ್ರ|ಮೃತ್ಯುಂಜಯ|रुद्र|महामृत्युंजय|प्रदोष/.test(q);
  const isGriha = /griha|house|vastu|home|ಗೃಹ|गृह|ഗൃഹ|புதுமனை|గృహ/.test(q);
  const isHoma = isGanahoma || isRudra || /homa|homam|havan|ayushya|navagraha|chandi|durga|ಹೋಮ|होम|ഹോമം|ஹோமம்|హోమం/.test(q);
  const isMonthly = isHoma || isSatya || isGriha || /this month|next month|month|ekadashi|muhurta|date|when|ತಿಂಗಳು|महीने|മുഹൂർത്തം|முகூர்த்தம்|ముహూర్తం/.test(q);
  if (!isMonthly) return null;
  const ritualLabel = isGanahoma ? "Ganahoma (Maha Ganapati Homa)" : isSatya ? "Satyanarayana Puja" : isRudra ? "Rudrabhishekam / Mrityunjaya Homa" : isGriha ? "Griha Pravesha" : isHoma ? "Vedic Homa" : "Shubha Muhurta";
  const scored = rawList.filter((d) => Boolean(d && typeof d === "object")).map((d) => {
    let score = 0;
    const tithi = String(d.tithi || "").toLowerCase();
    const nak = String(d.nakshatra || "").toLowerCase();
    const vara = String(d.vara || "").toLowerCase();
    const agni = String(d.agniVasa || "").toLowerCase();
    if (isHoma && agni.includes("prithvi")) score += 5;
    if (d.sarvarthaSiddhi) score += 4;
    if (d.amritaSiddhi) score += 4;
    if (tithi.includes("amavasya")) score -= 5;
    if (isGanahoma) {
      if (tithi.includes("chaturthi")) score += 7;
      else if (/panchami|ekadashi|dwitiya|tritiya/.test(tithi)) score += 4;
      if (/pushya|hasta|ashwini|rohini|revati|shravana|anuradha/.test(nak)) score += 4;
      if (/wednesday|friday|thursday/.test(vara)) score += 2;
    } else if (isSatya) {
      if (/purnima|ekadashi/.test(tithi)) score += 8;
      if (/rohini|pushya|shravana|hasta|revati/.test(nak)) score += 4;
    } else if (isRudra) {
      if (/trayodashi|chaturdashi/.test(tithi)) score += 6;
      if (vara.includes("monday")) score += 4;
    } else {
      if (/dwitiya|tritiya|panchami|saptami|dashami|ekadashi|trayodashi|purnima/.test(tithi)) score += 4;
      if (/rohini|pushya|hasta|ashwini|swati|anuradha|shravana|revati/.test(nak)) score += 4;
    }
    return { d, score };
  }).sort((a, b) => b.score - a.score).slice(0, 4);
  if (scored.length === 0) return null;
  const summaryLine = scored.map(({ d }) => `${d.date} (${d.vara}, ${d.tithi}, ${d.nakshatra}, ${String(d.agniVasa || "").split(" ")[0]})`).join("; ");
  const datesShort = scored.slice(0, 3).map(({ d }) => `${d.date} ${d.vara} (${d.tithi}, ${d.nakshatra})`).join(", ");
  const actionPoints = scored.map(
    ({ d }) => `${d.date} (${d.vara}): ${d.tithi}, ${d.nakshatra} \xB7 Abhijit ${d.abhijitMuhurta} (Avoid Rahu Kalam ${d.rahuKalam})`
  );
  return { ritualLabel, summaryLine, datesShort, actionPoints };
}
function getOccupationGuidanceHint(occupationRaw) {
  const occ = String(occupationRaw || "other").toLowerCase().trim();
  switch (occ) {
    case "student":
      return "Student / Academic \u2014 naturally align study/exam advice with Brahma Muhurta, Budha/Saraswati focus hours, and Vidyarambha wisdom when helpful.";
    case "business":
      return "Business & Commerce \u2014 highlight Labha/Amrita windows, favorable deal/investment timings, and strict Rahu Kalam avoidance when relevant.";
    case "teacher":
      return "Teacher / Educator \u2014 emphasize Guru Hora clarity, mentoring/teaching hours, and steady academic focus windows.";
    case "doctor":
      return "Doctor / Healthcare \u2014 highlight Ashwini/Dhanvantari clarity windows, patient service balance, and pacing outside Rahu Kalam.";
    case "homemaker":
      return "Homemaker / Housewife \u2014 highlight auspicious vrat rules, home/kitchen Sankalpa windows, lamp lighting at Godhuli, and family wellness timings.";
    case "professional":
      return "IT / Corporate Professional \u2014 emphasize deep-focus execution hours, important meeting windows around Abhijit Muhurta, and avoiding Rahu Kalam for sign-offs.";
    case "farmer":
      return "Agriculture / Farming \u2014 highlight morning Shubha Choghadiya farm timings, lunar/tithi suitability, and sowing/irrigation alignment.";
    default:
      return "Balanced daily devotee guidance tailored to their living location Panchanga and personal stars.";
  }
}
app.post("/api/gemini/agentic-rag-assistant", async (req, res) => {
  try {
    const {
      query,
      audioBase64,
      audioMimeType,
      userProfile,
      panchangData,
      udupiExtras,
      monthlyPanchangSummary,
      userLearnedPreferences,
      language,
      timeOfDay,
      localTimeStr,
      systemInstruction
    } = req.body || {};
    const cleanQuery = typeof query === "string" ? query.trim() : "";
    const hasAudio = typeof audioBase64 === "string" && audioBase64.trim().length > 0;
    if (!cleanQuery && !hasAudio) {
      return res.status(400).json({ error: "Please ask a question by voice or text." });
    }
    const ragRetrieval = retrieveVedicRAGContext(
      cleanQuery || "ganahoma satyanarayana puja rahu kalam tithi nakshatra muhurta"
    );
    const langName = resolveLanguageName(language || userProfile?.language || "en", cleanQuery);
    const timeInfo = getTimeAwareGreeting(timeOfDay, langName, localTimeStr);
    const extras = udupiExtras || panchangData || {};
    const monthlyScheduleText = formatMonthlySummaryForPrompt(monthlyPanchangSummary);
    const occupationHint = getOccupationGuidanceHint(userProfile?.occupation || userProfile?.role);
    const gowriDaySummary = Array.isArray(extras.gowriDay) ? extras.gowriDay.map((g) => `${g.label} (${g.time})`).join(", ") : "";
    const gowriNightSummary = Array.isArray(extras.gowriNight) ? extras.gowriNight.map((g) => `${g.label} (${g.time})`).join(", ") : "";
    const horaSummary = Array.isArray(extras.horaSchedule) ? extras.horaSchedule.map((h) => `${h.period} ${h.hourIndex}: ${h.planet} (${h.time})`).join("; ") : "";
    const janmaRashi = userProfile?.janmaRashi || userProfile?.rashi || "Not provided";
    const janmaNakshatra = userProfile?.janmaNakshatra || userProfile?.nakshatra || "Not provided";
    const pada = userProfile?.pada;
    const activeCity = userProfile?.currentLivingCity || userProfile?.location || "Bengaluru, India";
    const activeState = userProfile?.currentLivingState || userProfile?.state || "";
    const activeTradition = userProfile?.regionalTradition || userProfile?.livingTradition || "";
    const activeOcc = userProfile?.occupation || userProfile?.role || "general";
    const choghadiyaList = Array.isArray(panchangData?.choghadiya) ? panchangData.choghadiya.map((c) => `${c.name} (${c.nature}: ${c.startTime}-${c.endTime})`).join(", ") : "N/A";
    const taraSummary = extras.taraBala || panchangData?.taraBala ? `${(extras.taraBala || panchangData.taraBala).name} (${(extras.taraBala || panchangData.taraBala).nature}): ${(extras.taraBala || panchangData.taraBala).meaning || ""}` : "Compute dynamically from Janma Nakshatra vs transit Nakshatra modulo 9";
    const chandraSummary = extras.chandraBala || panchangData?.chandraBala ? `House ${(extras.chandraBala || panchangData.chandraBala).houseNumber} (${(extras.chandraBala || panchangData.chandraBala).nature})${(extras.chandraBala || panchangData.chandraBala).isChandrashtama ? " \u2014 CHANDRASHTAMA CAUTION" : ""}` : "Compute from Janma Rashi vs transit Moon sign";
    const prompt = `=== UNIVERSAL VEDIC PANCHANGA & MUHURTA ENGINE ===
DEVOTEE QUESTION (ANSWER DIRECTLY, SPECIFICALLY & AUTHORITATIVELY):
${cleanQuery ? `"${cleanQuery}"` : '[Spoken audio attached \u2014 listen directly to the voice recording, transcribe verbatim into "userTranscript" in their language, and answer their exact spoken question directly! Handle colloquial speech and phonetic variations gracefully.]'}

=== COMPLETE USER PROFILE & LIVING LOCATION ===
- Current Living City & State: ${activeCity}${activeState ? `, ${activeState}` : ""}
- Regional Panchanga Tradition: ${activeTradition || "Standard Indian Nirayana"}
- Occupation: ${activeOcc} (${occupationHint})
- Janma Rashi: ${janmaRashi}
- Janma Nakshatra: ${janmaNakshatra}${pada ? ` (Pada ${pada})` : ""}${userProfile?.rulingPlanet ? `, Ruling Planet: ${userProfile.rulingPlanet}` : ""}
- Precomputed Today's Tara Bala: ${taraSummary}
- Precomputed Today's Chandra Bala: ${chandraSummary}
- Target Language: ${langName}
- Listener Local Time Period: ${timeInfo.period}${timeInfo.localTimeLabel ? ` (${timeInfo.localTimeLabel})` : ""}
- Appropriate Time Greeting: "${timeInfo.greeting}" (CRITICAL: NEVER say morning greetings like Shubhodaya / Suprabhatam unless Local Time Period is "morning"!)

=== TODAY'S COMPLETE ASTRONOMICAL PANCHANGA (${activeCity}) ===
- Date: ${panchangData?.dateStr || "Today"} | Vara: ${panchangData?.vara || ""}
- Sunrise: ${panchangData?.sunrise || ""} | Sunset: ${panchangData?.sunset || ""}
- Tithi: ${formatTithiWithPakshaServer(panchangData?.tithi?.name, panchangData?.tithi?.paksha)} Ends: ${panchangData?.tithi?.endTime || ""}
- Nakshatra: ${panchangData?.nakshatra?.name || ""} (Pada ${panchangData?.nakshatra?.pada || ""}) Ends: ${panchangData?.nakshatra?.endTime || ""} | Moon Sign: ${panchangData?.moonSign || ""}
- Yoga: ${panchangData?.yoga?.name || ""} | Karana: ${panchangData?.karana?.name || ""} | Dravida Solar Day: ${extras.dravidaSolarDay ?? "N/A"}
- Abhijit Muhurta: ${panchangData?.abhijitMuhurta || panchangData?.shubhaTimings?.abhijit || ""}
- Sarvartha Siddhi Yoga: ${extras.hasSarvarthaSiddhi ? "Yes (Auspicious)" : "No"}
- Rahu Kalam: ${panchangData?.rahuKalam || panchangData?.ashubhaTimings?.rahuKalam || ""}
- Yamagandam: ${panchangData?.yamagandam || panchangData?.ashubhaTimings?.yamaganda || ""}
- Gulika Kalam: ${panchangData?.gulikaKalam || panchangData?.ashubhaTimings?.gulikaKalam || ""}
- Durmuhurta: ${Array.isArray(extras.durMuhurtas) ? extras.durMuhurtas.join(", ") : panchangData?.ashubhaTimings?.durMuhurta || ""}
- Choghadiya Slots: ${choghadiyaList}
- Agni Vasa: ${extras.agniVasa || "N/A"} | Chandra Vasa: ${extras.chandraVasa || "N/A"}
- Disha Shoola: ${extras.dishaShoola || "N/A"} | Rahukala Vasa: ${extras.rahukalaVasa || "N/A"}
- Chandrashtama Rashi: ${extras.chandrashtamaRashi || "N/A"} (Padas: ${Array.isArray(extras.chandrashtamaPadas) ? extras.chandrashtamaPadas.join(", ") : "N/A"})
- Gowri Panchanga (Day): ${gowriDaySummary || "N/A"}
- Gowri Panchanga (Night): ${gowriNightSummary || "N/A"}
- Dinada Hora Schedule: ${horaSummary || "N/A"}

Learned Devotee Preferences:
${userLearnedPreferences || "Standard devotee profile"}

=== COMPLETE 30-DAY MONTHLY PANCHANGA SCHEDULE (${activeCity}) ===
${monthlyScheduleText}

=== AUTHENTIC RETRIEVED VEDIC SHASTRA PASSAGES (RAG) ===
${ragRetrieval.passages.join("\n\n")}

UNIVERSAL VEDIC ENGINE DIRECTIVES:
1. NEVER REFUSE A VALID QUESTION: Never say "I don't have information on that", "I cannot answer", or give generic filler. Answer EVERY question about Panchanga, astrology, Muhurta, or daily decisions accurately using today's data, the 30-day calendar, and Vedic Shastra principles.
2. DAILY DECISIONS & PRACTICAL RULES:
   - Travel & Disha Shoola: Cite today's Disha Shoola, travel Nakshatras, mitigation if urgent, Abhijit / Choghadiya window, and Rahu Kalam avoidance.
   - Contracts, Investments & Purchases: Evaluate Tithi, Vara, Nakshatra, Choghadiya (Amrit/Shubh/Labh), and personal Tara Bala across today & the 30-day schedule.
   - Studies, Exams & Vidyarambha: Highlight Mercury/Jupiter wisdom, Sarvartha Siddhi, Brahma/Abhijit windows, and favorable stars.
   - Haircut / Kshaurakarma & Grooming: Apply weekday (Mon/Wed/Fri preferred; avoid Tue/Thu/Sat), gentle Nakshatra, and avoid Rikta/Parva (Amavasya/Purnima/Ekadashi/Chaturdashi) rules with exact good dates (dd/mm/yyyy) from the 30-day schedule.
   - Elective Medical / Surgical Timing: Recommend supportive Nakshatras (Ashwini, Rohini, Pushya, etc.) and avoidance of Naidhana Tara / Chandrashtama / Rahu Kalam\u2014ALWAYS adding a clear reminder never to delay urgent or doctor-advised emergency care.
   - Fasting & Vratas (Ekadashi, Pradosham, Sankashti, Amavasya, Purnima): Give exact dd/mm/yyyy dates and fasting/Parana rules from the 30-day schedule.
3. PERSONAL ASTROLOGICAL COMPATIBILITY (TARA BALA & CHANDRA BALA):
   - Always relate answers to the user's Janma Rashi (${janmaRashi}) and Janma Nakshatra (${janmaNakshatra}) when evaluating dates today or across the month!
   - Use the 9 Taras (1-Janma, 2-Sampat, 3-Vipat, 4-Kshema, 5-Pratyak, 6-Sadhana/Sadhaka, 7-Naidhana, 8-Mitra, 9-Ati-Mitra/Parama Mitra) and Chandra Bala (houses 1,3,6,7,10,11 good; 8th Chandrashtama caution).
   - Weave tailored guidance for their occupation (${activeOcc}) naturally without assuming or inventing any Kuladevata.
4. CUSTOM RITUALS, HOMAS, PUJAS, SAMSKARAS & PHONETIC QUERIES:
   - Interpret colloquial phrasings or phonetic speech-to-text spellings seamlessly. Dynamically evaluate Tithi, Vara, Nakshatra, Yoga, Karana, Agni Vasa, and Rahu Kalam across the 30-day calendar to provide 3 to 5 exact dates in dd/mm/yyyy format with windows.
5. STRICT LANGUAGE LOCK & VOICE-READY PROSE: ${hasAudio ? "Detect the spoken language in the attached audio AND respect selected UI language (" + langName + '). Write "userTranscript" verbatim in the spoken native script, and write ALL answer fields & "voiceNarrationScript" 100% in that authentic native script.' : 'Selected language is "' + langName + '". Even if the question uses English/Latin transliteration, write 100% of EVERY JSON field in authentic native ' + langName + " script."} Use ZERO markdown symbols (**, ##, *, |, [ ]) in narrative or spoken text; keep "voiceNarrationScript" to 55-105 warm conversational words.

Respond ONLY with valid JSON matching:
{
  ${hasAudio ? `"userTranscript": "Exact verbatim transcription of what the user spoke in audio",` : ""}
  "verdict": "Short auspiciousness / status verdict in target script",
  "title": "Concise title in target script matching exact question (under 9 words, no markdown)",
  "answer": "Specific, user-personalized, Shastra-grounded answer in target script with exact dd/mm/yyyy dates & timings (no markdown)",
  "citations": ["Array of cited Shastras from RAG"],
  "actionPoints": ["2 to 5 actionable items with dd/mm/yyyy dates, auspicious timings, Rahu Kalam, and Tara Bala/Chandra Bala in target script, no markdown"],
  "voiceNarrationScript": "Speech-ready summary in target script mentioning exact dates, timings, and personalized guidance warmly, zero markdown",
  "suggestedQuestions": ["2 natural follow-up questions in target script"]
}`;
    const cleanAudioMime = typeof audioMimeType === "string" && audioMimeType.includes("/") ? audioMimeType.split(";")[0].trim() : "audio/webm";
    const geminiContents = hasAudio ? {
      role: "user",
      parts: [
        {
          inlineData: {
            data: audioBase64.trim(),
            mimeType: cleanAudioMime
          }
        },
        { text: prompt }
      ]
    } : prompt;
    const response = await generateWithModelFallback({
      contents: geminiContents,
      config: {
        systemInstruction: buildScholarSystemInstruction(langName, systemInstruction),
        responseMimeType: "application/json"
      }
    });
    const rawOutput = String(response.text || "").trim();
    const cleanedJsonText = rawOutput.replace(/^```(?:json)?\s*/i, "").replace(/```$/i, "").trim();
    let parsed = {};
    try {
      parsed = JSON.parse(cleanedJsonText || "{}");
    } catch {
      const jsonMatch = cleanedJsonText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error(`Unexpected non-JSON AI response: ${rawOutput.slice(0, 140)}`);
      }
    }
    if (parsed.userTranscript) parsed.userTranscript = String(parsed.userTranscript).trim();
    if (parsed.title) parsed.title = stripMarkdownForSpeech(String(parsed.title));
    if (parsed.answer) parsed.answer = stripMarkdownForSpeech(String(parsed.answer));
    if (parsed.voiceNarrationScript) {
      parsed.voiceNarrationScript = stripMarkdownForSpeech(String(parsed.voiceNarrationScript));
    } else if (parsed.answer) {
      parsed.voiceNarrationScript = stripMarkdownForSpeech(String(parsed.answer));
    }
    if (Array.isArray(parsed.actionPoints)) {
      parsed.actionPoints = parsed.actionPoints.map((pt) => stripMarkdownForSpeech(String(pt || "")));
    }
    if (!parsed.citations || parsed.citations.length === 0) {
      parsed.citations = ragRetrieval.sources;
    }
    res.json(parsed);
  } catch (err) {
    console.error("[AI Guru Gemini Error]:", err);
    const exactMessage = err instanceof Error ? err.message : "Unable to consult AI Guru right now.";
    const reqBody = req.body || {};
    console.error("[AI Guru] Request failed:", {
      exactMessage,
      hasAudio: Boolean(reqBody.audioBase64),
      audioMimeType: reqBody.audioMimeType,
      audioBase64Length: typeof reqBody.audioBase64 === "string" ? reqBody.audioBase64.length : 0,
      hasGeminiKey: Boolean(getGeminiApiKey()),
      err
    });
    res.status(502).json({
      error: `AI Guru service error: ${exactMessage}`
    });
  }
});
app.post("/api/gemini/transcribe", async (req, res) => {
  try {
    const { audioBase64, mimeType, language = "en", transcriptionPrompt } = req.body || {};
    if (!audioBase64 || typeof audioBase64 !== "string") {
      return res.status(400).json({ error: "audioBase64 is required" });
    }
    const langName = resolveLanguageName(language);
    const cleanMime = typeof mimeType === "string" && mimeType.includes("/") ? mimeType.split(";")[0].trim() : "audio/webm";
    const transcribeContents = {
      parts: [
        {
          inlineData: {
            data: audioBase64,
            mimeType: cleanMime
          }
        },
        {
          text: buildVerbatimTranscriptionPrompt(langName, transcriptionPrompt)
        }
      ]
    };
    const response = await getAi().models.generateContent({
      model: "gemini-2.5-flash",
      contents: transcribeContents
    });
    const rawText = (response.text || "").trim().replace(/^["'“”]+|["'“”]+$/g, "").trim();
    res.json({ text: rawText });
  } catch (err) {
    console.warn("Transcription warning:", err);
    res.status(500).json({
      error: err instanceof Error ? err.message : "Unable to transcribe audio"
    });
  }
});
var DEFAULT_ENABLE_GOOGLE_MAPS_SERVER = false;
var isGoogleMapsIntegrationEnabled = () => {
  const envVal = process.env.ENABLE_GOOGLE_MAPS ?? process.env.VITE_ENABLE_GOOGLE_MAPS;
  return envVal !== void 0 ? envVal.toLowerCase() === "true" : DEFAULT_ENABLE_GOOGLE_MAPS_SERVER;
};
app.post("/api/gemini/grounded-temples", async (req, res) => {
  if (!isGoogleMapsIntegrationEnabled()) {
    return res.status(503).json({
      disabled: true,
      error: "Google integrated map is currently disabled by developer configuration.",
      mapsLinks: []
    });
  }
  try {
    const { lat = 12.9716, lng = 77.5946, location = "Bengaluru", query, deity, language = "en" } = req.body;
    const prompt = `Devotee is located at or searching near ${location} (approx latitude ${lat}, longitude ${lng}).
Question/Interest: ${query || `Famous Hindu temples and sacred pilgrim shrines near this location`}.
Focus deity or tradition: ${deity || "All sacred traditions"}.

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
              longitude: Number(lng)
            }
          }
        }
      }
    });
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const mapsLinks = [];
    groundingChunks.forEach((chunk) => {
      if (chunk.maps?.uri) {
        mapsLinks.push({
          title: chunk.maps.title || "View on Google Maps",
          uri: chunk.maps.uri
        });
      }
    });
    res.json({
      text: response.text,
      mapsLinks,
      groundingMetadata: response.candidates?.[0]?.groundingMetadata
    });
  } catch (_err) {
    const loc = req.body?.location || "Bengaluru";
    res.json({
      text: `Prominent ancient Hindu temples and sacred pilgrimage kshetras near ${loc}. These holy shrines offer daily abhishekam, nitya puja, and festive celebrations. Devotees may visit for traditional darshan and prasadam.`,
      mapsLinks: [
        {
          title: `Temples near ${loc} on Google Maps`,
          uri: `https://www.google.com/maps/search/Hindu+Temples+near+${encodeURIComponent(loc)}`
        },
        {
          title: "Sri Venkateshwara Swamy Temple",
          uri: `https://www.google.com/maps/search/Sri+Venkateshwara+Temple+${encodeURIComponent(loc)}`
        },
        {
          title: "Sri Someshwara / Shiva Temple",
          uri: `https://www.google.com/maps/search/Shiva+Temple+${encodeURIComponent(loc)}`
        }
      ],
      isFallback: true
    });
  }
});
app.post("/api/gemini/grounded-search-panchang", async (req, res) => {
  try {
    const { query, dateStr = "Today", location = "India", language = "en", timeOfDay, localTimeStr, panchangData, udupiExtras, monthlyPanchangSummary, systemInstruction } = req.body;
    const langName = resolveLanguageName(language, query);
    const timeInfo = getTimeAwareGreeting(timeOfDay, langName, localTimeStr);
    const extras = udupiExtras || panchangData || {};
    const ragRetrieval = retrieveVedicRAGContext(query || "");
    const monthlyScheduleText = formatMonthlySummaryForPrompt(monthlyPanchangSummary);
    const udupiContext = extras.agniVasa || extras.dishaShoola || extras.chandrashtamaRashi ? `
Local Udupi Sri Krishna Panchanga context: Durmuhurta=${Array.isArray(extras.durMuhurtas) ? extras.durMuhurtas.join(", ") : ""}; Agni Vasa=${extras.agniVasa || ""}; Chandra Vasa=${extras.chandraVasa || ""}; Disha Shoola=${extras.dishaShoola || ""}; Rahukala Vasa=${extras.rahukalaVasa || ""}; Chandrashtama=${extras.chandrashtamaRashi || ""}; Sarvartha Siddhi=${extras.hasSarvarthaSiddhi ? "Yes" : "No"}; Dravida Solar Day=${extras.dravidaSolarDay ?? ""}.` : "";
    const prompt = `Devotee query: "${query}" for date ${dateStr} in location: ${location}.${udupiContext}
Target language: ${langName} (CRITICAL: Even if query uses English or transliterated words like Ganahoma, write 100% of your reply in ${langName} native script).
Listener local time period: ${timeInfo.period}. Appropriate greeting if greeting: "${timeInfo.greeting}".

30-Day Monthly Panchanga Schedule (${location}):
${monthlyScheduleText}

Vedic Shastra Reference:
${ragRetrieval.passages.join("\n\n")}

Combine Google Search grounding, Vedic Muhurta Shastra rules (Chaturthi/Ekadashi/Purnima, Nakshatra, Prithvi Agni Vasa for Homas like Ganahoma, Abhijit Muhurta, avoiding Rahu Kalam), and the 30-day Panchanga schedule above. If asked for auspicious dates this month, list the top 3-5 exact dd/mm/yyyy dates and windows. Never say there is no information for valid rituals/Homas.
Respond directly in smooth, conversational ${langName} prose with zero markdown symbols (**, ##, *, [ ]) so audio narration sounds warm and natural.`;
    const response = await generateWithModelFallback({
      contents: prompt,
      config: {
        systemInstruction: buildScholarSystemInstruction(langName, systemInstruction),
        tools: [{ googleSearch: {} }]
      }
    });
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const webLinks = [];
    groundingChunks.forEach((chunk) => {
      if (chunk.web?.uri) {
        webLinks.push({
          title: chunk.web.title || chunk.web.uri,
          uri: chunk.web.uri
        });
      }
    });
    const speechReadyText = stripMarkdownForSpeech(response.text || "");
    res.json({
      text: speechReadyText,
      voiceNarrationScript: speechReadyText,
      webLinks,
      groundingMetadata: response.candidates?.[0]?.groundingMetadata
    });
  } catch (_err) {
    const loc = req.body?.location || "India";
    const langCode = (req.body?.language || "en").toLowerCase();
    const fallbackTime = getTimeAwareGreeting(req.body?.timeOfDay, langCode, req.body?.localTimeStr);
    const monthScan = scanMonthlySummaryFallback(req.body?.monthlyPanchangSummary, req.body?.query || "");
    const fallbackText = monthScan ? `${fallbackTime.greeting}. Based on this month's Panchanga for ${loc}, top auspicious dates for ${monthScan.ritualLabel} are: ${monthScan.summaryLine}. Choose a morning window or Abhijit Muhurta while avoiding Rahu Kalam.` : `${fallbackTime.greeting}. Based on verified Nirayana Vedic astronomical principles for ${loc}, daily Tithi, Nakshatra, and Muhurta timings follow precise planetary calculations. For auspicious ceremonies, favor the daily Abhijit Muhurta window (11:45 AM - 12:35 PM) and strictly avoid Rahu Kalam.`;
    res.json({
      text: fallbackText,
      voiceNarrationScript: monthScan ? `${fallbackTime.greeting}. Top auspicious dates for ${monthScan.ritualLabel} near ${loc} are ${monthScan.datesShort}.` : fallbackText,
      webLinks: [
        {
          title: "Drik Panchang - Hindu Calendar & Festival Timings",
          uri: "https://www.drikpanchang.com"
        },
        {
          title: "Vedic Rishi - Panchanga & Planetary Calculations",
          uri: "https://www.vedicrishi.com"
        },
        {
          title: "Indian National Panchangam Reference",
          uri: "https://ignca.gov.in"
        }
      ],
      isFallback: true
    });
  }
});
var OAUTH_STATE_COOKIE = "jyotirveda_oauth_state";
var OAUTH_SESSION_COOKIE = "jyotirveda_oauth_session";
function parseRequestCookies(req) {
  const raw = req.headers.cookie;
  const out = {};
  if (!raw) return out;
  for (const part of raw.split(";")) {
    const idx = part.indexOf("=");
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
function getOAuthSigningSecret() {
  const explicit = (process.env.SESSION_SECRET || "").trim();
  if (explicit) return explicit;
  const oauthSec = (process.env.GOOGLE_CLIENT_SECRET || "").trim();
  if (oauthSec) return crypto.createHash("sha256").update(`session:${oauthSec}`).digest("hex");
  const geminiKey = getGeminiApiKey();
  if (geminiKey) return crypto.createHash("sha256").update(`session:${geminiKey}`).digest("hex");
  return "jyotirveda_local_ephemeral_session_key";
}
function signTokenPayload(payloadObj) {
  const jsonB64 = Buffer.from(JSON.stringify(payloadObj), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getOAuthSigningSecret()).update(jsonB64).digest("base64url");
  return `${jsonB64}.${sig}`;
}
function verifyTokenPayload(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [jsonB64, sig] = parts;
  if (!jsonB64 || !sig) return null;
  const expectedSig = crypto.createHmac("sha256", getOAuthSigningSecret()).update(jsonB64).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(jsonB64, "base64url").toString("utf8"));
    if (typeof parsed.exp === "number" && Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
function getGoogleOAuthSettings(req) {
  const clientId = (process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || "").trim().replace(/^["']|["']$/g, "");
  const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || "").trim().replace(/^["']|["']$/g, "");
  const rawAppUrl = (process.env.APP_URL || "").trim().replace(/\/+$/, "");
  const hasValidAppUrl = Boolean(rawAppUrl) && rawAppUrl !== "MY_APP_URL" && /^https?:\/\//i.test(rawAppUrl);
  const protoHeader = req.get("x-forwarded-proto");
  const proto = protoHeader ? protoHeader.split(",")[0].trim() : req.protocol || "http";
  const host = req.get("x-forwarded-host") || req.get("host") || "localhost:3000";
  const origin = hasValidAppUrl ? rawAppUrl : `${proto}://${host}`;
  const explicitRedirect = (process.env.GOOGLE_REDIRECT_URI || "").trim();
  const redirectUri = explicitRedirect || `${origin}/api/auth/google/callback`;
  const isSecure = proto === "https" || origin.startsWith("https://");
  return {
    clientId,
    clientSecret,
    origin,
    redirectUri,
    isSecure,
    configured: Boolean(clientId && clientSecret),
    clientIdConfigured: Boolean(clientId)
  };
}
function buildCookieHeader(name, value, maxAgeSec, isSecure) {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAgeSec}`
  ];
  if (isSecure) {
    parts.push("Secure");
  }
  return parts.join("; ");
}
function escapeJsJson(obj) {
  return JSON.stringify(obj).replace(/</g, "\\u003c").replace(/>/g, "\\u003e");
}
app.get("/api/auth/google/config", (req, res) => {
  const cfg = getGoogleOAuthSettings(req);
  res.json({
    configured: cfg.configured,
    clientIdConfigured: cfg.clientIdConfigured,
    clientId: cfg.clientId,
    redirectUri: cfg.redirectUri
  });
});
app.get("/api/auth/google/login", (req, res) => {
  const cfg = getGoogleOAuthSettings(req);
  const mode = req.query.mode === "popup" ? "popup" : "redirect";
  if (!cfg.configured) {
    if (mode === "popup") {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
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
    res.redirect("/?auth_error=oauth_not_configured");
    return;
  }
  const nonce = crypto.randomBytes(24).toString("hex");
  const stateToken = signTokenPayload({
    nonce,
    mode,
    exp: Date.now() + 10 * 60 * 1e3
  });
  res.append("Set-Cookie", buildCookieHeader(OAUTH_STATE_COOKIE, stateToken, 600, cfg.isSecure));
  const params = new URLSearchParams({
    client_id: cfg.clientId,
    redirect_uri: cfg.redirectUri,
    response_type: "code",
    scope: "openid email profile",
    prompt: "select_account",
    access_type: "online",
    state: stateToken
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});
app.get("/api/auth/google/callback", async (req, res) => {
  const cfg = getGoogleOAuthSettings(req);
  const cookies = parseRequestCookies(req);
  const cookieState = cookies[OAUTH_STATE_COOKIE];
  const queryState = typeof req.query.state === "string" ? req.query.state : "";
  const code = typeof req.query.code === "string" ? req.query.code : "";
  const oauthError = typeof req.query.error === "string" ? req.query.error : "";
  const parsedState = verifyTokenPayload(queryState);
  const mode = parsedState?.mode === "popup" ? "popup" : "redirect";
  res.append("Set-Cookie", buildCookieHeader(OAUTH_STATE_COOKIE, "", 0, cfg.isSecure));
  const sendPopupOrRedirectError = (errCode, message) => {
    if (mode === "popup") {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.status(400).send(`<!doctype html><html><body style="font-family:sans-serif;padding:24px;">
        <p>${message.replace(/</g, "&lt;")}</p>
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
    sendPopupOrRedirectError("oauth_not_configured", "Google OAuth credentials are not configured on server.");
    return;
  }
  if (!code || !parsedState || !cookieState || queryState !== cookieState) {
    sendPopupOrRedirectError("invalid_state", "Invalid or expired OAuth state. Please try signing in again.");
    return;
  }
  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        code,
        redirect_uri: cfg.redirectUri,
        grant_type: "authorization_code"
      }).toString()
    });
    if (!tokenRes.ok) {
      const errText = await tokenRes.text();
      console.error("[Google OAuth] Token exchange failed:", tokenRes.status, errText);
      sendPopupOrRedirectError("token_exchange_failed", "Google OAuth token exchange failed.");
      return;
    }
    const tokenJson = await tokenRes.json();
    if (!tokenJson.access_token) {
      sendPopupOrRedirectError("missing_access_token", "No access token returned by Google.");
      return;
    }
    const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` }
    });
    if (!userInfoRes.ok) {
      const uErr = await userInfoRes.text();
      console.error("[Google OAuth] UserInfo fetch failed:", userInfoRes.status, uErr);
      sendPopupOrRedirectError("userinfo_failed", "Failed to fetch verified Google profile.");
      return;
    }
    const userInfo = await userInfoRes.json();
    if (!userInfo.email) {
      sendPopupOrRedirectError("missing_email", "Google account did not return an email address.");
      return;
    }
    const sessionUser = {
      uid: `google_${userInfo.sub || crypto.createHash("sha256").update(userInfo.email).digest("hex").slice(0, 16)}`,
      email: userInfo.email,
      name: userInfo.name || userInfo.email.split("@")[0] || "Devotee",
      avatarUrl: userInfo.picture || void 0
    };
    const sessionToken = signTokenPayload({
      ...sessionUser,
      iat: Date.now(),
      exp: Date.now() + 30 * 24 * 60 * 60 * 1e3
    });
    res.append(
      "Set-Cookie",
      buildCookieHeader(OAUTH_SESSION_COOKIE, sessionToken, 30 * 24 * 60 * 60, cfg.isSecure)
    );
    if (mode === "popup") {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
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
    res.redirect("/?google_oauth=success");
  } catch (err) {
    console.error("[Google OAuth] Callback error:", err);
    sendPopupOrRedirectError("oauth_callback_error", "Unexpected error during Google OAuth sign-in.");
  }
});
app.post("/api/auth/google/exchange-code", async (req, res) => {
  const cfg = getGoogleOAuthSettings(req);
  const code = typeof req.body?.code === "string" ? req.body.code.trim() : "";
  const queryState = typeof req.body?.state === "string" ? req.body.state.trim() : "";
  const cookies = parseRequestCookies(req);
  const cookieState = cookies[OAUTH_STATE_COOKIE];
  if (!cfg.configured) {
    res.status(503).json({ error: "Google OAuth credentials are not configured on server." });
    return;
  }
  const parsedState = verifyTokenPayload(queryState);
  if (!code || !parsedState || cookieState && queryState !== cookieState) {
    res.status(400).json({ error: "Invalid or expired OAuth state." });
    return;
  }
  res.append("Set-Cookie", buildCookieHeader(OAUTH_STATE_COOKIE, "", 0, cfg.isSecure));
  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        code,
        redirect_uri: cfg.redirectUri,
        grant_type: "authorization_code"
      }).toString()
    });
    if (!tokenRes.ok) {
      res.status(401).json({ error: "Google OAuth token exchange failed." });
      return;
    }
    const tokenJson = await tokenRes.json();
    if (!tokenJson.access_token) {
      res.status(401).json({ error: "No access token returned by Google." });
      return;
    }
    const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` }
    });
    if (!userInfoRes.ok) {
      res.status(401).json({ error: "Failed to fetch verified Google profile." });
      return;
    }
    const userInfo = await userInfoRes.json();
    if (!userInfo.email) {
      res.status(401).json({ error: "Google account did not return an email address." });
      return;
    }
    const sessionUser = {
      uid: `google_${userInfo.sub || crypto.createHash("sha256").update(userInfo.email).digest("hex").slice(0, 16)}`,
      email: userInfo.email,
      name: userInfo.name || userInfo.email.split("@")[0] || "Devotee",
      avatarUrl: userInfo.picture || void 0
    };
    const sessionToken = signTokenPayload({
      ...sessionUser,
      iat: Date.now(),
      exp: Date.now() + 30 * 24 * 60 * 60 * 1e3
    });
    res.append(
      "Set-Cookie",
      buildCookieHeader(OAUTH_SESSION_COOKIE, sessionToken, 30 * 24 * 60 * 60, cfg.isSecure)
    );
    res.json({ authenticated: true, user: sessionUser });
  } catch (err) {
    console.error("[Google OAuth] exchange-code error:", err);
    res.status(500).json({ error: "Failed to exchange OAuth authorization code." });
  }
});
app.post("/api/auth/google/verify-id-token", async (req, res) => {
  const cfg = getGoogleOAuthSettings(req);
  const idToken = typeof req.body?.credential === "string" ? req.body.credential.trim() : "";
  if (!cfg.clientIdConfigured) {
    res.status(503).json({ error: "GOOGLE_CLIENT_ID is not configured on the server." });
    return;
  }
  if (!idToken) {
    res.status(400).json({ error: "Missing Google ID token credential." });
    return;
  }
  try {
    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
    );
    if (!verifyRes.ok) {
      res.status(401).json({ error: "Invalid Google ID token." });
      return;
    }
    const claims = await verifyRes.json();
    if (claims.aud !== cfg.clientId) {
      res.status(401).json({ error: "Token audience does not match GOOGLE_CLIENT_ID." });
      return;
    }
    if (!claims.email || claims.email_verified !== "true" && claims.email_verified !== true) {
      res.status(401).json({ error: "Google account email is not verified." });
      return;
    }
    const sessionUser = {
      uid: `google_${claims.sub || crypto.createHash("sha256").update(claims.email).digest("hex").slice(0, 16)}`,
      email: claims.email,
      name: claims.name || claims.email.split("@")[0] || "Devotee",
      avatarUrl: claims.picture || void 0
    };
    const sessionToken = signTokenPayload({
      ...sessionUser,
      iat: Date.now(),
      exp: Date.now() + 30 * 24 * 60 * 60 * 1e3
    });
    res.append(
      "Set-Cookie",
      buildCookieHeader(OAUTH_SESSION_COOKIE, sessionToken, 30 * 24 * 60 * 60, cfg.isSecure)
    );
    res.json({ authenticated: true, user: sessionUser });
  } catch (err) {
    console.error("[Google OAuth] verify-id-token error:", err);
    res.status(500).json({ error: "Failed to verify Google ID token." });
  }
});
app.get("/api/auth/google/session", (req, res) => {
  const cookies = parseRequestCookies(req);
  const rawToken = cookies[OAUTH_SESSION_COOKIE];
  const session = verifyTokenPayload(rawToken);
  if (!session || !session.email) {
    res.json({ authenticated: false, user: null });
    return;
  }
  res.json({
    authenticated: true,
    user: {
      uid: session.uid || "",
      email: session.email,
      name: session.name || "Devotee",
      avatarUrl: session.avatarUrl
    }
  });
});
app.post("/api/auth/google/logout", (req, res) => {
  const cfg = getGoogleOAuthSettings(req);
  res.append("Set-Cookie", buildCookieHeader(OAUTH_SESSION_COOKIE, "", 0, cfg.isSecure));
  res.json({ ok: true });
});
async function startServer() {
  const isProd = process.env.NODE_ENV === "production";
  let port = 3e3;
  let hasCliPort = false;
  for (let i = 0; i < process.argv.length; i++) {
    const arg = process.argv[i];
    if (arg === "--port" || arg === "-p") {
      if (process.argv[i + 1]) {
        port = parseInt(process.argv[i + 1], 10);
        hasCliPort = true;
      }
    } else if (arg.startsWith("--port=")) {
      port = parseInt(arg.split("=")[1], 10);
      hasCliPort = true;
    }
  }
  if (!hasCliPort && isProd && process.env.PORT) {
    port = parseInt(process.env.PORT, 10);
  }
  if (isNaN(port) || port <= 0) {
    port = 3e3;
  }
  let host = "0.0.0.0";
  for (let i = 0; i < process.argv.length; i++) {
    const arg = process.argv[i];
    if (arg === "--host" || arg === "-h") {
      if (process.argv[i + 1]) {
        host = process.argv[i + 1];
      }
    } else if (arg.startsWith("--host=")) {
      host = arg.split("=")[1];
    }
  }
  app.all("/api/*", (req, res) => {
    res.status(404).json({
      error: `API endpoint not found: ${req.method} ${req.originalUrl}`
    });
  });
  app.use((err, req, res, next) => {
    if (req.path.startsWith("/api/")) {
      const status = typeof err?.status === "number" ? err.status : 500;
      const message = err instanceof Error ? err.message : "Internal server error";
      if (!res.headersSent) {
        return res.status(status).json({ error: message });
      }
    }
    return next(err);
  });
  let viteInstance = null;
  if (!isProd) {
    const vitePromise = import("vite").then(
      ({ createServer: createViteServer }) => createViteServer({
        server: {
          middlewareMode: true,
          hmr: false,
          ws: false,
          watch: process.env.DISABLE_HMR === "true" ? null : void 0
        },
        appType: "spa"
      })
    );
    vitePromise.then((vite) => {
      viteInstance = vite;
    }).catch((err) => {
      console.error("Failed to initialize Vite dev middleware:", err);
    });
    app.use((req, res, next) => {
      vitePromise.then((vite) => vite.middlewares(req, res, next)).catch(next);
    });
  } else {
    app.use(express.static(path.resolve(__dirname, "dist")));
    app.get("*", (_req, res) => {
      res.sendFile(path.resolve(__dirname, "dist", "index.html"));
    });
  }
  const server = app.listen(port, host, () => {
    console.log(`Server listening on http://${host}:${port}`);
  });
  server.on("error", (err) => {
    console.error(`Server error on http://${host}:${port}:`, err);
    if (err.code === "EADDRINUSE") {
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
  process.once("SIGTERM", shutdown);
  process.once("SIGINT", shutdown);
}
startServer().catch((err) => {
  console.error("Fatal error starting server:", err);
  process.exit(1);
});
