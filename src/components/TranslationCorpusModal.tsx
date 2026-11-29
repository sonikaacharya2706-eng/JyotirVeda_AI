import React from 'react';
import { Globe, ExternalLink, X, BookOpen, Sparkles } from 'lucide-react';
import { SupportedLanguage, getTranslation } from '../utils/translations';

interface TranslationCorpusModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: SupportedLanguage;
}

export const TranslationCorpusModal: React.FC<TranslationCorpusModalProps> = ({
  isOpen,
  onClose,
  language,
}) => {
  if (!isOpen) return null;

  const t = (k: string) => getTranslation(language, k);

  const resources = [
    {
      title: 'IndiaAI Kosh Portal',
      description: 'National repository for AI datasets and linguistic resources enabling multilingual Indian language applications.',
      url: 'https://aikosh.indiaai.gov.in/home',
      badge: 'Portal',
    },
    {
      title: 'IndiaAI Indic Datasets Collection',
      description: 'Curated collection of datasets for Indic NLP, parallel text alignment, and regional localization.',
      url: 'https://aikosh.indiaai.gov.in/home/datasets/192',
      badge: 'Datasets',
    },
    {
      title: 'Samanantar Parallel Corpus',
      description: 'The largest parallel corpus for Indic languages, utilized for robust neural machine translation and cross-lingual understanding.',
      url: 'https://aikosh.indiaai.gov.in/home/datasets/details/samanantar_largest_parallel_corpus_for_indic_languages.html',
      badge: 'Parallel Corpus',
    },
    {
      title: 'AI4Bharat Indic Glossaries',
      description: 'Standardized domain-specific glossaries across Indian languages ensuring high-accuracy terminology and script consistency.',
      url: 'https://github.com/AI4Bharat/Indic-Glossaries',
      badge: 'Glossaries',
    },
    {
      title: 'BhashaAnuvaad Speech Translation Dataset',
      description: 'Comprehensive speech translation dataset empowering multilingual voice narration, audio bulletins, and natural speech synthesis.',
      url: 'https://aikosh.indiaai.gov.in/home/datasets/details/bhasaanuvaad_speech_translation_dataset.html',
      badge: 'Speech AI',
    },
  ];

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border-2 border-amber-300 max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-700 via-orange-600 to-amber-800 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
              <Globe className="w-5 h-5 text-amber-200" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-lg sm:text-xl tracking-tight">
                Indic Translation Corpora & Glossaries
              </h2>
              <p className="text-xs text-amber-100/90 font-medium">
                Powered by IndiaAI Kosh & AI4Bharat Open Resources
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/25 text-white transition-colors"
            title={t('close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4">
          <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 text-xs sm:text-sm text-slate-700 leading-relaxed">
            <div className="flex items-center gap-2 font-bold text-amber-900 mb-1">
              <Sparkles className="w-4 h-4 text-amber-700" />
              <span>Multilingual Vedic Precision & Open Linguistic Resources</span>
            </div>
            JyotirVeda AI integrates state-of-the-art parallel corpora, domain glossaries, and speech translation datasets from IndiaAI Kosh and AI4Bharat to deliver seamless, culturally authentic translations across Kannada, Hindi, Telugu, Tamil, Malayalam, Sanskrit, and English.
          </div>

          <div className="space-y-3">
            {resources.map((res, index) => (
              <a
                key={index}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block bg-stone-50 hover:bg-amber-50/60 rounded-2xl p-4 border border-stone-200 hover:border-amber-300 transition-all duration-200 shadow-2xs hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                        {res.badge}
                      </span>
                      <h3 className="font-serif font-bold text-sm sm:text-base text-slate-900 group-hover:text-amber-900 transition-colors flex items-center gap-1.5">
                        {res.title}
                        <ExternalLink className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-amber-700 shrink-0" />
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {res.description}
                    </p>
                  </div>
                  <div className="p-2 rounded-xl bg-white border border-stone-200 text-amber-700 group-hover:bg-amber-600 group-hover:text-white group-hover:border-amber-600 transition-colors shrink-0 shadow-2xs">
                    <BookOpen className="w-4 h-4" />
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-stone-50 border-t border-stone-200 px-6 py-4 flex items-center justify-between text-xs text-stone-500">
          <span>Open Government Data & AI4Bharat Open Research Initiative</span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold shadow-md transition-colors cursor-pointer"
          >
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
};
