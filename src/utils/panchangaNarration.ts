import { PanchangaDay } from '../types/panchanga';
import {
  SupportedLanguage,
  getLocalizedTithiName,
  getLocalizedNakshatraName,
} from './translations';

export interface LocalAudioScript {
  sankalpaIntro: string;
  dailyNarration: string;
  summaryText: string;
  recommendedPuja: string;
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

  if (lang === 'kn') {
    const eventNote = specialEvent ? ` ಇಂದು ${specialEvent} ವಿಶೇಷ ಕೂಡ ಇದೆ.` : '';
    return {
      sankalpaIntro: 'ನಮಸ್ಕಾರ, ಇವತ್ತಿನ ದಿನ ನಿಮಗೆ ತುಂಬಾ ಚೆನ್ನಾಗಿ ಶುರುವಾಗಲಿ.',
      dailyNarration: `ನೋಡಿ, ಇವತ್ತು ${tithiName} ತಿಥಿ ಮತ್ತು ${nakshatraName} ನಕ್ಷತ್ರ ಇರುವುದರಿಂದ ಮನಸ್ಸಿಗೆ ಒಂದು ಒಳ್ಳೆಯ ಸಮಾಧಾನ ಇರುತ್ತದೆ.${eventNote} ಏನಾದರೂ ಮುಖ್ಯವಾದ ಕೆಲಸ ಶುರು ಮಾಡಬೇಕಿದ್ದರೆ, ಮಧ್ಯಾಹ್ನ ${abhijit} ನಡುವಿನ ಅಭಿಜಿತ್ ಮುಹೂರ್ತ ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ, ಆಗ ಮಾಡಿಕೊಳ್ಳಿ. ಆಮೇಲೆ ${rahu} ವರೆಗೆ ರಾಹುಕಾಲ ಇರುತ್ತದೆ, ಆ ಸಮಯದಲ್ಲಿ ದೊಡ್ಡ ನಿರ್ಧಾರಗಳನ್ನೆಲ್ಲಾ ಸ್ವಲ್ಪ ಬದಿಗಿಟ್ಟು ಆರಾಮಾಗಿರಿ.`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja: 'ಸಂಜೆ ಸ್ವಲ್ಪ ಸಮಯ ತೆಗೆದುಕೊಂಡು ಮನೆಯ ದೇವರಿಗೆ ತುಪ್ಪದ ದೀಪ ಹಚ್ಚಿ, ಮನಸ್ಸು ಹಗುರಾಗುತ್ತದೆ.',
    };
  }
  if (lang === 'hi') {
    const eventNote = specialEvent ? ` साथ ही आज ${specialEvent} का प्यारा संयोग भी है।` : '';
    return {
      sankalpaIntro: 'नमस्ते, उम्मीद है आपका आज का दिन बहुत सुकून भरा शुरू हुआ होगा।',
      dailyNarration: `देखिए, आज ${tithiName} तिथि और ${nakshatraName} नक्षत्र है, तो दिन का माहौल काफी शांत और संभला हुआ रहेगा।${eventNote} अगर कोई ज़रूरी काम शुरू करना हो, तो दोपहर में ${abhijit} के बीच का अभिजित मुहूर्त बहुत बढ़िया है, उसे ज़रूर चुनें। बस ${rahu} के राहुकाल में कोई नया बड़ा फैसला थोड़ा टाल दें और उस वक्त आराम से अपने रूटीन काम निपटाएँ।`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja: 'शाम को प्यार से घी का एक छोटा दीपक जलाकर मन शांत करें।',
    };
  }
  if (lang === 'ml') {
    const eventNote = specialEvent ? ` ഇന്ന് ${specialEvent} എന്ന പ്രത്യേകതയും കൂടിയുണ്ട്.` : '';
    return {
      sankalpaIntro: 'നമസ്കാരം, ഇന്നത്തെ ദിവസം വളരെ സന്തോഷത്തോടെയും സമാധാനത്തോടെയും തുടങ്ങട്ടെ.',
      dailyNarration: `ഇന്ന് ${tithiName} തിഥിയും ${nakshatraName} നക്ഷത്രവുമായതുകൊണ്ട് മനസ്സിന് നല്ലൊരു ശാന്തത തോന്നുന്ന ദിവസമാണ്.${eventNote} പ്രധാനപ്പെട്ട എന്തെങ്കിലും കാര്യം തുടങ്ങാൻ ആലോചിക്കുന്നുണ്ടെങ്കിൽ, ഉച്ചയ്ക്ക് ${abhijit} വരെയുള്ള അഭിജിത്ത് മുഹൂർത്തം നോക്കി ചെയ്താൽ വളരെ നന്നായിരിക്കും. പിന്നെ ${rahu} വരെയുള്ള രാഹുകാല സമയത്ത് വലിയ തീരുമാനങ്ങളൊന്നും എടുക്കാതെ അല്പം സാവധാനത്തിൽ മുന്നോട്ടു പോയാൽ മതി.`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja: 'വൈകുന്നേരം സമാധാനമായി ഒരു നെയ് വിളക്ക് തെളിയിച്ച് അല്പനേരം പ്രാർത്ഥിക്കാം.',
    };
  }
  if (lang === 'te') {
    const eventNote = specialEvent ? ` అంతేకాదు, ఈరోజు ${specialEvent} విశేషం కూడా ఉంది.` : '';
    return {
      sankalpaIntro: 'నమస్కారం, ఈరోజు మీకు ఎంతో ప్రశాంతంగా, ఆనందంగా మొదలవ్వాలని కోరుకుంటున్నాను.',
      dailyNarration: `చూడండి, ఈరోజు ${tithiName} తిథి, ${nakshatraName} నక్షత్రం ఉండటం వల్ల రోజంతా చక్కటి సానుకూలత ఉంటుంది.${eventNote} ఏదైనా ముఖ్యమైన పని మొదలుపెట్టాలనుకుంటే మధ్యాహ్నం ${abhijit} మధ్య వచ్చే అభిజిత్ ముహూర్తం చాలా బాగుంటుంది, అప్పుడు చేసుకోండి. ఇక ${rahu} మధ్య రాహుకాలం ఉంటుంది కాబట్టి, ఆ కాస్త సమయంలో కొత్త ఒప్పందాలు పక్కన పెట్టి నిదానంగా ఉండటం మంచిది.`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja: 'సాయంత్రం ఇంట్లో చక్కగా నేతి దీపం వెలిగించి, కాసేపు ప్రశాంతంగా దైవాన్ని తలుచుకోండి.',
    };
  }
  if (lang === 'ta') {
    const eventNote = specialEvent ? ` கூடவே இன்று ${specialEvent} சிறப்பும் இருக்கிறது.` : '';
    return {
      sankalpaIntro: 'வணக்கம், இன்றைய நாள் உங்களுக்கு ரொம்ப அமைதியாகவும் சந்தோஷமாகவும் அமையட்டும்.',
      dailyNarration: `இன்று ${tithiName} திதியும் ${nakshatraName} நட்சத்திரமும் இருப்பதால், மனசுக்கு நல்ல ஒரு நிதானம் இருக்கும்.${eventNote} முக்கியமான வேலை எதுவும் ஆரம்பிக்கணும்னா, மதியம் ${abhijit} வரை இருக்கிற அபிஜித் முகூர்த்தம் ரொம்ப நல்ல நேரம், அப்போ ஆரம்பிச்சுக்கலாம். ஆனா ${rahu} வரை இருக்கிற இராகு காலத்துல புது முடிவுகளை கொஞ்சம் தள்ளி வச்சுட்டு, நிதானமா இருங்க.`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja: 'மாலையில் அமைதியாக ஒரு நெய் விளக்கேற்றி குலதெய்வத்தை நினைச்சுக்கோங்க.',
    };
  }
  if (lang === 'sa') {
    const eventNote = specialEvent ? ` अद्य ${specialEvent} इति विशेषोऽपि वर्तते।` : '';
    return {
      sankalpaIntro: 'सुप्रभातम् मित्र, अद्यतनं दिनं भवते अतीव सुखदं शान्तं च भवतु।',
      dailyNarration: `अद्य ${tithiName} तिथिः ${nakshatraName} नक्षत्रं च स्तः, अतः मनसि प्रशान्ता स्थिरता अनुभूयते।${eventNote} यदि किमपि मुख्यं कार्यम् आरब्धुम् इच्छसि, तर्हि मध्याह्ने ${abhijit} पर्यन्तं विद्यमानः अभिजित्मुहूर्तः अतीव अनुकूलः अस्ति। ${rahu} पर्यन्तं राहुकाले नूतननिर्णयान् किञ्चित् स्थगयित्वा विश्रान्त्या वर्तस्व।`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja: 'सायङ्काले स्नेहेन एकं घृतदीपं प्रज्वाल्य मनसः शान्तिम् अनुभवतु।',
    };
  }
  const eventNote = specialEvent ? ` Today also brings the lovely occasion of ${specialEvent}.` : '';
  return {
    sankalpaIntro: 'Hey there, I hope your day is off to a gentle, peaceful start.',
    dailyNarration: `With ${tithiName} and ${nakshatraName} Nakshatra guiding today, there is a really nice, steady rhythm in the air.${eventNote} If you have something important you want to kick off, that sweet midday Abhijit Muhurta window from ${abhijit} is the best time to go for it. Just take it easy during Rahu Kalam from ${rahu}—hold off on big new commitments then, and use that little stretch to catch your breath.`,
    summaryText: `${tithiName} • ${nakshatraName}`,
    recommendedPuja: 'Take a quiet minute this evening to light a small ghee lamp and unwind.',
  };
}

export function buildPanchangaSpokenText(
  day: PanchangaDay,
  lang: SupportedLanguage
): string {
  const script = buildPanchangaNarrationScript(day, lang);
  return `${script.sankalpaIntro} ${script.dailyNarration}`;
}
