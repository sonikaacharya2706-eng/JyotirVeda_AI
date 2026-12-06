export type SupportedLanguage = 'en' | 'kn' | 'hi' | 'te' | 'ta' | 'ml' | 'sa';

export interface LanguageOption {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  speechCode: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', speechCode: 'en-IN' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', speechCode: 'kn-IN' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', speechCode: 'hi-IN' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', speechCode: 'ta-IN' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', speechCode: 'te-IN' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', speechCode: 'ml-IN' },
  { code: 'sa', name: 'Sanskrit', nativeName: 'संस्कृतम्', speechCode: 'sa-IN' },
];

export const TRANSLATIONS: Record<SupportedLanguage, Record<string, string>> = {
  kn: {
    appTitle: 'ಜ್ಯೋತಿರ್ವೇದ AI',
    appSubtitle: 'ವೈದಿಕ ಸಂದರ್ಭ-ಸಂವೇದಿ ಪಂಚಾಂಗ ಮತ್ತು ಶುಭ ಮುಹೂರ್ತ',
    calendarTab: 'ಪಂಚಾಂಗ ಕ್ಯಾಲೆಂಡರ್',
    muhurtaTab: 'ಶುಭ ಮುಹೂರ್ತಗಳು',
    eventsTab: 'ವ್ರತ & ಜ್ಞಾಪನೆಗಳು',
    journalTab: 'ಜ್ಯೋತಿಷ್ಯ ದಿನಚರಿ',
    todayPanchang: 'ಇಂದಿನ ಪಂಚಾಂಗ',
    today: 'ಇಂದು',
    previousMonth: 'ಹಿಂದಿನ ತಿಂಗಳು',
    nextMonth: 'ಮುಂದಿನ ತಿಂಗಳು',
    sunrise: 'ಸೂರ್ಯೋದಯ',
    sunset: 'ಸೂರ್ಯಾಸ್ತ',
    moonrise: 'ಚಂದ್ರೋದಯ',
    moonset: 'ಚಂದ್ರಾಸ್ತ',
    tithi: 'ತಿಥಿ',
    nakshatra: 'ನಕ್ಷತ್ರ',
    yoga: 'ಯೋಗ',
    karana: 'ಕರಣ',
    vara: 'ವಾರ',
    paksha: 'ಪಕ್ಷ',
    shukla: 'ಶುಕ್ಲ ಪಕ್ಷ',
    krishna: 'ಕೃಷ್ಣ ಪಕ್ಷ',
    rashi: 'ರಾಶಿ',
    sunSign: 'ಸೂರ್ಯ ರಾಶಿ',
    moonSign: 'ಚಂದ್ರ ರಾಶಿ',
    samvat: 'ಸಂವತ್ಸರ',
    ayanam: 'ಅಯನ',
    auspiciousTimings: 'ಶುಭ ಕಾಲ & ಮುಹೂರ್ತ',
    inauspiciousTimings: 'ಅಶುಭ ಕಾಲ (ತ್ಯಾಜ್ಯ)',
    brahmaMuhurta: 'ಬ್ರಹ್ಮ ಮುಹೂರ್ತ',
    abhijitMuhurta: 'ಅಭಿಜಿತ್ ಮುಹೂರ್ತ',
    vijayaMuhurta: 'ವಿಜಯ ಮುಹೂರ್ತ',
    amritKaal: 'ಅಮೃತ ಕಾಲ',
    rahuKalam: 'ರಾಹು ಕಾಲ',
    yamaganda: 'ಯಮಗಂಡ ಕಾಲ',
    gulikaKalam: 'ಗುಳಿಕ ಕಾಲ',
    durMuhurta: 'ದುರ್ಮುಹೂರ್ತ',
    varjyam: 'ವರ್ಜ್ಯಂ',
    elderMode: 'ಹಿರಿಯರ ಮೋಡ್',
    standardMode: 'ಸಾಮಾನ್ಯ ಮೋಡ್',
    exportPdf: 'ಪಿಡಿಎಫ್ ಡೌನ್‌ಲೋಡ್',
    filterByRole: 'ಉದ್ಯೋಗ/ಪಾತ್ರಾನುಸಾರ ಶೋಧನೆ',
    listenAudio: 'ಧ್ವನಿ ವಾಚನ ಕೇಳಿ',
    stopAudio: 'ಆಡಿಯೋ ನಿಲ್ಲಿಸಿ',
    audio: 'ಶ್ರವಣ',
    location: 'ಸ್ಥಳ',
    profileBtn: 'ಪ್ರೊಫೈಲ್ ಮತ್ತು ಸಂಪ್ರದಾಯ',
    profile: 'ಪ್ರೊಫೈಲ್',
    viewDetails: 'ವಿವರ ವೀಕ್ಷಿಸಿ',
    close: 'ಮುಚ್ಚಿ',
    cancel: 'ರದ್ದುಮಾಡಿ',
    save: 'ಉಳಿಸಿ',
    delete: 'ಅಳಿಸಿ',
    temples: 'ದೇವಾಲಯಗಳು',
    templesTab: 'ಹತ್ತಿರದ ದೇವಾಲಯಗಳು & ಉತ್ಸವಗಳು',
    aiGuru: 'AI ಗುರು',
    askAiGuru: 'AI ಗುರುಗಳನ್ನು ಕೇಳಿ',
    notifications: 'ಅಧಿಸೂಚನೆಗಳು',
    enableNotifications: 'ಆ್ಯಪ್ ಮುಚ್ಚಿದರೂ ಪಾಪ್-ಅಪ್ ಸೂಚನೆ ಪಡೆಯಿರಿ',
    notificationsActive: 'ಅಧಿಸೂಚನೆಗಳು ಸಕ್ರಿಯವಾಗಿವೆ',
    autoGps: 'ಜಿಪಿಎಸ್ ಸ್ವಯಂ-ಸ್ಥಳ',
    detectingGps: 'ಜಿಪಿಎಸ್ ಪತ್ತೆಹಚ್ಚಲಾಗುತ್ತಿದೆ...',
    changeLocation: 'ಸ್ಥಳ ಬದಲಾಯಿಸಿ',
    marriage: 'ವಿವಾಹ (ಮದುವೆ)',
    marriageSub: 'ವಿವಾಹ/ಗೃಹಪ್ರವೇಶ/ವಾಹನ',
    houseWarming: 'ಗೃಹಪ್ರವೇಶ',
    vehicle: 'ವಾಹನ ಖರೀದಿ',
    vehiclePurchase: 'ವಾಹನ ಖರೀದಿ',
    namingCeremony: 'ನಾಮಕರಣ ಸಮಾರಂಭ',
    property: 'ಭೂಮಿ ಪೂಜೆ / ಆಸ್ತಿ',
    propertyPurchase: 'ಆಸ್ತಿ ಖರೀದಿ & ಭೂಮಿ ಪೂಜೆ',
    business: 'ವ್ಯಾಪಾರ ಆರಂಭ',
    businessStart: 'ವ್ಯಾಪಾರ & ಅಂಗಡಿ ಆರಂಭ',
    goldPurchase: 'ಚಿನ್ನ & ಆಭರಣ ಖರೀದಿ',
    upanayana: 'ಉಪನಯನ (ಮುಂಜಿ)',
    borewell: 'ಬೋರ್‌ವೆಲ್ & ಬಾವಿ',
    annaprashana: 'ಅನ್ನಪ್ರಾಶನ (ಮೊದಲ ಊಟ)',
    personalizedForYou: 'ನಿಮಗಾಗಿ ವೈಯಕ್ತಿಕ ಸಲಹೆಗಳು',
    personalizedSubtitle: 'ನಿಮ್ಮ ಜನ್ಮ ನಕ್ಷತ್ರ ತಾರಾಬಲ ಮತ್ತು ಚಂದ್ರಬಲಕ್ಕೆ ಅನುಗುಣವಾಗಿ',
    threeDayNotice: '೩ ದಿನಗಳ ಮುಂಚಿತ ಸೂಚನೆ',
    oneDayAlert: 'ನಾಳೆಯ ಪ್ರಮುಖ ವ್ರತ ಸೂಚನೆ',
    acknowledge: 'ಗಮನಿಸಿದ್ದೇನೆ',
    trainAi: 'AI ತರಬೇತಿ',
    searchLocation: 'ರಾಜ್ಯ, ಜಿಲ್ಲೆ ಅಥವಾ ನಗರ ಹುಡುಕಿ',
    search: 'ಹುಡುಕಿ',
    filter: 'ಶೋಧಕ',
    all: 'ಎಲ್ಲವೂ',
    overview: 'ಪಂಚಾಂಗ ಅಂಗಗಳು & ಮುಹೂರ್ತ',
    choghadiya: 'ಚೋಘಡಿಯಾ ಸಮಯಗಳು',
    rituals: 'ಪೂಜಾ ವಿಧಿ & ನಿಯಮಗಳು',
    panchangaLimbs: 'ಪಂಚ ಅಂಗಗಳು',
    fiveLimbsTitle: 'ಪಂಚ ಅಂಗಗಳು (ತಿಥಿ, ವಾರ, ನಕ್ಷತ್ರ, ಯೋಗ, ಕರಣ)',
    endsAt: 'ಮುಕ್ತಾಯ:',
    deity: 'ದೇವತೆ:',
    ruling: 'ಅಧಿಪತಿ:',
    rulingPlanet: 'ಗ್ರಹ:',
    nature: 'ಸ್ವಭಾವ:',
    suitability: 'ಸೂಕ್ತತೆ:',
    notes: 'ಟಿಪ್ಪಣಿಗಳು & ಪೂಜಾ ಸಾಮಗ್ರಿಗಳು:',
    advanceNotice: 'ಮುಂಚಿತ ಸೂಚನೆ:',
    markCompleted: 'ಪೂರ್ಣಗೊಳಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ',
    noReminders: 'ಯಾವುದೇ ಮುಂಬರುವ ಜ್ಞಾಪನೆಗಳಿಲ್ಲ.',
    calendarHelpText: 'ಯಾವುದೇ ದಿನಾಂಕದ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ ಆ ದಿನದ ಪಂಚಾಂಗ, ಶುಭ ಸಮಯಗಳು ಹಾಗೂ ಆಡಿಯೋ ಶ್ರವಣ ಪಡೆಯಿರಿ.',
    muhurtaBannerPrompt: 'ಮದುವೆ, ಗೃಹಪ್ರವೇಶ, ವಾಹನ ಖರೀದಿ ಅಥವಾ ನಾಮಕರಣಕ್ಕೆ ಶುಭ ಸಮಯ ಬೇಕೇ?',
    checkEventMuhurtas: 'ವಿವಾಹ/ಗೃಹಪ್ರವೇಶ ಮುಹೂರ್ತಗಳು',
    dayChoghadiya: 'ದಿನದ ಚೋಘಡಿಯಾ',
    pujaVidhi: 'ಪೂಜಾ ವಿಧಿ ಮತ್ತು ಮಾರ್ಗದರ್ಶನ',
    bestTime: 'ಅತ್ಯುತ್ತಮ ಶುಭ ಸಮಯ:',
    avoidTime: 'ತ್ಯಾಜ್ಯ ಸಮಯ (ರಾಹು/ಯಮಗಂಡ):',
    favorableLagnas: 'ಶುಭ ಲಗ್ನಗಳು:',
    addReminder: 'ಜ್ಞಾಪನೆ ಸೇರಿಸಿ',
    reminderAdded: 'ಜ್ಞಾಪನೆ ಸೇರಿಸಲಾಗಿದೆ',
    upcomingDates: 'ಮುಂಬರುವ ಶುಭ ದಿನಾಂಕಗಳು',
    taraBala: 'ತಾರಾಬಲ',
    chandraBala: 'ಚಂದ್ರಬಲ',
    good: 'ಉತ್ತಮ (ಶುಭ)',
    caution: 'ಎಚ್ಚರಿಕೆ (ತ್ಯಾಜ್ಯ)',
    neutral: 'ಸಾಮಾನ್ಯ',
    newEntry: 'ಹೊಸ ದಾಖಲೆ',
    spiritualState: 'ಆಧ್ಯಾತ್ಮಿಕ ಸ್ಥಿತಿ (ಸತ್ತ್ವ)',
    reflectionPrompt: 'ವೈದಿಕ ಜ್ಞಾನ & ಚಿಂತನೆ',
    saveReflection: 'ಉಳಿಸಿ',
    pastReflections: 'ಹಿಂದಿನ ದಿನಚರಿ ಪುಟಗಳು',
    darshanTiming: 'ದರ್ಶನ ಸಮಯ:',
    distanceKm: 'ಅಂತರ:',
    keyFestivals: 'ಪ್ರಮುಖ ಉತ್ಸವಗಳು:',
    selectCeremony: 'ಕಾರ್ಯಕ್ರಮ ಆಯ್ಕೆಮಾಡಿ',
    filteredFor: 'ಆಯ್ಕೆಮಾಡಿದ ಪಾತ್ರ:',
    preferredLanguage: 'ಆದ್ಯತೆಯ ಭಾಷೆ (ಪೂರ್ಣ ಪಠ್ಯ & ಆಡಿಯೋ)',
    selectLanguageTitle: 'ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ',
    footerText: 'ವೈದಿಕ ಸಂಪ್ರದಾಯದ ನಿಖರ ಗಣಿತ ಆಧಾರಿತ ಪಂಚಾಂಗ',
    muhurtaFinderTitle: 'ಶುಭ ಮುಹೂರ್ತ ಶೋಧಕ',
    muhurtaFinderSubtitle: 'ವಿವಾಹ, ಗೃಹಪ್ರವೇಶ, ವಾಹನ ಖರೀದಿ ಮುಂತಾದ ಶುಭ ಕಾರ್ಯಗಳಿಗೆ ನಿಖರ ಶುಭ ಮುಹೂರ್ತಗಳು, ಲಗ್ನ ಹಾಗೂ ರಾಹುಕಾಲ',
    ceremoniesSupported: '೧೦ ವೈದಿಕ ಶುಭ ಸಮಾರಂಭಗಳು',
    secondaryWindow: 'ದ್ವಿತೀಯ ಮುಹೂರ್ತ:',
    vedicGuidance: 'ವೈದಿಕ ಮಾರ್ಗದರ್ಶನ:',
    noImmediateMuhurta: 'ಯಾವುದೇ ತಕ್ಷಣದ ಮುಹೂರ್ತ ಕಂಡುಬಂದಿಲ್ಲ',
    noMuhurtaDesc: 'ಈ ಅವಧಿಯಲ್ಲಿ ಗ್ರಹಗಳ ಸಂಚಾರದಲ್ಲಿ ರಾಹು/ವಿಷ್ಟಿ ದೋಷಗಳಿರುವುದರಿಂದ ಮುಂದಿನ ತಿಂಗಳ ಮುಹೂರ್ತಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
    selectLocationTitle: 'ಸ್ಥಳ ಮತ್ತು ಜಿಲ್ಲೆ ಆಯ್ಕೆಮಾಡಿ',
    selectLocationSubtitle: 'ನಿಖರವಾದ ಸೂರ್ಯೋದಯ, ಸೂರ್ಯಾಸ್ತ ಮತ್ತು ಪಂಚಾಂಗ ಮುಹೂರ್ತಕ್ಕಾಗಿ',
    autoGpsTitle: 'ಸ್ವಯಂ ಜಿಪಿಎಸ್ ಸ್ಥಳ ಪತ್ತೆ',
    detectGpsBtn: 'ಜಿಪಿಎಸ್ ಪತ್ತೆಮಾಡಿ',
    locatingGps: 'ಜಿಪಿಎಸ್ ಹುಡುಕಲಾಗುತ್ತಿದೆ...',
    current: 'ಪ್ರಸ್ತುತ:',
    editProfileTitle: 'ಪ್ರೊಫೈಲ್ ಮತ್ತು ಆದ್ಯತೆಗಳನ್ನು ತಿದ್ದಿ',
    createAccountTitle: 'ಜ್ಯೋತಿರ್ವೇದ ಖಾತೆ ರಚನೆ & ವೈಯಕ್ತೀಕರಣ',
    googleAccount: 'ಗೂಗಲ್ / ಜಿಮೇಲ್ ಖಾತೆ',
    notConnected: 'ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ',
    connectedWithGmail: 'ಜಿಮೇಲ್ ಸಂಪರ್ಕಗೊಂಡಿದೆ',
    connectWithGmail: 'Gmail ನೊಂದಿಗೆ ಸಂಪರ್ಕಿಸಿ',
    signInWithGmail: 'Gmail ನೊಂದಿಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ',
    fullName: 'ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರು',
    devoteeName: 'ಭಕ್ತರ ಹೆಸರು',
    devoteeNamePlaceholder: 'ಉದಾ: ಸೋನಿಕಾ ಆಚಾರ್ಯ',
    occupationTitle: 'ನಿಮ್ಮ ವೃತ್ತಿ / ಆದ್ಯತೆ (ಫಿಲ್ಟರ್ ಮಾಡಲು)',
    occupationSubtitle: 'ನಿಮ್ಮ ವೃತ್ತಿಗೆ ತಕ್ಕಂತೆ ದಿನನಿತ್ಯದ ಶುಭ ಸಮಯಗಳು ಕಾಣುತ್ತವೆ',
    heritageTitle: 'ವೈದಿಕ ಪಾರಂಪರಿಕ ವಿವರಗಳು (ಸಂಕಲ್ಪಕ್ಕಾಗಿ)',
    heritageSubtitle: 'ನಿಮ್ಮ ಗೋತ್ರ, ಬಳಿ, ಸಂಪ್ರದಾಯ ಹಾಗೂ ಮನೆ ದೇವರು',
    askAiAssistant: 'AI ಸಹಾಯ ಪಡೆಯಿರಿ',
    gotra: 'ಗೋತ್ರ / ಬಳಿ',
    sampradaya: 'ಸಂಪ್ರದಾಯ',
    familyDeity: 'ಕುಲದೇವರು / ಮನೆ ದೇವರು',
    elderModeDesc: 'ದೊಡ್ಡ ಬಟನ್‌ಗಳು, ಉನ್ನತ ಕಾಂಟ್ರಾಸ್ಟ್ ಮತ್ತು ಸುಲಭ ಧ್ವನಿ ವಾಚನ',
    saveChanges: 'ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ',
    completeSetup: 'ಪ್ರೊಫೈಲ್ ರಚಿಸಿ ಮತ್ತು ಮುಂದುವರಿಯಿರಿ',
    dailyDevotion: 'ದೈನಂದಿನ ಭಕ್ತಿ & ಸಂಕಲ್ಪ',
    mantra: 'ಮಂತ್ರ',
    recommendedCharity: 'ಶಿಫಾರಸು ಮಾಡಿದ ದಾನ',
    fastingRules: 'ಉಪವಾಸ & ಪಾರಣೆ ನಿಯಮಗಳು:',
    nityaPanchanga: 'ನಿತ್ಯ ಪಂಚಾಂಗ ದಿನ',
    noMajorVrata: 'ಈ ದಿನ ಯಾವುದೇ ಪ್ರಮುಖ ವ್ರತ ಅಥವಾ ಹಬ್ಬವಿಲ್ಲ.',
    actionPoints: 'ಆಚರಣಾ ಅಂಶಗಳು:',
    ragCitations: 'ಶಾಸ್ತ್ರ ಪ್ರಮಾಣ:',
    aiFeedbackLearned: 'ನಿಮ್ಮ ಅಭಿಪ್ರಾಯದಿಂದ AI ಕಲಿಯಿತು!',
    trainAiOpinion: 'ನಿಮ್ಮ ಅಭಿಪ್ರಾಯ ನೀಡಿ:',
    consultingShastras: 'ವೈದಿಕ ಶಾಸ್ತ್ರಗಳು ಮತ್ತು ಮುಹೂರ್ತಗಳನ್ನು ಶೋಧಿಸಲಾಗುತ್ತಿದೆ...',
    addCustomReminder: 'ಹೊಸ ಜ್ಞಾಪನೆ ಸೇರಿಸಿ',
    exportEventsPdf: 'ಕಾರ್ಯಕ್ರಮಗಳನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ (PDF)',
    remindersBannerTitle: 'ಪಂಚಾಂಗ ಜ್ಞಾಪನೆಗಳು & ಹಬ್ಬಗಳ ಸೂಚನೆ',
    remindersBannerDesc: 'ಉಪವಾಸ, ಪೂಜಾ ಸಿದ್ಧತೆ ಮತ್ತು ವ್ಯಾಪಾರಕ್ಕಾಗಿ ಮುಂಚಿತ ಎಚ್ಚರಿಕೆಗಳನ್ನು ಹೊಂದಿಸಿ.',
    journalBannerTitle: 'ಆಧ್ಯಾತ್ಮಿಕ ಮೂಡ್ ಮತ್ತು ಗ್ರಹಗಳ ಚಿಂತನೆ',
    journalBannerDesc: 'ಇಂದಿನ ನಕ್ಷತ್ರ ಮತ್ತು ನಿಮ್ಮ ಮನಸ್ಥಿತಿಯೊಂದಿಗೆ ಸ್ವಯಂ-ಚಿಂತನೆ ನಡೆಸಿ.',
    currentMoodTitle: '೧. ಇಂದಿನ ನಿಮ್ಮ ಭಾವನಾತ್ಮಕ ಸ್ಥಿತಿ / ಶಕ್ತಿ ಯಾವುದು?',
    journalEntryTitle: 'ನಿಮ್ಮ ದಿನಚರಿ ದಾಖಲೆ',
    journalPlaceholder: 'ಇಲ್ಲಿ ಮುಕ್ತವಾಗಿ ಬರೆಯಿರಿ. ಇಂದಿನ ಭಾವನೆಗಳು, ನಿರ್ಧಾರಗಳು ಅಥವಾ ಆಲೋಚನೆಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಿ...',
    commitmentTitle: 'ಇಂದಿನ ಸಂಕಲ್ಪ ಅಥವಾ ಕೈಗೊಂಡ ಕಾರ್ಯ',
    pastReflectionsTitle: 'ಹಿಂದಿನ ಜ್ಯೋತಿಷ್ಯ ಚಿಂತನೆಗಳು',
    noPastReflections: 'ಇನ್ನೂ ಯಾವುದೇ ದಿನಚರಿ ದಾಖಲಾಗಿಲ್ಲ. ನಿಮ್ಮ ಆಧ್ಯಾತ್ಮಿಕ ಪಯಣವನ್ನು ಪ್ರಾರಂಭಿಸಲು ಮೇಲೆ ಮೊದಲ ದಾಖಲೆ ಬರೆಯಿರಿ!',
    regeneratePrompt: 'ಮತ್ತೊಮ್ಮೆ ಕೇಳಿ',
    templeFestivals: 'ಹತ್ತಿರದ ದೇವಾಲಯಗಳು & ಉತ್ಸವಗಳು',
    templeFestivalsDesc: 'ನಿಮ್ಮ ಸ್ಥಳದ ಸಮೀಪವಿರುವ ಪುಣ್ಯಕ್ಷೇತ್ರಗಳು, ದರ್ಶನ ಸಮಯಗಳು ಹಾಗೂ ಉತ್ಸವಗಳು',
    allTemples: 'ಎಲ್ಲಾ ದೇವಾಲಯಗಳು',
    signIn: 'ಸೈನ್ ಇನ್',
    signOut: 'ಸೈನ್ ಔಟ್',
    login: 'ಲಾಗಿನ್',
    logout: 'ಲಾಗ್‌ಔಟ್',
    addAccount: 'ಖಾತೆ ಸೇರಿಸಿ',
    switchAccount: 'ಖಾತೆ ಬದಲಾಯಿಸಿ',
    manageAccounts: 'ಖಾತೆಗಳ ನಿರ್ವಹಣೆ',
    signedInAs: 'ಲಾಗಿನ್ ಆಗಿರುವ ಪ್ರೊಫೈಲ್',
    guestMode: 'ಅತಿಥಿ ಭಕ್ತ (ಸೈನ್ ಔಟ್)',
    accountsOnDevice: 'ಈ ಸಾಧನದಲ್ಲಿರುವ ಭಕ್ತ ಖಾತೆಗಳು',
    createAccount: 'ಹೊಸ ಭಕ್ತ ಖಾತೆ ರಚಿಸಿ',
    welcomeBack: 'ಮತ್ತೆ ಸ್ವಾಗತ!',
    enterDevoteeDetails: 'ಭಕ್ತರ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ',
    profileSettings: 'ಪ್ರೊಫೈಲ್ ತಿದ್ದುಪಡಿ',
    confirmSignOut: 'ನೀವು ಖಚಿತವಾಗಿ ಸೈನ್ ಔಟ್ ಮಾಡಲು ಬಯಸುವಿರಾ?',
    dateOfBirth: 'ಹುಟ್ಟಿದ ದಿನಾಂಕ',
    timeOfBirth: 'ಹುಟ್ಟಿದ ಸಮಯ',
    placeOfBirth: 'ಹುಟ್ಟಿದ ಸ್ಥಳ',
    selectOccupation: 'ವೃತ್ತಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    birthDetailsLoginNote: 'ನಿಮ್ಮ ಹುಟ್ಟಿದ ದಿನಾಂಕ, ಸಮಯ, ಸ್ಥಳ ಹಾಗೂ ವೃತ್ತಿ ನಮೂದಿಸಿ ಲಾಗಿನ್ ಅಥವಾ ನೋಂದಣಿ ಮಾಡಿ.',
    removeAccount: 'ಖಾತೆ ತೆಗೆದುಹಾಕಿ',
    confirmRemoveAccount: 'ನೀವು ಖಚಿತವಾಗಿ ಈ ಖಾತೆಯನ್ನು ಈ ಸಾಧನದಿಂದ ತೆಗೆದುಹಾಕಲು ಬಯಸುವಿರಾ?',
    accountRemoved: 'ಖಾತೆಯನ್ನು ಯಶಸ್ವಿಯಾಗಿ ತೆಗೆದುಹಾಕಲಾಗಿದೆ',
    enterOtherGmail: 'Gmail ವಿಳಾಸ ನಮೂದಿಸಿ',
    haveDifferentGmail: 'ಬೇರೆ Gmail ಇದೆಯೇ?',
    fastSignIn: 'ವೇಗದ ಸೈನ್ ಇನ್',
    orSignInWithBirthDetails: 'ಅಥವಾ ಹುಟ್ಟಿದ ವಿವರಗಳ ಮೂಲಕ ಪ್ರವೇಶಿಸಿ',
    gmailConnectedToThisUserOnly: 'Gmail ಈ ನಿರ್ದಿಷ್ಟ ಬಳಕೆದಾರರ ಖಾತೆಗೆ ಮಾತ್ರ ಸಂಪರ್ಕಿತವಾಗಿರುತ್ತದೆ.',
    connectGmail: 'Gmail ಸಂಪರ್ಕಿಸಿ',
    disconnectGmail: 'Gmail ಸಂಪರ್ಕ ಕಡಿತಗೊಳಿಸಿ',
    active: 'ಸಕ್ರಿಯ',
    signedIn: 'ಲಾಗಿನ್ ಆಗಿದೆ',
    guest: 'ಅತಿಥಿ',
    vedic: 'ವೈದಿಕ',
    universalMuhurtaTag: 'ಸಾರ್ವತ್ರಿಕ ಶುಭ ಮುಹೂರ್ತ ದರ್ಶಕ',
    lahiriAyanamsha: 'ಲಾಹಿರಿ ಅಯನಾಂಶ (ಚಿತ್ರಪಕ್ಷ)',
    noActiveReminders: 'ಯಾವುದೇ ಸಕ್ರಿಯ ಜ್ಞಾಪನೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ',
    noActiveRemindersDesc: 'ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಕಾರ್ಯಕ್ರಮಗಳನ್ನು ಸೇರಿಸಿ ಅಥವಾ ಕೆಳಗಿನ ಹಬ್ಬದ ಪಟ್ಟಿಯಿಂದ ೧-ಕ್ಲಿಕ್‌ನಲ್ಲಿ ಜ್ಞಾಪನೆ ಸಕ್ರಿಯಗೊಳಿಸಿ.',
    elderModeActive: 'ಹಿರಿಯರ ಮೋಡ್ ಸಕ್ರಿಯವಾಗಿದೆ (ದೊಡ್ಡ ಅಕ್ಷರಗಳು)',
    enableElderMode: 'ಹಿರಿಯರ ಮೋಡ್ ಆನ್ ಮಾಡಿ (ದೊಡ್ಡ ಅಕ್ಷರಗಳು)',
    devotee: 'ಭಕ್ತ',
    guestDevotee: 'ಅತಿಥಿ ಭಕ್ತ',
    purnima: 'ಹುಣ್ಣಿಮೆ (ಪೂರ್ಣಿಮಾ)',
    amavasya: 'ಅಮಾವಾಸ್ಯೆ (ದರ್ಶ)',
    askTempleAdvisor: 'ವೈದಿಕ ಜ್ಯೋತಿಷ್ಯ ಸಲಹೆಗಾರರನ್ನು ಕೇಳಿ',
    templeAdvisorSubtitle: 'ವೈದಿಕ ಮುಹೂರ್ತ ಹಾಗೂ ಪುರೋಹಿತ ಸಮಾಲೋಚನಾ ಮಾರ್ಗದರ್ಶಿ',
    authenticTempleProtocol: 'ಪ್ರಾಮಾಣಿಕ ವೈದಿಕ ನಿಯಮ: ಸಮಯಗಳನ್ನು ಲಾಹಿರಿ ಅಯನಾಂಶ ಹಾಗೂ ಸೂರ್ಯೋದಯ ಆಧಾರಿತ ತಿಥಿಯ ಪ್ರಕಾರ ಲೆಕ್ಕಹಾಕಲಾಗುತ್ತದೆ. ಗಂಭೀರ ದೋಷಗಳಿಗೆ ಪ್ರತ್ಯಕ್ಷ ಪುರೋಹಿತರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
    commonInquiries: 'ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆಗಳು:',
    orAskYourQuestion: 'ಅಥವಾ ನಿಮ್ಮ ನಿರ್ದಿಷ್ಟ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ:',
    consult: 'ಸಲಹೆ ಪಡೆಯಿರಿ',
    verdict: 'ತೀರ್ಪು:',
    prescribedRitualGuidance: 'ಶಾಸ್ತ್ರೋಕ್ತ ಪೂಜಾ ಮಾರ್ಗದರ್ಶನ:',
    focusRecommendationFor: 'ವಿಶೇಷ ಸಲಹೆ:',
    priestRecommendation: 'ಪುರೋಹಿತರ ಶಿಫಾರಸು:',
    gpsProximity: 'ಜಿಪಿಎಸ್ ಸಾಮೀಪ್ಯ',
    relativeTo: 'ಸ್ಥಳ ಸಾಪೇಕ್ಷವಾಗಿ:',
    upcomingFestivals: 'ಮುಂಬರುವ ಉತ್ಸವಗಳು',
    allTemplesByDistance: 'ದೂರದ ಪ್ರಕಾರ ದೇವಾಲಯಗಳ ಪಟ್ಟಿ',
    radius: 'ವ್ಯಾಪ್ತಿ:',
    kmAway: 'ಕಿ.ಮೀ ದೂರ',
    noTemplesFound: 'ಆಯ್ಕೆಮಾಡಿದ ವ್ಯಾಪ್ತಿಯಲ್ಲಿ ಯಾವುದೇ ದೇವಾಲಯದ ಉತ್ಸವಗಳು ಕಂಡುಬಂದಿಲ್ಲ. ವ್ಯಾಪ್ತಿಯನ್ನು ಹೆಚ್ಚಿಸಿ.',
    geodesicNotice: '* ಜಿಯೋಡೆಸಿಕ್ ಹ್ಯಾವರ್ಸೈನ್ ಸೂತ್ರದ ಆಧಾರದ ಮೇಲೆ ಅಂತರ ಗಣಿಸಲಾಗಿದೆ',
    quick: 'ತ್ವರಿತ:',
    date: 'ದಿನಾಂಕ:',
    added: 'ಸೇರಿಸಲಾಗಿದೆ',
    setReminder: 'ಜ್ಞಾಪನೆ ಸೇರಿಸಿ',
    stop: 'ನಿಲ್ಲಿಸಿ',
    trainColon: 'ತರಬೇತಿ:',
  },

  en: {
    appTitle: 'JyotirVeda AI',
    appSubtitle: 'Vedic Context-Aware Panchang & Shubha Muhurta',
    calendarTab: 'Panchang Calendar',
    muhurtaTab: 'Shubha Muhurta',
    eventsTab: 'Events & Vrats',
    journalTab: 'Astrological Journal',
    todayPanchang: "Today's Panchang",
    today: 'Today',
    previousMonth: 'Prev Month',
    nextMonth: 'Next Month',
    sunrise: 'Sunrise',
    sunset: 'Sunset',
    moonrise: 'Moonrise',
    moonset: 'Moonset',
    tithi: 'Tithi',
    nakshatra: 'Nakshatra',
    yoga: 'Yoga',
    karana: 'Karana',
    vara: 'Day (Vara)',
    paksha: 'Paksha',
    shukla: 'Shukla Paksha',
    krishna: 'Krishna Paksha',
    rashi: 'Rashi',
    sunSign: 'Sun Sign',
    moonSign: 'Moon Sign',
    samvat: 'Samvatsara',
    ayanam: 'Ayanam',
    auspiciousTimings: 'Auspicious Timings',
    inauspiciousTimings: 'Inauspicious Timings',
    brahmaMuhurta: 'Brahma Muhurta',
    abhijitMuhurta: 'Abhijit Muhurta',
    vijayaMuhurta: 'Vijaya Muhurta',
    amritKaal: 'Amrit Kaal',
    rahuKalam: 'Rahu Kalam',
    yamaganda: 'Yamaganda',
    gulikaKalam: 'Gulika Kalam',
    durMuhurta: 'Dur Muhurta',
    varjyam: 'Varjyam',
    elderMode: 'Elder Mode',
    standardMode: 'Standard Mode',
    exportPdf: 'Export PDF',
    exportPDF: 'Export PDF',
    download: 'Download',
    downloadPDF: 'Download PDF',
    filterByRole: 'Filter by Role',
    listenAudio: 'Listen Narration',
    stopAudio: 'Stop Audio',
    audio: 'Audio',
    location: 'Location',
    profileBtn: 'Profile & Sampradaya',
    profile: 'Profile',
    viewDetails: 'View Details',
    close: 'Close',
    cancel: 'Cancel',
    save: 'Save',
    delete: 'Delete',
    temples: 'Temples',
    templesTab: 'Nearby Temples & Festivals',
    aiGuru: 'AI Guru',
    askAiGuru: 'Ask AI Guru',
    notifications: 'Notifications',
    enableNotifications: 'Enable Closed-App Popups',
    notificationsActive: 'Notifications Active',
    autoGps: 'GPS Auto-Detect',
    detectingGps: 'Detecting GPS...',
    changeLocation: 'Change Location',
    marriage: 'Marriage (Vivaha)',
    marriageSub: 'Marriage/House/Vehicle',
    houseWarming: 'House Warming (Griha Pravesha)',
    vehicle: 'Buy Vehicle',
    vehiclePurchase: 'Buy Vehicle (Vahana Kharidi)',
    namingCeremony: 'Naming Ceremony (Namakarana)',
    property: 'Property / Bhoomi Puja',
    propertyPurchase: 'Property Purchase & Bhoomi Puja',
    business: 'Business Inauguration',
    businessStart: 'Business & Shop Inauguration',
    goldPurchase: 'Gold & Jewellery Purchase',
    upanayana: 'Upanayana (Sacred Thread)',
    borewell: 'Borewell & Water Well',
    annaprashana: 'Annaprashana (First Feeding)',
    personalizedForYou: 'Personalized for You',
    personalizedSubtitle: 'Aligned with your birth constellation, Tara Bala, and Chandra Bala',
    threeDayNotice: '3-Day Prior Notice',
    oneDayAlert: 'Tomorrow Vrat Alert',
    acknowledge: 'Acknowledge',
    trainAi: 'Train AI',
    searchLocation: 'Search State, District or City',
    search: 'Search',
    filter: 'Filter',
    all: 'All',
    overview: 'Panchang Overview & Muhurta',
    choghadiya: 'Choghadiya Timings',
    rituals: 'Puja Rituals & Rules',
    panchangaLimbs: 'Pancha-Angas',
    fiveLimbsTitle: 'The Five Limbs (Tithi, Vara, Nakshatra, Yoga, Karana)',
    endsAt: 'Ends at:',
    deity: 'Deity:',
    ruling: 'Ruling Sign:',
    rulingPlanet: 'Planet:',
    nature: 'Nature:',
    suitability: 'Suitability:',
    notes: 'Notes & Puja Checklist:',
    advanceNotice: 'Advance Notice:',
    markCompleted: 'Mark as Completed',
    noReminders: 'No upcoming reminders.',
    calendarHelpText: 'Click on any date to view daily Panchanga, auspicious hours, and audio recitation.',
    muhurtaBannerPrompt: 'Planning a wedding, house warming, vehicle purchase, or ceremony?',
    checkEventMuhurtas: 'Event Muhurtas',
    dayChoghadiya: 'Day Choghadiya',
    pujaVidhi: 'Puja Vidhi & Guidance',
    bestTime: 'Best Shubha Timing:',
    avoidTime: 'Inauspicious to Avoid (Rahu/Yama):',
    favorableLagnas: 'Favorable Lagnas:',
    addReminder: 'Add Reminder',
    reminderAdded: 'Reminder Added',
    upcomingDates: 'Upcoming Auspicious Dates',
    taraBala: 'Tara Bala',
    chandraBala: 'Chandra Bala',
    good: 'Good (Shubha)',
    caution: 'Caution (Avoid)',
    neutral: 'Neutral',
    newEntry: 'New Entry',
    spiritualState: 'Spiritual State (Sattva)',
    reflectionPrompt: 'Vedic Reflection',
    saveReflection: 'Save',
    pastReflections: 'Past Journal Entries',
    darshanTiming: 'Darshan Timing:',
    distanceKm: 'Distance:',
    keyFestivals: 'Key Festivals:',
    selectCeremony: 'Select Ceremony',
    filteredFor: 'Filtered for:',
    preferredLanguage: 'Preferred Language (Full Text & Audio)',
    selectLanguageTitle: 'Select Language',
    footerText: 'Authentic Vedic Astronomical Calculations and Classical Siddhantic Panchanga',
    muhurtaFinderTitle: 'Shubha Muhurta & Auspicious Dates Finder',
    muhurtaFinderSubtitle: 'Verified auspicious dates, exact Shubha timing windows, favorable Lagnas, and Rahu Kalam',
    ceremoniesSupported: '10 Vedic Ceremonies Supported',
    secondaryWindow: 'Secondary Window:',
    vedicGuidance: 'Vedic Guidance:',
    noImmediateMuhurta: 'No Immediate Muhurta Found',
    noMuhurtaDesc: 'Planetary configurations during this period carry Rahu/Vishti doshas. We recommend checking subsequent months or consulting your temple priest.',
    selectLocationTitle: 'Select Location & GPS',
    selectLocationSubtitle: 'Calculates precision astronomical sunrise, sunset & muhurta timings',
    autoGpsTitle: 'Automated GPS Location',
    detectGpsBtn: 'Detect My GPS Location',
    locatingGps: 'Locating GPS...',
    current: 'Current:',
    editProfileTitle: 'Edit Devotee Profile & Preferences',
    createAccountTitle: 'Create Account & Personalized Panchang Setup',
    googleAccount: 'Google / Gmail Account',
    notConnected: 'Not Connected Yet',
    connectedWithGmail: 'Connected with Gmail',
    connectWithGmail: 'Connect with Gmail',
    signInWithGmail: 'Sign in with Gmail',
    fullName: 'Your Full Name',
    devoteeName: 'Devotee Name',
    devoteeNamePlaceholder: 'e.g. Sonika Acharya',
    occupationTitle: 'Your Occupation / Focus Role',
    occupationSubtitle: 'Customizes your daily view to show relevant hours first',
    heritageTitle: 'Vedic Heritage Lineage',
    heritageSubtitle: 'Gotra, Bari, Sampradaya & Family Deity',
    askAiAssistant: 'Ask AI Assistant',
    gotra: 'Gotra / Bari',
    sampradaya: 'Sampradaya',
    familyDeity: 'Family Deity (Kuladevata)',
    elderModeDesc: 'High contrast, larger fonts, and one-tap voice recitation for parents and elders',
    saveChanges: 'Save Changes',
    completeSetup: 'Complete Setup & Enter Panchanga',
    dailyDevotion: 'Daily Devotion & Sankalpam',
    mantra: 'Mantra',
    recommendedCharity: 'Recommended Charity',
    fastingRules: 'Fasting & Parana Rules:',
    nityaPanchanga: 'Nitya Panchanga Day',
    noMajorVrata: 'No major fasting vrata or festival falls on this date.',
    actionPoints: 'Action Points:',
    ragCitations: 'RAG Citations:',
    aiFeedbackLearned: 'AI learned from your feedback!',
    trainAiOpinion: 'Help train AI with your opinion:',
    consultingShastras: 'Consulting Vedic Shastras & Panchang Timings...',
    addCustomReminder: 'Add Custom Reminder',
    exportEventsPdf: 'Export Events (PDF)',
    remindersBannerTitle: 'Panchang Reminders & Festival Alerts',
    remindersBannerDesc: 'Set advance warnings (1-day, 3-day, and 7-day prior) for fasting prep, puja shopping, and business.',
    journalBannerTitle: 'Mindful Mood Tracking & Cosmic Reflection',
    journalBannerDesc: 'Integrates your current mood and today\'s Nakshatra to prompt meaningful self-inquiry.',
    currentMoodTitle: '1. What is your current emotional state / energy today?',
    journalEntryTitle: 'Your Reflective Journal Entry',
    journalPlaceholder: 'Write freely here. What feelings, choices, or challenges did you navigate today?',
    commitmentTitle: 'Intentional Action or Commitment for Today',
    pastReflectionsTitle: 'Past Astrological Reflections',
    noPastReflections: 'No reflections recorded yet. Complete your first journal entry above to track your spiritual and mood journey!',
    regeneratePrompt: 'Regenerate Prompt',
    templeFestivals: 'Nearby Temples & Sacred Festivals',
    templeFestivalsDesc: 'Discover nearby sacred kshetras, daily darshan timings, and festivals',
    allTemples: 'All Temples',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    login: 'Log In',
    logout: 'Log Out',
    addAccount: 'Add Account',
    switchAccount: 'Switch Account',
    manageAccounts: 'Manage Accounts',
    signedInAs: 'Signed In as',
    guestMode: 'Guest Mode (Signed Out)',
    accountsOnDevice: 'Accounts on this Device',
    createAccount: 'Create Devotee Account',
    welcomeBack: 'Welcome Back!',
    enterDevoteeDetails: 'Enter Devotee Details',
    profileSettings: 'Edit Profile',
    confirmSignOut: 'Are you sure you want to sign out?',
    dateOfBirth: 'Date of Birth',
    timeOfBirth: 'Time of Birth',
    placeOfBirth: 'Place of Birth',
    selectOccupation: 'Select Occupation',
    birthDetailsLoginNote: 'Enter your date of birth, time of birth, place of birth, and select occupation to sign in or register.',
    removeAccount: 'Remove Account',
    confirmRemoveAccount: 'Are you sure you want to remove this account from this device?',
    accountRemoved: 'Account successfully removed',
    enterOtherGmail: 'Enter Gmail address',
    haveDifferentGmail: 'Have a different Gmail?',
    fastSignIn: 'Fast 1-click Sign In',
    orSignInWithBirthDetails: 'Or sign in with birth details',
    gmailConnectedToThisUserOnly: 'Gmail is connected strictly to this specific user account only.',
    connectGmail: 'Connect Gmail',
    disconnectGmail: 'Disconnect Gmail',
    active: 'Active',
    signedIn: 'Signed In',
    guest: 'Guest',
    universalMuhurtaTag: 'Universal Auspicious Timings Engine',
    lahiriAyanamsha: 'Lahiri (Chitrapaksha) Ayanamsha',
    noActiveReminders: 'No Active Reminders Found',
    noActiveRemindersDesc: 'Add your personal life events or click one of the suggested auspicious festival presets below to keep track of sacred observances!',
    elderModeActive: 'Elder Mode Active (Universal large fonts)',
    enableElderMode: 'Enable Elder Mode (Scales all fonts across the interface)',
    devotee: 'Devotee',
    guestDevotee: 'Guest Devotee',
    purnima: 'Purnima (Full Moon)',
    amavasya: 'Amavasya (New Moon)',
    askTempleAdvisor: 'Ask Temple Astrological Advisor',
    templeAdvisorSubtitle: 'Vedic Muhurta & Priest Consultation Guide',
    authenticTempleProtocol: 'Authentic Temple Protocol: Timings are calculated according to Lahiri Ayanamsha and sunrise-based Tithis. For severe medical remedies or major horoscope doshas, always consult an in-person temple priest.',
    commonInquiries: 'Common Inquiries:',
    orAskYourQuestion: 'Or Ask Your Specific Question:',
    consult: 'Consult',
    verdict: 'Verdict:',
    prescribedRitualGuidance: 'Prescribed Ritual Guidance:',
    focusRecommendationFor: 'Focus Recommendation for',
    priestRecommendation: 'Priest Recommendation:',
    gpsProximity: 'GPS Proximity',
    relativeTo: 'Relative to',
    upcomingFestivals: 'Upcoming Festivals',
    allTemplesByDistance: 'All Temples by Distance',
    radius: 'Radius:',
    kmAway: 'km away',
    noTemplesFound: 'No upcoming temple festivals found within selected radius. Try expanding the radius.',
    geodesicNotice: '* Distances calculated via geodesic Haversine coordinates',
    quick: 'Quick:',
    date: 'Date:',
    added: 'Added',
    setReminder: 'Set Reminder',
    stop: 'Stop',
    trainColon: 'Train:',
  },

  hi: {
    appTitle: 'ज्योतिर्वेद AI',
    appSubtitle: 'वैदिक संदर्भ-सचेत पंचांग एवं शुभ मुहूर्त',
    calendarTab: 'पंचांग कैलेंडर',
    muhurtaTab: 'शुभ मुहूर्त',
    eventsTab: 'व्रत एवं स्मरण',
    journalTab: 'ज्योतिष दैनन्दिनी',
    todayPanchang: 'आज का पंचांग',
    today: 'आज',
    previousMonth: 'पिछला महीना',
    nextMonth: 'अगला महीना',
    sunrise: 'सूर्योदय',
    sunset: 'सूर्यास्त',
    moonrise: 'चन्द्रोदय',
    moonset: 'चन्द्रास्त',
    tithi: 'तिथि',
    nakshatra: 'नक्षत्र',
    yoga: 'योग',
    karana: 'करण',
    vara: 'वार (दिन)',
    paksha: 'पक्ष',
    shukla: 'शुक्ल पक्ष',
    krishna: 'कृष्ण पक्ष',
    rashi: 'राशि',
    sunSign: 'सूर्य राशि',
    moonSign: 'चन्द्र राशि',
    samvat: 'संवत्सर',
    ayanam: 'अयन',
    auspiciousTimings: 'शुभ मुहूर्त एवं समय',
    inauspiciousTimings: 'अशुभ समय (वर्ज्य)',
    brahmaMuhurta: 'ब्रह्म मुहूर्त',
    abhijitMuhurta: 'अभिजित मुहूर्त',
    vijayaMuhurta: 'विजय मुहूर्त',
    amritKaal: 'अमृत काल',
    rahuKalam: 'राहु काल',
    yamaganda: 'यमगण्ड',
    gulikaKalam: 'गुलिक काल',
    durMuhurta: 'दुर्मुहूर्त',
    varjyam: 'वर्ज्यम्',
    elderMode: 'वरिष्ठ मोड',
    standardMode: 'सामान्य मोड',
    exportPdf: 'पीडीएफ डाउनलोड',
    filterByRole: 'कार्य/भूमिका अनुसार फ़िल्टर',
    listenAudio: 'वाणी वाचन सुनें',
    stopAudio: 'ऑडियो रोकें',
    audio: 'श्रवण',
    location: 'स्थान',
    profileBtn: 'प्रोफ़ाइल एवं परंपरा',
    profile: 'प्रोफ़ाइल',
    viewDetails: 'विवरण देखें',
    close: 'बंद करें',
    cancel: 'रद्द करें',
    save: 'सहेजें',
    delete: 'हटाएं',
    temples: 'मंदिर',
    templesTab: 'निकटवर्ती मंदिर एवं उत्सव',
    aiGuru: 'AI गुरु',
    askAiGuru: 'AI गुरु से पूछें',
    notifications: 'अधिसूचनाएं',
    enableNotifications: 'ऐप बंद होने पर भी पॉप-अप सूचनाएं प्राप्त करें',
    notificationsActive: 'अधिसूचनाएं सक्रिय हैं',
    autoGps: 'जीपीएस स्वतः-स्थान',
    detectingGps: 'जीपीएस खोजा जा रहा है...',
    changeLocation: 'स्थान बदलें',
    marriage: 'विवाह मुहूर्त',
    marriageSub: 'विवाह/गृहप्रवेश/वाहन',
    houseWarming: 'गृह प्रवेश',
    vehicle: 'वाहन क्रय',
    vehiclePurchase: 'वाहन खरीद',
    namingCeremony: 'नामकरण संस्कार',
    property: 'भूमि पूजन / संपत्ति',
    propertyPurchase: 'संपत्ति क्रय एवं भूमि पूजन',
    business: 'व्यापार शुभारंभ',
    businessStart: 'दुकान एवं व्यापार शुभारंभ',
    goldPurchase: 'स्वर्ण एवं आभूषण क्रय',
    upanayana: 'उपनयन संस्कार (जनेऊ)',
    borewell: 'बोरवेल एवं कूप खनन',
    annaprashana: 'अन्नप्राशन संस्कार',
    personalizedForYou: 'आपके लिए व्यक्तिगत मार्गदर्शन',
    personalizedSubtitle: 'आपके जन्म नक्षत्र, ताराबल और चंद्रबल के अनुसार',
    threeDayNotice: '३ दिन पूर्व सूचना',
    oneDayAlert: 'कल के व्रत की सूचना',
    acknowledge: 'स्वीकार किया',
    trainAi: 'AI प्रशिक्षण',
    searchLocation: 'राज्य, जिला या शहर खोजें',
    search: 'खोजें',
    filter: 'फ़िल्टर',
    all: 'सभी',
    overview: 'पंचांग अंग एवं मुहूर्त',
    choghadiya: 'चौघड़िया मुहूर्त',
    rituals: 'पूजा विधि एवं नियम',
    panchangaLimbs: 'पंच अंग',
    fiveLimbsTitle: 'पंचांग के पांच अंग (तिथि, वार, नक्षत्र, योग, करण)',
    endsAt: 'समाप्ति:',
    deity: 'देवता:',
    ruling: 'स्वामी:',
    rulingPlanet: 'ग्रह:',
    nature: 'प्रकृति:',
    suitability: 'उपयुक्तता:',
    notes: 'टिप्पणी एवं पूजा सामग्री:',
    advanceNotice: 'अग्रिम सूचना:',
    markCompleted: 'पूर्ण चिह्नित करें',
    noReminders: 'कोई आगामी अनुस्मारक नहीं है।',
    calendarHelpText: 'दैनिक पंचांग, शुभ समय एवं ऑडियो पाठ के लिए किसी भी तिथि पर क्लिक करें।',
    muhurtaBannerPrompt: 'विवाह, गृह प्रवेश, वाहन क्रय या नामकरण हेतु शुभ मुहूर्त चाहिए?',
    checkEventMuhurtas: 'विवाह/गृहप्रवेश मुहूर्त',
    dayChoghadiya: 'दिन का चौघड़िया',
    pujaVidhi: 'पूजा विधि एवं मार्गदर्शन',
    bestTime: 'सर्वश्रेष्ठ शुभ समय:',
    avoidTime: 'त्याज्य समय (राहु/यमगण्ड):',
    favorableLagnas: 'अनुकूल लग्न:',
    addReminder: 'अनुस्मारक जोड़ें',
    reminderAdded: 'अनुस्मारक जोड़ा गया',
    upcomingDates: 'आगामी शुभ तिथियां',
    taraBala: 'ताराबल',
    chandraBala: 'चंद्रबल',
    good: 'उत्तम (शुभ)',
    caution: 'सावधानी (वर्ज्य)',
    neutral: 'सामान्य',
    newEntry: 'नई प्रविष्टि',
    spiritualState: 'सात्त्विक भाव',
    reflectionPrompt: 'वैदिक चिंतन',
    saveReflection: 'सहेजें',
    pastReflections: 'पिछली दैनन्दिनी प्रविष्टियां',
    darshanTiming: 'दर्शन समय:',
    distanceKm: 'दूरी:',
    keyFestivals: 'प्रमुख उत्सव:',
    selectCeremony: 'संस्कार चुनें',
    filteredFor: 'चयनित भूमिका:',
    preferredLanguage: 'पसंदीदा भाषा (पूर्ण पाठ एवं ऑडियो)',
    selectLanguageTitle: 'भाषा चुनें',
    footerText: 'प्रामाणिक वैदिक गणितीय गणना आधारित पंचांग',
    muhurtaFinderTitle: 'शुभ मुहूर्त एवं शुभ तिथि शोधक',
    muhurtaFinderSubtitle: 'विवाह, गृह प्रवेश, वाहन खरीद आदि के लिए सत्यापित शुभ तिथियां, शुभ मुहूर्त और अनुकूल लग्न',
    ceremoniesSupported: '१० वैदिक शुभ संस्कार उपलब्ध',
    secondaryWindow: 'द्वितीय मुहूर्त काल:',
    vedicGuidance: 'वैदिक मार्गदर्शन:',
    noImmediateMuhurta: 'इस अवधि में कोई शुभ मुहूर्त नहीं मिला',
    noMuhurtaDesc: 'इस अवधि में राहु/विष्टि दोष होने के कारण कृपया अगले माह के मुहूर्त देखें अथवा पुरोहित जी से परामर्श लें।',
    selectLocationTitle: 'स्थान एवं जिला चुनें',
    selectLocationSubtitle: 'सटीक सूर्योदय, सूर्यास्त और पंचांग मुहूर्त गणना हेतु',
    autoGpsTitle: 'स्वचालित जीपीएस स्थान',
    detectGpsBtn: 'जीपीएस से स्थान प्राप्त करें',
    locatingGps: 'जीपीएस खोजा जा रहा है...',
    current: 'वर्तमान:',
    editProfileTitle: 'प्रोफ़ाइल एवं प्राथमिकताएं संपादित करें',
    createAccountTitle: 'ज्योतिर्वेद खाता बनाएं एवं व्यक्तिगत पंचांग',
    googleAccount: 'गूगल / जीमेल खाता',
    notConnected: 'अभी जुड़ा नहीं है',
    connectedWithGmail: 'जीमेल से जुड़ा हुआ',
    connectWithGmail: 'Gmail से जोड़ें',
    signInWithGmail: 'Gmail से साइन इन करें',
    fullName: 'आपका पूरा नाम',
    devoteeName: 'भक्त का नाम',
    devoteeNamePlaceholder: 'उदा: सोनिका आचार्य',
    occupationTitle: 'आपका व्यवसाय / मुख्य भूमिका',
    occupationSubtitle: 'आपके कार्य के अनुसार दैनिक शुभ समय को प्राथमिकता देता है',
    heritageTitle: 'वैदिक पारम्परिक विवरण (संकल्प हेतु)',
    heritageSubtitle: 'आपका गोत्र, सम्प्रदाय एवं कुलदेवता',
    askAiAssistant: 'AI सहायक से पूछें',
    gotra: 'गोत्र',
    sampradaya: 'सम्प्रदाय',
    familyDeity: 'कुलदेवता / इष्टदेव',
    elderModeDesc: 'उच्च कंट्रास्ट, बड़े अक्षर और एक स्पर्श पर वाणी वाचन',
    saveChanges: 'परिवर्तन सहेजें',
    completeSetup: 'प्रोफ़ाइल पूर्ण करें और पंचांग देखें',
    dailyDevotion: 'दैनिक भक्ति एवं संकल्प',
    mantra: 'मंत्र',
    recommendedCharity: 'सुझाया गया दान',
    fastingRules: 'व्रत एवं पारण नियम:',
    nityaPanchanga: 'नित्य पंचांग दिवस',
    noMajorVrata: 'इस तिथि पर कोई मुख्य व्रत अथवा पर्व नहीं है।',
    actionPoints: 'प्रमुख कार्य बिंदु:',
    ragCitations: 'शास्त्र प्रमाण:',
    aiFeedbackLearned: 'आपकी प्रतिक्रिया से AI ने सीख लिया!',
    trainAiOpinion: 'AI को प्रशिक्षित करने के लिए अपनी राय दें:',
    consultingShastras: 'वैदिक शास्त्रों एवं पंचांग मुहूर्तों का परामर्श किया जा रहा है...',
    addCustomReminder: 'नया स्मरण अनुस्मारक जोड़ें',
    exportEventsPdf: 'पर्व एवं अनुस्मारक डाउनलोड करें (PDF)',
    remindersBannerTitle: 'पंचांग अनुस्मारक एवं पर्व सूचनाएं',
    remindersBannerDesc: 'व्रत की तैयारी, पूजा सामग्री और व्यापारिक कार्यों के लिए अग्रिम सूचनाएं सेट करें।',
    journalBannerTitle: 'आत्मिक मनोदशा एवं ग्रह चिंतन',
    journalBannerDesc: 'आज के नक्षत्र और आपकी मनोदशा के अनुसार आत्म-चिंतन करें।',
    currentMoodTitle: '१. आज आपकी भावनात्मक स्थिति अथवा ऊर्जा क्या है?',
    journalEntryTitle: 'आपकी चिंतन डायरी प्रविष्टि',
    journalPlaceholder: 'यहाँ स्वतंत्र रूप से लिखें। आज आपने किन भावनाओं या निर्णयों का सामना किया?',
    commitmentTitle: 'आज का संकल्प अथवा किया गया कार्य',
    pastReflectionsTitle: 'पूर्व ज्योतिषीय चिंतन',
    noPastReflections: 'अभी कोई प्रविष्टि नहीं है। अपनी आध्यात्मिक यात्रा दर्ज करने के लिए ऊपर पहली प्रविष्टि लिखें!',
    regeneratePrompt: 'पुनः प्रश्न बनाएं',
    templeFestivals: 'निकटवर्ती मंदिर एवं धार्मिक उत्सव',
    templeFestivalsDesc: 'अपने निकट के तीर्थ क्षेत्र, दैनिक दर्शन समय एवं उत्सवों की जानकारी प्राप्त करें',
    allTemples: 'सभी मंदिर',
    signIn: 'साइन इन',
    signOut: 'साइन आउट',
    login: 'लॉग इन',
    logout: 'लॉग आउट',
    addAccount: 'खाता जोड़ें',
    switchAccount: 'खाता बदलें',
    manageAccounts: 'खातों का प्रबंधन',
    signedInAs: 'लॉग इन भक्त',
    guestMode: 'अतिथि भक्त (साइन आउट)',
    accountsOnDevice: 'इस उपकरण पर उपलब्ध खाते',
    createAccount: 'नया भक्त खाता बनाएं',
    welcomeBack: 'पुनः स्वागत है!',
    enterDevoteeDetails: 'भक्त विवरण दर्ज करें',
    profileSettings: 'प्रोफ़ाइल संपादित करें',
    confirmSignOut: 'क्या आप निश्चित रूप से साइन आउट करना चाहते हैं?',
    dateOfBirth: 'जन्म तिथि',
    timeOfBirth: 'जन्म समय',
    placeOfBirth: 'जन्म स्थान',
    selectOccupation: 'व्यवसाय चुनें',
    birthDetailsLoginNote: 'लॉग इन या पंजीकरण के लिए अपनी जन्म तिथि, जन्म समय, जन्म स्थान और व्यवसाय चुनें।',
    removeAccount: 'खाता हटाएं',
    confirmRemoveAccount: 'क्या आप निश्चित रूप से इस खाते को इस उपकरण से हटाना चाहते हैं?',
    accountRemoved: 'खाता सफलतापूर्वक हटा दिया गया',
    enterOtherGmail: 'Gmail पता दर्ज करें',
    haveDifferentGmail: 'कोई अन्य Gmail है?',
    fastSignIn: 'त्वरित साइन इन',
    orSignInWithBirthDetails: 'अथवा जन्म विवरण से साइन इन करें',
    gmailConnectedToThisUserOnly: 'Gmail केवल इसी विशिष्ट उपयोगकर्ता खाते से जुड़ा रहेगा।',
    connectGmail: 'Gmail कनेक्ट करें',
    disconnectGmail: 'Gmail हटाएं',
    active: 'सक्रिय',
    signedIn: 'साइन इन',
    guest: 'अतिथि',
    vedic: 'वैदिक',
    universalMuhurtaTag: 'सार्वभौमिक शुभ मुहूर्त दर्शन',
    lahiriAyanamsha: 'लाहिरी अयनांश',
    noActiveReminders: 'कोई सक्रिय स्मरण नहीं मिला',
    noActiveRemindersDesc: 'अपने व्यक्तिगत अनुष्ठान जोड़ें अथवा नीचे दी गई उत्सव सूची से १-क्लिक में स्मरण सक्रिय करें।',
    elderModeActive: 'वरिष्ठ जन मोड सक्रिय (बड़े अक्षर)',
    enableElderMode: 'वरिष्ठ जन मोड चालू करें (बड़े अक्षर)',
    devotee: 'भक्त',
    guestDevotee: 'अतिथि भक्त',
    purnima: 'पूर्णिमा (पूर्ण चंद्र)',
    amavasya: 'अमावस्या (दर्श)',
    askTempleAdvisor: 'मंदिर ज्योतिषीय परामर्शक से पूछें',
    templeAdvisorSubtitle: 'वैदिक मुहूर्त एवं पुरोहित परामर्श मार्गदर्शिका',
    authenticTempleProtocol: 'प्रामाणिक वैदिक नियम: समय की गणना लाहिड़ी अयनांश एवं सूर्योदय कालीन तिथि के अनुसार है। गंभीर दोषों हेतु प्रत्यक्ष मंदिर पुरोहित से संपर्क करें।',
    commonInquiries: 'सामान्य जिज्ञासाएं:',
    orAskYourQuestion: 'अथवा अपना विशिष्ट प्रश्न पूछें:',
    consult: 'परामर्श लें',
    verdict: 'निर्णय:',
    prescribedRitualGuidance: 'शास्त्रोक्त अनुष्ठान निर्देश:',
    focusRecommendationFor: 'विशिष्ट परामर्श:',
    priestRecommendation: 'पुरोहित अनुशंसा:',
    gpsProximity: 'जीपीएस निकटता',
    relativeTo: 'स्थान के सापेक्ष:',
    upcomingFestivals: 'आगामी उत्सव',
    allTemplesByDistance: 'दूरी अनुसार सभी मंदिर',
    radius: 'त्रिज्या (दूरी):',
    kmAway: 'किमी दूर',
    noTemplesFound: 'चयनित दायरे में कोई मंदिर उत्सव नहीं मिला। कृपया दूरी बढ़ाएं।',
    geodesicNotice: '* भू-भौगोलिक हैवर्सिन सूत्र के अनुसार दूरी की गणना की गई है',
    quick: 'शीघ्र:',
    date: 'दिनांक:',
    added: 'जोड़ा गया',
    setReminder: 'स्मरण जोड़ें',
    stop: 'रोकें',
    trainColon: 'प्रशिक्षण:',
  },

  ta: {
    appTitle: 'ஜோதிர்வேத AI',
    appSubtitle: 'வேத சூழல்-உணர்வு பஞ்சாங்கம் & சுப முகூர்த்தம்',
    calendarTab: 'பஞ்சாங்க காலண்டர்',
    muhurtaTab: 'சுப முகூர்த்தங்கள்',
    eventsTab: 'விரதங்கள் & நினைவூட்டல்கள்',
    journalTab: 'ஜோதிட நாட்குறிப்பு',
    todayPanchang: 'இன்றைய பஞ்சாங்கம்',
    today: 'இன்று',
    previousMonth: 'முந்தைய மாதம்',
    nextMonth: 'அடுத்த மாதம்',
    sunrise: 'சூரியோதயம்',
    sunset: 'சூரியாஸ்தமனம்',
    moonrise: 'சந்திரோதயம்',
    moonset: 'சந்திராஸ்தமனம்',
    tithi: 'திதி',
    nakshatra: 'நட்சத்திரம்',
    yoga: 'யோகம்',
    karana: 'கரணம்',
    vara: 'வாரம் (கிழமை)',
    paksha: 'பட்சம்',
    shukla: 'சுக்ல பட்சம்',
    krishna: 'கிருஷ்ண பட்சம்',
    rashi: 'ராசி',
    sunSign: 'சூரிய ராசி',
    moonSign: 'சந்திர ராசி',
    samvat: 'சம்வத்ஸரம்',
    ayanam: 'அயனம்',
    auspiciousTimings: 'சுப நேரங்கள் & முகூர்த்தம்',
    inauspiciousTimings: 'அசுப நேரங்கள் (வர்ஜ்யம்)',
    brahmaMuhurta: 'பிரம்ம முகூர்த்தம்',
    abhijitMuhurta: 'அபிஜித் முகூர்த்தம்',
    vijayaMuhurta: 'விஜய முகூர்த்தம்',
    amritKaal: 'அமிர்த காலம்',
    rahuKalam: 'ராகு காலம்',
    yamaganda: 'எமகண்டம்',
    gulikaKalam: 'குளிகை காலம்',
    durMuhurta: 'துர்முகூர்த்தம்',
    varjyam: 'வர்ஜ்யம்',
    elderMode: 'முதியோர் பயன்முறை',
    standardMode: 'இயல்பு பயன்முறை',
    exportPdf: 'PDF பதிவிறக்கு',
    filterByRole: 'தொழில்/பங்கு அடிப்படையில் வடிகட்டவும்',
    listenAudio: 'குரல் வாசிப்பைக் கேளுங்கள்',
    stopAudio: 'ஆடியோவை நிறுத்து',
    audio: 'கேட்க',
    location: 'இடம்',
    profileBtn: 'சுயவிவரம் & பாரம்பரியம்',
    profile: 'சுயவிவரம்',
    viewDetails: 'விவரங்களைக் காண்க',
    close: 'மூடு',
    cancel: 'ரத்து செய்',
    save: 'சேமி',
    delete: 'நீக்கு',
    temples: 'கோயில்கள்',
    templesTab: 'அருகிலுள்ள கோயில்கள் & திருவிழாக்கள்',
    aiGuru: 'AI குரு',
    askAiGuru: 'AI குருவிடம் கேளுங்கள்',
    notifications: 'அறிவிப்புகள்',
    enableNotifications: 'செயலி மூடப்பட்டிருந்தாலும் பாப்-அப் அறிவிப்புகளைப் பெறுங்கள்',
    notificationsActive: 'அறிவிப்புகள் செயலில் உள்ளன',
    autoGps: 'ஜி.பி.எஸ் தானியங்கி இடம்',
    detectingGps: 'ஜி.பி.எஸ் கண்டறியப்படுகிறது...',
    changeLocation: 'இடத்தை மாற்றவும்',
    marriage: 'திருமண முகூர்த்தம்',
    marriageSub: 'திருமணம்/கிரகப்பிரவேசம்/வாகனம்',
    houseWarming: 'கிரகப்பிரவேசம்',
    vehicle: 'வாகனம் வாங்குதல்',
    vehiclePurchase: 'வாகன கொள்முதல்',
    namingCeremony: 'நாமகரணம் (பெயர் சூட்டுதல்)',
    property: 'பூமி பூஜை / நிலம்',
    propertyPurchase: 'சொத்து வாங்குதல் & பூமி பூஜை',
    business: 'தொழில் தொடங்குதல்',
    businessStart: 'வணிகம் & கடை திறப்பு விழா',
    goldPurchase: 'தங்கம் & ஆபரணம் வாங்குதல்',
    upanayana: 'உபநயனம் (பூணூல் சடங்கு)',
    borewell: 'போர்வெல் & கிணறு தோண்டுதல்',
    annaprashana: 'அன்னபிராசனம் (முதல் உணவு)',
    personalizedForYou: 'உங்களுக்கான தனிப்பயனாக்கப்பட்ட வழிகாட்டுதல்',
    personalizedSubtitle: 'உங்கள் பிறந்த நட்சத்திரம், தாராபலம் மற்றும் சந்திரபலத்திற்கு ஏற்ப',
    threeDayNotice: '3 நாட்களுக்கு முந்தைய அறிவிப்பு',
    oneDayAlert: 'நாளைய முக்கிய விரத அறிவிப்பு',
    acknowledge: 'கவனித்தேன்',
    trainAi: 'AI பயிற்சி',
    searchLocation: 'மாநிலம், மாவட்டம் அல்லது நகரத்தைத் தேடுங்கள்',
    search: 'தேடு',
    filter: 'வடிகட்டி',
    all: 'அனைத்தும்',
    overview: 'பஞ்சாங்க அங்கங்கள் & முகூர்த்தம்',
    choghadiya: 'சோகடியா நேரங்கள்',
    rituals: 'பூஜை முறைகள் & விதிகள்',
    panchangaLimbs: 'பஞ்ச அங்கங்கள்',
    fiveLimbsTitle: 'ஐந்து அங்கங்கள் (திதி, வாரம், நட்சத்திரம், யோகம், கரணம்)',
    endsAt: 'முடிவு நேரம்:',
    deity: 'தெய்வம்:',
    ruling: 'அதிபதி:',
    rulingPlanet: 'கிரகம்:',
    nature: 'இயல்பு:',
    suitability: 'பொருத்தம்:',
    notes: 'குறிப்புகள் & பூஜை பொருட்கள்:',
    advanceNotice: 'முன் அறிவிப்பு:',
    markCompleted: 'முடிக்கப்பட்டதாகக் குறிக்கவும்',
    noReminders: 'வரவிருக்கும் நினைவூட்டல்கள் இல்லை.',
    calendarHelpText: 'தினசரி பஞ்சாங்கம், சுப நேரங்கள் மற்றும் ஆடியோ பாராயணத்திற்கு எந்த தேதியையும் கிளிக் செய்யவும்.',
    muhurtaBannerPrompt: 'திருமணம், கிரகப்பிரவேசம் அல்லது வாகன கொள்முதலுக்கு சுப நேரம் தேவையா?',
    checkEventMuhurtas: 'நிகழ்வு முகூர்த்தங்கள்',
    dayChoghadiya: 'பகல் சோகடியா',
    pujaVidhi: 'பூஜை வழிமுறை & வழிகாட்டுதல்',
    bestTime: 'சிறந்த சுப முகூர்த்த நேரம்:',
    avoidTime: 'தவிர்க்க வேண்டிய நேரம் (ராகு/எமகண்டம்):',
    favorableLagnas: 'சுப லக்னங்கள்:',
    addReminder: 'நினைவூட்டலைச் சேர்',
    reminderAdded: 'நினைவூட்டல் சேர்க்கப்பட்டது',
    upcomingDates: 'வரவிருக்கும் சுப தினங்கள்',
    taraBala: 'தாராபலம்',
    chandraBala: 'சந்திரபலம்',
    good: 'நன்று (சுபம்)',
    caution: 'எச்சரிக்கை (வர்ஜ்யம்)',
    neutral: 'சாதாரணமானது',
    newEntry: 'புதிய பதிவு',
    spiritualState: 'ஆன்மீக நிலை (சத்வம்)',
    reflectionPrompt: 'வேத சிந்தனை',
    saveReflection: 'சேமி',
    pastReflections: 'கடந்த நாட்குறிப்புப் பதிவுகள்',
    darshanTiming: 'தரிசன நேரம்:',
    distanceKm: 'தூரம்:',
    keyFestivals: 'முக்கிய திருவிழாக்கள்:',
    selectCeremony: 'நிகழ்வைத் தேர்ந்தெடுக்கவும்',
    filteredFor: 'தேர்ந்தெடுக்கப்பட்ட பங்கு:',
    preferredLanguage: 'விருப்பமான மொழி (முழு உரை & ஆடியோ)',
    selectLanguageTitle: 'மொழியைத் தேர்ந்தெடுக்கவும்',
    footerText: 'வேத பாரம்பரியத்தின் துல்லியமான கணித அடிப்படையிலான பஞ்சாங்கம்',
    muhurtaFinderTitle: 'சுப முகூர்த்தம் & நன்னாள் தேடல்',
    muhurtaFinderSubtitle: 'திருமணம், கிரகப்பிரவேசம், வாகன கொள்முதல் போன்றவற்றிற்கான சான்றளிக்கப்பட்ட சுப முகூர்த்தங்கள்',
    ceremoniesSupported: '10 வேத சுப நிகழ்வுகள் ஆதரிக்கப்படுகின்றன',
    secondaryWindow: 'இரண்டாவது முகூர்த்த நேரம்:',
    vedicGuidance: 'வேத வழிகாட்டுதல்:',
    noImmediateMuhurta: 'உடனடி சுப முகூர்த்தம் காணப்படவில்லை',
    noMuhurtaDesc: 'இந்தக் காலத்தில் ராகு/விஷ்டி தோஷங்கள் இருப்பதால் அடுத்த மாத முகூர்த்தங்களை பார்க்கவும் அல்லது அர்ச்சகரிடம் ஆலோசிக்கவும்.',
    selectLocationTitle: 'இடம் & மாவட்டத்தைத் தேர்ந்தெடுக்கவும்',
    selectLocationSubtitle: 'துல்லியமான சூரியோதயம், சூரியாஸ்தமனம் மற்றும் பஞ்சாங்க முகூர்த்தக் கணக்கீடு',
    autoGpsTitle: 'தானியங்கி ஜி.பி.எஸ் இடம்',
    detectGpsBtn: 'என் ஜி.பி.எஸ் இடத்தைக் கண்டறி',
    locatingGps: 'ஜி.பி.எஸ் கண்டறியப்படுகிறது...',
    current: 'தற்போதைய:',
    editProfileTitle: 'சுயவிவரம் & விருப்பங்களை மாற்றவும்',
    createAccountTitle: 'ஜோதிர்வேத கணக்கு உருவாக்கம் & தனிப்பயனாக்கம்',
    googleAccount: 'கூகுள் / ஜிமெயில் கணக்கு',
    notConnected: 'இணைக்கப்படவில்லை',
    connectedWithGmail: 'ஜிமெயிலுடன் இணைக்கப்பட்டுள்ளது',
    connectWithGmail: 'Gmail உடன் இணைக்கவும்',
    signInWithGmail: 'Gmail மூலம் உள்நுழைக',
    fullName: 'உங்கள் முழுப் பெயர்',
    devoteeName: 'பக்தர் பெயர்',
    devoteeNamePlaceholder: 'எ.கா: சோனிகா ஆச்சார்யா',
    occupationTitle: 'உங்கள் தொழில் / முக்கிய பங்கு',
    occupationSubtitle: 'உங்கள் தொழிலுக்கேற்ப தினசரி சுப நேரங்களை முதலில் காட்டும்',
    heritageTitle: 'வேத பாரம்பரிய விவரங்கள் (சங்கல்பத்திற்கு)',
    heritageSubtitle: 'கோத்திரம், பரி, சம்பிரதாயம் & குலதெய்வம்',
    askAiAssistant: 'AI உதவியாளரிடம் கேளுங்கள்',
    gotra: 'கோத்திரம் / பரி',
    sampradaya: 'சம்பிரதாயம்',
    familyDeity: 'குலதெய்வம்',
    elderModeDesc: 'பெரிய எழுத்துக்கள், உயர் மாறுபாடு மற்றும் எளிய குரல் வாசிப்பு',
    saveChanges: 'மாற்றங்களைச் சேமி',
    completeSetup: 'அமைப்பை முடித்து பஞ்சாங்கத்திற்குச் செல்லவும்',
    dailyDevotion: 'தினசரி பக்தி & சங்கல்பம்',
    mantra: 'மந்திரம்',
    recommendedCharity: 'பரிந்துரைக்கப்பட்ட தானம்',
    fastingRules: 'விரதம் & பாரணை விதிகள்:',
    nityaPanchanga: 'நித்ய பஞ்சாங்க நாள்',
    noMajorVrata: 'இந்த தேதியில் முக்கிய விரதமோ பண்டிகையோ இல்லை.',
    actionPoints: 'செயல்பாட்டு அம்சங்கள்:',
    ragCitations: 'சாஸ்திர சான்றுகள்:',
    aiFeedbackLearned: 'உங்கள் கருத்திலிருந்து AI கற்றுக்கொண்டது!',
    trainAiOpinion: 'உங்கள் கருத்து மூலம் AI ஐ பயிற்றுவிக்கவும்:',
    consultingShastras: 'வேத சாஸ்திரங்கள் & பஞ்சாங்க முகூர்த்தங்கள் ஆராயப்படுகின்றன...',
    addCustomReminder: 'புதிய நினைவூட்டலைச் சேர்',
    exportEventsPdf: 'நிகழ்வுகளைப் பதிவிறக்கு (PDF)',
    remindersBannerTitle: 'பஞ்சாங்க நினைவூட்டல்கள் & பண்டிகை அறிவிப்புகள்',
    remindersBannerDesc: 'விரத தயாரிப்பு, பூஜை பொருட்கள் மற்றும் வணிகத்திற்காக முன்கூட்டியே அறிவிப்புகளை அமைக்கவும்.',
    journalBannerTitle: 'ஆன்மீக மனநிலை & கிரக சிந்தனை',
    journalBannerDesc: 'இன்றைய நட்சத்திரம் மற்றும் உங்கள் மனநிலையுடன் சுய சிந்தனை செய்யுங்கள்.',
    currentMoodTitle: '1. இன்று உங்கள் உணர்வு நிலை அல்லது ஆற்றல் என்ன?',
    journalEntryTitle: 'உங்கள் சிந்தனை நாட்குறிப்பு பதிவு',
    journalPlaceholder: 'இங்கு சுதந்திரமாக எழுதுங்கள். இன்று நீங்கள் உணர்ந்த உணர்வுகள், முடிவுகள் என்ன?',
    commitmentTitle: 'இன்றைய சங்கல்பம் அல்லது எடுத்த நடவடிக்கை',
    pastReflectionsTitle: 'கடந்த ஜோதிட சிந்தனைகள்',
    noPastReflections: 'இதுவரை பதிவுகள் இல்லை. உங்கள் ஆன்மீகப் பயணத்தைத் தொடங்க மேலே முதல் பதிவை எழுதவும்!',
    regeneratePrompt: 'மீண்டும் உருவாக்கு',
    templeFestivals: 'அருகிலுள்ள கோயில்கள் & திருவிழாக்கள்',
    templeFestivalsDesc: 'அருகிலுள்ள புண்ணிய க்ஷேத்திரங்கள், தரிசன நேரங்கள் மற்றும் திருவிழாக்களை அறியுங்கள்',
    allTemples: 'அனைத்து கோயில்களும்',
    signIn: 'உள்நுழைக (Sign In)',
    signOut: 'வெளியேறு (Sign Out)',
    login: 'லாகின்',
    logout: 'லாக் அவுட்',
    addAccount: 'கணக்கைச் சேர்',
    switchAccount: 'கணக்கை மாற்றுக',
    manageAccounts: 'கணக்குகள் மேலாண்மை',
    signedInAs: 'உள்நுழைந்த பக்தர்',
    guestMode: 'விருந்தினர் முறை (வெளியேறியது)',
    accountsOnDevice: 'இந்த சாதனத்தில் உள்ள கணக்குகள்',
    createAccount: 'புதிய பக்தர் கணக்கை உருவாக்கு',
    welcomeBack: 'மீண்டும் நல்வரவு!',
    enterDevoteeDetails: 'பக்தர் விவரங்களை உள்ளிடுக',
    profileSettings: 'சுயவிவரத்தைத் திருத்து',
    confirmSignOut: 'நிச்சயமாக வெளியேற விரும்புகிறீர்களா?',
    dateOfBirth: 'பிறந்த தேதி',
    timeOfBirth: 'பிறந்த நேரம்',
    placeOfBirth: 'பிறந்த இடம்',
    selectOccupation: 'தொழிலைத் தேர்ந்தெடுக்கவும்',
    birthDetailsLoginNote: 'உள்நுழைய அல்லது பதிவு செய்ய பிறந்த தேதி, நேரம், இடம் மற்றும் தொழிலைத் தேர்ந்தெடுக்கவும்.',
    removeAccount: 'கணக்கை நீக்கு',
    confirmRemoveAccount: 'இந்த சாதனத்திலிருந்து இந்தக் கணக்கை நீக்க விரும்புகிறீர்களா?',
    accountRemoved: 'கணக்கு வெற்றிகரமாக நீக்கப்பட்டது',
    enterOtherGmail: 'Gmail முகவரியை உள்ளிடவும்',
    haveDifferentGmail: 'வேறு Gmail உள்ளதா?',
    fastSignIn: 'வேகமான உள்நுழைவு',
    orSignInWithBirthDetails: 'அல்லது பிறந்த விவரங்களுடன் உள்நுழையவும்',
    gmailConnectedToThisUserOnly: 'Gmail இந்த குறிப்பிட்ட பயனர் கணக்குடன் மட்டுமே இணைக்கப்படும்.',
    connectGmail: 'Gmail இணைக்கவும்',
    disconnectGmail: 'Gmail துண்டிக்கவும்',
    active: 'செயலில்',
    signedIn: 'உள்நுழைந்தது',
    guest: 'விருந்தினர்',
    vedic: 'வேத',
    universalMuhurtaTag: 'சுப முகூர்த்த நேரம்',
    lahiriAyanamsha: 'லாஹிரி அயனாம்சம்',
    noActiveReminders: 'செயலில் உள்ள நினைவூட்டல்கள் எதுவும் இல்லை',
    noActiveRemindersDesc: 'உங்கள் நிகழ்வுகளைச் சேர்க்கவும் அல்லது கீழே உள்ள திருவிழா பட்டியலிலிருந்து நினைவூட்டலைத் தேர்ந்தெடுக்கவும்.',
    elderModeActive: 'முதியோர் பயன்முறை செயலில் உள்ளது',
    enableElderMode: 'முதியோர் பயன்முறையை இயக்கு',
    devotee: 'பக்தர்',
    guestDevotee: 'விருந்தினர் பக்தர்',
    purnima: 'பௌர்ணமி (முழு நிலவு)',
    amavasya: 'அமாவாசை (புது நிலவு)',
    askTempleAdvisor: 'ஆலய ஜோதிட ஆலோசகரிடம் கேளுங்கள்',
    templeAdvisorSubtitle: 'வைதிக முகூர்த்தம் மற்றும் புரோகிதர் வழிகாட்டி',
    authenticTempleProtocol: 'நம்பகமான வைதிக விதி: நேரங்கள் லாகிரி அயனாம்சம் மற்றும் சூரியோதய திதி அடிப்படையில் கணக்கிடப்படுகின்றன. தீவிர தோஷங்களுக்கு புரோகிதரை அணுகவும்.',
    commonInquiries: 'பொதுவான கேள்விகள்:',
    orAskYourQuestion: 'அல்லது உங்கள் குறிப்பிட்ட கேள்வியைக் கேளுங்கள்:',
    consult: 'ஆலோசனை',
    verdict: 'தீர்ப்பு:',
    prescribedRitualGuidance: 'சாஸ்திர வழிபாட்டு முறை:',
    focusRecommendationFor: 'சிறப்பு ஆலோசனை:',
    priestRecommendation: 'புரோகிதர் பரிந்துரை:',
    gpsProximity: 'ஜிபிஎஸ் அருகாமை',
    relativeTo: 'இருப்பிடம் சார்ந்தது:',
    upcomingFestivals: 'வரவிருக்கும் திருவிழாக்கள்',
    allTemplesByDistance: 'தூரம் வாரியாக கோவில்கள்',
    radius: 'சுற்றளவு:',
    kmAway: 'கி.மீ தொலைவில்',
    noTemplesFound: 'தேர்ந்தெடுக்கப்பட்ட சுற்றளவில் கோவில் திருவிழாக்கள் இல்லை.',
    geodesicNotice: '* தூரம் ஜியோடெசிக் முறையில் கணக்கிடப்பட்டது',
    quick: 'விரைவு:',
    date: 'தேதி:',
    added: 'சேர்க்கப்பட்டது',
    setReminder: 'நினைவூட்டல் அமை',
    stop: 'நிறுத்து',
    trainColon: 'பயிற்சி:',
  },

  te: {
    appTitle: 'జ్యోతిర్వేద AI',
    appSubtitle: 'వైదిక సందర్భ-స్పృహ పంచాంగం & శుభ ముహూర్తం',
    calendarTab: 'పంచాంగ క్యాలెండర్',
    muhurtaTab: 'శుభ ముహూర్తములు',
    eventsTab: 'వ్రతాలు & రిమైండర్లు',
    journalTab: 'జ్యోతిష్య దినచర్య',
    todayPanchang: 'నేటి పంచాంగం',
    today: 'నేడు',
    previousMonth: 'గత నెల',
    nextMonth: 'వచ్చే నెల',
    sunrise: 'సూర్యోదయం',
    sunset: 'సూర్యాస్తమయం',
    moonrise: 'చంద్రోదయం',
    moonset: 'చంద్రాస్తమయం',
    tithi: 'తిథి',
    nakshatra: 'నక్షత్రం',
    yoga: 'యోగం',
    karana: 'కరణం',
    vara: 'వారం (రోజు)',
    paksha: 'పక్షం',
    shukla: 'శుక్ల పక్షం',
    krishna: 'కృష్ణ పక్షం',
    rashi: 'రాశి',
    sunSign: 'సూర్య రాశి',
    moonSign: 'చంద్ర రాశి',
    samvat: 'సంవత్సరం',
    ayanam: 'అయనం',
    auspiciousTimings: 'శుభ సమయాలు & ముహూర్తం',
    inauspiciousTimings: 'అశుభ సమయాలు (వర్జ్యం)',
    brahmaMuhurta: 'బ్రహ్మ ముహూర్తం',
    abhijitMuhurta: 'అభిజిత్ ముహూర్తం',
    vijayaMuhurta: 'విజయ ముహూర్తం',
    amritKaal: 'అమృత కాలం',
    rahuKalam: 'రాహు కాలం',
    yamaganda: 'యమగండం',
    gulikaKalam: 'గుళిక కాలం',
    durMuhurta: 'దుర్ముహూర్తం',
    varjyam: 'వర్జ్యం',
    elderMode: 'పెద్దల మోడ్',
    standardMode: 'సాధారణ మోడ్',
    exportPdf: 'PDF డౌన్‌లోడ్',
    filterByRole: 'వృత్తి/పాత్ర ప్రకారం ఫిల్టర్ చేయండి',
    listenAudio: 'వాయిస్ పఠనం వినండి',
    stopAudio: 'ఆడియో ఆపు',
    audio: 'వినండి',
    location: 'ప్రాంతం',
    profileBtn: 'ప్రొఫైల్ & సాంప్రదాయం',
    profile: 'ప్రొఫైల్',
    viewDetails: 'వివరాలు చూడండి',
    close: 'మూసివేయి',
    cancel: 'రద్దు చేయి',
    save: 'భద్రపరచు',
    delete: 'తొలగించు',
    temples: 'దేవాలయాలు',
    templesTab: 'సమీప దేవాలయాలు & ఉత్సవాలు',
    aiGuru: 'AI గురువు',
    askAiGuru: 'AI గురువును అడగండి',
    notifications: 'నోటిఫికేషన్లు',
    enableNotifications: 'యాప్ మూసివేసినా పాప్-అప్ నోటిఫికేషన్లు పొందండి',
    notificationsActive: 'నోటిఫికేషన్లు యాక్టివ్‌గా ఉన్నాయి',
    autoGps: 'జిపిఎస్ ఆటో-లొకేషన్',
    detectingGps: 'జిపిఎస్ గుర్తిస్తోంది...',
    changeLocation: 'ప్రాంతం మార్చండి',
    marriage: 'వివాహ ముహూర్తం',
    marriageSub: 'వివాహం/గృహప్రవేశం/వాహనం',
    houseWarming: 'గృహ ప్రవేశం',
    vehicle: 'వాహన కొనుగోలు',
    vehiclePurchase: 'వాహన కొనుగోలు',
    namingCeremony: 'నామకరణ మహోత్సవం',
    property: 'భూమి పూజ / ఆస్తి',
    propertyPurchase: 'ఆస్తి కొనుగోలు & భూమి పూజ',
    business: 'వ్యాపార ప్రారంభం',
    businessStart: 'దుకాణం & వ్యాపార ప్రారంభం',
    goldPurchase: 'బంగారం & ఆభరణాల కొనుగోలు',
    upanayana: 'ఉపనయనం (వడుగు)',
    borewell: 'బోర్‌వెల్ & బావి తవ్వకం',
    annaprashana: 'అన్నప్రాశన',
    personalizedForYou: 'మీ కోసం వ్యక్తిగతీకరించిన సూచనలు',
    personalizedSubtitle: 'మీ జన్మ నక్షత్ర తారాబలం మరియు చంద్రబలానికి అనుగుణంగా',
    threeDayNotice: '3 రోజుల ముందస్తు నోటీసు',
    oneDayAlert: 'రేపటి ముఖ్యమైన వ్రత హెచ్చరిక',
    acknowledge: 'గుర్తించాను',
    trainAi: 'AI శిక్షణ',
    searchLocation: 'రాష్ట్రం, జిల్లా లేదా నగరం శోధించండి',
    search: 'శోధించండి',
    filter: 'ఫిల్టర్',
    all: 'అన్నీ',
    overview: 'పంచాంగ అంగాలు & ముహూర్తం',
    choghadiya: 'చోఘడియా సమయాలు',
    rituals: 'పూజా విధి & నియమాలు',
    panchangaLimbs: 'పంచ అంగాలు',
    fiveLimbsTitle: 'పంచ అంగాలు (తిథి, వారం, నక్షత్రం, యోగం, కరణం)',
    endsAt: 'ముగింపు సమయం:',
    deity: 'దేవత:',
    ruling: 'అధిపతి:',
    rulingPlanet: 'గ్రహం:',
    nature: 'స్వభావం:',
    suitability: 'అనుకూలత:',
    notes: 'గమనికలు & పూజా సామాగ్రి:',
    advanceNotice: 'ముందస్తు సమాచారం:',
    markCompleted: 'పూర్తయినట్లు గుర్తించండి',
    noReminders: 'రాబోయే రిమైండర్‌లు ఏవీ లేవు.',
    calendarHelpText: 'రోజువారీ పంచాంగం, శుభ సమయాలు మరియు ఆడియో పఠనం కోసం ఏదైనా తేదీపై క్లిక్ చేయండి.',
    muhurtaBannerPrompt: 'వివాహం, గృహప్రవేశం, వాహన కొనుగోలు కోసం శుభ సమయం కావాలా?',
    checkEventMuhurtas: 'కార్యక్రమ ముహూర్తాలు',
    dayChoghadiya: 'పగటి చోఘడియా',
    pujaVidhi: 'పూజా విధానం & మార్గదర్శకత్వం',
    bestTime: 'అత్యుత్తమ శుభ సమయం:',
    avoidTime: 'వర్జించవలసిన సమయం (రాహు/యమగండం):',
    favorableLagnas: 'శుభ లగ్నాలు:',
    addReminder: 'రిమైండర్ జోడించండి',
    reminderAdded: 'రిమైండర్ జోడించబడింది',
    upcomingDates: 'రాబోయే శుభ తేదీలు',
    taraBala: 'తారాబలం',
    chandraBala: 'చంద్రబలం',
    good: 'ఉత్తమం (శుభం)',
    caution: 'హెచ్చరిక (వర్జ్యం)',
    neutral: 'సాధారణం',
    newEntry: 'కొత్త నమోదు',
    spiritualState: 'ఆధ్యాత్మిక స్థితి (సత్త్వం)',
    reflectionPrompt: 'వైదిక జ్ఞానం & ఆలోచన',
    saveReflection: 'భద్రపరచు',
    pastReflections: 'గత దినచర్య పేజీలు',
    darshanTiming: 'దర్శన సమయం:',
    distanceKm: 'దూరం:',
    keyFestivals: 'ముఖ్యమైన ఉత్సవాలు:',
    selectCeremony: 'కార్యక్రమాన్ని ఎంచుకోండి',
    filteredFor: 'ఎంచుకున్న పాత్ర:',
    preferredLanguage: 'ప్రాధాన్యత భాష (పూర్తి పాఠ్యం & ఆడియో)',
    selectLanguageTitle: 'భాషను ఎంచుకోండి',
    footerText: 'వైదిక సాంప్రదాయ ఖచ్చితమైన గణిత ఆధారిత పంచాంగం',
    muhurtaFinderTitle: 'శుభ ముహూర్తములు & శుభ తిథుల శోధన',
    muhurtaFinderSubtitle: 'వివాహం, గృహప్రవేశం, వాహన కొనుగోలు మొదలైన శుభ కార్యాలకు ఖచ్చితమైన శుభ ముహూర్తములు',
    ceremoniesSupported: '10 వైదిక శుభ కార్యములు',
    secondaryWindow: 'ద్వితీయ ముహూర్త సమయం:',
    vedicGuidance: 'వైదిక మార్గదర్శకత్వం:',
    noImmediateMuhurta: 'ఈ సమయంలో అనుకూలమైన ముహూర్తం లభించలేదు',
    noMuhurtaDesc: 'ఈ కాలంలో రాహు/విష్టి దోషాలు ఉన్నందున తరువాతి నెల ముహూర్తాలను చూడండి లేదా అర్చకులను సంప్రదించండి.',
    selectLocationTitle: 'ప్రాంతం & జిల్లాను ఎంచుకోండి',
    selectLocationSubtitle: 'ఖచ్చితమైన సూర్యోదయం, సూర్యాస్తమయం మరియు పంచాంగ ముహూర్త గణన కొరకు',
    autoGpsTitle: 'ఆటోమేటిక్ జిపిఎస్ ప్రాంతం',
    detectGpsBtn: 'నా జిపిఎస్ లొకేషన్‌ను గుర్తించండి',
    locatingGps: 'జిపిఎస్ వెతుకుతోంది...',
    current: 'ప్రస్తుత:',
    editProfileTitle: 'ప్రొఫైల్ మరియు ప్రాధాన్యతలను సవరించండి',
    createAccountTitle: 'జ్యోతిర్వేద ఖాతా సృష్టి & వ్యక్తిగతీకరణ',
    googleAccount: 'గూగుల్ / జిమెయిల్ ఖాతా',
    notConnected: 'ఇంకా అనుసంధానించబడలేదు',
    connectedWithGmail: 'జిమెయిల్‌తో అనుసంధానించబడింది',
    connectWithGmail: 'Gmail తో అనుసంధానించండి',
    signInWithGmail: 'Gmail తో సైన్ ఇన్ చేయండి',
    fullName: 'మీ పూర్తి పేరు',
    devoteeName: 'భక్తుని పేరు',
    devoteeNamePlaceholder: 'ఉదా: సోనికా ఆచార్య',
    occupationTitle: 'మీ వృత్తి / ప్రాధాన్యత',
    occupationSubtitle: 'మీ వృత్తికి అనుగుణంగా రోజువారీ శుభ సమయాలను ముందుగా చూపిస్తుంది',
    heritageTitle: 'వైదిక వారసత్వ వివరాలు (సంకల్పం కొరకు)',
    heritageSubtitle: 'గోత్రం, సాంప్రదాయం మరియు కులదైవం',
    askAiAssistant: 'AI అసిస్టెంట్‌ని అడగండి',
    gotra: 'గోత్రం',
    sampradaya: 'సాంప్రదాయం',
    familyDeity: 'కులదైవం',
    elderModeDesc: 'పెద్ద అక్షరాలు, సులభ పఠనం మరియు వాయిస్ వివరణ',
    saveChanges: 'మార్పులను భద్రపరచండి',
    completeSetup: 'సెటప్ పూర్తి చేసి పంచాంగానికి వెళ్ళండి',
    dailyDevotion: 'రోజువారీ భక్తి & సంకల్పం',
    mantra: 'మంత్రం',
    recommendedCharity: 'సిఫార్సు చేయబడిన దానం',
    fastingRules: 'ఉపవాస & పారణ నియమాలు:',
    nityaPanchanga: 'నిత్య పంచాంగ దినం',
    noMajorVrata: 'ఈ రోజున ఎటువంటి ముఖ్యమైన వ్రతం లేదా పండుగ లేదు.',
    actionPoints: 'ఆచరణీయ అంశాలు:',
    ragCitations: 'శాస్త్ర ప్రమాణాలు:',
    aiFeedbackLearned: 'మీ అభిప్రాయం ఆధారంగా AI నేర్చుకుంది!',
    trainAiOpinion: 'మీ అభిప్రాయంతో AI కి శిక్షణ ఇవ్వండి:',
    consultingShastras: 'వైదిక శాస్త్రాలు మరియు పంచాంగ ముహూర్తాలను పరిశీలిస్తున్నారు...',
    addCustomReminder: 'కొత్త రిమైండర్‌ను జోడించండి',
    exportEventsPdf: 'ఈవెంట్‌లను డౌన్‌లోడ్ చేయండి (PDF)',
    remindersBannerTitle: 'పంచాంగ రిమైండర్‌లు & పండుగ హెచ్చరికలు',
    remindersBannerDesc: 'ఉపవాస సన్నాహాలు, పూజా సామాగ్రి మరియు వ్యాపారాల కోసం ముందస్తు హెచ్చరికలను సెట్ చేయండి.',
    journalBannerTitle: 'ఆధ్యాత్మిక మనస్థితి & గ్రహ ఆలోచన',
    journalBannerDesc: 'నేటి నక్షత్రం మరియు మీ మనస్థితితో ఆత్మపరిశీలన చేసుకోండి.',
    currentMoodTitle: '1. ఈ రోజు మీ భావోద్వేగ స్థితి లేదా శక్తి ఏమిటి?',
    journalEntryTitle: 'మీ ఆలోచనాత్మక దినచర్య నమోదు',
    journalPlaceholder: 'ఇక్కడ స్వేచ్ఛగా వ్రాయండి. ఈ రోజు మీరు ఎదుర్కొన్న అనుభూతులు లేదా నిర్ణయాలు ఏమిటి?',
    commitmentTitle: 'ఈ రోజు సంకల్పం లేదా చేసిన కార్యం',
    pastReflectionsTitle: 'గత జ్యోతిష్య ఆలోచనలు',
    noPastReflections: 'ఇంకా ఎటువంటి రికార్డులు లేవు. మీ ఆధ్యాత్మిక ప్రయాణాన్ని ప్రారంభించడానికి పైన మొదటి నమోదును వ్రాయండి!',
    regeneratePrompt: 'మరలా ప్రశ్నను సృష్టించండి',
    templeFestivals: 'సమీప దేవాలయాలు & పవిత్ర ఉత్సవాలు',
    templeFestivalsDesc: 'సమీప పుణ్యక్షేత్రాలు, దర్శన సమయాలు మరియు ఉత్సవాలను తెలుసుకోండి',
    allTemples: 'అన్ని దేవాలయాలు',
    signIn: 'సైన్ ఇన్',
    signOut: 'సైన్ అవుట్',
    login: 'లాగిన్',
    logout: 'లాగ్ అవుట్',
    addAccount: 'ఖాతాను జోడించు',
    switchAccount: 'ఖాతాను మార్చు',
    manageAccounts: 'ఖాతాల నిర్వహణ',
    signedInAs: 'లాగిన్ అయిన భక్తుడు',
    guestMode: 'అతిథి మోడ్ (సైన్ అవుట్)',
    accountsOnDevice: 'ఈ పరికరంలోని భక్త ఖాతాలు',
    createAccount: 'కొత్త భక్త ఖాతాను సృష్టించండి',
    welcomeBack: 'తిరిగి స్వాగతం!',
    enterDevoteeDetails: 'భక్తుని వివరాలను నమోదు చేయండి',
    profileSettings: 'ప్రొఫైల్ సవరించండి',
    confirmSignOut: 'మీరు ఖచ్చితంగా సైన్ అవుట్ చేయాలనుకుంటున్నారా?',
    dateOfBirth: 'పుట్టిన తేదీ',
    timeOfBirth: 'పుట్టిన సమయం',
    placeOfBirth: 'పుట్టిన ప్రదేశం',
    selectOccupation: 'వృత్తిని ఎంచుకోండి',
    birthDetailsLoginNote: 'లాగిన్ లేదా రిజిస్టర్ చేయడానికి పుట్టిన తేదీ, సమయం, స్థలం మరియు వృత్తిని ఎంచుకోండి.',
    removeAccount: 'ఖాతాను తొలగించు',
    confirmRemoveAccount: 'ఈ పరికరం నుండి ఈ ఖాతాను ఖచ్చితంగా తొలగించాలనుకుంటున్నారా?',
    accountRemoved: 'ఖాతా విజయవంతంగా తొలగించబడింది',
    enterOtherGmail: 'Gmail చిరునామా నమోదు చేయండి',
    haveDifferentGmail: 'వేరే Gmail ఉందా?',
    fastSignIn: 'వేగవంతమైన సైన్ ఇన్',
    orSignInWithBirthDetails: 'లేదా పుట్టిన వివరాలతో సైన్ ఇన్ చేయండి',
    gmailConnectedToThisUserOnly: 'Gmail ఈ నిర్దిష్ట వినియోగదారు ఖాతాకు మాత్రమే అనుసంధానించబడుతుంది.',
    connectGmail: 'Gmail ని అనుసంధానించండి',
    disconnectGmail: 'Gmail ని తొలగించండి',
    active: 'సక్రియం',
    signedIn: 'సైన్ ఇన్',
    guest: 'అతిథి',
    vedic: 'వైదిక',
    universalMuhurtaTag: 'సార్వత్రిక శుభ ముహూర్త దర్శిని',
    lahiriAyanamsha: 'లాహిరి అయనాంశం',
    noActiveReminders: 'క్రియాశీల రిమైండర్‌లు ఏవీ కనుగొనబడలేదు',
    noActiveRemindersDesc: 'మీ వ్యక్తిగత కార్యక్రమాలను జోడించండి లేదా క్రింది ఉత్సవ జాబితా నుండి రిమైండర్ ఎంచుకోండి.',
    elderModeActive: 'పెద్దల మోడ్ సక్రియంగా ఉంది',
    enableElderMode: 'పెద్దల మోడ్‌ను ప్రారంభించండి',
    devotee: 'భక్తుడు',
    guestDevotee: 'అతిథి భక్తుడు',
    purnima: 'పౌర్ణమి (పూర్ణ చంద్రుడు)',
    amavasya: 'అమావాస్య (దర్శ)',
    askTempleAdvisor: 'ఆలయ జ్యోతిష్య సలహాదారుని అడగండి',
    templeAdvisorSubtitle: 'వైదిక ముహూర్తం మరియు పురోహిత సంప్రదింపుల మార్గదర్శి',
    authenticTempleProtocol: 'ప్రామాణిక వైదిక విధానం: సమయాలు లాహిరి అయనాంశ మరియు సూర్యోదయ తిథి ప్రకారం లెక్కించబడ్డాయి. తీవ్ర దోషాలకు పురోహితుని సంప్రదించండి.',
    commonInquiries: 'సాధారణ ప్రశ్నలు:',
    orAskYourQuestion: 'లేదా మీ నిర్దిష్ట ప్రశ్నను అడగండి:',
    consult: 'సంప్రదించండి',
    verdict: 'తీర్పు:',
    prescribedRitualGuidance: 'శాస్త్రోక్త పూజా మార్గదర్శకత్వం:',
    focusRecommendationFor: 'ప్రత్యేక సూచన:',
    priestRecommendation: 'పురోహితుని సూచన:',
    gpsProximity: 'జీపీఎస్ సామీప్యత',
    relativeTo: 'స్థానానికి సాపేక్షంగా:',
    upcomingFestivals: 'రాబోయే ఉత్సవాలు',
    allTemplesByDistance: 'దూరం ప్రకారం ఆలయాల జాబితా',
    radius: 'వ్యాసార్థం:',
    kmAway: 'కి.మీ దూరం',
    noTemplesFound: 'ఎంచుకున్న పరిధిలో ఆలయ ఉత్సవాలు కనుగొనబడలేదు.',
    geodesicNotice: '* దూరం జియోడెసిక్ సూత్రం ప్రకారం లెక్కించబడింది',
    quick: 'త్వరిత:',
    date: 'తేదీ:',
    added: 'జోడించబడింది',
    setReminder: 'రిమైండర్ సెట్ చేయండి',
    stop: 'ఆపు',
    trainColon: 'శిక్షణ:',
  },

  ml: {
    appTitle: 'ജ്യോതിർവേദ AI',
    appSubtitle: 'വേദ സന്ദർഭ-ബോധ്യ പഞ്ചാംഗവും ശുഭ മുഹൂർത്തവും',
    calendarTab: 'പഞ്ചാംഗ കലണ്ടർ',
    muhurtaTab: 'ശുഭ മുഹൂർത്തങ്ങൾ',
    eventsTab: 'വ്രതങ്ങളും ഓർമ്മപ്പെടുത്തലുകളും',
    journalTab: 'ജ്യോതിഷ ഡയറി',
    todayPanchang: 'ഇന്നത്തെ പഞ്ചാംഗം',
    today: 'ഇന്ന്',
    previousMonth: 'കഴിഞ്ഞ മാസം',
    nextMonth: 'അടുത്ത മാസം',
    sunrise: 'സൂര്യോദയം',
    sunset: 'സൂര്യാസ്തമയം',
    moonrise: 'ചന്ദ്രോദയം',
    moonset: 'ചന്ദ്രാസ്തമയം',
    tithi: 'തിഥി',
    nakshatra: 'നക്ഷത്രം',
    yoga: 'യോഗം',
    karana: 'കരണം',
    vara: 'വാരം (ദിവസം)',
    paksha: 'പക്ഷം',
    shukla: 'ശുക്ല പക്ഷം',
    krishna: 'കൃഷ്ണ പക്ഷം',
    rashi: 'രാശി',
    sunSign: 'സൂര്യ രാശി',
    moonSign: 'ചന്ദ്ര രാശി',
    samvat: 'സംവത്സരം',
    ayanam: 'അയനം',
    auspiciousTimings: 'ശുഭ സമയങ്ങളും മുഹൂർത്തവും',
    inauspiciousTimings: 'അശുഭ സമയങ്ങൾ (വർജ്യം)',
    brahmaMuhurta: 'ബ്രഹ്മ മുഹൂർത്തം',
    abhijitMuhurta: 'അഭിജിത്ത് മുഹൂർത്തം',
    vijayaMuhurta: 'വിജയ മുഹൂർത്തം',
    amritKaal: 'അമൃത കാലം',
    rahuKalam: 'രാഹു കാലം',
    yamaganda: 'യമകണ്ടകം',
    gulikaKalam: 'ഗുളിക കാലം',
    durMuhurta: 'ദുർമുഹൂർത്തം',
    varjyam: 'വർജ്യം',
    elderMode: 'മുതിർന്നവർക്കുള്ള മോഡ്',
    standardMode: 'സാധാരണ മോഡ്',
    exportPdf: 'PDF ഡൗൺലോഡ്',
    filterByRole: 'തൊഴിൽ അനുസരിച്ച് ഫിൽട്ടർ ചെയ്യുക',
    listenAudio: 'ശബ്ദ വിവരണം കേൾക്കുക',
    stopAudio: 'ഓഡിയോ നിർത്തുക',
    audio: 'കേൾക്കുക',
    location: 'സ്ഥലം',
    profileBtn: 'പ്രൊഫൈലും പാരമ്പര്യവും',
    profile: 'പ്രൊഫൈൽ',
    viewDetails: 'വിശദാംശങ്ങൾ കാണുക',
    close: 'അടയ്ക്കുക',
    cancel: 'റദ്ദാക്കുക',
    save: 'സൂക്ഷിക്കുക',
    delete: 'മായ്ക്കുക',
    temples: 'ക്ഷേത്രങ്ങൾ',
    templesTab: 'സമീപത്തുള്ള ക്ഷേത്രങ്ങളും ഉത്സവങ്ങളും',
    aiGuru: 'AI ഗുരു',
    askAiGuru: 'AI ഗുരുവിനോട് ചോദിക്കുക',
    notifications: 'അറിയിപ്പുകൾ',
    enableNotifications: 'ആപ്പ് അടച്ചിരിക്കുമ്പോഴും പോപ്പ്-അപ്പ് അറിയിപ്പുകൾ സ്വീകരിക്കുക',
    notificationsActive: 'അറിയിപ്പുകൾ സജീവമാണ്',
    autoGps: 'ജിപിഎസ് ഓട്ടോ-ലൊക്കേഷൻ',
    detectingGps: 'ജിപിഎസ് കണ്ടെത്തുന്നു...',
    changeLocation: 'സ്ഥലം മാറ്റുക',
    marriage: 'വിവാഹ മുഹൂർത്തം',
    marriageSub: 'വിവാഹം/ഗൃഹപ്രവേശം/വാഹനം',
    houseWarming: 'ഗൃഹപ്രവേശം',
    vehicle: 'വാഹനം വാങ്ങൽ',
    vehiclePurchase: 'വാഹനം വാങ്ങൽ',
    namingCeremony: 'നാമകരണ ചടങ്ങ്',
    property: 'ഭൂമി പൂജ / വസ്തു',
    propertyPurchase: 'വസ്തു വാങ്ങലും ഭൂമി പൂജയും',
    business: 'വ്യാപാര ആരംഭം',
    businessStart: 'വ്യാപാരവും കടയും ആരംഭിക്കൽ',
    goldPurchase: 'സ്വർണ്ണവും ആഭരണങ്ങളും വാങ്ങൽ',
    upanayana: 'ഉപനയനം (പൂണൂൽ ധാരണം)',
    borewell: 'കുഴൽക്കിണറും കിണറും കുഴിക്കൽ',
    annaprashana: 'അന്നപ്രാശം (ആദ്യ ഭക്ഷണം)',
    personalizedForYou: 'നിങ്ങൾക്കായുള്ള വ്യക്തിഗത നിർദ്ദേശങ്ങൾ',
    personalizedSubtitle: 'നിങ്ങളുടെ ജന്മ നക്ഷത്രം, താരാബലം, ചന്ദ്രബലം എന്നിവയ്ക്ക് അനുസൃതമായി',
    threeDayNotice: '3 ദിവസത്തെ മുൻകൂർ അറിയിപ്പ്',
    oneDayAlert: 'നാളത്തെ പ്രധാന വ്രത അറിയിപ്പ്',
    acknowledge: 'ശ്രദ്ധിച്ചു',
    trainAi: 'AI പരിശീലനം',
    searchLocation: 'സംസ്ഥാനം, ജില്ല അല്ലെങ്കിൽ നഗരം തിരയുക',
    search: 'തിരയുക',
    filter: 'ഫിൽട്ടർ',
    all: 'എല്ലാം',
    overview: 'പഞ്ചാംഗ അംഗങ്ങളും മുഹൂർത്തവും',
    choghadiya: 'ചോഘടിയ സമയങ്ങൾ',
    rituals: 'പൂജാ വിധികളും നിയമങ്ങളും',
    panchangaLimbs: 'പഞ്ച അംഗങ്ങൾ',
    fiveLimbsTitle: 'അഞ്ച് അംഗങ്ങൾ (തിഥി, വാരം, നക്ഷത്രം, യോഗം, കരണം)',
    endsAt: 'അവസാനിക്കുന്നത്:',
    deity: 'ദേവത:',
    ruling: 'അധിപതി:',
    rulingPlanet: 'ഗ്രഹം:',
    nature: 'സ്വഭാവം:',
    suitability: 'അനുയോജ്യത:',
    notes: 'കുറിപ്പുകളും പൂജാ സാമഗ്രികളും:',
    advanceNotice: 'മുൻകൂർ അറിയിപ്പ്:',
    markCompleted: 'പൂർത്തിയായതായി അടയാളപ്പെടുത്തുക',
    noReminders: 'വരാനിരിക്കുന്ന ഓർമ്മപ്പെടുത്തലുകൾ ഇല്ല.',
    calendarHelpText: 'ദൈനംദിന പഞ്ചാംഗം, ശുഭ സമയങ്ങൾ, ഓഡിയോ പാരായണം എന്നിവയ്ക്കായി ഏതെങ്കിലും തീയതിയിൽ ക്ലിക്ക് ചെയ്യുക.',
    muhurtaBannerPrompt: 'വിവാഹം, ഗൃഹപ്രവേശം, വാഹനം വാങ്ങൽ എന്നിവയ്ക്ക് ശുഭ സമയം വേണമോ?',
    checkEventMuhurtas: 'ചടങ്ങ് മുഹൂർത്തങ്ങൾ',
    dayChoghadiya: 'പകൽ ചോഘടിയ',
    pujaVidhi: 'പൂജാ വിധിയും മാർഗ്ഗനിർദ്ദേശവും',
    bestTime: 'ഏറ്റവും മികച്ച ശുഭ സമയം:',
    avoidTime: 'വർജിക്കേണ്ട സമയം (രാഹു/യമകണ്ടകം):',
    favorableLagnas: 'ശുഭ ലഗ്നങ്ങൾ:',
    addReminder: 'ഓർമ്മപ്പെടുത്തൽ ചേർക്കുക',
    reminderAdded: 'ഓർമ്മപ്പെടുത്തൽ ചേർത്തു',
    upcomingDates: 'വരാനിരിക്കുന്ന ശുഭ തീയതികൾ',
    taraBala: 'താരാബലം',
    chandraBala: 'ചന്ദ്രബലം',
    good: 'ഉത്തമം (ശുഭം)',
    caution: 'ജാഗ്രത (വർജ്യം)',
    neutral: 'സാധാരണം',
    newEntry: 'പുതിയ കുറിപ്പ്',
    spiritualState: 'ആത്മീയ അവസ്ഥ (സത്ത്വം)',
    reflectionPrompt: 'വേദ ചിന്ത',
    saveReflection: 'സൂക്ഷിക്കുക',
    pastReflections: 'കഴിഞ്ഞ ഡയറി താളുകൾ',
    darshanTiming: 'ദർശന സമയം:',
    distanceKm: 'ദൂരം:',
    keyFestivals: 'പ്രധാന ഉത്സവങ്ങൾ:',
    selectCeremony: 'ചടങ്ങ് തിരഞ്ഞെടുക്കുക',
    filteredFor: 'തിരഞ്ഞെടുത്ത പങ്ക്:',
    preferredLanguage: 'മുൻഗണനാ ഭാഷ (മുഴുവൻ വാചകവും ഓഡിയോയും)',
    selectLanguageTitle: 'ഭാഷ തിരഞ്ഞെടുക്കുക',
    footerText: 'ആധികാരിക വേദ ജ്യോതിശാസ്ത്ര ഗണിതാധിഷ്ഠിത പഞ്ചാംഗം',
    muhurtaFinderTitle: 'ശുഭ മുഹൂർത്തവും പുണ്യ ദിനങ്ങളും',
    muhurtaFinderSubtitle: 'വിവാഹം, ഗൃഹപ്രവേശം, വാഹനം വാങ്ങൽ എന്നിവയ്ക്കുള്ള കൃത്യമായ ശുഭ മുഹൂർത്തങ്ങൾ',
    ceremoniesSupported: '10 വൈദിക ശുഭ ചടങ്ങുകൾ',
    secondaryWindow: 'ദ്വിതീയ മുഹൂർത്ത സമയം:',
    vedicGuidance: 'വൈദിക മാർഗ്ഗനിർദ്ദേശം:',
    noImmediateMuhurta: 'ഈ കാലയളവിൽ ശുഭ മുഹൂർത്തങ്ങൾ ലഭ്യമല്ല',
    noMuhurtaDesc: 'ഈ കാലയളവിൽ രാഹു/വിഷ്ടി ദോഷമുള്ളതിനാൽ അടുത്ത മാസത്തെ മുഹൂർത്തങ്ങൾ നോക്കുകയോ പൂജാരിയോട് ചോദിക്കുകയോ ചെയ്യുക.',
    selectLocationTitle: 'സ്ഥലവും ജില്ലയും തിരഞ്ഞെടുക്കുക',
    selectLocationSubtitle: 'കൃത്യമായ സൂര്യോദയം, സൂര്യാസ്തമയം, പഞ്ചാംഗ മുഹൂർത്ത കണക്കുകൂട്ടലുകൾക്കായി',
    autoGpsTitle: 'ഓട്ടോമാറ്റിക് ജിപിഎസ് ലൊക്കേഷൻ',
    detectGpsBtn: 'എന്റെ ജിപിഎസ് സ്ഥാനം കണ്ടെത്തുക',
    locatingGps: 'ജിപിഎസ് കണ്ടെത്തുന്നു...',
    current: 'നിലവിലുള്ളത്:',
    editProfileTitle: 'പ്രൊഫൈലും മുൻഗണനകളും എഡിറ്റ് ചെയ്യുക',
    createAccountTitle: 'ജ്യോതിർവേദ അക്കൗണ്ട് നിർമ്മാണവും വ്യക്തിഗതമാക്കലും',
    googleAccount: 'ഗൂഗിൾ / ജിമെയിൽ അക്കൗണ്ട്',
    notConnected: 'ഇതുവരെ ബന്ധിപ്പിച്ചിട്ടില്ല',
    connectedWithGmail: 'ജിമെയിലുമായി ബന്ധിപ്പിച്ചു',
    connectWithGmail: 'Gmail ഉപയോഗിച്ച് ബന്ധിപ്പിക്കുക',
    signInWithGmail: 'Gmail വഴി സൈൻ ഇൻ ചെയ്യുക',
    fullName: 'നിങ്ങളുടെ പൂർണ്ണമായ പേര്',
    devoteeName: 'ഭക്തന്റെ പേര്',
    devoteeNamePlaceholder: 'ഉദാ: സോണിക ആചാര്യ',
    occupationTitle: 'നിങ്ങളുടെ തൊഴിൽ / മുൻഗണന',
    occupationSubtitle: 'നിങ്ങളുടെ തൊഴിലിന് അനുസരിച്ച് ദൈനംദിന ശുഭ സമയങ്ങൾ ആദ്യം കാണിക്കുന്നു',
    heritageTitle: 'വൈദിക പാരമ്പര്യ വിവരങ്ങൾ (സങ്കല്പത്തിനായി)',
    heritageSubtitle: 'ഗോത്രം, സമ്പ്രദായം, കുടുംബ പരദേവത',
    askAiAssistant: 'AI അസിസ്റ്റന്റിനോട് ചോദിക്കുക',
    gotra: 'ഗോത്രം',
    sampradaya: 'സമ്പ്രദായം',
    familyDeity: 'കുലദൈവം / കുടുംബ പരദേവത',
    elderModeDesc: 'വലിയ അക്ഷരങ്ങൾ, ഉയർന്ന കോൺട്രാസ്റ്റ്, ഒറ്റ ക്ലിക്കിൽ വോയ്സ് വായന',
    saveChanges: 'മാറ്റങ്ങൾ സൂക്ഷിക്കുക',
    completeSetup: 'സജ്ജീകരണം പൂർത്തിയാക്കി പഞ്ചാംഗത്തിലേക്ക് കടക്കുക',
    dailyDevotion: 'ദിനചര്യ ഭക്തിയും സങ്കല്പവും',
    mantra: 'മന്ത്രം',
    recommendedCharity: 'നിർദ്ദേശിച്ച ദാനം',
    fastingRules: 'വ്രതവും വ്രതസമാപന നിയമങ്ങളും:',
    nityaPanchanga: 'നിത്യ പഞ്ചാംഗ ദിനം',
    noMajorVrata: 'ഈ തീയതിയിൽ പ്രധാന വ്രതങ്ങളോ ഉത്സവങ്ങളോ ഇല്ല.',
    actionPoints: 'പ്രവർത്തന നിർദ്ദേശങ്ങൾ:',
    ragCitations: 'ശാസ്ത്ര തെളിവുകൾ:',
    aiFeedbackLearned: 'നിങ്ങളുടെ അഭിപ്രായത്തിൽ നിന്ന് AI പഠിച്ചു!',
    trainAiOpinion: 'AI-യെ പരിശീലിപ്പിക്കാൻ അഭിപ്രായം നൽകുക:',
    consultingShastras: 'വൈദിക ശാസ്ത്രങ്ങളും പഞ്ചാംഗ മുഹൂർത്തങ്ങളും പരിശോധിക്കുന്നു...',
    addCustomReminder: 'പുതിയ ഓർമ്മപ്പെടുത്തൽ ചേർക്കുക',
    exportEventsPdf: 'ഇവന്റുകൾ ഡൗൺലോഡ് ചെയ്യുക (PDF)',
    remindersBannerTitle: 'പഞ്ചാംഗ ഓർമ്മപ്പെടുത്തലുകളും ഉത്സവ അറിയിപ്പുകളും',
    remindersBannerDesc: 'വ്രത ഒരുക്കങ്ങൾ, പൂജാ സാമഗ്രികൾ, വ്യാപാരം എന്നിവയ്ക്കായി മുൻകൂർ അറിയിപ്പുകൾ ക്രമീകരിക്കുക.',
    journalBannerTitle: 'ആത്മീയ മനസ്ഥിതിയും ഗ്രഹ ചിന്തയും',
    journalBannerDesc: 'ഇന്നത്തെ നക്ഷത്രവും നിങ്ങളുടെ മനസ്ഥിതിയും അനുസരിച്ച് ആത്മചിന്ത നടത്തുക.',
    currentMoodTitle: '1. ഇന്ന് നിങ്ങളുടെ മാനസികാവസ്ഥ അല്ലെങ്കിൽ ഊർജ്ജം എന്താണ്?',
    journalEntryTitle: 'നിങ്ങളുടെ ചിന്താ ഡയറി കുറിപ്പ്',
    journalPlaceholder: 'ഇവിടെ സ്വതന്ത്രമായി എഴുതുക. ഇന്ന് നിങ്ങൾ അനുഭവിച്ച വികാരങ്ങളും തീരുമാനങ്ങളും എന്തൊക്കെയാണ്?',
    commitmentTitle: 'ഇന്നത്തെ സങ്കല്പം അല്ലെങ്കിൽ ചെയ്ത പ്രവർത്തനം',
    pastReflectionsTitle: 'കഴിഞ്ഞ ജ്യോതിഷ ചിന്തകൾ',
    noPastReflections: 'ഇതുവരെ കുറിപ്പുകൾ ഇല്ല. നിങ്ങളുടെ ആത്മീയ യാത്ര രേഖപ്പെടുത്താൻ മുകളിൽ ആദ്യ കുറിപ്പ് എഴുതുക!',
    regeneratePrompt: 'വീണ്ടും സൃഷ്ടിക്കുക',
    templeFestivals: 'സമീപത്തുള്ള ക്ഷേത്രങ്ങളും ഉത്സവങ്ങളും',
    templeFestivalsDesc: 'സമീപത്തുള്ള പുണ്യക്ഷേത്രങ്ങൾ, ദർശന സമയം, ഉത്സവങ്ങൾ എന്നിവ അറിയുക',
    allTemples: 'എല്ലാ ക്ഷേത്രങ്ങളും',
    signIn: 'സൈൻ ഇൻ',
    signOut: 'സൈൻ ഔട്ട്',
    login: 'ലോഗിൻ',
    logout: 'ലോഗ് ഔട്ട്',
    addAccount: 'അക്കൗണ്ട് ചേർക്കുക',
    switchAccount: 'അക്കൗണ്ട് മാറ്റുക',
    manageAccounts: 'അക്കൗണ്ടുകൾ ക്രമീകരിക്കുക',
    signedInAs: 'ലോഗിൻ ചെയ്ത ഭക്തൻ',
    guestMode: 'അതിഥി മോഡ് (സൈൻ ഔട്ട്)',
    accountsOnDevice: 'ഈ ഉപകരണത്തിലെ അക്കൗണ്ടുകൾ',
    createAccount: 'പുതിയ ഭക്ത അക്കൗണ്ട് ഉണ്ടാക്കുക',
    welcomeBack: 'വീണ്ടും സ്വാഗതം!',
    enterDevoteeDetails: 'ഭക്തന്റെ വിവരങ്ങൾ നൽകുക',
    profileSettings: 'പ്രൊഫൈൽ എഡിറ്റ് ചെയ്യുക',
    confirmSignOut: 'തീർച്ചയായും സൈൻ ഔട്ട് ചെയ്യണമെന്നുണ്ടോ?',
    dateOfBirth: 'ജനന തീയതി',
    timeOfBirth: 'ജനന സമയം',
    placeOfBirth: 'ജനന സ്ഥലം',
    selectOccupation: 'തൊഴിൽ തിരഞ്ഞെടുക്കുക',
    birthDetailsLoginNote: 'ലോഗിൻ ചെയ്യാനോ രജിസ്റ്റർ ചെയ്യാനോ ജനന തീയതി, സമയം, സ്ഥലം നൽകി തൊഴിൽ തിരഞ്ഞെടുക്കുക.',
    removeAccount: 'അക്കൗണ്ട് നീക്കം ചെയ്യുക',
    confirmRemoveAccount: 'ഈ ഉപകരണത്തിൽ നിന്ന് ഈ അക്കൗണ്ട് നീക്കം ചെയ്യണമെന്ന് ഉറപ്പാണോ?',
    accountRemoved: 'അക്കൗണ്ട് വിജയകരമായി നീക്കം ചെയ്തു',
    enterOtherGmail: 'Gmail വിലാസം നൽകുക',
    haveDifferentGmail: 'മറ്റൊരു Gmail ഉണ്ടോ?',
    fastSignIn: 'വേഗത്തിലുള്ള ലോഗിൻ',
    orSignInWithBirthDetails: 'അല്ലെങ്കിൽ ജനന വിവരങ്ങൾ നൽകി ലോഗിൻ ചെയ്യുക',
    gmailConnectedToThisUserOnly: 'Gmail ഈ പ്രത്യേക ഉപയോക്തൃ അക്കൗണ്ടുമായി മാത്രമേ ബന്ധിപ്പിക്കൂ.',
    connectGmail: 'Gmail ബന്ധിപ്പിക്കുക',
    disconnectGmail: 'Gmail വിച്ഛേദിക്കുക',
    active: 'സജീവം',
    signedIn: 'പ്രവേശിച്ചു',
    guest: 'അതിഥി',
    vedic: 'വൈദിക',
    universalMuhurtaTag: 'ശുഭ മുഹൂർത്ത ദർശിനി',
    lahiriAyanamsha: 'ലാഹിരി അയനാംശം',
    noActiveReminders: 'സജീവമായ ഓർമ്മപ്പെടുത്തലുകളൊന്നും കണ്ടെത്തിയില്ല',
    noActiveRemindersDesc: 'നിങ്ങളുടെ പരിപാടികൾ ചേർക്കുക അല്ലെങ്കിൽ താഴെയുള്ള ഉത്സവ പട്ടികയിൽ നിന്ന് ഓർമ്മപ്പെടുത്തൽ സജീവമാക്കുക.',
    elderModeActive: 'മുതിർന്നവർക്കുള്ള മോഡ് സജീവമാണ്',
    enableElderMode: 'മുതിർന്നവർക്കുള്ള മോഡ് ഓണാക്കുക',
    devotee: 'ഭക്തൻ',
    guestDevotee: 'അതിഥി ഭക്തൻ',
    purnima: 'പൗർണ്ണമി (വെളുത്തവാവ്)',
    amavasya: 'അമാവാസി (കറുത്തവാവ്)',
    askTempleAdvisor: 'ക്ഷേത്ര ജ്യോതിഷ ഉപദേശകനോട് ചോദിക്കുക',
    templeAdvisorSubtitle: 'വൈദിക മുഹൂർത്തവും പൂജാരി ഉപദേശവും',
    authenticTempleProtocol: 'വിശ്വസനീയമായ വൈദിക രീതി: ലാഹിരി അയനാംശവും സൂര്യോദയ തിഥിയും അടിസ്ഥാനമാക്കി സമയം കണക്കാക്കുന്നു. ഗുരുതര ദോഷങ്ങൾക്ക് പൂജാരിയെ സമീപിക്കുക.',
    commonInquiries: 'സാധാരണ ചോദ്യങ്ങൾ:',
    orAskYourQuestion: 'അല്ലെങ്കിൽ നിങ്ങളുടെ പ്രത്യേക ചോദ്യം ചോദിക്കുക:',
    consult: 'ഉപദേശം തേടുക',
    verdict: 'തീരുമാനം:',
    prescribedRitualGuidance: 'ശാസ്‌ത്രീയ പൂജാ മാർഗ്ഗനിർദ്ദേശം:',
    focusRecommendationFor: 'പ്രത്യേക നിർദ്ദേശം:',
    priestRecommendation: 'പൂജാരിയുടെ നിർദ്ദേശം:',
    gpsProximity: 'ജിപിഎസ് സാമീപ്യം',
    relativeTo: 'സ്ഥാനത്തിന് അനുസൃതമായി:',
    upcomingFestivals: 'വരാനിരിക്കുന്ന ഉത്സവങ്ങൾ',
    allTemplesByDistance: 'ദൂരത്തിനനുസരിച്ച് എല്ലാ ക്ഷേത്രങ്ങളും',
    radius: 'പരിധി:',
    kmAway: 'കി.മീ അകലെ',
    noTemplesFound: 'തിരഞ്ഞെടുത്ത ദൂരപരിധിയിൽ ക്ഷേത്രോത്സവങ്ങൾ കണ്ടെത്തിയില്ല.',
    geodesicNotice: '* ദൂരം ജിയോഡെസിക് രീതിയിൽ കണക്കാക്കുന്നു',
    quick: 'വേഗത്തിൽ:',
    date: 'തീയതി:',
    added: 'ചേർത്തു',
    setReminder: 'ഓർമ്മപ്പെടുത്തൽ സജ്ജീകരിക്കുക',
    stop: 'നിർത്തുക',
    trainColon: 'പരിശീലനം:',
  },

  sa: {
    appTitle: 'ज्योतिर्वेद AI',
    appSubtitle: 'वैदिक-सन्दर्भ-संवेदी पञ्चाङ्गं शुभमुहूर्तश्च',
    calendarTab: 'पञ्चाङ्ग-दिनदर्शिका',
    muhurtaTab: 'शुभमुहूर्ताः',
    eventsTab: 'व्रतानि स्मारकाणि च',
    journalTab: 'ज्योतिष-दैनन्दिनी',
    todayPanchang: 'अद्यतन-पञ्चाङ्गम्',
    today: 'अद्य',
    previousMonth: 'पूर्वमासः',
    nextMonth: 'अग्रिममासः',
    sunrise: 'सूर्योदयः',
    sunset: 'सूर्यास्तः',
    moonrise: 'चन्द्रोदयः',
    moonset: 'चन्द्रास्तः',
    tithi: 'तिथिः',
    nakshatra: 'नक्षत्रम्',
    yoga: 'योगः',
    karana: 'करणम्',
    vara: 'वारः (वासरः)',
    paksha: 'पक्षः',
    shukla: 'शुक्लपक्षः',
    krishna: 'कृष्णपक्षः',
    rashi: 'राशिः',
    sunSign: 'सूर्यराशिः',
    moonSign: 'चन्द्रराशिः',
    samvat: 'संवत्सरः',
    ayanam: 'अयनम्',
    auspiciousTimings: 'शुभकालाः मुहूर्ताश्च',
    inauspiciousTimings: 'अशुभकालाः (वर्ज्यम्)',
    brahmaMuhurta: 'ब्राह्ममुहूर्तः',
    abhijitMuhurta: 'अभिजित्-मुहूर्तः',
    vijayaMuhurta: 'विजयमुहूर्तः',
    amritKaal: 'अमृतकालः',
    rahuKalam: 'राहुकालः',
    yamaganda: 'यमगण्डः',
    gulikaKalam: 'गुलिककालः',
    durMuhurta: 'दुर्मुहूर्तः',
    varjyam: 'वर्ज्यम्',
    elderMode: 'ज्येष्ठमोड्',
    standardMode: 'सामान्यमोड्',
    exportPdf: 'PDF डाउनलोड्',
    filterByRole: 'कर्मानुसारं शोधनम्',
    listenAudio: 'ध्वनिवाचनं शृणोतु',
    stopAudio: 'ध्वनिं स्थगयतु',
    audio: 'श्रवणम्',
    location: 'स्थानम्',
    profileBtn: 'विवरणं सम्प्रदायश्च',
    profile: 'विवरणम्',
    viewDetails: 'विवरणं पश्यतु',
    close: 'पिदधातु',
    cancel: 'निरस्यतु',
    save: 'रक्षतु',
    delete: 'अपाकरोतु',
    temples: 'मन्दिराणि',
    templesTab: 'समीपस्थमन्दिराणि महोत्सवाश्च',
    aiGuru: 'AI गुरुः',
    askAiGuru: 'AI गुरुं पृच्छतु',
    notifications: 'सूचनाः',
    enableNotifications: 'पिहितेऽपि ऐपमध्ये सूचनां प्राप्नोतु',
    notificationsActive: 'सूचनाः सक्रियाः सन्ति',
    autoGps: 'GPS स्वचालितस्थानम्',
    detectingGps: 'स्थानं अन्विष्यते...',
    changeLocation: 'स्थानं परिवर्तयतु',
    marriage: 'विवाहमुहूर्तः',
    marriageSub: 'विवाहः/गृहप्रवेशः/वाहनम्',
    houseWarming: 'गृहप्रवेशः',
    vehicle: 'वाहनक्रयणम्',
    vehiclePurchase: 'वाहनक्रयणम्',
    namingCeremony: 'नामकरणसंस्कारः',
    property: 'भूमिपूजनम् / सम्पत्तिः',
    propertyPurchase: 'सम्पत्तिक्रयणं भूमिपूजनं च',
    business: 'वाणिज्यप्रारम्भः',
    businessStart: 'विपणि-वाणिज्य-प्रारम्भः',
    goldPurchase: 'स्वर्णाभूषणक्रयणम्',
    upanayana: 'उपनयनसंस्कारः',
    borewell: 'कूप-नलकूप-खननम्',
    annaprashana: 'अन्नप्राशनसंस्कारः',
    personalizedForYou: 'भवदर्थं वैयक्तिकमार्गाः',
    personalizedSubtitle: 'जन्मनक्षत्र-ताराबल-चन्द्रबलानुसारम्',
    threeDayNotice: '३ दिनपूर्वं सूचना',
    oneDayAlert: 'श्वस्तनमुख्यव्रतसूचना',
    acknowledge: 'अवगतम्',
    trainAi: 'AI प्रशिक्षणम्',
    searchLocation: 'राज्यं जनपदं वा अन्विषतु',
    search: 'अन्विषतु',
    filter: 'शोधकम्',
    all: 'सर्वम्',
    overview: 'पञ्चाङ्गाङ्गानि मुहूर्ताश्च',
    choghadiya: 'चौघडियाकालाः',
    rituals: 'पूजाविधिः नियमाश्च',
    panchangaLimbs: 'पञ्च अङ्गानि',
    fiveLimbsTitle: 'पञ्चाङ्गानि (तिथिः, वारः, नक्षत्रम्, योगः, करणम्)',
    endsAt: 'समाप्तिः:',
    deity: 'देवता:',
    ruling: 'अधिपतिः:',
    rulingPlanet: 'ग्रहः:',
    nature: 'स्वभावः:',
    suitability: 'उपयुक्तता:',
    notes: 'टिप्पण्यः पूजासामग्र्यश्च:',
    advanceNotice: 'पूर्वसूचना:',
    markCompleted: 'पूर्णमिति अङ्कयतु',
    noReminders: 'न काश्चित् आगामिन्यः सूचनाः सन्ति।',
    calendarHelpText: 'दैनिकपञ्चाङ्ग-शुभसमय-ध्वनिपाठानां कृते कस्मिंश्चिदपि दिनाङ्के क्लिक् कुर्वन्तु।',
    muhurtaBannerPrompt: 'विवाह-गृहप्रवेश-वाहनक्रयाणां कृते शुभसमयः आवश्यकः किम्?',
    checkEventMuhurtas: 'संस्कारमुहूर्ताः',
    dayChoghadiya: 'दिवसचौघडिया',
    pujaVidhi: 'पूजाविधिः मार्गदर्शनं च',
    bestTime: 'सर्वोत्तमः शुभसमयः:',
    avoidTime: 'वर्ज्यकालः (राहु/यमगण्डः):',
    favorableLagnas: 'शुभलग्नानि:',
    addReminder: 'स्मारकं योजयतु',
    reminderAdded: 'स्मारकं योजितम्',
    upcomingDates: 'आगामिन्यः शुभ तिथयः',
    taraBala: 'ताराबलम्',
    chandraBala: 'चन्द्रबलम्',
    good: 'शुभम् (उत्तमम्)',
    caution: 'सावधानता (वर्ज्यम्)',
    neutral: 'सामान्यम्',
    newEntry: 'नूतन प्रविष्टिः',
    spiritualState: 'सात्त्विक भावः',
    reflectionPrompt: 'वैदिक चिन्तनम्',
    saveReflection: 'संरक्षतु',
    pastReflections: 'पूर्वाः दैनन्दिनी प्रविष्टयः',
    darshanTiming: 'दर्शन समयः:',
    distanceKm: 'दूरी:',
    keyFestivals: 'मुख्याः उत्सवाः:',
    selectCeremony: 'संस्कारं चिनोतु',
    filteredFor: 'कर्मानुसारम्:',
    preferredLanguage: 'अभीष्टा भाषा (सम्पूर्ण पाठः ध्वनिः च)',
    selectLanguageTitle: 'भाषां चिनोतु',
    footerText: 'प्रामाणिक वैदिक सिद्धान्त पञ्चाङ्गम्',
    muhurtaFinderTitle: 'शुभमुहूर्त-पुण्यतिथि-शोधकः',
    muhurtaFinderSubtitle: 'विवाह-गृहप्रवेश-वाहनादिशुभकार्याणां कृते शास्त्रीयशुभमुहूर्ताः',
    ceremoniesSupported: '१० शास्त्रीयसंस्काराः',
    secondaryWindow: 'द्वितीयमुहूर्तकालः:',
    vedicGuidance: 'वैदिकमार्गदर्शनम्:',
    noImmediateMuhurta: 'अस्मिन् काले शुभमुहूर्तो न लब्धः',
    noMuhurtaDesc: 'अस्मिन् काले राहु-विष्टि-दोषाणां कारणात् आगामिमासे मुहूर्तं पश्यन्तु।',
    selectLocationTitle: 'स्थानं जनपदं च चिनोतु',
    selectLocationSubtitle: 'सटीकसूर्योदय-सूर्यास्त-पञ्चाङ्गमुहूर्तानां कृते',
    autoGpsTitle: 'स्वचालित-GPS-स्थानम्',
    detectGpsBtn: 'मम स्थानं निर्धारयतु',
    locatingGps: 'स्थानं अन्विष्यते...',
    current: 'वर्तमानम्:',
    editProfileTitle: 'विवरणं संपादयतु',
    createAccountTitle: 'ज्योतिर्वेद-खाता-रचना',
    googleAccount: 'गूगल / जीमेल खाता',
    notConnected: 'न सम्बद्धम्',
    connectedWithGmail: 'जीमेलेन सम्बद्धम्',
    connectWithGmail: 'जीमेलेन सह सम्बध्नातु',
    signInWithGmail: 'जीमेलेन सह प्रवेशं करोतु',
    fullName: 'भवतः पूर्णनाम',
    devoteeName: 'भक्तस्य नाम',
    devoteeNamePlaceholder: 'उदा: सोनिका आचार्य',
    occupationTitle: 'भवतः वृत्तिः / मुख्यभूमिका',
    occupationSubtitle: 'भवद्वृत्त्यनुसारं दैनिकशुभसमयाः प्रदर्श्यन्ते',
    heritageTitle: 'वैदिकपारम्परिकविवरणम्',
    heritageSubtitle: 'गोत्र-सम्प्रदाय-कुलदेवता',
    askAiAssistant: 'AI सहाय्यं पृच्छतु',
    gotra: 'गोत्रम्',
    sampradaya: 'सम्प्रदायः',
    familyDeity: 'कुलदेवता',
    elderModeDesc: 'दीर्घाक्षराणि सरलवाचनं च',
    saveChanges: 'परिवर्तनानि रक्षतु',
    completeSetup: 'प्रविशतु पञ्चाङ्गम्',
    dailyDevotion: 'दैनिकभक्तिः सङ्कल्पश्च',
    mantra: 'मन्त्रः',
    recommendedCharity: 'प्रशस्तदानम्',
    fastingRules: 'व्रत-पारण-नियमाः:',
    nityaPanchanga: 'नित्यपञ्चाङ्गदिनम्',
    noMajorVrata: 'अस्मिन् दिने कोऽपि मुख्यव्रतो नास्ति।',
    actionPoints: 'अनुष्ठेयाः अंशाः:',
    ragCitations: 'शास्त्रप्रमाणम्:',
    aiFeedbackLearned: 'भवतः प्रतिसादेन AI शिक्षितम्!',
    trainAiOpinion: 'AI-शिक्षार्थं स्वमतं ददातु:',
    consultingShastras: 'वैदिकशास्त्राणां पञ्चाङ्गमुहूर्तानां च विमर्शः क्रियते...',
    addCustomReminder: 'नूतनस्मारकं योजयतु',
    exportEventsPdf: 'कार्यक्रमाणां PDF डाउनलोड्',
    remindersBannerTitle: 'पञ्चाङ्गस्मारकाणि पर्वसूचनाश्च',
    remindersBannerDesc: 'व्रत-पूजा-वाणिज्यादीनां कृते पूर्वसूचनां स्थापयतु।',
    journalBannerTitle: 'आत्मिकमनोदशा ग्रहचिन्तनं च',
    journalBannerDesc: 'अद्यतननक्षत्रानुसारं स्वचिन्तनं कुर्वन्तु।',
    currentMoodTitle: '१. अद्य भवतः भावनात्मकस्थितिः कीदृशी?',
    journalEntryTitle: 'भवतः दैनिकचिन्तनलेखः',
    journalPlaceholder: 'अत्र मुक्ततया लिखन्तु...',
    commitmentTitle: 'अद्यतनसङ्कल्पः कृतं कर्म वा',
    pastReflectionsTitle: 'भूतपूर्वज्योतिषचिन्तनानि',
    noPastReflections: 'न कोऽपि लेखः। स्वप्रयाणं प्रारब्धुं लिखन्तु।',
    regeneratePrompt: 'पुनः जनयतु',
    templeFestivals: 'समीपस्थमन्दिराणि महोत्सवाश्च',
    templeFestivalsDesc: 'समीपस्थतीर्थक्षेत्राणि दर्शनसमयाः महोत्सवाश्च',
    allTemples: 'सर्वाणि मन्दिराणि',
    signIn: 'प्रवेशः (Sign In)',
    signOut: 'निर्गमः (Sign Out)',
    login: 'प्रवेशः',
    logout: 'निर्गमः',
    addAccount: 'खातं योजयतु',
    switchAccount: 'खातं परिवर्तयतु',
    manageAccounts: 'खातानां प्रबन्धनम्',
    signedInAs: 'प्रविष्टभक्तः',
    guestMode: 'अतिथिमोड् (निर्गतः)',
    accountsOnDevice: 'अस्मिन् यन्त्रे विद्यमानानि खातनि',
    createAccount: 'नवीनभक्तखातं रचयतु',
    welcomeBack: 'पुनः स्वागतम्!',
    enterDevoteeDetails: 'भक्तविवरणं प्रविशतु',
    profileSettings: 'प्रोफ़ाइल सम्पादनम्',
    confirmSignOut: 'किं भवान् निश्चयेन निर्गन्तुम् इच्छति?',
    dateOfBirth: 'जन्मदिनांकः',
    timeOfBirth: 'जन्मसमयः',
    placeOfBirth: 'जन्मस्थानम्',
    selectOccupation: 'व्यवसायं चिनोतु',
    birthDetailsLoginNote: 'प्रवेशाय वा पञ्जीकरणाय जन्मदिनांकं, जन्मसमयं, जन्मस्थानं व्यवसायं च चिनोतु।',
    removeAccount: 'खाता निष्कासयतु',
    confirmRemoveAccount: 'किं भवान् अस्मात् उपकरणात् इमं खातां निष्कासयितुम् इच्छति?',
    accountRemoved: 'खाता निष्कासितः अभवत्',
    enterOtherGmail: 'Gmail सङ्केतं प्रविशतु',
    haveDifferentGmail: 'अन्यः Gmail अस्ति वा?',
    fastSignIn: 'शीघ्रप्रवेशः',
    orSignInWithBirthDetails: 'अथवा जन्मविवरणेन प्रविशतु',
    gmailConnectedToThisUserOnly: 'Gmail केवलम् अस्यैव विशिष्टोपयोक्तुः खातेन सह सम्बद्धं भविष्यति।',
    connectGmail: 'Gmail सम्बध्नातु',
    disconnectGmail: 'Gmail विच्छेदयतु',
    active: 'सक्रियः',
    signedIn: 'प्रविष्टः',
    guest: 'अतिथिः',
    vedic: 'वैदिकम्',
    universalMuhurtaTag: 'सार्वत्रिकशुभमुहूर्तदर्शनम्',
    lahiriAyanamsha: 'लाहिरी अयनांशः',
    noActiveReminders: 'सक्रियाणि स्मरणानि न प्राप्तानि',
    noActiveRemindersDesc: 'स्वकार्यक्रमाणि योजयन्तु अधस्तनोत्सवावल्याः वा १-स्पर्शेन स्मरणं सक्रियं कुर्वन्तु।',
    elderModeActive: 'ज्येष्ठमोड सक्रियः (बृहदक्षराणि)',
    enableElderMode: 'ज्येष्ठमोड प्रवर्तयतु (बृहदक्षराणि)',
    devotee: 'भक्तः',
    guestDevotee: 'अतिथिभक्तः',
    purnima: 'पूर्णिमा',
    amavasya: 'अमावास्या',
    askTempleAdvisor: 'मन्दिरज्योतिषोपदेष्टारं पृच्छतु',
    templeAdvisorSubtitle: 'वैदिकमुहूर्त-पुरोहितपरामर्शमार्गदर्शिका',
    authenticTempleProtocol: 'प्रामाणिकवैदिकविधिः: वेला लाहिर्ययनांशेन सूर्योदयतिथ्या च साधिता। गम्भीरदोषेषु प्रत्यक्षं पुरोहितं सम्पृच्छन्तु।',
    commonInquiries: 'सामान्यप्रश्नाः:',
    orAskYourQuestion: 'अथवा स्वस्य विशिष्टं प्रश्नं पृच्छतु:',
    consult: 'परामर्शः',
    verdict: 'निर्णयः:',
    prescribedRitualGuidance: 'शास्त्रोक्तविधिमार्गदर्शनम्:',
    focusRecommendationFor: 'विशेषादेशः:',
    priestRecommendation: 'पुरोहितपरामर्शः:',
    gpsProximity: 'जीपीएस-सान्निध्यम्',
    relativeTo: 'स्थानानुरूपम्:',
    upcomingFestivals: 'आगामिन उत्सवाः',
    allTemplesByDistance: 'दूरत्वानुसारेण मन्दिराणि',
    radius: 'परिधिः:',
    kmAway: 'कि.मी. दूरे',
    noTemplesFound: 'चयनितपरिधौ मन्दिरोत्सवाः न प्राप्ताः।',
    geodesicNotice: '* हैवर्सिन-सूत्रेण दूरत्वगणना कृता',
    quick: 'झटिति:',
    date: 'दिनांकः:',
    added: 'संयोजितम्',
    setReminder: 'स्मरणं स्थापयतु',
    stop: 'विरामः',
    trainColon: 'प्रशिक्षणम्:',
  },
};

// System actions that must ALWAYS return their clear English strings for quick recognition across all languages
const SYSTEM_ACTIONS: Record<string, string> = {
  signin: 'Sign In',
  login: 'Log In',
  signout: 'Sign Out',
  logout: 'Log Out',
  exportpdf: 'Export PDF',
  download: 'Download',
  downloadpdf: 'Download PDF',
  exporteventspdf: 'Export Events (PDF)',
};

export function getTranslation(lang: SupportedLanguage = 'en', key: string, fallback?: string): string {
  // Force keys corresponding to system actions—specifically signIn, login, signOut, exportPDF, and download—to always return English
  const lowerKey = key.toLowerCase();
  if (lowerKey in SYSTEM_ACTIONS) {
    return SYSTEM_ACTIONS[lowerKey];
  }

  const langDict = TRANSLATIONS[lang] || TRANSLATIONS['en'];
  if (langDict && langDict[key]) {
    return langDict[key];
  }
  const enDict = TRANSLATIONS['en'];
  if (enDict && enDict[key]) {
    return enDict[key];
  }
  return fallback || key;
}

// Month names in each language
export const MONTH_NAMES: Record<SupportedLanguage, string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  kn: ['ಜನವರಿ', 'ಫೆಬ್ರವರಿ', 'ಮಾರ್ಚ್', 'ಏಪ್ರಿಲ್', 'ಮೇ', 'ಜೂನ್', 'ಜುಲೈ', 'ಆಗಸ್ಟ್', 'ಸೆಪ್ಟೆಂಬರ್', 'ಅಕ್ಟೋಬರ್', 'ನವೆಂಬರ್', 'ಡಿಸೆಂಬರ್'],
  hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
  ta: ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'],
  te: ['జనవరి', 'ఫిబ్రవరి', 'మార్చి', 'ఏప్రిల్', 'మే', 'జూన్', 'జూలై', 'ఆగస్టు', 'సెప్టెంబర్', 'అక్టోబర్', 'నవంబర్', 'డిసెంబర్'],
  ml: ['ജനുവരി', 'ഫെബ്രുവരി', 'മാർച്ച്', 'ഏപ്രിൽ', 'മെയ്', 'ജൂൺ', 'ജൂലൈ', 'ആഗസ്റ്റ്', 'സെപ്റ്റംബർ', 'ഒക്ടോബർ', 'നവംബർ', 'ഡിസംബർ'],
  sa: ['जनवरी', 'फेब्रुवरी', 'मार्च', 'एप्रिल', 'मे', 'जून', 'जुलै', 'अगस्त', 'सेप्टेम्बर', 'अक्टोबर', 'नवेम्बर', 'डिसेम्बर'],
};

export function getMonthName(monthIndex: number, lang: SupportedLanguage = 'en'): string {
  const list = MONTH_NAMES[lang] || MONTH_NAMES['en'];
  return list[monthIndex] || MONTH_NAMES['en'][monthIndex] || '';
}

// Weekday names in each language
export const WEEKDAY_NAMES: Record<SupportedLanguage, string[]> = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  kn: ['ಭಾನು', 'ಸೋಮ', 'ಮಂಗಳ', 'ಬುಧ', 'ಗುರು', 'ಶುಕ್ರ', 'ಶನಿ'],
  hi: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
  ta: ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'],
  te: ['ఆది', 'సోమ', 'మంగళ', 'బుధ', 'గురు', 'శుక్ర', 'శని'],
  ml: ['ഞായർ', 'തിങ്കൾ', 'ചൊവ്വ', 'ബുധൻ', 'വ്യാഴം', 'വെള്ളി', 'ശനി'],
  sa: ['रवि', 'सोम', 'मङ्गल', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
};

export function getWeekdayNames(lang: SupportedLanguage = 'en'): string[] {
  return WEEKDAY_NAMES[lang] || WEEKDAY_NAMES['en'];
}

// Localized Tithi names mapping
export const TITHI_MAP: Record<string, Record<SupportedLanguage, string>> = {
  Pratipada: { en: 'Pratipada', kn: 'ಪಾಡ್ಯ (ಪ್ರಥಮಾ)', hi: 'प्रतिपदा (पड़वा)', ta: 'பிரதமை', te: 'పాడ్యమి', ml: 'പ്രഥമ', sa: 'प्रतिपदा' },
  Dvitiya: { en: 'Dvitiya', kn: 'ಬಿದಿಗೆ (ದ್ವಿತೀಯಾ)', hi: 'द्वितीया (दूज)', ta: 'துவிதியை', te: 'విదియ', ml: 'ദ്വിതീയ', sa: 'द्वितीया' },
  Tritiya: { en: 'Tritiya', kn: 'ತದಿಗೆ (ತೃತೀಯಾ)', hi: 'तृतीया (तीज)', ta: 'திருதியை', te: 'తదియ', ml: 'തൃതീയ', sa: 'तृतीया' },
  Chaturthi: { en: 'Chaturthi', kn: 'ಚೌತಿ (ಚತುರ್ಥಿ)', hi: 'चतुर्थी (चौथ)', ta: 'சதுர்த்தி', te: 'చవితి', ml: 'ചതുർത്ഥി', sa: 'चतुर्थी' },
  Panchami: { en: 'Panchami', kn: 'ಪಂಚಮೀ', hi: 'पंचमी', ta: 'பஞ்சமி', te: 'పంచమి', ml: 'പഞ്ചമി', sa: 'पञ्चमी' },
  Shashthi: { en: 'Shashthi', kn: 'ಷಷ್ಠಿ', hi: 'षष्ठी (छठ)', ta: 'சஷ்டி', te: 'షష్ఠి', ml: 'ഷഷ്ഠി', sa: 'षष्ठी' },
  Saptami: { en: 'Saptami', kn: 'ಸಪ್ತಮೀ', hi: 'सप्तमी', ta: 'சப்தமி', te: 'సప్తమి', ml: 'സപ്തമി', sa: 'सप्तमी' },
  Ashtami: { en: 'Ashtami', kn: 'ಅಷ್ಟಮೀ', hi: 'अष्टमी', ta: 'அஷ்டமி', te: 'అష్టమి', ml: 'അഷ്ടമി', sa: 'अष्टमी' },
  Navami: { en: 'Navami', kn: 'ನವಮೀ', hi: 'नवमी', ta: 'நவமி', te: 'నవమి', ml: 'നവമി', sa: 'नवमी' },
  Dashami: { en: 'Dashami', kn: 'ದಶಮೀ', hi: 'दशमी', ta: 'தசமி', te: 'దశమి', ml: 'ദശമി', sa: 'दशमी' },
  Ekadashi: { en: 'Ekadashi', kn: 'ಏಕಾದಶೀ (ವ್ರತ)', hi: 'एकादशी (व्रत)', ta: 'ஏகாதசி (விரதம்)', te: 'ఏకాదశి (వ్రతం)', ml: 'ഏകാദശി (വ്രതം)', sa: 'एकादशी' },
  Dvadashi: { en: 'Dvadashi', kn: 'ದ್ವಾದಶೀ', hi: 'द्वादशी', ta: 'துவாதசி', te: 'ద్వాదశి', ml: 'ദ്വാദശി', sa: 'द्वादशी' },
  Trayodashi: { en: 'Trayodashi', kn: 'ತ್ರಯೋದಶೀ (ಪ್ರದೋಷ)', hi: 'त्रयोदशी (प्रदोष)', ta: 'திரயோதசி (பிரதோஷம்)', te: 'త్రయోదశి (ప్రదోషం)', ml: 'ത്രയോദശി (പ്രദോഷം)', sa: 'त्रयोदशी' },
  Chaturdashi: { en: 'Chaturdashi', kn: 'ಚತುರ್ದಶೀ', hi: 'चतुर्दशी', ta: 'சதுர்த்தசி', te: 'చతుర్దశి', ml: 'ചതുർദ്ദശി', sa: 'चतुर्दशी' },
  Purnima: { en: 'Purnima (Full Moon)', kn: 'ಹುಣ್ಣಿಮೆ (ಪೂರ್ಣಿಮಾ)', hi: 'पूर्णिमा (पूर्ण चंद्र)', ta: 'பௌர்ணமி (முழு நிலவு)', te: 'పౌర్ణమి (పూర్ణ చంద్రుడు)', ml: 'പൗർണ്ണമി (വെളുത്തവാവ്)', sa: 'पूर्णिमा' },
  Amavasya: { en: 'Amavasya (New Moon)', kn: 'ಅಮಾವಾಸ್ಯೆ (ದರ್ಶ)', hi: 'अमावस्या (दर्श)', ta: 'அமாவாசை (புது நிலவு)', te: 'అమావాస్య (దర్శ)', ml: 'അമാവാസി (കറുത്തവാവ്)', sa: 'अमावास्या' },
};

export function getLocalizedTithiName(tithiName: string, lang: SupportedLanguage = 'en'): string {
  if (!tithiName) return '';
  for (const [key, map] of Object.entries(TITHI_MAP)) {
    if (tithiName.toLowerCase().includes(key.toLowerCase())) {
      return map[lang] || map['en'] || tithiName;
    }
  }
  return tithiName;
}

// Localized Nakshatra names mapping
export const NAKSHATRA_MAP: Record<string, Record<SupportedLanguage, string>> = {
  Ashwini: { en: 'Ashwini', kn: 'ಅಶ್ವಿನಿ', hi: 'अश्विनी', ta: 'அஸ்வினி', te: 'అశ్విని', ml: 'അശ്വതി', sa: 'अश्विनी' },
  Bharani: { en: 'Bharani', kn: 'ಭರಣಿ', hi: 'भरणी', ta: 'பரணி', te: 'భరణి', ml: 'ഭരണി', sa: 'भरणी' },
  Krittika: { en: 'Krittika', kn: 'ಕೃತಿಕಾ', hi: 'कृत्तिका', ta: 'கிருத்திகை', te: 'కృత్తిక', ml: 'കാർത്തിക', sa: 'कृत्तिका' },
  Rohini: { en: 'Rohini', kn: 'ರೋಹಿಣಿ', hi: 'रोहिणी', ta: 'ரோகிணி', te: 'రోహిణి', ml: 'രോഹിണി', sa: 'रोहिणी' },
  Mrigashirsha: { en: 'Mrigashirsha', kn: 'ಮೃಗಶಿರ', hi: 'मृगशिरा', ta: 'மிருகசீரிடம்', te: 'మృగశిర', ml: 'മകയിരം', sa: 'मृगशीर्षम्' },
  Ardra: { en: 'Ardra', kn: 'ಆರ್ದ್ರಾ', hi: 'आर्द्रा', ta: 'திருவாதிரை', te: 'ఆర్ద్ర', ml: 'തിരുവാതിര', sa: 'आर्द्रा' },
  Punarvasu: { en: 'Punarvasu', kn: 'ಪುನರ್ವಸು', hi: 'पुनर्वसु', ta: 'புனர்பூசம்', te: 'పునర్వసు', ml: 'പുണർതം', sa: 'पुनर्वसुः' },
  Pushya: { en: 'Pushya', kn: 'ಪುಷ್ಯ', hi: 'पुष्य', ta: 'பூசம்', te: 'పుష్యమి', ml: 'പൂയം', sa: 'पुष्यः' },
  Ashlesha: { en: 'Ashlesha', kn: 'ಆಶ್ಲೇಷಾ', hi: 'आश्लेषा', ta: 'ஆயில்யம்', te: 'ఆశ్లేష', ml: 'ആയില്യം', sa: 'आश्लेषा' },
  Magha: { en: 'Magha', kn: 'ಮಘಾ', hi: 'मघा', ta: 'மகம்', te: 'మఖ', ml: 'മകം', sa: 'मघा' },
  'Purva Phalguni': { en: 'Purva Phalguni', kn: 'ಪುಬ್ಬ (ಪೂರ್ವ ಫಲ್ಗುಣಿ)', hi: 'पूर्वा फाल्गुनी', ta: 'பூரம்', te: 'పుబ్బ (పూర్వ ఫల్గుణి)', ml: 'പൂരം', sa: 'पूर्व फाल्गुनी' },
  'Uttara Phalguni': { en: 'Uttara Phalguni', kn: 'ಉತ್ತರ ಫಲ್ಗುಣಿ', hi: 'उत्तरा फाल्गुनी', ta: 'உத்திரம்', te: 'ఉత్తర ఫల్గుಣಿ', ml: 'ഉത്രം', sa: 'उत्तर फाल्गुनी' },
  Hasta: { en: 'Hasta', kn: 'ಹಸ್ತ', hi: 'हस्त', ta: 'ஹஸ்தம்', te: 'హస్త', ml: 'അത്തം', sa: 'हस्तः' },
  Chitra: { en: 'Chitra', kn: 'ಚಿತ್ತಾ', hi: 'चित्रा', ta: 'சித்திரை', te: 'చిత్త', ml: 'ചിത്തിര', sa: 'चित्रा' },
  Swati: { en: 'Swati', kn: 'ಸ್ವಾತಿ', hi: 'स्वाति', ta: 'சுவாதி', te: 'స్వాతి', ml: 'ചോതി', sa: 'स्वाति' },
  Vishakha: { en: 'Vishakha', kn: 'ವಿಶಾಖಾ', hi: 'विशाखा', ta: 'விசாகம்', te: 'విశాఖ', ml: 'വിശാഖം', sa: 'विशाखा' },
  Anuradha: { en: 'Anuradha', kn: 'ಅನುರಾಧಾ', hi: 'अनुराधा', ta: 'அனுஷம்', te: 'అనూరాధ', ml: 'അനിഴം', sa: 'अनुराधा' },
  Jyeshtha: { en: 'Jyeshtha', kn: 'ಜ್ಯೇಷ್ಠಾ', hi: 'ज्येष्ठा', ta: 'கேட்டை', te: 'జ్యేష్ఠ', ml: 'തൃക്കേട്ട', sa: 'ज्येष्ठा' },
  Mula: { en: 'Mula', kn: 'ಮೂಲಾ', hi: 'मूल', ta: 'மூலம்', te: 'మూల', ml: 'മൂലം', sa: 'मूलम्' },
  'Purva Ashadha': { en: 'Purva Ashadha', kn: 'ಪೂರ್ವಾಷಾಢ', hi: 'पूर्वाषाढ़ा', ta: 'பூராடம்', te: 'పూర్వాషాఢ', ml: 'പൂരാടം', sa: 'पूर्वाषाढा' },
  'Uttara Ashadha': { en: 'Uttara Ashadha', kn: 'ಉತ್ತರಾಷಾಢ', hi: 'उत्तराषाढ़ा', ta: 'உத்திராடம்', te: 'ఉత్తరాషాఢ', ml: 'ഉത്രാടം', sa: 'उत्तराषाढा' },
  Shravana: { en: 'Shravana', kn: 'ಶ್ರವಣ', hi: 'श्रवण', ta: 'திருவோணம்', te: 'శ్రవణం', ml: 'തിരുവോണം', sa: 'श्रवणम्' },
  Dhanishtha: { en: 'Dhanishtha', kn: 'ಧನಿಷ್ಠಾ', hi: 'धनिष्ठा', ta: 'அவிட்டம்', te: 'ధనిష్ఠ', ml: 'അവിട്ടം', sa: 'धनिष्ठा' },
  Shatabhisha: { en: 'Shatabhisha', kn: 'ಶತಭಿಷಾ', hi: 'शतभिषा', ta: 'சதயம்', te: 'శతభిషం', ml: 'ചതയം', sa: 'शतभिषा' },
  'Purva Bhadrapada': { en: 'Purva Bhadrapada', kn: 'ಪೂರ್ವಭಾದ್ರಪದ', hi: 'पूर्वभाद्रपद', ta: 'பூரட்டாதி', te: 'పూర్వాభాద్ర', ml: 'പൂരുരുട്ടാതി', sa: 'पूर्वभाद्रपदा' },
  'Uttara Bhadrapada': { en: 'Uttara Bhadrapada', kn: 'ಉತ್ತರಭಾದ್ರಪದ', hi: 'उत्तरभाद्रपद', ta: 'உத்திரட்டாதி', te: 'ఉత్తరాభాద్ర', ml: 'ഉത്രട്ടാതി', sa: 'उत्तरभाद्रपदा' },
  Revati: { en: 'Revati', kn: 'ರೇವತಿ', hi: 'रेवती', ta: 'ரேவதி', te: 'రేవతి', ml: 'രേവതി', sa: 'रेवती' },
};

export function getLocalizedNakshatraName(nakshatraName: string, lang: SupportedLanguage = 'en'): string {
  if (!nakshatraName) return '';
  for (const [key, map] of Object.entries(NAKSHATRA_MAP)) {
    if (nakshatraName.toLowerCase().includes(key.toLowerCase())) {
      return map[lang] || map['en'] || nakshatraName;
    }
  }
  return nakshatraName;
}

// Localized Vara (Day of week) names mapping
export const VARA_MAP: Record<string, Record<SupportedLanguage, string>> = {
  Sunday: { en: 'Sunday', kn: 'ಭಾನುವಾರ (ರವಿವಾರ)', hi: 'रविवार', ta: 'ஞாயிற்றுக்கிழமை', te: 'ఆదివారం', ml: 'ഞായറാഴ്ച', sa: 'रविवासरः' },
  Monday: { en: 'Monday', kn: 'ಸೋಮವಾರ', hi: 'सोमवार', ta: 'திங்கட்கிழமை', te: 'సోమవారం', ml: 'തിങ്കളാഴ്ച', sa: 'सोमवासरः' },
  Tuesday: { en: 'Tuesday', kn: 'ಮಂಗಳವಾರ', hi: 'मंगलवार', ta: 'செவ்வாய்க்கிழமை', te: 'మంగళవారం', ml: 'ചൊവ്വാഴ്ച', sa: 'मङ्गलवासरः' },
  Wednesday: { en: 'Wednesday', kn: 'ಬುಧವಾರ', hi: 'बुधवार', ta: 'புதன்கிழமை', te: 'బుధవారం', ml: 'ബുധനാഴ്ച', sa: 'बुधवासरः' },
  Thursday: { en: 'Thursday', kn: 'ಗುರುವಾರ (ಬೃಹಸ್ಪತಿ)', hi: 'गुरुवार (बृहस्पतिवार)', ta: 'வியாழக்கிழமை', te: 'గురువారం', ml: 'വ്യാഴാഴ്ച', sa: 'गुरुवासरः' },
  Friday: { en: 'Friday', kn: 'ಶುಕ್ರವಾರ', hi: 'शुक्रवार', ta: 'வெள்ளிக்கிழமை', te: 'శుక్రవారం', ml: 'വെള്ളിയാഴ്ച', sa: 'शुक्रवासरः' },
  Saturday: { en: 'Saturday', kn: 'ಶನಿವಾರ', hi: 'शनिवार', ta: 'சனிக்கிழமை', te: 'శనివారం', ml: 'ശനിയാഴ്ച', sa: 'शनिवासरः' },
};

export function getLocalizedVaraName(varaName: string, lang: SupportedLanguage = 'en'): string {
  if (!varaName) return '';
  for (const [key, map] of Object.entries(VARA_MAP)) {
    if (varaName.toLowerCase().includes(key.toLowerCase())) {
      return map[lang] || map['en'] || varaName;
    }
  }
  return varaName;
}

// Localized Paksha helper
export function getLocalizedPaksha(paksha: string, lang: SupportedLanguage = 'en'): string {
  if (paksha === 'Shukla') {
    return getTranslation(lang, 'shukla', 'Shukla Paksha');
  }
  return getTranslation(lang, 'krishna', 'Krishna Paksha');
}

// Localized Rashi names mapping
export const RASHI_MAP: Record<string, Record<SupportedLanguage, string>> = {
  Mesha: { en: 'Mesha (Aries)', kn: 'ಮೇಷ ರಾಶಿ', hi: 'मेष राशि', ta: 'மேஷ ராசி', te: 'మేష రాశి', ml: 'മേടം രാശി', sa: 'मेष राशिः' },
  Vrishabha: { en: 'Vrishabha (Taurus)', kn: 'ವೃಷಭ ರಾಶಿ', hi: 'वृषभ राशि', ta: 'ரிஷப ராசி', te: 'వృషభ రాశి', ml: 'ഇടവം രാശി', sa: 'वृषभ राशिः' },
  Mithuna: { en: 'Mithuna (Gemini)', kn: 'ಮಿಥುನ ರಾಶಿ', hi: 'मिथुन राशि', ta: 'மிதுன ராசி', te: 'మిథున రాశి', ml: 'മിഥുനം രാശി', sa: 'मिथुन राशिः' },
  Karka: { en: 'Karka (Cancer)', kn: 'ಕರ್ಕಾಟಕ ರಾಶಿ', hi: 'कर्क राशि', ta: 'கடக ராசி', te: 'కర్కాటక రాశి', ml: 'കർക്കടകം രാശി', sa: 'कर्क राशिः' },
  Simha: { en: 'Simha (Leo)', kn: 'ಸಿಂಹ ರಾಶಿ', hi: 'सिंह राशि', ta: 'சிம்ம ராசி', te: 'సింహ రాశి', ml: 'ചിങ്ങം രാശി', sa: 'सिंह राशिः' },
  Kanya: { en: 'Kanya (Virgo)', kn: 'ಕನ್ಯಾ ರಾಶಿ', hi: 'कन्या राशि', ta: 'கன்னி ராசி', te: 'కన్య రాశి', ml: 'കന്നി രാശി', sa: 'कन्या राशिः' },
  Tula: { en: 'Tula (Libra)', kn: 'ತುಲಾ ರಾಶಿ', hi: 'तुला राशि', ta: 'துலாம் ராசி', te: 'తులా రాశి', ml: 'തുലാം രാശി', sa: 'तुला राशिः' },
  Vrishchika: { en: 'Vrishchika (Scorpio)', kn: 'ವೃಶ್ಚಿಕ ರಾಶಿ', hi: 'वृश्चिक राशि', ta: 'விருச்சிக ராசி', te: 'వృశ్చిక రాశి', ml: 'വൃശ്ചികം രാശി', sa: 'वृश्चिक राशिः' },
  Dhanu: { en: 'Dhanu (Sagittarius)', kn: 'ಧನು ರಾಶಿ', hi: 'धनु राशि', ta: 'தனுசு ராசி', te: 'ధనుస్సు రాశి', ml: 'ധനു രാശി', sa: 'धनु राशिः' },
  Makara: { en: 'Makara (Capricorn)', kn: 'ಮಕರ ರಾಶಿ', hi: 'मकर राशि', ta: 'மகர ராசி', te: 'మకర రాశి', ml: 'മകരം രാശി', sa: 'मकर राशिः' },
  Kumbha: { en: 'Kumbha (Aquarius)', kn: 'ಕುಂಭ ರಾಶಿ', hi: 'कुम्भ राशि', ta: 'கும்ப ராசி', te: 'కుంభ రాశి', ml: 'കുംഭം രാശി', sa: 'कुम्भ राशिः' },
  Meena: { en: 'Meena (Pisces)', kn: 'ಮೀನ ರಾಶಿ', hi: 'मीन राशि', ta: 'மீன ராசி', te: 'మీన రాశి', ml: 'മീനം രാശി', sa: 'मीन राशिः' },
};

export function getLocalizedRashiName(rashiName: string, lang: SupportedLanguage = 'en'): string {
  if (!rashiName) return '';
  for (const [key, map] of Object.entries(RASHI_MAP)) {
    if (rashiName.toLowerCase().includes(key.toLowerCase())) {
      return map[lang] || map['en'] || rashiName;
    }
  }
  return rashiName;
}

// Localized Tithi Descriptions (Pancha Anga Limb 1)
export const TITHI_DESC_MAP: Record<string, Record<SupportedLanguage, string>> = {
  Pratipada: {
    en: 'Auspicious for ceremonies, building foundations, commencing education, and religious rites.',
    kn: 'ಶುಭ ಸಮಾರಂಭಗಳು, ಅಡಿಪಾಯ ಹಾಕುವುದು, ನವ ಆರಂಭ ಹಾಗೂ ಧಾರ್ಮಿಕ ವಿಧಿಗಳಿಗೆ ಪ್ರಶಸ್ತವಾದ ತಿಥಿ.',
    hi: 'धार्मिक कृत्यों, गृह नींव रखने, अध्ययन आरंभ तथा शुभ अनुष्ठानों के लिए अनुकूल।',
    ta: 'சுப காரியங்கள், கட்டட அடிக்கல் நடுதல், கல்வி தொடங்குதல் ஆகியவற்றிற்கு ஏற்றது.',
    te: 'శుభ కార్యాలు, శంకుస్థాపన, విద్యాభ్యాసం ప్రారంభం మరియు పూజలకు అనుకూలం.',
    ml: 'ശുഭ ചടങ്ങുകൾ, ശിലാസ്ഥാപനം, വിദ്യാഭ്യാസം എന്നിവയ്ക്ക് അനുയോജ്യമായ തിഥി.',
    sa: 'शुभसंस्काराणां गृहनिर्माणस्य विद्यारम्भस्य च कृते प्रशस्ता तिथिः।'
  },
  Dwitiya: {
    en: 'Favorable for laying foundations, marriage talks, entering new ventures, and inaugurations.',
    kn: 'ವಿವಾಹ ಮಾತುಕತೆ, ನೂತನ ಒಡಂಬಡಿಕೆ, ಗೃಹಾರಂಭ ಮತ್ತು ಮಂಗಳ ಕಾರ್ಯಗಳಿಗೆ ಶುಭಕರ.',
    hi: 'विवाह चर्चा, गृह नींव, नवीन व्यापार तथा मंगल कार्यों के लिए शुभ फलदायी।',
    ta: 'திருமண பேச்சுவார்த்தை, புதிய தொடக்கங்கள் மற்றும் மங்கல நிகழ்வுகளுக்கு உகந்தது.',
    te: 'వివాహ సంబంధాలు, నూతన వ్యాపారాలు మరియు మంగళ కార్యాలకు శుభప్రదం.',
    ml: 'വിവാഹ കാര്യങ്ങൾ, പുതിയ സംരംഭങ്ങൾ, സൽക്കർമ്മങ്ങൾ എന്നിവയ്ക്ക് ഉത്തമം.',
    sa: 'विवाहवार्तायाः नूतनोद्यमानां मङ्गलकार्याणां च कृते शुभफलदा तिथिः।'
  },
  Tritiya: {
    en: 'Beneficial for artistic work, trade negotiations, beauty rituals, and intellectual pursuits.',
    kn: 'ಲಲಿತ ಕಲೆಗಳು, ವ್ಯಾಪಾರ, ಜ್ಞಾನಾರ್ಜನೆ ಮತ್ತು ಸೌಂದರ್ಯವರ್ಧಕ ಮಂಗಳ ಕಾರ್ಯಗಳಿಗೆ ಉತ್ತಮ.',
    hi: 'ललित कला, व्यापारिक समझौते, ज्ञानार्जन एवं मांगलिक कार्यों के लिए उत्तम।',
    ta: 'கலைத் துறைகள், வர்த்தக உடன்பாடுகள் மற்றும் அறிவுசார் பணிகளுக்கு நன்று.',
    te: 'లలిత కళలు, వ్యాపార లావాదేవీలు మరియు మేధోపరమైన పనులకు శ్రేయస్కరం.',
    ml: 'കല, വാണിജ്യ ചർച്ചകൾ, പഠനം എന്നിവയ്ക്ക് വളരെ പ്രയോജനകരമായ തിഥി.',
    sa: 'ललितकलानां वाणिज्यव्यवहारस्य ज्ञानवर्धनस्य च कृते श्रेष्ठा तिथिः।'
  },
  Chaturthi: {
    en: 'Sankashti / Vinayaka Chaturthi. Overcomes hurdles; invoke Lord Ganesha to remove obstacles.',
    kn: 'ಸಂಕಷ್ಟಹರ ಗಣಪತಿ ಆರಾಧನೆ. ಸಕಲ ವಿಘ್ನ ನಿವಾರಣೆಗೆ ಹಾಗೂ ಕಾರ್ಯಸಿದ್ಧಿಗೆ ಗಣೇಶ ವ್ರತ ದಿನ.',
    hi: 'संकष्टी / विनायक चतुर्थी। विघ्नहर्ता श्री गणेश की उपासना से समस्त बाधाएं दूर होती हैं।',
    ta: 'சங்கடஹர விநாயகர் வழிபாடு. தடைகளை நீக்கி காரிய வெற்றி அருளும் சுப தினம்.',
    te: 'సంకష్టహర చతుర్థి. విఘ్నాలు తొలగిపోయి కార్యసిద్ధి కలగడానికి గణపతి పూజ శ్రేష్ఠం.',
    ml: 'സങ്കഷ്ടഹര ചതുർത്ഥി. തടസ്സങ്ങൾ നീക്കാൻ ഗണപതി ഭഗവാനെ ഉപാസിക്കുക.',
    sa: 'सङ्कष्टविनायकचतुर्थी। सर्वविघ्नविनाशनाय श्रीगणेशोपासना प्रशस्ता।'
  },
  Panchami: {
    en: 'Highly auspicious for medicine, health rituals, learning, and business expansion.',
    kn: 'ಆರೋಗ್ಯ, ಔಷಧ ಸೇವನೆ, ವಿದ್ಯಾಭ್ಯಾಸ ಮತ್ತು ನೂತನ ವ್ಯವಹಾರ ವಿಸ್ತರಣೆಗೆ ಅತ್ಯಂತ ಶುಭ.',
    hi: 'स्वास्थ्य, औषधि सेवन, ज्ञानार्जन एवं व्यापार विस्तार के लिए अत्यंत शुभ।',
    ta: 'மருத்துவம், ஆரோக்கிய சடங்குகள், கல்வி மற்றும் வணிக வளர்ச்சிக்கு மிக நன்று.',
    te: 'ఆరోగ్యం, ఔషధ సేవనం, విద్య మరియు వ్యాపార విస్తరణకు అత్యంత శుభప్రదం.',
    ml: 'ചികിത്സ, പഠനം, ബിസിനസ്സ് വളർച്ച എന്നിവയ്ക്ക് അതീവ ശുഭകരമായ തിഥി.',
    sa: 'स्वास्थ्यस्य औषधसेवायाः विद्याभ्यासस्य च कृते परमोत्तमा तिथिः।'
  },
  Shashthi: {
    en: 'Favorable for courage, meeting dignitaries, overcoming debt, and worship of Lord Subrahmanya.',
    kn: 'ಸುಬ್ರಹ್ಮಣ್ಯ ಸ್ವಾಮಿ ಆರಾಧನೆ. ಧೈರ್ಯ, ಋಣ ವಿಮೋಚನೆ ಮತ್ತು ವಿಜಯ ಸಾಧನೆಗೆ ಪ್ರಶಸ್ತ.',
    hi: 'भगवान सुब्रह्मण्य की आराधना। पराक्रम, ऋण मुक्ति तथा विजय प्राप्ति के लिए उत्तम।',
    ta: 'சுப்பிரமணியர் வழிபாடு. தைரியம், கடன் நிவாரணம் மற்றும் காரிய வெற்றிக்கான நாள்.',
    te: 'సుబ్రహ్మణ్య స్వామి ఆరాధన. ధైర్యం, రుణ విముక్తి మరియు విజయ సాధనకు అనుకూలం.',
    ml: 'സുബ്രഹ്മണ്യ ഉപാസന. ധൈര്യം, കടബാധ്യതകൾ തീർക്കൽ എന്നിവയ്ക്ക് അനുകൂലം.',
    sa: 'श्रीसुब्रह्मण्योपासना। पराक्रमस्य ऋणमोचनस्य विजयप्राप्तेश्च कृते शुभा।'
  },
  Saptami: {
    en: 'Excellent for commencing travel, buying vehicles, Surya worship, and health remedies.',
    kn: 'ಸೂರ್ಯ ದೇವ ಆರಾಧನೆ. ಪ್ರಯಾಣ ಆರಂಭ, ವಾಹನ ಖರೀದಿ ಮತ್ತು ಆರೋಗ್ಯ ವೃದ್ಧಿಗೆ ಶ್ರೇಷ್ಠ.',
    hi: 'सूर्यदेव की उपासना। यात्रा आरंभ, वाहन क्रय एवं स्वास्थ्य लाभ के लिए सर्वोत्तम।',
    ta: 'சூரிய வழிபாடு. பயணம் தொடங்குதல், வாகனம் வாங்குதல் மற்றும் உடல்நலத்திற்கு உகந்தது.',
    te: 'సూర్య భగవానుని పూజ. ప్రయాణాలు, వాహన కొనుగోలు మరియు ఆరోగ్యానికి శ్రేష్ఠం.',
    ml: 'സൂര്യ പൂജ. യാത്ര തുടങ്ങൽ, വാഹനങ്ങൾ വാങ്ങൽ എന്നിവയ്ക്ക് ഉത്തമ ദിനം.',
    sa: 'सूर्योपासना। यात्राप्रारम्भस्य वाहनक्रयणस्य आरोग्यारोग्यवर्धनस्य च कृते श्रेष्ठा।'
  },
  Ashtami: {
    en: 'Kala Bhairava & Goddess Durga worship; day of fasting and spiritual protection.',
    kn: 'ಕಾಲಭೈರವ ಹಾಗೂ ದುರ್ಗಾ ಪೂಜೆ. ಆಧ್ಯಾತ್ಮಿಕ ರಕ್ಷಣೆ, ಉಪವಾಸ ಮತ್ತು ಭಕ್ತಿ ಸಾಧನೆಗೆ ಉತ್ತಮ.',
    hi: 'काल भैरव एवं मां दुर्गा की आराधना। आध्यात्मिक रक्षा, उपवास एवं साधना का पावन दिन।',
    ta: 'கால பைரவர் மற்றும் துர்கை வழிபாடு. ஆன்மீக பாதுகாப்பு மற்றும் விரத நாள்.',
    te: 'కాల భైరవ మరియు దుర్గా పూజ. ఆధ్యాత్మిక రక్షణ, ఉపవాస దీక్షకు పవిత్రమైన రోజు.',
    ml: 'കാലഭൈരവ, ദുർഗ്ഗാ പൂജ. ആത്മീയ സംരക്ഷണത്തിനും വ്രതാനുഷ്ഠാനത്തിനും ഉത്തമം.',
    sa: 'कालभैरवस्य दुर्गायाश्च पूजनम्। आध्यात्मिकसंरक्षणाय व्रतानुष्ठानाय च शुभा।'
  },
  Navami: {
    en: 'Ideal for eliminating negativity, discipline, religious sadhana, and Maa Siddhidatri worship.',
    kn: 'ದುಷ್ಟ ಶಕ್ತಿ ನಿವಾರಣೆ, ಶ್ರದ್ಧೆ, ಧಾರ್ಮಿಕ ಸಾಧನೆ ಹಾಗೂ ಜಯಶೀಲ ಕಾರ್ಯಗಳಿಗೆ ಸೂಕ್ತ.',
    hi: 'नकारात्मकता का नाश, अनुशासन, धार्मिक साधना एवं आत्मबल संवर्धन हेतु श्रेष्ठ।',
    ta: 'எதிர்மறை ஆற்றலை நீக்குதல், ஒழுக்கம், ஆன்மீக சாதனைக்கு உகந்த நாள்.',
    te: 'ప్రతికూల శక్తుల నివారణ, క్రమశిక్షణ మరియు ఆధ్యాత్మిక సాధనకు అనువైన రోజు.',
    ml: 'നെഗറ്റീവ് ഊർജ്ജം അകറ്റൽ, ആത്മീയ സാധന എന്നിവയ്ക്ക് അനുയോജ്യമായ തിഥി.',
    sa: 'दोषनिवारणाय धार्मिकसाधनायै आत्मबलसंवर्धनाय च प्रशस्ता तिथिः।'
  },
  Dashami: {
    en: 'Favorable for celebrations, government works, property possession, and victory in ventures.',
    kn: 'ವಿಜಯ ದಶಮಿ ತತ್ವ. ವಿಜಯ ಸಾಧನೆ, ಸರಕಾರಿ ಕೆಲಸಗಳು, ಆಸ್ತಿ ವಹಿವಾಟು ಮತ್ತು ಮಂಗಳ ಕಾರ್ಯಗಳಿಗೆ ಶುಭ.',
    hi: 'विजय उत्सव, राजकीय कार्य, संपत्ति अधिकार एवं समस्त कार्यों में सफलतादायक।',
    ta: 'வெற்றி, அரசுப் பணிகள், சொத்துரிமை மற்றும் கொண்டாட்டங்களுக்கு மங்களகரமானது.',
    te: 'విజయ సాధన, ప్రభుత్వ పనులు, ఆస్తి వ్యవహారాలు మరియు వేడుకలకు శుభప్రదం.',
    ml: 'വിജയം, സർക്കാർ കാര്യങ്ങൾ, സ്വത്ത് ഇടപാടുകൾ എന്നിവയ്ക്ക് അനുകൂല ദിനം.',
    sa: 'विजयोत्सवस्य राजकीयकार्यस्य संपत्तिस्वीकारस्य च कृते सर्वसिद्धिदा तिथिः।'
  },
  Ekadashi: {
    en: 'Sacred Hari Dina. Strict fasting / Vrata. Bestows supreme spiritual merit and purity.',
    kn: 'ಪವಿತ್ರ ಹರಿದಿನ. ಏಕಾದಶಿ ಉಪವಾಸ, ವಿಷ್ಣು ಸಹಸ್ರನಾಮ ಪಠಣ ಹಾಗೂ ಸಕಲ ಪಾಪ ಹರಣದ ಪುಣ್ಯ ದಿನ.',
    hi: 'परम पवित्र हरि वासर। एकादशी उपवास, श्रीविष्णु आराधना एवं परम मोक्षप्रद दिन।',
    ta: 'புனிதமான ஹரி தினம். ஏகாதசி விரதம், மகாவிஷ்ணு வழிபாடு மற்றும் புண்ணிய பலன்.',
    te: 'పవిత్ర హరి వాసరం. ఏకాదశి ఉపవాస వ్రతం, విష్ణు పూజ మరియు మోక్షప్రదమైన రోజు.',
    ml: 'പവിത്രമായ ഹരി ദിനം. ഏകാദശി വ്രതവും വിഷ്ണു പൂജയും പരമ പുണ്യകരം.',
    sa: 'परमपवित्रं हरिदिनम्। एकादशीव्रतमुपवासश्च श्रीविष्णुप्रीतिकरः मोक्षप्रदश्च।'
  },
  Dwadashi: {
    en: 'Parana day; highly auspicious for charity, Annadana (food gifting), and religious vows.',
    kn: 'ದ್ವಾದಶಿ ಪಾರಣೆ. ಅನ್ನದಾನ, ಗೋಸೇವೆ, ಸತ್ಪಾತ್ರ ದಾನ ಮತ್ತು ವ್ರತ ಸಮಾಪ್ತಿಯ ಮಂಗಲ ದಿನ.',
    hi: 'द्वादशी पारण दिवस। अन्नदान, गोसेवा, धार्मिक संकल्प एवं पुण्य अर्जन का दिन।',
    ta: 'துவாதசி பாரணை. அன்னதானம், தான தர்மங்கள் மற்றும் விரத நிறைவு நாள்.',
    te: 'ద్వాదశి పారణ. అన్నదానం, సత్పాత్ర దానం మరియు వ్రత పరిసమాప్తికి ఉత్తమం.',
    ml: 'ദ്വാദശി പാരണ. അന്നദാനം, ധർമ്മം ചെയ്യൽ എന്നിവയ്ക്ക് അതീവ പുണ്യപ്രദം.',
    sa: 'द्वादशीपारणदिनम्। अन्नदानस्य गोसेवाकार्याणां च कृते परमपावनं दिनम्।'
  },
  Trayodashi: {
    en: 'Pradosham window. Worship of Lord Shiva for relief from karmic debts and peace of mind.',
    kn: 'ಪ್ರದೋಷ ಕಾಲ. ಪರಮಶಿವ ಹಾಗೂ ನಂದಿ ಆರಾಧನೆ, ಋಣ ನಿವಾರಣೆ ಮತ್ತು ಮನಶ್ಶಾಂತಿಯ ಪುಣ್ಯ ಕಾಲ.',
    hi: 'प्रदोष काल। भगवान शिव एवं नंदी की पूजा, कर्म बंधनों से मुक्ति व मानसिक शांति हेतु।',
    ta: 'பிரதோஷ காலம். சிவபெருமான் நந்தி வழிபாடு, கடன் நிவாரணம் மற்றும் மன அமைதி.',
    te: 'ప్రదోష సమయం. పరమశివుని పూజ, కర్మ బంధాల విముక్తి మరియు మనశ్శాంతి లభిస్తుంది.',
    ml: 'പ്രദോഷ വ്രതം. ശിവപൂജ, കർമ്മദോഷ ശമനം, മനശ്ശാന്തി എന്നിവ ലഭിക്കുന്നു.',
    sa: 'प्रदोषवेला। सर्वपापक्षयाय मनःशान्तये च परमशिवपूजनं नन्दिपूजनं च फलप्रदम्।'
  },
  Chaturdashi: {
    en: 'Masa Shivaratri / Tara worship. Intense prayer; ideal for spiritual awakening and sadhana.',
    kn: 'ಮಾಸ ಶಿವರಾತ್ರಿ / ರುದ್ರಾಭಿಷೇಕ. ತೀವ್ರ ಪ್ರಾರ್ಥನೆ, ಜಪ-ತಪ ಮತ್ತು ಆಧ್ಯಾತ್ಮಿಕ ಸಾಧನೆಗೆ ಶ್ರೇಷ್ಠ.',
    hi: 'मास शिवरात्रि। रुद्राभिषेक, गहन ध्यान, मंत्र जप एवं आत्मशुद्धि का पावन समय।',
    ta: 'மாத சிவராத்திரி. ருத்ராபிஷேகம், தீவிர பிரார்த்தனை மற்றும் தியானத்திற்கு உகந்தது.',
    te: 'మాస శివరాత్రి. రుద్రాభిషేకం, మంత్ర జపం మరియు ఆత్మశుద్ధికి అనువైన పవిత్ర ఘడియలు.',
    ml: 'മാസ ശിവരാത്രി. രുദ്രാഭിഷേകവും ആത്മീയ ധ്യാനവും അതീവ ഫലപ്രദം.',
    sa: 'मासशिवरात्रिः। रुद्राभिषेकाय मन्त्रजपाय गहनध्यानाय च श्रेष्ठा तिथिः।'
  },
  Purnima: {
    en: 'Full moon radiance. Sri Satyanarayana Vrata, charity, Lakshmi puja, and family prosperity rites.',
    kn: 'ಹುಣ್ಣಿಮೆ. ಸತ್ಯನಾರಾಯಣ ಪೂಜೆ, ಚಂದ್ರ ದರ್ಶನ, ಲಕ್ಷ್ಮೀ ಆರಾಧನೆ ಹಾಗೂ ಕುಟುಂಬ ಸಮೃದ್ಧಿಯ ಶುಭ ದಿನ.',
    hi: 'पूर्णिमा। सत्यनारायण व्रत, लक्ष्मी पूजन, चंद्र दर्शन एवं पारिवारिक समृद्धि का महापर्व।',
    ta: 'பௌர்ணமி. சத்யநாராயண பூஜை, சந்திர தரிசனம் மற்றும் குடும்ப ஐஸ்வர்ய தினம்.',
    te: 'పూర్ణిమ. సత్యనారాయణ వ్రతం, లక్ష్మీ పూజ మరియు కుటుంబ శ్రేయస్సుకు అత్యంత పవిత్రం.',
    ml: 'പൗർണ്ണമി. സത്യനാരായണ പൂജ, ലക്ഷ്മി പൂജ, കുടുംബ ഐശ്വര്യത്തിനുള്ള ശുഭ ദിനം.',
    sa: 'पूर्णिमा। श्रीसत्यनारायणव्रतं लक्ष्मीपूजनं चन्द्रदर्शनं च सर्वमङ्गलास्पदम्।'
  },
  Amavasya: {
    en: 'New Moon day. Sacred for Pitru Tarpana (gratitude to ancestors), inner stillness, and charity.',
    kn: 'ಅಮಾವಾಸ್ಯೆ. ಪಿತೃ ತರ್ಪಣ, ಪೂರ್ವಜರ ಆಶೀರ್ವಾದ, ದಾನ ಧರ್ಮ ಹಾಗೂ ಆತ್ಮಾವಲೋಕನದ ಪವಿತ್ರ ದಿನ.',
    hi: 'अमावस्या। पितृ तर्पण, पूर्वजों का आशीर्वाद, शांति पाठ एवं परोपकार का पावन दिन।',
    ta: 'அமாவாசை. பித்ரு தர்ப்பணம், முன்னோர்களின் ஆசி மற்றும் தான தர்மத்திற்கான நாள்.',
    te: 'అమావాస్య. పితృ తర్పణం, పూర్వీకుల ఆశీస్సులు మరియు దానధర్మాలకు పవిత్రమైన రోజు.',
    ml: 'അമാവാസി. പിതൃ തർപ്പണം, പൂർവ്വിക സ്മരണ, ദാനം എന്നിവയ്ക്ക് പുണ്യ ദിനം.',
    sa: 'अमावास्या। पितृतर्पणाय पूर्वजाशीर्वादाय च परमपावनी तिथिः।'
  }
};

export function getLocalizedTithiDescription(tithiName: string, lang: SupportedLanguage = 'en'): string {
  if (!tithiName) return '';
  for (const [key, map] of Object.entries(TITHI_DESC_MAP)) {
    if (tithiName.toLowerCase().includes(key.toLowerCase())) {
      return map[lang] || map['en'] || '';
    }
  }
  return TITHI_DESC_MAP['Pratipada'][lang] || '';
}

// Localized Special Events & Vratas
export function getLocalizedSpecialEvent(
  e: { id?: string; title: string; kannadaTitle?: string; description?: string; fastingRules?: string },
  lang: SupportedLanguage = 'en'
): { title: string; description: string; fastingRules?: string } {
  const titleLower = e.title.toLowerCase();

  // Ekadashi
  if (titleLower.includes('ekadashi')) {
    switch (lang) {
      case 'kn':
        return {
          title: e.kannadaTitle || 'ಏಕಾದಶಿ ವ್ರತ (ಹರಿದಿನ)',
          description: 'ಶ್ರೀ ಮಹಾವಿಷ್ಣುವಿನ ಪ್ರೀತ್ಯರ್ಥವಾಗಿ ಆಚರಿಸಲಾಗುವ ಪರಮ ಪವಿತ್ರ ಉಪವಾಸ. ದೇಹ, ಮನಸ್ಸುಗಳ ಪಾವಿತ್ರ್ಯತೆ ಮತ್ತು ಆತ್ಮಾನಂದ ನೀಡುತ್ತದೆ.',
          fastingRules: 'ಧಾನ್ಯ ಮತ್ತು ಅನ್ನ ತ್ಯಜಿಸಿ ಫಲಹಾರ ಸೇವನೆ. ದ್ವಾದಶಿ ಮುಂಜಾನೆ ಪಾರಣೆ ನೆರವೇರಿಸಿ ಹರಿಪ್ರಸಾದ ಸ್ವೀಕರಿಸಿ.'
        };
      case 'hi':
        return {
          title: 'एकादशी व्रत (हरि वासर)',
          description: 'भगवान श्री हरि विष्णु को समर्पित परम पावन उपवास। यह तन और मन को शुद्ध कर असीम आध्यात्मिक शांति प्रदान करता है।',
          fastingRules: 'अन्न एवं अनाज वर्जित। फलाहार ग्रहण करें तथा द्वादशी प्रातःकाल पारण कर व्रत पूर्ण करें।'
        };
      case 'ta':
        return {
          title: 'ஏகாதசி விரதம் (ஹரி தினம்)',
          description: 'மகாவிஷ்ணுவிற்கு அர்ப்பணிக்கப்பட்ட புனித விரதம். உடலையும் மனதையும் தூய்மையாக்கி மோட்ச பலன் அளிக்கிறது.',
          fastingRules: 'தானியங்கள் தவிர்க்கவும். பழங்கள் மற்றும் பால் உட்கொள்ளலாம். துவாதசி காலையில் பாரணை செய்யவும்.'
        };
      case 'te':
        return {
          title: 'ఏకాదశి వ్రతం (హరి వాసరం)',
          description: 'శ్రీ మహావిష్ణువు అనుగ్రహం కోసం ఆచరించే పరమ పవిత్ర ఉపవాసం. శరీర, మనో పవిత్రతను ప్రసాదిస్తుంది.',
          fastingRules: 'ధాన్యాలు వర్జించి ఫలాహారం స్వీకరించాలి. ద్వాదశి ఉదయం పారణ చేసి వ్రతం పూర్తి చేయాలి.'
        };
      case 'ml':
        return {
          title: 'ഏകാദശി വ്രതം (ഹരി ദിനം)',
          description: 'മഹാവിഷ്ണുവിന് സമർപ്പിച്ച പരമ പവിത്രമായ ഉപവാസം. മനസ്സും ശരീരവും ശുദ്ധമാക്കുന്നു.',
          fastingRules: 'ധാന്യങ്ങൾ ഒഴിവാക്കുക. ഫലങ്ങൾ കഴിക്കാം. ദ്വാദശി പ്രഭാതത്തിൽ പാരണ കഴിക്കുക.'
        };
      case 'sa':
        return {
          title: 'एकादशीव्रतम् (हरिदिनम्)',
          description: 'श्रीमहाविष्णुप्रीत्यर्थम् अनुष्ठीयमानं परमपावनम् उपवासव्रतम्। चित्तशुद्धिप्रदं मोक्षसाधनं च।',
          fastingRules: 'अन्नत्यागं कृत्वा फलाहारः ग्राह्यः। द्वादश्यां प्रातःकाले पारणं कृत्वा व्रतं समापयेत्।'
        };
      default:
        return {
          title: e.title,
          description: e.description || 'Sacred fast dedicated to Lord Maha Vishnu. Fasting purifies mind and body.',
          fastingRules: e.fastingRules
        };
    }
  }

  // Pradosham
  if (titleLower.includes('pradosh')) {
    switch (lang) {
      case 'kn':
        return {
          title: e.kannadaTitle || 'ಪ್ರದೋಷ ವ್ರತ & ಸಂಧ್ಯಾ ಪೂಜೆ',
          description: 'ಸಂಧ್ಯಾ ಕಾಲದಲ್ಲಿ ಪರಮಶಿವ ಹಾಗೂ ನಂದಿ ಆರಾಧನೆ. ಸಕಲ ಜನ್ಮಗಳ ಋಣಭಾರ, ಆತಂಕ ಹಾಗೂ ಕರ್ಮ ದೋಷಗಳ ನಿವಾರಣೆಗಾಗಿ ಆಚರಿಸಲಾಗುತ್ತದೆ.',
          fastingRules: 'ಸಂಜೆಯ ಶಿವ ಪೂಜೆ ಹಾಗೂ ಅಭಿಷೇಕದ ನಂತರ ಬಿಲ್ವಪತ್ರೆ ಅರ್ಪಿಸಿ ಲಘು ಸಾತ್ತ್ವಿಕ ಆಹಾರ ಸ್ವೀಕರಿಸಿ.'
        };
      case 'hi':
        return {
          title: 'प्रदोष व्रत एवं संध्या शिव पूजा',
          description: 'गोधूलि वेला में भगवान शिव और नंदीश्वर की पावन पूजा। समस्त कर्म-दोषों, भय एवं चिंता से मुक्ति मिलती है।',
          fastingRules: 'सायंकालीन शिव पूजन एवं जलाभिषेक के उपरांत बिल्वपत्र अर्पित कर सात्विक आहार ग्रहण करें।'
        };
      case 'ta':
        return {
          title: 'பிரதோஷ விரதம் & சிவ வழிபாடு',
          description: 'சாயங்கால பிரதோஷ வேளையில் சிவபெருமான் மற்றும் நந்தி தேவர் வழிபாடு. கர்ம வினைகள் நீங்கும்.',
          fastingRules: 'மாலை சிவபூஜை மற்றும் அபிஷேகத்திற்கு பின் வில்வ இலை சமர்ப்பித்து பிரசாதம் உட்கொள்ளவும்.'
        };
      case 'te':
        return {
          title: 'ప్రదోష వ్రతం & సంధ్యా శివ పూజ',
          description: 'సాయంకాలం శివుడు మరియు నందీశ్వరుని ఆరాధన. కర్మ బంధాలు, భయాలు తొలగి శాంతి చేకూరుతుంది.',
          fastingRules: 'సాయంత్రం శివారాధన మరియు అభిషేకం అనంతరం బిల్వపత్రాలు సమర్పించి సాత్విక భోజనం చేయండి.'
        };
      case 'ml':
        return {
          title: 'പ്രദോഷ വ്രതം & സന്ധ്യാ ശിവപൂജ',
          description: 'സന്ധ്യാസമയത്ത് ശിവനെയും നന്ദിയേയും ഉപാസിക്കുക. സർവ്വ പാപങ്ങളും ശമിക്കുന്നു.',
          fastingRules: 'സന്ധ്യാ പൂജയ്ക്ക് ശേഷം പ്രസാദം കഴിച്ച് വ്രതം പൂർത്തിയാക്കുക.'
        };
      case 'sa':
        return {
          title: 'प्रदोषव्रतं सायंसन्ध्यापूजनम्',
          description: 'सायङ्काले परमशिवस्य नन्दिनश्च पूजनम्। सर्वकर्मबन्धविमुक्तये शान्तये च फलप्रदम्।',
          fastingRules: 'सायङ्कालीनशिवपूजायनन्तरं बिल्वपत्रं समर्प्य हविष्यान्नं ग्राह्यम्।'
        };
      default:
        return {
          title: e.title,
          description: e.description || 'Twilight worship of Lord Shiva and Nandi for dissolving karmic burdens and anxiety.',
          fastingRules: e.fastingRules
        };
    }
  }

  // Sankashti / Chaturthi
  if (titleLower.includes('chaturthi') || titleLower.includes('sankashti')) {
    switch (lang) {
      case 'kn':
        return {
          title: e.kannadaTitle || 'ಸಂಕಷ್ಟಹರ ಚತುರ್ಥಿ ವ್ರತ',
          description: 'ವಿಘ್ನರಾಜ ಗಣೇಶನ ಆರಾಧನೆ. ಜೀವನದ ಕಷ್ಟಗಳು, ವ್ಯಾಪಾರ ಹಾಗೂ ವಿವಾಹ ವಿಘ್ನಗಳನ್ನು ನಿವಾರಿಸಲು ಚಂದ್ರೋದಯದ ನಂತರ ಪೂಜೆ.',
          fastingRules: 'ದಿನವಿಡೀ ಉಪವಾಸವಿದ್ದು ರಾತ್ರಿ ಚಂದ್ರೋದಯದ ನಂತರ ಗಣೇಶನಿಗೆ ಮೋದಕ ನೈವೇದ್ಯ ಮಾಡಿ ಅರ್ಘ್ಯ ನೀಡಿ ಊಟ ಮಾಡಿ.'
        };
      case 'hi':
        return {
          title: 'संकष्टी चतुर्थी व्रत',
          description: 'विघ्नहर्ता भगवान गणेश का पावन व्रत। जीवन के समस्त संकटों, व्यापारिक रुकावटों के निवारण हेतु चंद्र दर्शन उपरांत पूजा।',
          fastingRules: 'दिनभर उपवास रखें। रात्रि में चंद्रोदय दर्शन एवं गणेश जी को मोदक भोग लगाकर अर्घ्य देकर व्रत खोलें।'
        };
      case 'ta':
        return {
          title: 'சங்கடஹர சதுர்த்தி விரதம்',
          description: 'விநாயகப் பெருமான் வழிபாடு. வாழ்வில் ஏற்படும் தடைகள் மற்றும் கவலைகளை போக்கும் நன்னாள்.',
          fastingRules: 'நாள் முழுவதும் விரதம் இருந்து இரவு சந்திர தரிசனத்திற்கு பின் விநாயகருக்கு நைவேத்தியம் படைத்து உண்ணவும்.'
        };
      case 'te':
        return {
          title: 'సంకష్టహర చతుర్థి వ్రతం',
          description: 'విఘ్నేశ్వరుని పూజ. సర్వ విఘ్నాలు తొలగి సుఖసంతోషాలు కలగడానికి రాత్రి చంద్రోదయ దర్శనం తర్వాత పూజ.',
          fastingRules: 'రోజంతా ఉపవాసముండి రాత్రి చంద్రోదయం తర్వాత గణపతికి మోదకాలు నివేదించి అర్ఘ్యం ఇచ్చి భోజనం చేయండి.'
        };
      case 'ml':
        return {
          title: 'സങ്കഷ്ടഹര ചതുർത്ഥി വ്രതം',
          description: 'ഗണപതി ഭഗവാന്റെ വിശേഷാൽ പൂജ. തടസ്സങ്ങൾ മാറി ഐശ്വര്യം വരാൻ ചന്ദ്രോദയത്തിന് ശേഷം പൂജിക്കുക.',
          fastingRules: 'പകൽ ഉപവസിക്കുക. രാത്രി ചന്ദ്രദർശനത്തിന് ശേഷം ഗണപതിക്ക് മോദകം നിവേദിച്ച് വ്രതം അവസാനിപ്പിക്കുക.'
        };
      case 'sa':
        return {
          title: 'सङ्कष्टहरचतुर्थीव्रतम्',
          description: 'विघ्नहर्तुः श्रीगणेशस्य पूजनम्। सर्वविघ्नशान्तये चन्द्रोदयदर्शनानन्तरं पूजनं कार्यम्।',
          fastingRules: 'अहोरात्रोपवासं कृत्वा चन्द्रोदयकाले गणेशाय मोदकं निवेद्य अर्घ्यं प्रदाय व्रतं समापयेत्।'
        };
      default:
        return {
          title: e.title,
          description: e.description || 'Invocation of Lord Ganesha for removing hurdles in ventures, trade, and marriage proposals.',
          fastingRules: e.fastingRules
        };
    }
  }

  // Purnima / Satyanarayana
  if (titleLower.includes('purnima') || titleLower.includes('satyanarayana')) {
    switch (lang) {
      case 'kn':
        return {
          title: e.kannadaTitle || 'ಪೂರ್ಣಿಮಾ / ಶ್ರೀ ಸತ್ಯನಾರಾಯಣ ವ್ರತ',
          description: 'ಪ್ರಕಾಶಮಾನ ಹುಣ್ಣಿಮೆ ದಿನ. ಕುಟುಂಬ ಸೌಭಾಗ್ಯ, ಲಕ್ಷ್ಮೀ ಕೃಪೆ ಹಾಗೂ ಶಾಂತಿಗಾಗಿ ಶ್ರೀ ಸತ್ಯನಾರಾಯಣ ಸ್ವಾಮಿ ಕಥಾ ಶ್ರವಣ.',
          fastingRules: 'ಸಂಜೆ ಶ್ರೀ ಸತ್ಯನಾರಾಯಣ ಪೂಜೆ ನೆರವೇರಿಸಿ ಸಪಾದ ಸಜ್ಜಿಗೆ (ಶಿರಾ) ಪ್ರಸಾದ ಸ್ವೀಕರಿಸಿ.'
        };
      case 'hi':
        return {
          title: 'पूर्णिमा / श्री सत्यनारायण कथा',
          description: 'दिव्य पूर्णिमा दिवस। पारिवारिक सुख-शांति, धनधान्य वृद्धि हेतु श्री सत्यनारायण पूजन एवं कथा श्रवण।',
          fastingRules: 'सायंकाल सत्यनारायण पूजा संपन्न कर पंजीरी / शीरा महाप्रसाद ग्रहण करें।'
        };
      case 'ta':
        return {
          title: 'பௌர்ணமி / சத்யநாராயண பூஜை',
          description: 'மங்களகரமான பௌர்ணமி. குடும்ப அமைதி மற்றும் செல்வ செழிப்புக்காக சத்யநாராயண விரதம்.',
          fastingRules: 'மாலையில் சத்யநாராயண பூஜை செய்து பிரசாதம் உட்கொள்ளவும்.'
        };
      case 'te':
        return {
          title: 'పూర్ణిమ / శ్రీ సత్యనారాయణ వ్రతం',
          description: 'శుభ పూర్ణిమ రోజు. కుటుంబ శాంతి, అష్టైశ్వర్యాల కోసం శ్రీ సత్యనారాయణ వ్రత కథా శ్రవణం.',
          fastingRules: 'సాయంత్రం సత్యనారాయణ స్వామి పూజ చేసి ప్రసాదం స్వీకరించండి.'
        };
      case 'ml':
        return {
          title: 'പൗർണ്ണമി / സത്യനാരായണ പൂജ',
          description: 'പവിത്രമായ പൗർണ്ണമി നാൾ. കുടുംബ അഭിവൃദ്ധിക്കായി സത്യനാരായണ കഥാ ശ്രവണം.',
          fastingRules: 'സന്ധ്യയ്ക്ക് പൂജ നടത്തി പ്രസാദം സ്വീകരിക്കുക.'
        };
      case 'sa':
        return {
          title: 'पूर्णिमा / श्रीसत्यनारायणव्रतम्',
          description: 'दिव्यं पूर्णिमापर्व। कुटुम्बशान्तये सर्वसमृद्धये च श्रीसत्यनारायणकथाश्रवणं कार्यम्।',
          fastingRules: 'सायं सत्यनारायणपूजनं कृत्वा महाप्रसादं स्वीकुर्यात्।'
        };
      default:
        return {
          title: e.title,
          description: e.description || 'Radiant Full Moon day. Supreme day for family harmony, wealth invocation, and Satyanarayana Katha.',
          fastingRules: e.fastingRules
        };
    }
  }

  // Amavasya
  if (titleLower.includes('amavasya')) {
    switch (lang) {
      case 'kn':
        return {
          title: e.kannadaTitle || 'ಅಮಾವಾಸ್ಯೆ ಪಿತೃ ತರ್ಪಣ ದಿನ',
          description: 'ಪೂರ್ವಜರ ಋಣ ಸ್ಮರಣೆ ಮತ್ತು ಕೃತಜ್ಞತೆ ಸಲ್ಲಿಸುವ ಪವಿತ್ರ ದಿನ. ಮನಸ್ಸನ್ನು ಶಾಂತವಾಗಿರಿಸಿ ದಾನ ಧರ್ಮಗಳನ್ನು ನೆರವೇರಿಸಿ.',
          fastingRules: 'ಮಧ್ಯಾಹ್ನ ಪಿತೃ ತರ್ಪಣ ನೆರವೇರಿಸಿ ಬ್ರಾಹ್ಮಣ ಭೋಜನ ಅಥವಾ ಅನ್ನದಾನದ ಬಳಿಕ ಸಾತ್ತ್ವಿಕ ಆಹಾರ ಸ್ವೀಕರಿಸಿ.'
        };
      case 'hi':
        return {
          title: 'अमावस्या पितृ तर्पण दिवस',
          description: 'पूर्वजों के प्रति कृतज्ञता व्यक्त करने का पावन दिन। मन को शांत रख दान-पुण्य एवं परोपकार करें।',
          fastingRules: 'मध्याह्न में पितरों का तर्पण कर जरूरतमंदों को अन्नदान करने के उपरांत सात्विक भोजन ग्रहण करें।'
        };
      case 'ta':
        return {
          title: 'அமாவாசை பித்ரு தர்ப்பணம்',
          description: 'முன்னோர்களுக்கு நன்றி செலுத்தும் புனித நாள். அமைதியுடன் தான தர்மங்கள் செய்யவும்.',
          fastingRules: 'மதியம் பித்ரு தர்ப்பணம் செய்து அன்னதானத்திற்கு பின் உணவு உட்கொள்ளவும்.'
        };
      case 'te':
        return {
          title: 'అమావాస్య పితృ తర్పణ దినం',
          description: 'పూర్వీకులను స్మరించుకుని కృతజ్ఞతలు తెలిపే పవిత్ర రోజు. మనశ్శాంతితో దానధర్మాలు ఆచరించండి.',
          fastingRules: 'మధ్యాహ్నం పితృ తర్పణం చేసి అన్నదానం చేసిన తర్వాత సాత్విక భోజనం చేయండి.'
        };
      case 'ml':
        return {
          title: 'അമാവാസി പിതൃ തർപ്പണം',
          description: 'പൂർവ്വികരെ സ്മരിക്കാനും കൃതജ്ഞത അർപ്പിക്കാനുമുള്ള വിശുദ്ധ ദിനം. ദാനധർമ്മങ്ങൾ ചെയ്യുക.',
          fastingRules: 'ഉച്ചയ്ക്ക് തർപ്പണം നടത്തി അന്നദാനത്തിന് ശേഷം ഭക്ഷണം കഴിക്കുക.'
        };
      case 'sa':
        return {
          title: 'अमावास्या पितृतर्पणदिनम्',
          description: 'पूर्वजानां कृतज्ञतासमर्पणाय परमपावनं दिनम्। चित्तशान्तिपूर्वकं दानधर्मान् कुर्यात्।',
          fastingRules: 'मध्याह्ने पितृतर्पणं कृत्वा दीनेभ्यः अन्नदानं दत्त्वा सात्त्विकं भोजनं कुर्यात्।'
        };
      default:
        return {
          title: e.title,
          description: e.description || 'New Moon day sacred for paying gratitude to ancestors (Pitrus) and grounding self.',
          fastingRules: e.fastingRules
        };
    }
  }

  return {
    title: lang === 'kn' && e.kannadaTitle ? e.kannadaTitle : e.title,
    description: e.description || '',
    fastingRules: e.fastingRules
  };
}

// Localized Occupation Titles
export function getLocalizedOccupationTitle(type: string, lang: SupportedLanguage = 'en'): string {
  switch (type) {
    case 'business':
      switch (lang) {
        case 'kn': return 'ವ್ಯಾಪಾರ / ವಾಣಿಜ್ಯ';
        case 'hi': return 'व्यापार एवं वाणिज्य';
        case 'ta': return 'வணிகம் & வர்த்தகம்';
        case 'te': return 'వ్యాపారం & వాణిజ్యం';
        case 'ml': return 'വ്യാപാരവും വാണിജ്യവും';
        case 'sa': return 'वाणिज्यं व्यापारश्च';
        default: return 'Business & Commerce';
      }
    case 'professional':
      switch (lang) {
        case 'kn': return 'ಐಟಿ / ಕಾರ್ಪೊರೇಟ್ ವೃತ್ತಿಪರರು';
        case 'hi': return 'आईटी / कॉर्पोरेट प्रोफेशनल';
        case 'ta': return 'ஐடி / கார்ப்பரேட் நிபுணர்';
        case 'te': return 'ఐటీ / కార్పొరేట్ నిపుణులు';
        case 'ml': return 'ഐടി / കോർപ്പറേറ്റ് പ്രൊഫഷണൽ';
        case 'sa': return 'कार्पोरेट्-प्रौद्योगिकीवृत्तिकः';
        default: return 'IT / Corporate Professional';
      }
    case 'teacher':
      switch (lang) {
        case 'kn': return 'ಶಿಕ್ಷಕ / ಅಧ್ಯಾಪಕ';
        case 'hi': return 'शिक्षक / प्राध्यापक';
        case 'ta': return 'ஆசிரியர் / பேராசிரியர்';
        case 'te': return 'ఉపాధ్యాయుడు / అధ్యాపకుడు';
        case 'ml': return 'അധ്യാപകൻ / അധ്യാപിക';
        case 'sa': return 'अध्यापकः आचार्यः वा';
        default: return 'Teacher / Educator';
      }
    case 'doctor':
      switch (lang) {
        case 'kn': return 'ವೈದ್ಯರು / ಆರೋಗ್ಯ ಸೇವೆ';
        case 'hi': return 'चिकित्सक / स्वास्थ्य सेवा';
        case 'ta': return 'மருத்துவர் / சுகாதார சேவை';
        case 'te': return 'వైద్యులు / ఆరోగ్య సేవ';
        case 'ml': return 'ഡോക്ടർ / ആരോഗ്യ പ്രവർത്തകൻ';
        case 'sa': return 'चिकित्सकः वैद्यः वा';
        default: return 'Doctor / Healthcare';
      }
    case 'homemaker':
      switch (lang) {
        case 'kn': return 'ಗೃಹಿಣಿ / ಕುಟುಂಬ ನಿರ್ವಹಣೆ';
        case 'hi': return 'गृहिणी / गृहस्थ';
        case 'ta': return 'இல்லத்தரசி / குடும்பப் பொறுப்பு';
        case 'te': return 'గృహిణి / కుటుంబ నిర్వహణ';
        case 'ml': return 'വീട്ടമ്മ / കുടുംബനാഥ';
        case 'sa': return 'गृहिणी गृहस्थश्च';
        default: return 'Homemaker / Housewife';
      }
    case 'other':
      switch (lang) {
        case 'kn': return 'ಇತರೆ';
        case 'hi': return 'अन्य';
        case 'ta': return 'மற்றவை';
        case 'te': return 'ఇతరులు';
        case 'ml': return 'മറ്റുള്ളവ';
        case 'sa': return 'अन्यत्';
        default: return 'Other';
      }
    case 'farmer':
      switch (lang) {
        case 'kn': return 'ಕೃಷಿ / ರೈತ';
        case 'hi': return 'कृषि एवं किसान';
        case 'ta': return 'விவசாயம் & உழவர்';
        case 'te': return 'వ్యవసాయం & రైతు';
        case 'ml': return 'കൃഷിയും കർഷകനും';
        case 'sa': return 'कृषिः कृषकश्च';
        default: return 'Agriculture & Farming';
      }
    case 'priest':
      switch (lang) {
        case 'kn': return 'ಪುರೋಹಿತ / ಜ್ಯೋತಿಷಿ';
        case 'hi': return 'पुजारी एवं ज्योतिषी';
        case 'ta': return 'அர்ச்சகர் & ஜோதிடர்';
        case 'te': return 'పురోహితుడు & జ్యోతిష్యుడు';
        case 'ml': return 'പൂജാരിയും ജ്യോത്സ്യനും';
        case 'sa': return 'पुरोहितः ज्योतिर्विद् वा';
        default: return 'Priest & Astrologer';
      }
    case 'elder':
      switch (lang) {
        case 'kn': return 'ಹಿರಿಯರು / ಗೃಹಸ್ಥರು';
        case 'hi': return 'वरिष्ठ भक्त एवं गृहस्थ';
        case 'ta': return 'முதியவர் & இல்லத்தரசி';
        case 'te': return 'పెద్దలు & గృహస్థులు';
        case 'ml': return 'മുതിർന്ന ഭക്തരും വീട്ടമ്മമാരും';
        case 'sa': return 'ज्येष्ठाः गृहस्थाश्च';
        default: return 'Elder Devotee & Homemaker';
      }
    case 'student':
      switch (lang) {
        case 'kn': return 'ವಿದ್ಯಾರ್ಥಿ / ಶೈಕ್ಷಣಿಕ';
        case 'hi': return 'विद्यार्थी / शैक्षणिक';
        case 'ta': return 'மாணவர் / கல்வி';
        case 'te': return 'విద్యార్థి / విద్యావేత్త';
        case 'ml': return 'വിദ്യാർത്ഥി / അക്കാദമിക്';
        case 'sa': return 'विद्यार्थी अध्ययनम् च';
        default: return 'Student / Academic';
      }
    case 'marriage':
      switch (lang) {
        case 'kn': return 'ವಿವಾಹ ಯೋಜನೆ';
        case 'hi': return 'विवाह योजना';
        case 'ta': return 'திருமண திட்டம்';
        case 'te': return 'వివాహ ప్రణాళిక';
        case 'ml': return 'വിവാഹ ആസൂത്രണം';
        case 'sa': return 'विवाहसंस्कारयोजना';
        default: return 'Marriage & Matrimony Planning';
      }
    default:
      return type;
  }
}

// Localized Occupation Descriptions
export function getLocalizedOccupationDesc(type: string, lang: SupportedLanguage = 'en'): string {
  switch (type) {
    case 'business':
      switch (lang) {
        case 'kn': return 'ಲಾಭ/ಅಮೃತ ಚೋಘಡಿಯಾಗಳು, ಒಪ್ಪಂದ ಸಹಿ ಸಮಯ, ಧನಾಗಮನ ಮುಹೂರ್ತ ಹಾಗೂ ವಹಿವಾಟು ಎಚ್ಚರಿಕೆಗಳನ್ನು ಮುನ್ನೆಲೆಗೆ ತರುತ್ತದೆ.';
        case 'hi': return 'लाभ/अमृत चौघड़िया, अनुबंध हस्ताक्षर, धन वृद्धि मुहूर्त एवं व्यापारिक सतर्कता को प्रमुखता देता है।';
        case 'ta': return 'லாப/அமிர்த சௌகடியா, ஒப்பந்த நேரங்கள், செல்வ வளர்ச்சி மற்றும் வணிக எச்சரிக்கைகளை காட்டுகிறது.';
        case 'te': return 'లాభ/అమృత చౌఘడియా, ఒప్పందాల సమయాలు, ధన వృద్ధి ముహూర్తం మరియు వ్యాపార హెచ్చరికలను తెలియజేస్తుంది.';
        case 'ml': return 'ലാഭ/അമൃത ചോഘടിയ, കരാർ ഒപ്പിടൽ, ധനലാഭ മുഹൂർത്തം എന്നിവ വ്യക്തമാക്കുന്നു.';
        case 'sa': return 'लाभाऽमृतवेलां, सन्धिहस्ताक्षरकालं, धनवृद्धिमुहूर्तं च दर्शयति।';
        default: return 'Highlights Labh/Amrit Choghadiyas, contract windows, wealth muhurtas & trade warnings.';
      }
    case 'professional':
      switch (lang) {
        case 'kn': return 'ಉದ್ಯೋಗ ಸಂದರ್ಶನ ಸಮಯಗಳು, ದೈನಂದಿನ ಕಾರ್ಯಕ್ಷಮತೆಯ ಘಂಟೆಗಳು ಹಾಗೂ ಪ್ರಯಾಣ ಮುಹೂರ್ತಗಳಿಗೆ ಆದ್ಯತೆ.';
        case 'hi': return 'साक्षात्कार का शुभ समय, दैनिक कार्यकुशलता के घंटे एवं सुरक्षित यात्रा मुहूर्त पर ध्यान।';
        case 'ta': return 'நேர்காணல் நேரங்கள், தினசரி பயனுள்ள நேரம் மற்றும் பயண முகூர்த்தங்களை முன்னிலைப்படுத்துகிறது.';
        case 'te': return 'ఇంటర్వ్యూ సమయాలు, రోజువారీ ఉత్పాదక గంటలు మరియు ప్రయాణ ముహూర్తాలపై దృష్టి.';
        case 'ml': return 'ഇന്റർവ്യൂ സമയം, പ്രതിദിന ഉത്പാദനക്ഷമമായ സമയം, യാത്രാ മുഹൂർത്തങ്ങൾ എന്നിവയ്ക്ക് മുൻഗണന.';
        case 'sa': return 'कार्यसंवादकालं, दैनिककर्मकुशलतावेलां, यात्राप्रस्थानमुहूर्तं च सूचयति।';
        default: return 'Focus on interview timings, daily productive hours, and travel muhurtas.';
      }
    case 'farmer':
      switch (lang) {
        case 'kn': return 'ಬೀಜ ಬಿತ್ತನೆ, ಕೊಯ್ಲು ನಕ್ಷತ್ರಗಳು, ಮಳೆ ನಕ್ಷತ್ರ ಕಾಲ, ಬೋರ್‌ವೆಲ್ ಕೊರೆಯುವಿಕೆ ಹಾಗೂ ಪಶು ಸಂಗೋಪನೆ ಮುಹೂರ್ತಗಳು.';
        case 'hi': return 'बुवाई, कटाई के शुभ नक्षत्र, वर्षा ऋतु चंद्र कलाएं, कूप खनन एवं गो-सेवा मुहूर्त।';
        case 'ta': return 'விதைத்தல், அறுவடை நட்சத்திரங்கள், மழைக்கால சந்திர நிலைகள், போர்வெல் மற்றும் கால்நடை வழிபாடுகள்.';
        case 'te': return 'విత్తనాలు నాటడం, పంట కోత నక్షత్రాలు, వర్ష కాలాలు, బోర్వెల్ మరియు గోసంరక్షణ ముహూర్తాలు.';
        case 'ml': return 'വിത്ത് നടൽ, വിളവെടുപ്പ് നക്ഷത്രങ്ങൾ, മഴക്കാലം, ബോർവെൽ കുഴിക്കൽ എന്നിവയുടെ വിവരങ്ങൾ.';
        case 'sa': return 'बीजोवापाय, शस्यकर्तनाय, कूपखननाय गोसंवर्धनाय च शुभाः नक्षत्राणि।';
        default: return 'Sowing/harvesting nakshatras, monsoon lunar phases, borewell digging & cattle rites.';
      }
    case 'priest':
      switch (lang) {
        case 'kn': return 'ಸೂಕ್ಷ್ಮ ಪಂಚಾಂಗ ಗಣನೆ, ಸಂಕಲ್ಪ ಮಂತ್ರಗಳು, ಲಗ್ನ ಶುದ್ಧಿ, ಹೋಮ ಹವನ ಹಾಗೂ ವೇದೋಕ್ತ ಕರ್ಮಾಂಗಗಳು.';
        case 'hi': return 'गहन पंचांग गणना, संकल्प मंत्र, लग्न शुद्धि, यज्ञ-अनुष्ठान एवं वेदोक्त विधि-विधान।';
        case 'ta': return 'ஆழமான பஞ்சாங்க கணிப்புகள், சங்கல்ப மந்திரங்கள், லக்ன சுத்தி மற்றும் வேத சடங்குகள்.';
        case 'te': return 'లోతైన పంచాంగ గణనలు, సంకల్ప మంత్రాలు, లగ్న శుద్ధి మరియు వైదిక పూజా విధానాలు.';
        case 'ml': return 'സൂക്ഷ്മ പഞ്ചാംഗ കണക്കുകൂട്ടലുകൾ, സങ്കൽപ്പ മന്ത്രങ്ങൾ, ലഗ്ന ശുദ്ധി എന്നിവ നൽകുന്നു.';
        case 'sa': return 'सूक्ष्मपञ्चाङ्गगणनां, सङ्कल्पमन्त्राणि, लग्नशुद्धिं वैदिकांश्च संस्कारान् विशदयति।';
        default: return 'Deep Panchanga metrics, Sankalpa mantras, Lagna shuddhi & Vedic rites.';
      }
    case 'elder':
      switch (lang) {
        case 'kn': return 'ದೊಡ್ಡ ಅಕ್ಷರಗಳ ಸರಳ ವಿನ್ಯಾಸ, ನಿತ್ಯ ಪೂಜಾ ದೇವತೆಗಳು, ಏಕಾದಶಿ/ಪ್ರದೋಷ ಉಪವಾಸ ನಿಯಮಗಳು ಹಾಗೂ ಸರಳ ಧ್ವನಿ ಶ್ರವಣ.';
        case 'hi': return 'बड़े अक्षरों में सहज पठन, नित्य पूजा, एकादशी/प्रदोष व्रत नियम एवं सरल ध्वनि वाचन।';
        case 'ta': return 'பெரிய எழுத்துக்கள், தினசரி பூஜை, ஏகாதசி/பிரதோஷ விரத விதிகள் மற்றும் எளிய ஆடியோ வாசிப்பு.';
        case 'te': return 'పెద్ద అక్షరాలతో కూడిన సులువైన లేఅవుట్, నిత్య పూజ, ఏకాదశి/ప్రదోష వ్రత నియమాలు, వాయిస్ ప్లేయర్.';
        case 'ml': return 'വലിയ അക്ഷരങ്ങൾ, നിത്യപൂജ, ഏകാദശി/പ്രദോഷ വ്രത നിയമങ്ങൾ, ലളിതമായ ഓഡിയോ പ്ലെയർ.';
        case 'sa': return 'बृहदक्षरैः सरलं विन्यासम्, नित्यपूजादेवताः, एकादशीप्रदोषनियमाः श्राव्यवाचनं च।';
        default: return 'Clean large-font layout, nitya puja deities, Ekadashi/Pradosham fasting rules & easy voice player.';
      }
    case 'student':
      switch (lang) {
        case 'kn': return 'ಸರಸ್ವತೀ ಕೃಪೆ, ಅಧ್ಯಯನ ಏಕಾಗ್ರತೆಯ ಶುಭ ಮುಹೂರ್ತ ಹಾಗೂ ಪರೀಕ್ಷಾ ಪ್ರಸ್ಥಾನದ ಉತ್ತಮ ಗಳಿಗೆಗಳು.';
        case 'hi': return 'मां सरस्वती की कृपा, अध्ययन एकाग्रता के श्रेष्ठ घंटे एवं परीक्षा प्रस्थान हेतु शुभ समय।';
        case 'ta': return 'சரஸ்வதி அருள், படிப்புக்கான கவன நேரங்கள் மற்றும் தேர்வு புறப்பாட்டிற்கான சுப காலங்கள்.';
        case 'te': return 'సరస్వతీ కటాక్షం, చదువుపై ఏకాగ్రత గల గంటలు మరియు పరీక్షలకు వెళ్ళే శుభ సమయాలు.';
        case 'ml': return 'സരസ്വതീ അനുഗ്രഹം, പഠന ഏകാഗ്രതയ്ക്കുള്ള സമയം, പരീക്ഷയ്ക്ക് പുറപ്പെടാനുള്ള ശുഭ സമയം.';
        case 'sa': return 'सरस्वतीकृपां, विद्याभ्यासैकाग्रतावेलां, परीक्षाप्रस्थानस्य शुभमुहूर्तं च दर्शयति।';
        default: return 'Saraswati blessings, study focus hours, and auspicious exam departure windows.';
      }
    case 'marriage':
      switch (lang) {
        case 'kn': return 'ಶಾಸ್ತ್ರೋಕ್ತ ವಿವಾಹ ಮುಹೂರ್ತಗಳು, ನಕ್ಷತ್ರ ಹೊಂದಾಣಿಕೆ, ಭದ್ರ ಕರಣ ಎಚ್ಚರಿಕೆ ಹಾಗೂ ಮಾಂಗಲ್ಯ ಧಾರಣ ಗಳಿಗೆಗಳು.';
        case 'hi': return 'शास्त्रसम्मत विवाह मुहूर्त, नक्षत्र मिलान, भद्रा करण सतर्कता एवं पाणिग्रहण समय।';
        case 'ta': return 'சாஸ்திர பூர்வமான சுப முகூர்த்தங்கள், நட்சத்திர பொருத்தம் மற்றும் மாங்கல்ய தாரண நேரம்.';
        case 'te': return 'శాస్త్రోక్త వివాహ ముహూర్తాలు, నక్షత్ర పొందిక, భద్ర కరణ హెచ్చరికలు, మాంగల్యధారణ సమయం.';
        case 'ml': return 'ശാസ്ത്രീയ വിവാഹ മുഹൂർത്തങ്ങൾ, നക്ഷത്ര പൊരുത്തം, താലികെട്ട് സമയം എന്നിവ നൽകുന്നു.';
        case 'sa': return 'शास्त्रसम्मतं विवाहमुहूर्तं, नक्षत्रमैत्रीं, भद्राकरणसचेतनां पाणिग्रहणवेलां च विशदयति।';
        default: return 'Approved Vivaha Muhurtas, Nakshatra compatibility & Bhadra Karana alerts.';
      }
    case 'teacher':
      return 'Highlights Guru Hora, clear lecture windows, and auspicious study/mentoring periods.';
    case 'doctor':
      return 'Emphasizes Ashwini/Dhanvantari clarity windows and calm clinical service pacing.';
    case 'homemaker':
      return 'Highlights daily vrat rules, home lamp/puja timings, and family wellness windows.';
    default:
      return '';
  }
}

// Localized Mood Descriptions (Astrological Journal)
export function getLocalizedMoodDesc(moodId: string, lang: SupportedLanguage = 'en'): string {
  switch (moodId) {
    case 'sattvic':
      switch (lang) {
        case 'kn': return 'ಶಾಂತಿಯುತ, ಶುದ್ಧ ಮತ್ತು ಆಧ್ಯಾತ್ಮಿಕವಾಗಿ ನೆಲೆನಿಂತ ಭಾವಾವಸ್ಥೆ';
        case 'hi': return 'शांत, निर्मल, सात्विक एवं आध्यात्मिक रूप से संतुलित अवस्था';
        case 'ta': return 'அமைதியான, தூய்மையான மற்றும் ஆன்மீக ரீதியில் ஒருமுகப்பட்ட நிலை';
        case 'te': return 'ప్రశాంతమైన, పవిత్రమైన మరియు ఆధ్యాత్మిక సమతుల్యత';
        case 'ml': return 'ശാന്തവും പവിത്രവുമായ ആത്മീയ ഭാവം';
        case 'sa': return 'शान्तं, शुद्धं, सात्त्विकं समाहितं च चित्तम्';
        default: return 'Harmonious, pure, and spiritually centered';
      }
    case 'rajasic':
      switch (lang) {
        case 'kn': return 'ಅಧಿಕ ಉತ್ಸಾಹ, ಮಹತ್ವಾಕಾಂಕ್ಷೆ ಮತ್ತು ಕರ್ಮೋನ್ಮುಖ ಚಟುವಟಿಕೆ';
        case 'hi': return 'तीव्र उत्साह, महत्वाकांक्षा, गतिशीलता एवं कर्म-प्रधान ऊर्जा';
        case 'ta': return 'உயர்ந்த உத்வேகம், லட்சியம் மற்றும் செயல் முனைப்பு';
        case 'te': return 'ఉత్సాహం, ఉన్నత లక్ష్యాలు మరియు కార్యాచరణ వైఖరి';
        case 'ml': return 'ഉയർന്ന ഊർജ്ജവും കർമ്മോന്മുഖതയും';
        case 'sa': return 'उत्साहपूर्णं, राजसं, कर्मप्रवृत्तं च चित्तम्';
        default: return 'High momentum, passion, action-oriented';
      }
    case 'tamasic':
      switch (lang) {
        case 'kn': return 'ಆಯಾಸ, ವಿಶ್ರಾಂತಿಯ ತುಡಿತ ಹಾಗೂ ಶಾಂತಿಯ ಅವಶ್ಯಕತೆ';
        case 'hi': return 'शारीरिक थकान, विश्राम की चाह एवं स्थिरता की आवश्यकता';
        case 'ta': return 'களைப்பு, ஓய்வு மற்றும் அமைதிக்கான தேவை';
        case 'te': return 'అలసట, విశ్రాంతి కోరిక మరియు ఉపశమనం';
        case 'ml': return 'വിശ്രമവും ശാന്തതയും ആഗ്രഹിക്കുന്ന അവസ്ഥ';
        case 'sa': return 'श्रान्तं, विश्रान्तिप्रियं, तामसं च चित्तम्';
        default: return 'Seeking renewal, low energy, needing stillness';
      }
    case 'anxious':
      switch (lang) {
        case 'kn': return 'ಗೊಂದಲದ ಆಲೋಚನೆಗಳು, ದೈವಿಕ ಸ್ಪಷ್ಟತೆ ಹಾಗೂ ರಕ್ಷಣೆಯ ನಿರೀಕ್ಷೆ';
        case 'hi': return 'मन में संशय, मानसिक उद्वेग एवं ईश्वरीय कृपा व स्पष्टता की खोज';
        case 'ta': return 'குழப்பம், மனக்கலக்கம் மற்றும் தெய்வீக தெளிவுக்கான தேடல்';
        case 'te': return 'ఆందోళన, అయోమయం మరియు దైవిక స్పష్టత కోసం అన్వేషణ';
        case 'ml': return 'ആശങ്കയും ദൈവിക സമാധാനത്തിനായുള്ള പ്രാർത്ഥനയും';
        case 'sa': return 'संशयापन्नं, भगवत्कृपया समाधानकांक्षि चित्तम्';
        default: return 'Unsettled thoughts, seeking divine clarity';
      }
    case 'grateful':
      switch (lang) {
        case 'kn': return 'ದೈವ ಕೃಪೆ, ರಕ್ಷಣೆ ಮತ್ತು ಆಶೀರ್ವಾದಗಳಿಗಾಗಿ ತುಂಬು ಕೃತಜ್ಞತೆ';
        case 'hi': return 'ईश्वरीय अनुग्रह, परिवार रक्षा एवं प्राप्त उपहारों के प्रति कृतज्ञता';
        case 'ta': return 'இறைவனின் அருள் மற்றும் ஆசிகளுக்கான ஆழ்ந்த நன்றி உணர்வு';
        case 'te': return 'దైవానుగ్రహం మరియు ఆశీస్సులకు నిండు కృతజ్ఞత భావం';
        case 'ml': return 'ദൈവകൃപയ്ക്കും സംരക്ഷണത്തിനും നിറഞ്ഞ നന്ദി';
        case 'sa': return 'भगवदनुग्रहाय प्राप्तेभ्यः वरेभ्यश्च कृतज्ञतापूर्णं मनः';
        default: return 'Full of gratitude for gifts and protection';
      }
    case 'joyful':
      switch (lang) {
        case 'kn': return 'ಮೈಲಿಗಲ್ಲುಗಳ ಸಂಭ್ರಮ, ಭಾಗ್ಯೋದಯ ಮತ್ತು ಸಂತೋಷದ ಕ್ಷಣಗಳು';
        case 'hi': return 'सफलता का उल्लास, भाग्योदय एवं मंगलमय आनंद का अनुभव';
        case 'ta': return 'வெற்றிக் கொண்டாட்டம் மற்றும் மங்கல மகிழ்ச்சி';
        case 'te': return 'విజయాల సంబరం, భాగ్యోదయం మరియు ఆనంద ఘడియలు';
        case 'ml': return 'വിജയാഘോഷവും ഭാഗ്യാനുഭവങ്ങളും നിറഞ്ഞ ആഹ്ലാദം';
        case 'sa': return 'सम्भ्रमोत्सवपूर्णं, भाग्योदयप्रदं, प्रमुदितं च मनः';
        default: return 'Celebrating milestones and auspicious luck';
      }
    case 'seeking_clarity':
      switch (lang) {
        case 'kn': return 'ಜೀವನದ ಮಹತ್ವದ ತಿರುವು, ಧರ್ಮ ಮಾರ್ಗದ ಅನ್ವೇಷಣೆ ಮತ್ತು ವಿವೇಕ';
        case 'hi': return 'जीवन के महत्वपूर्ण मोड़ पर धर्म, कर्तव्य एवं विवेक का अन्वेषण';
        case 'ta': return 'வாழ்வின் முக்கிய தருணத்தில் தர்ம நெறி மற்றும் விவேகத் தேடல்';
        case 'te': return 'జీవిత కీలక మలుపులో ధర్మం మరియు వివేకం కోసం అన్వేషణ';
        case 'ml': return 'ധർമ്മ മാർഗ്ഗവും വിവേകവും തേടുന്ന മനസ്സ്';
        case 'sa': return 'धर्ममार्गान्वेषि, विवेकप्रदं, सन्मार्गकांक्षि चित्तम्';
        default: return 'Standing at a crossroad, seeking dharma';
      }
    default:
      return '';
  }
}

// Localized Advice Description (Personalized Recommendations)
export function getLocalizedAdviceDescription(
  item: { id: string; category?: string; title?: string; description: string; badge?: string; status?: string },
  lang: SupportedLanguage = 'en'
): string {
  if (item.category === 'tarabala') {
    const isGood = item.badge?.includes('ಶುಭ') || item.badge?.includes('शुभ') || item.badge?.includes('சுப') || item.badge?.includes('Auspicious') || item.status === 'positive';
    if (isGood) {
      switch (lang) {
        case 'kn': return 'ಈ ನಕ್ಷತ್ರವು ನಿಮ್ಮ ಜನ್ಮ ನಕ್ಷತ್ರಕ್ಕೆ ಅತ್ಯಂತ ಅನುಕೂಲಕರ ತಾರಾಬಲವನ್ನು ನೀಡುತ್ತದೆ. ಸಕಲ ಮಹತ್ವದ ಕಾರ್ಯಗಳು, ಹೊಸ ಒಪ್ಪಂದಗಳು ಮತ್ತು ಪೂಜೆಗಳಿಗೆ ಶ್ರೇಷ್ಠ.';
        case 'hi': return 'यह नक्षत्र आपके जन्म नक्षत्र के लिए अतिशुभ तारा बल प्रदान करता है। महत्वपूर्ण कार्यों, नए समझौतों व पूजा-अनुष्ठान हेतु उत्तम।';
        case 'ta': return 'இந்த நட்சத்திரம் உங்கள் பிறந்த நட்சத்திரத்திற்கு சாதகமான தாரா பலனைத் தருகிறது. புதிய தொடக்கங்களுக்கு மிகவும் சிறந்தது.';
        case 'te': return 'ఈ నక్షత్రం మీ జన్మ నక్షత్రానికి అనుకూలమైన తారా బలాన్ని ప్రసాదిస్తుంది. ముఖ్యమైన పనులకు అత్యంత శ్రేయస్కరం.';
        case 'ml': return 'ഈ നക്ഷത്രം നിങ്ങളുടെ ജന്മനക്ഷത്രത്തിന് അനുകൂലമായ താരാബലം നൽകുന്നു. എല്ലാ പ്രധാന കാര്യങ്ങൾക്കും ഉത്തമം.';
        case 'sa': return 'इदं नक्षत्रं भवतो जन्मनक्षत्राय परमशुभं ताराबलं प्रयच्छति। कार्यसिद्धये सर्वथा उपयुक्तम्।';
        default: return 'This celestial star grants highly auspicious Tara Bala for your birth star. Favorable for all key beginnings and endeavors.';
      }
    } else {
      switch (lang) {
        case 'kn': return 'ಈ ದಿನ ತಾರಾಬಲದಲ್ಲಿ ಎಚ್ಚರಿಕೆ ಅಗತ್ಯವಿದೆ. ವಾದ-ವಿವಾದಗಳಿಂದ ದೂರವಿರಿ, ಹೊಸ ಸಾಲ ಅಥವಾ ಹಣಕಾಸು ಹೂಡಿಕೆ ಮಾಡಬೇಡಿ. ಶಿವನಾಮ ಅಥವಾ ಹನುಮಾನ್ ಚಾಲೀಸಾ ಪಠಿಸಿ.';
        case 'hi': return 'आज तारा बल में सावधानी अपेक्षित है। वाद-विवाद से बचें, नए निवेश या ऋण न लें। ॐ नमः शिवाय अथवा हनुमान चालीसा का पाठ करें।';
        case 'ta': return 'இன்று தாரா பலனில் எச்சரிக்கை தேவை. புதிய முதலீடுகளை தவிர்க்கவும். சிவநாமம் அல்லது அனுமன் சாலிசா பாராயணம் செய்யவும்.';
        case 'te': return 'ఈ రోజు తారా బలంలో జాగ్రత్త అవసరం. వివాదాలకు దూరంగా ఉండండి, నూతన పెట్టుబడులు పెట్టవద్దు. శివ నామస్మరణ చేయండి.';
        case 'ml': return 'ഇന്ന് താരാബലത്തിൽ ജാഗ്രത പാലിക്കുക. പുതിയ നിക്ഷേപങ്ങൾ ഒഴിവാക്കുക. ശിവനാമ ജപം നടത്തുക.';
        case 'sa': return 'अद्य ताराबले सावधानाः भवन्तु। कलहं ऋणग्रहणं च त्यजन्तु। श्रीशिवपञ्चाक्षरमन्त्रं जपं कुर्वन्तु।';
        default: return 'Caution is advised under today’s Tara Bala. Avoid disputes, large financial risks, or contentious discussions.';
      }
    }
  }

  if (item.category === 'chandrabala') {
    const isChandrashtama = item.id.includes('chandrashtama') || item.title?.toLowerCase().includes('chandrashtama') || item.badge?.includes('ಚಂದ್ರಾಷ್ಟಮ') || item.badge?.includes('चन्द्राष्टमी');
    if (isChandrashtama) {
      switch (lang) {
        case 'kn': return 'ಚಂದ್ರಾಷ್ಟಮ ಪ್ರಭಾವ: ಜನ್ಮ ರಾಶಿಯಿಂದ ಚಂದ್ರನು ೮ನೇ ಮನೆಯಲ್ಲಿ ಸಂಚರಿಸುತ್ತಿದ್ದಾನೆ. ಮನಸ್ಸಿನಲ್ಲಿ ಚಾಂಚಲ್ಯ ಅಥವಾ ಆಯಾಸ ಉಂಟಾಗಬಹುದು. ಮಹತ್ವದ ನಿರ್ಧಾರಗಳನ್ನು ಮುಂದೂಡಿ, ಶಿವಲಿಂಗಕ್ಕೆ ಕ್ಷೀರಾಭಿಷೇಕ ಮಾಡಿ.';
        case 'hi': return 'चंद्राष्टम प्रभाव: जन्म राशि से अष्टम भाव में चंद्रमा का गोचर है। मानसिक चंचलता रह सकती है। महत्वपूर्ण निर्णय टालें तथा शिवलिंग पर कच्चा दूध अर्पित करें।';
        case 'ta': return 'சந்திராஷ்டம தாக்கம்: ராசியில் இருந்து எட்டாம் இடத்தில் சந்திரன் சஞ்சரிக்கிறார். முக்கிய முடிவுகளை தள்ளிப்போடுங்கள். சிவனை வழிபடவும்.';
        case 'te': return 'చంద్రాష్టమ ప్రభావం: జన్మ రాశి నుండి 8వ ఇంట్లో చంద్రుని సంచారం. మానసిక ఒత్తిడికి లోనుకాకుండా శివారాధన చేయండి.';
        case 'ml': return 'ചന്ദ്രാഷ്ടമ ദിനം: ജന്മരാശിയിൽ നിന്ന് എട്ടാം ഭാവത്തിൽ ചന്ദ്രസഞ്ചാരം. പ്രധാന തീരുമാനങ്ങൾ മാറ്റിവെക്കുക. ശിവപൂജ നടത്തുക.';
        case 'sa': return 'चन्द्राष्टमप्रभावः: जन्मतः अष्टमभावे चन्द्रसञ्चारः। चित्तचाञ्चल्यं सम्भाव्यते। महत्त्वपूर्णनिर्णयान् परिहरन्तु, शिवपूजनं कुर्वन्तु।';
        default: return 'Chandrashtama active. Moon transits the 8th house from natal Moon. Keep mental calm and postpone contentious decisions.';
      }
    } else {
      switch (lang) {
        case 'kn': return 'ಚಂದ್ರಬಲವು ನಿಮಗೆ ಮಾನಸಿಕ ಸ್ಥೈರ್ಯ, ಉತ್ಸಾಹ ಮತ್ತು ಸಕಲ ಪ್ರಯತ್ನಗಳಲ್ಲಿ ಯಶಸ್ಸನ್ನು ಕರುಣಿಸುತ್ತದೆ.';
        case 'hi': return 'चंद्र बल आपको मानसिक शांति, उत्साह तथा समस्त प्रयासों में सफलता प्रदान करता है।';
        case 'ta': return 'சந்திர பலம் உங்களுக்கு மன அமைதி, தைரியம் மற்றும் காரிய வெற்றியைத் தருகிறது.';
        case 'te': return 'చంద్రబలం మీకు మానసిక స్థైర్యాన్ని, ఉత్సాహాన్ని మరియు సకల ప్రయత్నాలలో విజయాన్ని ప్రసాదిస్తుంది.';
        case 'ml': return 'ചന്ദ്രബലം മനസ്സിന് സന്തോഷവും ധൈര്യവും എല്ലാ കാര്യങ്ങളിലും വിജയവും നൽകുന്നു.';
        case 'sa': return 'चन्द्रबलं भवते मनोधैर्यम् उत्साहं सर्वप्रयत्नेषु सिद्धिं च प्रयच्छति।';
        default: return 'Favorable Chandra Bala bestows mental clarity, courage, and auspicious results for your undertakings.';
      }
    }
  }

  if (item.category === 'kuladevata' || item.id === 'item_kuladevata') {
    switch (lang) {
      case 'kn': return 'ಮನೆಯ ಈಶಾನ್ಯ ಮೂಲೆಯಲ್ಲಿ ತುಪ್ಪದ ದೀಪ ಹಚ್ಚಿ ನಿಮ್ಮ ಕುಲದೇವತೆ / ಮನೆ ದೇವರನ್ನು ಭಕ್ತಿಯಿಂದ ಪ್ರಾರ್ಥಿಸಿ. ಕುಟುಂಬದಲ್ಲಿ ಸುಖ, ಶಾಂತಿ ಹಾಗೂ ಸಮೃದ್ಧಿಗಾಗಿ ಬೇಡಿಕೊಳ್ಳಿ.';
      case 'hi': return 'घर के ईशान कोण में शुद्ध घी का दीपक जलाकर कुलदेवता की अर्चना करें। पारिवारिक सुख-शांति एवं संतति रक्षा की प्रार्थना करें।';
      case 'ta': return 'வீட்டின் ஈசான்ய மூலையில் நெய் தீபம் ஏற்றி குலதெய்வத்தை வழிபடவும். குடும்ப அமைதியும் நல்வாழ்வும் பெற பிரார்த்திக்கவும்.';
      case 'te': return 'ఇంటి ఈశాన్య మూలలో నేతి దీపం వెలిగించి మీ కులదేవతను భక్తితో ప్రార్థించండి. కుటుంబ శాంతిని కోరుకోండి.';
      case 'ml': return 'ഭവനത്തിന്റെ ഈശാന കോണിൽ നെയ്യ് വിളക്ക് കൊളുത്തി കുലദേവതയെ ഭക്തിപൂർവ്വം പ്രാർത്ഥിക്കുക.';
      case 'sa': return 'गृहस्यैशानकोणे घृतदीपं प्रज्वाल्य कुलदेवतां सद्भक्त्या प्रार्थयन्तु। पारिवारिकसुखशान्तये प्रार्थयन्तु।';
      default: return 'Light a ghee lamp in the Ishanya (North-East) corner and offer prayers to your ancestral protector deity for peace and harmony.';
    }
  }

  if (item.category === 'role_focus' || item.id === 'item_role_focus') {
    const textToCheck = `${item.title || ''} ${item.badge || ''} ${item.description || ''}`.toLowerCase();
    if (textToCheck.includes('commerce') || textToCheck.includes('business') || textToCheck.includes('ವ್ಯಾಪಾರ') || textToCheck.includes('व्यापार')) {
      switch (lang) {
        case 'kn': return 'ಲಾಭ ಮತ್ತು ಅಮೃತ ಚೋಘಡಿಯಾಗಳಲ್ಲಿ ಪ್ರಮುಖ ಒಪ್ಪಂದ, ವ್ಯವಹಾರ ಮಾತುಕತೆ ಮತ್ತು ಹೂಡಿಕೆಗಳನ್ನು ನಡೆಸಿ. ರಾಹುಕಾಲದಲ್ಲಿ ಹೊಸ ಜವಾಬ್ದಾರಿ ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ.';
        case 'hi': return 'लाभ एवं अमृत चौघड़िया में महत्वपूर्ण अनुबंध, व्यापार वार्ता एवं वित्तीय निर्णय लें। राहुकाल में नए समझौतों से बचें।';
        case 'ta': return 'லாப மற்றும் அமிர்த சௌகடியா நேரங்களில் முக்கிய ஒப்பந்தங்கள் மற்றும் வணிக முடிவுகளை எடுக்கவும். இராகு காலத்தில் தவிர்க்கவும்.';
        case 'te': return 'లాభ మరియు అమృత చౌఘడియా వేళలలో ముఖ్యమైన ఒప్పందాలు మరియు వ్యాపార నిర్ణయాలు తీసుకోండి. రాహుకాలంలో జాగ్రత్త వహించండి.';
        case 'ml': return 'ലാഭ, അമൃത ചോഘടിയ സമയത്ത് പ്രധാന കരാറുകളും ബിസിനസ്സ് തീരുമാനങ്ങളും എടുക്കുക. രാഹുകാലം ഒഴിവാക്കുക.';
        case 'sa': return 'लाभाऽमृतवेलासु प्रधानव्यापारसन्धयः कर्तव्याः। राहुकालवेलायां नूतनोद्यमाः वर्जनीयाः।';
        default: return 'Conduct crucial trade negotiations and financial agreements during Shubha/Amrit Choghadiya. Avoid Rahu Kalam.';
      }
    }
    if (textToCheck.includes('matrimonial') || textToCheck.includes('ceremony') || textToCheck.includes('marriage') || textToCheck.includes('ವಿವಾಹ') || textToCheck.includes('विवाह')) {
      switch (lang) {
        case 'kn': return 'ವಿವಾಹ ಮಾತುಕತೆ, ವಧು-ವರ ಹೊಂದಾಣಿಕೆ ಹಾಗೂ ಆಭರಣ-ವಸ್ತ್ರ ಖರೀದಿಗೆ ಇಂದು ಶುಭ ದಿನ. ನಿಗದಿತ ಶುಭ ಮುಹೂರ್ತದಲ್ಲಿ ಮುನ್ನಡೆಯಿರಿ.';
        case 'hi': return 'विवाह चर्चा, कुंडली मिलान एवं मांगलिक वस्त्र-आभूषण क्रय हेतु शुभ समय। प्रशस्त लग्न मुहूर्त में आगे बढ़ें।';
        case 'ta': return 'திருமண பேச்சுவார்த்தை, வரன் பொருத்தம் மற்றும் மங்களகரமான நகைகள் வாங்க உகந்த நாள்.';
        case 'te': return 'వివాహ సంబంధాలు, జాతక పొందిక మరియు శుభ వస్త్రాలు, ఆభరణాల కొనుగోలుకు అనుకూలమైన రోజు.';
        case 'ml': return 'വിവാഹ ആലോചനകൾ, പൊരുത്തം നോക്കൽ, മംഗള വസ്ത്രങ്ങൾ വാങ്ങൽ എന്നിവയ്ക്ക് ഉത്തമ ദിനം.';
        case 'sa': return 'विवाहवार्तायै वरवधूमैत्र्यै मङ्गलवस्त्राभरणक्रयणाय च प्रशस्तः समयः।';
        default: return 'Favorable period for wedding preparations, jewelry shopping, and matrimonial consultations.';
      }
    }
    if (textToCheck.includes('study') || textToCheck.includes('student') || textToCheck.includes('knowledge') || textToCheck.includes('ಅಧ್ಯಯನ') || textToCheck.includes('अध्ययन')) {
      switch (lang) {
        case 'kn': return 'ಬ್ರಾಹ್ಮೀ ಮುಹೂರ್ತದಲ್ಲಿ ಅಧ್ಯಯನ ಮತ್ತು ಪರೀಕ್ಷಾ ಪುನರಾವರ್ತನೆ ನಡೆಸಿ. ಜ್ಞಾನ ವೃದ್ಧಿಗೆ ಗಾಯತ್ರೀ ಮಂತ್ರ ಅಥವಾ ಸರಸ್ವತೀ ಸ್ತೋತ್ರ ಪಠಿಸಿ.';
        case 'hi': return 'ब्रह्म मुहूर्त में अध्ययन एवं अभ्यास करें। मेधा शक्ति व एकाग्रता हेतु गायत्री मंत्र अथवा सरस्वती स्तोत्र जपें।';
        case 'ta': return 'பிரம்ம முகூர்த்தத்தில் படித்து பயிற்சி செய்யவும். சரஸ்வதி அருள் மற்றும் ஞாபக சக்திக்கு காயத்ரி மந்திரம் சொல்லவும்.';
        case 'te': return 'బ్రాహ్మీ ముహూర్తంలో చదువు మరియు పునశ్చరణ చేయండి. ఏకాగ్రత కోసం గాయత్రీ మంత్రం లేదా సరస్వతీ స్తోత్రం పఠించండి.';
        case 'ml': return 'ബ്രഹ്മ മുഹൂർത്തത്തിൽ പഠനവും റിവിഷനും നടത്തുക. ഏകാഗ്രതയ്ക്കായി സരസ്വതീ സ്തോത്രം ജപിക്കുക.';
        case 'sa': return 'ब्राह्मे मुहूर्ते विद्याभ्यासं कुर्वन्तु। मेधासंवर्धनाय श्रीगायत्रीमन्त्रं सरस्वतीस्तोत्रं च जपन्तु।';
        default: return 'Utilize Brahma Muhurta for focused study and revision. Chant the sacred Gayatri Mantra for clarity.';
      }
    }
    if (textToCheck.includes('agriculture') || textToCheck.includes('seeding') || textToCheck.includes('farm') || textToCheck.includes('ಕೃಷಿ') || textToCheck.includes('कृषि')) {
      switch (lang) {
        case 'kn': return 'ಬೆಳಗಿನ ಶುಭ ಚೋಘಡಿಯಾದಲ್ಲಿ ಕೃಷಿ ಕೆಲಸ, ಬಿತ್ತನೆ ಅಥವಾ ನೀರಾವರಿ ಆರಂಭಿಸಿ. ಯಮಗಂಡ ಕಾಲದಲ್ಲಿ ಕೃಷಿ ಆರಂಭಿಸುವುದನ್ನು ತಪ್ಪಿಸಿ.';
        case 'hi': return 'प्रातःकालीन शुभ चौघड़िया में बुवाई, जुताई अथवा सिंचाई का कार्य करें। यमगंड काल में नया कार्य न करें।';
        case 'ta': return 'காலை சுப சௌகடியாவில் விதைத்தல் அல்லது விவசாயப் பணிகளைத் தொடங்குங்கள். எமகண்ட நேரத்தை தவிர்க்கவும்.';
        case 'te': return 'ఉదయం శుభ చౌఘడియాలో విత్తనాలు నాటడం లేదా వ్యవసాయ పనులు ప్రారంభించండి. యమగండంలో ప్రారంభించవద్దు.';
        case 'ml': return 'പ്രഭാത ശുഭ ചോഘടിയയിൽ വിത്തുവിതയ്ക്കലും കൃഷിപ്പണികളും തുടങ്ങുക. യമഗണ്ഡ സമയം ഒഴിവാക്കുക.';
        case 'sa': return 'प्रातः शुभचौघडियावेलायां कृषिबीजारोपणं जलसिञ्चनं च कुर्वन्तु। यमगण्डवेलायां परिहरन्तु।';
        default: return 'Commence seeding and field operations during early Shubha Choghadiya. Avoid Yamaganda.';
      }
    }
    if (textToCheck.includes('puja') || textToCheck.includes('ritual') || textToCheck.includes('priest') || textToCheck.includes('ಪುರೋಹಿತ') || textToCheck.includes('पूजा')) {
      switch (lang) {
        case 'kn': return 'ಸೂರ್ಯೋದಯ ಮತ್ತು ಸೂರ್ಯಾಸ್ತ ಸಮಯದಲ್ಲಿ ಸಂಧ್ಯಾವಂದನೆ ಪೂರೈಸಿ. ಅಭಿಜಿತ್ ಮುಹೂರ್ತದಲ್ಲಿ ಯಜ್ಞ-ಹೋಮ ಅಥವಾ ದೇವತಾರ್ಚನೆ ನಡೆಸಿ.';
        case 'hi': return 'सूर्योदय व सूर्यास्त वेला में त्रिकाल संध्यावंदन पूर्ण करें। अभिजित मुहूर्त में देवाराधन एवं संकल्प लें।';
        case 'ta': return 'சூரியோதய மற்றும் சூரிய அஸ்தமனத்தில் சந்தியாவந்தனம் செய்து, அபிஜித் முகூர்த்தத்தில் பூஜா சங்கல்பம் செய்யவும்.';
        case 'te': return 'సూర్యోదయ, సూర్యాస్తమయ సమయాలలో సంధ్యావందనం పూర్తి చేసి, అభిజిత్ ముహూర్తంలో సంకల్పం చేయండి.';
        case 'ml': return 'സന്ധ്യാവന്ദനം യഥാസമയം നിർവഹിക്കുക. അഭിജിത്ത് മുഹൂർത്തത്തിൽ ദേവാരാധന നടത്തുക.';
        case 'sa': return 'सूर्योदये सूर्यास्ते च सन्ध्यावन्दनं कुर्वन्तु। अभिजित्मुहूर्ते देवपूजां सङ्कल्पं च सम्पादयन्तु।';
        default: return 'Observe Sandhyavandana at sandhya timings and plan major pujas during Abhijit Muhurta.';
      }
    }
    if (textToCheck.includes('temple') || textToCheck.includes('elder') || textToCheck.includes('devotion') || textToCheck.includes('ಹಿರಿಯರು') || textToCheck.includes('ज्येष्ठ')) {
      switch (lang) {
        case 'kn': return 'ಗೋಧೂಳಿ ಮುಹೂರ್ತದಲ್ಲಿ ಹತ್ತಿರದ ದೇವಾಲಯಕ್ಕೆ ಭೇಟಿ ನೀಡಿ ತುಳಸಿ ಅರ್ಪಿಸಿ. ಸಾತ್ತ್ವಿಕ ಆಹಾರ ಸೇವಿಸಿ ಆರೋಗ್ಯದ ಕಡೆ ಗಮನವಿಡಿ.';
        case 'hi': return 'गोधूलि मुहूर्त में मंदिर दर्शन करें एवं दीपक प्रज्वलित करें। सात्विक आहार लें तथा स्वास्थ्य का ध्यान रखें।';
        case 'ta': return 'கோதூளி முகூர்த்தத்தில் கோவில் தரிசனம் செய்து நெய் தீபம் ஏற்றவும். எளிய சாத்விக உணவு உட்கொள்ளவும்.';
        case 'te': return 'గోధూళి ముహూర్తంలో ఆలయ దర్శనం చేసుకుని దీపారాధన చేయండి. సాత్విక ఆహారం తీసుకుని ఆరోగ్యం కాపాడుకోండి.';
        case 'ml': return 'സന്ധ്യാസമയത്ത് ക്ഷേത്ര ദർശനം നടത്തുക. സാത്വിക ഭക്ഷണം കഴിച്ച് ആരോഗ്യം സംരക്ഷിക്കുക.';
        case 'sa': return 'गोधूलिमुहूर्ते मन्दिरदर्शनं कृत्वा दीपं प्रज्वालयन्तु। सात्त्विकाहारं स्वीकृत्य स्वास्थ्यं रक्षन्तु।';
        default: return 'Visit local temples during Godhuli Muhurta and partake in sattvic nourishment.';
      }
    }
    // Default general role advice
    switch (lang) {
      case 'kn': return 'ಮುಂಜಾನೆ ಸೂರ್ಯ ದೇವರಿಗೆ ಅರ್ಘ್ಯ ಅರ್ಪಿಸಿ ಇಷ್ಟದೇವತೆಯನ್ನು ಆರಾಧಿಸಿ. ಸಕಾರಾತ್ಮಕ ಶಕ್ತಿಯೊಂದಿಗೆ ದಿನದ ಕಾರ್ಯಗಳನ್ನು ಪ್ರಾರಂಭಿಸಿ.';
      case 'hi': return 'प्रातःकाल सूर्य देव को अर्घ्य दें तथा इष्टदेव की उपासना करें। सकारात्मक ऊर्जा के साथ दिन प्रारंभ करें।';
      case 'ta': return 'காலையில் சூரிய தேவருக்கு அர்க்கியம் செலுத்தி இஷ்டதெய்வத்தை வழிபடவும்.';
      case 'te': return 'ఉదయాన్నే సూర్య భగవానునికి అర్ఘ్యం సమర్పించి ఇష్టదైవాన్ని పూజించండి. సకల శుభాలు కలుగుతాయి.';
      case 'ml': return 'പ്രഭാതത്തിൽ സൂര്യന് അർഘ്യം സമർപ്പിച്ച് ഇഷ്ടദേവനെ പ്രാർത്ഥിക്കുക.';
      case 'sa': return 'प्रातःकाले सूर्यदेवाय अर्घ्यं समर्प्य इष्टदेवम् आराधयन्तु।';
      default: return 'Begin the day with peaceful devotion and maintain a calm, purposeful pace.';
    }
  }

  if (lang === 'en') return item.description;

  const descLower = item.description.toLowerCase();

  if (descLower.includes('worship') || descLower.includes('satyanarayana') || descLower.includes('surya deva')) {
    switch (lang) {
      case 'kn': return 'ಮುಂಜಾನೆ ಸೂರ್ಯ ದೇವರಿಗೆ ಅರ್ಘ್ಯ ಅರ್ಪಿಸಿ ಇಷ್ಟದೇವತೆಯನ್ನು ಆರಾಧಿಸಿ. ಸಕಾರಾತ್ಮಕ ಶಕ್ತಿಯೊಂದಿಗೆ ದಿನದ ಕಾರ್ಯಗಳನ್ನು ಪ್ರಾರಂಭಿಸಿ.';
      case 'hi': return 'प्रातःकाल सूर्य देव को अर्घ्य दें तथा इष्टदेव की उपासना करें। सकारात्मक ऊर्जा के साथ दिन प्रारंभ करें।';
      case 'ta': return 'காலையில் சூரிய தேவருக்கு அர்க்கியம் செலுத்தி இஷ்டதெய்வத்தை வழிபடவும்.';
      case 'te': return 'ఉదయాన్నే సూర్య భగవానునికి అర్ఘ్యం సమర్పించి ఇష్టదైవాన్ని పూజించండి.';
      case 'ml': return 'പ്രഭാതത്തിൽ സൂര്യന് അർഘ്യം സമർപ്പിച്ച് ഇഷ്ടദേവനെ പ്രാർത്ഥിക്കുക.';
      case 'sa': return 'प्रातःकाले सूर्यदेवाय अर्घ्यं समर्प्य इष्टदेवम् आराधयन्तु।';
      default: return item.description;
    }
  }

  if (descLower.includes('light a ghee lamp') || descLower.includes('protector deity') || descLower.includes('venkateshwara') || descLower.includes('ishanya')) {
    switch (lang) {
      case 'kn': return 'ಮನೆಯ ಈಶಾನ್ಯ ಮೂಲೆಯಲ್ಲಿ ತುಪ್ಪದ ದೀಪ ಹಚ್ಚಿ ನಿಮ್ಮ ಕುಲದೇವತೆ ಶ್ರೀ ವೆಂಕಟೇಶ್ವರ ಸ್ವಾಮಿ ಅವರನ್ನು ಭಕ್ತಿಯಿಂದ ಪ್ರಾರ್ಥಿಸಿ. ಕುಟುಂಬದಲ್ಲಿ ಸುಖ, ಶಾಂತಿ ಹಾಗೂ ಸಮೃದ್ಧಿಗಾಗಿ ಬೇಡಿಕೊಳ್ಳಿ.';
      case 'hi': return 'घर के ईशान कोण में शुद्ध घी का दीपक जलाकर कुलदेवता की अर्चना करें। पारिवारिक सुख-शांति एवं संतति रक्षा की प्रार्थना करें।';
      case 'ta': return 'வீட்டின் ஈசான்ய மூலையில் நெய் தீபம் ஏற்றி குலதெய்வத்தை வழிபடவும். குடும்ப அமைதியும் நல்வாழ்வும் பெற பிரார்த்திக்கவும்.';
      case 'te': return 'ఇంటి ఈశాన్య మూలలో నేతి దీపం వెలిగించి మీ కులదేవతను భక్తితో ప్రార్థించండి. కుటుంబ శాంతిని కోరుకోండి.';
      case 'ml': return 'ഭവനത്തിന്റെ ഈശാന കോണിൽ നെയ്യ് വിളക്ക് കൊളുത്തി കുലദേവതയെ ഭക്തിപൂർവ്വം പ്രാർത്ഥിക്കുക.';
      case 'sa': return 'गृहस्यैशानकोणे घृतदीपं प्रज्वाल्य कुलदेवतां सद्भक्त्या प्रार्थयन्तु।';
      default: return item.description;
    }
  }

  if (descLower.includes('day rating') || descLower.includes('signing window') || descLower.includes('rahu kalam')) {
    switch (lang) {
      case 'kn': return 'ಲಾಭ ಮತ್ತು ಅಮೃತ ಚೋಘಡಿಯಾಗಳಲ್ಲಿ ಪ್ರಮುಖ ಒಪ್ಪಂದ, ವ್ಯವಹಾರ ಮಾತುಕತೆ ಮತ್ತು ಹೂಡಿಕೆಗಳನ್ನು ನಡೆಸಿ. ರಾಹುಕಾಲದಲ್ಲಿ ಹೊಸ ಜವಾಬ್ದಾರಿ ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ.';
      case 'hi': return 'लाभ एवं अमृत चौघड़िया में महत्वपूर्ण अनुबंध, व्यापार वार्ता एवं वित्तीय निर्णय लें। राहुकाल में नए समझौतों से बचें।';
      case 'ta': return 'லாப மற்றும் அமிர்த சௌகடியா நேரங்களில் முக்கிய ஒப்பந்தங்கள் மற்றும் வணிக முடிவுகளை எடுக்கவும். இராகு காலத்தில் தவிர்க்கவும்.';
      case 'te': return 'లాభ మరియు అమృత చౌఘడియా వేళలలో ముఖ్యమైన ఒప్పందాలు మరియు వ్యాపార నిర్ణయాలు తీసుకోండి. రాహుకాలంలో జాగ్రత్త వహించండి.';
      case 'ml': return 'ലാഭ, അമൃത ചോഘടിയ സമയത്ത് പ്രധാന കരാറുകളും ബിസിനസ്സ് തീരുമാനങ്ങളും എടുക്കുക. രാഹുകാലം ഒഴിവാക്കുക.';
      case 'sa': return 'लाभाऽमृतवेलासु प्रधानव्यापारसन्धयः कर्तव्याः। राहुकालवेलायां नूतनोद्यमाः वर्जनीयाः।';
      default: return item.description;
    }
  }

  // Final check to catch any leftover English advice description
  if (/[a-zA-Z]{3,}/.test(item.description)) {
    switch (lang) {
      case 'kn': return 'ದಿನದ ಶುಭ ಕಾಲಾವಧಿಯನ್ನು ಸದ್ವಿನಿಯೋಗಪಡಿಸಿಕೊಂಡು ಇಷ್ಟದೇವತಾ ಪ್ರಾರ್ಥನೆಯೊಂದಿಗೆ ಮುನ್ನಡೆಯಿರಿ.';
      case 'hi': return 'दिन के शुभ मुहूर्त का सदुपयोग कर इष्टदेव की प्रार्थना के साथ अग्रसर हों।';
      case 'ta': return 'சுப நேரத்தைப் பயன்படுத்தி இறை வழிபாட்டுடன் நாளைத் தொடங்குங்கள்.';
      case 'te': return 'శుభ ఘడియలను సద్వినియోగం చేసుకుంటూ దైవ ప్రార్థనతో ముందడుగు వేయండి.';
      case 'ml': return 'ശുഭ സമയം പ്രയോജനപ്പെടുത്തി പ്രാർത്ഥനയോടെ മുന്നോട്ട് പോകുക.';
      case 'sa': return 'शुभकालस्य सदुपयोगं कृत्वा इष्टदेवप्रार्थनया सह अग्रेसराः भवन्तु।';
      default: return item.description;
    }
  }

  return item.description;
}

// Localized Advice Titles
export function getLocalizedAdviceTitle(
  item: { id: string; category?: string; title?: string; kannadaTitle?: string },
  lang: SupportedLanguage = 'en'
): string {
  const tStr = `${item.title || ''} ${item.kannadaTitle || ''}`;

  if (item.category === 'tarabala') {
    // Determine Tara number
    let taraNum = 0;
    if (tStr.includes('Janma') || tStr.includes('ಜನ್ಮ') || tStr.includes('जन्म') || tStr.includes('ஜன்ம')) taraNum = 1;
    else if (tStr.includes('Sampat') || tStr.includes('ಸಂಪತ್') || tStr.includes('संपत') || tStr.includes('சம்பத்')) taraNum = 2;
    else if (tStr.includes('Vipat') || tStr.includes('ವಿಪತ್') || tStr.includes('विपत') || tStr.includes('விபத்')) taraNum = 3;
    else if (tStr.includes('Kshema') || tStr.includes('ಕ್ಷೇಮ') || tStr.includes('क्षेम') || tStr.includes('க்ஷேம')) taraNum = 4;
    else if (tStr.includes('Pratyak') || tStr.includes('ಪ್ರತ್ಯಕ್') || tStr.includes('प्रत्यक') || tStr.includes('பிரத்யக்')) taraNum = 5;
    else if (tStr.includes('Sadhaka') || tStr.includes('ಸಾಧಕ') || tStr.includes('साधक') || tStr.includes('சாதக')) taraNum = 6;
    else if (tStr.includes('Naidhana') || tStr.includes('ನೈಧನ') || tStr.includes('ವಧ') || tStr.includes('नैधन')) taraNum = 7;
    else if (tStr.includes('Parama') || tStr.includes('ಪರಮ') || tStr.includes('परम')) taraNum = 9;
    else if (tStr.includes('Mitra') || tStr.includes('ಮಿತ್ರ') || tStr.includes('मित्र')) taraNum = 8;

    const taraMap: Record<number, Record<SupportedLanguage, string>> = {
      1: { kn: 'ಜನ್ಮ ತಾರೆ (ಸಾಮಾನ್ಯ)', hi: 'जन्म तारा (मध्यम)', ta: 'ஜன்ம தாரை (நடுத்தரம்)', te: 'జన్మ తార (మధ్యమం)', ml: 'ജന്മ താര (സാധാരണം)', sa: 'जन्म तारा (मध्यमम्)', en: 'Janma Tara (Moderate)' },
      2: { kn: 'ಸಂಪತ್ ತಾರೆ (ಉತ್ತಮ - ಅತ್ಯಂತ ಶುಭ)', hi: 'संपत तारा (उत्तम - परम शुभ)', ta: 'சம்பத் தாரை (உத்தம் - மங்கலகரம்)', te: 'సంపత్ తార (ఉత్తమం - పరమ శుభం)', ml: 'സമ്പത് താര (ഉത്തമം)', sa: 'सम्पत् तारा (उत्तमम् - परमशुभम्)', en: 'Sampat Tara (Highly Auspicious)' },
      3: { kn: 'ವಿಪತ್ ತಾರೆ (ಎಚ್ಚರಿಕೆ - ವರ್ಜ್ಯ)', hi: 'विपत तारा (सावधानी - वर्ज्य)', ta: 'விபத் தாரை (எச்சரிக்கை)', te: 'విపత్ తార (హెచ్చరిక - వర్జ్యం)', ml: 'വിപത് താര (ജാഗ്രത)', sa: 'विपत तारा (सावधानता - वर्ज्यम्)', en: 'Vipat Tara (Caution/Remedy)' },
      4: { kn: 'ಕ್ಷೇಮ ತಾರೆ (ಉತ್ತಮ - ಅತ್ಯಂತ ಶುಭ)', hi: 'क्षेम तारा (उत्तम - परम शुभ)', ta: 'க்ஷேம தாரை (உத்தம் - மங்கலகரம்)', te: 'క్షేమ తార (ఉత్తమం - పరమ శుభం)', ml: 'ക്ഷേമ താര (ഉത്തമം)', sa: 'क्षेम तारा (उत्तमम् - परमशुभम्)', en: 'Kshema Tara (Highly Auspicious)' },
      5: { kn: 'ಪ್ರತ್ಯಕ್ ತಾರೆ (ಎಚ್ಚರಿಕೆ)', hi: 'प्रत्यक तारा (सावधानी)', ta: 'பிரத்யக் தாரை (எச்சரிக்கை)', te: 'ప్రత్యక్ తార (హెచ్చరిక)', ml: 'പ്രത്യക് താര (ജാഗ്രത)', sa: 'प्रत्यक् तारा (सावधानता)', en: 'Pratyak Tara (Caution/Remedy)' },
      6: { kn: 'ಸಾಧಕ ತಾರೆ (ಉತ್ತಮ - ಅತ್ಯಂತ ಶುಭ)', hi: 'साधक तारा (उत्तम - कार्यसिद्धि)', ta: 'சாதக தாரை (உத்தம் - வெற்றி)', te: 'సాధక తార (ఉత్తమం - కార్యసిద్ధి)', ml: 'സാധക താര (ഉത്തമം)', sa: 'साधक तारा (उत्तमम् - कार्यसिद्धिः)', en: 'Sadhaka Tara (Highly Auspicious)' },
      7: { kn: 'ನೈಧನ ತಾರೆ (ಎಚ್ಚರಿಕೆ - ವರ್ಜ್ಯ)', hi: 'नैधन तारा (सावधानी - वर्ज्य)', ta: 'நைதன தாரை (எச்சரிக்கை)', te: 'నైధన తార (హెచ్చరిక - వర్జ్యం)', ml: 'നൈധന താര (ജാഗ്രത)', sa: 'नैधन तारा (सावधानता - वर्ज्यम्)', en: 'Naidhana Tara (Caution/Remedy)' },
      8: { kn: 'ಮಿತ್ರ ತಾರೆ (ಉತ್ತಮ - ಅತ್ಯಂತ ಶುಭ)', hi: 'मित्र तारा (उत्तम - सौहार्द)', ta: 'மித்ர தாரை (உத்தம்)', te: 'మిత్ర తార (ఉత్తమం)', ml: 'മിത്ര താര (ഉത്തമം)', sa: 'मित्र तारा (उत्तमम्)', en: 'Mitra Tara (Highly Auspicious)' },
      9: { kn: 'ಪರಮ ಮಿತ್ರ ತಾರೆ (ಉತ್ತಮ - ಅತ್ಯಂತ ಶುಭ)', hi: 'परम मित्र तारा (उत्तम - दिव्य कृपा)', ta: 'பரம மித்ர தாரை (உத்தம்)', te: 'పరమ మిత్ర తార (ఉత్తమం)', ml: 'പരമ മിത്ര താര (ഉത്തമം)', sa: 'परममित्रतारा (उत्तमम् - दिव्यकृपा)', en: 'Parama Mitra Tara (Supreme Blessings)' },
    };

    if (taraNum > 0 && taraMap[taraNum]) {
      return taraMap[taraNum][lang] || taraMap[taraNum]['en'];
    }

    switch (lang) {
      case 'kn': return 'ತಾರಾಬಲ ಅನುಕೂಲತೆ';
      case 'hi': return 'तारा बल अनुकूलता';
      case 'ta': return 'தாரா பல அனுகூலம்';
      case 'te': return 'తారా బల అనుకూలత';
      case 'ml': return 'താരാബല ഫലം';
      case 'sa': return 'ताराबलानुकूलता';
      default: return 'Tara Bala Guidance';
    }
  }

  if (item.category === 'chandrabala') {
    if (tStr.toLowerCase().includes('chandrashtama') || tStr.includes('ಚಂದ್ರಾಷ್ಟಮ') || tStr.includes('चन्द्राष्टमी') || item.id.includes('chandrashtama')) {
      switch (lang) {
        case 'kn': return 'ಚಂದ್ರಾಷ್ಟಮ ಎಚ್ಚರಿಕೆ';
        case 'hi': return 'चन्द्राष्टमी सावधानी';
        case 'ta': return 'சந்திராஷ்டம எச்சரிக்கை';
        case 'te': return 'చంద్రాష్టమ హెచ్చరిక';
        case 'ml': return 'ചന്ദ്രാഷ്ടമ ജാഗ്രത';
        case 'sa': return 'चन्द्राष्टमसचेतना';
        default: return 'Chandrashtama Caution';
      }
    }
    // Extract house number if present
    const match = tStr.match(/(\d+)/);
    const houseNum = match ? match[1] : '';
    switch (lang) {
      case 'kn': return houseNum ? `ಚಂದ್ರ ಬಲ: ${houseNum}ನೇ ಸ್ಥಾನ` : 'ಚಂದ್ರ ಬಲ ಸ್ಥಿತಿ';
      case 'hi': return houseNum ? `चंद्र बल: ${houseNum}वां भाव` : 'चंद्र बल स्थिति';
      case 'ta': return houseNum ? `சந்திர பலம்: ${houseNum}வது வீடு` : 'சந்திர பல நிலை';
      case 'te': return houseNum ? `చంద్ర బలం: ${houseNum}వ ఇల్లు` : 'చంద్ర బల దృష్టి';
      case 'ml': return houseNum ? `ചന്ദ്രബലം: ${houseNum}-ാം ഭാവം` : 'ചന്ദ്രബല ദർശനം';
      case 'sa': return houseNum ? `चन्द्रबलम्: ${houseNum}मं स्थानम्` : 'चन्द्रबलविचारः';
      default: return houseNum ? `Chandra Bala: ${houseNum}th House` : 'Chandra Bala Status';
    }
  }

  if (item.category === 'kuladevata' || item.id === 'item_kuladevata') {
    const deityRaw = tStr.replace(/Dedicated Upasana to|ಕುಲದೇವತಾ ಪ್ರಾರ್ಥನೆ:|कुलदेवता उपासना:|குலதெய்வ வழிபாடு:|కులదేవత పూజ:|കുലദേവതാ പ്രാർത്ഥന:|कुलदेवताप्रार्थना:/gi, '').trim();
    const locDeity = getLocalizedDeityName(deityRaw || 'Lord Venkateshwara', lang);
    switch (lang) {
      case 'kn': return `ಕುಲದೇವತಾ ಪ್ರಾರ್ಥನೆ: ${locDeity}`;
      case 'hi': return `कुलदेवता उपासना: ${locDeity}`;
      case 'ta': return `குலதெய்வ வழிபாடு: ${locDeity}`;
      case 'te': return `కులదేవత పూజ: ${locDeity}`;
      case 'ml': return `കുലദേവതാ പ്രാർത്ഥന: ${locDeity}`;
      case 'sa': return `कुलदेवताप्रार्थना: ${locDeity}`;
      default: return `Dedicated Upasana: ${locDeity}`;
    }
  }

  if (item.category === 'role_focus' || item.id === 'item_role_focus') {
    const lStr = tStr.toLowerCase();
    if (lStr.includes('commerce') || lStr.includes('business') || lStr.includes('ವ್ಯಾಪಾರ') || lStr.includes('व्यापार')) {
      switch (lang) {
        case 'kn': return 'ವ್ಯಾಪಾರ & ಒಪ್ಪಂದ ಕಾರ್ಯತಂತ್ರ';
        case 'hi': return 'व्यापार एवं अनुबंध रणनीति';
        case 'ta': return 'வணிக மற்றும் ஒப்பந்த உத்தி';
        case 'te': return 'వ్యాపార & ఒప్పంద వ్యూహం';
        case 'ml': return 'ബിസിനസ്സ്, കരാർ തന്ത്രം';
        case 'sa': return 'वाणिज्यसन्धिरणीतिः';
        default: return 'Commerce & Contract Strategy';
      }
    }
    if (lStr.includes('matrimonial') || lStr.includes('ceremony') || lStr.includes('marriage') || lStr.includes('ವಿವಾಹ') || lStr.includes('विवाह')) {
      switch (lang) {
        case 'kn': return 'ವಿವಾಹ & ಸಮಾರಂಭ ಮುಹೂರ್ತ';
        case 'hi': return 'विवाह एवं संस्कार अनुकूलता';
        case 'ta': return 'திருமண மற்றும் சுப முகூர்த்தம்';
        case 'te': return 'వివాహ మరియు శుభ ముహూర్తం';
        case 'ml': return 'വിവാഹ, ശുഭ മുഹൂർത്തം';
        case 'sa': return 'विवाहसंस्कारमुहूर्तः';
        default: return 'Matrimonial & Ceremony Window';
      }
    }
    if (lStr.includes('study') || lStr.includes('student') || lStr.includes('knowledge') || lStr.includes('ಅಧ್ಯಯನ') || lStr.includes('अध्ययन')) {
      switch (lang) {
        case 'kn': return 'ಅಧ್ಯಯನ & ಜ್ಞಾನ ವೃದ್ಧಿ';
        case 'hi': return 'अध्ययन एवं ज्ञान संवर्धन';
        case 'ta': return 'படிப்பு மற்றும் கல்வி மேம்பாடு';
        case 'te': return 'అధ్యయనం & జ్ఞానాభివృద్ధి';
        case 'ml': return 'പഠനവും ജ്ഞാന വർദ്ധനവും';
        case 'sa': return 'अध्ययनं ज्ञानसंवर्धनं च';
        default: return 'Study, Focus & Knowledge';
      }
    }
    if (lStr.includes('agriculture') || lStr.includes('farmer') || lStr.includes('ಕೃಷಿ') || lStr.includes('कृषि')) {
      switch (lang) {
        case 'kn': return 'ಕೃಷಿ & ಬಿತ್ತನೆ ಮುಹೂರ್ತ';
        case 'hi': return 'कृषि एवं बीजारोपण मुहूर्त';
        case 'ta': return 'விவசாய மற்றும் விதைப்பு நேரம்';
        case 'te': return 'వ్యవసాయ & విత్తనాల ముహూర్తం';
        case 'ml': return 'കൃഷി, വിത്തുവിതയ്ക്കൽ മുഹൂർത്തം';
        case 'sa': return 'कृषिबीजारोपणमुहूर्तः';
        default: return 'Agriculture & Seeding Window';
      }
    }
    if (lStr.includes('priest') || lStr.includes('puja') || lStr.includes('ritual') || lStr.includes('ಪುರೋಹಿತ') || lStr.includes('पूजा')) {
      switch (lang) {
        case 'kn': return 'ವೈದಿಕ ಪೂಜೆ & ಸಂಧ್ಯಾವಂದನೆ';
        case 'hi': return 'वैदिक पूजा एवं संध्यावंदन';
        case 'ta': return 'வேத பூஜை & சந்தியாவந்தனம்';
        case 'te': return 'వైదిక పూజ & సంధ్యావందనం';
        case 'ml': return 'വൈദിക പൂജയും സന്ധ്യാവന്ദനവും';
        case 'sa': return 'वैदिकपूजा सन्ध्यावन्दनं च';
        default: return 'Vedic Puja & Ritual Protocols';
      }
    }
    if (lStr.includes('elder') || lStr.includes('devotion') || lStr.includes('temple') || lStr.includes('ಹಿರಿಯರು') || lStr.includes('ज्येष्ठ')) {
      switch (lang) {
        case 'kn': return 'ದೇವಾಲಯ ದರ್ಶನ & ಶಾಂತಿ ಭಕ್ತಿ';
        case 'hi': return 'मंदिर दर्शन एवं शांति साधना';
        case 'ta': return 'கோவில் தரிசனம் & மன அமைதி';
        case 'te': return 'ఆలయ దర్శనం & ప్రశాంత భక్తి';
        case 'ml': return 'ക്ഷേത്ര ദർശനവും മനശാന്തിയും';
        case 'sa': return 'मन्दिरदर्शनं शान्तिभक्तिश्च';
        default: return 'Temple Darshan & Devotion';
      }
    }
    switch (lang) {
      case 'kn': return 'ದೈನಂದಿನ ಜೀವನ ಸಾಮರಸ್ಯ';
      case 'hi': return 'दैनिक जीवन सामंजस्य';
      case 'ta': return 'தினசரி வாழ்க்கை நல்லிணக்கம்';
      case 'te': return 'దైనందిన జీవన సామరస్యం';
      case 'ml': return 'പ്രതിദിന ജീവിത ഐക്യം';
      case 'sa': return 'दैनिकजीवनसामञ्जस्यम्';
      default: return 'Daily Life Harmony';
    }
  }

  let finalTitle = lang === 'kn' && item.kannadaTitle ? item.kannadaTitle : (item.title || '');
  if (lang !== 'en') {
    finalTitle = finalTitle
      .replace(/Lord Venkateshwara/gi, getLocalizedDeityName('Lord Venkateshwara', lang))
      .replace(/Uttama \(Highly Auspicious\)/gi, lang === 'kn' ? 'ಉತ್ತಮ (ಅತ್ಯಂತ ಶುಭ)' : lang === 'hi' ? 'उत्तम (अत्यंत शुभ)' : lang === 'ta' ? 'உத்தம் (மிகவும் சுபம்)' : lang === 'te' ? 'ఉత్తమం (అత్యంత శుభం)' : lang === 'ml' ? 'ഉത്തമം (അതീവ ശുഭകരം)' : lang === 'sa' ? 'उत्तमम् (परमशुभम्)' : 'Uttama (Highly Auspicious)')
      .replace(/Ashubha \(Caution\/Remedy\)/gi, lang === 'kn' ? 'ಅಶುಭ (ವರ್ಜ್ಯ/ಎಚ್ಚರಿಕೆ)' : lang === 'hi' ? 'अशुभ (सावधानी)' : lang === 'ta' ? 'அசுபம் (எச்சரிக்கை)' : lang === 'te' ? 'అశుభం (వర్జ్యం/హెచ్చరిక)' : lang === 'ml' ? 'അശുഭം (ജാഗ്രത)' : lang === 'sa' ? 'अशुभम् (सावधानता)' : 'Ashubha (Caution/Remedy)')
      .replace(/Madhyama \(Moderate\)/gi, lang === 'kn' ? 'ಮಧ್ಯಮ (ಸಾಮಾನ್ಯ)' : lang === 'hi' ? 'मध्यम (सामान्य)' : lang === 'ta' ? 'நடுத்தரம் (சாதாரணம்)' : lang === 'te' ? 'మధ్యమం (సాధారణం)' : lang === 'ml' ? 'സാധാരണം' : lang === 'sa' ? 'मध्यमम् (सामान्यम्)' : 'Madhyama (Moderate)')
      .replace(/\bbusiness\b/gi, lang === 'kn' ? 'ವ್ಯಾಪಾರ' : lang === 'hi' ? 'व्यापार' : lang === 'ta' ? 'வணிகம்' : lang === 'te' ? 'వ్యాపారం' : lang === 'ml' ? 'വ്യാപാരം' : lang === 'sa' ? 'वाणिज्यम्' : 'Business')
      .replace(/\bmarriage\b/gi, lang === 'kn' ? 'ವಿವಾಹ' : lang === 'hi' ? 'विवाह' : lang === 'ta' ? 'திருமணம்' : lang === 'te' ? 'వివాహం' : lang === 'ml' ? 'വിവാഹം' : lang === 'sa' ? 'विवाहः' : 'Marriage')
      .replace(/\bstudent\b/gi, lang === 'kn' ? 'ವಿದ್ಯಾರ್ಥಿ' : lang === 'hi' ? 'विद्यार्थी' : lang === 'ta' ? 'மாணவர்' : lang === 'te' ? 'విద్యార్థి' : lang === 'ml' ? 'വിദ്യാർത്ഥി' : lang === 'sa' ? 'छात्रः' : 'Student')
      .replace(/\bfarmer\b/gi, lang === 'kn' ? 'ಕೃಷಿಕ' : lang === 'hi' ? 'किसान' : lang === 'ta' ? 'விவசாயி' : lang === 'te' ? 'రైతు' : lang === 'ml' ? 'കർഷകൻ' : lang === 'sa' ? 'कृषकः' : 'Farmer')
      .replace(/\bpriest\b/gi, lang === 'kn' ? 'ಪುರೋಹಿತ' : lang === 'hi' ? 'पुजारी' : lang === 'ta' ? 'பூசாரி' : lang === 'te' ? 'పురోహితుడు' : lang === 'ml' ? 'പൂജാരി' : lang === 'sa' ? 'पुरोहितः' : 'Priest')
      .replace(/\belder\b/gi, lang === 'kn' ? 'ಹಿರಿಯರು' : lang === 'hi' ? 'वरिष्ठ' : lang === 'ta' ? 'முதியோர்' : lang === 'te' ? 'పెద్దలు' : lang === 'ml' ? 'മുതിർന്നവർ' : lang === 'sa' ? 'ज्येष्ठाः' : 'Elder');
  }
  return finalTitle;
}

// Localized Temple Descriptions
export function getLocalizedTempleDescription(
  temple: { id: string; description: string; name?: string },
  lang: SupportedLanguage = 'en'
): string {
  const tid = temple.id.toLowerCase();

  if (tid.includes('tirupati')) {
    switch (lang) {
      case 'kn': return 'ಕಲಿಯುಗದ ಪ್ರತ್ಯಕ್ಷ ದೈವ ಶ್ರೀ ವೆಂಕಟೇಶ್ವರ ಸ್ವಾಮಿ ಸನ್ನಿಧಿ. ಸಕಲ ಇಷ್ಟಾರ್ಥಗಳನ್ನು ಈಡೇರಿಸಿ ಪಾಪ ನಿವಾರಣೆ ಮಾಡುವ ಪರಮ ಕ್ಷೇತ್ರ.';
      case 'hi': return 'कलियुग के जाग्रत देव श्री वेंकटेश्वर स्वामी (बालाजी) का परम पावन धाम, जो समस्त मनोकामनाएं पूर्ण करते हैं।';
      case 'ta': return 'கலியுகத்தின் கண்கண்ட தெய்வமான திருப்பதி ஸ்ரீ வெங்கடேஸ்வர சுவாமியின் புண்ணிய தலம்.';
      case 'te': return 'కలియుగ ప్రత్యక్ష దైవం శ్రీ వేంకటేశ్వర స్వామి దివ్య క్షేత్రం. సకల కోరికలను నెరవేర్చే పుణ్య స్థలం.';
      case 'ml': return 'കലിയുഗ വരദനായ ശ്രീ വെങ്കടേശ്വര സ്വാമിയുടെ പരമ പവിത്രമായ തീർത്ഥാടന കേന്ദ്രം.';
      case 'sa': return 'कलियुगप्रत्यक्षदैवस्य श्रीवेङ्कटेश्वरस्वामिनः परमपावनं मोक्षप्रदं दिव्यक्षेत्रम्।';
      default: return temple.description;
    }
  }

  if (tid.includes('udupi')) {
    switch (lang) {
      case 'kn': return 'ಶ್ರೀ ಜಗದ್ಗುರು ಮಧ್ವಾಚಾರ್ಯರಿಂದ ಪ್ರತಿಷ್ಠಾಪಿಸಲ್ಪಟ್ಟ ಬಾಲಕೃಷ್ಣ ಕ್ಷೇತ್ರ ಹಾಗೂ ಪ್ರಸಿದ್ಧ ಕನಕನ ಕಿಂಡಿ ದರ್ಶನ.';
      case 'hi': return 'श्री जगद्गुरु मध्वाचार्य द्वारा प्रतिष्ठित बालकृष्ण धाम तथा विश्वप्रसिद्ध कनकन किंडी दर्शन।';
      case 'ta': return 'ஸ்ரீ மத்வாச்சாரியாரால் பிரதிஷ்டை செய்யப்பட்ட உடுப்பி பாலகிருஷ்ணர் மற்றும் கனகன கிண்டி ஆலயம்.';
      case 'te': return 'శ్రీ మధ్వాచార్యులచే ప్రతిష్ఠించబడిన ఉడుపి బాలకృష్ణ క్షేత్రం మరియు కనకన కిండి దర్శనం.';
      case 'ml': return 'ശ്രീ മധ്വാചാര്യർ പ്രതിഷ്ഠിച്ച ഉഡുപ്പി ശ്രീകൃഷ്ണ ക്ഷേത്രവും പ്രസിദ്ധമായ കനകന കിണ്ടിയും.';
      case 'sa': return 'श्रीमध्वाचार्यप्रतिष्ठितः बालकृष्णक्षेत्रं कनकनकिण्डीदर्शनं च।';
      default: return temple.description;
    }
  }

  if (tid.includes('kukke')) {
    switch (lang) {
      case 'kn': return 'ಸರ್ಪ ಸಂಸ್ಕಾರ ಹಾಗೂ ಆಶ್ಲೇಷ ಬಲಿ ಪೂಜೆಗಳ ಮೂಲಕ ಸರ್ಪದೋಷ ಮತ್ತು ನಾಗದೋಷಗಳನ್ನು ಪರಿಹರಿಸುವ ಪರಮ ಪವಿತ್ರ ಸುಬ್ರಹ್ಮಣ್ಯ ಕ್ಷೇತ್ರ.';
      case 'hi': return 'सर्पदोष, कालसर्प योग निवारण तथा सर्प संस्कार पूजा हेतु परम सिद्ध श्री सुब्रह्मण्य क्षेत्र।';
      case 'ta': return 'சர்ப்ப தோஷ நிவர்த்தி மற்றும் ஆஷ்லேஷா பலி பூஜைகளுக்கு புகழ்பெற்ற குக்கே சுப்பிரமண்யர் தலம்.';
      case 'te': return 'సర్ప దోష నివారణ మరియు ఆశ్లేష బలి పూజలకు ప్రసిద్ధి చెందిన పుణ్యక్షేత్రం కుక్కే సుబ్రహ్మణ్యం.';
      case 'ml': return 'സർപ്പദോഷ നിവാരണത്തിനും ആശ്ലേഷ ബലിക്കും അതിപ്രസിദ്ധമായ കുക്കെ സുബ്രഹ്മണ്യ ക്ഷേത്രം.';
      case 'sa': return 'सर्पसंस्काराय नागदोषनिवारणाय च प्रसिद्धं पावनं श्रीसुब्रह्मण्यक्षेत्रम्।';
      default: return temple.description;
    }
  }

  if (tid.includes('dharmasthala')) {
    switch (lang) {
      case 'kn': return 'ಶ್ರೀ ಮಂಜುನಾಥ ಸ್ವಾಮಿ ಹಾಗೂ ಅಣ್ಣಪ್ಪ ಸ್ವಾಮಿ ನೆಲೆಸಿರುವ ಸತ್ಯ, ಧರ್ಮ, ಅನ್ನದಾನ ಮತ್ತು ನ್ಯಾಯದ ಪುಣ್ಯ ಕ್ಷೇತ್ರ.';
      case 'hi': return 'भगवान श्री मंजुनाथ स्वामी एवं अन्नपूर्णा का पावन तीर्थ, जो धर्म, न्याय और अखंड अन्नदान का प्रतीक है।';
      case 'ta': return 'ஸ்ரீ மஞ்சுநாத சுவாமி மற்றும் அன்னதான தர்மத்தின் திருத்தலமான தர்மஸ்தலா.';
      case 'te': return 'శ్రీ మంజునాథ స్వామి మరియు నిరంతర అన్నదానానికి ప్రసిద్ధి చెందిన ధర్మస్థల పుణ్యక్షేత్రం.';
      case 'ml': return 'ശ്രീ മഞ്ജുനാഥ സ്വാമിയുടെ സന്നിധിയും അഖണ്ഡ അന്നദാനവും നടക്കുന്ന ധർമ്മസ്ഥല.';
      case 'sa': return 'श्रीश्री मञ्जुनाथस्वामिनः सत्यधर्मान्नदानप्रतिष्ठितं पावनं तीर्थक्षेत्रम्।';
      default: return temple.description;
    }
  }

  if (tid.includes('kollur') || tid.includes('mookambika')) {
    switch (lang) {
      case 'kn': return 'ಆದಿ ಶಂಕರಾಚಾರ್ಯರಿಂದ ಪ್ರತಿಷ್ಠಾಪಿಸಲ್ಪಟ್ಟ ವಿದ್ಯಾದಾಯಿನಿ ಶ್ರೀ ಮೂಕಾಂಬಿಕಾ ದೇವಿಯ ದಿವ್ಯ ಶಕ್ತಿಪೀಠ. ಅಕ್ಷರಾಭ್ಯಾಸಕ್ಕೆ ಪರಮ ಶ್ರೇಷ್ಠ ಕ್ಷೇತ್ರ.';
      case 'hi': return 'आदि शंकराचार्य द्वारा प्रतिष्ठित मां मूकांबिका का दिव्य शक्तिपीठ। विद्यारंभ एवं कला सिद्धि हेतु परम पावन धाम।';
      case 'ta': return 'ஆதி சங்கரரால் பிரதிஷ்டை செய்யப்பட்ட கொல்லூர் மூகாம்பிகை அம்மன் சக்தி பீடம். வித்யாரம்பத்திற்கு சிறந்தது.';
      case 'te': return 'ఆది శంకరాచార్యులచే ప్రతిష్ఠించబడిన కొల్లూరు మూకాంబికా దేవి దివ్య శక్తిపీఠం. అక్షరాభ్యాసానికి ప్రసిద్ధి.';
      case 'ml': return 'വിദ്യാദേവതയായ കൊല്ലൂർ മൂകാംബിക അമ്മയുടെ ശക്തിപീഠം. വിദ്യാരംഭത്തിന് അതീവ ശ്രേഷ്ഠം.';
      case 'sa': return 'आदिशङ्कराचार्यप्रतिष्ठितं श्रीमूकाम्बिकादेव्याः शक्तिपीठम्। विद्यारम्भाय परमोत्कृष्टम्।';
      default: return temple.description;
    }
  }

  if (tid.includes('chamundeshwari') || tid.includes('mysuru')) {
    switch (lang) {
      case 'kn': return 'ಮೈಸೂರಿನ ಚಾಮುಂಡಿ ಬೆಟ್ಟದ ಮೇಲಿರುವ ನಾಡದೇವತೆ ಶ್ರೀ ಚಾಮುಂಡೇಶ್ವರಿ ಅಮ್ಮನವರ ಪ್ರಸಿದ್ಧ ಶಕ್ತಿ ಕ್ಷೇತ್ರ.';
      case 'hi': return 'मैसूर की चामुंडी पहाड़ी पर स्थित मां चामुंडेश्वरी देवी का भव्य शक्तिपीठ व कर्नाटक की कुलदेवी।';
      case 'ta': return 'மைசூர் சாமுண்டி மலையில் அமைந்துள்ள சாமுண்டீஸ்வரி அம்மன் திருத்தலம்.';
      case 'te': return 'మైసూరు చాముండి కొండపై వెలసిన చాముండేశ్వరి దేవి దివ్య ఆలయం.';
      case 'ml': return 'മൈസൂരിലെ ചാമുണ്ഡി കുന്നിൽ സ്ഥിതി ചെയ്യുന്ന ചാമുണ്ഡേശ്വരി ക്ഷേത്രം.';
      case 'sa': return 'मैसूरुक्षेत्रे चामुण्डिपर्वतस्थायाः श्रीचामुण्डेश्वरीदेव्याः पावनं शक्तिस्थानम्।';
      default: return temple.description;
    }
  }

  if (tid.includes('sringeri') || tid.includes('sharadamba')) {
    switch (lang) {
      case 'kn': return 'ತುಂಗಾ ತೀರದಲ್ಲಿ ಆದಿ ಶಂಕರಾಚಾರ್ಯರು ಸ್ಥಾಪಿಸಿದ ಪ್ರಥಮ ದಕ್ಷಿಣಾಮ್ನಾಯ ಪೀಠ ಹಾಗೂ ಜ್ಞಾನದಾಯಿನಿ ಶಾರದಾಂಬೆಯ ಸನ್ನಿಧಿ.';
      case 'hi': return 'तुंगभद्रा तट पर आदि शंकराचार्य द्वारा स्थापित प्रथम आम्नाय पीठ एवं ज्ञानदात्री मां शारदांबा का धाम।';
      case 'ta': return 'சிருங்கேரி துங்கா நதிக்கரையில் அமைந்துள்ள சாரதாம்பாள் ஆலயம் மற்றும் ஆதி சங்கரர் மடம்.';
      case 'te': return 'శృంగేరి తుంగ నదీ తీరంలో ఆది శంకరాచార్యులు స్థాపించిన శారదాంబ దివ్య క్షేత్రం.';
      case 'ml': return 'ശൃംഗേരി ശാരദാംബാ ക്ഷേത്രവും ആദി ശങ്കരാചാര്യരുടെ ആദ്യ മഠവും.';
      case 'sa': return 'तुङ्गातटे आदिशङ्कराचार्यस्थापितं दक्षिणाम्नायपीठं श्रीशारदाम्बायाः परमं धाम।';
      default: return temple.description;
    }
  }

  if (tid.includes('meenakshi') || tid.includes('madurai')) {
    switch (lang) {
      case 'kn': return 'ಸುಂದರ ಗೋಪುರಗಳ ಐತಿಹಾಸಿಕ ತಮಿಳುನಾಡಿನ ಮಧುರೈ ಮೀನಾಕ್ಷಿ ಸುಂದರೇಶ್ವರರ್ ದಿವ್ಯ ಮಂಗಲ ದೇವಸ್ಥಾನ.';
      case 'hi': return '१४ भव्य गोपुरमों से सुसज्जित मां मीनाक्षी एवं भगवान सुंदरेश्वर (शिव) का ऐतिहासिक पावन मंदिर।';
      case 'ta': return '14 கோபுரங்களுடன் விளங்கும் உலகப் புகழ்பெற்ற மதுரை மீனாட்சி சுந்தரேஸ்வரர் திருக்கோவில்.';
      case 'te': return '14 గోపురాలతో అలరారే చారిత్రక మధురై మీనాక్షి సుందరేశ్వర దేవాలయం.';
      case 'ml': return 'ലോകപ്രസിദ്ധമായ മധുര മീനാക്ഷി സുന്ദരേശ്വര ക്ഷേത്രം.';
      case 'sa': return 'ऐतिहासिकं श्रीमधुरामीनाक्षीसुन्दरेश्वरयोः परमपावनं मन्दिरम्।';
      default: return temple.description;
    }
  }

  if (tid.includes('kashi') || tid.includes('varanasi')) {
    switch (lang) {
      case 'kn': return 'ಪವಿತ್ರ ಗಂಗಾ ನದಿ ತೀರದಲ್ಲಿರುವ ಮೋಕ್ಷಪ್ರದಾಯಕ ಶ್ರೀ ಕಾಶೀ ವಿಶ್ವನಾಥ ದ್ವಾದಶ ಜ್ಯೋತಿರ್ಲಿಂಗ ಮಹಾಕ್ಷೇತ್ರ.';
      case 'hi': return 'पतितपावनी गंगा के तट पर स्थित मोक्षदायिनी काशी विश्वनाथ द्वादश ज्योतिर्लिंग धाम।';
      case 'ta': return 'புனித கங்கை கரையில் அமைந்துள்ள மோட்சம் தரும் காசி விஸ்வநாதர் ஜோதிர்லிங்க தலம்.';
      case 'te': return 'పవిత్ర గంగా తీరంలో మోక్షాన్ని ప్రసాదించే కాశీ విశ్వనాథ జ్యోతిర్లింగ దివ్య క్షేత్రం.';
      case 'ml': return 'ഗംഗാ തീരത്ത് സ്ഥിതി ചെയ്യുന്ന മോക്ഷപ്രദമായ കാശി വിശ്വനാഥ ജ്യോതിർലിംഗ ക്ഷേത്രം.';
      case 'sa': return 'गङ्गातटस्थं मोक्षप्रदं श्रीकाशीविश्वनाथस्य द्वादशज्योतिर्लिङ्गमहाक्षेत्रम्।';
      default: return temple.description;
    }
  }

  if (tid.includes('siddhivinayak') || tid.includes('mumbai')) {
    switch (lang) {
      case 'kn': return 'ಮನದ ಇಷ್ಟಾರ್ಥಗಳನ್ನು ಪೂರೈಸುವ ಮುಂಬೈನ ಪರಮ ಪ್ರಸಿದ್ಧ ಶ್ರೀ ಸಿದ್ಧಿವಿನಾಯಕ ಗಣೇಶ ಮಂದಿರ.';
      case 'hi': return 'समस्त मनोकामनाएं पूर्ण करने वाले मुंबई के प्रभादेवी स्थित श्री सिद्धिविनायक गणपति धाम।';
      case 'ta': return 'கோரிக்கைகளை நிறைவேற்றும் மும்பை ஸ்ரீ சித்தி விநாயகர் திருக்கோவில்.';
      case 'te': return 'కోరిన కోర్కెలు తీర్చే ముంబై శ్రీ సిద్ధివినాయక గణపతి క్షేత్రం.';
      case 'ml': return 'ഭക്തരുടെ ആഗ്രഹങ്ങൾ നിറവേറ്റുന്ന മുംബൈ ശ്രീ സിദ്ധിവിനായക ക്ഷേത്രം.';
      case 'sa': return 'सर्वमनोरथपूरकस्य मुम्बापुर्याः श्रीसिद्धिविनायकगणपतेः परमं धाम।';
      default: return temple.description;
    }
  }

  if (tid.includes('srisailam')) {
    switch (lang) {
      case 'kn': return 'ದ್ವಾದಶ ಜ್ಯೋತಿರ್ಲಿಂಗ ಹಾಗೂ ಅಷ್ಟಾದಶ ಶಕ್ತಿಪೀಠಗಳ ಅಪರೂಪದ ಸಂಗಮ ಶ್ರೀಶೈಲ ಮಲ್ಲಿಕಾರ್ಜುನ ಭ್ರಮರಾಂಬಾ ಕ್ಷೇತ್ರ.';
      case 'hi': return 'द्वादश ज्योतिर्लिंग एवं अष्टादश शक्तिपीठ का दिव्य संगम श्रीशैल मल्लिकार्जुन व भ्रमरांबा धाम।';
      case 'ta': return 'ஜோதிர்லிங்கம் மற்றும் சக்தி பீடம் இணைந்த புண்ணிய தலமான ஸ்ரீசைலம் மல்லிகார்ஜுனர் கோவில்.';
      case 'te': return 'ద్వాదశ జ్యోతిర్లింగం మరియు అష్టాదశ శక్తిపీఠాల దివ్య సంగమం శ్రీశైల మల్లికార్జున భ్రమరాంబ క్షేత్రం.';
      case 'ml': return 'ജ്യോതിർലിംഗവും ശക്തിപീഠവും ഒന്നിച്ചുള്ള പവിത്രമായ ശ്രീശൈലം ക്ഷേത്രം.';
      case 'sa': return 'द्वादशज्योतिर्लिङ्गस्य अष्टादशशक्तिपीठस्य च संगमस्थानं श्रीशैलमल्लिकार्जुनक्षेत्रम्।';
      default: return temple.description;
    }
  }

  if (tid.includes('iskcon')) {
    switch (lang) {
      case 'kn': return 'ಹರೇ ಕೃಷ್ಣ ಬೆಟ್ಟದ ಮೇಲೆ ನೆಲೆಸಿರುವ ಭಕ್ತಿ-ಕೀರ್ತನೆಗಳ ಅದ್ಭುತ ಕೇಂದ್ರ ಇಸ್ಕಾನ್ ಶ್ರೀ ರಾಧಾ ಕೃಷ್ಣ ಮಂದಿರ.';
      case 'hi': return 'हरे कृष्ण पहाड़ी पर स्थित दिव्य वास्तुकला एवं संकीर्तन का पावन केंद्र इस्कॉन श्री राधा कृष्ण मंदिर।';
      case 'ta': return 'ஹரே கிருஷ்ணா மலையில் அமைந்துள்ள இஸ்கான் ஸ்ரீ ராதா கிருஷ்ணர் திருக்கோவில்.';
      case 'te': return 'హరే కృష్ణ కొండపై వెలసిన భక్తి సంకీర్తనల దివ్య క్షేత్రం ఇస్కాన్ శ్రీ రాధా కృష్ణ దేవాలయం.';
      case 'ml': return 'ഹരേ കൃഷ്ണ കുന്നിൽ സ്ഥിതി ചെയ്യുന്ന ഇസ്കോൺ ശ്രീ രാധാകൃഷ്ണ ക്ഷേത്രം.';
      case 'sa': return 'हरेकृष्णपर्वते स्थितं दिव्यं कीर्तनमयं श्रीराधाकृष्णमन्दिरम्।';
      default: return temple.description;
    }
  }

  return temple.description;
}

// Localized Temple Event Significance
export function getLocalizedTempleEventSignificance(
  category: string,
  eventId: string,
  defaultSig: string,
  lang: SupportedLanguage = 'en'
): string {
  const cat = category.toLowerCase();
  const eid = eventId.toLowerCase();

  if (eid.includes('brahmotsava') || cat.includes('brahmotsava')) {
    switch (lang) {
      case 'kn': return 'ಬ್ರಹ್ಮದೇವರಿಂದಲೇ ಪ್ರಾರಂಭಿಸಲ್ಪಟ್ಟ ಒಂಬತ್ತು ದಿನಗಳ ಭವ್ಯ ದಿವ್ಯ ರಥೋತ್ಸವ ಮತ್ತು ಗರುಡ ವಾಹನ ಸೇವೆ.';
      case 'hi': return 'भगवान ब्रह्मा द्वारा प्रवर्तित नव-दिवसीय भव्य ब्रह्मोत्सव एवं गरुड़ वाहन सेवा दर्शन।';
      case 'ta': return 'பிரம்மா தேவனால் தொடங்கப்பட்ட ஒன்பது நாள் பிரம்மோற்சவம் மற்றும் கருட சேவை.';
      case 'te': return 'బ్రహ్మ దేవునిచే ప్రారంభించబడిన తొమ్మిది రోజుల దివ్య బ్రహ్మోత్సవం మరియు గరుడ సేవ.';
      case 'ml': return 'ബ്രഹ്മദേവൻ തുടങ്ങിയ ഒൻപത് ദിവസത്തെ ബ്രഹ്മോത്സവവും ഗരുഡ വാഹന ദർശനവും.';
      case 'sa': return 'ब्रह्मणा स्वयं प्रवर्तिता नवदिवसीया ब्रह्मोत्सवयात्रा गरुडवाहनसेवा च।';
      default: return defaultSig;
    }
  }

  if (eid.includes('rathotsava') || cat.includes('rathotsava')) {
    switch (lang) {
      case 'kn': return 'ಸಹಸ್ರಾರು ಭಕ್ತರ ಜಯಘೋಷಗಳೊಂದಿಗೆ ದೇವತಾ ಮೂರ್ತಿಗಳ ರಥ ಬೀದಿ ಪ್ರದಕ್ಷಿಣೆ ಮತ್ತು ಮಂಗಳೋತ್ಸವ.';
      case 'hi': return 'सहस्रों भक्तों के जयकारों के साथ भगवान के दिव्य रथ का नगर भ्रमण एवं महामंगल दर्शन।';
      case 'ta': return 'பக்தர்களின் பக்தி கோஷங்களுடன் திருவீதி உலா வரும் மங்களகரமான திருத்தேரோட்டம்.';
      case 'te': return 'భక్తుల జయజయధ్వానాల మధ్య దేవతా మూర్తుల రథ వీధి ప్రదక్షిణ మరియు మంగళోత్సవం.';
      case 'ml': return 'ഭക്തരുടെ നാമജപത്തോടെ നടക്കുന്ന വിശുദ്ധ രഥോത്സവ പ്രദക്ഷിണം.';
      case 'sa': return 'सहस्रभक्तैः सह देवतानां मङ्गलमयी नगरप्रदक्षिणारथयात्रा।';
      default: return defaultSig;
    }
  }

  if (eid.includes('deepotsava') || cat.includes('deepotsava')) {
    switch (lang) {
      case 'kn': return 'ಲಕ್ಷಾಂತರ ಹಣತೆಗಳ ದೀಪಾಲಂಕಾರ, ಕತ್ತಲೆ ನಿವಾರಣೆ ಮತ್ತು ಭಕ್ತಿಪೂರ್ವಕ ದೀಪದಾನ ಸಮರ್ಪಣೆ.';
      case 'hi': return 'लाखों दीपों की अलौकिक ज्योति, तिमिर नाश एवं सुख-समृद्धि हेतु पावन दीपदान।';
      case 'ta': return 'லட்சக்கணக்கான அகல் விளக்குகள் ஏற்றி இறைவனுக்கு சமர்ப்பிக்கும் தீப உற்சவம்.';
      case 'te': return 'లక్షలాది ప్రమిదల దీపోత్సవం, చీకట్లను పారద్రోలి వెలుగులు నింపే దీప సమర్పణ.';
      case 'ml': return 'ലക്ഷക്കണക്കിന് ദീപങ്ങൾ തെളിയിക്കുന്ന വിശുദ്ധ ദീപോത്സവം.';
      case 'sa': return 'लक्षदीपानां पावनो ज्योतिरुत्सवः अज्ञानान्धकारविनाशाय दीपदानम्।';
      default: return defaultSig;
    }
  }

  if (eid.includes('kalyanam') || cat.includes('kalyanam')) {
    switch (lang) {
      case 'kn': return 'ದಿವ್ಯ ದಂಪತಿಗಳ ತಿರುಕಲ್ಯಾಣ ಮಹೋತ್ಸವ; ಕುಟುಂಬದಲ್ಲಿ ಸೌಹಾರ್ದತೆ ಮತ್ತು ವೈವಾಹಿಕ ಸೌಭಾಗ್ಯ ತರುತ್ತದೆ.';
      case 'hi': return 'भगवान और माता का दिव्य कल्याणोत्सव; पारिवारिक शांति व दांपत्य सुख प्रदाता।';
      case 'ta': return 'தெய்வீக தம்பதியரின் திருக்கல்யாண வைபவம்; குடும்பத்தில் ஒற்றுமையும் திருமண பாக்கியமும் அருளும்.';
      case 'te': return 'దివ్య దంపతుల కల్యాణోత్సవం; కుటుంబంలో ఐకమత్యం మరియు దాంపత్య సౌభాగ్యాన్ని ప్రసాదిస్తుంది.';
      case 'ml': return 'ദിവ്യ ദമ്പതികളുടെ തിരുക്കല്യാണ മഹോത്സവം; കുടുംബ സൗഭാഗ്യം നൽകുന്നു.';
      case 'sa': return 'दिव्यदम्पत्योः पावनं कल्याणपर्व दाम्पत्यसौख्यप्रदम्।';
      default: return defaultSig;
    }
  }

  return defaultSig;
}

// Localized Daily Guidance (DailyPanchangaModal)
export function getLocalizedGeneralGuidance(
  guidance: { dailyDevotion: string; mantraOfDay: string; recommendedCharity: string },
  deity: string,
  dayOfWeek: number,
  lang: SupportedLanguage = 'en'
): { dailyDevotion: string; mantraOfDay: string; recommendedCharity: string; sectionTitle: string; charityLabel: string } {
  switch (lang) {
    case 'kn':
      return {
        sectionTitle: 'ದೈನಂದಿನ ಭಕ್ತಿ & ಸಂಕಲ್ಪ ಮಾರ್ಗದರ್ಶಿ',
        charityLabel: 'ಶಿಫಾರಸು ಮಾಡಿದ ದಾನ:',
        dailyDevotion: `ಮುಂಜಾನೆ ಸೂರ್ಯ ದೇವರಿಗೆ ಅರ್ಘ್ಯ ಅರ್ಪಿಸಿ ಹಾಗೂ ${deity} ಆರಾಧನೆ ಮಾಡಿ. ಸಕಾರಾತ್ಮಕ ಶಕ್ತಿಯಿಂದ ದಿನ ಆರಂಭಿಸಿ.`,
        mantraOfDay: 'ಓಂ ನಮೋ ನಾರಾಯಣಾಯ | ಓಂ ನಮಃ ಶಿವಾಯ',
        recommendedCharity: dayOfWeek === 4 ? 'ಬಡವರಿಗೆ ಹಳದಿ ಧಾನ್ಯ ಅಥವಾ ಬಾಳೆಹಣ್ಣು ದಾನ ಮಾಡಿ' : dayOfWeek === 1 ? 'ಹಾಲು ಅಥವಾ ಬಿಳಿ ಹೂವುಗಳನ್ನು ಅರ್ಪಿಸಿ' : 'ಮೂಕ ಪ್ರಾಣಿಗಳಿಗೆ ಆಹಾರ ಮತ್ತು ಶುದ್ಧ ನೀರು ಒದಗಿಸಿ'
      };
    case 'hi':
      return {
        sectionTitle: 'दैनिक भक्ति एवं संकल्प मार्गदर्शन',
        charityLabel: 'सुझाया गया दान:',
        dailyDevotion: `प्रातःकाल सूर्य देव को अर्घ्य दें तथा ${deity} की उपासना करें। सकारात्मक ऊर्जा के साथ दिन प्रारंभ करें।`,
        mantraOfDay: 'ॐ नमो नारायणाय | ॐ नमः शिवाय',
        recommendedCharity: dayOfWeek === 4 ? 'जरूरतमंदों को पीले फल अथवा चने की दाल दान करें' : dayOfWeek === 1 ? 'दूध अथवा श्वेत पुष्प अर्पित करें' : 'पशु-पक्षियों को दाना-पानी दें'
      };
    case 'ta':
      return {
        sectionTitle: 'தினசரி பக்தி & சங்கல்ப வழிகாட்டுதல்',
        charityLabel: 'பரிந்துரைக்கப்பட்ட தானம்:',
        dailyDevotion: `காலையில் சூரிய தேவருக்கு அர்க்கியம் செலுத்தி ${deity} வழிபடவும். நேர்மறை ஆற்றலுடன் நாளைத் தொடங்கவும்.`,
        mantraOfDay: 'ஓம் நமோ நாராயணாய | ஓம் நம சிவாய',
        recommendedCharity: dayOfWeek === 4 ? 'ஏழைகளுக்கு மஞ்சள் தானியங்கள் அல்லது பழங்கள் தானம் செய்யவும்' : dayOfWeek === 1 ? 'பால் அல்லது வெள்ளை மலர்கள் சமர்ப்பிக்கவும்' : 'விலங்குகளுக்கு உணவளிக்கவும்'
      };
    case 'te':
      return {
        sectionTitle: 'రోజువారీ భక్తి & సంకల్ప మార్గదర్శనం',
        charityLabel: 'సిఫార్సు చేయబడిన దానం:',
        dailyDevotion: `ఉదయాన్నే సూర్య భగవానునికి అర్ఘ్యం సమర్పించి ${deity} పూజ చేయండి. సకల శుభాలు కలుగుతాయి.`,
        mantraOfDay: 'ఓం నమో నారాయణాయ | ఓం నమః శివాయ',
        recommendedCharity: dayOfWeek === 4 ? 'పేదలకు పసుపు ధాన్యాలు లేదా అరటిపండ్లు దానం చేయండి' : dayOfWeek === 1 ? 'పాలు లేదా తెల్లని పూలు సమర్పించండి' : 'పక్షులకు, జంతువులకు ఆహారం అందించండి'
      };
    case 'ml':
      return {
        sectionTitle: 'പ്രതിദിന ഭക്തിയും സങ്കല്പവും',
        charityLabel: 'നിർദ്ദേശിച്ച ദാനം:',
        dailyDevotion: `പ്രഭാതത്തിൽ സൂര്യന് അർഘ്യം സമർപ്പിച്ച് ${deity} ഭഗവാനെ പ്രാർത്ഥിക്കുക.`,
        mantraOfDay: 'ഓം നമോ നാരായണായ | ഓം നമഃ ശിവായ',
        recommendedCharity: dayOfWeek === 4 ? 'മഞ്ഞ ധാന്യങ്ങളോ പഴങ്ങളോ ദാനം ചെയ്യുക' : dayOfWeek === 1 ? 'പാലോ വെള്ള പൂക്കളോ സമർപ്പിക്കുക' : 'മിണ്ടാപ്രാണികൾക്ക് ആഹാരം നൽകുക'
      };
    case 'sa':
      return {
        sectionTitle: 'दैनिकभक्तिः सङ्कल्पमार्गदर्शनं च',
        charityLabel: 'अनुशंसितं दानम्:',
        dailyDevotion: `प्रातःकाले सूर्यदेवाय अर्घ्यं समर्प्य ${deity} आराधनं कुर्वन्तु। शुभेन आरम्भं कुर्वन्तु।`,
        mantraOfDay: 'ॐ नमो नारायणाय | ॐ नमः शिवाय',
        recommendedCharity: dayOfWeek === 4 ? 'दीनेभ्यः पीतधान्यानि फलानि वा समर्पयन्तु' : dayOfWeek === 1 ? 'दुग्धं श्वेतपुष्पाणि वा समर्पयन्तु' : 'पशुपक्षिभ्यः अन्नजलं प्रयच्छन्तु'
      };
    default:
      return {
        sectionTitle: 'Daily Devotion & Sankalpam',
        charityLabel: 'Recommended Charity:',
        dailyDevotion: guidance.dailyDevotion,
        mantraOfDay: guidance.mantraOfDay,
        recommendedCharity: guidance.recommendedCharity
      };
  }
}

// Localized Mood Labels (Astrological Journal)
export function getLocalizedMoodLabel(moodId: string, lang: SupportedLanguage = 'en'): string {
  switch (moodId) {
    case 'sattvic':
      switch (lang) {
        case 'kn': return 'ಸಾತ್ತ್ವಿಕ (ಶಾಂತಿಯುತ / ಧ್ಯಾನಸ್ಥ)';
        case 'hi': return 'सात्विक (शांत / ध्यानमग्न)';
        case 'ta': return 'சாத்வீகம் (அமைதியான / தியான நிலை)';
        case 'te': return 'సాత్విక (ప్రశాంత / ధ్యానము)';
        case 'ml': return 'സാത്വികം (ശാന്തം / ധ്യാനം)';
        case 'sa': return 'सात्त्विकम् (शान्तम् / समाहितम्)';
        default: return 'Sattvic (Serene / Meditative)';
      }
    case 'rajasic':
      switch (lang) {
        case 'kn': return 'ರಾಜಸಿಕ (ಉತ್ಸಾಹಭರಿತ / ಕರ್ಮೋನ್ಮುಖ)';
        case 'hi': return 'राजसिक (उत्साही / महत्वाकांक्षी)';
        case 'ta': return 'ராஜசிகம் (உத்வேகமான / முனைப்பு)';
        case 'te': return 'రాజసిక (ఉత్సాహవంతమైన / కార్యాచరణ)';
        case 'ml': return 'രാജസികം (ഊർജ്ജസ്വലത / കർമ്മോന്മുഖം)';
        case 'sa': return 'राजसम् (उत्साहपूर्णम् / प्रवृत्तम्)';
        default: return 'Rajasic (Driven / Ambitious)';
      }
    case 'tamasic':
      switch (lang) {
        case 'kn': return 'ತಾಮಸಿಕ (ಆಯಾಸ / ವಿಶ್ರಾಂತಿ)';
        case 'hi': return 'तामसिक (थकावट / विश्राम)';
        case 'ta': return 'தாமசிகம் (களைப்பு / ஓய்வு)';
        case 'te': return 'తామసిక (అలసట / విశ్రాంతి)';
        case 'ml': return 'താമസികം (ക്ഷീണം / വിശ്രമം)';
        case 'sa': return 'तामसम् (श्रान्तम् / विश्रान्तिः)';
        default: return 'Tamasic (Fatigued / Resting)';
      }
    case 'anxious':
      switch (lang) {
        case 'kn': return 'ಗೊಂದಲ / ಆತಂಕ ನಿವಾರಣೆ';
        case 'hi': return 'संशय / स्पष्टता की खोज';
        case 'ta': return 'குழப்பம் / தெளிவு தேடல்';
        case 'te': return 'ఆందోళన / స్పష్టత అన్వేషణ';
        case 'ml': return 'ആശങ്ക / വ്യക്തത തേടൽ';
        case 'sa': return 'संशयापन्नम् / समाधानम्';
        default: return 'Seeking Reassurance';
      }
    case 'grateful':
      switch (lang) {
        case 'kn': return 'ಕೃತಜ್ಞತೆ ಮತ್ತು ದೈವ ಕೃಪೆ';
        case 'hi': return 'कृतज्ञता एवं ईश्वरीय कृपा';
        case 'ta': return 'நன்றி உணர்வு & ஆசீர்வாதம்';
        case 'te': return 'కృతజ్ఞత మరియు దైవానుగ్రహం';
        case 'ml': return 'കൃതജ്ഞതയും അനുഗ്രഹവും';
        case 'sa': return 'कृतज्ञतापूर्णं भगवदनुग्रहश्च';
        default: return 'Grateful & Blessed';
      }
    case 'joyful':
      switch (lang) {
        case 'kn': return 'ಸಂಭ್ರಮ ಮತ್ತು ಆನಂದ';
        case 'hi': return 'उल्लास एवं परमानंद';
        case 'ta': return 'மகிழ்ச்சி & கொண்டாட்டம்';
        case 'te': return 'ఆనందం మరియు సంబరం';
        case 'ml': return 'ആഹ്ലാദവും ആനന്ദവും';
        case 'sa': return 'प्रमुदितम् उत्सवमयम्';
        default: return 'Joyful & Celebratory';
      }
    case 'seeking_clarity':
      switch (lang) {
        case 'kn': return 'ವಿವೇಕ / ಧರ್ಮ ಚಿಂತನೆ';
        case 'hi': return 'विवेक एवं धर्म चिंतन';
        case 'ta': return 'விவேகம் / தர்ம நெறி';
        case 'te': return 'వివేకం / ధర్మ చింతన';
        case 'ml': return 'വിവേകവും ധർമ്മ ചിന്തയും';
        case 'sa': return 'विवेकः धर्मचिन्तनं च';
        default: return 'Contemplative / Discernment';
      }
    default:
      return moodId;
  }
}

// Localized Yoga Details
export function getLocalizedYoga(
  yoga: { name: string; kannadaName?: string; nature?: string; meaning: string },
  lang: SupportedLanguage = 'en'
): { name: string; meaning: string; nature: string } {
  const nat = yoga.nature === 'Shubha' ? (
    lang === 'kn' ? 'ಶುಭ' : lang === 'hi' ? 'शुभ' : lang === 'ta' ? 'சுப' : lang === 'te' ? 'శుభ' : lang === 'ml' ? 'ശുഭ' : lang === 'sa' ? 'शुभम्' : 'Shubha'
  ) : (
    lang === 'kn' ? 'ಅಶುಭ' : lang === 'hi' ? 'अशुभ' : lang === 'ta' ? 'அசுப' : lang === 'te' ? 'అశుభ' : lang === 'ml' ? 'അശുഭ' : lang === 'sa' ? 'अशुभम्' : 'Ashubha'
  );

  let mean = yoga.meaning;
  if (yoga.meaning.includes('Obstacle')) {
    switch (lang) {
      case 'kn': mean = 'ಅಡಚಣೆ ಸಂಭವ; ಸಂಯಮ ಮತ್ತು ತಾಳ್ಮೆ ವಹಿಸಿ'; break;
      case 'hi': mean = 'बाधा की संभावना; धैर्य एवं संयम रखें'; break;
      case 'ta': mean = 'தடைகள் ஏற்படலாம்; பொறுமை காக்கவும்'; break;
      case 'te': mean = 'అడ్డంకులు రావచ్చు; ఓపిక పట్టండి'; break;
      case 'ml': mean = 'തടസ്സങ്ങൾ വരാം; ക്ഷമ പാലിക്കുക'; break;
      case 'sa': mean = 'विघ्नसंभावना; धैर्यं धारयन्तु'; break;
    }
  } else if (yoga.meaning.includes('Mutual love') || yoga.meaning.includes('friendship')) {
    switch (lang) {
      case 'kn': mean = 'ಪರಸ್ಪರ ಪ್ರೀತಿ, ಸೌಹಾರ್ದತೆ ಮತ್ತು ಕಾರ್ಯಸಿದ್ಧಿ'; break;
      case 'hi': mean = 'परस्पर प्रेम, मित्रता एवं सफलता'; break;
      case 'ta': mean = 'பரஸ்பர அன்பு, நட்பு மற்றும் வெற்றி'; break;
      case 'te': mean = 'పరస్పర ప్రేమ, స్నేహం మరియు విజయం'; break;
      case 'ml': mean = 'പരസ്പര സ്നേഹം, സൗഹൃദം, വിജയം'; break;
      case 'sa': mean = 'परस्परप्रीतिः सौहार्दं कार्यसिद्धिश्च'; break;
    }
  } else if (yoga.meaning.includes('Longevity')) {
    switch (lang) {
      case 'kn': mean = 'ದೀರ್ಘಾಯುಷ್ಯ, ಆರೋಗ್ಯ ಮತ್ತು ಚೈತನ್ಯ'; break;
      case 'hi': mean = 'दीर्घायु, उत्तम स्वास्थ्य एवं ओज'; break;
      case 'ta': mean = 'நீண்ட ஆயுள் மற்றும் நல்வாழ்வு'; break;
      case 'te': mean = 'దీర్ఘాయువు మరియు ఆరోగ్య సిద్ధి'; break;
      case 'ml': mean = 'ദീർഘായുസ്സും ആരോഗ്യവും'; break;
      case 'sa': mean = 'दीर्घायुष्यम् आरोग्यं तेजश्च'; break;
    }
  } else if (yoga.meaning.includes('Good fortune') || yoga.meaning.includes('marital bliss')) {
    switch (lang) {
      case 'kn': mean = 'ಉತ್ತಮ ಸೌಭಾಗ್ಯ ಹಾಗೂ ಕೌಟುಂಬಿಕ ಆನಂದ'; break;
      case 'hi': mean = 'उत्तम सौभाग्य एवं दांपत्य सुख'; break;
      case 'ta': mean = 'நல் அதிர்ஷ்டம் மற்றும் மங்கள வாழ்வு'; break;
      case 'te': mean = 'మంచి అదృష్టం మరియు దాంపత్య సౌఖ్యం'; break;
      case 'ml': mean = 'ഭാഗ്യവും കുടുംബ സമാധാനവും'; break;
      case 'sa': mean = 'उत्तमसौभाग्यं मङ्गलानन्दश्च'; break;
    }
  }

  return {
    name: lang === 'kn' && yoga.kannadaName ? yoga.kannadaName : yoga.name,
    meaning: mean,
    nature: nat
  };
}

// Localized Karana Details
export function getLocalizedKarana(
  karana: { name: string; kannadaName?: string; type?: string; nature?: string; meaning: string },
  lang: SupportedLanguage = 'en'
): { name: string; meaning: string; alertText?: string } {
  let mean = karana.meaning;
  if (karana.nature === 'Vishti' || karana.meaning.includes('Avoid')) {
    switch (lang) {
      case 'kn': mean = 'ಭದ್ರಾ ಕರಣ ಪ್ರಭಾವ: ಶುಭ ಸಮಾರಂಭ ಮತ್ತು ಹೊಸ ಒಪ್ಪಂದಗಳನ್ನು ತಪ್ಪಿಸಿ'; break;
      case 'hi': mean = 'भद्रा करण प्रभाव: शुभ कार्य एवं नए समझौते टालें'; break;
      case 'ta': mean = 'பத்ரா கரண தாக்கம்: சுப காரியங்களைத் தவிர்க்கவும்'; break;
      case 'te': mean = 'భద్ర కరణ ప్రభావం: శుభ కార్యాలను వాయిదా వేయండి'; break;
      case 'ml': mean = 'ഭദ്രാ കരണ സമയം: ശുഭ കാര്യങ്ങൾ ഒഴിവാക്കുക'; break;
      case 'sa': mean = 'भद्राकरणप्रभावः: शुभकार्याणि परिहरन्तु'; break;
    }
  } else if (karana.meaning.includes('Auspicious')) {
    switch (lang) {
      case 'kn': mean = 'ಸಕಲ ಶುಭ ಕಾರ್ಯಗಳಿಗೆ ಮತ್ತು ನವ ಆರಂಭಗಳಿಗೆ ಅನುಕೂಲಕರ'; break;
      case 'hi': mean = 'समस्त शुभ कार्यों एवं नए आरंभ हेतु अनुकूल'; break;
      case 'ta': mean = 'அனைத்து சுப காரியங்களுக்கும் மிகவும் ஏற்றது'; break;
      case 'te': mean = 'అన్ని శుభ కార్యాలకు అనుకూలమైన ఘడియలు'; break;
      case 'ml': mean = 'എല്ലാ ശുഭ കാര്യങ്ങൾക്കും ഉത്തമം'; break;
      case 'sa': mean = 'सर्वशुभसंस्काराणां कृते अनुकूलम्'; break;
    }
  }

  const alert = karana.nature === 'Vishti' ? (
    lang === 'kn' ? 'ಭದ್ರಾ / ವಿಷ್ಟಿ ಎಚ್ಚರಿಕೆ' : lang === 'hi' ? 'भद्रा / विष्टि चेतावनी' : lang === 'ta' ? 'பத்ரா எச்சரிக்கை' : lang === 'te' ? 'భద్ర హెచ్చరిక' : lang === 'ml' ? 'ഭദ്രാ ജാഗ്രത' : lang === 'sa' ? 'भद्रासचेतना' : 'Bhadra / Vishti Alert'
  ) : undefined;

  return {
    name: lang === 'kn' && karana.kannadaName ? karana.kannadaName : karana.name,
    meaning: mean,
    alertText: alert
  };
}

// Localized Recommendations Badge
export function getLocalizedBadge(badge: string, lang: SupportedLanguage = 'en'): string {
  if (!badge) return '';
  const b = badge.toUpperCase();
  if (b.includes('TARA')) {
    if (b.includes('AUSPICIOUS') || b.includes('ಶುಭ') || b.includes('शुभ') || b.includes('சுப') || b.includes('GOOD')) {
      switch (lang) {
        case 'kn': return '🟢 ಶುಭ ತಾರಾಬಲ';
        case 'hi': return '🟢 शुभ तारा बल';
        case 'ta': return '🟢 சுப தாரா பலம்';
        case 'te': return '🟢 శుభ తారా బలం';
        case 'ml': return '🟢 ശുഭ താരാബലം';
        case 'sa': return '🟢 शुभताराबलम्';
        default: return '🟢 Auspicious Tara';
      }
    }
    if (b.includes('CAUTION') || b.includes('ಎಚ್ಚರಿಕೆ') || b.includes('सावधानी') || b.includes('ವರ್ಜ್ಯ') || b.includes('WARNING')) {
      switch (lang) {
        case 'kn': return '⚠️ ತಾರಾ ಎಚ್ಚರಿಕೆ';
        case 'hi': return '⚠️ तारा सावधानी';
        case 'ta': return '⚠️ தாரா எச்சரிக்கை';
        case 'te': return '⚠️ తారా హెచ్చరిక';
        case 'ml': return '⚠️ താരാ ജാഗ്രത';
        case 'sa': return '⚠️ तारासावधानता';
        default: return '⚠️ Tara Caution';
      }
    }
    switch (lang) {
      case 'kn': return 'ತಾರಾಬಲ';
      case 'hi': return 'तारा बल';
      case 'ta': return 'தாரா பலம்';
      case 'te': return 'తారా బలం';
      case 'ml': return 'താരാബലം';
      case 'sa': return 'ताराबलम्';
      default: return 'TARA BALA';
    }
  }
  if (b.includes('CHANDRA') || b.includes('MOON') || b.includes('TRANSIT')) {
    if (b.includes('CHANDRASHTAMA') || b.includes('ಚಂದ್ರಾಷ್ಟಮ') || b.includes('चन्द्राष्टमी')) {
      switch (lang) {
        case 'kn': return '🔴 ಚಂದ್ರಾಷ್ಟಮ';
        case 'hi': return '🔴 चन्द्राष्टमी';
        case 'ta': return '🔴 சந்திராஷ்டமம்';
        case 'te': return '🔴 చంద్రాష్టమం';
        case 'ml': return '🔴 ചന്ദ്രാഷ്ടമം';
        case 'sa': return '🔴 चन्द्राष्टमम्';
        default: return '🔴 Chandrashtama';
      }
    }
    switch (lang) {
      case 'kn': return '🌙 ಚಂದ್ರಬಲ';
      case 'hi': return '🌙 चंद्र बल';
      case 'ta': return '🌙 சந்திர பலம்';
      case 'te': return '🌙 చంద్ర బలం';
      case 'ml': return '🌙 ചന്ദ്രബലം';
      case 'sa': return '🌙 चन्द्रबलम्';
      default: return '🌙 Moon Transit';
    }
  }
  if (b.includes('BUSINESS') || b.includes('COMMERCE') || b.includes('ವ್ಯಾಪಾರ')) {
    switch (lang) {
      case 'kn': return '🎯 ವ್ಯಾಪಾರ ಮಾರ್ಗದರ್ಶನ';
      case 'hi': return '🎯 व्यापार मार्गदर्शन';
      case 'ta': return '🎯 வணிக வழிகாட்டல்';
      case 'te': return '🎯 వ్యాపార మార్గదర్శనం';
      case 'ml': return '🎯 ബിസിനസ്സ് മാർഗ്ഗനിർദ്ദേശം';
      case 'sa': return '🎯 वाणिज्यमार्गदर्शनम्';
      default: return '🎯 BUSINESS GUIDANCE';
    }
  }
  if (b.includes('MARRIAGE') || b.includes('ವಿವಾಹ')) {
    switch (lang) {
      case 'kn': return '🎯 ವಿವಾಹ ಮಾರ್ಗದರ್ಶನ';
      case 'hi': return '🎯 विवाह मार्गदर्शन';
      case 'ta': return '🎯 திருமண வழிகாட்டல்';
      case 'te': return '🎯 వివాహ మార్గదర్శనం';
      case 'ml': return '🎯 വിവാഹ മാർഗ്ഗനിർദ്ദേശം';
      case 'sa': return '🎯 विवाहसंस्कारमार्गदर्शनम्';
      default: return '🎯 MATRIMONY GUIDANCE';
    }
  }
  if (b.includes('STUDENT') || b.includes('ಅಧ್ಯಯನ')) {
    switch (lang) {
      case 'kn': return '🎯 ಅಧ್ಯಯನ ಮಾರ್ಗದರ್ಶನ';
      case 'hi': return '🎯 अध्ययन मार्गदर्शन';
      case 'ta': return '🎯 கல்வி வழிகாட்டல்';
      case 'te': return '🎯 అధ్యయన మార్గదర్శనం';
      case 'ml': return '🎯 പഠന മാർഗ്ഗനിർദ്ദേശം';
      case 'sa': return '🎯 अध्ययनमार्गदर्शनम्';
      default: return '🎯 STUDY GUIDANCE';
    }
  }
  if (b.includes('ROLE') || b.includes('WORK') || b.includes('ದೈನಂದಿನ') || b.includes('ಸಲಹೆ') || b.includes('GUIDANCE')) {
    switch (lang) {
      case 'kn': return 'ದೈನಂದಿನ ಮಾರ್ಗದರ್ಶನ';
      case 'hi': return 'दैनिक मार्गदर्शन';
      case 'ta': return 'தினசரி வழிகாட்டல்';
      case 'te': return 'దైనందిన మార్గదర్శనం';
      case 'ml': return 'പ്രതിദിന മാർഗ്ഗനിർദ്ദേശം';
      case 'sa': return 'दैनिकमार्गदर्शनम्';
      default: return 'DAILY GUIDANCE';
    }
  }
  if (b.includes('KULADEVATA') || b.includes('DEITY') || b.includes('ಕುಲದೇವತಾ') || b.includes('कुलदेवता')) {
    switch (lang) {
      case 'kn': return 'ಕುಲದೇವತಾ ಪ್ರಾರ್ಥನೆ';
      case 'hi': return 'कुलदेवता स्मरण';
      case 'ta': return 'குலதெய்வ வழிபாடு';
      case 'te': return 'కులదేవత పూజ';
      case 'ml': return 'കുലദേവതാ പ്രാർത്ഥന';
      case 'sa': return 'कुलदेवताप्रार्थना';
      default: return 'KULADEVATA';
    }
  }
  if (b.includes('SHUBHA') || b.includes('WINDOW') || b.includes('ಕಾಲಾವಧಿ')) {
    switch (lang) {
      case 'kn': return 'ಶುಭ ಕಾಲಾವಧಿ';
      case 'hi': return 'शुभ समय';
      case 'ta': return 'சுப நேரம்';
      case 'te': return 'శుభ కాలం';
      case 'ml': return 'ശുഭ സമയം';
      case 'sa': return 'शुभकालः';
      default: return 'SHUBHA WINDOW';
    }
  }
  if (b.includes('TEMPLE') || b.includes('ದೇವಾಲಯ') || b.includes('मंदिर')) {
    switch (lang) {
      case 'kn': return 'ದೇವಾಲಯ ದರ್ಶನ';
      case 'hi': return 'मंदिर दर्शन';
      case 'ta': return 'கோவில் தரிசனம்';
      case 'te': return 'ఆలయ దర్శనం';
      case 'ml': return 'ക്ഷേത്ര ദർശനം';
      case 'sa': return 'मन्दिरदर्शनम्';
      default: return 'TEMPLE DARSHAN';
    }
  }
  return badge;
}

// Localized Mantras into Indic Scripts
export function getLocalizedMantra(mantra?: string, lang: SupportedLanguage = 'en'): string {
  if (!mantra) return '';
  if (lang === 'en') return mantra;

  const m = mantra.toLowerCase();
  if (m.includes('namo narayana') || m.includes('namah shivaya') || m.includes('ನಾರಾಯಣಾಯ') || m.includes('नारायणाय')) {
    switch (lang) {
      case 'kn': return 'ಓಂ ನಮೋ ನಾರಾಯಣಾಯ | ಓಂ ನಮಃ ಶಿವಾಯ';
      case 'hi': return 'ॐ नमो नारायणाय | ॐ नमः शिवाय';
      case 'ta': return 'ஓம் நமோ நாராயணாய | ஓம் நம சிவாய';
      case 'te': return 'ఓం నమో నారాయణాయ | ఓం నమః శివాయ';
      case 'ml': return 'ഓം നമോ നാരായണായ | ഓം നമഃ ശിവായ';
      case 'sa': return 'ॐ नमो नारायणाय | ॐ नमः शिवाय';
      default: return mantra;
    }
  }
  if (m.includes('som somaya') || m.includes('ಸೋಮಾಯ') || m.includes('सोमाय')) {
    switch (lang) {
      case 'kn': return 'ಓಂ ಸೋಂ ಸೋಮಾಯ ನಮಃ';
      case 'hi': return 'ॐ सों सोमाय नमः';
      case 'ta': return 'ஓம் சோம் சோமாய நமஹ';
      case 'te': return 'ఓం సోం సోమాయ నమః';
      case 'ml': return 'ഓം സോം സോമായ നമഃ';
      case 'sa': return 'ॐ सों सोमाय नमः';
      default: return mantra;
    }
  }
  if (m.includes('gam ganapataye') || m.includes('ಗಣಪತಯೇ') || m.includes('गणपतये')) {
    switch (lang) {
      case 'kn': return 'ಓಂ ಗಂ ಗಣಪತಯೇ ನಮಃ';
      case 'hi': return 'ॐ गं गणपतये नमः';
      case 'ta': return 'ஓம் கம் கணபதயே நமஹ';
      case 'te': return 'ఓం గం గణపతయే నమః';
      case 'ml': return 'ഓം ഗം ഗണപതയേ നമഃ';
      case 'sa': return 'ॐ गं गणपतये नमः';
      default: return mantra;
    }
  }
  if (m.includes('mrityunjaya') || m.includes('tryambakam') || m.includes('ತ್ರ್ಯಂಬಕಂ') || m.includes('त्र्यम्बकं')) {
    switch (lang) {
      case 'kn': return 'ಓಂ ತ್ರ್ಯಂಬಕಂ ಯಜಾಮಹೇ ಸುಗಂಧಿಂ ಪುಷ್ಟಿವರ್ಧನಮ್ । ಉರ್ವಾರುಕಮಿವ ಬಂಧನಾನ್ ಮೃತ್ಯೋರ್ಮುಕ್ಷೀಯ ಮಾಮೃತಾತ್ ॥';
      case 'hi': return 'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान् मृत्योर्मुक्षीय मामृतात्॥';
      case 'ta': return 'ஓம் த்ரயம்பகம் யஜாமஹே ஸுகந்திம் புஷ்டிவர்த்தனம் | உர்வாருகமிவ பந்தனான் ம்ருத்யோர் முக்ஷீய மாம்ருதாத் ||';
      case 'te': return 'ఓం త్ర్యంబకం యజామహే సుగంధిం పుష్టివర్ధనం | ఉర్వారుకమివ బంధనాన్ మృత్యోర్ముక్షీయ మామృతాత్ ||';
      case 'ml': return 'ഓം ത്ര്യംബകം യജാമഹേ സുഗന്ധിം പുഷ്ടിവർദ്ധനം | ഉർവാരുകമിവ ബന്ധനാൻ മൃത്യോർമുക്ഷീയ മാമൃതാത് ||';
      case 'sa': return 'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान् मृत्योर्मुक्षीय मामृतात्॥';
      default: return mantra;
    }
  }
  if (m.includes('gayatri') || m.includes('bhargo') || m.includes('ಭೂರ್ಭುವಸ್ಸುವಃ')) {
    switch (lang) {
      case 'kn': return 'ಓಂ ಭೂರ್ಭುವಸ್ಸುವಃ ತತ್ಸವಿತುರ್ವರೇಣ್ಯಂ ಭರ್ಗೋದೇವಸ್ಯ ಧೀಮಹಿ ಧಿಯೋ ಯೋ ನಃ ಪ್ರಚೋದಯಾತ್';
      case 'hi': return 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्';
      case 'ta': return 'ஓம் பூர்ப்புவஸ்ஸுவ தத்ஸவிதுர்வரேண்யம் பர்கோ தேவஸ்ய தீமஹி தியோ யோ ந ப்ரசோதயாத்';
      case 'te': return 'ఓం భూర్భువస్సువః తత్సవితుర్వరేణ్యం భర్గో దేవస్య ధీమహి ధియో యో నః ప్రచోదయాత్';
      case 'ml': return 'ഓം ഭൂർഭുവസ്സുവഃ തത്സവിതുർവരേണ്യം ഭർഗോ ദേവസ്യ ധീമഹി ധിയോ യോ നഃ പ്രചോദയാത്';
      case 'sa': return 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्';
      default: return mantra;
    }
  }
  if (m.includes('narayanaya') || m.includes('shivaya')) {
    switch (lang) {
      case 'kn': return 'ಓಂ ನಮೋ ನಾರಾಯಣಾಯ | ಓಂ ನಮಃ ಶಿವಾಯ';
      case 'hi': return 'ॐ नमो नारायणाय | ॐ नमः शिवाय';
      case 'ta': return 'ஓம் நமோ நாராயணாய | ஓம் நம சிவாய';
      case 'te': return 'ఓం నమో నారాయణాయ | ఓం నమః శివాయ';
      case 'ml': return 'ഓം നമോ നാരായണായ | ഓം നമഃ ശിവായ';
      case 'sa': return 'ॐ नमो नारायणाय | ॐ नमः शिवाय';
      default: return 'Om Namo Narayanaya | Om Namah Shivaya';
    }
  }
  if (m.includes('somaya') || m.includes('chandra')) {
    switch (lang) {
      case 'kn': return 'ಓಂ ಸೋಂ ಸೋಮಾಯ ನಮಃ (ಚಂದ್ರ ಪ್ರಾರ್ಥನೆ)';
      case 'hi': return 'ॐ सों सोमाय नमः (चंद्र प्रार्थना)';
      case 'ta': return 'ஓம் சோம் சோமாய நம (சந்திர வழிபாடு)';
      case 'te': return 'ఓం సోం సోమాయ నమః (చంద్ర ప్రార్థన)';
      case 'ml': return 'ഓം സോം സോമായ നമഃ (ചന്ദ്ര പ്രാർത്ഥന)';
      case 'sa': return 'ॐ सों सोमाय नमः (चन्द्रप्रार्थना)';
      default: return 'Om Som Somaya Namaha';
    }
  }
  if (m.includes('vasudevaya')) {
    switch (lang) {
      case 'kn': return 'ಓಂ ನಮೋ ಭಗವತೇ ವಾಸುದೇವಾಯ';
      case 'hi': return 'ॐ नमो भगवते वासुदेवाय';
      case 'ta': return 'ஓம் நமோ பகவதே வாசுதேவாய';
      case 'te': return 'ఓం నమో భగవతే వాసుదేవాయ';
      case 'ml': return 'ഓം നമോ ഭഗവതേ വാസുദേവായ';
      case 'sa': return 'ॐ नमो भगवते वासुदेवाय';
      default: return 'Om Namo Bhagavate Vasudevaya';
    }
  }
  if (mantra.includes('Om')) {
    switch (lang) {
      case 'kn': return mantra.replace(/\bOm\b/gi, 'ಓಂ').replace(/\bNamo\b/gi, 'ನಮೋ').replace(/\bNamah\b/gi, 'ನಮಃ').replace(/\bShivaya\b/gi, 'ಶಿವಾಯ');
      case 'hi': return mantra.replace(/\bOm\b/gi, 'ॐ').replace(/\bNamo\b/gi, 'नमो').replace(/\bNamah\b/gi, 'नमः').replace(/\bShivaya\b/gi, 'शिवाय');
      case 'ta': return mantra.replace(/\bOm\b/gi, 'ஓம்').replace(/\bNamo\b/gi, 'நமோ').replace(/\bNamah\b/gi, 'நம').replace(/\bShivaya\b/gi, 'சிவாய');
      case 'te': return mantra.replace(/\bOm\b/gi, 'ఓం').replace(/\bNamo\b/gi, 'నమో').replace(/\bNamah\b/gi, 'నమః').replace(/\bShivaya\b/gi, 'శివాయ');
      case 'ml': return mantra.replace(/\bOm\b/gi, 'ഓം').replace(/\bNamo\b/gi, 'നമോ').replace(/\bNamah\b/gi, 'നമഃ').replace(/\bShivaya\b/gi, 'ശിവായ');
      case 'sa': return mantra.replace(/\bOm\b/gi, 'ॐ').replace(/\bNamo\b/gi, 'नमो').replace(/\bNamah\b/gi, 'नमः').replace(/\bShivaya\b/gi, 'शिवाय');
    }
  }
  return mantra;
}

// Localized Choghadiya Slot Names
export function getLocalizedChoghadiyaName(name: string, lang: SupportedLanguage = 'en'): string {
  if (!name) return '';
  const n = name.toLowerCase();
  if (n.includes('amrit') || n.includes('amrita')) {
    switch (lang) {
      case 'kn': return 'ಅಮೃತ';
      case 'hi': return 'अमृत';
      case 'ta': return 'அமிர்தம்';
      case 'te': return 'అమృత';
      case 'ml': return 'അമൃതം';
      case 'sa': return 'अमृतम्';
      default: return 'Amrit';
    }
  }
  if (n.includes('shubh') || n.includes('shubha')) {
    switch (lang) {
      case 'kn': return 'ಶುಭ';
      case 'hi': return 'शुभ';
      case 'ta': return 'சுபம்';
      case 'te': return 'శుభ';
      case 'ml': return 'ശുഭം';
      case 'sa': return 'शुभम्';
      default: return 'Shubh';
    }
  }
  if (n.includes('labh') || n.includes('labha')) {
    switch (lang) {
      case 'kn': return 'ಲಾಭ';
      case 'hi': return 'लाभ';
      case 'ta': return 'லாபம்';
      case 'te': return 'లాభ';
      case 'ml': return 'ലാഭം';
      case 'sa': return 'लाभम्';
      default: return 'Labh';
    }
  }
  if (n.includes('chal') || n.includes('chala')) {
    switch (lang) {
      case 'kn': return 'ಚಲ';
      case 'hi': return 'चल';
      case 'ta': return 'சலம்';
      case 'te': return 'చల';
      case 'ml': return 'ചലം';
      case 'sa': return 'चलम्';
      default: return 'Chal';
    }
  }
  if (n.includes('rog') || n.includes('roga')) {
    switch (lang) {
      case 'kn': return 'ರೋಗ';
      case 'hi': return 'रोग';
      case 'ta': return 'ரோகம்';
      case 'te': return 'రోగ';
      case 'ml': return 'രോഗം';
      case 'sa': return 'रोगम्';
      default: return 'Rog';
    }
  }
  if (n.includes('kaal') || n.includes('kala')) {
    switch (lang) {
      case 'kn': return 'ಕಾಲ';
      case 'hi': return 'काल';
      case 'ta': return 'காலம்';
      case 'te': return 'కాల';
      case 'ml': return 'കാലം';
      case 'sa': return 'कालम्';
      default: return 'Kaal';
    }
  }
  if (n.includes('udveg') || n.includes('udvega')) {
    switch (lang) {
      case 'kn': return 'ಉದ್ವೇಗ';
      case 'hi': return 'उद्वेग';
      case 'ta': return 'உத்வேகம்';
      case 'te': return 'ఉద్వేగ';
      case 'ml': return 'ഉദ്വേഗം';
      case 'sa': return 'उद्वेगम्';
      default: return 'Udveg';
    }
  }
  return name;
}

// Localized Presiding Deities
export function getLocalizedDeityName(deity: string, lang: SupportedLanguage = 'en'): string {
  if (!deity) return '';
  const d = deity.toLowerCase();

  if (d.includes('venkateshwara') || d.includes('balaji') || d.includes('srinivasa') || d.includes('ವೆಂಕಟೇಶ್ವರ') || d.includes('वेंकटेश्वर')) {
    switch (lang) {
      case 'kn': return 'ಶ್ರೀ ವೆಂಕಟೇಶ್ವರ ಸ್ವಾಮಿ';
      case 'hi': return 'श्री वेंकटेश्वर स्वामी (बालाजी)';
      case 'ta': return 'ஸ்ரீ வேங்கடேஸ்வர சுவாமி (பாலாஜி)';
      case 'te': return 'శ్రీ వేంకటేశ్వర స్వామి (బాలాజీ)';
      case 'ml': return 'ശ്രീ വെങ്കടേശ്വര സ്വാമി (ബാലാജി)';
      case 'sa': return 'श्रीवेङ्कटेश्वरस्वामी (बालाजी)';
      default: return 'Lord Venkateshwara';
    }
  }
  if (d.includes('lakshmi narayana')) {
    switch (lang) {
      case 'kn': return 'ಶ್ರೀ ಲಕ್ಷ್ಮೀ ನಾರಾಯಣ';
      case 'hi': return 'श्री लक्ष्मी नारायण';
      case 'ta': return 'ஸ்ரீ லட்சுமி நாராயணர்';
      case 'te': return 'శ్రీ లక్ష్మీ నారాయణ';
      case 'ml': return 'ശ്രീ ಲಕ್ಷ್ಮೀ ನಾരായണൻ';
      case 'sa': return 'श्रीलक्ष्मीनारायणः';
      default: return deity;
    }
  }
  if (d.includes('satyanarayana') || d.includes('vastu')) {
    switch (lang) {
      case 'kn': return 'ವಾಸ್ತು ಪುರುಷ & ಶ್ರೀ ಸತ್ಯನಾರಾಯಣ ಸ್ವಾಮಿ';
      case 'hi': return 'वास्तु पुरुष एवं श्री सत्यनारायण';
      case 'ta': return 'வாஸ்து புருஷர் & ஸ்ரீ சத்யநாராயணர்';
      case 'te': return 'వాస్తు పురుషుడు & శ్రీ సత్యనారాయణ స్వామి';
      case 'ml': return 'വാസ്തു പുരുഷനും ശ്രീ സത്യനാരായണനും';
      case 'sa': return 'वास्तुपुरुषः श्रीसत्यनारायणश्च';
      default: return deity;
    }
  }
  if (d.includes('shiva') || d.includes('mahadeva') || d.includes('rudra')) {
    switch (lang) {
      case 'kn': return 'ಪರಮಶಿವ (ಮಹಾದೇವ)';
      case 'hi': return 'भगवान शिव (महादेव)';
      case 'ta': return 'சிவபெருமான்';
      case 'te': return 'పరమశివుడు (మహాదేవుడు)';
      case 'ml': return 'പരമശിവൻ';
      case 'sa': return 'भगवान् शिवः (महादेवः)';
      default: return 'Lord Shiva';
    }
  }
  if (d.includes('vishnu') || d.includes('hari') || d.includes('narayana')) {
    switch (lang) {
      case 'kn': return 'ಶ್ರೀ ಮಹಾವಿಷ್ಣು';
      case 'hi': return 'श्री महाविष्णु';
      case 'ta': return 'ஸ்ரீ மகாவிஷ்ணு';
      case 'te': return 'శ్రీ మహావిష్ణువు';
      case 'ml': return 'ശ്രീ മഹാവിഷ്ണു';
      case 'sa': return 'श्रीमहाविष्णुः';
      default: return 'Lord Vishnu';
    }
  }
  if (d.includes('krishna')) {
    switch (lang) {
      case 'kn': return 'ಶ್ರೀ ಕೃಷ್ಣ ಪರಮಾತ್ಮ';
      case 'hi': return 'भगवान श्री कृष्ण';
      case 'ta': return 'ஸ்ரீ கிருஷ்ணர்';
      case 'te': return 'శ్రీ కృష్ణుడు';
      case 'ml': return 'ശ്രീ കൃഷ്ണൻ';
      case 'sa': return 'श्रीकृष्णः';
      default: return 'Lord Krishna';
    }
  }
  if (d.includes('rama')) {
    switch (lang) {
      case 'kn': return 'ಶ್ರೀ ರಾಮಚಂದ್ರ ಪ್ರಭು';
      case 'hi': return 'भगवान श्री राम';
      case 'ta': return 'ஸ்ரீ ராமச்சந்திரன்';
      case 'te': return 'శ్రీ రామచంద్రుడు';
      case 'ml': return 'ശ്രീ രാമചന്ദ്രൻ';
      case 'sa': return 'श्रीरामचन्द्रः';
      default: return 'Lord Rama';
    }
  }
  if (d.includes('ganesha') || d.includes('ganapati') || d.includes('vinayaka')) {
    switch (lang) {
      case 'kn': return 'ಶ್ರೀ ಮಹಾಗಣಪತಿ';
      case 'hi': return 'भगवान श्री गणेश';
      case 'ta': return 'ஸ்ரீ விநாயகர்';
      case 'te': return 'శ్రీ మహాగణపతి';
      case 'ml': return 'ശ്രീ മഹാഗണപതി';
      case 'sa': return 'श्रीमहागणपतिः';
      default: return 'Lord Ganesha';
    }
  }
  if (d.includes('hanuman') || d.includes('anjaneya')) {
    switch (lang) {
      case 'kn': return 'ಶ್ರೀ ಆಂಜನೇಯ ಸ್ವಾಮಿ';
      case 'hi': return 'श्री हनुमान जी';
      case 'ta': return 'ஸ்ரீ ஆஞ்சநேயர்';
      case 'te': return 'శ్రీ ఆంజనేయ స్వామి';
      case 'ml': return 'ശ്രീ ഹനുമാൻ സ്വാമി';
      case 'sa': return 'श्रीहनुमान्';
      default: return 'Lord Hanuman';
    }
  }
  if (d.includes('subrahmanya') || d.includes('kartikeya') || d.includes('murugan') || d.includes('shanmukha')) {
    switch (lang) {
      case 'kn': return 'ಶ್ರೀ ಸುಬ್ರಹ್ಮಣ್ಯ ಸ್ವಾಮಿ';
      case 'hi': return 'भगवान कार्तिकेय (सुब्रह्मण्य)';
      case 'ta': return 'முருகப் பெருமான் (சுப்பிரமணியர்)';
      case 'te': return 'శ్రీ సుబ్రహ్మణ్య స్వామి';
      case 'ml': return 'സുബ്രഹ്മണ്യ സ്വാമി';
      case 'sa': return 'श्रीसुब्रह्मण्यस्वामी';
      default: return 'Lord Subrahmanya';
    }
  }
  if (d.includes('durga') || d.includes('parvati') || d.includes('devi')) {
    switch (lang) {
      case 'kn': return 'ಶ್ರೀ ದುರ್ಗಾ ಪರಮೇಶ್ವರಿ';
      case 'hi': return 'मां दुर्गा भवानी';
      case 'ta': return 'துர்கா பரமேஸ்வரி';
      case 'te': return 'దుర్గా పరమేశ్వరి';
      case 'ml': return 'ദുർഗ്ഗാ പരമേശ്വരി';
      case 'sa': return 'श्रीदुर्गापरमेश्वरी';
      default: return 'Goddess Durga';
    }
  }
  if (d.includes('saraswati')) {
    switch (lang) {
      case 'kn': return 'ಸರಸ್ವತೀ ದೇವಿ & ಕುಲದೇವತೆ';
      case 'hi': return 'सरस्वती देवी एवं कुलदेवता';
      case 'ta': return 'சரஸ்வதி தேவி & குலதெய்வம்';
      case 'te': return 'సరస్వతీ దేవి & కులదేవత';
      case 'ml': return 'സരസ്വതീ ദേവിയും കുലദേവതയും';
      case 'sa': return 'सरस्वतीदेवी कुलदेवता च';
      default: return deity;
    }
  }
  if (d.includes('bhoomi devi') || d.includes('varaha')) {
    switch (lang) {
      case 'kn': return 'ಭೂಮಿ ದೇವಿ & ಶ್ರೀ ವರಾಹ ಸ್ವಾಮಿ';
      case 'hi': return 'भूमि देवी एवं श्री वराह स्वामी';
      case 'ta': return 'பூமி தேவி & ஸ்ரீ வராகர்';
      case 'te': return 'భూమి దేవి & శ్రీ వరాహ స్వామి';
      case 'ml': return 'ഭൂമീ ദേവിയും ശ്രീ വരാഹസ്വാമിയും';
      case 'sa': return 'भूमिदेवी श्रीवराहस्वामी च';
      default: return deity;
    }
  }
  if (d.includes('kubera')) {
    switch (lang) {
      case 'kn': return 'ಶ್ರೀ ಮಹಾಲಕ್ಷ್ಮೀ & ಧನಾಧಿಪತಿ ಕುಬೇರ';
      case 'hi': return 'श्री महालक्ष्मी एवं कुबेर देव';
      case 'ta': return 'ஸ்ரீ மகாலட்சுமி & குபேரன்';
      case 'te': return 'శ్రీ మహాలక్ష్మి & కుబేరుడు';
      case 'ml': return 'ശ്രീ ಮಹಾಲಕ್ಷ್ಮിയും ಕುಬೇರനും';
      case 'sa': return 'श्रीमहालक्ष्मीः कुबेरदेवश्च';
      default: return deity;
    }
  }
  if (d.includes('gayatri') || d.includes('brihaspati')) {
    switch (lang) {
      case 'kn': return 'ವೇದಮಾತೆ ಗಾಯತ್ರೀ & ಗುರು ಬೃಹಸ್ಪತಿ';
      case 'hi': return 'वेदमाता गायत्री एवं देवगुरु बृहस्पति';
      case 'ta': return 'வேதமாதா காயத்ரி & தேவகுரு';
      case 'te': return 'వేదమాత గాయత్రి & గురు బృహస్పతి';
      case 'ml': return 'വേദമാതാ ഗായത്രിയും ദേവഗുരുവും';
      case 'sa': return 'वेदमाता गायत्री देवगुरुर्बृहस्पतिश्च';
      default: return deity;
    }
  }
  if (d.includes('varuna') || d.includes('ganga')) {
    switch (lang) {
      case 'kn': return 'ವರುಣ ದೇವ & ಗಂಗಾ ಮಾತೆ';
      case 'hi': return 'वरुण देव एवं मां गंगा';
      case 'ta': return 'வருண பகவான் & கங்கை மாதா';
      case 'te': return 'వరుణ దేవుడు & గంగా మాత';
      case 'ml': return 'വരുണ ദേവനും ഗംഗാ മാതാവും';
      case 'sa': return 'वरुणदेवः गङ्गामाता च';
      default: return deity;
    }
  }
  if (d.includes('annapoorneshwari') || d.includes('annapurna')) {
    switch (lang) {
      case 'kn': return 'ಅನ್ನಪೂರ್ಣೇಶ್ವರೀ ದೇವಿ';
      case 'hi': return 'मां अन्नपूर्णा देवी';
      case 'ta': return 'அன்னபூரணி தாயார்';
      case 'te': return 'అన్నపూర్ణేశ్వరీ దేవి';
      case 'ml': return 'അന്നപൂർണ്ണേശ്വരി ദേവി';
      case 'sa': return 'श्रीअन्नपूर्णेश्वरीदेवी';
      default: return deity;
    }
  }
  if (d.includes('mookambika')) {
    switch (lang) {
      case 'kn': return 'ಶ್ರೀ ಕೊಲ್ಲೂರು ಮೂಕಾಂಬಿಕಾ ದೇವಿ';
      case 'hi': return 'मां कोल्लूर मूकांबिका देवी';
      case 'ta': return 'கொல்லூர் மூகாம்பிகை அம்மன்';
      case 'te': return 'శ్రీ కొల్లూరు మూకాంబికా దేవి';
      case 'ml': return 'കൊല്ലൂർ മൂകാംബികാ ദേവി';
      case 'sa': return 'श्रीकोल्लूरुमूकाम्बिकादेवी';
      default: return deity;
    }
  }
  if (d.includes('manjunatha')) {
    switch (lang) {
      case 'kn': return 'ಶ್ರೀ ಧರ್ಮಸ್ಥಳ ಮಂಜುನಾಥ ಸ್ವಾಮಿ';
      case 'hi': return 'भगवान धर्मस्थल मंजुनाथ स्वामी';
      case 'ta': return 'தர்மஸ்தலா ஸ்ரீ மஞ்சுநாத சுவாமி';
      case 'te': return 'శ్రీ ధర్మస్థల మంజునాథ స్వామి';
      case 'ml': return 'ശ്രീ മഞ്ജുനാഥ സ്വാമി';
      case 'sa': return 'श्रीधर्मस्थलमञ्जुनाथस्वामी';
      default: return deity;
    }
  }
  if (d.includes('chamundeshwari')) {
    switch (lang) {
      case 'kn': return 'ಶ್ರೀ ಚಾಮುಂಡೇಶ್ವರೀ ದೇವಿ (ಮೈಸೂರು)';
      case 'hi': return 'मां चामुंडेश्वरी देवी (मैसूर)';
      case 'ta': return 'மைசூர் சாமுண்டீஸ்வரி அம்மன்';
      case 'te': return 'శ్రీ చాముండేశ్వరి దేవి';
      case 'ml': return 'ശ്രീ ചാമുണ്ഡേശ്വരി ദേവി';
      case 'sa': return 'श्रीचामुण्डेश्वरीदेवी';
      default: return deity;
    }
  }
  return deity;
}

// Localized Samvatsara and seasonal string
export function getLocalizedSamvat(samvat: string, lang: SupportedLanguage = 'en'): string {
  if (!samvat) return '';
  if (lang === 'en') return samvat;

  const samvatNames: Record<string, Record<SupportedLanguage, string>> = {
    Parabhava: {
      kn: 'ಪರಾಭವ ನಾಮ ಸಂವತ್ಸರ',
      hi: 'पराभव नाम संवत्सर',
      ta: 'பராபவ நாம சம்வத்ஸரம்',
      te: 'పరాభవ నామ సంవత్సరం',
      ml: 'പരാഭവ നാമ സംവത്സരം',
      sa: 'पराभव नाम संवत्सरः',
      en: 'Parabhava Nama Samvatsara',
    },
    Vishwavasu: {
      kn: 'ವಿಶ್ವಾವಸು ನಾಮ ಸಂವತ್ಸರ',
      hi: 'विश्वावसु नाम संवत्सर',
      ta: 'விசுவாவசு நாம சம்வத்ஸரம்',
      te: 'విశ్వావసు నామ సంవత్సరం',
      ml: 'വിശ്വാവസു നാമ സംവത്സരം',
      sa: 'विश्वावसु नाम संवत्सरः',
      en: 'Vishwavasu Nama Samvatsara',
    },
    Plavanga: {
      kn: 'ಪ್ಲವಂಗ ನಾಮ ಸಂವತ್ಸರ',
      hi: 'प्लवंग नाम संवत्सर',
      ta: 'பிலவங்க நாம சம்வத்ஸரம்',
      te: 'ప్లవంగ నామ సంవత్సరం',
      ml: 'പ്ലവംഗ നാമ സംവത്സരം',
      sa: 'प्लवङ्ग नाम संवत्सरः',
      en: 'Plavanga Nama Samvatsara',
    },
    Krodhi: {
      kn: 'ಕ್ರೋಧೀ ನಾಮ ಸಂವತ್ಸರ',
      hi: 'क्रोधी नाम संवत्सर',
      ta: 'குரோதி நாம சம்வத்ஸரம்',
      te: 'క్రోధి నామ సంవత్సరం',
      ml: 'ക്രോധീ നാമ സംവത്സരം',
      sa: 'क्रोधी नाम संवत्सरः',
      en: 'Krodhi Nama Samvatsara',
    },
  };

  const ayanaNames: Record<string, Record<SupportedLanguage, string>> = {
    Uttarayana: {
      kn: 'ಉತ್ತರಾಯಣ',
      hi: 'उत्तरायण',
      ta: 'உத்தராயணம்',
      te: 'ఉత్తరాయణం',
      ml: 'ഉത്തരായണം',
      sa: 'उत्तरायणम्',
      en: 'Uttarayana',
    },
    Dakshinayana: {
      kn: 'ದಕ್ಷಿಣಾಯನ',
      hi: 'दक्षिणायन',
      ta: 'தட்சிணாயனம்',
      te: 'దక్షిణాయనం',
      ml: 'ദക്ഷിണായനം',
      sa: 'दक्षिणायनम्',
      en: 'Dakshinayana',
    },
  };

  const rituNames: Record<string, Record<SupportedLanguage, string>> = {
    Vasanta: { kn: 'ವಸಂತ ಋತು', hi: 'वसन्त ऋतु', ta: 'வசந்த ரிது', te: 'వసంత ఋతువు', ml: 'വസന്ത ഋതു', sa: 'वसन्त ऋतुः', en: 'Vasanta Ritu' },
    Grishma: { kn: 'ಗ್ರೀಷ್ಮ ಋತು', hi: 'ग्रीष्म ऋतु', ta: 'கிரீஷ்ம ரிது', te: 'గ్రీష్మ ఋతువు', ml: 'ഗ്രീഷ്മ ഋതു', sa: 'ग्रीष्म ऋतुः', en: 'Grishma Ritu' },
    Varsha: { kn: 'ವರ್ಷ ಋತು', hi: 'वर्षा ऋतु', ta: 'வர்ஷ ரிது', te: 'వర్ష ఋతువు', ml: 'വർഷ ഋതു', sa: 'वर्षा ऋतुः', en: 'Varsha Ritu' },
    Sharad: { kn: 'ಶರದ್ ಋತು', hi: 'शरद् ऋतु', ta: 'சரத் ரிது', te: 'శరద్ ఋతువు', ml: 'ശരദ് ഋതു', sa: 'शरद् ऋतुः', en: 'Sharad Ritu' },
    Hemanta: { kn: 'ಹೇಮಂತ ಋತು', hi: 'हेमन्त ऋतु', ta: 'ஹேமந்த ரிது', te: 'హేమంత ఋతువు', ml: 'ഹേമന്ത ഋതു', sa: 'हेमन्त ऋतुः', en: 'Hemanta Ritu' },
    Shishira: { kn: 'ಶಿಶಿರ ಋತು', hi: 'शिशिर ऋतु', ta: 'சிசிர ரிது', te: 'శిశిര ఋతువు', ml: 'ശിശിര ഋതു', sa: 'शिशिर ऋतुः', en: 'Shishira Ritu' },
  };

  const parts: string[] = [];
  for (const [key, map] of Object.entries(samvatNames)) {
    if (samvat.includes(key)) {
      parts.push(map[lang]);
      break;
    }
  }
  for (const [key, map] of Object.entries(ayanaNames)) {
    if (samvat.includes(key)) {
      parts.push(map[lang]);
      break;
    }
  }
  for (const [key, map] of Object.entries(rituNames)) {
    if (samvat.includes(key)) {
      parts.push(map[lang]);
      break;
    }
  }

  return parts.length > 0 ? parts.join(', ') : samvat;
}

// Localized geographic locations
export function getLocalizedLocation(location: string, lang: SupportedLanguage = 'en'): string {
  if (!location) return '';
  if (lang === 'en') return location;

  const locMap: Record<string, Record<SupportedLanguage, string>> = {
    Bengaluru: { kn: 'ಬೆಂಗಳೂರು', hi: 'बेंगलुरु', ta: 'பெங்களூரு', te: 'బెంగళూరు', ml: 'ബെംഗളൂരു', sa: 'बेङ्गळूरु', en: 'Bengaluru' },
    Karnataka: { kn: 'ಕರ್ನಾಟಕ', hi: 'कर्नाटक', ta: 'கர்நாடகா', te: 'కర్ణాటక', ml: 'കർണ്ണാടക', sa: 'कर्णाटकम्', en: 'Karnataka' },
    India: { kn: 'ಭಾರತ', hi: 'भारत', ta: 'இந்தியா', te: 'భారతదేశం', ml: 'ഭാരതം', sa: 'भारतम्', en: 'India' },
    Mumbai: { kn: 'ಮುಂಬೈ', hi: 'मुंबई', ta: 'மும்பை', te: 'ముంబై', ml: 'മുംബൈ', sa: 'मुम्बई', en: 'Mumbai' },
    Delhi: { kn: 'ದೆಹಲಿ', hi: 'दिल्ली', ta: 'தில்லி', te: 'ఢిల్లీ', ml: 'ഡൽഹി', sa: 'देहली', en: 'Delhi' },
    Chennai: { kn: 'ಚೆನ್ನೈ', hi: 'चेन्नई', ta: 'சென்னை', te: 'చెన్నై', ml: 'ചെന്നൈ', sa: 'चेन्नै', en: 'Chennai' },
    Hyderabad: { kn: 'ಹೈದರಾಬಾದ್', hi: 'हैदराबाद', ta: 'ஹைதராபாத்', te: 'హైదరాబాద్', ml: 'ഹൈദരാബാദ്', sa: 'भाग्यनगरम्', en: 'Hyderabad' },
    Kolkata: { kn: 'ಕೋಲ್ಕತ್ತಾ', hi: 'कोलकाता', ta: 'கொல்கத்தா', te: 'కోల్‌కతా', ml: 'കൊൽക്കത്ത', sa: 'कोलकाता', en: 'Kolkata' },
    Udupi: { kn: 'ಉಡುಪಿ', hi: 'उडुपी', ta: 'உடுப்பி', te: 'ఉడుపి', ml: 'ഉഡുപ്പി', sa: 'उडुपी', en: 'Udupi' },
    Mysuru: { kn: 'ಮೈಸೂರು', hi: 'मैसूरु', ta: 'மைசூரு', te: 'మైసూరు', ml: 'മൈസൂരു', sa: 'महिषमण्डलम्', en: 'Mysuru' },
    Mangaluru: { kn: 'ಮಂಗಳೂರು', hi: 'मंगलुरु', ta: 'மங்களூரு', te: 'మంగళూరు', ml: 'മംഗലാപുരം', sa: 'मङ्गळूरु', en: 'Mangaluru' },
  };

  let translated = location;
  for (const [key, map] of Object.entries(locMap)) {
    const reg = new RegExp(`\\b${key}\\b`, 'gi');
    if (reg.test(translated) && map[lang]) {
      translated = translated.replace(reg, map[lang]);
    }
  }
  // Replace "Urban" if present
  if (translated.includes('Urban')) {
    const urbanWord = lang === 'kn' ? 'ನಗರ' : lang === 'hi' ? 'शहरी' : lang === 'ta' ? 'நகரம்' : lang === 'te' ? 'పట్టణ' : lang === 'ml' ? 'നഗരം' : lang === 'sa' ? 'नागर' : 'Urban';
    translated = translated.replace(/\bUrban\b/gi, urbanWord);
  }
  return translated;
}

// Localized Graha / Ruling Planets
export function getLocalizedPlanet(planet: string, lang: SupportedLanguage = 'en'): string {
  if (!planet) return '';
  const planetMap: Record<string, Record<SupportedLanguage, string>> = {
    Ketu: { kn: 'ಕೇತು', hi: 'केतु', ta: 'கேது', te: 'కేతువు', ml: 'കേതു', sa: 'केतुः', en: 'Ketu' },
    Venus: { kn: 'ಶುಕ್ರ', hi: 'शुक्र', ta: 'சுக்கிரன்', te: 'శుక్రుడు', ml: 'ശുക്രൻ', sa: 'शुक्रः', en: 'Venus' },
    Sun: { kn: 'ಸೂರ್ಯ', hi: 'सूर्य', ta: 'சூரியன்', te: 'సూర్యుడు', ml: 'സൂര്യൻ', sa: 'सूर्यः', en: 'Sun' },
    Moon: { kn: 'ಚಂದ್ರ', hi: 'चन्द्र', ta: 'சந்திரன்', te: 'చంద్రుడు', ml: 'ചന്ദ്രൻ', sa: 'चन्द्रः', en: 'Moon' },
    Mars: { kn: 'ಮಂಗಳ', hi: 'मंगल', ta: 'செவ்வாய்', te: 'కుజుడు', ml: 'ചൊവ്വ', sa: 'मङ्गलः', en: 'Mars' },
    Rahu: { kn: 'ರಾಹು', hi: 'राहु', ta: 'ராகு', te: 'రాహువు', ml: 'രാഹു', sa: 'राहुः', en: 'Rahu' },
    Jupiter: { kn: 'ಗುರು', hi: 'गुरु', ta: 'குரு', te: 'గురువు', ml: 'വ്യാഴം', sa: 'गुरुः', en: 'Jupiter' },
    Saturn: { kn: 'ಶನಿ', hi: 'शनि', ta: 'சனி', te: 'శని', ml: 'ശനി', sa: 'शनिः', en: 'Saturn' },
    Mercury: { kn: 'ಬುಧ', hi: 'बुध', ta: 'புதன்', te: 'బుధుడు', ml: 'ബുധൻ', sa: 'बुधः', en: 'Mercury' },
  };

  for (const [key, map] of Object.entries(planetMap)) {
    if (planet.toLowerCase().includes(key.toLowerCase())) {
      return map[lang] || map['en'] || planet;
    }
  }
  return planet;
}

// Localized Nakshatra Natures
export function getLocalizedNakshatraNature(nature: string, lang: SupportedLanguage = 'en'): string {
  if (!nature) return '';
  const natureMap: Record<string, Record<SupportedLanguage, string>> = {
    Kshipra: { kn: 'ಕ್ಷಿಪ್ರ (ಚುರುಕು)', hi: 'क्षिप्र (शीघ्र)', ta: 'க்ஷிப்ரா (வேகம்)', te: 'క్షిప్ర (త్వరిత)', ml: 'ക്ഷിപ്ര (വേഗം)', sa: 'क्षिप्रम् (शीघ्रम्)', en: 'Kshipra (Swift)' },
    Ugra: { kn: 'ಉಗ್ರ (ಕಠಿಣ)', hi: 'उग्र (कठोर)', ta: 'உக்ரா (தீவிரம்)', te: 'ఉగ్ర (తీవ్ర)', ml: 'ഉഗ്ര (തീവ്രം)', sa: 'उग्रम् (दारुणम्)', en: 'Ugra (Fierce)' },
    Misra: { kn: 'ಮಿಶ್ರ (ಸಾಮಾನ್ಯ)', hi: 'मिश्र (मध्यम)', ta: 'மிஸ்ரா (கலப்பு)', te: 'మిశ్ర (మధ్యమ)', ml: 'മിശ്ര (മിശ്രിതം)', sa: 'मिश्रम्', en: 'Misra (Mixed)' },
    Sthira: { kn: 'ಸ್ಥಿರ (ಶಾಶ್ವತ)', hi: 'स्थिर (स्थायी)', ta: 'ஸ்திர (நிலையான)', te: 'స్థిర (శాశ్వత)', ml: 'സ്ഥിര (സ്ഥിരത)', sa: 'स्थिरम्', en: 'Sthira (Fixed)' },
    Mridu: { kn: 'ಮೃದು (ಸೌಮ್ಯ)', hi: 'मृदु (कोमल)', ta: 'மிருது (மென்மை)', te: 'మృదు (కోమల)', ml: 'മൃദു (കോമളം)', sa: 'मृदु (कोमलम्)', en: 'Mridu (Tender)' },
    Chara: { kn: 'ಚರ (ಚಲನಶೀಲ)', hi: 'चर (गतिशील)', ta: 'சரா (இயங்கும்)', te: 'చర (చలనశీల)', ml: 'ചര (ചലനാത്മകം)', sa: 'चरम् (गतिशीलम्)', en: 'Chara (Movable)' },
  };

  for (const [key, map] of Object.entries(natureMap)) {
    if (nature.toLowerCase().includes(key.toLowerCase())) {
      return map[lang] || map['en'] || nature;
    }
  }
  return nature;
}

// Localized Karana Type (Movable vs Fixed)
export function getLocalizedKaranaType(type: string, lang: SupportedLanguage = 'en'): string {
  if (!type) return '';
  if (type.toLowerCase().includes('movable')) {
    switch (lang) {
      case 'kn': return 'ಚರ ಕರಣ';
      case 'hi': return 'चर करण';
      case 'ta': return 'சர கரணம்';
      case 'te': return 'చర కరణం';
      case 'ml': return 'ചര കരണം';
      case 'sa': return 'चरकरणम्';
      default: return 'Movable';
    }
  }
  if (type.toLowerCase().includes('fixed')) {
    switch (lang) {
      case 'kn': return 'ಸ್ಥಿರ ಕರಣ';
      case 'hi': return 'स्थिर करण';
      case 'ta': return 'ஸ்திர கரணம்';
      case 'te': return 'స్థిర కరణం';
      case 'ml': return 'സ്ഥിര കരണം';
      case 'sa': return 'स्थिरकरणम्';
      default: return 'Fixed';
    }
  }
  return type;
}

// Localized Choghadiya Nature
export function getLocalizedChoghadiyaNature(nature: string, lang: SupportedLanguage = 'en'): string {
  if (!nature) return '';
  const natureMap: Record<string, Record<SupportedLanguage, string>> = {
    Amrit: { kn: 'ಅಮೃತ (ಶ್ರೇಷ್ಠ)', hi: 'अमृत (उत्तम)', ta: 'அமிர்தம் (சிறந்தது)', te: 'అమృత (శ్రేష్ఠం)', ml: 'അമൃതം (ഉത്തമം)', sa: 'अमृतम् (श्रेष्ठम्)', en: 'Amrit (Best)' },
    Shubh: { kn: 'ಶುಭ (ಮಂಗಳಕರ)', hi: 'शुभ (मंगलकारी)', ta: 'சுபம் (மங்கலம்)', te: 'శుభ (మంగళకరం)', ml: 'ശുഭം (മംഗളകരം)', sa: 'शुभम् (मङ्गलप्रदम्)', en: 'Shubh (Auspicious)' },
    Labh: { kn: 'ಲಾಭ (ಧನವೃದ್ಧಿ)', hi: 'लाभ (धनवृद्धि)', ta: 'லாபம் (வளர்ச்சி)', te: 'లాభ (ధనవృద్ధి)', ml: 'ലാഭം (ധനവർദ്ധനവ്)', sa: 'लाभम् (समृद्धिदम्)', en: 'Labh (Gainful)' },
    Chal: { kn: 'ಚಲ (ಸಾಮಾನ್ಯ)', hi: 'चल (सामान्य)', ta: 'சலம் (நடுத்தர)', te: 'చల (మధ్యమం)', ml: 'ചലം (സാധാരണം)', sa: 'चलम् (मध्यमम्)', en: 'Chal (Neutral)' },
    Rog: { kn: 'ರೋಗ (ತ್ಯಾಜ್ಯ)', hi: 'रोग (अशुभ)', ta: 'ரோகம் (தவிர்க்கவும்)', te: 'రోగ (వర్జ్యం)', ml: 'രോഗം (വർജ്ജ്യം)', sa: 'रोगम् (त्याज्यम्)', en: 'Rog (Inauspicious)' },
    Kaal: { kn: 'ಕಾಲ (ಹಾನಿಕರ)', hi: 'काल (हानिकर)', ta: 'காலம் (தீங்கு)', te: 'కాల (హానికరం)', ml: 'കാലം (അശുഭം)', sa: 'कालम् (विनाशकम्)', en: 'Kaal (Harmful)' },
    Udveg: { kn: 'ಉದ್ವೇಗ (ಅಶಾಂತಿ)', hi: 'उद्वेग (अशांति)', ta: 'உத்வேகம் (பதற்றம்)', te: 'ఉద్వేగ (ఆందోళన)', ml: 'ഉദ്വേഗം (അശാന്തി)', sa: 'उद्वेगम् (चित्तोद्वेगः)', en: 'Udveg (Agitating)' },
  };

  for (const [key, map] of Object.entries(natureMap)) {
    if (nature.toLowerCase().includes(key.toLowerCase())) {
      return map[lang] || map['en'] || nature;
    }
  }
  return nature;
}

// Localized User Name if using default labels
export function getLocalizedUserName(name: string, lang: SupportedLanguage = 'en'): string {
  if (!name || name === 'Devotee') {
    switch (lang) {
      case 'kn': return 'ಭಕ್ತ';
      case 'hi': return 'भक्त';
      case 'ta': return 'பக்தர்';
      case 'te': return 'భక్తుడు';
      case 'ml': return 'ഭക്തൻ';
      case 'sa': return 'भक्तः';
      default: return 'Devotee';
    }
  }
  if (name === 'Guest Devotee' || name === 'Guest') {
    switch (lang) {
      case 'kn': return 'ಅತಿಥಿ ಭಕ್ತ';
      case 'hi': return 'अतिथि भक्त';
      case 'ta': return 'விருந்தினர் பக்தர்';
      case 'te': return 'అతిథి భక్తుడు';
      case 'ml': return 'അതിഥി ഭക്തൻ';
      case 'sa': return 'अतिथिभक्तः';
      default: return 'Guest';
    }
  }
  return name;
}

// Localized Event Category
export function getLocalizedEventCategory(category: string, lang: SupportedLanguage = 'en'): string {
  if (!category) return '';
  switch (category.toLowerCase()) {
    case 'festival':
      switch (lang) {
        case 'kn': return 'ಹಬ್ಬ / ಉತ್ಸವ';
        case 'hi': return 'उत्सव';
        case 'ta': return 'திருவிழா';
        case 'te': return 'పండుగ';
        case 'ml': return 'ഉത്സവം';
        case 'sa': return 'उत्सवः';
        default: return 'Festival';
      }
    case 'vrat':
      switch (lang) {
        case 'kn': return 'ವ್ರತ / ಉಪವಾಸ';
        case 'hi': return 'व्रत एवं उपवास';
        case 'ta': return 'விரதம்';
        case 'te': return 'వ్రతం / ఉపవాసం';
        case 'ml': return 'വ്രതം';
        case 'sa': return 'व्रतम्';
        default: return 'Vrat';
      }
    case 'business_deal':
      switch (lang) {
        case 'kn': return 'ವ್ಯಾಪಾರ ಮುಹೂರ್ತ';
        case 'hi': return 'व्यापार मुहूर्त';
        case 'ta': return 'வணிக முகூர்த்தம்';
        case 'te': return 'వ్యాపార ముహూర్తం';
        case 'ml': return 'വ്യാപാര മുഹൂർത്തം';
        case 'sa': return 'वाणिज्यमुहूर्तः';
        default: return 'Business Deal';
      }
    case 'wedding_prep':
      switch (lang) {
        case 'kn': return 'ವಿವಾಹ ಸಿದ್ಧತೆ';
        case 'hi': return 'विवाह तैयारी';
        case 'ta': return 'திருமண ஏற்பாடு';
        case 'te': return 'వివాహ సన్నాహాలు';
        case 'ml': return 'വിവാഹ ഒരുക്കം';
        case 'sa': return 'विवाहसन्नाहः';
        default: return 'Wedding Prep';
      }
    case 'family_ritual':
      switch (lang) {
        case 'kn': return 'ಕುಟುಂಬ ಪೂಜೆ';
        case 'hi': return 'पारिवारिक पूजा';
        case 'ta': return 'குடும்ப பூஜை';
        case 'te': return 'కుటుంబ పూజ';
        case 'ml': return 'കുടുംബ പൂജ';
        case 'sa': return 'पारिवारिकपूजा';
        default: return 'Family Ritual';
      }
    case 'muhurta':
      switch (lang) {
        case 'kn': return 'ಶುಭ ಮುಹೂರ್ತ';
        case 'hi': return 'शुभ मुहूर्त';
        case 'ta': return 'சுப முகூர்த்தம்';
        case 'te': return 'శుభ ముహూర్తం';
        case 'ml': return 'ശുഭ മുഹൂർത്തം';
        case 'sa': return 'शुभमुहूर्तः';
        default: return 'Muhurta';
      }
    default:
      return category;
  }
}

// Localized Sampradaya Titles
export function getLocalizedSampradaya(sampradaya: string, lang: SupportedLanguage = 'en'): string {
  if (!sampradaya) return '';
  switch (sampradaya.toLowerCase()) {
    case 'smartha':
      switch (lang) {
        case 'kn': return 'ಸ್ಮಾರ್ಥ (ಅದ್ವೈತ - ಶೃಂಗೇರಿ)';
        case 'hi': return 'स्मार्त (अद्वैत - शृंगेरी)';
        case 'ta': return 'ஸ்மார்த்தா (அத்வைதம்)';
        case 'te': return 'స్మార్త (అద్వైతం)';
        case 'ml': return 'സ്മാർത്ത (അദ്വൈതം)';
        case 'sa': return 'स्मार्तः (अद्वैतम्)';
        default: return 'Smartha (Advaita)';
      }
    case 'madhva':
      switch (lang) {
        case 'kn': return 'ಮಾಧ್ವ (ದ್ವೈತ - ಉಡುಪಿ)';
        case 'hi': return 'माध्व (द्वैत - उडुपी)';
        case 'ta': return 'மாத்வா (துவைதம்)';
        case 'te': return 'మాధ్వ (ద్వైతం)';
        case 'ml': return 'മാധ്വ (ദ്വൈതം)';
        case 'sa': return 'माध्वः (द्वैतम्)';
        default: return 'Madhva (Dvaita - Udupi)';
      }
    case 'vaishnava':
      switch (lang) {
        case 'kn': return 'ಶ್ರೀ ವೈಷ್ಣವ (ರಾಮಾನುಜ)';
        case 'hi': return 'श्री वैष्णव (रामानुज)';
        case 'ta': return 'ஸ்ரீ வைஷ்ணவம் (ராமானுஜர்)';
        case 'te': return 'శ్రీ వైష్ణవ (రామానుజ)';
        case 'ml': return 'ശ്രീ വൈഷ്ണവ (രാമാനുജൻ)';
        case 'sa': return 'श्रीवैष्णवः (रामानुजम्)';
        default: return 'Sri Vaishnava (Ramanuja)';
      }
    case 'shaiva':
      switch (lang) {
        case 'kn': return 'ಶೈವ / ವೀರಶೈವ';
        case 'hi': return 'शैव / वीरशैव';
        case 'ta': return 'சைவம் / வீரசைவம்';
        case 'te': return 'శైవ / వీరశైవ';
        case 'ml': return 'ശൈവ / വീരശൈവ';
        case 'sa': return 'शैवः / वीरशैवः';
        default: return 'Shaiva / Veerashaiva';
      }
    default:
      switch (lang) {
        case 'kn': return 'ಸಾಮಾನ್ಯ ಭಕ್ತ';
        case 'hi': return 'सामान्य भक्त';
        case 'ta': return 'பொது பக்தர்';
        case 'te': return 'సాధారణ భక్తుడు';
        case 'ml': return 'പൊതു ഭക്തൻ';
        case 'sa': return 'सामान्यभक्तः';
        default: return 'General Devotee';
      }
  }
}

// Localized Pada
export function getLocalizedPada(pada: number | string, lang: SupportedLanguage = 'en'): string {
  switch (lang) {
    case 'kn': return `ಪಾದ ${pada}`;
    case 'hi': return `चरण ${pada}`;
    case 'ta': return `பாதம் ${pada}`;
    case 'te': return `పాదం ${pada}`;
    case 'ml': return `പാദം ${pada}`;
    case 'sa': return `पादः ${pada}`;
    default: return `Pada ${pada}`;
  }
}




