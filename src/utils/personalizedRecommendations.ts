/**
 * Personalized Astrological & Lifestyle Recommendation Engine
 * Evaluates Janma Nakshatra Tara Bala, Janma Rashi Chandra Bala,
 * Sampradaya customs, Kuladevata rituals, and learns from user feedback.
 */

import { PanchangaDay, UserProfile, UserRole } from '../types/panchanga';
import { SupportedLanguage, getLocalizedDeityName, getLocalizedMantra, getLocalizedOccupationTitle } from './translations';

export interface TaraBalaResult {
  balaNumber: number; // 1-9
  name: string;
  kannadaName: string;
  nature: 'Uttama (Highly Auspicious)' | 'Madhyama (Moderate)' | 'Ashubha (Caution/Remedy)';
  isAuspicious: boolean;
  meaning: string;
  remedy?: string;
}

export interface ChandraBalaResult {
  houseNumber: number; // 1-12
  isChandrashtama: boolean;
  nature: 'Uttama' | 'Madhyama' | 'Ashubha';
  description: string;
  remedy?: string;
}

export interface PersonalizedAdviceItem {
  id: string;
  category: 'tarabala' | 'chandrabala' | 'role_focus' | 'kuladevata' | 'shubha_window' | 'temple_action';
  badge: string;
  title: string;
  kannadaTitle: string;
  description: string;
  timingWindow?: string;
  status: 'positive' | 'neutral' | 'caution';
  mantraOrAffirmation?: string;
  relevanceScore: number; // Learned dynamic weight
}

const NAKSHATRA_NAMES = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
  'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
  'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta',
  'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
];

const RASHI_NAMES = [
  'Mesha (Aries)', 'Vrishabha (Taurus)', 'Mithuna (Gemini)', 'Karka (Cancer)',
  'Simha (Leo)', 'Kanya (Virgo)', 'Tula (Libra)', 'Vrishchika (Scorpio)',
  'Dhanu (Sagittarius)', 'Makara (Capricorn)', 'Kumbha (Aquarius)', 'Meena (Pisces)'
];

const TARA_BALA_MAP: Record<number, { name: string; kannadaName: string; nature: TaraBalaResult['nature']; isAuspicious: boolean; meaning: string; remedy?: string }> = {
  1: {
    name: 'Janma Tara',
    kannadaName: 'ಜನ್ಮ ತಾರೆ',
    nature: 'Madhyama (Moderate)',
    isAuspicious: true,
    meaning: 'Reflective, self-care, inward focus. Suitable for routine work and contemplation.',
    remedy: 'Offer water to Surya at sunrise and maintain calm speech.'
  },
  2: {
    name: 'Sampat Tara',
    kannadaName: 'ಸಂಪತ್ ತಾರೆ',
    nature: 'Uttama (Highly Auspicious)',
    isAuspicious: true,
    meaning: 'Brings wealth, financial growth, fruitful negotiations, and prosperity.',
  },
  3: {
    name: 'Vipat Tara',
    kannadaName: 'ವಿಪತ್ ತಾರೆ',
    nature: 'Ashubha (Caution/Remedy)',
    isAuspicious: false,
    meaning: 'Prone to delays, misunderstandings, or minor obstacles. Avoid risky investments.',
    remedy: 'Recite Hanuman Chalisa or Durga Suktam before commencing new work.'
  },
  4: {
    name: 'Kshema Tara',
    kannadaName: 'ಕ್ಷೇಮ ತಾರೆ',
    nature: 'Uttama (Highly Auspicious)',
    isAuspicious: true,
    meaning: 'Ensures wellbeing, safe travel, domestic peace, and emotional comfort.',
  },
  5: {
    name: 'Pratyak Tara',
    kannadaName: 'ಪ್ರತ್ಯಕ್ ತಾರೆ',
    nature: 'Ashubha (Caution/Remedy)',
    isAuspicious: false,
    meaning: 'Unexpected friction or opposition in discussions. Keep calm and avoid arguments.',
    remedy: 'Light a sesame oil or ghee lamp and chant Om Namah Shivaya.'
  },
  6: {
    name: 'Sadhaka Tara',
    kannadaName: 'ಸಾಧಕ ತಾರೆ',
    nature: 'Uttama (Highly Auspicious)',
    isAuspicious: true,
    meaning: 'Accomplishment of goals, fruitful contracts, exams, and spiritual success.',
  },
  7: {
    name: 'Naidhana Tara',
    kannadaName: 'ನೈಧನ ತಾರೆ (ವಧ ತಾರೆ)',
    nature: 'Ashubha (Caution/Remedy)',
    isAuspicious: false,
    meaning: 'Inauspicious for starting major undertakings, ceremonies, or travels.',
    remedy: 'Observe quiet prayer, avoid signing contracts, chant Maha Mrityunjaya Mantra.'
  },
  8: {
    name: 'Mitra Tara',
    kannadaName: 'ಮಿತ್ರ ತಾರೆ',
    nature: 'Uttama (Highly Auspicious)',
    isAuspicious: true,
    meaning: 'Friendly support, social harmony, joy with colleagues, favorable meetings.',
  },
  9: {
    name: 'Parama Mitra Tara',
    kannadaName: 'ಪರಮ ಮಿತ್ರ ತಾರೆ',
    nature: 'Uttama (Highly Auspicious)',
    isAuspicious: true,
    meaning: 'Supreme celestial friendship and divine blessings. Best for vital milestones.',
  }
};

