import { PanchangaDay } from '../types/panchanga';
import {
  SupportedLanguage,
  getLocalizedTithiName,
  getLocalizedNakshatraName,
} from './translations';
import { getTimeOfDayPeriod, getLocalizedTimeOfDayGreeting } from './timeOfDayGreeting';

export interface LocalAudioScript {
  sankalpaIntro: string;
  dailyNarration: string;
  summaryText: string;
  recommendedPuja: string;
}

function formatClockPart(part: string, lang: SupportedLanguage): string {
  const m = part.trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!m) return part.trim();
  const h = parseInt(m[1], 10);
  const min = parseInt(m[2], 10);
  const period = (m[3] || '').toUpperCase();

  if (lang === 'kn') {
    const pLabel = period === 'AM' ? 'ಬೆಳಿಗ್ಗೆ ' : period === 'PM' ? (h < 4 ? 'ಮಧ್ಯಾಹ್ನ ' : 'ಸಂಜೆ ') : '';
    return min === 0 ? `${pLabel}${h} ಗಂಟೆ` : `${pLabel}${h} ಗಂಟೆ ${min} ನಿಮಿಷ`;
  }
  if (lang === 'hi') {
    const pLabel = period === 'AM' ? 'सुबह ' : period === 'PM' ? (h < 4 ? 'दोपहर ' : 'शाम ') : '';
    return min === 0 ? `${pLabel}${h} बजे` : `${pLabel}${h} बजकर ${min} मिनट`;
  }
  if (lang === 'te') {
    const pLabel = period === 'AM' ? 'ఉదయం ' : period === 'PM' ? (h < 4 ? 'మధ్యాహ్నం ' : 'సాయంత్రం ') : '';
    return min === 0 ? `${pLabel}${h} గంటలకు` : `${pLabel}${h} గంటల ${min} నిమిషాలకు`;
  }
  if (lang === 'ta') {
    const pLabel = period === 'AM' ? 'காலை ' : period === 'PM' ? (h < 4 ? 'மதியம் ' : 'மாலை ') : '';
    return min === 0 ? `${pLabel}${h} மணி` : `${pLabel}${h} மணி ${min} நிமிடம்`;
  }
  if (lang === 'ml') {
    const pLabel = period === 'AM' ? 'രാവിലെ ' : period === 'PM' ? (h < 4 ? 'ഉച്ചയ്ക്ക് ' : 'വൈകുന്നേരം ') : '';
    return min === 0 ? `${pLabel}${h} മണി` : `${pLabel}${h}:${String(min).padStart(2, '0')} ${period}`.trim();
  }
  return part.trim();
}

function humanizeTimeRange(range: string, lang: SupportedLanguage): string {
  const cleaned = String(range || '').trim();
  if (!cleaned) return '';
  const connector =
    lang === 'kn' ? ' ರಿಂದ ' :
    lang === 'te' ? ' నుండి ' :
    lang === 'ml' ? ' മുതൽ ' :
    lang === 'hi' ? ' से ' :
    lang === 'ta' ? ' முதல் ' :
    lang === 'sa' ? ' तः ' :
    ' to ';
  const parts = cleaned.split(/\s*[-–—]\s*/);
  if (parts.length === 2) {
    return `${formatClockPart(parts[0], lang)}${connector}${formatClockPart(parts[1], lang)}`;
  }
  return cleaned.replace(/\s*[-–—]\s*/g, connector);
}

/**
 * Builds a warm, friend-like conversational Panchanga narration script (not a stiff bot reading fields as-is)
 * tailored to each language's natural everyday spoken cadence.
 */
