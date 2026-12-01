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

  if (lang === 'kn') {
    const eventNote = specialEvent ? ` ಇಂದು ${specialEvent} ವಿಶೇಷ ಕೂಡ ಇದೆ.` : '';
    return {
      sankalpaIntro: 'ನಮಸ್ಕಾರ, ಇವತ್ತಿನ ದಿನ ನಿಮಗೆ ತುಂಬಾ ಚೆನ್ನಾಗಿ, ಶಾಂತಿಯಿಂದ ಮತ್ತು ಹೊಸ ಉತ್ಸಾಹದಿಂದ ಶುರುವಾಗಲಿ.',
      dailyNarration: `ನೋಡಿ, ಇವತ್ತು ${tithiName} ತಿಥಿ ಮತ್ತು ${nakshatraName} ನಕ್ಷತ್ರ ಇರುವುದರಿಂದ ಮನಸ್ಸಿಗೆ ಒಂದು ಒಳ್ಳೆಯ ಸಮಾಧಾನ ಮತ್ತು ಧೈರ್ಯ ಇರುತ್ತದೆ.${eventNote} ನೀವು ಮನಸ್ಸು ಮಾಡಿದರೆ ಇವತ್ತು ಖಂಡಿತ ಉತ್ತಮ ಪ್ರಗತಿ ಸಾಧಿಸಬಹುದು. ಏನಾದರೂ ಮುಖ್ಯವಾದ ಕೆಲಸ ಶುರು ಮಾಡಬೇಕಿದ್ದರೆ, ಮಧ್ಯಾಹ್ನ ${abhijit} ನಡುವಿನ ಅಭಿಜಿತ್ ಮುಹೂರ್ತ ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ, ಆಗ ಆತ್ಮವಿಶ್ವಾಸದಿಂದ ಮುಂದುವರಿಯಿರಿ. ಆಮೇಲೆ ${rahu} ವರೆಗೆ ರಾಹುಕಾಲ ಇರುತ್ತದೆ, ಆ ಸಮಯದಲ್ಲಿ ದೊಡ್ಡ ನಿರ್ಧಾರಗಳನ್ನೆಲ್ಲಾ ಸ್ವಲ್ಪ ಬದಿಗಿಟ್ಟು ಆರಾಮಾಗಿರಿ. ಒಳ್ಳೆಯ ಮನಸ್ಸಿನಿಂದ ಮುನ್ನಡೆಯಿರಿ, ಶುಭವಾಗಲಿ.`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja: 'ಸಂಜೆ ಸ್ವಲ್ಪ ಸಮಯ ತೆಗೆದುಕೊಂಡು ಮನೆಯ ದೇವರಿಗೆ ತುಪ್ಪದ ದೀಪ ಹಚ್ಚಿ, ಮನಸ್ಸು ಹಗುರಾಗುತ್ತದೆ.',
    };
  }
  if (lang === 'hi') {
    const eventNote = specialEvent ? ` साथ ही आज ${specialEvent} का प्यारा संयोग भी है।` : '';
    return {
      sankalpaIntro: 'नमस्ते, उम्मीद है आपका आज का दिन बहुत सुकून, मुस्कान और सकारात्मक ऊर्जा के साथ शुरू हुआ होगा।',
      dailyNarration: `देखिए, आज ${tithiName} तिथि और ${nakshatraName} नक्षत्र है, तो दिन का माहौल काफी शांत, संभला हुआ और प्रेरणादायक रहेगा।${eventNote} अपने भीतर पूरा विश्वास रखिए, आज आपके छोटे-छोटे प्रयास भी सुंदर रंग लाएंगे। अगर कोई ज़रूरी काम शुरू करना हो, तो दोपहर में ${abhijit} के बीच का अभिजित मुहूर्त बहुत बढ़िया है, उसे ज़रूर चुनें। बस ${rahu} के राहुकाल में कोई नया बड़ा फैसला थोड़ा टाल दें और उस वक्त आराम से अपने रूटीन काम निपटाएँ। मुस्कुराते हुए आगे बढ़िए, आपका दिन मंगलमय हो।`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja: 'शाम को प्यार से घी का एक छोटा दीपक जलाकर मन शांत करें।',
    };
  }
  if (lang === 'ml') {
    const eventNote = specialEvent ? ` ഇന്ന് ${specialEvent} എന്ന പ്രത്യേകതയും കൂടിയുണ്ട്.` : '';
    return {
      sankalpaIntro: 'നമസ്കാരം, ഇന്നത്തെ ദിവസം വളരെ സന്തോഷത്തോടെയും ശുഭാപ്തിവിശ്വാസത്തോടെയും തുടങ്ങട്ടെ.',
      dailyNarration: `ഇന്ന് ${tithiName} തിഥിയും ${nakshatraName} നക്ഷത്രവുമായതുകൊണ്ട് മനസ്സിന് നല്ലൊരു ശാന്തതയും ഉന്മേഷവും തോന്നുന്ന ദിവസമാണ്.${eventNote} നിങ്ങളുടെ ഇന്നത്തെ ഓരോ ചെറിയ പരിശ്രമവും തീർച്ചയായും നല്ല ഫലങ്ങൾ നൽകും. പ്രധാനപ്പെട്ട എന്തെങ്കിലും കാര്യം തുടങ്ങാൻ ആലോചിക്കുന്നുണ്ടെങ്കിൽ, ഉച്ചയ്ക്ക് ${abhijit} വരെയുള്ള അഭിജിത്ത് മുഹൂർത്തം നോക്കി ആത്മവിശ്വാസത്തോടെ ചെയ്താൽ വളരെ നന്നായിരിക്കും. പിന്നെ ${rahu} വരെയുള്ള രാഹുകാല സമയത്ത് വലിയ തീരുമാനങ്ങളൊന്നും എടുക്കാതെ അല്പം സാവധാനത്തിൽ മുന്നോട്ടു പോയാൽ മതി. മനസ്സ് നിറയെ പ്രതീക്ഷയോടെ ഇന്നത്തെ ദിവസം മനോഹരമാക്കൂ.`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja: 'വൈകുന്നേരം സമാധാനമായി ഒരു നെയ് വിളക്ക് തെളിയിച്ച് അല്പനേരം പ്രാർത്ഥിക്കാം.',
    };
  }
  if (lang === 'te') {
    const eventNote = specialEvent ? ` అంతేకాదు, ఈరోజు ${specialEvent} విశేషం కూడా ఉంది.` : '';
    return {
      sankalpaIntro: 'నమస్కారం, ఈరోజు మీకు ఎంతో ప్రశాంతంగా, కొత్త ఉత్సాహంతో మొదలవ్వాలని కోరుకుంటున్నాను.',
      dailyNarration: `చూడండి, ఈరోజు ${tithiName} తిథి, ${nakshatraName} నక్షత్రం ఉండటం వల్ల రోజంతా చక్కటి సానుకూలత, మనోధైర్యం ఉంటాయి.${eventNote} మీపై మీకు నమ్మకం ఉంచుకోండి, ఈరోజు మీరు చేసే ప్రతి మంచి ప్రయత్నంలోనూ శుభం కలుగుతుంది. ఏదైనా ముఖ్యమైన పని మొదలుపెట్టాలనుకుంటే మధ్యాహ్నం ${abhijit} మధ్య వచ్చే అభిజిత్ ముహూర్తం చాలా బాగుంటుంది, అప్పుడు ఆనందంగా చేసుకోండి. ఇక ${rahu} మధ్య రాహుకాలం ఉంటుంది కాబట్టి, ఆ కాస్త సమయంలో కొత్త ఒప్పందాలు పక్కన పెట్టి నిదానంగా ఉండటం మంచిది. చిరునవ్వుతో ముందుకు సాగండి, శుభం భూయాత్.`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja: 'సాయంత్రం ఇంట్లో చక్కగా నేతి దీపం వెలిగించి, కాసేపు ప్రశాంతంగా దైవాన్ని తలుచుకోండి.',
    };
  }
  if (lang === 'ta') {
    const eventNote = specialEvent ? ` கூடவே இன்று ${specialEvent} சிறப்பும் இருக்கிறது.` : '';
    return {
      sankalpaIntro: 'வணக்கம், இன்றைய நாள் உங்களுக்கு ரொம்ப அமைதியாகவும், புதிய நம்பிக்கையோடும் சந்தோஷமாகவும் அமையட்டும்.',
      dailyNarration: `இன்று ${tithiName} திதியும் ${nakshatraName} நட்சத்திரமும் இருப்பதால், மனசுக்கு நல்ல ஒரு நிதானமும் புத்துணர்ச்சியும் இருக்கும்.${eventNote} உங்கள் முயற்சிகள் மீது நம்பிக்கை வையுங்கள், இன்று நிச்சயம் நல்ல பலன் கிடைக்கும். முக்கியமான வேலை எதுவும் ஆரம்பிக்கணும்னா, மதியம் ${abhijit} வரை இருக்கிற அபிஜித் முகூர்த்தம் ரொம்ப நல்ல நேரம், அப்போ தைரியமா ஆரம்பிச்சுக்கலாம். ஆனா ${rahu} வரை இருக்கிற இராகு காலத்துல புது முடிவுகளை கொஞ்சம் தள்ளி வச்சுட்டு, நிதானமா இருங்க. புன்னகையோடு இன்றைய நாளை தொடங்குங்கள், எல்லாம் நன்மையாகவே நடக்கும்.`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja: 'மாலையில் அமைதியாக ஒரு நெய் விளக்கேற்றி குலதெய்வத்தை நினைச்சுக்கோங்க.',
    };
  }
  if (lang === 'sa') {
    const eventNote = specialEvent ? ` अद्य ${specialEvent} इति विशेषोऽपि वर्तते।` : '';
    return {
      sankalpaIntro: 'सुप्रभातम् मित्र, अद्यतनं दिनं भवते अतीव सुखदं शान्तं च उत्साहपूर्णं भवतु।',
      dailyNarration: `अद्य ${tithiName} तिथिः ${nakshatraName} नक्षत्रं च स्तः, अतः मनसि प्रशान्ता स्थिरता आत्मविश्वासश्च अनुभूयते।${eventNote} धैर्येण प्रयासं कुरु, अद्य तव सर्वं शुभं भविष्यति। यदि किमपि मुख्यं कार्यम् आरब्धुम् इच्छसि, तर्हि मध्याह्ने ${abhijit} पर्यन्तं विद्यमानः अभिजित्मुहूर्तः अतीव अनुकूलः अस्ति। ${rahu} पर्यन्तं राहुकाले नूतननिर्णयान् किञ्चित् स्थगयित्वा विश्रान्त्या वर्तस्व। प्रसन्नमनसा अग्रे गच्छ, शुभं भवतु।`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja: 'सायङ्काले स्नेहेन एकं घृतदीपं प्रज्वाल्य मनसः शान्तिम् अनुभवतु।',
    };
  }
  const eventNote = specialEvent ? ` Today also brings the lovely occasion of ${specialEvent}.` : '';
  return {
    sankalpaIntro: 'Good morning, my friend. Take a gentle breath and let your day begin with calm, warmth, and quiet confidence.',
    dailyNarration: `With ${tithiName} and ${nakshatraName} Nakshatra guiding today, there is a steady, uplifting rhythm supporting your steps.${eventNote} Trust yourself today—every small, sincere effort you make carries real grace. If you have something meaningful you want to start, that sweet midday Abhijit Muhurta window from ${abhijit} is the best time to move forward with confidence. Just take it easy during Rahu Kalam from ${rahu}—hold off on big new commitments then, and use that little pause to recharge. Wishing you a peaceful, motivated, and bright day ahead.`,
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