const TARA_TRANSLATIONS: Record<number, Record<SupportedLanguage, { name: string; nature: string; meaning: string; remedy?: string }>> = {
  1: {
    en: { name: 'Janma Tara', nature: 'Madhyama (Moderate)', meaning: 'Reflective, self-care, inward focus. Suitable for routine work and contemplation.', remedy: 'Offer water to Surya at sunrise and maintain calm speech.' },
    kn: { name: 'ಜನ್ಮ ತಾರೆ', nature: 'ಸಾಮಾನ್ಯ', meaning: 'ಪ್ರತಿಬಿಂಬ, ಸ್ವಯಂ-ಆರೋಗ್ಯ, ಆಂತರಿಕ ಗಮನ. ದಿನನಿತ್ಯದ ಕೆಲಸಗಳಿಗೆ ಪ್ರಶಸ್ತ.', remedy: 'ಸೂರ್ಯೋದಯದಂದು ಸೂರ್ಯನಿಗೆ ನೀರು ಅರ್ಪಿಸಿ ಮತ್ತು ಸಂಯಮ ವಹಿಸಿ.' },
    hi: { name: 'जन्म तारा', nature: 'मध्यम', meaning: 'चिंतन, आत्म-देखभाल, आंतरिक एकाग्रता। नित्य कर्मों के लिए अनुकूल।', remedy: 'सूर्योदय पर सूर्य को जल अर्पित करें।' },
    ta: { name: 'ஜன்ம தாரை', nature: 'நடுத்தரம்', meaning: 'சுய பாதுகாப்பு, உள் நோக்கு.', remedy: 'சூரிய நமஸ்காரம் செய்யவும்.' },
    te: { name: 'జన్మ తార', nature: 'మధ్యమం', meaning: 'స్వీయ సంరక్షణ, అంతరిక ధ్యానం.', remedy: 'సూర్యోదయాన సూర్యునికి అర్ఘ్యం ఇవ్వండి.' },
    ml: { name: 'ജന്മ താര', nature: 'സാധാരണം', meaning: 'ആത്മപരിശോധന, സ്വയം പരിചരണം.', remedy: 'സൂര്യോദയത്തിൽ സൂര്യന് ജലം അർപ്പിക്കുക.' },
    sa: { name: 'जन्म तारा', nature: 'मध्यमम्', meaning: 'आत्मनिरीक्षणं स्वयमारोग्यं च।', remedy: 'सूर्योदये सूर्याय जलं समर्पयतु।' },
  },
  2: {
    en: { name: 'Sampat Tara', nature: 'Uttama (Highly Auspicious)', meaning: 'Brings wealth, financial growth, fruitful negotiations, and prosperity.' },
    kn: { name: 'ಸಂಪತ್ ತಾರೆ', nature: 'ಉತ್ತಮ (ಅತ್ಯಂತ ಶುಭ)', meaning: 'ಧನವೃದ್ಧಿ, ಆರ್ಥಿಕ ಪ್ರಗತಿ, ಲಾಭದಾಯಕ ಒಪ್ಪಂದಗಳು ಮತ್ತು ಸಮೃದ್ಧಿಯನ್ನು ತರುತ್ತದೆ.' },
    hi: { name: 'संपत तारा', nature: 'उत्तम (अत्यंत शुभ)', meaning: 'धनवृद्धि, आर्थिक प्रगति, लाभदायक अनुबंध एवं समृद्धि लाता है।' },
    ta: { name: 'சம்பத் தாரை', nature: 'உத்தம் (மிகவும் சுபம்)', meaning: 'செல்வம், நிதி வளர்ச்சி மற்றும் செழிப்பு தரும்.' },
    te: { name: 'సంపత్ తార', nature: 'ఉత్తమం (అత్యంత శుభం)', meaning: 'ధన వృద్ధి, ఆర్థిక ప్రగతి మరియు సమృద్ధిని తెస్తుంది.' },
    ml: { name: 'സമ്പത് താര', nature: 'ഉത്തമം (അതീവ ശുഭകരം)', meaning: 'ധനവർദ്ധനവ്, സാമ്പത്തിക പുരോഗതി, ഐശ്വര്യം.' },
    sa: { name: 'सम्पत् तारा', nature: 'उत्तमम् (परमशुभम्)', meaning: 'धनवृद्धिः आर्थिकप्रगतिः समृद्धिः च भवति।' },
  },
  3: {
    en: { name: 'Vipat Tara', nature: 'Ashubha (Caution/Remedy)', meaning: 'Prone to delays, misunderstandings, or minor obstacles. Avoid risky investments.', remedy: 'Recite Hanuman Chalisa or Durga Suktam before commencing new work.' },
    kn: { name: 'ವಿಪತ್ ತಾರೆ', nature: 'ಎಚ್ಚರಿಕೆ (ವರ್ಜ್ಯ)', meaning: 'ವಿಳಂಬ, ತಪ್ಪುಗ್ರಹಿಕೆ ಅಥವಾ ಅಡೆತಡೆಗಳು ಸಂಭವಿಸಬಹುದು. ಸಾಹಸಕಾರಿ ಹೂಡಿಕೆಗಳನ್ನು ತಪ್ಪಿಸಿ.', remedy: 'ಹೊಸ ಕೆಲಸ ಆರಂಭಿಸುವ ಮೊದಲು ಹನುಮಾನ್ ಚಾಲೀಸಾ ಪಠಿಸಿ.' },
    hi: { name: 'विपत तारा', nature: 'सावधानी (वर्ज्य)', meaning: 'विलंब, गलतफहमी या बाधा की संभावना। जोखिम भरे निवेश से बचें।' , remedy: 'नया कार्य आरंभ करने से पूर्व हनुमान चालीसा का पाठ करें।' },
    ta: { name: 'விபத் தாரை', nature: 'எச்சரிக்கை', meaning: 'தடைகள் மற்றும் தவறான புரிதல்கள் ஏற்படலாம்.', remedy: 'புதிய பணி தொடங்கும் முன் அனுமன் சாலிசா படிக்கவும்.' },
    te: { name: 'విపత్ తార', nature: 'హెచ్చరిక', meaning: 'జాప్యం, అడ్డంకులు రావచ్చు. రిస్క్ పెట్టుబడులు వాయిదా వేయండి.', remedy: 'కొత్త పనికి ముందు హనుమాన్ చాలీసా పఠించండి.' },
    ml: { name: 'വിപത് താര', nature: 'ജാഗ്രത', meaning: 'തടസ്സങ്ങൾ, തെറ്റിധാരണകൾ എന്നിവ വരാം.', remedy: 'പുതിയ ജോലിക്ക് മുമ്പ് ഹുമാൻ ചാലിസ ജപിക്കുക.' },
    sa: { name: 'विपत तारा', nature: 'सावधानता', meaning: 'विलम्बः बाधा वा भवितुम् अर्हति।', remedy: 'नूतनकार्यप्रारम्भात् प्राक् हनुमानचालिसां पठतु।' },
  },
  4: {
    en: { name: 'Kshema Tara', nature: 'Uttama (Highly Auspicious)', meaning: 'Ensures wellbeing, safe travel, domestic peace, and emotional comfort.' },
    kn: { name: 'ಕ್ಷೇಮ ತಾರೆ', nature: 'ಉತ್ತಮ (ಅತ್ಯಂತ ಶುಭ)', meaning: 'ಕ್ಷೇಮ, ಸುರಕ್ಷಿತ ಪ್ರಯಾಣ, ಕೌಟುಂಬಿಕ ಶಾಂತಿ ಮತ್ತು ಮನಸ್ಸಿಗೆ ನೆಮ್ಮದಿ ನೀಡುತ್ತದೆ.' },
    hi: { name: 'क्षेम तारा', nature: 'उत्तम (अत्यंत शुभ)', meaning: 'कुशलता, सुरक्षित यात्रा, पारिवारिक शांति और मानसिक सुख सुनिश्चित करता है।' },
    ta: { name: 'க்ஷேம தாரை', nature: 'உத்தம் (மிகவும் சுபம்)', meaning: 'நலன், பாதுகாப்பான பயணம் மற்றும் குடும்ப அமைதி தரும்.' },
    te: { name: 'క్షేమ తార', nature: 'ఉత్తమం (అత్యంత శుభం)', meaning: 'క్షేమం, సురక్షిత ప్రయాణం మరియు కుటుంబ శాంతిని చేకూరుస్తుంది.' },
    ml: { name: 'ക്ഷേമ താര', nature: 'ഉത്തമം (അതീവ ശുഭകരം)', meaning: 'ക്ഷേമം, സുരക്ഷിത യാത്ര, കുടുംബ സമാധാനം.' },
    sa: { name: 'क्षेम तारा', nature: 'उत्तमम् (परमशुभम्)', meaning: 'कुशलता, सुरक्षितयात्रा, पारिवारिकशान्तिः मानसिकसुखं च।' },
  },
  5: {
    en: { name: 'Pratyak Tara', nature: 'Ashubha (Caution/Remedy)', meaning: 'Unexpected friction or opposition in discussions. Keep calm and avoid arguments.', remedy: 'Light a sesame oil or ghee lamp and chant Om Namah Shivaya.' },
    kn: { name: 'ಪ್ರತ್ಯಕ್ ತಾರೆ', nature: 'ಎಚ್ಚರಿಕೆ', meaning: 'ಚರ್ಚೆಗಳಲ್ಲಿ ಅನಿರೀಕ್ಷಿತ ಘರ್ಷಣೆ ಅಥವಾ ವಿರೋಧ. ಶಾಂತವಾಗಿರಿ ಮತ್ತು ವಾದಗಳನ್ನು ತಪ್ಪಿಸಿ.', remedy: 'ಎಣ್ಣೆ ಅಥವಾ ತುಪ್ಪದ ದೀಪ ಹಚ್ಚಿ ಓಂ ನಮಃ ಶಿವಾಯ ಪಠಿಸಿ.' },
    hi: { name: 'प्रत्यक तारा', nature: 'सावधानी', meaning: 'चर्चाओं में अप्रत्याशित विरोध या घर्षण। शांत रहें और वाद-विवाद से बचें।', remedy: 'तिल के तेल या घी का दीपक जलाकर ॐ नमः शिवाय जपें।' },
    ta: { name: 'பிரத்யக் தாரை', nature: 'எச்சரிக்கை', meaning: 'பேச்சுவார்த்தைகளில் எதிர்பாராத முரண்பாடுகள்.', remedy: 'தீபம் ஏற்றி ஓம் நம சிவாய ஜபிக்கவும்.' },
    te: { name: 'ప్రత్యక్ తార', nature: 'హెచ్చరిక', meaning: 'చర్చలలో అనుకోని ఘర్షణ లేదా వ్యతిరేకత. శాంతంగా ఉండండి.', remedy: 'దీపం వెలిగించి ఓం నమః శివాయ జపించండి.' },
    ml: { name: 'പ്രത്യക് താര', nature: 'ജാഗ്രത', meaning: 'ചർച്ചകളിൽ അപ്രതീക്ഷിത തടസ്സങ്ങൾ.', remedy: 'വിളക്ക് കൊളുത്തി ഓം നമഃ ശിവായ ജപിക്കുക.' },
    sa: { name: 'प्रत्यक् तारा', nature: 'सावधानता', meaning: 'चर्चासु अप्रत्याशितविरोधः। शान्ताः तिष्ठन्तु।', remedy: 'दीपं प्रज्वाल्य ॐ नमः शिवाय इति जपतु।' },
  },
  6: {
    en: { name: 'Sadhaka Tara', nature: 'Uttama (Highly Auspicious)', meaning: 'Accomplishment of goals, fruitful contracts, exams, and spiritual success.' },
    kn: { name: 'ಸಾಧಕ ತಾರೆ', nature: 'ಉತ್ತಮ (ಅತ್ಯಂತ ಶುಭ)', meaning: 'ಕಾರ್ಯಸಿದ್ಧಿ, ಯಶಸ್ಸು, ಒಪ್ಪಂದಗಳು, ಪರೀಕ್ಷೆಗಳಲ್ಲಿ ವಿಜಯ ಹಾಗೂ ಆಧ್ಯಾತ್ಮಿಕ ಸಾಧನೆ.' },
    hi: { name: 'साधक तारा', nature: 'उत्तम (अत्यंत शुभ)', meaning: 'कार्यसिद्धि, सफलता, अनुबंध, परीक्षाओं में विजय एवं आध्यात्मिक उन्नति।' },
    ta: { name: 'சாதக தாரை', nature: 'உத்தம் (மிகவும் சுபம்)', meaning: 'வெற்றி, இலக்குகள் அடைதல், ஒப்பந்தங்கள்.' },
    te: { name: 'సాధక తార', nature: 'ఉత్తమం (అత్యంత శుభం)', meaning: 'కార్యసిద్ధి, విజయం, ఒప్పందాలు మరియు ఆధ్యాత్మిక సఫలత.' },
    ml: { name: 'സാധക താര', nature: 'ഉത്തമം (അതീവ ശുഭകരം)', meaning: 'കാര്യസിദ്ധി, വിജയം, പരീക്ഷകളിൽ ഉന്നത വിജയം.' },
    sa: { name: 'साधक तारा', nature: 'उत्तमम् (परमशुभम्)', meaning: 'कार्यसिद्धिः सफलता परीक्षासु विजयः आध्यात्मिकोन्नतिश्च।' },
  },
  7: {
    en: { name: 'Naidhana Tara', nature: 'Ashubha (Caution/Remedy)', meaning: 'Inauspicious for starting major undertakings, ceremonies, or travels.', remedy: 'Observe quiet prayer, avoid signing contracts, chant Maha Mrityunjaya Mantra.' },
    kn: { name: 'ನೈಧನ ತಾರೆ (ವಧ ತಾರೆ)', nature: 'ಎಚ್ಚರಿಕೆ', meaning: 'ಪ್ರಮುಖ ಆರಂಭಗಳು, ಸಮಾರಂಭಗಳು ಅಥವಾ ಪ್ರಯಾಣಗಳಿಗೆ ಅಶುಭ.', remedy: 'ಮೌನ ಪ್ರಾರ್ಥನೆ ನಡೆಸಿ, ಒಪ್ಪಂದಗಳಿಗೆ ಸಹಿ ಹಾಕುವುದನ್ನು ತಪ್ಪಿಸಿ.' },
    hi: { name: 'नैधन तारा', nature: 'सावधानी', meaning: 'प्रमुख कार्यों, संस्कारों या यात्राओं के लिए अयोग्य।', remedy: 'मौन प्रार्थना करें, अनुबंधों पर हस्ताक्षर न करें, महामृत्युंजय जप करें।' },
    ta: { name: 'நைதன தாரை', nature: 'எச்சரிக்கை', meaning: 'முக்கியமான தொடக்கங்களுக்கு அசுபம்.', remedy: 'மௌன பிரார்த்தனை செய்யவும், ஒப்பந்தங்களைத் தவிர்க்கவும்.' },
    te: { name: 'నైధన తార', nature: 'హెచ్చరిక', meaning: 'ప్రధాన కార్యక్రమాలు లేదా ప్రయాణాలకు అశుభం.', remedy: 'మౌన ప్రార్థన చేయండి, ఒప్పందాలపై సంతకాలు చేయకండి.' },
    ml: { name: 'നൈധന താര', nature: 'ജാഗ്രത', meaning: 'പ്രധാന ചടങ്ങുകൾക്കോ യാത്രകൾക്കോ അശുഭകരമായ ദിവസം.', remedy: 'പ്രാർത്ഥനയിൽ മുഴുകുക, പുതിയ കരാറുകൾ ഒഴിവാക്കുക.' },
    sa: { name: 'नैधन तारा', nature: 'सावधानता', meaning: 'मुख्यकार्याणां शुभारम्भाय यात्रायाः च अशुभम्।' },
  },
  8: {
    en: { name: 'Mitra Tara', nature: 'Uttama (Highly Auspicious)', meaning: 'Friendly support, social harmony, joy with colleagues, favorable meetings.' },
    kn: { name: 'ಮಿತ್ರ ತಾರೆ', nature: 'ಉತ್ತಮ (ಅತ್ಯಂತ ಶುಭ)', meaning: 'ಸ್ನೇಹಪರ ಬೆಂಬಲ, ಸಾಮಾಜಿಕ ಸಾಮರಸ್ಯ, ಸಹೋದ್ಯೋಗಿಗಳೊಂದಿಗೆ ಸಂತೋಷ ಹಾಗೂ ಅನುಕೂಲಕರ ಸಭೆಗಳು.' },
    hi: { name: 'मित्र तारा', nature: 'उत्तम (अत्यंत शुभ)', meaning: 'मैत्रीपूर्ण सहयोग, सामाजिक सद्भाव, सहकर्मियों के साथ आनंद एवं अनुकूल बैठकें।' },
    ta: { name: 'மித்ர தாரை', nature: 'உத்தம் (மிகவும் சுபம்)', meaning: 'நட்பு ஆதரவு, சமூக நல்லிணக்கம் மற்றும் மகிழ்ச்சியான சந்திப்புகள்.' },
    te: { name: 'మిత్ర తార', nature: 'ఉత్తమం (అత్యంత శుభం)', meaning: 'స్నేహపూర్వక మద్దతు, సామాజిక సామరస్యం మరియు అనుకూల సమావేశాలు.' },
    ml: { name: 'മിത്ര താര', nature: 'ഉത്തമം (അതീവ ശുഭകരം)', meaning: 'സൗഹൃദപരമായ പിന്തുണ, സാമൂഹിക ഐക്യം, സന്തോഷകരമായ കൂടിക്കാഴ്ചകൾ.' },
    sa: { name: 'मित्र तारा', nature: 'उत्तमम् (परमशुभम्)', meaning: 'मैत्रीपूर्णसहयोगः सामाजिकसौहार्दं अनुकूलसभाः च।' },
  },
  9: {
    en: { name: 'Parama Mitra Tara', nature: 'Uttama (Highly Auspicious)', meaning: 'Supreme celestial friendship and divine blessings. Best for vital milestones.' },
    kn: { name: 'ಪರಮ ಮಿತ್ರ ತಾರೆ', nature: 'ಉತ್ತಮ (ಅತ್ಯಂತ ಶುಭ)', meaning: 'ಪರಮ ದೈವಿಕ ಅನುಗ್ರಹ ಮತ್ತು ಸ್ನೇಹ. ಮಹತ್ವದ ಮೈಲಿಗಲ್ಲುಗಳಿಗೆ ಅತ್ಯುತ್ತಮ.' },
    hi: { name: 'परम मित्र तारा', nature: 'उत्तम (अत्यंत शुभ)', meaning: 'परम दैवीय अनुग्रह एवं मैत्री। महत्वपूर्ण कार्यों के लिए सर्वोत्तम।' },
    ta: { name: 'பரம மித்ர தாரை', nature: 'உத்தம் (மிகவும் சுபம்)', meaning: 'உயர்ந்த தெய்வீக அருள் மற்றும் நட்பு.' },
    te: { name: 'పరమ మిత్ర తార', nature: 'ఉత్తమం (అత్యంత ಶುభం)', meaning: 'పరమ దైవిక అనుగ్రహం మరియు స్నేహం.' },
    ml: { name: 'പരമ മിത്ര താര', nature: 'ഉത്തമം (അതീവ ശുഭകരം)', meaning: 'പരമ ദൈവീക അനുഗ്രഹവും സൗഹൃദവും.' },
    sa: { name: 'परम मित्र तारा', nature: 'उत्तमम् (परमशुभम्)', meaning: 'परमदैविकानुग्रहः मैत्री च। मुख्यकार्याणां कृते परमोत्तमम्।' },
  }
};

