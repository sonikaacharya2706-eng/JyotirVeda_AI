import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Search, Building2, Home, Landmark, Sparkles, Loader2, X } from 'lucide-react';
import { searchAllIndiaLocations, ExtendedLocationItem } from '../utils/allIndiaLocationsData';
import { SupportedLanguage } from '../utils/translations';

interface IndianLocationAutocompleteProps {
  value: string;
  onChange: (locationName: string, item?: ExtendedLocationItem) => void;
  placeholder?: string;
  language?: SupportedLanguage;
  className?: string;
  autoFocus?: boolean;
}

export const IndianLocationAutocomplete: React.FC<IndianLocationAutocompleteProps> = ({
  value,
  onChange,
  placeholder,
  language = 'en',
  className = '',
  autoFocus = false,
}) => {
  const [inputValue, setInputValue] = useState(value || '');
  const [isOpen, setIsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<ExtendedLocationItem[]>([]);
  const [isLoadingRemote, setIsLoadingRemote] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setInputValue(value || '');
  }, [value]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Live search triggered on the FIRST LETTER typed
  useEffect(() => {
    const q = inputValue.trim();
    if (q.length < 1) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    // 1. Instant local search from comprehensive All-India dataset (cities, districts, taluks, villages)
    const localResults = searchAllIndiaLocations(q, 25);
    setSuggestions(localResults);
    setIsOpen(true);
    setSelectedIndex(-1);

    // 2. Debounced query to OpenStreetMap Nominatim India for rare villages not in local cache
    const timer = setTimeout(async () => {
      if (q.length >= 2 && localResults.length < 10) {
        setIsLoadingRemote(true);
        try {
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&limit=8&q=${encodeURIComponent(
              q
            )}`
          );
          if (resp.ok) {
            const data = await resp.json();
            if (Array.isArray(data) && data.length > 0) {
              const remoteItems: ExtendedLocationItem[] = data.map((item: any) => {
                const parts = (item.display_name || '').split(',').map((s: string) => s.trim());
                const placeName = parts[0] || item.name;
                const state = parts.length > 2 ? parts[parts.length - 2] : 'India';
                const district = parts.length > 3 ? parts[parts.length - 3] : undefined;
                return {
                  name: `${placeName}, ${state}`,
                  district: district,
                  state: state,
                  country: 'India',
                  lat: parseFloat(item.lat),
                  lng: parseFloat(item.lon),
                  timezone: 'Asia/Kolkata',
                  tzOffsetHours: 5.5,
                  category: item.type === 'village' ? 'village' : item.type === 'city' ? 'city' : 'town',
                };
              });

              // Merge unique
              setSuggestions((prev) => {
                const seen = new Set(prev.map((p) => p.name.toLowerCase()));
                const merged = [...prev];
                for (const r of remoteItems) {
                  if (!seen.has(r.name.toLowerCase())) {
                    seen.add(r.name.toLowerCase());
                    merged.push(r);
                  }
                }
                return merged.slice(0, 30);
              });
            }
          }
        } catch {
          // Fallback to local items gracefully
        } finally {
          setIsLoadingRemote(false);
        }
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [inputValue]);

  const handleSelect = (item: ExtendedLocationItem) => {
    const formatted = item.district && !item.name.includes(item.district)
      ? `${item.name}, ${item.district}, ${item.state || 'India'}`
      : `${item.name}${item.state && !item.name.includes(item.state) ? `, ${item.state}` : ''}`;
    
    setInputValue(formatted);
    onChange(formatted, item);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
        handleSelect(suggestions[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const getCategoryBadge = (category?: string) => {
    switch (category) {
      case 'village':
        return {
          icon: <Home className="w-3 h-3 text-emerald-600" />,
          label: language === 'kn' ? 'ಗ್ರಾಮ / ತಾಲೂಕು' : language === 'hi' ? 'ग्राम / तहसील' : 'Village / Town',
          color: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        };
      case 'heritage':
        return {
          icon: <Landmark className="w-3 h-3 text-amber-600" />,
          label: language === 'kn' ? 'ಕ್ಷೇತ್ರ / ತೀರ್ಥ' : language === 'hi' ? 'तीर्थ / क्षेत्र' : 'Sacred Kshetra',
          color: 'bg-amber-50 text-amber-900 border-amber-200',
        };
      case 'district':
        return {
          icon: <Building2 className="w-3 h-3 text-blue-600" />,
          label: language === 'kn' ? 'ಜಿಲ್ಲಾ ಕೇಂದ್ರ' : language === 'hi' ? 'जिला' : 'District',
          color: 'bg-blue-50 text-blue-800 border-blue-200',
        };
      default:
        return {
          icon: <MapPin className="w-3 h-3 text-purple-600" />,
          label: language === 'kn' ? 'ನಗರ' : language === 'hi' ? 'शहर' : 'City',
          color: 'bg-purple-50 text-purple-800 border-purple-200',
        };
    }
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div className="relative flex items-center">
        <MapPin className="w-4 h-4 text-amber-600 absolute left-3 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          autoFocus={autoFocus}
          onChange={(e) => {
            setInputValue(e.target.value);
            onChange(e.target.value);
          }}
          onFocus={() => {
            if (inputValue.trim().length >= 1) {
              setIsOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder={
            placeholder ||
            (language === 'kn'
              ? 'ಮೊದಲ ಅಕ್ಷರ ಟೈಪ್ ಮಾಡಿ (ಉದಾ: ಬ, ಉ, ವ, ಮ)...'
              : language === 'hi'
              ? 'पहला अक्षर टाइप करें (उदा: व, क, ब, म)...'
              : 'Type first letter (e.g. B for Bengaluru, U for Udupi, V for Varanasi)...')
          }
          className={`w-full pl-9 pr-9 py-2.5 bg-white border border-amber-300 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 shadow-2xs transition-all ${className}`}
        />

        {inputValue && (
          <button
            type="button"
            onClick={() => {
              setInputValue('');
              onChange('');
              setSuggestions([]);
              setIsOpen(false);
              inputRef.current?.focus();
            }}
            className="absolute right-2.5 p-1 text-stone-400 hover:text-stone-700 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Autocomplete Dropdown - Shown instantly from 1st typed letter */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white rounded-2xl shadow-2xl border-2 border-amber-300 max-h-72 overflow-y-auto divide-y divide-amber-100 animate-in fade-in duration-150">
          <div className="px-3.5 py-2 bg-gradient-to-r from-amber-50 to-orange-50 flex items-center justify-between text-[11px] font-bold text-amber-900 border-b border-amber-200">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-amber-600" />
              <span>
                {language === 'kn'
                  ? 'ಭಾರತದ ಎಲ್ಲಾ ನಗರ, ಜಿಲ್ಲೆ, ತಾಲೂಕು ಮತ್ತು ಗ್ರಾಮಗಳು'
                  : language === 'hi'
                  ? 'भारत के सभी शहर, जिले, कस्बे एवं गांव'
                  : 'All India Locations (Cities, Districts, Taluks & Villages)'}
              </span>
            </span>
            {isLoadingRemote && (
              <span className="flex items-center gap-1 text-[10px] text-amber-700">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>ಹುಡುಕಲಾಗುತ್ತಿದೆ...</span>
              </span>
            )}
          </div>

          {suggestions.length === 0 ? (
            <div className="p-4 text-center text-xs text-stone-500">
              {language === 'kn'
                ? `"${inputValue}" ಗೆ ಯಾವುದೇ ಸ್ಥಳ ಕಂಡುಬಂದಿಲ್ಲ. ಕಸ್ಟಮ್ ಹೆಸರನ್ನು ಹಾಗೆಯೇ ಬಳಸಬಹುದು.`
                : `No exact match found for "${inputValue}". You can continue using this name.`}
            </div>
          ) : (
            suggestions.map((item, idx) => {
              const badge = getCategoryBadge(item.category);
              const isSelected = idx === selectedIndex;

              return (
                <button
                  key={`${item.name}-${idx}`}
                  type="button"
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                    isSelected ? 'bg-amber-100/70 text-slate-900' : 'hover:bg-amber-50 text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-1.5 rounded-lg bg-amber-100 text-amber-800 shrink-0">
                      {badge.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-stone-500 truncate">
                        {item.district ? `${item.district}, ` : ''}
                        {item.state ? `${item.state}, ` : ''}
                        {item.country || 'India'}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 uppercase tracking-wider ${badge.color}`}
                  >
                    {badge.label}
                  </span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
