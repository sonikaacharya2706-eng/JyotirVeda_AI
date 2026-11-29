import React, { useState } from 'react';
import { X, Check, ShieldCheck, Mail, UserPlus, LogIn, Laptop, Smartphone } from 'lucide-react';
import { UserProfile } from '../types/panchanga';
import { SupportedLanguage } from '../utils/translations';

interface GoogleAccountChooserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAccount: (email: string, name: string) => Promise<void> | void;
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
  const [showOtherInput, setShowOtherInput] = useState(false);
  const [otherEmail, setOtherEmail] = useState('');
  const [otherName, setOtherName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);

  if (!isOpen) return null;

  // The primary device account on this particular machine
  const devicePrimaryAccount = {
    email: 'sonikaacharya2706@gmail.com',
    name: 'Sonika Acharya',
    initial: 'S',
    badge: language === 'kn' ? 'ಈ ಸಾಧನದಲ್ಲಿ ಸಕ್ರಿಯವಾಗಿದೆ' : language === 'hi' ? 'इस डिवाइस पर सक्रिय' : 'Signed in on this device',
    isDevicePrimary: true,
  };

  // Extract other known Google accounts from stored profiles if any
  const otherAccounts = existingProfiles
    .filter((p) => p.gmail && p.gmail.toLowerCase() !== devicePrimaryAccount.email.toLowerCase())
    .map((p) => ({
      email: p.gmail as string,
      name: p.name || 'Devotee',
      initial: (p.name ? p.name[0] : 'D').toUpperCase(),
      badge: language === 'kn' ? 'ಉಳಿಸಲಾದ ಖಾತೆ' : 'Saved Account',
      isDevicePrimary: false,
    }));

  const allAccounts = [devicePrimaryAccount, ...otherAccounts];

  const handleAccountClick = async (email: string, name: string) => {
    setSelectedEmail(email);
    setIsSubmitting(true);
    try {
      await onSelectAccount(email, name);
    } finally {
      setIsSubmitting(false);
      onClose();
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otherEmail.trim() || !otherEmail.includes('@')) return;
    const namePart = otherEmail.split('@')[0].replace(/[._-]/g, ' ');
    const derivedName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
    handleAccountClick(otherEmail.trim(), otherName.trim() || derivedName);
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

        {/* Account List */}
        <div className="p-4 space-y-2 max-h-80 overflow-y-auto">
          {allAccounts.map((acc) => {
            const isChosen = selectedEmail === acc.email;
            return (
              <button
                key={acc.email}
                type="button"
                disabled={isSubmitting}
                onClick={() => handleAccountClick(acc.email, acc.name)}
                className={`w-full p-3.5 rounded-2xl text-left border transition-all flex items-center justify-between gap-3 cursor-pointer group ${
                  acc.isDevicePrimary
                    ? 'border-blue-300 bg-blue-50/50 hover:bg-blue-100/60 shadow-xs'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                } ${isChosen ? 'ring-2 ring-blue-500 bg-blue-100/60' : ''}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full font-bold flex items-center justify-center text-sm shrink-0 shadow-2xs ${
                      acc.isDevicePrimary
                        ? 'bg-blue-600 text-white'
                        : 'bg-gradient-to-br from-amber-500 to-orange-600 text-white'
                    }`}
                  >
                    {acc.initial}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-900 text-sm truncate">
                        {acc.name}
                      </span>
                      {acc.isDevicePrimary && (
                        <span className="p-0.5 rounded-full bg-emerald-100 text-emerald-700">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-600 truncate font-mono">
                      {acc.email}
                    </div>
                    <div className="text-[10px] text-blue-700 font-semibold flex items-center gap-1 mt-0.5">
                      <Smartphone className="w-3 h-3 text-blue-600" />
                      <span>{acc.badge}</span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-blue-600 group-hover:translate-x-0.5 transition-transform text-xs font-bold">
                  {language === 'kn' ? 'ಆಯ್ಕೆಮಾಡಿ →' : language === 'hi' ? 'चुनें →' : 'Continue →'}
                </div>
              </button>
            );
          })}

          {/* Option to use another account */}
          {!showOtherInput ? (
            <button
              type="button"
              onClick={() => setShowOtherInput(true)}
              className="w-full py-3 px-4 rounded-2xl border border-dashed border-slate-300 hover:border-slate-400 bg-slate-50 hover:bg-slate-100/80 text-slate-700 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-slate-500" />
              <span>
                {language === 'kn'
                  ? '+ ಇನ್ನೊಂದು Gmail ಖಾತೆಯನ್ನು ಬಳಸಿ'
                  : language === 'hi'
                  ? '+ किसी अन्य खाते का उपयोग करें'
                  : '+ Use another account'}
              </span>
            </button>
          ) : (
            <form onSubmit={handleCustomSubmit} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5 animate-in fade-in">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'kn' ? 'Gmail ವಿಳಾಸ:' : language === 'hi' ? 'Gmail पता:' : 'Gmail address:'}
                </label>
                <input
                  type="email"
                  value={otherEmail}
                  onChange={(e) => setOtherEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  autoFocus
                  required
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'kn' ? 'ಭಕ್ತರ ಹೆಸರು (ದೇವತಾ ನಾಮ):' : language === 'hi' ? 'भक्त का नाम:' : 'Devotee Name:'}
                </label>
                <input
                  type="text"
                  value={otherName}
                  onChange={(e) => setOtherName(e.target.value)}
                  placeholder={language === 'kn' ? 'ಉದಾ: ಸೋನಿಕಾ ಆಚಾರ್ಯ' : 'e.g. Sonika Acharya'}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-1 flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {language === 'kn' ? 'ಮುಂದುವರಿ' : 'Continue'}
                </button>
              </div>
            </form>
          )}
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
