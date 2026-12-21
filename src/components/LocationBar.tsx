import { useEffect, useRef, useState } from 'react';
import { Loader2, MapPin, RefreshCw, Search, X } from 'lucide-react';
import { TRANSLATIONS, getCityDisplayName, type Language } from '../i18n';
import type { CityLocation, GeocodingResult } from '../types/weather';
import { UZBEKISTAN_PRESETS, formatCoord } from '../utils/weather';
import { searchLocations } from '../services/openMeteo';

interface LocationBarProps {
  selectedCity: CityLocation;
  onSelectCity: (city: CityLocation) => void;
  language: Language;
  elevation?: number;
  lastUpdated?: string;
  isRefreshing: boolean;
  onRefresh: () => void;
}

export function LocationBar({
  selectedCity,
  onSelectCity,
  language,
  elevation,
  lastUpdated,
  isRefreshing,
  onRefresh,
}: LocationBarProps) {
  const t = TRANSLATIONS[language];
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodingResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchReqIdRef = useRef(0);
  const languageRef = useRef<Language>(language);
  languageRef.current = language;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      searchReqIdRef.current += 1;
      setResults([]);
      setSearchError(null);
      setIsSearching(false);
      return;
    }

    const reqId = ++searchReqIdRef.current;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsSearching(true);
      setSearchError(null);
      try {
        const list = await searchLocations(trimmed, language, controller.signal);
        if (searchReqIdRef.current !== reqId) return;
        setResults(list);
        setOpen(true);
      } catch (err) {
        if ((err as Error).name === 'AbortError' || searchReqIdRef.current !== reqId) return;
        setSearchError(TRANSLATIONS[languageRef.current].controls.geocodingFailed);
        setResults([]);
      } finally {
        if (searchReqIdRef.current === reqId) {
          setIsSearching(false);
        }
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, language]);

  const handlePickResult = (r: GeocodingResult) => {
    onSelectCity({
      id: `geo-${r.id}`,
      name: r.name,
      region: r.admin1,
      country: r.country,
      lat: r.latitude,
      lon: r.longitude,
      elevation: r.elevation,
    });
    setQuery('');
    setResults([]);
    setOpen(false);
  };

  const activeCityLabel = getCityDisplayName(selectedCity, language);

  return (
    <section
      aria-label="Station selector"
      className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800"
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-3 flex flex-col gap-2.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Preset Uzbekistan Cities */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 lg:pb-0">
            {UZBEKISTAN_PRESETS.map((city) => {
              const isSelected = selectedCity.id === city.id;
              const localized = getCityDisplayName(city, language);
              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => onSelectCity(city)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    isSelected
                      ? 'bg-slate-900 dark:bg-sky-500 text-white border-slate-900 dark:border-sky-500 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {localized.name}
                </button>
              );
            })}
          </div>

          {/* Geocoding Search + Refresh */}
          <div className="flex items-center gap-2 w-full lg:w-auto shrink-0">
            <div ref={containerRef} className="relative flex-1 lg:w-72">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => {
                  if (results.length > 0 || searchError) setOpen(true);
                }}
                placeholder={t.controls.searchPlaceholder}
                aria-label={t.controls.searchAria}
                className="w-full h-9 pl-8 pr-8 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
              />
              {isSearching ? (
                <Loader2 className="w-3.5 h-3.5 text-sky-500 animate-spin absolute right-2.5 top-1/2 -translate-y-1/2" />
              ) : (
                query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setResults([]);
                      setOpen(false);
                    }}
                    aria-label={t.controls.clearSearchAria}
                    className="p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )
              )}

              {open && (query.trim().length >= 2 || results.length > 0) && (
                <div className="absolute left-0 right-0 mt-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl z-50 overflow-hidden">
                  {searchError ? (
                    <div className="px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-400">{searchError}</div>
                  ) : results.length === 0 && !isSearching ? (
                    <div className="px-3.5 py-2.5 text-xs text-slate-500 dark:text-slate-400">
                      {t.controls.noLocations(query.trim())}
                    </div>
                  ) : (
                    <ul className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                      {results.map((r) => (
                        <li key={r.id}>
                          <button
                            type="button"
                            onClick={() => handlePickResult(r)}
                            className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                                {r.name}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {[r.admin1, r.country].filter(Boolean).join(', ')}
                              </div>
                            </div>
                            <span className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
                              {formatCoord(r.latitude, r.longitude)}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              aria-label={t.controls.refreshAria}
              title={t.controls.refreshAria}
              className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5 text-xs font-medium cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-sky-500' : ''}`} />
              <span className="hidden sm:inline">{t.controls.refresh}</span>
            </button>
          </div>
        </div>

        {/* Active Station Metadata Line */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
            <MapPin className="w-3.5 h-3.5 text-sky-500 shrink-0" />
            {activeCityLabel.name}
            {activeCityLabel.country ? `, ${activeCityLabel.country}` : ''}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{formatCoord(selectedCity.lat, selectedCity.lon)}</span>
          {elevation !== undefined && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {Math.round(elevation)} {t.controls.elevationUnit}
              </span>
            </>
          )}
          {lastUpdated && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {t.controls.observed} {lastUpdated}
              </span>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