/**
 * Calculates Tara Bala for user's Janma Nakshatra vs transit Nakshatra
 */
export function calculateTaraBala(
  userNakshatra: string | undefined,
  transitNakshatra: string | undefined
): TaraBalaResult | null {
  if (!userNakshatra || !transitNakshatra) return null;

  const userIdx = NAKSHATRA_NAMES.findIndex(n => n.toLowerCase().includes(userNakshatra.toLowerCase()) || userNakshatra.toLowerCase().includes(n.toLowerCase()));
  const transitIdx = NAKSHATRA_NAMES.findIndex(n => n.toLowerCase().includes(transitNakshatra.toLowerCase()) || transitNakshatra.toLowerCase().includes(n.toLowerCase()));

  if (userIdx === -1 || transitIdx === -1) return null;

  // Vedic distance formula: (transit - user + 27) % 27 + 1
  const diff = ((transitIdx - userIdx + 27) % 27) + 1;
  const taraNum = ((diff - 1) % 9) + 1;

  const info = TARA_BALA_MAP[taraNum];
  return {
    balaNumber: taraNum,
    name: info.name,
    kannadaName: info.kannadaName,
    nature: info.nature,
    isAuspicious: info.isAuspicious,
    meaning: info.meaning,
    remedy: info.remedy
  };
}

