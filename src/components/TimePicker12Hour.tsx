import React, { useMemo } from 'react';
import { Clock, Sun, Sunrise, Sunset, HelpCircle, Check } from 'lucide-react';
import { SupportedLanguage } from '../utils/translations';

export interface TimePicker12HourProps {
  value?: string | null;
  onChange: (time24: string) => void;
  language?: SupportedLanguage;
  fallbackMode?: 'sunrise' | 'noon';
  onFallbackModeChange?: (mode: 'sunrise' | 'noon') => void;
  compact?: boolean;
  label?: string;
  helperText?: string;
}

export function parseTimeTo12Hour(timeStr?: string | null): {
  hour12: number;
  minute: number;
  period: 'AM' | 'PM';
  isSet: boolean;
} {
  if (!timeStr || typeof timeStr !== 'string') {
    return { hour12: 6, minute: 30, period: 'AM', isSet: false };
  }

  const trimmed = timeStr.trim();
  if (!trimmed || trimmed === 'unknown' || trimmed === '--:--') {
    return { hour12: 6, minute: 30, period: 'AM', isSet: false };
  }

  // Check if string already contains AM/PM
  const ampmMatch = trimmed.match(/^(\d{1,2}):(\d{1,2})\s*(am|pm)?$/i);
  if (ampmMatch) {
    let h = parseInt(ampmMatch[1], 10);
    const m = parseInt(ampmMatch[2], 10);
    const meridiem = ampmMatch[3]?.toUpperCase();

    if (!isNaN(h) && !isNaN(m)) {
      const validMinute = Math.max(0, Math.min(59, m));
      if (meridiem === 'AM' || meridiem === 'PM') {
        const validHour = Math.max(1, Math.min(12, h));
        return { hour12: validHour, minute: validMinute, period: meridiem, isSet: true };
      }

      // 24-hour format
      let period: 'AM' | 'PM' = 'AM';
      let hour12 = h;
      if (h >= 12) {
        period = 'PM';
        hour12 = h === 12 ? 12 : h - 12;
      } else if (h === 0) {
        hour12 = 12;
      }
      return {
        hour12: Math.max(1, Math.min(12, hour12)),
        minute: validMinute,
        period,
        isSet: true,
      };
    }
  }

  return { hour12: 6, minute: 30, period: 'AM', isSet: false };
}

