import React, { useState } from 'react';
import {
  X,
  Sparkles,
  BookOpen,
  Check,
  AlertCircle,
  Loader2,
  HelpCircle,
  Compass,
} from 'lucide-react';
import { Sampradaya } from '../types/panchanga';
import { SupportedLanguage } from '../utils/translations';
import { parseJsonResponse } from '../utils/safeApiJson';

export interface HeritageAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: SupportedLanguage;
  currentSurname?: string;
  currentDistrict?: string;
  currentState?: string;
  onApplyHeritage: (data: {
    gotra?: string;
    bariOrBali?: string;
    sampradaya?: Sampradaya;
    familyDeity?: string;
  }) => void;
}

interface HeritageResult {
  probableGotras: string[];
  recommendedGotra: string;
  probableSampradayas: string[];
  recommendedSampradaya: string;
  probableKuladevatas: string[];
  recommendedKuladevata: string;
  explanation: string;
}

export const HeritageAssistantModal: React.FC<HeritageAssistantModalProps> = ({
  isOpen,
  onClose,
  language = 'en',
  currentSurname = '',
  currentDistrict = '',
  currentState = 'Karnataka',
  onApplyHeritage,
}) => {
  const [surname, setSurname] = useState(currentSurname);
  const [nativeDistrict, setNativeDistrict] = useState(currentDistrict);
  const [nativeState, setNativeState] = useState(currentState);
  const [communityOrTradition, setCommunityOrTradition] = useState('');
  const [ancestralDeityClues, setAncestralDeityClues] = useState('');
  const [familyCustoms, setFamilyCustoms] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<HeritageResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Selected choices
  const [selectedGotra, setSelectedGotra] = useState<string>('');
  const [selectedSampradaya, setSelectedSampradaya] = useState<Sampradaya>('smartha');
  const [selectedKuladevata, setSelectedKuladevata] = useState<string>('');

  if (!isOpen) return null;

  const isKn = language === 'kn';

  const mapToSampradaya = (raw: string): Sampradaya => {
    const lower = raw.toLowerCase();
    if (lower.includes('madhva') || lower.includes('dvaita') || lower.includes('udupi')) return 'madhva';
    if (lower.includes('vaishnava') || lower.includes('ramanuja') || lower.includes('iyengar')) return 'vaishnava';
    if (lower.includes('shaiva') || lower.includes('veerashaiva') || lower.includes('lingayat')) return 'shaiva';
    if (lower.includes('smartha') || lower.includes('advaita') || lower.includes('shringeri') || lower.includes('shankara')) return 'smartha';
    return 'general';
  };

  const handleConsultAI = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/gemini/heritage-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          surname,
          nativeDistrict,
          nativeState,
          communityOrTradition,
          ancestralDeityClues,
          familyCustoms,
        }),
      });

      const data = await parseJsonResponse<HeritageResult>(response);
      if (!data) {
        throw new Error('Failed to reach Vedic Heritage Assistant');
      }
      setResult(data);
      setSelectedGotra(data.recommendedGotra || data.probableGotras[0] || 'Kashyapa');
      setSelectedSampradaya(mapToSampradaya(data.recommendedSampradaya || 'Smartha'));
      setSelectedKuladevata(data.recommendedKuladevata || data.probableKuladevatas[0] || 'Sri Venkateshwara');
    } catch (err: unknown) {
      console.error(err);
      setError('Unable to analyze heritage lineage right now. Please try again or select defaults.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = () => {
    onApplyHeritage({
      gotra: selectedGotra,
      bariOrBali: selectedGotra,
      sampradaya: selectedSampradaya,
      familyDeity: selectedKuladevata,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-amber-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-700 via-orange-600 to-amber-900 px-5 sm:px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-amber-200" />
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold">
                {isKn ? 'AI ವೈದಿಕ ಪಾರಂಪರಿಕ ಮಾರ್ಗದರ್ಶಿ' : 'AI Vedic Heritage & Lineage Assistant'}
              </h2>
              <p className="text-[11px] text-amber-100/90">
                {isKn
                  ? 'ನಿಮ್ಮ ಗೋತ್ರ, ಬಳಿ, ಸಂಪ್ರದಾಯ ಹಾಗೂ ಕುಲದೇವರನ್ನು ಗುರುತಿಸಲು ಸಹಾಯ'
                  : 'Discover your ancestral Gotra, Bali, Sampradaya & Family Deity from regional traditions'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form & Consultation Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {!result ? (
            <form onSubmit={handleConsultAI} className="space-y-4">
              <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                <HelpCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <span>
                  {isKn
                    ? 'ನಿಮ್ಮ ಮನೆತನದ ಹೆಸರು, ಹಿರಿಯರ ಊರು ಅಥವಾ ಕುಟುಂಬದ ಆಚರಣೆಗಳ ಸುಳಿವುಗಳನ್ನು ನೀಡಿ. AI ವಿದ್ವಾಂಸರು ಸಂಬಂಧಿತ ವೈದಿಕ ಸಂಪ್ರದಾಯಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತಾರೆ.'
                    : 'Provide clues about your surname, ancestral town/district, and traditional customs. The assistant will map them to regional Vedic genealogies.'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    {isKn ? 'ಉಪನಾಮ / ಮನೆತನದ ಹೆಸರು (Surname)' : 'Surname / Family Name'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Rao, Bhat, Acharya, Hegde, Sharma, Shetty..."
                    value={surname}
                    onChange={(e) => setSurname(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    {isKn ? 'ಹಿರಿಯರ ಮೂಲ ಊರು / ಜಿಲ್ಲೆ' : 'Ancestral Native Town / District'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Udupi, Kundapura, Shivamogga, Tanjore..."
                    value={nativeDistrict}
                    onChange={(e) => setNativeDistrict(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    {isKn ? 'ರಾಜ್ಯ' : 'State'}
                  </label>
                  <input
                    type="text"
                    value={nativeState}
                    onChange={(e) => setNativeState(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    {isKn ? 'ಸಮುದಾಯ / ಪದ್ಧತಿಯ ಸುಳಿವು' : 'Community / Regional Clues (Optional)'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Coastal Karnataka, Tuluva, Deshastha, Tamil Brahmin..."
                    value={communityOrTradition}
                    onChange={(e) => setCommunityOrTradition(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  {isKn ? 'ಮನೆ ದೇವರು ಅಥವಾ ಭೇಟಿ ನೀಡುವ ದೇವಾಲಯದ ನೆನಪು' : 'Ancestral Temple or Deity Visited by Elders'}
                </label>
                <input
                  type="text"
                  placeholder="e.g. Visited Kollur Mookambika, Tirupati Venkateshwara, Dharmasthala, or village deity..."
                  value={ancestralDeityClues}
                  onChange={(e) => setAncestralDeityClues(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  {isKn ? 'ಕುಟುಂಬದ ಪ್ರಮುಖ ಹಬ್ಬಗಳು' : 'Special Family Customs or Annual Festivals'}
                </label>
                <input
                  type="text"
                  placeholder="e.g. Annual Nagaradhane, Gauri Habba, Satyanarayana Puja, Deepavali..."
                  value={familyCustoms}
                  onChange={(e) => setFamilyCustoms(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {error && (
                <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2 border border-red-200">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white rounded-2xl text-xs sm:text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{isKn ? 'ಪಾರಂಪರಿಕ ದಾಖಲೆಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...' : 'Consulting Vedic Heritage Scholar...'}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>{isKn ? 'ನನ್ನ ಗೋತ್ರ & ಕುಲದೇವರನ್ನು ಶಿಫಾರಸು ಮಾಡಿ' : 'Discover My Gotra & Kuladevata'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-5 animate-in fade-in">
              {/* Scholar's Analysis Box */}
              <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-2xl text-xs text-stone-800 leading-relaxed">
                <div className="font-bold text-amber-950 uppercase tracking-wider text-[11px] mb-1 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-amber-700" />
                  <span>{isKn ? 'ವಿದ್ವಾಂಸರ ಪಾರಂಪರಿಕ ವಿಶ್ಲೇಷಣೆ' : "Vedic Scholar's Lineage Insight"}</span>
                </div>
                <p>{result.explanation}</p>
              </div>

              {/* Gotra Selector */}
              <div>
                <label className="text-xs font-bold text-stone-800 uppercase tracking-wider block mb-2">
                  {isKn ? '1. ಶಿಫಾರಸು ಮಾಡಲಾದ ಗೋತ್ರ / ಬಳಿ' : '1. Recommended Gotra / Bali'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {result.probableGotras.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setSelectedGotra(g)}
                      className={`p-2.5 rounded-xl border text-xs font-semibold text-center transition-all ${
                        selectedGotra === g
                          ? 'border-amber-600 bg-amber-100/80 text-amber-950 ring-2 ring-amber-500/20 shadow-2xs'
                          : 'border-stone-200 bg-white hover:bg-stone-50 text-stone-700'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sampradaya Selector */}
              <div>
                <label className="text-xs font-bold text-stone-800 uppercase tracking-wider block mb-2">
                  {isKn ? '2. ಸಂಪ್ರದಾಯ' : '2. Recommended Sampradaya'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(['smartha', 'madhva', 'vaishnava', 'shaiva', 'general'] as Sampradaya[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedSampradaya(s)}
                      className={`p-2.5 rounded-xl border text-xs font-semibold capitalize text-left transition-all ${
                        selectedSampradaya === s
                          ? 'border-amber-600 bg-amber-100/80 text-amber-950 ring-2 ring-amber-500/20 shadow-2xs'
                          : 'border-stone-200 bg-white hover:bg-stone-50 text-stone-700'
                      }`}
                    >
                      {s === 'smartha' && 'Smartha (Advaita)'}
                      {s === 'madhva' && 'Madhva (Dvaita)'}
                      {s === 'vaishnava' && 'Sri Vaishnava (Ramanuja)'}
                      {s === 'shaiva' && 'Shaiva / Veerashaiva'}
                      {s === 'general' && 'General Devotee'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Kuladevata Selector */}
              <div>
                <label className="text-xs font-bold text-stone-800 uppercase tracking-wider block mb-2">
                  {isKn ? '3. ಸಂಭಾವ್ಯ ಕುಲದೇವರು / ಮನೆ ದೇವರು' : '3. Probable Family Deity (Kuladevata)'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {result.probableKuladevatas.map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setSelectedKuladevata(k)}
                      className={`p-3 rounded-2xl border text-xs font-semibold text-left transition-all flex items-center justify-between ${
                        selectedKuladevata === k
                          ? 'border-amber-600 bg-amber-100/80 text-amber-950 ring-2 ring-amber-500/20 shadow-2xs'
                          : 'border-stone-200 bg-white hover:bg-stone-50 text-stone-700'
                      }`}
                    >
                      <span>{k}</span>
                      {selectedKuladevata === k && <Check className="w-4 h-4 text-amber-700 flex-shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="text-[11px] text-stone-500 italic">
                * {isKn
                  ? 'ಸೂಚನೆ: ಈ ವಿವರಗಳನ್ನು ನಿಮ್ಮ ಕುಟುಂಬದ ಹಿರಿಯರು ಅಥವಾ ಮನೆ ಪುರೋಹಿತರೊಂದಿಗೆ ದೃಢಪಡಿಸಿಕೊಳ್ಳುವುದು ಶ್ರೇಷ್ಠ.'
                  : 'Note: You may confirm these with family elders or your family priest during your next visit.'}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-stone-100 border-t border-stone-200 flex items-center justify-between gap-3">
          {result ? (
            <>
              <button
                type="button"
                onClick={() => setResult(null)}
                className="px-4 py-2 rounded-xl border border-stone-300 text-xs font-bold text-stone-700 hover:bg-stone-200 transition-colors"
              >
                {isKn ? 'ಮರು ಪ್ರಶ್ನಿಸಿ' : 'Ask Again'}
              </button>
              <button
                type="button"
                onClick={handleApply}
                className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-md transition-colors flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>{isKn ? 'ಪ್ರೊಫೈಲ್‌ಗೆ ಅನ್ವಯಿಸಿ' : 'Apply to My Profile'}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="ml-auto px-4 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-700 text-xs font-bold transition-colors"
            >
              {isKn ? 'ರದ್ದುಮಾಡಿ' : 'Cancel'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