/**
 * Calculates Chandra Bala for user's Janma Rashi vs transit Moon sign
 */
export function calculateChandraBala(
  userRashi: string | undefined,
  transitMoonSign: string | undefined
): ChandraBalaResult | null {
  if (!userRashi || !transitMoonSign) return null;

  const userIdx = RASHI_NAMES.findIndex(r => r.toLowerCase().includes(userRashi.toLowerCase()) || userRashi.toLowerCase().includes(r.split(' ')[0].toLowerCase()));
  const transitIdx = RASHI_NAMES.findIndex(r => r.toLowerCase().includes(transitMoonSign.toLowerCase()) || transitMoonSign.toLowerCase().includes(r.split(' ')[0].toLowerCase()));

  if (userIdx === -1 || transitIdx === -1) return null;

  // Transit house from natal Moon: 1 to 12
  const house = ((transitIdx - userIdx + 12) % 12) + 1;

  // Chandrashtama is the 8th house transit
  const isChandrashtama = house === 8;
  const isFavorable = [1, 3, 6, 7, 10, 11].includes(house);

  return {
    houseNumber: house,
    isChandrashtama,
    nature: isChandrashtama ? 'Ashubha' : isFavorable ? 'Uttama' : 'Madhyama',
    description: isChandrashtama
      ? 'Chandrashtama (Moon transiting 8th house from natal Moon). Mind may experience mood swings or fatigue. Avoid initiating contentious discussions or taking loans.'
      : isFavorable
      ? `Transit Moon in ${house}th house bestows mental clarity, courage, and favorable results for your efforts.`
      : `Transit Moon in ${house}th house is neutral. Maintain measured pace and steady focus.`,
    remedy: isChandrashtama
      ? 'Chant Om Som Somaya Namaha or offer raw milk/bilva to Shiva Linga to calm mental restlessness.'
      : undefined
  };
}

/**
 * Generates comprehensive personalized advice tailored specifically for the user's need,
 * taking into account user role, sampradaya, nakshatra, rashi, and learned preferences.
 */