export function format12To24(hour12: number, minute: number, period: 'AM' | 'PM'): string {
  let h24 = hour12 % 12;
  if (period === 'PM') {
    h24 += 12;
  }
  const hh = String(h24).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function getVedicTimeWindowLabel(
  hour12: number,
  period: 'AM' | 'PM',
  lang: SupportedLanguage = 'en'
): string {
  let h24 = hour12 % 12;
  if (period === 'PM') h24 += 12;

  if (h24 >= 4 && h24 < 6) {
    return lang === 'kn' ? 'ಬ್ರಹ್ಮ ಮುಹೂರ್ತ (Brahma Muhurta)' : 'Brahma Muhurta';
  }
  if (h24 >= 6 && h24 < 9) {
    return lang === 'kn' ? 'ಪ್ರಾತಃಕಾಲ (Morning / Sunrise)' : 'Pratah Kala (Morning)';
  }
  if (h24 >= 9 && h24 < 12) {
    return lang === 'kn' ? 'ಸಂಗವ ಕಾಲ (Forenoon)' : 'Sangava Kala (Forenoon)';
  }
  if (h24 >= 12 && h24 < 14) {
    return lang === 'kn' ? 'ಮಧ್ಯಾಹ್ನ (Madhyahna / Noon)' : 'Madhyahna (Noon)';
  }
  if (h24 >= 14 && h24 < 17) {
    return lang === 'kn' ? 'ಅಪರಾಹ್ನ (Afternoon)' : 'Aparahna (Afternoon)';
  }
  if (h24 >= 17 && h24 < 19) {
    return lang === 'kn' ? 'ಸಾಯಾಹ್ನ / ಪ್ರದೋಷ (Sunset / Sandhya)' : 'Sayahna / Sandhya (Dusk)';
  }
  if (h24 >= 19 && h24 < 23) {
    return lang === 'kn' ? 'ಪ್ರದೋಷ / ರಾತ್ರಿ (Night)' : 'Pradosha / Ratri (Night)';
  }
  return lang === 'kn' ? 'ನಿಶೀಥ ಕಾಲ (Midnight)' : 'Nisitha Kala (Late Night)';
}

export const TimePicker12Hour: React.FC<TimePicker12HourProps> = ({
  value,
  onChange,
  language = 'en',
  fallbackMode = 'sunrise',
  onFallbackModeChange,
  compact = false,
  label,
  helperText,
}) => {
  const { hour12, minute, period, isSet } = useMemo(() => parseTimeTo12Hour(value), [value]);

  const updateTime = (newHour: number, newMin: number, newPeriod: 'AM' | 'PM') => {
    const time24 = format12To24(newHour, newMin, newPeriod);
    onChange(time24);
  };

  const handleHourChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newHour = parseInt(e.target.value, 10);
    updateTime(newHour, minute, period);
  };

  const handleMinuteChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newMin = parseInt(e.target.value, 10);
    updateTime(hour12, newMin, period);
  };

  const handlePeriodChange = (newPeriod: 'AM' | 'PM') => {
    updateTime(hour12, minute, newPeriod);
  };

  const handlePreset = (preset24: string) => {
    onChange(preset24);
  };

  const formattedDisplay = `${String(hour12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${period}`;
  const vedicKala = getVedicTimeWindowLabel(hour12, period, language);

  const hoursList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const minutesList = Array.from({ length: 60 }, (_, i) => i);

  return (
    <div className="space-y-2">
      {/* Label and Subtitle */}
      {!compact && (
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-700" />
            <span>
              {label || (language === 'kn' ? 'ಜನ್ಮ ಸಮಯ (12 ಗಂಟೆ AM/PM)' : 'Time of Birth (12-Hour AM/PM)')}
            </span>
          </label>
          <span className="text-[10px] font-medium text-stone-500">
            {helperText ||
              (language === 'kn'
                ? 'ತಿಳಿದಿಲ್ಲದಿದ್ದರೆ 06:00 AM ಅಥವಾ 12:00 PM ಬಳಸಿ'
                : '12-Hour System with AM/PM')}
          </span>
        </div>
      )}

      {/* 12-Hour Time Selector Container */}
      <div className="bg-amber-50/50 border border-amber-300/80 rounded-2xl p-2.5 sm:p-3 shadow-2xs">
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap sm:flex-nowrap">
          {/* Hour Selector */}
          <div className="flex-1 min-w-[70px]">
            <label className="block text-[10px] font-bold text-amber-900 uppercase tracking-wider mb-1 text-center">
              {language === 'kn' ? 'ಗಂಟೆ (Hour)' : 'Hour'}
            </label>
            <div className="relative">
              <select
                value={hour12}
                onChange={handleHourChange}
                className="w-full py-2 px-2.5 sm:px-3 bg-white border border-amber-300 rounded-xl text-center font-bold text-sm sm:text-base text-slate-900 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 shadow-2xs appearance-none cursor-pointer"
              >
                {hoursList.map((h) => (
                  <option key={h} value={h} className="text-center font-bold">
                    {String(h).padStart(2, '0')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Colon Divider */}
          <div className="pt-4 font-bold text-lg text-amber-700 select-none">:</div>

          {/* Minute Selector */}
          <div className="flex-1 min-w-[70px]">
            <label className="block text-[10px] font-bold text-amber-900 uppercase tracking-wider mb-1 text-center">
              {language === 'kn' ? 'ನಿಮಿಷ (Min)' : 'Minute'}
            </label>
            <div className="relative">
              <select
                value={minute}
                onChange={handleMinuteChange}
                className="w-full py-2 px-2.5 sm:px-3 bg-white border border-amber-300 rounded-xl text-center font-bold text-sm sm:text-base text-slate-900 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 shadow-2xs appearance-none cursor-pointer"
              >
                {minutesList.map((m) => (
                  <option key={m} value={m} className="text-center font-bold">
                    {String(m).padStart(2, '0')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* AM / PM Segmented Control */}
          <div className="flex-1 min-w-[130px]">
            <label className="block text-[10px] font-bold text-amber-900 uppercase tracking-wider mb-1 text-center">
              {language === 'kn' ? 'ಅವಧಿ (AM / PM)' : 'Period'}
            </label>
            <div className="flex items-center bg-stone-200/70 p-1 rounded-xl border border-stone-300 shadow-inner">
              <button
                type="button"
                onClick={() => handlePeriodChange('AM')}
                className={`flex-1 py-1.5 px-2 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  period === 'AM' && isSet !== false
                    ? 'bg-amber-600 text-white shadow-xs border border-amber-500'
                    : 'text-stone-700 hover:text-stone-900 hover:bg-white/60'
                }`}
                title={language === 'kn' ? 'ಪೂರ್ವಾಹ್ನ (AM - ಬೆಳಿಗ್ಗೆ/ರಾತ್ರಿ)' : 'Ante Meridiem (AM - Morning)'}
              >
                <span>AM</span>
                <span className="text-[9px] opacity-80 font-normal hidden sm:inline">
                  {language === 'kn' ? 'ಬೆಳಿಗ್ಗೆ' : 'Morn'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handlePeriodChange('PM')}
                className={`flex-1 py-1.5 px-2 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  period === 'PM' && isSet !== false
                    ? 'bg-amber-600 text-white shadow-xs border border-amber-500'
                    : 'text-stone-700 hover:text-stone-900 hover:bg-white/60'
                }`}
                title={language === 'kn' ? 'ಅಪರಾಹ್ನ (PM - ಮಧ್ಯಾಹ್ನ/ಸಂಜೆ)' : 'Post Meridiem (PM - Afternoon/Evening)'}
              >
                <span>PM</span>
                <span className="text-[9px] opacity-80 font-normal hidden sm:inline">
                  {language === 'kn' ? 'ಸಂಜೆ' : 'Eve'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Selected 12-Hour Badge & Vedic Kala */}
        <div className="mt-2.5 pt-2 border-t border-amber-200/80 flex items-center justify-between text-xs flex-wrap gap-2">
          <div className="flex items-center gap-1.5 text-amber-950 font-bold">
            <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-amber-200 text-amber-800 text-[10px]">
              ✓
            </span>
            <span>
              {language === 'kn' ? 'ಆಯ್ಕೆಮಾಡಿದ ಸಮಯ:' : 'Selected:'}{' '}
              <span className="text-amber-800 font-extrabold tracking-wide font-mono bg-white px-2 py-0.5 rounded-md border border-amber-300">
                {isSet === false ? (
                  <span className="text-stone-500 italic">
                    {language === 'kn'
                      ? `ತಿಳಿದಿಲ್ಲ (${fallbackMode === 'noon' ? '12:00 PM' : '06:00 AM'})`
                      : `Not specified (${fallbackMode === 'noon' ? '12:00 PM' : '06:00 AM'})`}
                  </span>
                ) : (
                  formattedDisplay
                )}
              </span>
            </span>
          </div>

          <span className="text-[11px] font-semibold text-amber-800/90 bg-amber-100/70 px-2 py-0.5 rounded-md border border-amber-200">
            {vedicKala}
          </span>
        </div>
      </div>

      {/* Quick 12-Hour Presets */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            if (onFallbackModeChange) onFallbackModeChange('sunrise');
            handlePreset('06:00');
          }}
          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer flex items-center gap-1 ${
            value === '06:00'
              ? 'bg-amber-100 border-amber-400 text-amber-950 shadow-2xs'
              : 'bg-stone-50 hover:bg-amber-50 border-stone-200 text-stone-600'
          }`}
        >
          <Sunrise className="w-3 h-3 text-amber-600" />
          <span>{language === 'kn' ? 'ಸೂರ್ಯೋದಯ 06:00 AM' : 'Sunrise (06:00 AM)'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (onFallbackModeChange) onFallbackModeChange('noon');
            handlePreset('12:00');
          }}
          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer flex items-center gap-1 ${
            value === '12:00'
              ? 'bg-amber-100 border-amber-400 text-amber-950 shadow-2xs'
              : 'bg-stone-50 hover:bg-amber-50 border-stone-200 text-stone-600'
          }`}
        >
          <Sun className="w-3 h-3 text-amber-600" />
          <span>{language === 'kn' ? 'ಮಧ್ಯಾಹ್ನ 12:00 PM' : 'Noon (12:00 PM)'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            handlePreset('18:00');
          }}
          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer flex items-center gap-1 ${
            value === '18:00'
              ? 'bg-amber-100 border-amber-400 text-amber-950 shadow-2xs'
              : 'bg-stone-50 hover:bg-amber-50 border-stone-200 text-stone-600'
          }`}
        >
          <Sunset className="w-3 h-3 text-orange-600" />
          <span>{language === 'kn' ? 'ಸೂರ್ಯಾಸ್ತ 06:00 PM' : 'Sunset (06:00 PM)'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onChange('');
          }}
          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer flex items-center gap-1 ${
            !value || !value.trim()
              ? 'bg-amber-100 border-amber-400 text-amber-950 shadow-2xs'
              : 'bg-stone-50 hover:bg-amber-50 border-stone-200 text-stone-600'
          }`}
        >
          <HelpCircle className="w-3 h-3 text-stone-500" />
          <span>
            {language === 'kn'
              ? `ತಿಳಿದಿಲ್ಲ (${fallbackMode === 'noon' ? '12:00 PM' : '06:00 AM'})`
              : `Time Unknown (Use ${fallbackMode === 'noon' ? '12:00 PM' : '06:00 AM'})`}
          </span>
        </button>
      </div>
    </div>
  );
};
