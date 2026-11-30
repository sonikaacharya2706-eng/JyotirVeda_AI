import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Volume2,
  VolumeX,
  ThumbsUp,
  ThumbsDown,
  Star,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Compass,
  Heart,
  Briefcase,
  BookOpen,
  Eye,
  RefreshCw,
} from 'lucide-react';
import { PanchangaDay, UserProfile } from '../types/panchanga';
import {
  SupportedLanguage,
  LANGUAGE_OPTIONS,
  getTranslation,
  getLocalizedAdviceDescription,
  getLocalizedAdviceTitle,
  getLocalizedBadge,
  getLocalizedRashiName,
  getLocalizedNakshatraName,
  getLocalizedMantra,
} from '../utils/translations';
import {
  generatePersonalizedAdvice,
  PersonalizedAdviceItem,
} from '../utils/personalizedRecommendations';
import { audioNarration } from '../utils/audioNarration';
import { AppRoomDatabase } from '../db/room/AppDatabase';

interface PersonalizedRecommendationsViewProps {
  day: PanchangaDay;
  profile: UserProfile;
  language: SupportedLanguage;
  onOpenAdvisor?: () => void;
  onOpenTemples?: () => void;
  onRequestSignIn?: () => void;
}

export const PersonalizedRecommendationsView: React.FC<PersonalizedRecommendationsViewProps> = ({
  day,
  profile,
  language,
  onOpenAdvisor,
  onOpenTemples,
  onRequestSignIn,
}) => {
  const [items, setItems] = useState<PersonalizedAdviceItem[]>([]);
  const [playingItemId, setPlayingItemId] = useState<string | null>(null);
  const [opinions, setOpinions] = useState<Record<string, 'liked' | 'disliked'>>({});
  const t = (k: string) => getTranslation(language, k);
  const isKannada = language === 'kn';

  const loadPersonalizedItems = async () => {
    try {
      const roomDb = AppRoomDatabase.getInstance();
      const storedOpinions = await roomDb.userOpinionDao.getAll();
      const advice = generatePersonalizedAdvice(day, profile, storedOpinions, language);
      setItems(advice);
    } catch {
      const advice = generatePersonalizedAdvice(day, profile, [], language);
      setItems(advice);
    }
  };

  useEffect(() => {
    loadPersonalizedItems();
  }, [day, profile, language]);

  const handleToggleAudio = (item: PersonalizedAdviceItem) => {
    if (playingItemId === item.id) {
      audioNarration.stop();
      setPlayingItemId(null);
    } else {
      audioNarration.stop();
      setPlayingItemId(item.id);

      const titleToSpeak = getLocalizedAdviceTitle(item, language).replace(/[()]/g, ', ');
      const descToSpeak = getLocalizedAdviceDescription(item, language);
      const warmClosing =
        language === 'kn' ? 'ಆತ್ಮವಿಶ್ವಾಸದಿಂದ ಮುನ್ನಡೆಯಿರಿ, ಶುಭವಾಗಲಿ.' :
        language === 'hi' ? 'मुस्कुराते हुए आगे बढ़िए, आपका दिन मंगलमय हो।' :
        language === 'ml' ? 'ശുഭാപ്തിവിശ്വാസത്തോടെ മുന്നോട്ടു പോകൂ, നല്ലൊരു ദിവസം നേരുന്നു.' :
        language === 'te' ? 'చిరునవ్వుతో ముందుకు సాగండి, శుభం కలుగుతుంది.' :
        language === 'ta' ? 'நம்பிக்கையோடு தொடங்குங்கள், எல்லாம் நன்மையாகவே நடக்கும்.' :
        language === 'sa' ? 'प्रसन्नमनसा अग्रे गच्छ, शुभं भवतु।' :
        'Stay calm and confident today—you have got this.';
      const text = `${titleToSpeak}. ${descToSpeak} ${warmClosing}`;
      const speechCode =
        LANGUAGE_OPTIONS.find((l) => l.code === language)?.speechCode || 'en-IN';

      audioNarration.speak(text, {
        lang: speechCode,
        onEnd: () => setPlayingItemId(null),
        onError: () => setPlayingItemId(null),
      });
    }
  };

  const handleFeedback = async (item: PersonalizedAdviceItem, type: 'liked' | 'disliked') => {
    setOpinions((prev) => ({ ...prev, [item.id]: type }));

    try {
      const roomDb = AppRoomDatabase.getInstance();
      await roomDb.userOpinionDao.insert({
        id: `op_pers_${Date.now()}_${item.id}`,
        category: 'daily_suggestion',
        sentiment: type === 'liked' ? 'positive' : 'negative',
        featureContext: item.title,
        comment: type === 'liked' ? `Liked recommendation: ${item.badge}` : `Disliked recommendation: ${item.badge}`,
        rating: type === 'liked' ? 5 : 2,
        learnedContextTag: `preference_${item.category}`,
        createdAt: Date.now(),
      });
      // Refresh items with updated learning weights
      loadPersonalizedItems();
    } catch (e) {
      console.error('Failed to save feedback:', e);
    }
  };

  if (profile.isGuestMode || profile.isLoggedIn === false) {
    return (
      <div
        onClick={() => onRequestSignIn?.()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onRequestSignIn?.();
        }}
        className="bg-gradient-to-br from-amber-50/70 via-orange-50/40 to-stone-50 rounded-3xl p-5 sm:p-6 border border-amber-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:border-amber-400 transition-all group"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-serif text-base sm:text-lg font-bold text-slate-900">
              Personalize Tara Bala, Chandra Bala &amp; Daily Muhurta
            </h2>
            <p className="text-xs text-stone-600">
              Sign in with Google and add your birth details to compute your Janma Rashi, Nakshatra, Pada &amp; daily recommendations.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRequestSignIn?.();
          }}
          className="px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-600 group-hover:bg-amber-700 text-white shadow-sm transition-colors shrink-0 cursor-pointer"
        >
          Sign in with Google to Personalize
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-amber-50/70 via-orange-50/40 to-stone-50 rounded-3xl p-5 sm:p-6 border border-amber-200/90 shadow-sm space-y-5">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-amber-600 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-base sm:text-lg font-bold text-slate-900">
                {t('personalizedForYou')}
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 font-extrabold uppercase">
                {profile.name} · {profile.rashi ? getLocalizedRashiName(profile.rashi, language) : ''} · {profile.nakshatra ? getLocalizedNakshatraName(profile.nakshatra, language) : ''}
              </span>
            </div>
            <p className="text-xs text-stone-500">
              {t('personalizedSubtitle')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onOpenTemples && (
            <button
              onClick={onOpenTemples}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 shadow-2xs transition-colors flex items-center gap-1.5"
            >
              <Compass className="w-3.5 h-3.5 text-amber-700" />
              <span>{t('temples')}</span>
            </button>
          )}
          {onOpenAdvisor && (
            <button
              onClick={onOpenAdvisor}
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-xs flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{t('aiGuru')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid of Minimal-Text Personalized Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => {
          const isPlaying = playingItemId === item.id;
          const userOpinion = opinions[item.id];

          return (
            <div
              key={item.id}
              className={`p-4 rounded-2xl bg-white border transition-all flex flex-col justify-between space-y-3 shadow-2xs hover:shadow-md ${
                item.status === 'positive'
                  ? 'border-emerald-200/80 hover:border-emerald-400'
                  : item.status === 'caution'
                  ? 'border-amber-300 hover:border-amber-400'
                  : 'border-stone-200 hover:border-stone-400'
              }`}
            >
              <div className="space-y-2">
                {/* Badge & Timing Window */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      item.status === 'positive'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : item.status === 'caution'
                        ? 'bg-amber-50 text-amber-900 border border-amber-200'
                        : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    {getLocalizedBadge(item.badge, language)}
                  </span>

                  {item.timingWindow && (
                    <span className="text-[11px] font-mono font-semibold text-amber-900 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-700" />
                      {item.timingWindow}
                    </span>
                  )}
                </div>

                {/* Title */}
                <h3 className="font-bold text-slate-900 text-sm">
                  {getLocalizedAdviceTitle(item, language)}
                </h3>

                {/* Description (Minimal Text) */}
                <p className="text-xs text-stone-600 leading-relaxed">
                  {getLocalizedAdviceDescription(item, language)}
                </p>

                {/* Mantra / Affirmation pill */}
                {item.mantraOrAffirmation && (
                  <div className="text-[11px] font-medium text-amber-950 bg-amber-100/50 p-2 rounded-xl border border-amber-200/60">
                    🙏 {getLocalizedMantra(item.mantraOrAffirmation, language)}
                  </div>
                )}
              </div>

              {/* Action Toolbar: Audio Playback & Train AI Buttons */}
              <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
                {/* Audio Button */}
                <button
                  onClick={() => handleToggleAudio(item)}
                  onPointerEnter={() => {
                    const text = `${getLocalizedAdviceTitle(item, language)}. ${getLocalizedAdviceDescription(item, language)}`;
                    const speechCode = LANGUAGE_OPTIONS.find((l) => l.code === language)?.speechCode || 'en-IN';
                    audioNarration.prefetch(text, speechCode);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
                    isPlaying
                      ? 'bg-amber-600 text-white border-amber-600 shadow-2xs'
                      : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-200'
                  }`}
                  title={t('listenAudio')}
                >
                  {isPlaying ? (
                    <VolumeX className="w-3.5 h-3.5 animate-pulse" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-amber-700" />
                  )}
                  <span className="text-[11px]">
                    {isPlaying
                      ? (language === 'kn' ? 'ನಿಲ್ಲಿಸು' : language === 'hi' ? 'रोकें' : language === 'ta' ? 'நிறுத்து' : language === 'te' ? 'ఆపు' : language === 'ml' ? 'നിർത്തുക' : language === 'sa' ? 'विरामः' : 'Stop')
                      : (language === 'kn' ? 'ಧ್ವನಿ' : language === 'hi' ? 'ऑडियो' : language === 'ta' ? 'ஆடியோ' : language === 'te' ? 'ఆడియో' : language === 'ml' ? 'ഓഡിയോ' : language === 'sa' ? 'श्राव्यम्' : 'Audio')}
                  </span>
                </button>

                {/* Feedback / Train AI Opinion */}
                <div className="flex items-center gap-1 text-[11px]">
                  <span className="text-stone-400 mr-1 text-[11px] font-medium">
                    {language === 'kn' ? 'ತರಬೇತಿ:' : language === 'hi' ? 'प्रशिक्षण:' : language === 'ta' ? 'பயிற்சி:' : language === 'te' ? 'శిక్షణ:' : language === 'ml' ? 'പരിശീലനം:' : language === 'sa' ? 'प्रशिक्षणम्:' : 'Train:'}
                  </span>
                  <button
                    onClick={() => handleFeedback(item, 'liked')}
                    className={`p-1 rounded-md border transition-colors ${
                      userOpinion === 'liked'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : 'text-stone-400 hover:text-stone-700 hover:bg-stone-50 border-transparent'
                    }`}
                    title="Thumbs up (trains AI to prioritize)"
                  >
                    <ThumbsUp className="w-3.5 h-3.5 text-emerald-600" />
                  </button>
                  <button
                    onClick={() => handleFeedback(item, 'disliked')}
                    className={`p-1 rounded-md border transition-colors ${
                      userOpinion === 'disliked'
                        ? 'bg-rose-100 text-rose-800 border-rose-300'
                        : 'text-stone-400 hover:text-stone-700 hover:bg-stone-50 border-transparent'
                    }`}
                    title="Thumbs down"
                  >
                    <ThumbsDown className="w-3.5 h-3.5 text-rose-600" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
