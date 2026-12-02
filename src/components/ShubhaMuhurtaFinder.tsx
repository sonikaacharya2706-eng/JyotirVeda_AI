/**
 * ShubhaMuhurtaFinder Component
 * Allows any devotee (regardless of their chosen occupation/role) to easily view upcoming
 * auspicious dates and precise Shubha Timings for key ceremonies:
 * Marriage, House Warming, Buy Vehicle, Naming Ceremony, Property/Bhoomi Puja, Trade Launch, etc.
 */

import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  Sparkles,
  Heart,
  Home,
  Car,
  Baby,
  Building,
  Briefcase,
  Coins,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Utensils,
  Plus,
  ArrowRight,
  Filter,
} from 'lucide-react';
import {
  AuspiciousEventType,
  EventShubhaMuhurta,
  UserProfile,
} from '../types/panchanga';
import { getUpcomingEventMuhurtas, formatDateDDMMYYYY } from '../utils/panchangaEngine';
import {
  SupportedLanguage,
  getTranslation,
  getLocalizedTithiName,
  getLocalizedNakshatraName,
  getLocalizedVaraName,
  getLocalizedDeityName,
  getLocalizedOccupationTitle,
} from '../utils/translations';

interface ShubhaMuhurtaFinderProps {
  userProfile: UserProfile;
  language?: SupportedLanguage;
  onSelectDate: (dateStr: string) => void;
  onAddReminder: (reminder: {
    title: string;
    dateStr: string;
    category: 'muhurta';
    notifyDaysBefore: number[];
    notes?: string;
  }) => void;
}

interface EventCategoryOption {
  type: AuspiciousEventType;
  titleEn: string;
  titleKn: string;
  icon: React.ReactNode;
  deity: string;
  tagline: string;
}

const EVENT_OPTIONS: EventCategoryOption[] = [
  {
    type: 'marriage',
    titleEn: 'Marriage (Vivaha)',
    titleKn: 'ವಿವಾಹ ಮುಹೂರ್ತ (ಮದುವೆ)',
    icon: <Heart className="w-5 h-5 text-pink-600" />,
    deity: 'Sri Lakshmi Narayana',
    tagline: 'Auspicious Lagnas & Nakshatras conferring lifelong marital bliss and progeny',
  },
  {
    type: 'houseWarming',
    titleEn: 'House Warming (Griha Pravesha)',
    titleKn: 'ಗೃಹ ಪ್ರವೇಶ',
    icon: <Home className="w-5 h-5 text-amber-600" />,
    deity: 'Vastu Purusha & Sri Satyanarayana',
    tagline: 'Fixed Lagnas for prosperity, positive vibrations, and family peace',
  },
  {
    type: 'vehiclePurchase',
    titleEn: 'Buy Vehicle (Vahana Kharidi)',
    titleKn: 'ವಾಹನ ಖರೀದಿ (ಗಾಡಿ ಖರೀದಿ)',
    icon: <Car className="w-5 h-5 text-blue-600" />,
    deity: 'Lord Ganesha & Hanuman',
    tagline: 'Chara (Mobile) Lagnas ensuring accident-free journeys and vehicle longevity',
  },
  {
    type: 'namingCeremony',
    titleEn: 'Naming Ceremony (Namakarana)',
    titleKn: 'ನಾಮಕರಣ ಸಮಾರಂಭ',
    icon: <Baby className="w-5 h-5 text-emerald-600" />,
    deity: 'Saraswati Devi & Kuladevata',
    tagline: 'Sacred syllables aligning child name with birth constellation and destiny',
  },
  {
    type: 'propertyPurchase',
    titleEn: 'Property Purchase & Bhoomi Puja',
    titleKn: 'ಭೂಮಿ ಪೂಜೆ & ಆಸ್ತಿ ಖರೀದಿ',
    icon: <Building className="w-5 h-5 text-purple-600" />,
    deity: 'Bhoomi Devi & Varaha Swamy',
    tagline: 'Registration, plot possession, and foundation stone laying windows',
  },
  {
    type: 'businessStart',
    titleEn: 'Business & Shop Inauguration',
    titleKn: 'ಅಂಗಡಿ / ಉದ್ಯಮ ಆರಂಭ',
    icon: <Briefcase className="w-5 h-5 text-orange-600" />,
    deity: 'Maha Lakshmi & Kubera',
    tagline: 'Labha Choghadiya for commercial flourish, customer influx, and profits',
  },
  {
    type: 'goldPurchase',
    titleEn: 'Gold & Jewellery Purchase',
    titleKn: 'ಚಿನ್ನ & ಆಭರಣ ಖರೀದಿ',
    icon: <Coins className="w-5 h-5 text-yellow-600" />,
    deity: 'Goddess Mahalakshmi',
    tagline: 'Pushya Amrit & Venus-ruled windows for multiplying auspicious wealth',
  },
  {
    type: 'upanayana',
    titleEn: 'Upanayana (Sacred Thread)',
    titleKn: 'ಉಪನಯನ (ಮುಂಜಿ)',
    icon: <ShieldCheck className="w-5 h-5 text-cyan-600" />,
    deity: 'Gayatri Mata & Brihaspati',
    tagline: 'Auspicious Guru Hora for Vedic initiation and Gayatri Upadesha',
  },
  {
    type: 'borewell',
    titleEn: 'Borewell & Water Well',
    titleKn: 'ಬೋರ್‌ವೆಲ್ & ಬಾವಿ',
    icon: <Droplets className="w-5 h-5 text-sky-600" />,
    deity: 'Varuna Deva & Ganga',
    tagline: 'Water constellation (Jala Rashi) alignments for plentiful underground yield',
  },
  {
    type: 'annaprashana',
    titleEn: 'Annaprashana (First Feeding)',
    titleKn: 'ಅನ್ನಪ್ರಾಶನ (ಮೊದಲ ಊಟ)',
    icon: <Utensils className="w-5 h-5 text-rose-600" />,
    deity: 'Goddess Annapoorneshwari',
    tagline: 'Pure lunar day for newborn’s first sacred grain and digestive vitality',
  },
];

