import React, { useState, useMemo } from 'react';
import {
  X,
  MapPin,
  Search,
  Globe,
  Compass,
  Check,
  Building2,
  Navigation,
  Loader2,
  Sliders,
  Sparkles,
} from 'lucide-react';
import {
  INDIAN_STATES,
  POPULAR_INDIA_LOCATIONS,
  WORLDWIDE_LOCATIONS,
  LocationItem,
  searchLocations,
} from '../utils/indiaLocations';
import { detectUserGPSLocation, GPSLocationResult } from '../utils/gpsLocation';
import { SupportedLanguage, getTranslation } from '../utils/translations';

export interface LocationSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLocation?: string;
  currentCountry?: string;
  currentLat?: number;
  currentLng?: number;
  language?: SupportedLanguage;
  onSelectLocation: (loc: {
    location: string;
    state?: string;
    district?: string;
    country: string;
    latitude: number;
    longitude: number;
    tzOffsetHours: number;
  }) => void;
}

const POPULAR_HUBS = [
  { name: 'Bengaluru', state: 'Karnataka', country: 'India', lat: 12.9716, lng: 77.5946, tzOffsetHours: 5.5 },
  { name: 'Udupi', state: 'Karnataka', country: 'India', lat: 13.3409, lng: 74.7421, tzOffsetHours: 5.5 },
  { name: 'Mysuru', state: 'Karnataka', country: 'India', lat: 12.2958, lng: 76.6394, tzOffsetHours: 5.5 },
  { name: 'Tirupati', state: 'Andhra Pradesh', country: 'India', lat: 13.6288, lng: 79.4192, tzOffsetHours: 5.5 },
  { name: 'Varanasi', state: 'Uttar Pradesh', country: 'India', lat: 25.3176, lng: 82.9739, tzOffsetHours: 5.5 },
  { name: 'Mumbai', state: 'Maharashtra', country: 'India', lat: 19.076, lng: 72.8777, tzOffsetHours: 5.5 },
  { name: 'Chennai', state: 'Tamil Nadu', country: 'India', lat: 13.0827, lng: 80.2707, tzOffsetHours: 5.5 },
  { name: 'New Delhi', state: 'Delhi', country: 'India', lat: 28.6139, lng: 77.209, tzOffsetHours: 5.5 },
  { name: 'London', state: '', country: 'United Kingdom', lat: 51.5074, lng: -0.1278, tzOffsetHours: 1.0 },
  { name: 'New York', state: 'NY', country: 'USA', lat: 40.7128, lng: -74.006, tzOffsetHours: -4.0 },
  { name: 'Dubai', state: '', country: 'UAE', lat: 25.2048, lng: 55.2708, tzOffsetHours: 4.0 },
  { name: 'Singapore', state: '', country: 'Singapore', lat: 1.3521, lng: 103.8198, tzOffsetHours: 8.0 },
];