export function buildPanchangaNarrationScript(
  day: PanchangaDay,
  lang: SupportedLanguage
): LocalAudioScript {
  const tithiName = getLocalizedTithiName(day.tithi.name, lang);
  const nakshatraName = getLocalizedNakshatraName(day.nakshatra.name, lang);
  const abhijit = humanizeTimeRange(day.shubhaTimings.abhijit, lang);
  const rahu = humanizeTimeRange(day.ashubhaTimings.rahuKalam, lang);
  const specialEvent = day.specialEvents?.[0]?.title;
  const timeOfDay = getTimeOfDayPeriod();
  const greeting = getLocalizedTimeOfDayGreeting(lang);

  if (lang === 'kn') {
    const eventNote = specialEvent ? ` ಇಂದು ${specialEvent} ವಿಶೇಷವಿದೆ.` : '';
    const introByPeriod =
      timeOfDay === 'morning'
        ? `${greeting}, ಇಂದಿನ ದಿನ ಶುಭವಾಗಿರಲಿ.`
        : timeOfDay === 'afternoon'
          ? `${greeting}, ಈ ಮಧ್ಯಾಹ್ನ ಶಾಂತಿಯಿಂದ ಕೂಡಿರಲಿ.`
          : timeOfDay === 'evening'
            ? `${greeting}, ಈ ಸಂಜೆ ನೆಮ್ಮದಿ ತರಲಿ.`
            : `${greeting}, ಪ್ರಶಾಂತ ರಾತ್ರಿಯಲ್ಲಿ ಸುಖ ವಿಶ್ರಾಂತಿ ಸಿಗಲಿ.`;
    return {
      sankalpaIntro: introByPeriod,
      dailyNarration: `ಇಂದು ${tithiName} ತಿಥಿ ಮತ್ತು ${nakshatraName} ನಕ್ಷತ್ರವಿದೆ.${eventNote} ಅಭಿಜಿತ್ ಮುಹೂರ್ತ ${abhijit} ಶುಭವಾಗಿದೆ, ರಾಹುಕಾಲ ${rahu} ತಪ್ಪಿಸಿ.`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja:
        timeOfDay === 'night'
          ? 'ಮಲಗುವ ಮುನ್ನ ಇಷ್ಟದೈವದ ಸ್ಮರಣೆ ಮಾಡಿ ಪ್ರಶಾಂತ ಮನಸ್ಸಿನಿಂದ ವಿಶ್ರಮಿಸಿ.'
          : 'ಸಂಜೆ ಸ್ವಲ್ಪ ಸಮಯ ತೆಗೆದುಕೊಂಡು ಮನೆಯ ದೇವರಿಗೆ ತುಪ್ಪದ ದೀಪ ಹಚ್ಚಿ, ಮನಸ್ಸು ಹಗುರಾಗುತ್ತದೆ.',
    };
  }
  if (lang === 'hi') {
    const eventNote = specialEvent ? ` आज ${specialEvent} का विशेष योग भी है।` : '';
    const introByPeriod =
      timeOfDay === 'morning'
        ? `${greeting}, आपका आज का दिन मंगलमय हो।`
        : timeOfDay === 'afternoon'
          ? `${greeting}, आपकी दोपहर शांत एवं सकारात्मक रहे।`
          : timeOfDay === 'evening'
            ? `${greeting}, यह संध्या आपके मन में शांति लाए।`
            : `${greeting}, इस शांत रात्रि में सुखद विश्राम मिले।`;
    return {
      sankalpaIntro: introByPeriod,
      dailyNarration: `आज ${tithiName} तिथि और ${nakshatraName} नक्षत्र है।${eventNote} शुभ अभिजित मुहूर्त ${abhijit} है, और राहुकाल ${rahu} में नए निर्णय टालें।`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja:
        timeOfDay === 'night'
          ? 'शयन से पहले कुछ क्षण शांत मन से ईश्वर का स्मरण कर विश्राम करें।'
          : 'शाम को प्यार से घी का एक छोटा दीपक जलाकर मन शांत करें।',
    };
  }
  if (lang === 'ml') {
    const eventNote = specialEvent ? ` ഇന്ന് ${specialEvent} വിശേഷവും ഉണ്ട്.` : '';
    const introByPeriod =
      timeOfDay === 'morning'
        ? `${greeting}, ഇന്നത്തെ ദിവസം ശുഭമാകട്ടെ.`
        : timeOfDay === 'afternoon'
          ? `${greeting}, ഈ ഉച്ചനേരം മനസ്സമാധാനം നൽകട്ടെ.`
          : timeOfDay === 'evening'
            ? `${greeting}, ഈ സായാഹ്നം ശാന്തിയും സന്തോഷവും പകരട്ടെ.`
            : `${greeting}, ഈ രാത്രിയിൽ സുഖനിദ്രയും മനസ്സമാധാനവും നേരുന്നു.`;
    return {
      sankalpaIntro: introByPeriod,
      dailyNarration: `ഇന്ന് ${tithiName} തിഥിയും ${nakshatraName} നക്ഷത്രവുമാണ്.${eventNote} അഭിജിത്ത് മുഹൂർത്തം ${abhijit} ഉത്തമമാണ്; രാഹുകാലം ${rahu} ഒഴിവാക്കുക.`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja:
        timeOfDay === 'night'
          ? 'ഉറങ്ങുന്നതിന് മുൻപ് അല്പനേരം പ്രാർത്ഥിച്ച് ശാന്തമായി വിശ്രമിക്കുക.'
          : 'വൈകുന്നേരം സമാധാനമായി ഒരു നെയ് വിളക്ക് തെളിയിച്ച് അല്പനേരം പ്രാർത്ഥിക്കാം.',
    };
  }
  if (lang === 'te') {
    const eventNote = specialEvent ? ` ఈరోజు ${specialEvent} విశేషం కూడా ఉంది.` : '';
    const introByPeriod =
      timeOfDay === 'morning'
        ? `${greeting}, ఈరోజు మీకు శుభప్రదంగా మొదలవ్వాలి.`
        : timeOfDay === 'afternoon'
          ? `${greeting}, ఈ మధ్యాహ్న వేళ మీకు ప్రశాంతతనివ్వాలి.`
          : timeOfDay === 'evening'
            ? `${greeting}, ఈ సాయంత్రం మీ మనసుకు నెమ్మదినివ్వాలి.`
            : `${greeting}, ఈ రాత్రి హాయిగా విశ్రాంతి తీసుకోండి.`;
    return {
      sankalpaIntro: introByPeriod,
      dailyNarration: `నేడు ${tithiName} తిథి మరియు ${nakshatraName} నక్షత్రం ఉంది.${eventNote} అభిజిత్ ముహూర్తం ${abhijit} శుభప్రదం, రాహుకాలం ${rahu} వదిలేయండి.`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja:
        timeOfDay === 'night'
          ? 'నిద్రకు ముందు కాసేపు దైవాన్ని తలుచుకుని ప్రశాంతంగా విశ్రమించండి.'
          : 'సాయంత్రం ఇంట్లో చక్కగా నేతి దీపం వెలిగించి, కాసేపు ప్రశాంతంగా దైవాన్ని తలుచుకోండి.',
    };
  }
  if (lang === 'ta') {
    const eventNote = specialEvent ? ` இன்று ${specialEvent} சிறப்பும் உள்ளது.` : '';
    const introByPeriod =
      timeOfDay === 'morning'
        ? `${greeting}, இன்றைய நாள் இனிமையாக அமையட்டும்.`
        : timeOfDay === 'afternoon'
          ? `${greeting}, இந்த மதியம் மன அமைதி தரட்டும்.`
          : timeOfDay === 'evening'
            ? `${greeting}, இந்த மாலைப் பொழுது நிம்மதி தரட்டும்.`
            : `${greeting}, இந்த அமைதியான இரவில் நிம்மதியான ஓய்வு கிடைக்கட்டும்.`;
    return {
      sankalpaIntro: introByPeriod,
      dailyNarration: `இன்று ${tithiName} திதியும் ${nakshatraName} நட்சத்திரமும் உள்ளது.${eventNote} அபிஜித் முகூர்த்தம் ${abhijit} சிறந்தது; இராகு காலம் ${rahu} தவிர்க்கவும்.`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja:
        timeOfDay === 'night'
          ? 'தூங்குவதற்கு முன் அமைதியாக இறைவனை நினைத்து நன்றி சொல்லுங்கள்.'
          : 'மாலையில் அமைதியாக ஒரு நெய் விளக்கேற்றி இறைவனைப் பிரார்த்தியுங்கள்.',
    };
  }
  if (lang === 'sa') {
    const eventNote = specialEvent ? ` अद्य ${specialEvent} विशेषोऽपि वर्तते।` : '';
    const introByPeriod =
      timeOfDay === 'morning'
        ? `${greeting} मित्र, अद्यतनं दिनं शुभं भवतु।`
        : timeOfDay === 'afternoon'
          ? `${greeting} मित्र, अद्यतनः मध्याह्नः शान्तिदः भवतु।`
          : timeOfDay === 'evening'
            ? `${greeting} मित्र, इयं सन्ध्या सुखदा भवतु।`
            : `${greeting} मित्र, इयं रात्रिः शान्तविश्रामं ददातु।`;
    return {
      sankalpaIntro: introByPeriod,
      dailyNarration: `अद्य ${tithiName} तिथिः ${nakshatraName} नक्षत्रं च स्तः।${eventNote} अभिजित्मुहूर्तः ${abhijit} शुभः अस्ति, राहुकालं ${rahu} वर्जयतु।`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja:
        timeOfDay === 'night'
          ? 'शयनात् पूर्वं मनसि भगवन्तं स्मृत्वा शान्तिम् अनुभवतु।'
          : 'सायङ्काले स्नेहेन एकं घृतदीपं प्रज्वाल्य मनसः शान्तिम् अनुभवतु।',
    };
  }
  const eventNote = specialEvent ? ` Today also observes ${specialEvent}.` : '';
  const introEn =
    timeOfDay === 'morning'
      ? `${greeting}, my friend.`
      : timeOfDay === 'afternoon'
        ? `${greeting}, my friend.`
        : timeOfDay === 'evening'
          ? `${greeting}, my friend.`
          : `${greeting}, my friend.`;
  return {
    sankalpaIntro: introEn,
    dailyNarration: `Today features ${tithiName} and ${nakshatraName} Nakshatra.${eventNote} Abhijit Muhurta is ${abhijit}, while Rahu Kalam is ${rahu}.`,
    summaryText: `${tithiName} • ${nakshatraName}`,
    recommendedPuja:
      timeOfDay === 'night'
        ? 'Pause for a quiet minute of gratitude before resting tonight.'
        : 'Take a quiet minute this evening to light a small ghee lamp and unwind.',
  };
}

export function buildPanchangaSpokenText(
  day: PanchangaDay,
  lang: SupportedLanguage
): string {
  const script = buildPanchangaNarrationScript(day, lang);
  return `${script.sankalpaIntro} ${script.dailyNarration}`;
}
