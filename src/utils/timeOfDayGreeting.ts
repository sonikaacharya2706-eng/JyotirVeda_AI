export type TimeOfDayPeriod = 'morning' | 'afternoon' | 'evening' | 'night';

export type SupportedGreetingLang = 'en' | 'kn' | 'hi' | 'ta' | 'te' | 'ml' | 'sa';

export interface ClientTimeContext {
  timeOfDay: TimeOfDayPeriod;
  hours: number;
  localTimeStr: string;
}

export function normalizeGreetingLang(lang?: string): SupportedGreetingLang {
  const code = String(lang || 'en').toLowerCase().trim().slice(0, 2);
  if (code === 'kn' || code === 'hi' || code === 'ta' || code === 'te' || code === 'ml' || code === 'sa') {
    return code;
  }
  return 'en';
}

export function getTimeOfDayPeriod(date: Date = new Date()): TimeOfDayPeriod {
  const hours = date.getHours();
  if (hours >= 4 && hours < 12) return 'morning';
  if (hours >= 12 && hours < 17) return 'afternoon';
  if (hours >= 17 && hours < 21) return 'evening';
  return 'night';
}

export function getClientTimeContext(date: Date = new Date()): ClientTimeContext {
  return {
    timeOfDay: getTimeOfDayPeriod(date),
    hours: date.getHours(),
    localTimeStr: date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }),
  };
}

const TIME_OF_DAY_GREETINGS: Record<TimeOfDayPeriod, Record<SupportedGreetingLang, string>> = {
  morning: {
    en: 'Good morning',
    kn: 'ಶುಭೋದಯ',
    hi: 'सुप्रभात',
    ta: 'சுப காலை',
    te: 'శుభోదయం',
    ml: 'സുപ്രഭാതം',
    sa: 'सुप्रभातम्',
  },
  afternoon: {
    en: 'Good afternoon',
    kn: 'ಶುಭ ಮಧ್ಯಾಹ್ನ',
    hi: 'शुभ दोपहर',
    ta: 'மதிய வணக்கம்',
    te: 'శుభ మధ్యాహ్నం',
    ml: 'ശുഭ മധ്യാഹ്നം',
    sa: 'शुभमध्याह्नम्',
  },
  evening: {
    en: 'Good evening',
    kn: 'ಶುಭ ಸಂಜೆ',
    hi: 'शुभ संध्या',
    ta: 'மாலை வணக்கம்',
    te: 'శుభ సాయంత్రం',
    ml: 'ശുഭ സായാഹ്നം',
    sa: 'शुभसन्ध्या',
  },
  night: {
    en: 'Warm night blessings',
    kn: 'ಶುಭ ರಾತ್ರಿ',
    hi: 'शुभ रात्रि',
    ta: 'இனிய இரவு வணக்கம்',
    te: 'శుభ రాత్రి',
    ml: 'ശുഭ രാത്രി',
    sa: 'शुभरात्रिः',
  },
};

export function getLocalizedTimeOfDayGreeting(
  lang?: string,
  date: Date = new Date()
): string {
  const period = getTimeOfDayPeriod(date);
  const shortLang = normalizeGreetingLang(lang);
  return TIME_OF_DAY_GREETINGS[period][shortLang];
}