export const LocationSelectorModal: React.FC<LocationSelectorModalProps> = ({
  isOpen,
  onClose,
  currentLocation,
  language = 'en',
  onSelectLocation,
}) => {
  const [activeTab, setActiveTab] = useState<'india' | 'world' | 'custom'>('india');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState<string>('Karnataka');
  const [isDetectingGPS, setIsDetectingGPS] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Custom coordinate input states
  const [customName, setCustomName] = useState('');
  const [customLat, setCustomLat] = useState('12.9716');
  const [customLng, setCustomLng] = useState('77.5946');
  const [customTz, setCustomTz] = useState('5.5');
  const [customCountry, setCustomCountry] = useState('India');

  // Filtered list based on search or state
  const filteredList = useMemo(() => {
    if (searchQuery.trim().length > 0) {
      return searchLocations(searchQuery);
    }
    if (activeTab === 'india') {
      return POPULAR_INDIA_LOCATIONS.filter(
        (loc) => loc.state?.toLowerCase() === selectedState.toLowerCase()
      );
    }
    return WORLDWIDE_LOCATIONS;
  }, [searchQuery, activeTab, selectedState]);

  if (!isOpen) return null;

  const handlePick = (item: LocationItem) => {
    onSelectLocation({
      location: item.name,
      state: item.state,
      district: item.district,
      country: item.country,
      latitude: item.lat,
      longitude: item.lng,
      tzOffsetHours: item.tzOffsetHours,
    });
    onClose();
  };

  const handleAutoGPS = async () => {
    setIsDetectingGPS(true);
    setGpsError(null);

    try {
      const gpsResult = await detectUserGPSLocation();
      onSelectLocation({
        location: gpsResult.location,
        state: gpsResult.state,
        district: gpsResult.district,
        country: gpsResult.country,
        latitude: gpsResult.latitude,
        longitude: gpsResult.longitude,
        tzOffsetHours: gpsResult.tzOffsetHours,
      });
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'GPS detection failed';
      setGpsError(msg);
    } finally {
      setIsDetectingGPS(false);
    }
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(customLat);
    const lng = parseFloat(customLng);
    const tz = parseFloat(customTz);

    if (isNaN(lat) || isNaN(lng)) return;

    onSelectLocation({
      location: customName.trim() || 'Custom Coordinates',
      country: customCountry.trim() || 'Custom',
      latitude: lat,
      longitude: lng,
      tzOffsetHours: isNaN(tz) ? 5.5 : tz,
    });
    onClose();
  };

  const t = (k: string) => getTranslation(language, k);
  const isKannada = language === 'kn';

  const getSearchPlaceholder = () => {
    switch (language) {
      case 'kn': return 'ಮೊದಲ ಅಕ್ಷರ ಟೈಪ್ ಮಾಡಿ (ಉದಾ: ಬ, ಉ, ಮ, ಕ) - ಭಾರತದ ಎಲ್ಲಾ ನಗರ, ಜಿಲ್ಲೆ, ತಾಲೂಕು, ಗ್ರಾಮಗಳು...';
      case 'hi': return 'पहला अक्षर टाइप करें (उदा: व, क, ब, म) - भारत के सभी शहर, जिले, तहसील एवं गांव...';
      case 'ta': return 'முதல் எழுத்தை தட்டச்சு செய்க - இந்தியாவின் அனைத்து நகரங்கள், மாவட்டங்கள், கிராமங்கள்...';
      case 'te': return 'మొదటి అక్షరం టైప్ చేయండి - భారతదేశంలోని అన్ని నగరాలు, జిల్లాలు, గ్రామాలు...';
      case 'ml': return 'ആദ്യ അക്ഷരം ടൈപ്പ് ചെയ്യുക - ഇന്ത്യയിലെ എല്ലാ നഗരങ്ങളും, ജില്ലകളും, ഗ്രാമങ്ങളും...';
      case 'sa': return 'प्रथमम् अक्षरं लिखतु - भारतस्य सर्वाणि नगराणि, जनपदाः ग्रामाश्च...';
      default: return 'Type first letter (e.g. B for Bengaluru, U for Udupi) - All Indian cities, districts & villages...';
    }
  };

  const getIndiaTabLabel = () => {
    switch (language) {
      case 'kn': return 'ಭಾರತದ ರಾಜ್ಯಗಳು & ಜಿಲ್ಲೆಗಳು';
      case 'hi': return 'भारत (राज्य एवं जिले)';
      case 'ta': return 'இந்தியா (மாநிலங்கள் & மாவட்டங்கள்)';
      case 'te': return 'భారతదేశం (రాష్ట్రాలు & జిల్లాలు)';
      case 'ml': return 'ഇന്ത്യ (സംസ്ഥാനങ്ങളും ജില്ലകളും)';
      case 'sa': return 'भारतम् (राज्यानि जनपदाश्च)';
      default: return 'India (States & Districts)';
    }
  };

  const getWorldTabLabel = () => {
    switch (language) {
      case 'kn': return 'ಜಾಗತಿಕ ನಗರಗಳು (NRI)';
      case 'hi': return 'वैश्विक शहर (NRI)';
      case 'ta': return 'உலகளாவிய நகரங்கள் (NRI)';
      case 'te': return 'ప్రపంచ నగరాలు (NRI)';
      case 'ml': return 'ആഗോള നഗരങ്ങൾ (NRI)';
      case 'sa': return 'वैश्विक नगराणि';
      default: return 'Worldwide / NRI';
    }
  };

  const getCustomTabLabel = () => {
    switch (language) {
      case 'kn': return 'ಕಸ್ಟಮ್ ನಿರ್ದೇಶಾಂಕ';
      case 'hi': return 'कस्टम निर्देशांक';
      case 'ta': return 'தனிப்பயன் ஆயத்தொலைவுகள்';
      case 'te': return 'అనుకూల కోఆర్డినేట్లు';
      case 'ml': return 'കസ്റ്റം കോർഡിനേറ്റുകൾ';
      case 'sa': return 'ಸ್ವಚ್ಛಂದ ನಿರ್ದೇಶಾಂಕಃ';
      default: return 'Custom Lat/Lng';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-t-2xl sm:rounded-3xl shadow-2xl border border-amber-300 w-full max-w-2xl h-[92dvh] sm:h-auto sm:max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95">
        
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 shrink-0 bg-gradient-to-r from-amber-700 via-orange-600 to-amber-800 px-4 sm:px-6 py-3.5 sm:py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-xs">
              <MapPin className="w-5 h-5 text-amber-200" />
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold">
                Current Living Location
              </h2>
              <p className="text-[11px] text-amber-100/90">
                Drives daily Panchang sunrise/sunset, Rahu Kalam, Regional Vrats &amp; Neighboring Temples
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-white/20 text-white/90 hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label="Close Location Selector"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* GPS Auto-Detect Banner */}
        <div className="p-3.5 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-600 text-white flex items-center justify-center">
              <Compass className={`w-4 h-4 ${isDetectingGPS ? 'animate-spin' : ''}`} />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">
                {t('autoGpsTitle')}
              </div>
              <div className="text-[11px] text-stone-500">
                {currentLocation ? `${t('current')} ${currentLocation}` : t('autoGpsTitle')}
              </div>
            </div>
          </div>

          <button
            onClick={handleAutoGPS}
            disabled={isDetectingGPS}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 transition-all shadow-xs flex items-center justify-center gap-2 flex-shrink-0"
          >
            {isDetectingGPS ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-300" />
                <span>{t('locatingGps')}</span>
              </>
            ) : (
              <>
                <Navigation className="w-3.5 h-3.5 text-amber-400" />
                <span>{t('detectGpsBtn')}</span>
              </>
            )}
          </button>
        </div>

        {gpsError && (
          <div className="px-4 py-2 bg-rose-50 text-rose-800 text-xs border-b border-rose-200">
            ⚠️ {gpsError}
          </div>
        )}

        {/* Popular Hubs Quick Bar */}
        <div className="px-4 py-2 bg-stone-50/70 border-b border-stone-200 overflow-x-auto scrollbar-none flex items-center gap-1.5 text-xs">
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mr-1 flex-shrink-0">
            Quick:
          </span>
          {POPULAR_HUBS.map((hub) => (
            <button
              key={hub.name}
              onClick={() => {
                onSelectLocation({
                  location: hub.name,
                  state: hub.state,
                  country: hub.country,
                  latitude: hub.lat,
                  longitude: hub.lng,
                  tzOffsetHours: hub.tzOffsetHours,
                });
                onClose();
              }}
              className="px-2.5 py-1 rounded-lg text-xs bg-white hover:bg-amber-100 text-stone-700 border border-stone-200 hover:border-amber-300 whitespace-nowrap transition-colors"
            >
              {hub.name}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="p-3 border-b border-stone-200 bg-white">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={getSearchPlaceholder()}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-300 rounded-2xl text-xs sm:text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        {!searchQuery && (
          <div className="flex items-center border-b border-stone-200 px-5 pt-2 bg-stone-50">
            <button
              onClick={() => setActiveTab('india')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-bold border-b-2 transition-all ${
                activeTab === 'india'
                  ? 'border-amber-600 text-amber-800 bg-white rounded-t-xl shadow-2xs'
                  : 'border-transparent text-stone-500 hover:text-stone-800'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>{getIndiaTabLabel()}</span>
            </button>
            <button
              onClick={() => setActiveTab('world')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-bold border-b-2 transition-all ${
                activeTab === 'world'
                  ? 'border-amber-600 text-amber-800 bg-white rounded-t-xl shadow-2xs'
                  : 'border-transparent text-stone-500 hover:text-stone-800'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{getWorldTabLabel()}</span>
            </button>
            <button
              onClick={() => setActiveTab('custom')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-bold border-b-2 transition-all ${
                activeTab === 'custom'
                  ? 'border-amber-600 text-amber-800 bg-white rounded-t-xl shadow-2xs'
                  : 'border-transparent text-stone-500 hover:text-stone-800'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>{getCustomTabLabel()}</span>
            </button>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 overflow-hidden flex flex-col sm:flex-row min-h-[280px]">
          {activeTab === 'custom' && !searchQuery ? (
            <div className="flex-1 p-5 overflow-y-auto">
              <form onSubmit={handleApplyCustom} className="max-w-md mx-auto space-y-3">
                <div className="text-xs text-stone-600 mb-2">
                  {language === 'kn'
                    ? 'ನಿಖರವಾದ ಪಂಚಾಂಗ ಲೆಕ್ಕಾಚಾರಕ್ಕಾಗಿ ನಿಖರವಾದ GPS ಅಕ್ಷಾಂಶ, ರೇಖಾಂಶ ಮತ್ತು ಸಮಯವಲಯವನ್ನು ನಮೂದಿಸಿ.'
                    : language === 'hi'
                    ? 'सटीक पंचांग गणना के लिए सही GPS अक्षांश, देशांतर एवं समय क्षेत्र दर्ज करें।'
                    : language === 'ta'
                    ? 'துல்லியமான பஞ்சாங்க கணக்கீட்டிற்கு சரியான ஜிபிஎஸ் அட்சரேகை, தீர்க்கரேகை உள்ளிடவும்.'
                    : language === 'te'
                    ? 'ఖచ్చితమైన పంచాంగ గణనల కోసం జీపీఎస్ అక్షాంశం, రేఖాంశం నమోదు చేయండి.'
                    : language === 'ml'
                    ? 'കൃത്യമായ പഞ്ചാംഗ കണക്കുകൂട്ടലിനായി ജിപിഎസ് അക്ഷാംശവും രേഖാംശവും നൽകുക.'
                    : language === 'sa'
                    ? 'सूक्ष्मपञ्चाङ्गगणनायै यथार्थं जीपीएस अक्षांशं रेखांशं च प्रविशन्तु।'
                    : 'Enter exact GPS latitude, longitude, and timezone offset to compute precision Vedic ephemeris.'}
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-700 uppercase mb-1">
                    {language === 'kn' ? 'ಸ್ಥಳ / ನಗರದ ಹೆಸರು' : language === 'hi' ? 'स्थान / नगर का नाम' : language === 'ta' ? 'இடத்தின் பெயர் / நகரம்' : language === 'te' ? 'ప్రదేశం / నగరం పేరు' : language === 'ml' ? 'സ്ഥലത്തിന്റെ പേര് / നഗരം' : language === 'sa' ? 'स्थानस्य नगरस्य वा नाम' : 'Location Name / City'}
                  </label>
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="e.g. My Sacred Ashram, Tiruvannamalai"
                    className="w-full px-3 py-2 border rounded-xl text-xs"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 uppercase mb-1">
                      {language === 'kn' ? 'ಅಕ್ಷಾಂಶ (°N)' : language === 'hi' ? 'अक्षांश (°N)' : language === 'ta' ? 'அட்சரேகை (°N)' : language === 'te' ? 'అక్షాంశం (°N)' : language === 'ml' ? 'അക്ഷാംശം (°N)' : language === 'sa' ? 'अक्षांशः (°N)' : 'Latitude (°N)'}
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={customLat}
                      onChange={(e) => setCustomLat(e.target.value)}
                      className="w-full px-3 py-2 border rounded-xl text-xs font-mono"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 uppercase mb-1">
                      {language === 'kn' ? 'ರೇಖಾಂಶ (°E)' : language === 'hi' ? 'देशांतर (°E)' : language === 'ta' ? 'தீர்க்கரேகை (°E)' : language === 'te' ? 'రేఖాంశం (°E)' : language === 'ml' ? 'രേഖാംശം (°E)' : language === 'sa' ? 'रेखांशः (°E)' : 'Longitude (°E)'}
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={customLng}
                      onChange={(e) => setCustomLng(e.target.value)}
                      className="w-full px-3 py-2 border rounded-xl text-xs font-mono"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 uppercase mb-1">
                      {language === 'kn' ? 'ಸಮಯ ವಲಯ ವ್ಯತ್ಯಾಸ (ಗಂಟೆಗಳು)' : language === 'hi' ? 'समय क्षेत्र अंतर (घंटे)' : language === 'ta' ? 'நேர மண்டல வேறுபாடு (மணிநேரம்)' : language === 'te' ? 'సమయ మండలం వ్యత్యాసం (గంటలు)' : language === 'ml' ? 'സമയ മേഖല വ്യത്യാസം (മണിക്കൂറുകൾ)' : language === 'sa' ? 'समयक्षेत्रान्तरम् (होराः)' : 'Timezone Offset (Hours)'}
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={customTz}
                      onChange={(e) => setCustomTz(e.target.value)}
                      placeholder="e.g. 5.5 for IST"
                      className="w-full px-3 py-2 border rounded-xl text-xs font-mono"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 uppercase mb-1">
                      {language === 'kn' ? 'ದೇಶ' : language === 'hi' ? 'देश' : language === 'ta' ? 'நாடு' : language === 'te' ? 'దేశం' : language === 'ml' ? 'രാജ്യം' : language === 'sa' ? 'देशः' : 'Country'}
                    </label>
                    <input
                      type="text"
                      value={customCountry}
                      onChange={(e) => setCustomCountry(e.target.value)}
                      className="w-full px-3 py-2 border rounded-xl text-xs"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs mt-3 shadow-sm transition-colors"
                >
                  {language === 'kn' ? 'ಸ್ಥಳ ಖಚಿತಪಡಿಸಿ & ಅನ್ವಯಿಸಿ' : language === 'hi' ? 'स्थान पुष्टि करें एवं लागू करें' : language === 'ta' ? 'இடத்தை உறுதி செய்து பயன்படுத்துக' : language === 'te' ? 'స్థలాన్ని ధృవీకరించి వర్తింపజేయండి' : language === 'ml' ? 'സ്ഥലം സ്ഥിരീകരിച്ച് പ്രയോഗിക്കുക' : language === 'sa' ? 'स्थानं निश्चिनुत प्रयुङ्क्तां च' : 'Apply Custom Location Coordinates'}
                </button>
              </form>
            </div>
          ) : (
            <>
              {/* State Selector Sidebar for India Tab */}
              {!searchQuery && activeTab === 'india' && (
                <div className="w-full sm:w-48 sm:border-r border-stone-200 overflow-y-auto max-h-36 sm:max-h-[380px] bg-stone-50/70 p-2 space-y-1">
                  <div className="px-2 py-1 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    {language === 'kn' ? 'ರಾಜ್ಯ ಆಯ್ಕೆ' : language === 'hi' ? 'राज्य चुनें' : language === 'ta' ? 'மாநிலங்கள்' : language === 'te' ? 'రాష్ట్రాలు' : language === 'ml' ? 'സംസ്ഥാനങ്ങൾ' : language === 'sa' ? 'राज्यानि' : 'States'}
                  </div>
                  {INDIAN_STATES.map((st) => (
                    <button
                      key={st}
                      onClick={() => setSelectedState(st)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                        selectedState === st
                          ? 'bg-amber-100 text-amber-950 font-bold shadow-2xs'
                          : 'text-stone-600 hover:bg-stone-200/60'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              )}

              {/* District / Town List */}
              <div className="flex-1 overflow-y-auto max-h-[380px] p-3 divide-y divide-stone-100">
                {filteredList.length === 0 ? (
                  <div className="py-12 text-center text-xs text-stone-400">
                    No locations matched your query. Try searching another town or enter custom coordinates.
                  </div>
                ) : (
                  filteredList.map((loc) => {
                    const isSelected =
                      currentLocation &&
                      (currentLocation.toLowerCase().includes(loc.name.toLowerCase()) ||
                        loc.name.toLowerCase().includes(currentLocation.toLowerCase()));

                    return (
                      <button
                        key={`${loc.name}_${loc.lat}_${loc.lng}`}
                        onClick={() => handlePick(loc)}
                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between text-xs transition-colors ${
                          isSelected
                            ? 'bg-amber-50 text-amber-950 font-bold'
                            : 'hover:bg-stone-50 text-stone-700'
                        }`}
                      >
                        <div>
                          <div className="font-semibold text-stone-900">{loc.name}</div>
                          <div className="text-[11px] text-stone-500">
                            {loc.district ? `${loc.district}, ` : ''}
                            {loc.state ? `${loc.state}, ` : ''}
                            {loc.country}
                          </div>
                        </div>

                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center flex-shrink-0">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