export function generatePersonalizedAdvice(
  day: PanchangaDay,
  profile: UserProfile,
  userLearnedOpinions: { category: string; sentiment: string; comment?: string }[] = [],
  lang: SupportedLanguage = 'en'
): PersonalizedAdviceItem[] {
  const items: PersonalizedAdviceItem[] = [];

  // 1. Tara Bala Insight
  const tara = calculateTaraBala(profile.nakshatra, day.nakshatra.name);
  if (tara) {
    const tMap = TARA_TRANSLATIONS[tara.balaNumber]?.[lang] || TARA_TRANSLATIONS[tara.balaNumber]?.['en'] || {
      name: tara.name,
      nature: tara.nature,
      meaning: tara.meaning,
      remedy: tara.remedy
    };
    const knMap = TARA_TRANSLATIONS[tara.balaNumber]?.['kn'];
    const taraTitle = `${tMap.name} (${tMap.nature})`;
    const taraKannadaTitle = knMap ? `${knMap.name} (${knMap.nature})` : taraTitle;

    const auspiciousBadge = lang === 'kn' ? '🟢 ಶುಭ ತಾರಾಬಲ' : lang === 'hi' ? '🟢 शुभ तारा बल' : lang === 'ta' ? '🟢 சுப தாரா பலம்' : lang === 'te' ? '🟢 శుభ తారా బలం' : lang === 'ml' ? '🟢 ശുഭ താരാബലം' : lang === 'sa' ? '🟢 शुभताराबलम्' : '🟢 Auspicious Tara';
    const cautionBadge = lang === 'kn' ? '⚠️ ತಾರಾ ಎಚ್ಚರಿಕೆ' : lang === 'hi' ? '⚠️ तारा सावधानी' : lang === 'ta' ? '⚠️ தாரா எச்சரிக்கை' : lang === 'te' ? '⚠️ తారా హెచ్చరిక' : lang === 'ml' ? '⚠️ താരാ ജാഗ്രത' : lang === 'sa' ? '⚠️ तारासावधानता' : '⚠️ Tara Caution';

    items.push({
      id: 'item_tarabala',
      category: 'tarabala',
      badge: tara.isAuspicious ? auspiciousBadge : cautionBadge,
      title: taraTitle,
      kannadaTitle: taraKannadaTitle,
      description: tMap.meaning + (tMap.remedy ? ` (${lang === 'kn' ? 'ಪರಿಹಾರ' : lang === 'hi' ? 'उपाय' : lang === 'ta' ? 'பரிகாரம்' : lang === 'te' ? 'పరిహారం' : lang === 'ml' ? 'പരിഹാരം' : lang === 'sa' ? 'परिहारः' : 'Remedy'}: ${tMap.remedy})` : ''),
      timingWindow: day.shubhaTimings.abhijit,
      status: tara.isAuspicious ? 'positive' : 'caution',
      mantraOrAffirmation: tMap.remedy,
      relevanceScore: 100,
    });
  }

  // 2. Chandra Bala / Chandrashtama Insight
  const chandra = calculateChandraBala(profile.rashi, day.moonSign);
  if (chandra) {
    const isChandrashtama = chandra.isChandrashtama;
    const houseNum = chandra.houseNumber;

    let chandraTitle = '';
    let chandraBadge = '';
    let chandraDesc = '';

    if (isChandrashtama) {
      chandraBadge = lang === 'kn' ? '🔴 ಚಂದ್ರಾಷ್ಟಮ' : lang === 'hi' ? '🔴 चन्द्राष्टमी' : lang === 'ta' ? '🔴 சந்திராஷ்டமம்' : lang === 'te' ? '🔴 చంద్రాష్టమం' : lang === 'ml' ? '🔴 ചന്ദ്രാഷ്ടമം' : lang === 'sa' ? '🔴 चन्द्राष्टमम्' : '🔴 Chandrashtama';
      chandraTitle = lang === 'kn' ? 'ಚಂದ್ರಾಷ್ಟಮ ಎಚ್ಚರಿಕೆ' : lang === 'hi' ? 'चन्द्राष्टमी सावधानी' : lang === 'ta' ? 'சந்திராஷ்டம எச்சரிக்கை' : lang === 'te' ? 'చంద్రాష్టమ హెచ్చరిక' : lang === 'ml' ? 'ചന്ദ്രാஷ்டമ ജാഗ്രത' : lang === 'sa' ? 'चन्द्राष्टमसचेतना' : 'Chandrashtama Caution Today';
      chandraDesc = lang === 'kn' ? 'ಚಂದ್ರನು ೮ನೇ ಮನೆಯಲ್ಲಿರುವುದರಿಂದ ಮನಸ್ಸಿನಲ್ಲಿ ಆಯಾಸ ಅಥವಾ ಅಶಾಂತಿ ಇರಬಹುದು. ಹೊಸ ಸಾಹಸಗಳು ಮತ್ತು ವಾದಗಳನ್ನು ತಪ್ಪಿಸಿ.'
        : lang === 'hi' ? 'चन्द्रमा 8वें भाव में होने के कारण मानसिक थकान या तनाव हो सकता है। नए कार्य टालें।'
        : lang === 'ta' ? 'சந்திராஷ்டமம் காரணமாக மன சோர்வு ஏற்படலாம். புதிய முயற்சிகளைத் தவிர்க்கவும்.'
        : lang === 'te' ? 'చంద్రుడు 8వ ఇంట సంచరిస్తున్నాడు. కొత్త పనులు వాయిదా వేయండి.'
        : lang === 'ml' ? 'ചന്ദ്രാഷ്ടമം മൂലം മാനസിക സംഘർഷം ഒഴിവാക്കുക.'
        : lang === 'sa' ? 'चन्द्रमा अष्टमस्थः। मानसिकश्रान्तिः स्यात्। नूतनकार्याणि परिहरन्तु।'
        : chandra.description;
    } else {
      chandraBadge = lang === 'kn' ? '🌙 ಚಂದ್ರಬಲ' : lang === 'hi' ? '🌙 चंद्र बल' : lang === 'ta' ? '🌙 சந்திர பலம்' : lang === 'te' ? '🌙 చంద్ర బలం' : lang === 'ml' ? '🌙 ചന്ദ്രബലം' : lang === 'sa' ? '🌙 चन्द्रबलम्' : '🌙 Moon Transit';
      chandraTitle = lang === 'kn' ? `ಚಂದ್ರ ಬಲ: ${houseNum}ನೇ ಸ್ಥಾನ` : lang === 'hi' ? `चंद्र बल: ${houseNum}वां भाव` : lang === 'ta' ? `சந்திர பலம்: ${houseNum}வது வீடு` : lang === 'te' ? `చంద్ర బలం: ${houseNum}వ ఇల్లు` : lang === 'ml' ? `ചന്ദ്രബലം: ${houseNum}-ാം ഭാവം` : lang === 'sa' ? `चन्द्रबलम्: ${houseNum}मं स्थानम्` : `Chandra Bala: ${houseNum}th House`;
      chandraDesc = lang === 'kn' ? `ಚಂದ್ರನ ಸಂಚಾರವು ${houseNum}ನೇ ಮನೆಯಲ್ಲಿರುವುದರಿಂದ ನಿಮಗೆ ಮಾನಸಿಕ ಸ್ಪಷ್ಟತೆ, ಉತ್ಸಾಹ ಹಾಗೂ ಕಾರ್ಯಸಾಧನೆ ದೊರೆಯುತ್ತದೆ.`
        : lang === 'hi' ? `चन्द्रमा का ${houseNum}वें भाव में गोचर मानसिक स्पष्टता, उत्साह एवं सफलता प्रदान करता है।`
        : lang === 'ta' ? `சந்திரனின் சஞ்சாரம் மனத் தெளிவையும் வெற்றியையும் தரும்.`
        : lang === 'te' ? `చంద్రుని సంచారం మానసిక స్పష్టతను, విజయాన్ని ఇస్తుంది.`
        : lang === 'ml' ? `ചന്ദ്രന്റെ സഞ്ചാരം മനസ്സമാധാനവും വിജയവും നൽകുന്നു.`
        : lang === 'sa' ? `चन्द्रस्य गोचरः मानसिकस्पष्टताम् विजयं च प्रयच्छति।`
        : chandra.description;
    }

    items.push({
      id: 'item_chandrabala',
      category: 'chandrabala',
      badge: chandraBadge,
      title: chandraTitle,
      kannadaTitle: chandraTitle,
      description: chandraDesc + (chandra.remedy ? ` (${chandra.remedy})` : ''),
      status: isChandrashtama ? 'caution' : chandra.nature === 'Uttama' ? 'positive' : 'neutral',
      mantraOrAffirmation: chandra.remedy ? getLocalizedMantra(chandra.remedy, lang) : undefined,
      relevanceScore: isChandrashtama ? 98 : 85,
    });
  }

  // 3. Role-Specific Actionable Window
  const role = profile.occupation || profile.role || 'general';
  const occTitle = getLocalizedOccupationTitle(role, lang);

  let roleTitle = lang === 'kn' ? 'ದೈನಂದಿನ ಜೀವನ ಸಾಮರಸ್ಯ' : lang === 'hi' ? 'दैनिक जीवन सामंजस्य' : 'Daily Life Harmony';
  let roleDesc = lang === 'kn'
    ? 'ಮುಂಜಾನೆ ಸೂರ್ಯ ದೇವರಿಗೆ ಅರ್ಘ್ಯ ಅರ್ಪಿಸಿ ಇಷ್ಟದೇವತೆಯನ್ನು ಆರಾಧಿಸಿ. ಸಕಾರಾತ್ಮಕ ಶಕ್ತಿಯೊಂದಿಗೆ ದಿನದ ಕಾರ್ಯಗಳನ್ನು ಪ್ರಾರಂಭಿಸಿ.'
    : lang === 'hi'
    ? 'प्रातःकाल सूर्य देव को अर्घ्य दें तथा इष्टदेव की उपासना करें। सकारात्मक ऊर्जा के साथ दिन प्रारंभ करें।'
    : lang === 'ta'
    ? 'காலையில் சூரிய தேவருக்கு அர்க்கியம் செலுத்தி இஷ்டதெய்வத்தை வழிபடவும்.'
    : lang === 'te'
    ? 'ఉదయాన్నే సూర్య భగవానునికి అర్ఘ్యం సమర్పించి ఇష్టదైవాన్ని పూజించండి.'
    : lang === 'ml'
    ? 'പ്രഭാതത്തിൽ സൂര്യന് അർഘ്യം സമർപ്പിച്ച് ഇഷ്ടദേവനെ പ്രാർത്ഥിക്കുക.'
    : lang === 'sa'
    ? 'प्रातःकाले सूर्यदेवाय अर्घ्यं समर्प्य इष्टदेवम् आराधयन्तु।'
    : day.generalGuidance.dailyDevotion;

  let roleTime = day.shubhaTimings.abhijit;
  let roleStatus: 'positive' | 'neutral' | 'caution' = 'positive';

  if (role === 'business') {
    roleTitle = lang === 'kn' ? 'ವ್ಯಾಪಾರ & ಒಪ್ಪಂದ ಕಾರ್ಯತಂತ್ರ' : lang === 'hi' ? 'व्यापार एवं अनुबंध रणनीति' : lang === 'ta' ? 'வணிக மற்றும் ஒப்பந்த உத்தி' : lang === 'te' ? 'వ్యాపార & ఒప్పంద వ్యూహం' : lang === 'ml' ? 'ബിസിനസ്സ്, കരാർ തന്ത്രം' : lang === 'sa' ? 'वाणिज्यसन्धिरणीतिः' : 'Commerce & Contract Strategy';
    roleDesc = lang === 'kn' ? `ದಿನದ ರೇಟಿಂಗ್: ${day.businessSuitability.rating === 'Excellent' ? 'ಅತ್ಯುತ್ತಮ' : day.businessSuitability.rating === 'Favorable' ? 'ಅನುಕೂಲಕರ' : 'ಸಾಮಾನ್ಯ'}. ಅತ್ಯುತ್ತಮ ಸಮಯ: ${day.businessSuitability.contractSigningWindow}. ರಾಹುಕಾಲದಲ್ಲಿ (${day.ashubhaTimings.rahuKalam}) ಹೊಸ ಒಪ್ಪಂದಗಳನ್ನು ತಪ್ಪಿಸಿ.`
      : lang === 'hi' ? `दिन की स्थिति: ${day.businessSuitability.rating === 'Excellent' ? 'अति उत्तम' : day.businessSuitability.rating === 'Favorable' ? 'अनुकूल' : 'सामान्य'}. उत्तम समय: ${day.businessSuitability.contractSigningWindow}. राहुकाल (${day.ashubhaTimings.rahuKalam}) में अनुबंध न करें।`
      : lang === 'ta' ? `அனுமதி நேரம்: ${day.businessSuitability.contractSigningWindow}. இராகு காலத்தில் (${day.ashubhaTimings.rahuKalam}) புதிய ஒப்பந்தங்களைத் தவிர்க்கவும்.`
      : lang === 'te' ? `ఉత్తమ సమయం: ${day.businessSuitability.contractSigningWindow}. రాహుకాలంలో (${day.ashubhaTimings.rahuKalam}) కొత్త ఒప్పందాలు వద్దు.`
      : lang === 'ml' ? `ഉത്തമ സമയം: ${day.businessSuitability.contractSigningWindow}. രാഹുകാലത്ത് (${day.ashubhaTimings.rahuKalam}) പുതിയ കരാറുകൾ ഒഴിവാക്കുക.`
      : lang === 'sa' ? `उत्तमसमयः: ${day.businessSuitability.contractSigningWindow}। राहुकालवेलायां (${day.ashubhaTimings.rahuKalam}) सन्धिहस्ताक्षरं परिहरन्तु।`
      : `Day Rating: ${day.businessSuitability.rating}. Best signing window: ${day.businessSuitability.contractSigningWindow}. Avoid Rahu Kalam (${day.ashubhaTimings.rahuKalam}).`;
    roleTime = day.businessSuitability.contractSigningWindow;
    roleStatus = day.businessSuitability.rating === 'Excellent' || day.businessSuitability.rating === 'Favorable' ? 'positive' : 'caution';
  } else if (role === 'marriage') {
    roleTitle = lang === 'kn' ? 'ವಿವಾಹ & ಸಮಾರಂಭ ಮುಹೂರ್ತ' : lang === 'hi' ? 'विवाह एवं संस्कार अनुकूलता' : 'Matrimonial & Ceremony Suitability';
    roleDesc = day.marriageSuitability.isVivahaMuhurta
      ? (lang === 'kn' ? `ಶುಭ ವಿವಾಹ ಮುಹೂರ್ತ: ${day.marriageSuitability.muhurtaWindow} (ಲಗ್ನ: ${day.marriageSuitability.lagna}).` : `Auspicious Vivaha Window: ${day.marriageSuitability.muhurtaWindow} (Lagna: ${day.marriageSuitability.lagna}).`)
      : (lang === 'kn' ? 'ವಿವಾಹ ಸಿದ್ಧತೆ ಮತ್ತು ಒಡವೆ ಖರೀದಿಗೆ ಶುಭ ದಿನ.' : 'General day for wedding preparations and shopping.');
    roleTime = day.marriageSuitability.muhurtaWindow || day.shubhaTimings.godhuliMuhurta;
  } else if (role === 'student') {
    roleTitle = lang === 'kn' ? 'ಅಧ್ಯಯನ, ಏಕಾಗ್ರತೆ & ವಿದ್ಯಾ ಮುಹೂರ್ತ' : lang === 'hi' ? 'अध्ययन, एकाग्रता एवं सरस्वती वेला' : 'Study Focus, Vidyarambha & Saraswati Timings';
    roleDesc = lang === 'kn'
      ? `ಬ್ರಹ್ಮ ಮುಹೂರ್ತ (${day.shubhaTimings.brahmaMuhurta}) ಹಾಗೂ ಅಭಿಜಿತ್ ಸಮಯ (${day.shubhaTimings.abhijit}) ಅಧ್ಯಯನ ಮತ್ತು ಸ್ಮರಣಶಕ್ತಿಗೆ ಶ್ರೇಷ್ಠ.`
      : lang === 'hi'
        ? `ब्रह्म मुहूर्त (${day.shubhaTimings.brahmaMuhurta}) एवं अभिजित समय (${day.shubhaTimings.abhijit}) अध्ययन और एकाग्रता के लिए उत्तम हैं।`
        : `Brahma Muhurta (${day.shubhaTimings.brahmaMuhurta}) and Budha/Saraswati study hours around ${day.shubhaTimings.abhijit} strongly support retention and exam readiness.`;
    roleTime = day.shubhaTimings.brahmaMuhurta;
  } else if (role === 'teacher') {
    roleTitle = lang === 'kn' ? 'ಬೋಧನೆ, ಜ್ಞಾನ ದಾನ & ಗುರು ಹೋರಾ' : lang === 'hi' ? 'अध्यापन, मार्गदर्शन एवं गुरु वेला' : 'Teaching, Mentoring & Clarity Timings';
    roleDesc = lang === 'kn'
      ? `ಅಭಿಜಿತ್ ಮುಹೂರ್ತ (${day.shubhaTimings.abhijit}) ಪ್ರಮುಖ ಪಾಠ ಮತ್ತು ಮಾರ್ಗದರ್ಶನಕ್ಕೆ ಶ್ರೇಷ್ಠ. ರಾಹುಕಾಲ (${day.ashubhaTimings.rahuKalam}) ತಪ್ಪಿಸಿ.`
      : lang === 'hi'
        ? `अभिजित मुहूर्त (${day.shubhaTimings.abhijit}) मुख्य शिक्षण व मार्गदर्शन के लिए श्रेष्ठ है। राहुकाल (${day.ashubhaTimings.rahuKalam}) से बचें।`
        : `Schedule key lectures, academic planning, and student mentoring around Abhijit Muhurta (${day.shubhaTimings.abhijit}); avoid critical decisions in Rahu Kalam (${day.ashubhaTimings.rahuKalam}).`;
    roleTime = day.shubhaTimings.abhijit;
  } else if (role === 'doctor') {
    roleTitle = lang === 'kn' ? 'ವೈದ್ಯಕೀಯ ಸೇವೆ & ಧನ್ವಂತರಿ ಶಕ್ತಿ' : lang === 'hi' ? 'चिकित्सा सेवा एवं धन्वंतरि अनुग्रह' : 'Healing Service, Clarity & Dhanvantari Focus';
    roleDesc = lang === 'kn'
      ? `ಶಾಂತ ಮನಸ್ಸಿನಿಂದ ರೋಗಿಗಳ ಸೇವೆಗೆ ಅಭಿಜಿತ್ ಮುಹೂರ್ತ (${day.shubhaTimings.abhijit}) ಉತ್ತಮ. ರಾಹುಕಾಲ (${day.ashubhaTimings.rahuKalam}) ಅವಧಿಯಲ್ಲಿ ವಿಶೇಷ ಎಚ್ಚರಿಕೆ ವಹಿಸಿ.`
      : lang === 'hi'
        ? `प्रसन्न चित्त से चिकित्सा सेवा हेतु अभिजित मुहूर्त (${day.shubhaTimings.abhijit}) उत्तम है। राहुकाल (${day.ashubhaTimings.rahuKalam}) में सजग रहें।`
        : `Steady clinical clarity peaks during Abhijit Muhurta (${day.shubhaTimings.abhijit}) and morning sunrise hours; pause high-stress administrative choices during Rahu Kalam (${day.ashubhaTimings.rahuKalam}).`;
    roleTime = day.shubhaTimings.abhijit;
  } else if (role === 'homemaker') {
    roleTitle = lang === 'kn' ? 'ಗೃಹ ಮಂಗಳ, ವ್ರತ & ಕುಟುಂಬ ಶ್ರೇಯಸ್ಸು' : lang === 'hi' ? 'गृह मंगल, व्रत एवं परिवार कल्याण' : 'Home Sacred Rituals, Vrat & Family Wellness';
    roleDesc = lang === 'kn'
      ? `ಗೋಧೂಳಿ ವೇಳೆ (${day.shubhaTimings.godhuliMuhurta}) ತುಪ್ಪದ ದೀಪ ಹಚ್ಚಿ ಪೂಜೆ ಮಾಡಲು ಮಂಗಳಕರ. ಅಡುಗೆ ಮತ್ತು ಮನೆಯ ಪ್ರಮುಖ ಕೆಲಸಗಳಿಗೆ ಅಭಿಜಿತ್ (${day.shubhaTimings.abhijit}) ಬಳಸಿ.`
      : lang === 'hi'
        ? `गोधूलि वेला (${day.shubhaTimings.godhuliMuhurta}) दीप प्रज्वलन एवं घर की सुख-शांति हेतु पावन है।`
        : `Begin family rituals, kitchen Sankalpa, or home wellness tasks before Rahu Kalam (${day.ashubhaTimings.rahuKalam}), and light a ghee lamp at Godhuli (${day.shubhaTimings.godhuliMuhurta}).`;
    roleTime = day.shubhaTimings.godhuliMuhurta;
  } else if (role === 'professional') {
    roleTitle = lang === 'kn' ? 'ಕಾರ್ಯಕ್ಷಮತೆ, ಸಭೆ & ವೃತ್ತಿ ಪ್ರಗತಿ' : lang === 'hi' ? 'कार्यकुशलता, बैठक एवं प्रगति' : 'Focused Execution & Career Alignment';
    roleDesc = lang === 'kn'
      ? `ಪ್ರಮುಖ ಮೀಟಿಂಗ್ ಹಾಗೂ ನಿರ್ಧಾರಗಳಿಗೆ ಅಭಿಜಿತ್ ಮುಹೂರ್ತ (${day.shubhaTimings.abhijit}) ಬಳಸಿ. ರಾಹುಕಾಲ (${day.ashubhaTimings.rahuKalam}) ಸಮಯದಲ್ಲಿ ಹೊಸ ಒಪ್ಪಂದ ಬೇಡ.`
      : `Prioritize deep work and leadership presentations during Abhijit Muhurta (${day.shubhaTimings.abhijit}); avoid major sign-offs during Rahu Kalam (${day.ashubhaTimings.rahuKalam}).`;
    roleTime = day.shubhaTimings.abhijit;
  } else if (role === 'farmer') {
    roleTitle = lang === 'kn' ? 'ಕೃಷಿ & ಬಿತ್ತನೆ ಮುಹೂರ್ತ' : lang === 'hi' ? 'कृषि एवं बीजारोपण' : 'Agriculture, Seeding & Irrigation';
    roleDesc = lang === 'kn' ? 'ಬೆಳಗಿನ ಶುಭ ಚೋಘಡಿಯಾ ಸಮಯದಲ್ಲಿ ಕೃಷಿ ಕಾರ್ಯಗಳು ಶ್ರೇಷ್ಠ.'
      : 'Favorable for farm work during morning Shubha Choghadiya.';
    roleTime = '07:30 AM - 10:30 AM';
  } else if (role === 'priest') {
    roleTitle = lang === 'kn' ? 'ವೈದಿಕ ಪೂಜೆ & ಸಂಧ್ಯಾವಂದನೆ' : lang === 'hi' ? 'वैदिक पूजा एवं अनुष्ठान' : 'Vedic Puja & Ritual Protocols';
    roleDesc = lang === 'kn' ? `ತಿಥಿ ಮುಕ್ತಾಯ: ${day.tithi.endTime}. ಸೂರ್ಯೋದಯ (${day.sunrise}) ಹಾಗೂ ಸೂರ್ಯಾಸ್ತದ (${day.sunset}) ಸಮಯದಲ್ಲಿ ಸಂಧ್ಯಾವಂದನೆ.`
      : `Observe Sandhyavandana at sunrise (${day.sunrise}) and sunset (${day.sunset}).`;
    roleTime = day.shubhaTimings.abhijit;
  } else if (role === 'elder') {
    roleTitle = lang === 'kn' ? 'ದೇವಾಲಯ ದರ್ಶನ & ಶಾಂತಿ ಭಕ್ತಿ' : lang === 'hi' ? 'मंदिर दर्शन एवं शांति' : 'Temple Darshan & Peaceful Devotion';
    roleDesc = lang === 'kn' ? `ಗೋಧೂಳಿ ಮುಹೂರ್ತದಲ್ಲಿ (${day.shubhaTimings.godhuliMuhurta}) ದೇವಾಲಯ ದರ್ಶನ ಮಾಡಿ.`
      : `Plan temple visits during pleasant Godhuli Muhurta (${day.shubhaTimings.godhuliMuhurta}).`;
    roleTime = day.shubhaTimings.godhuliMuhurta;
  }

  const roleBadgeText = lang === 'kn' ? `🎯 ${occTitle} ವಿಶೇಷ ಸಲಹೆ`
    : lang === 'hi' ? `🎯 ${occTitle} हेतु मार्गदर्शन`
    : lang === 'ta' ? `🎯 ${occTitle} சிறப்பு வழிகாட்டுதல்`
    : lang === 'te' ? `🎯 ${occTitle} ప్రత్యేక సలహా`
    : lang === 'ml' ? `🎯 ${occTitle} പ്രത്യേക നിർദ്ദേശം`
    : lang === 'sa' ? `🎯 ${occTitle} विशेषमार्गदर्शनम्`
    : `🎯 Tailored for ${occTitle}`;

  items.push({
    id: 'item_role_focus',
    category: 'role_focus',
    badge: roleBadgeText,
    title: roleTitle,
    kannadaTitle: roleTitle,
    description: roleDesc,
    timingWindow: roleTime,
    status: roleStatus,
    relevanceScore: 90,
  });

  // 4. Kuladevata / Family Deity Upasana
  if (profile.familyDeity) {
    const locDeity = getLocalizedDeityName(profile.familyDeity, lang);
    const kulTitle = lang === 'kn' ? `ಕುಲದೇವತಾ ಪ್ರಾರ್ಥನೆ: ${locDeity}`
      : lang === 'hi' ? `कुलदेवता उपासना: ${locDeity}`
      : lang === 'ta' ? `குலதெய்வ வழிபாடு: ${locDeity}`
      : lang === 'te' ? `కులదేవత పూజ: ${locDeity}`
      : lang === 'ml' ? `കുലദേവതാ പ്രാർത്ഥന: ${locDeity}`
      : lang === 'sa' ? `कुलदेवताप्रार्थना: ${locDeity}`
      : `Dedicated Upasana to ${locDeity}`;

    const kulDesc = lang === 'kn' ? `ಮನೆಯ ಈಶಾನ್ಯ ಮೂಲೆಯಲ್ಲಿ ದೀಪ ಹಚ್ಚಿ ನಿಮ್ಮ ಕುಲದೇವತೆ ${locDeity} ಅವರನ್ನು ಪ್ರಾರ್ಥಿಸಿ. ಕುಟುಂಬದಲ್ಲಿ ಶಾಂತಿ ಹಾಗೂ ಸಂತಾನ ಸಮೃದ್ಧಿಗಾಗಿ ಬೇಡಿಕೊಳ್ಳಿ.`
      : lang === 'hi' ? `ईशान कोण में दीपक जलाकर कुलदेवता ${locDeity} की अर्चना करें। पारिवारिक सुख-शांति की प्रार्थना करें।`
      : lang === 'ta' ? `வீட்டின் ஈசான்ய மூலையில் நெய் தீபம் ஏற்றி குலதெய்வம் ${locDeity} வழிபடவும்.`
      : lang === 'te' ? `ఇంటి ఈశాన్య మూలలో దీపం వెలిగించి మీ కులదేవత ${locDeity}ని ప్రార్థించండి.`
      : lang === 'ml' ? `ഭവനത്തിന്റെ ഈശാന കോണിൽ വിളക്ക് കൊളുത്തി കുലദേവത ${locDeity}യെ പ്രാർത്ഥിക്കുക.`
      : lang === 'sa' ? `गृहस्यैशानकोणे दीपं प्रज्वाल्य कुलदेवतां ${locDeity} सद्भक्त्या प्रार्थयन्तु।`
      : `Light a ghee lamp in the Ishanya corner and offer prayers to ${locDeity}. Ask for family harmony and progeny protection.`;

    const kulBadge = lang === 'kn' ? '🙏 ಕುಲದೇವತಾ ಪ್ರಾರ್ಥನೆ' : lang === 'hi' ? '🙏 कुलदेवता स्मरण' : lang === 'ta' ? '🙏 குலதெய்வ வழிபாடு' : lang === 'te' ? '🙏 కులదేవత పూజ' : lang === 'ml' ? '🙏 കുലദേവതാ പ്രാർത്ഥന' : lang === 'sa' ? '🙏 कुलदेवताप्रार्थना' : '🙏 Family Deity (Kuladevata)';

    items.push({
      id: 'item_kuladevata',
      category: 'kuladevata',
      badge: kulBadge,
      title: kulTitle,
      kannadaTitle: kulTitle,
      description: kulDesc,
      timingWindow: day.shubhaTimings.brahmaMuhurta || 'Morning',
      status: 'positive',
      mantraOrAffirmation: getLocalizedMantra(day.generalGuidance.mantraOfDay, lang),
      relevanceScore: 88,
    });
  }

  for (const op of userLearnedOpinions) {
    if (op.sentiment === 'positive') {
      const match = items.find(it => it.category.includes(op.category) || (op.comment && it.description.toLowerCase().includes(op.comment.toLowerCase())));
      if (match) match.relevanceScore += 15;
    }
  }

  return items.sort((a, b) => b.relevanceScore - a.relevanceScore);
}
