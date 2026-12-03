import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Send,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  User,
  Compass,
} from 'lucide-react';
import { PanchangaDay, UserRole, UserProfile } from '../types/panchanga';
import {
  getTranslation,
  getLocalizedTithiName,
  getLocalizedNakshatraName,
  LANGUAGE_OPTIONS,
} from '../utils/translations';
import { parseJsonResponse } from '../utils/safeApiJson';
import { buildJyotirVedaSystemInstruction } from '../utils/aiVoicePersona';
import { audioNarration } from '../utils/audioNarration';

interface MuhurtaAdvisorModalProps {
  day: PanchangaDay | null;
  onClose: () => void;
  userRole: UserRole;
  profile: UserProfile;
}

export const MuhurtaAdvisorModal: React.FC<MuhurtaAdvisorModalProps> = ({
  day,
  onClose,
  userRole,
  profile,
}) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const t = (k: string) => getTranslation(profile.language, k);
  const [advice, setAdvice] = useState<{
    verdict?: string;
    guidanceTitle?: string;
    detailedExplanation?: string;
    dosAndDonts?: string[];
    roleSpecificAdvice?: string;
    priestReferralNote?: string | null;
  } | null>(null);

  if (!day) return null;

  const activeLanguageName =
    LANGUAGE_OPTIONS.find((l) => l.code === profile.language)?.name || 'English';

  const handleAsk = async (presetQuestion?: string) => {
    const q = presetQuestion || query;
    if (!q.trim()) return;

    const fallbackAdvice = {
      verdict: 'Auspicious',
      guidanceTitle: `${day.tithi.name} and ${day.nakshatra.name} Muhurta Guidance`,
      detailedExplanation: `Today carries the gentle rhythm of ${day.tithi.name} Tithi alongside ${day.nakshatra.name} Nakshatra on ${day.vara}, which supports steady and thoughtful beginnings. Plan your most important steps during Abhijit Muhurta, the midday window of natural balance from ${day.shubhaTimings.abhijit}, and pause new commitments during Rahu Kalam from ${day.ashubhaTimings.rahuKalam}, a brief period better kept for routine work.`,
      dosAndDonts: [
        `Schedule your key beginnings during Abhijit Muhurta (${day.shubhaTimings.abhijit})`,
        `Hold off on signing new agreements or major starts during Rahu Kalam (${day.ashubhaTimings.rahuKalam})`,
        'Light a quiet ghee lamp and remember Lord Ganesha before starting',
      ],
      roleSpecificAdvice: `Bring calm preparation to your ${userRole} priorities today so you move in harmony with ${day.yoga.name} Yoga.`,
      priestReferralNote: 'For major lifecycle samskaras, sit with your family purohit along with your Janma Kundali.',
    };

    try {
      setLoading(true);
      const res = await fetch('/api/gemini/muhurta-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          role: userRole,
          userProfile: profile,
          panchangData: day,
          language: profile.language,
          systemInstruction: buildJyotirVedaSystemInstruction(activeLanguageName),
        }),
      });

      const data = await parseJsonResponse<typeof fallbackAdvice>(res);
      if (data) {
        setAdvice({
          ...data,
          guidanceTitle: data.guidanceTitle ? audioNarration.formatForSpeech(data.guidanceTitle) : data.guidanceTitle,
          detailedExplanation: data.detailedExplanation
            ? audioNarration.formatForSpeech(data.detailedExplanation)
            : data.detailedExplanation,
          roleSpecificAdvice: data.roleSpecificAdvice
            ? audioNarration.formatForSpeech(data.roleSpecificAdvice)
            : data.roleSpecificAdvice,
        });
      } else {
        setAdvice(fallbackAdvice);
      }
    } catch {
      setAdvice(fallbackAdvice);
    } finally {
      setLoading(false);
    }
  };

  const lang = profile.language;
  const PRESET_QUERIES = [
    userRole === 'business'
      ? (lang === 'kn' ? 'ಇಂದು ವಾಣಿಜ್ಯ ಒಪ್ಪಂದಕ್ಕೆ ಸಹಿ ಹಾಕಲು ಮತ್ತು ಹೊಸ ಉತ್ಪನ್ನ ಬಿಡುಗಡೆಗೆ ಸೂಕ್ತವೇ?'
        : lang === 'hi' ? 'क्या आज व्यावसायिक अनुबंध पर हस्ताक्षर एवं उत्पाद लॉन्च करने हेतु अनुकूल है?'
        : lang === 'ta' ? 'இன்று வணிக ஒப்பந்தம் கையெழுத்திட உகந்த நாளா?'
        : lang === 'te' ? 'ఈ రోజు వాణిజ్య ఒప్పందాలపై సంతకం చేయడానికి మరియు ఉత్పత్తులను ప్రారంభించడానికి అనుకూలమా?'
        : lang === 'ml' ? 'ഇന്ന് ബിസിനസ്സ് കരാറുകളിൽ ഒപ്പിടാൻ ഉത്തമമാണോ?'
        : lang === 'sa' ? 'किम् अद्य वाणिज्यसन्धये उत्पादनप्रारम्भाय च अनुकूलम्?'
        : 'Is today favorable to sign a commercial contract and launch a product?')
      : userRole === 'marriage'
      ? (lang === 'kn' ? 'ಇಂದು ಪ್ರಶಸ್ತವಾದ ವಿವಾಹ ಲಗ್ನ ಮತ್ತು ನಕ್ಷತ್ರ ಹೊಂದಾಣಿಕೆ ಇದೆಯೇ?'
        : lang === 'hi' ? 'क्या आज प्रशस्त विवाह लग्न एवं अनुकूल नक्षत्र विद्यमान है?'
        : lang === 'ta' ? 'இன்று திருமண முகூர்த்த லக்னம் உள்ளதா?'
        : lang === 'te' ? 'ఈ రోజు వివాహ లగ్నం మరియు నక్షత్ర అనుకూలత ఉందా?'
        : lang === 'ml' ? 'ഇന്ന് വിവാഹ മുഹൂർത്തവും നക്ഷത്ര പൊരുത്തവും ഉണ്ടോ?'
        : lang === 'sa' ? 'किम् अद्य प्रशस्तविवाहलग्नं नक्षत्रानुकूलता च वर्तते?'
        : 'Does today have an approved Vivaha Lagna and compatible Nakshatra?')
      : (lang === 'kn' ? 'ಈ ತಿಥಿ ಮತ್ತು ವಾರಕ್ಕೆ ಯಾವ ದೇವತಾ ಪೂಜೆ ಅತ್ಯಂತ ಶುಭಪ್ರದ?'
        : lang === 'hi' ? 'इस तिथि एवं वार हेतु कौन सी देव पूजा अत्यंत शुभकारी है?'
        : lang === 'ta' ? 'இந்த திதி மற்றும் கிழமைக்கு எந்த வழிபாடு உகந்தது?'
        : lang === 'te' ? 'ఈ తిథి మరియు వారానికి ఏ దేవత పూజ అత్యంత శ్రేయస్కరం?'
        : lang === 'ml' ? 'ഈ തിഥിക്കും ദിവസത്തിനും ഏത് ദേവതാ പൂജയാണ് ഉത്തമം?'
        : lang === 'sa' ? 'अस्यां तिथौ वारे च कस्य देवस्य पूजा परमशुभप्रदा?'
        : 'Which puja and deity worship is most auspicious for this Tithi and Vara?'),
    lang === 'kn' ? 'ಇಂದು ಸಂಪೂರ್ಣವಾಗಿ ವರ್ಜಿಸಬೇಕಾದ ರಾಹುಕಾಲದ ನಿಖರ ಸಮಯ ಯಾವುದು?'
      : lang === 'hi' ? 'आज पूर्णतः त्याज्य राहुकाल का सटीक समय क्या है?'
      : lang === 'ta' ? 'இன்று தவிர்க்க வேண்டிய இராகு கால நேரம் என்ன?'
      : lang === 'te' ? 'ఈ రోజు పూర్తిగా విడనాడాల్సిన రాహుకాల సమయం ఎంత?'
      : lang === 'ml' ? 'ഇന്ന് പൂർണ്ണമായും ഒഴിവാക്കേണ്ട രാഹുകാല സമയം ഏതാണ്?'
      : lang === 'sa' ? 'अद्य सर्वथा वर्ज्यस्य राहुकालस्य यथार्थसमयः कः?'
      : 'What are the exact hours of Rahu Kalam to strictly avoid today?',
    lang === 'kn' ? 'ಇಂದು ಗೃಹಪ್ರವೇಶ ಅಥವಾ ಹೊಸ ವಾಹನ ಖರೀದಿಯನ್ನು ಮಾಡಬಹುದೇ?'
      : lang === 'hi' ? 'क्या आज गृह प्रवेश अथवा नवीन वाहन क्रय किया जा सकता है?'
      : lang === 'ta' ? 'இன்று கிரகப்பிரவேசம் அல்லது புதிய வாகனம் வாங்கலாமா?'
      : lang === 'te' ? 'ఈ రోజు గృహప్రవేశం లేదా నూతన వాహనం కొనవచ్చా?'
      : lang === 'ml' ? 'ഇന്ന് ഗൃഹപ്രവേശം അല്ലെങ്കിൽ പുതിയ വാഹനം വാങ്ങൽ സാധ്യമാണോ?'
      : lang === 'sa' ? 'किम् अद्य गृहप्रवेशः नूतनवाहनक्रयणं वा कर्तुं शक्यते?'
      : 'Can I perform Griha Pravesh (Housewarming) or buy a vehicle today?',
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-2xl rounded-t-2xl sm:rounded-2xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col h-[92dvh] sm:h-auto sm:max-h-[90vh]">
        
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 shrink-0 bg-gradient-to-r from-amber-900 via-stone-900 to-amber-950 text-white p-4 sm:p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-stone-300 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
            aria-label="Close Advisor"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-1 text-xs text-amber-300 font-semibold uppercase tracking-wider">
            <Compass className="w-4 h-4" />
            <span>{t('templeAdvisorSubtitle')}</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-serif font-bold text-white tracking-tight">
            {t('askTempleAdvisor')}
          </h2>
          <p className="text-xs text-stone-300 mt-1">
            {getLocalizedTithiName(day.tithi.name, lang)} · {t('nakshatra')} {getLocalizedNakshatraName(day.nakshatra.name, lang)}
          </p>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-5 flex-1">
          
          {/* Priest Guidance Guardrail Notice (Incorporates Priest Notes) */}
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              {t('authenticTempleProtocol')}
            </div>
          </div>

          {/* Quick Preset Buttons */}
          <div>
            <label className="block text-xs font-semibold text-stone-600 uppercase tracking-wider mb-2">
              {t('commonInquiries')}
            </label>
            <div className="flex flex-col gap-1.5">
              {PRESET_QUERIES.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setQuery(preset);
                    handleAsk(preset);
                  }}
                  className="text-left text-xs p-2.5 rounded-xl border border-stone-200 hover:border-amber-400 hover:bg-amber-50/50 transition-colors text-stone-700"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Query Input */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider">
              {t('orAskYourQuestion')}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('orAskYourQuestion')}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAsk();
                }}
              />
              <button
                onClick={() => handleAsk()}
                disabled={loading || !query.trim()}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-xs transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                {loading ? <Sparkles className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>{t('consult')}</span>
              </button>
            </div>
          </div>

          {/* Advice Output Card */}
          {advice && (
            <div className="p-4 sm:p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                  advice.verdict?.includes('Auspicious')
                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                    : advice.verdict?.includes('Avoid')
                    ? 'bg-rose-100 text-rose-900 border border-rose-300'
                    : 'bg-amber-100 text-amber-900 border border-amber-300'
                }`}>
                  {t('verdict')} {advice.verdict}
                </span>

                <span className="text-[11px] text-stone-400 font-mono">
                  {day.dateStr}
                </span>
              </div>

              <h4 className="font-serif font-bold text-base text-stone-900">
                {advice.guidanceTitle}
              </h4>

              <div className="text-xs sm:text-sm text-stone-700 leading-relaxed space-y-2 whitespace-pre-wrap">
                {advice.detailedExplanation}
              </div>

              {advice.dosAndDonts && advice.dosAndDonts.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-stone-200">
                  <span className="text-xs font-bold text-stone-900 block">{t('prescribedRitualGuidance')}</span>
                  <ul className="list-disc list-inside text-xs text-stone-600 space-y-1 pl-1">
                    {advice.dosAndDonts.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {advice.roleSpecificAdvice && (
                <div className="p-3 rounded-xl bg-white border border-stone-200 text-xs text-stone-800">
                  <strong className="text-amber-900">{t('focusRecommendationFor')}</strong>{' '}
                  {advice.roleSpecificAdvice}
                </div>
              )}

              {advice.priestReferralNote && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>{t('priestRecommendation')}</strong> {advice.priestReferralNote}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="bg-stone-50 border-t border-stone-200 p-4 px-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:text-stone-900"
          >
            {t('close')}
          </button>
        </div>

      </div>
    </div>
  );
};
