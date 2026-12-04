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
    const eventNote = specialEvent ? ` ಇಂದು ${specialEvent} ವಿಶೇಷ ಕೂಡ ಇದೆ.` : '';
    const introByPeriod =
      timeOfDay === 'morning'
        ? `${greeting}, ಇವತ್ತಿನ ದಿನ ನಿಮಗೆ ತುಂಬಾ ಚೆನ್ನಾಗಿ, ಶಾಂತಿಯಿಂದ ಮತ್ತು ಹೊಸ ಉತ್ಸಾಹದಿಂದ ಶುರುವಾಗಲಿ.`
        : timeOfDay === 'afternoon'
          ? `${greeting}, ಈ ಮಧ್ಯಾಹ್ನದ ಸಮಯ ನಿಮಗೆ ಶಾಂತಿ, ಸ್ಪಷ್ಟತೆ ಮತ್ತು ಸಕಾರಾತ್ಮಕ ಶಕ್ತಿಯನ್ನು ತರಲಿ.`
          : timeOfDay === 'evening'
            ? `${greeting}, ಈ ಸಂಜೆಯ ವೇಳೆ ನಿಮ್ಮ ಮನಸ್ಸಿಗೆ ನೆಮ್ಮದಿ ಮತ್ತು ಕುಟುಂಬದಲ್ಲಿ ಆನಂದವನ್ನು ತರಲಿ.`
            : `${greeting}, ಈ ರಾತ್ರಿಯ ಪ್ರಶಾಂತತೆಯಲ್ಲಿ ಮನಸ್ಸು ಹಗುರಾಗಿ ನಿಮಗೆ ಸುಖ ವಿಶ್ರಾಂತಿ ಸಿಗಲಿ.`;
    const closingByPeriod =
      timeOfDay === 'morning'
        ? 'ಒಳ್ಳೆಯ ಮನಸ್ಸಿನಿಂದ ದಿನವನ್ನು ಆರಂಭಿಸಿ, ಶುಭವಾಗಲಿ.'
        : timeOfDay === 'night'
          ? 'ಶಾಂತ ಚಿತ್ತದಿಂದ ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ, ಶುಭ ರಾತ್ರಿ.'
          : 'ಒಳ್ಳೆಯ ಮನಸ್ಸಿನಿಂದ ಮುನ್ನಡೆಯಿರಿ, ಶುಭವಾಗಲಿ.';
    return {
      sankalpaIntro: introByPeriod,
      dailyNarration: `ನೋಡಿ, ಇವತ್ತು ${tithiName} ತಿಥಿ ಮತ್ತು ${nakshatraName} ನಕ್ಷತ್ರ ಇರುವುದರಿಂದ ಮನಸ್ಸಿಗೆ ಒಂದು ಒಳ್ಳೆಯ ಸಮಾಧಾನ ಮತ್ತು ಧೈರ್ಯ ಇರುತ್ತದೆ.${eventNote} ನೀವು ಮನಸ್ಸು ಮಾಡಿದರೆ ಖಂಡಿತ ಉತ್ತಮ ಪ್ರಗತಿ ಸಾಧಿಸಬಹುದು. ಏನಾದರೂ ಮುಖ್ಯವಾದ ಕೆಲಸ ಮಾಡಬೇಕಿದ್ದರೆ, ಮಧ್ಯಾಹ್ನ ${abhijit} ನಡುವಿನ ಅಭಿಜಿತ್ ಮುಹೂರ್ತ ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ. ಆಮೇಲೆ ${rahu} ವರೆಗೆ ರಾಹುಕಾಲ ಇರುತ್ತದೆ, ಆ ಸಮಯದಲ್ಲಿ ದೊಡ್ಡ ನಿರ್ಧಾರಗಳನ್ನೆಲ್ಲಾ ಸ್ವಲ್ಪ ಬದಿಗಿಟ್ಟು ಆರಾಮಾಗಿರಿ. ${closingByPeriod}`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja:
        timeOfDay === 'night'
          ? 'ಮಲಗುವ ಮುನ್ನ ಕುಲದೇವರ ಸ್ಮರಣೆ ಮಾಡಿ ಪ್ರಶಾಂತ ಮನಸ್ಸಿನಿಂದ ವಿಶ್ರಮಿಸಿ.'
          : 'ಸಂಜೆ ಸ್ವಲ್ಪ ಸಮಯ ತೆಗೆದುಕೊಂಡು ಮನೆಯ ದೇವರಿಗೆ ತುಪ್ಪದ ದೀಪ ಹಚ್ಚಿ, ಮನಸ್ಸು ಹಗುರಾಗುತ್ತದೆ.',
    };
  }
  if (lang === 'hi') {
    const eventNote = specialEvent ? ` साथ ही आज ${specialEvent} का प्यारा संयोग भी है।` : '';
    const introByPeriod =
      timeOfDay === 'morning'
        ? `${greeting}, उम्मीद है आपका आज का दिन बहुत सुकून, मुस्कान और सकारात्मक ऊर्जा के साथ शुरू हुआ होगा।`
        : timeOfDay === 'afternoon'
          ? `${greeting}, आशा है आपकी दोपहर शांत, सहज और सकारात्मक ऊर्जा से भरी चल रही होगी।`
          : timeOfDay === 'evening'
            ? `${greeting}, इस सुहानी संध्या में आपका मन शांत, हल्का और प्रसन्न रहे।`
            : `${greeting}, इस शांत रात्रि में आपका मन विश्राम और ईश्वरीय शांति का अनुभव करे।`;
    const closingByPeriod =
      timeOfDay === 'night'
        ? 'शांत मन और कृतज्ञता के साथ विश्राम करें, शुभ रात्रि।'
        : 'मुस्कुराते हुए आगे बढ़िए, आपका समय मंगलमय हो।';
    return {
      sankalpaIntro: introByPeriod,
      dailyNarration: `देखिए, आज ${tithiName} तिथि और ${nakshatraName} नक्षत्र है, तो माहौल काफी शांत, संभला हुआ और प्रेरणादायक रहेगा।${eventNote} अपने भीतर पूरा विश्वास रखिए, आपके छोटे-छोटे प्रयास भी सुंदर रंग लाएंगे। अगर कोई ज़रूरी काम करना हो, तो दोपहर में ${abhijit} के बीच का अभिजित मुहूर्त बहुत बढ़िया है। बस ${rahu} के राहुकाल में कोई नया बड़ा फैसला थोड़ा टाल दें और उस वक्त आराम से अपने रूटीन काम निपटाएँ। ${closingByPeriod}`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja:
        timeOfDay === 'night'
          ? 'शयन से पहले कुछ क्षण अपने कुलदेवता का स्मरण कर मन को शांत करें।'
          : 'शाम को प्यार से घी का एक छोटा दीपक जलाकर मन शांत करें।',
    };
  }
  if (lang === 'ml') {
    const eventNote = specialEvent ? ` ഇന്ന് ${specialEvent} എന്ന പ്രത്യേകതയും കൂടിയുണ്ട്.` : '';
    const introByPeriod =
      timeOfDay === 'morning'
        ? `${greeting}, ഇന്നത്തെ ദിവസം വളരെ സന്തോഷത്തോടെയും ശുഭാപ്തിവിശ്വാസത്തോടെയും തുടങ്ങട്ടെ.`
        : timeOfDay === 'afternoon'
          ? `${greeting}, ഈ ഉച്ചനേരം നിങ്ങൾക്ക് മനസ്സമാധാനവും തെളിഞ്ഞ ചിന്തയും നൽകട്ടെ.`
          : timeOfDay === 'evening'
            ? `${greeting}, ഈ സായാഹ്നം നിങ്ങൾക്കും കുടുംബത്തിനും ശാന്തിയും സന്തോഷവും പകരട്ടെ.`
            : `${greeting}, ഈ രാത്രിയിലെ ശാന്തത നിങ്ങൾക്ക് സുഖനിദ്രയും മനസ്സമാധാനവും നൽകട്ടെ.`;
    return {
      sankalpaIntro: introByPeriod,
      dailyNarration: `ഇന്ന് ${tithiName} തിഥിയും ${nakshatraName} നക്ഷത്രവുമായതുകൊണ്ട് മനസ്സിന് നല്ലൊരു ശാന്തതയും ഉന്മേഷവും തോന്നുന്ന ദിവസമാണ്.${eventNote} നിങ്ങളുടെ ഇന്നത്തെ ഓരോ ചെറിയ പരിശ്രമവും തീർച്ചയായും നല്ല ഫലങ്ങൾ നൽകും. പ്രധാനപ്പെട്ട എന്തെങ്കിലും കാര്യം ചെയ്യാൻ ആലോചിക്കുന്നുണ്ടെങ്കിൽ, ഉച്ചയ്ക്ക് ${abhijit} വരെയുള്ള അഭിജിത്ത് മുഹൂർത്തം നോക്കി ആത്മവിശ്വാസത്തോടെ ചെയ്താൽ വളരെ നന്നായിരിക്കും. പിന്നെ ${rahu} വരെയുള്ള രാഹുകാല സമയത്ത് വലിയ തീരുമാനങ്ങളൊന്നും എടുക്കാതെ സാവധാനത്തിൽ മുന്നോട്ടു പോയാൽ മതി. ശുഭം ഭവിക്കട്ടെ.`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja:
        timeOfDay === 'night'
          ? 'ഉറങ്ങുന്നതിന് മുൻപ് അല്പനേരം പ്രാർത്ഥിച്ച് ശാന്തമായി വിശ്രമിക്കുക.'
          : 'വൈകുന്നേരം സമാധാനമായി ഒരു നെയ് വിളക്ക് തെളിയിച്ച് അല്പനേരം പ്രാർത്ഥിക്കാം.',
    };
  }
  if (lang === 'te') {
    const eventNote = specialEvent ? ` అంతేకాదు, ఈరోజు ${specialEvent} విశేషం కూడా ఉంది.` : '';
    const introByPeriod =
      timeOfDay === 'morning'
        ? `${greeting}, ఈరోజు మీకు ఎంతో ప్రశాంతంగా, కొత్త ఉత్సాహంతో మొదలవ్వాలని కోరుకుంటున్నాను.`
        : timeOfDay === 'afternoon'
          ? `${greeting}, ఈ మధ్యాహ్న వేళ మీకు ప్రశాంతత మరియు చక్కటి ఉత్సాహాన్ని ఇవ్వాలని కోరుకుంటున్నాను.`
          : timeOfDay === 'evening'
            ? `${greeting}, ఈ సాయంత్రం మీ మనసుకు ఎంతో నెమ్మదిని, ఆనందాన్ని తీసుకురావాలని ఆశిస్తున్నాను.`
            : `${greeting}, ఈ రాత్రి వేళ ప్రశాంతమైన మనస్సుతో హాయిగా విశ్రాంతి తీసుకోండి.`;
    return {
      sankalpaIntro: introByPeriod,
      dailyNarration: `చూడండి, ఈరోజు ${tithiName} తిథి, ${nakshatraName} నక్షత్రం ఉండటం వల్ల చక్కటి సానుకూలత, మనోధైర్యం ఉంటాయి.${eventNote} మీపై మీకు నమ్మకం ఉంచుకోండి, మీరు చేసే ప్రతి మంచి ప్రయత్నంలోనూ శుభం కలుగుతుంది. ఏదైనా ముఖ్యమైన పని చేయాలనుకుంటే మధ్యాహ్నం ${abhijit} మధ్య వచ్చే అభిజిత్ ముహూర్తం చాలా బాగుంటుంది. ఇక ${rahu} మధ్య రాహుకాలం ఉంటుంది కాబట్టి, ఆ కాస్త సమయంలో కొత్త ఒప్పందాలు పక్కన పెట్టి నిదానంగా ఉండటం మంచిది. శుభం భూయాత్.`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja:
        timeOfDay === 'night'
          ? 'నిద్రకు ముందు కాసేపు దైవాన్ని తలుచుకుని ప్రశాంతంగా విశ్రమించండి.'
          : 'సాయంత్రం ఇంట్లో చక్కగా నేతి దీపం వెలిగించి, కాసేపు ప్రశాంతంగా దైవాన్ని తలుచుకోండి.',
    };
  }
  if (lang === 'ta') {
    const eventNote = specialEvent ? ` கூடவே இன்று ${specialEvent} சிறப்பும் இருக்கிறது.` : '';
    const introByPeriod =
      timeOfDay === 'morning'
        ? `${greeting}, இன்றைய நாள் உங்களுக்கு ரொம்ப அமைதியாகவும், புதிய நம்பிக்கையோடும் சந்தோஷமாகவும் அமையட்டும்.`
        : timeOfDay === 'afternoon'
          ? `${greeting}, இந்த மதிய நேரம் உங்களுக்குத் தெளிவும் அமைதியும் நல்ல பலனும் தரட்டும்.`
          : timeOfDay === 'evening'
            ? `${greeting}, இந்த இனிய மாலைப் பொழுது உங்கள் மனதுக்குப் பெரும் நிம்மதியையும் மகிழ்ச்சியையும் தரட்டும்.`
            : `${greeting}, இந்த அமைதியான இரவில் இறைவன் அருளுடன் நிம்மதியான ஓய்வு கிடைக்கட்டும்.`;
    return {
      sankalpaIntro: introByPeriod,
      dailyNarration: `இன்று ${tithiName} திதியும் ${nakshatraName} நட்சத்திரமும் இருப்பதால், மனசுக்கு நல்ல ஒரு நிதானமும் புத்துணர்ச்சியும் இருக்கும்.${eventNote} உங்கள் முயற்சிகள் மீது நம்பிக்கை வையுங்கள், நிச்சயம் நல்ல பலன் கிடைக்கும். முக்கியமான வேலை எதுவும் செய்யணும்னா, மதியம் ${abhijit} வரை இருக்கிற அபிஜித் முகூர்த்தம் ரொம்ப நல்ல நேரம். ஆனா ${rahu} வரை இருக்கிற இராகு காலத்துல புது முடிவுகளை கொஞ்சம் தள்ளி வச்சுட்டு, நிதானமா இருங்க. எல்லாம் நன்மையாகவே நடக்கும்.`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja:
        timeOfDay === 'night'
          ? 'தூங்குவதற்கு முன் அமைதியாக குலதெய்வத்தை நினைத்து நன்றி சொல்லுங்கள்.'
          : 'மாலையில் அமைதியாக ஒரு நெய் விளக்கேற்றி குலதெய்வத்தை நினைச்சுக்கோங்க.',
    };
  }
  if (lang === 'sa') {
    const eventNote = specialEvent ? ` अद्य ${specialEvent} इति विशेषोऽपि वर्तते।` : '';
    const introByPeriod =
      timeOfDay === 'morning'
        ? `${greeting} मित्र, अद्यतनं प्रातःकालः भवते सुखदः उत्साहपूर्णश्च भवतु।`
        : timeOfDay === 'afternoon'
          ? `${greeting} मित्र, अद्यतनः मध्याह्नः भवते शान्तिं सफलतां च ददातु।`
          : timeOfDay === 'evening'
            ? `${greeting} मित्र, इयं सन्ध्या भवतः मनसि प्रसन्नतां शान्तिं च आनयतु।`
            : `${greeting} मित्र, इयं रात्रिः भवते शान्तं विश्रामं कल्याणं च ददातु।`;
    return {
      sankalpaIntro: introByPeriod,
      dailyNarration: `अद्य ${tithiName} तिथिः ${nakshatraName} नक्षत्रं च स्तः, अतः मनसि प्रशान्ता स्थिरता आत्मविश्वासश्च अनुभूयते।${eventNote} धैर्येण प्रयासं कुरु, अद्य तव सर्वं शुभं भविष्यति। यदि किमपि मुख्यं कार्यं कर्तुम् इच्छसि, तर्हि मध्याह्ने ${abhijit} पर्यन्तं विद्यमानः अभिजित्मुहूर्तः अतीव अनुकूलः अस्ति। ${rahu} पर्यन्तं राहुकाले नूतननिर्णयान् किञ्चित् स्थगयित्वा विश्रान्त्या वर्तस्व। प्रसन्नमनसा भवतु, शुभं भूयात्।`,
      summaryText: `${tithiName} • ${nakshatraName}`,
      recommendedPuja:
        timeOfDay === 'night'
          ? 'शयनात् पूर्वं मनसि भगवन्तं स्मृत्वा शान्तिम् अनुभवतु।'
          : 'सायङ्काले स्नेहेन एकं घृतदीपं प्रज्वाल्य मनसः शान्तिम् अनुभवतु।',
    };
  }
  const eventNote = specialEvent ? ` Today also brings the lovely occasion of ${specialEvent}.` : '';
  const introEn =
    timeOfDay === 'morning'
      ? `${greeting}, my friend. Take a gentle breath and let your morning begin with calm, warmth, and quiet confidence.`
      : timeOfDay === 'afternoon'
        ? `${greeting}, my friend. I hope your afternoon is flowing calmly and steadily with bright focus.`
        : timeOfDay === 'evening'
          ? `${greeting}, my friend. As the evening settles in, take a soothing pause and carry a gentle sense of peace.`
          : `${greeting}, my friend. In the stillness of the night, take a deep breath and let your mind rest with quiet gratitude.`;
  const closingEn =
    timeOfDay === 'night'
      ? 'Wishing you a peaceful, restful night ahead.'
      : timeOfDay === 'evening'
        ? 'Wishing you a serene and joyful evening ahead.'
        : 'Wishing you a calm, focused, and blessed day ahead.';
  return {
    sankalpaIntro: introEn,
    dailyNarration: `With ${tithiName} and ${nakshatraName} Nakshatra guiding today, there is a steady, uplifting rhythm supporting your steps.${eventNote} Trust yourself today—every small, sincere effort you make carries real grace. The midday Abhijit Muhurta window from ${abhijit} is wonderful for meaningful initiatives, while Rahu Kalam from ${rahu} is best kept light and unhurried. ${closingEn}`,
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