export const ShubhaMuhurtaFinder: React.FC<ShubhaMuhurtaFinderProps> = ({
  userProfile,
  language = 'en',
  onSelectDate,
  onAddReminder,
}) => {
  const [selectedEvent, setSelectedEvent] = useState<AuspiciousEventType>('marriage');
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const t = (k: string) => getTranslation(language, k);
  const isElder = userProfile.isElderMode || false;

  const getEventTitle = (type: AuspiciousEventType): string => {
    switch (type) {
      case 'marriage':
        return t('marriage');
      case 'houseWarming':
        return t('houseWarming');
      case 'vehiclePurchase':
        return t('vehiclePurchase');
      case 'namingCeremony':
        return t('namingCeremony');
      case 'propertyPurchase':
        return t('propertyPurchase');
      case 'businessStart':
        return t('businessStart');
      case 'goldPurchase':
        return t('goldPurchase');
      case 'upanayana':
        return t('upanayana');
      case 'borewell':
        return t('borewell');
      case 'annaprashana':
        return t('annaprashana');
      default: {
        const opt = EVENT_OPTIONS.find((e) => e.type === type);
        return t(type) || opt?.titleEn || type;
      }
    }
  };

  const getEventDescription = (type: AuspiciousEventType, lang: SupportedLanguage) => {
    switch (type) {
      case 'marriage':
        switch (lang) {
          case 'kn': return 'ದಾಂಪತ್ಯ ಸುಖ, ಸಂತಾನ ವೃದ್ಧಿ ಹಾಗೂ ಕಲ್ಯಾಣ ನೀಡುವ ಶುಭ ಲಗ್ನ ಮತ್ತು ನಕ್ಷತ್ರಗಳು';
          case 'hi': return 'दांपत्य सुख, दीर्घायु और समृद्धि प्रदान करने वाले शुभ लग्न एवं नक्षत्र';
          case 'ta': return 'மகிழ்ச்சியான திருமண வாழ்க்கை மற்றும் செழிப்பு அருளும் சுப லக்னங்கள்';
          case 'te': return 'దాంపత్య సౌఖ్యం, దీర్ఘాయువు మరియు శ్రేయస్సు ప్రసాదించే శుభ లగ్నాలు';
          case 'ml': return 'ദാമ്പത്യ സൗഖ്യവും ഐശ്വര്യവും പ്രദാനം ചെയ്യുന്ന ശുഭ മുഹൂർത്തങ്ങൾ';
          case 'sa': return 'दांपत्यसुखप्रदं कल्याणकारकं शुभलग्नम्';
          default: return 'Auspicious Lagnas & Nakshatras conferring lifelong marital bliss and progeny';
        }
      case 'houseWarming':
        switch (lang) {
          case 'kn': return 'ಶಾಂತಿ, ಸಮೃದ್ಧಿ, ಸಕಾರಾತ್ಮಕ ಶಕ್ತಿ ಹಾಗೂ ವಾಸ್ತು ಶಾಂತಿಗಾಗಿ ಸ್ಥಿರ ಲಗ್ನಗಳು';
          case 'hi': return 'सुख, समृद्धि और वास्तु शांति के लिए श्रेष्ठ स्थिर लग्न मुहूर्त';
          case 'ta': return 'குடும்ப அமைதி, வாஸ்து சாந்தி மற்றும் வளத்திற்கான ஸ்திர லக்னங்கள்';
          case 'te': return 'గృహ శాంతి, వాస్తు సానుకూలత మరియు సమృద్ధి కోసం స్థిర లగ్నాలు';
          case 'ml': return 'ഗൃഹശാന്തിക്കും വാസ്തു സൗഭാഗ്യത്തിനുമുള്ള ഉത്തമ മുഹൂർത്തങ്ങൾ';
          case 'sa': return 'वास्तुशान्तिसमृद्धिप्रदं स्थिरलग्नगृहप्रवेशम्';
          default: return 'Fixed Lagnas for prosperity, positive vibrations, and family peace';
        }
      case 'vehiclePurchase':
        switch (lang) {
          case 'kn': return 'ಅಪಘಾತ ರಹಿತ, ಸುರಕ್ಷಿತ ಯಾನ ಮತ್ತು ವಾಹನ ದೀರ್ಘಾಯುಷ್ಯ ನೀಡುವ ಚರ ಲಗ್ನಗಳು';
          case 'hi': return 'सुरक्षित यात्रा, वाहन दीर्घायु एवं विघ्नरहित गति के लिए चर लग्न';
          case 'ta': return 'பாதுகாப்பான பயணம் மற்றும் வாகன ஆயுளுக்கான சுப காலங்கள்';
          case 'te': return 'ప్రమాద రహిత ప్రయాణాలు, వాహన దీర్ఘాయువు కోసం శుభ ముహూర్తం';
          case 'ml': return 'സുരക്ഷിത യാത്രകൾക്കും വാഹന ആയുസ്സിനുമുള്ള ശുഭ മുഹൂർത്തം';
          case 'sa': return 'क्षेमकरयात्राप्रदं वाहनक्रयणमुहूर्तम्';
          default: return 'Chara (Mobile) Lagnas ensuring accident-free journeys and vehicle longevity';
        }
      case 'namingCeremony':
        switch (lang) {
          case 'kn': return 'ಮಗುವಿನ ಜನ್ಮ ನಕ್ಷತ್ರ, ಪಾದ ಮತ್ತು ಭಾಗ್ಯಕ್ಕೆ ಅನುಗುಣವಾದ ಶುಭ ನಾಮಕರಣ ಸಮಯ';
          case 'hi': return 'शिशु के जन्म नक्षत्र एवं भाग्योदय के अनुकूल वैदिक नामकरण मुहूर्त';
          case 'ta': return 'குழந்தையின் நட்சத்திரத்திற்கு ஏற்ப மங்களகரமான நாமகரண நேரம்';
          case 'te': return 'శిశువు జన్మ నక్షత్రానికి అనుగుణంగా శుభ నామకరణ సమయం';
          case 'ml': return 'കുഞ്ഞിന്റെ ജന്മനക്ഷത്രത്തിനനുസരിച്ചുള്ള ശുഭ നാമകരണ മുഹൂർത്തം';
          case 'sa': return 'जन्मनक्षत्रानुकूलं भाग्यवर्धकं नामकरणम्';
          default: return 'Sacred syllables aligning child name with birth constellation and destiny';
        }
      case 'propertyPurchase':
        switch (lang) {
          case 'kn': return 'ಆಸ್ತಿ ನೋಂದಣಿ, ಭೂಮಿ ಪೂಜೆ ಮತ್ತು ನಿವೇಶನ ಖರೀದಿಗಾಗಿ ಶುಭ ಗಳಿಗೆಗಳು';
          case 'hi': return 'भूमि पूजन, रजिस्ट्री और संपत्ति क्रय के लिए अतिशुभ समय';
          case 'ta': return 'சொத்து பதிவு, பூமி பூஜை மற்றும் நிலம் வாங்குவதற்கான சுப நேரம்';
          case 'te': return 'రిజిస్ట్రేషన్, భూమి పూజ మరియు స్థల కొనుగోలుకు శుభ ఘడియలు';
          case 'ml': return 'ഭൂമി പൂജയ്ക്കും വസ്തു രജിസ്ട്രേഷനുമുള്ള ഉത്തമ സമയം';
          case 'sa': return 'भूमिपूजा संपत्ति क्रयण शुभमुहूर्तः';
          default: return 'Registration, plot possession, and foundation stone laying windows';
        }
      case 'businessStart':
        switch (lang) {
          case 'kn': return 'ವ್ಯಾಪಾರ ವೃದ್ಧಿ, ಧನ ಲಾಭ ಮತ್ತು ವ್ಯಾಪಾರ ಉದ್ಘಾಟನೆಗಾಗಿ ಲಾಭ ಚೋಘಡಿಯಾಗಳು';
          case 'hi': return 'व्यापार वृद्धि, लाभ चौघड़िया और नए प्रतिष्ठान के उद्घाटन का शुभ समय';
          case 'ta': return 'வணிக வளர்ச்சி மற்றும் புதிய தொழில் தொடங்குவதற்கான சுப நேரம்';
          case 'te': return 'వ్యాపార వృద్ధి, లాభ చౌఘడియా మరియు ప్రారంభోత్సవ శుభ ముహూర్తం';
          case 'ml': return 'വ്യാപാര അഭിവൃദ്ധിക്കും പുതിയ സംരംഭത്തിനുമുള്ള ശുഭ സമയം';
          case 'sa': return 'वाणिज्यवृद्धिदं लाभदायकं व्यापारांरभमुहूर्तम्';
          default: return 'Labha Choghadiya for commercial flourish, customer influx, and profits';
        }
      case 'goldPurchase':
        switch (lang) {
          case 'kn': return 'ಪುಷ್ಯ ಅಮೃತ ಯೋಗ ಹಾಗೂ ಶುಕ್ರ ಹೋರೆಯ ಸುಖ ಸಮೃದ್ಧಿ ತರುವ ಚಿನ್ನ ಖರೀದಿ ಸಮಯ';
          case 'hi': return 'पुष्य अमृत योग और स्वर्ण वृद्धि के लिए सर्वोत्तम लक्ष्मी मुहूर्त';
          case 'ta': return 'தங்கம் மற்றும் ஆபரணங்கள் வாங்க புஷ்ய அமிர்த யோக நேரம்';
          case 'te': return 'బంగారు ఆభరణాల కొనుగోలుకు పుష్య అమృత యోగ శుభ సమయం';
          case 'ml': return 'സ്വർണ്ണാഭരണങ്ങൾ വാങ്ങാൻ ഐശ്വര്യപ്രദമായ ശുഭ മുഹൂർത്തം';
          case 'sa': return 'पुष्ययोगे स्वर्णाभरणक्रयणं समृद्धिकरम्';
          default: return 'Pushya Amrit & Venus-ruled windows for multiplying auspicious wealth';
        }
      case 'upanayana':
        switch (lang) {
          case 'kn': return 'ಗಾಯತ್ರೀ ಮಂತ್ರೋಪದೇಶ, ಬ್ರಹ್ಮೋಪದೇಶ ಹಾಗೂ ವೇದಾಧ್ಯಯನ ಆರಂಭದ ಶುಭ ಗುರು ಹೋರೆ';
          case 'hi': return 'गायत्री उपदेश एवं वेदाध्ययन दीक्षा के लिए श्रेष्ठ गुरु होरा';
          case 'ta': return 'காயத்ரி உபதேசம் மற்றும் வேதாப்பியாசத்திற்கான சுப குரு ஹோரை';
          case 'te': return 'గాయత్రీ మంత్రోపదేశం మరియు వేదాధ్యయనానికి శుభ గురు హోర';
          case 'ml': return 'ഉപനയനത്തിനും ഗായത്രീ മന്ത്രോപദേശത്തിനുമുള്ള ശുഭ മുഹൂർത്തം';
          case 'sa': return 'वेदारंभं गायत्री उपदेशाय शुभ गुरुहोरा';
          default: return 'Auspicious Guru Hora for Vedic initiation and Gayatri Upadesha';
        }
      case 'borewell':
        switch (lang) {
          case 'kn': return 'ಜಲ ರಾಶಿ, ಶುಭ ನಕ್ಷತ್ರ ಹಾಗೂ ಉತ್ತಮ ಜಲಮೂಲ ಲಭ್ಯತೆಗಾಗಿ ಬೋರ್‌ವೆಲ್ ಮುಹೂರ್ತ';
          case 'hi': return 'जल राशि और उत्तम जल प्राप्ति के लिए बोरवेल एवं कूप खनन मुहूर्त';
          case 'ta': return 'நிலத்தடி நீர் பெருகுவதற்கான ஜல ராசி போர்வெல் நேரம்';
          case 'te': return 'పుష్కలమైన నీటి లభ్యత కోసం జల రాశి బోర్వెల్ శుభ ముహూర్తం';
          case 'ml': return 'ജല സമൃദ്ധിക്കായുള്ള ബോർവെൽ കുഴിക്കൽ ശുഭ മുഹൂർത്തം';
          case 'sa': return 'जलराशि शुभयोगे कूपखननमुहूर्तः';
          default: return 'Water constellation (Jala Rashi) alignments for plentiful underground yield';
        }
      case 'annaprashana':
        switch (lang) {
          case 'kn': return 'ಮಗುವಿನ ಆರೋಗ್ಯ, ಜೀರ್ಣಶಕ್ತಿ ಮತ್ತು ದೀರ್ಘಾಯುಷ್ಯಕ್ಕಾಗಿ ಪ್ರಥಮ ಅನ್ನಪ್ರಾಶನ';
          case 'hi': return 'शिशु के स्वास्थ्य और आरोग्य के लिए प्रथम अन्नप्राशन का पावन मुहूर्त';
          case 'ta': return 'குழந்தையின் ஆரோக்கியம் மற்றும் நலத்திற்கான முதன்முறை அன்னபிராசனம்';
          case 'te': return 'శిశువు ఆరోగ్యం, దీర్ఘాయువు కోసం మొదటి అన్నప్రాశన శుభ సమయం';
          case 'ml': return 'കുഞ്ഞിന്റെ ആദ്യ ചോറൂണിനായുള്ള ശുഭ അന്നപ്രാശനം';
          case 'sa': return 'आरोग्यपुष्टिदं प्रथमान्नप्राशनमुहूर्तम्';
          default: return 'First solid food feeding ensuring infant health, digestive fire, and immunity';
        }
      default:
        return activeOption.tagline;
    }
  };

  const getLocalizedVedicGuidance = (item: EventShubhaMuhurta, lang: SupportedLanguage) => {
    switch (item.eventType) {
      case 'marriage':
        switch (lang) {
          case 'kn': return `${getLocalizedNakshatraName(item.nakshatra, lang)} ನಕ್ಷತ್ರವು ದಾಂಪತ್ಯ ಸೌಖ್ಯ ಹಾಗೂ ದೀರ್ಘಾಯುಷ್ಯ ನೀಡುತ್ತದೆ. ಲಗ್ನ ಶುದ್ಧಿ ಪರಿಪೂರ್ಣವಾಗಿದೆ.`;
          case 'hi': return `${getLocalizedNakshatraName(item.nakshatra, lang)} नक्षत्र दांपत्य सुख व दीर्घायु प्रदान करता है। लग्न शुद्धि सुनिश्चित है।`;
          case 'ta': return `${getLocalizedNakshatraName(item.nakshatra, lang)} நட்சத்திரம் திருமண சுகத்தையும் நல்வாழ்வையும் அளிக்கிறது.`;
          case 'te': return `${getLocalizedNakshatraName(item.nakshatra, lang)} నక్షత్రం దాంపత్య సౌఖ్యం మరియు ఆయురారోగ్యాలు ప్రసాదిస్తుంది.`;
          case 'ml': return `${getLocalizedNakshatraName(item.nakshatra, lang)} നക്ഷത്രം ദാമ്പത്യ സൗഖ്യവും ഐശ്വര്യവും പ്രദാനം ചെയ്യുന്നു.`;
          case 'sa': return `${getLocalizedNakshatraName(item.nakshatra, lang)} नक्षत्रं दांपत्यसौख्यं दीर्घायुश्च प्रयच्छति।`;
          default: return item.specialNotes;
        }
      case 'houseWarming':
        switch (lang) {
          case 'kn': return 'ಪೂರ್ವ ದಿಕ್ಕಿಗೆ ಮುಖಮಾಡಿ ಹಾಲು ಉಕ್ಕಿಸಿ, ಮಂಗಲ ಕಲಶ ಹಿಡಿದು ಬಲಗಾಲಿಟ್ಟು ಪ್ರವೇಶಿಸಿ.';
          case 'hi': return 'पूर्व दिशा की ओर मुख करके दुग्ध उफानें, मंगल कलश लेकर दाहिने पैर से गृह प्रवेश करें।';
          case 'ta': return 'கிழக்கு நோக்கி பால் காய்ச்சி, மங்கல கலசத்துடன் வலது கால் வைத்து நுழையுங்கள்.';
          case 'te': return 'తూర్పు ముఖంగా పాలు పొంగించి, మంగళ కలశంతో కుడికాలు పెట్టి గృహప్రవేశం చేయండి.';
          case 'ml': return 'കിഴക്കോട്ട് നോക്കി പാൽ തിളപ്പിച്ച്, മംഗളകലശവുമായി വലതുകാൽ വെച്ച് പ്രവേശിക്കുക.';
          case 'sa': return 'पूर्वाभिमुखं क्षीरं क्वथयित्वा मङ्गलकलशेन दक्षिणपादेन गृहप्रवेशः कार्यः।';
          default: return item.specialNotes;
        }
      case 'vehiclePurchase':
        switch (lang) {
          case 'kn': return 'ವಾಹನ ಸ್ವೀಕರಿಸಿದ ತಕ್ಷಣ ಗಣೇಶ ಪೂಜೆ ನೆರವೇರಿಸಿ. ಮೊದಲ ಪ್ರಯಾಣ ದಕ್ಷಿಣ ದಿಕ್ಕಿಗೆ ಮಾಡಬೇಡಿ.';
          case 'hi': return 'वाहन लेते ही गणेश पूजा करें। पहली यात्रा दक्षिण दिशा में न करें।';
          case 'ta': return 'வாகனம் வாங்கியவுடன் விநாயகர் பூஜை செய்யவும். முதல் பயணம் தெற்கு நோக்கி வேண்டாம்.';
          case 'te': return 'వాహనం తీసుకున్న వెంటనే గణపతి పూజ చేయండి. మొదటి ప్రయాణం దక్షిణం వైపు చేయవద్దు.';
          case 'ml': return 'വാഹനം ലഭിച്ചയുടൻ ഗണപതി പൂജ നടത്തുക. ആദ്യ യാത്ര തെക്കോട്ട് വേണ്ട.';
          case 'sa': return 'वाहनग्रहणे सति सद्यः गणेशपूजनं कुर्यात्।';
          default: return item.specialNotes;
        }
      case 'namingCeremony':
        switch (lang) {
          case 'kn': return 'ತಂದೆ ಅಥವಾ ಸೋದರಮಾವ ಮಗುವಿನ ಬಲಕಿವಿಯಲ್ಲಿ ಶಾಸ್ತ್ರೋಕ್ತ ಹೆಸರನ್ನು ಉಸುರುವುದು.';
          case 'hi': return 'पिता या मामा शिशु के दाहिने कान में वेदोक्त नाम का उच्चारण करें।';
          case 'ta': return 'தந்தை அல்லது தாய்மாமன் குழந்தையின் வலது காதில் பெயரை மும்முறை கூறவும்.';
          case 'te': return 'తండ్రి లేదా మేనమామ శిశువు కుడి చెవిలో వేదోక్త నామాన్ని ఉచ్ఛరించాలి.';
          case 'ml': return 'പിതാവോ അമ്മാവനോ കുഞ്ഞിന്റെ വലതുചെവിയിൽ പേര് മന്ത്രിക്കുക.';
          case 'sa': return 'पिता मातृलो वा शिशोः दक्षिणकर्णे नाम उच्चारयेत्।';
          default: return item.specialNotes;
        }
      case 'propertyPurchase':
        switch (lang) {
          case 'kn': return 'ಶುಭ ಮುಹೂರ್ತದಲ್ಲಿ ಪೂರ್ವ ಅಥವಾ ಈಶಾನ್ಯ ಮುಖವಾಗಿ ಕುಳಿತು ನೋಂದಣಿ ಪತ್ರಗಳಿಗೆ ಸಹಿ ಹಾಕಿ.';
          case 'hi': return 'शुभ मुहूर्त में पूर्व अथवा ईशान कोण की ओर मुख करके रजिस्ट्री पर हस्ताक्षर करें।';
          case 'ta': return 'சுப நேரத்தில் கிழக்கு அல்லது வடகிழக்கு நோக்கி அமர்ந்து ஒப்பந்தத்தில் கையொப்பமிடுங்கள்.';
          case 'te': return 'శుభ సమయంలో తూర్పు లేదా ఈశాన్యం ముఖంగా కూర్చుని పత్రాలపై సంతకం చేయండి.';
          case 'ml': return 'ശുഭ മുഹൂർത്തത്തിൽ കിഴക്കോട്ടോ വടക്കുകിഴക്കോട്ടോ നോക്കി ഒപ്പുവെക്കുക.';
          case 'sa': return 'शुभकाले पूर्वाभिमुखं वा ऐशान्याभिमुखं वा हस्ताक्षरं कुर्यात्।';
          default: return item.specialNotes;
        }
      case 'businessStart':
        switch (lang) {
          case 'kn': return 'ಹಸುವಿನ ತುಪ್ಪದ ದೀಪ ಬೆಳಗಿಸಿ. ಲಾಭ ಚೋಘಡಿಯಾ ಸಮಯದಲ್ಲಿ ಪ್ರಥಮ ವಹಿವಾಟು ನಡೆಸಿ.';
          case 'hi': return 'गोघृत का दीपक जलाएं। लाभ चौघड़िया के समय प्रथम व्यापारिक लेन-देन करें।';
          case 'ta': return 'பசு நெய் தீபம் ஏற்றுங்கள். லாப சௌகடியா நேரத்தில் முதல் வர்த்தகம் தொடங்குங்கள்.';
          case 'te': return 'ఆవు నెయ్యితో దీపం వెలిగించండి. లాభ చౌఘడియా సమయంలో తొలి వ్యాపార లావాదేవీ జరపండి.';
          case 'ml': return 'പശുവിൻ നെയ്യ് വിളക്ക് കൊളുത്തുക. ലാഭ ചോഘടിയ സമയത്ത് ആദ്യ ഇടപാട് നടത്തുക.';
          case 'sa': return 'गोघृतदीपं प्रज्वाल्य लाभवेलायां प्रथमव्यवहारं कुर्यात्।';
          default: return item.specialNotes;
        }
      case 'goldPurchase':
        switch (lang) {
          case 'kn': return 'ಶುಭ ಪುಷ್ಯ / ಲಕ್ಷ್ಮೀ ಹೋರೆಯಲ್ಲಿ ಆಭರಣ ಖರೀದಿ ಮಾಡಿ, ಲಕ್ಷ್ಮೀ ದೇವಿಗೆ ಅರ್ಪಿಸಿ ಧರಿಸಿ.';
          case 'hi': return 'शुभ पुष्य अथवा लक्ष्मी होरा में स्वर्ण खरीदें, भगवती को अर्पित कर धारण करें।';
          case 'ta': return 'சுப புஷ்ய / லக்ஷ்மி ஹோரையில் தங்கம் வாங்கி அம்பிகைக்கு சமர்ப்பித்து அணியுங்கள்.';
          case 'te': return 'శుభ పుష్య / లక్ష్మీ హోరలో బంగారం కొని, అమ్మవారికి సమర్పించి ధరించండి.';
          case 'ml': return 'ശുഭ പുഷ്യ / ലക്ഷ്മി ഹോരയിൽ സ്വർണ്ണം വാങ്ങി ദേവിക്ക് സമർപ്പിക്കുക.';
          case 'sa': return 'पुष्ययोगे महालक्ष्मीहोरायां स्वर्णाभरणं क्रीत्वा देव्यायै समर्पयेत्।';
          default: return item.specialNotes;
        }
      case 'upanayana':
        switch (lang) {
          case 'kn': return 'ಶುಭ ಗುರು ಹೋರೆಯಲ್ಲಿ ಗಾಯತ್ರೀ ಬ್ರಹ್ಮೋಪದೇಶ ಹಾಗೂ ಸೂರ್ಯ ನಮಸ್ಕಾರ ನೆರವೇರಿಸಿ.';
          case 'hi': return 'शुभ गुरु होरा में गायत्री ब्रह्मोपदेश एवं सूर्य दर्शन कराएं।';
          case 'ta': return 'சுப குரு ஹோரையில் காயத்ரி பிரம்மோபதேசம் செய்விக்கவும்.';
          case 'te': return 'శుభ గురు హోరలో గాయత్రీ బ్రహ్మోపదేశం నెరవేర్చండి.';
          case 'ml': return 'ശുഭ ഗുരു ഹോരയിൽ ഗായത്രീ ബ്രഹ്മോപദേശം നൽകുക.';
          case 'sa': return 'शुभगुरुहोरायां गायत्रीब्रह्मोपदेशं कारयेत्।';
          default: return item.specialNotes;
        }
      case 'borewell':
        switch (lang) {
          case 'kn': return 'ಈಶಾನ್ಯ ದಿಕ್ಕಿನಲ್ಲಿ ವರುಣ ಹಾಗೂ ಗಂಗಾ ಪೂಜೆ ನೆರವೇರಿಸಿ ಕೊರೆಯುವ ಕಾರ್ಯ ಆರಂಭಿಸಿ.';
          case 'hi': return 'ईशान कोण में वरुण एवं गंगा पूजन कर बोरवेल का कार्य आरंभ करें।';
          case 'ta': return 'வடகிழக்கு திசையில் வருண பூஜை செய்து பணியை தொடங்குங்கள்.';
          case 'te': return 'ఈశాన్య మూలన వరుణ మరియు గంగ పూజ చేసి బోరు తవ్వకం ప్రారంభించండి.';
          case 'ml': return 'വടക്കുകിഴക്ക് ദിശയിൽ വരുണ പൂജ നടത്തി പണി തുടങ്ങുക.';
          case 'sa': return 'ऐशान्ये वरुणगङ्गापूजनं कृत्वा कूपखननमारभेत।';
          default: return item.specialNotes;
        }
      case 'annaprashana':
        switch (lang) {
          case 'kn': return 'ಬೆಳ್ಳಿ ಚಮಚದಿಂದ ದೇವರಿಗೆ ನೈವೇದ್ಯ ಮಾಡಿದ ಪಾಯಸವನ್ನು ತಾಯಿಯ ತೊಡೆಯ ಮೇಲಿರುವ ಮಗುವಿಗೆ ಉಣಿಸಿ.';
          case 'hi': return 'चांदी की चम्मच से देव-प्रसाद खीर माता की गोद में बैठे शिशु को चखाएं।';
          case 'ta': return 'வெள்ளி ஸ்பூனில் இறைவனுக்கு படைத்த பாயசத்தை மடியில் உள்ள குழந்தைக்கு ஊட்டவும்.';
          case 'te': return 'వెండి చెంచాతో దేవుడికి నైవేద్యం పెట్టిన పాయసాన్ని తల్లి ఒడిలో ఉన్న శిశువుకు తినిపించండి.';
          case 'ml': return 'വെള്ളി സ്പൂണിൽ നിവേദിച്ച പായസം അമ്മയുടെ മടിയിലിരിക്കുന്ന കുഞ്ഞിന് നൽകുക.';
          case 'sa': return 'रजतचमसेन देवाय निवेदितं पायसं मात्रङ्के स्थिताय बालकाय भोजयेत्।';
          default: return item.specialNotes;
        }
      default:
        return item.specialNotes;
    }
  };

  // Calculate upcoming muhurtas for chosen ceremony & location
  const muhurtasList: EventShubhaMuhurta[] = useMemo(() => {
    const today = new Date();
    return getUpcomingEventMuhurtas(selectedEvent, today, 8, userProfile.location);
  }, [selectedEvent, userProfile.location]);

  const activeOption = EVENT_OPTIONS.find((e) => e.type === selectedEvent) || EVENT_OPTIONS[0];

  const handleAddQuickReminder = (item: EventShubhaMuhurta) => {
    const key = `${item.eventType}_${item.dateStr}`;
    onAddReminder({
      title: `${getEventTitle(item.eventType)} - Shubha Muhurta (${item.shubhaWindow})`,
      dateStr: item.dateStr,
      category: 'muhurta',
      notifyDaysBefore: [1, 3, 7],
      notes: `${item.specialNotes} | Lagna: ${item.lagna} | ${item.avoidWindow}`,
    });
    setAddedIds((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner with Figma-grade clean Vedic styling */}
      <div className="bg-gradient-to-br from-amber-900 via-amber-800 to-orange-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/30 text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('universalMuhurtaTag')}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-serif font-black tracking-tight mb-2">
            {t('muhurtaFinderTitle')}
          </h2>
          <p className="text-sm sm:text-base text-amber-100/90 leading-relaxed font-normal">
            {t('muhurtaFinderSubtitle')}
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t border-amber-700/60 text-xs text-amber-200">
            <span>{t('location')}: <strong>{userProfile.location}</strong></span>
            <span>·</span>
            <span>{t('profile')}: <strong className="capitalize">{getLocalizedOccupationTitle(userProfile.occupation || userProfile.role, language)}</strong></span>
            <span>·</span>
            <span>{t('ayanam')}: <strong>{t('lahiriAyanamsha')}</strong></span>
          </div>
        </div>
      </div>

      {/* Ceremony Category Switcher Grid */}
      <div className="bg-white rounded-3xl border border-amber-200/80 p-4 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-amber-700" />
            <h3 className="font-serif font-bold text-slate-900 text-sm sm:text-base">
              {t('selectCeremony')}
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-medium">
            {t('ceremoniesSupported')}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {EVENT_OPTIONS.map((opt) => {
            const isSelected = selectedEvent === opt.type;
            return (
              <button
                key={opt.type}
                type="button"
                onClick={() => setSelectedEvent(opt.type)}
                className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between gap-2 group ${
                  isSelected
                    ? 'border-amber-600 bg-amber-50 text-amber-950 font-bold shadow-sm ring-2 ring-amber-500/20'
                    : 'border-slate-200 bg-white hover:border-amber-300 hover:bg-slate-50/80 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className={`p-2 rounded-xl ${isSelected ? 'bg-amber-600/10' : 'bg-slate-100 group-hover:bg-amber-100/50'} transition-colors`}>
                    {opt.icon}
                  </div>
                  {isSelected && (
                    <span className="w-2 h-2 rounded-full bg-amber-600 animate-pulse" />
                  )}
                </div>

                <div>
                  <div className="text-xs sm:text-sm font-bold leading-tight">
                    {getEventTitle(opt.type)}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1 line-clamp-1">
                    {getLocalizedDeityName(opt.deity, language)}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Event Details Header */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-white rounded-2xl border border-amber-200 shadow-xs shrink-0">
            {activeOption.icon}
          </div>
          <div>
            <h3 className="font-serif font-black text-lg text-slate-900">
              {getEventTitle(activeOption.type)} -{' '}
              <span className="text-amber-800">
                {t('upcomingDates')}
              </span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              {getEventDescription(activeOption.type, language)}
            </p>
          </div>
        </div>

        <div className="px-4 py-2 bg-white rounded-2xl border border-amber-200/80 text-xs text-amber-950 shrink-0 font-medium">
          {t('deity')} <strong>{getLocalizedDeityName(activeOption.deity, language)}</strong>
        </div>
      </div>

      {/* Muhurta Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {muhurtasList.map((item, idx) => {
          const reminderKey = `${item.eventType}_${item.dateStr}`;
          const isAdded = !!addedIds[reminderKey];

          return (
            <div
              key={idx}
              className={`bg-white rounded-3xl border border-amber-200/90 p-5 sm:p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 ${
                isElder ? 'text-base' : ''
              }`}
            >
              {/* Card Header: Date & Auspicious rating */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-xs">
                      {getLocalizedVaraName(item.dayName, language)}
                    </span>
                    <span className="text-xs font-bold text-slate-500">{formatDateDDMMYYYY(item.dateStr)}</span>
                  </div>
                  <div className="font-serif font-bold text-lg text-slate-900 mt-1">
                    {getLocalizedTithiName(item.tithi, language)} · {getLocalizedNakshatraName(item.nakshatra, language)}
                  </div>
                </div>

                <span className="px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-xs font-bold shrink-0">
                  {item.suitability.startsWith('Uttama') ? t('good') : t('neutral')}
                </span>
              </div>

              {/* Exact Shubha Timing Display (Requirement #2) */}
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-900">
                  <Clock className="w-4 h-4 text-emerald-700" />
                  <span>{t('bestTime')}</span>
                </div>
                <div className="text-base sm:text-lg font-bold text-emerald-950">
                  {item.shubhaWindow}
                </div>
                {item.secondaryWindow && (
                  <div className="text-xs text-emerald-800 font-medium">
                    {t('secondaryWindow')} <strong>{item.secondaryWindow}</strong>
                  </div>
                )}
                <div className="text-[11px] text-emerald-700">
                  {t('favorableLagnas')} <strong>{item.lagna}</strong>
                </div>
              </div>

              {/* Inauspicious Avoid Window */}
              <div className="bg-rose-50/60 border border-rose-200 rounded-2xl p-3 flex items-start gap-2.5 text-xs text-rose-900">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <strong>{t('avoidTime')}</strong> {item.avoidWindow}
                </div>
              </div>

              {/* Special Vedic Ritual Notes */}
              <div className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-2xl">
                <strong>{t('vedicGuidance')}</strong> {getLocalizedVedicGuidance(item, language)}
              </div>

              {/* Card Action Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onSelectDate(item.dateStr)}
                  className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>{t('viewDetails')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => handleAddQuickReminder(item)}
                  disabled={isAdded}
                  className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    isAdded
                      ? 'bg-emerald-600 text-white cursor-default'
                      : 'bg-amber-600 hover:bg-amber-700 text-white shadow-xs'
                  }`}
                >
                  {isAdded ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{t('reminderAdded')}</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>{t('addReminder')}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {muhurtasList.length === 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-slate-500">
          <Calendar className="w-12 h-12 mx-auto text-slate-300 mb-3" />
          <h4 className="text-base font-bold text-slate-800">{t('noImmediateMuhurta')}</h4>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            {t('noMuhurtaDesc')}
          </p>
        </div>
      )}
    </div>
  );
};
