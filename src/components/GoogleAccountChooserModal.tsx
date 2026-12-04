import React, { useState } from 'react';
import { X, Check, ShieldCheck, LogIn } from 'lucide-react';
import { UserProfile } from '../types/panchanga';
import { SupportedLanguage } from '../utils/translations';
import { signInWithGoogleRedirectFallback } from '../firebase';

interface GoogleAccountChooserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAccount: (email: string, name: string, uid?: string, avatarUrl?: string) => Promise<void> | void;
  onContinueAsGuest?: () => void;
  existingProfiles?: UserProfile[];
  language?: SupportedLanguage;
}

export const GoogleAccountChooserModal: React.FC<GoogleAccountChooserModalProps> = ({
  isOpen,
  onClose,
  onSelectAccount,
  onContinueAsGuest,
  existingProfiles = [],
  language = 'en',
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  if (!isOpen) return null;

  const savedAccounts = existingProfiles
    .filter((p) => Boolean(p.gmail || p.email))
    .map((p) => ({
      email: (p.gmail || p.email) as string,
      name: p.name || 'Devotee',
      uid: p.id,
      avatarUrl: p.avatarUrl,
      initial: (p.name ? p.name[0] : 'D').toUpperCase(),
    }));

  const handleSavedAccountClick = async (email: string, name: string, uid?: string, avatarUrl?: string) => {
    setSelectedEmail(email);
    setIsSubmitting(true);
    try {
      await onSelectAccount(email, name, uid, avatarUrl);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFirebasePopupSignIn = async () => {
    setIsSubmitting(true);
    setAuthError(null);
    try {
      const fbUser = await signInWithGoogleRedirectFallback();
      if (!fbUser) return;
      await onSelectAccount(
        fbUser.email || '',
        fbUser.displayName || 'Devotee',
        fbUser.uid,
        fbUser.photoURL || undefined
      );
      onClose();
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 flex flex-col">
        {/* Google Header */}
        <div className="p-6 pb-4 border-b border-slate-100 flex items-start justify-between">
          <div className="space-y-2">
            {/* Google G Logo */}
            <div className="flex items-center gap-2">
              <svg className="w-6 h-6 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span className="font-semibold text-slate-800 text-sm">
                Google
              </span>
            </div>

            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              {language === 'kn'
                ? 'ಖಾತೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ'
                : language === 'hi'
                ? 'एक खाता चुनें'
                : 'Choose an account'}
            </h3>
            <p className="text-xs text-slate-600">
              {language === 'kn'
                ? 'JyotirVeda AI ಗೆ ಮುಂದುವರಿಯಲು ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿರುವ Gmail ಅನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ'
                : language === 'hi'
                ? 'JyotirVeda AI पर जारी रखने के लिए अपने डिवाइस का खाता चुनें'
                : 'to continue to JyotirVeda AI'}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Account List & Firebase Popup Sign-In */}
        <div className="p-4 space-y-2.5 max-h-80 overflow-y-auto">
          {authError && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
              {authError}
            </div>
          )}

          {savedAccounts.map((acc) => {
            const isChosen = selectedEmail === acc.email;
            return (
              <button
                key={acc.uid || acc.email}
                type="button"
                disabled={isSubmitting}
                onClick={() => handleSavedAccountClick(acc.email, acc.name, acc.uid, acc.avatarUrl)}
                className={`w-full p-3.5 rounded-2xl text-left border border-slate-200 bg-white hover:bg-slate-50 transition-all flex items-center justify-between gap-3 cursor-pointer ${
                  isChosen ? 'ring-2 ring-blue-500 bg-blue-100/60' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full font-bold flex items-center justify-center text-sm shrink-0 shadow-2xs bg-gradient-to-br from-amber-500 to-orange-600 text-white overflow-hidden">
                    {acc.avatarUrl ? (
                      <img src={acc.avatarUrl} alt={acc.name} className="w-full h-full object-cover" />
                    ) : (
                      acc.initial
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 text-sm truncate">{acc.name}</div>
                    <div className="text-xs text-slate-600 truncate font-mono">{acc.email}</div>
                  </div>
                </div>
                {isChosen && <Check className="w-4 h-4 text-blue-600 shrink-0" />}
              </button>
            );
          })}

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleFirebasePopupSignIn}
            className="w-full p-3.5 rounded-2xl border-2 border-amber-400 bg-white hover:bg-amber-50 text-slate-900 text-xs font-bold flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
          >
            <LogIn className="w-4 h-4 text-amber-700" />
            <span>
              {isSubmitting
                ? 'Connecting to Google...'
                : language === 'kn'
                  ? 'Google ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಿ'
                  : language === 'hi'
                    ? 'Google से साइन इन करें'
                    : 'Continue with Google'}
            </span>
          </button>
        </div>

        {/* Security / Privacy notice */}
        <div className="p-4 bg-slate-50/70 border-t border-slate-100 text-[11px] text-slate-500 space-y-2.5">
          <div className="flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              {language === 'kn'
                ? 'ಮುಂದುವರಿಯಲು, Google ನಿಮ್ಮ ಹೆಸರು, ಇಮೇಲ್ ವಿಳಾಸ ಮತ್ತು ಪ್ರೊಫೈಲ್ ಚಿತ್ರವನ್ನು JyotirVeda AI ನೊಂದಿಗೆ ಹಂಚಿಕೊಳ್ಳುತ್ತದೆ.'
                : language === 'hi'
                ? 'जारी रखने के लिए Google आपका नाम, ईमेल पता एवं प्रोफ़ाइल चित्र JyotirVeda AI के साथ साझा करेगा।'
                : 'To continue, Google will share your name, email address, language preference, and profile picture with JyotirVeda AI.'}
            </span>
          </div>
          {onContinueAsGuest && (
            <button
              type="button"
              onClick={() => {
                onContinueAsGuest();
                onClose();
              }}
              className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 text-xs font-semibold transition-colors cursor-pointer"
            >
              Continue without Personalization (Daily Panchanga Only)
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
