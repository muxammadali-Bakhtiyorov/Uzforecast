import { useCallback, useEffect, useMemo, useState } from 'react';
import { CloudOff, ExternalLink, Loader2, RotateCw } from 'lucide-react';
import { TRANSLATIONS, type Language } from '../i18n';
import type { CityLocation, TempUnit } from '../types/weather';

interface SynopticMapProps {
  selectedCity: CityLocation;
  unit: TempUnit;
  language: Language;
}

type WindyOverlay = 'rain' | 'temp' | 'pressure' | 'wind' | 'gh';

const OVERLAY_IDS: WindyOverlay[] = ['rain', 'temp', 'pressure', 'wind', 'gh'];

export function SynopticMap({ selectedCity, unit, language }: SynopticMapProps) {
  const t = TRANSLATIONS[language];
  const [overlay, setOverlay] = useState<WindyOverlay>('rain');
  const [reloadNonce, setReloadNonce] = useState(0);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  const embedUrl = useMemo(() => {
    const metricWind = unit === 'F' ? 'mph' : 'km%2Fh';
    const level = overlay === 'gh' ? '500h' : 'surface';
    const params = new URLSearchParams({
      type: 'map',
      location: 'coordinates',
      metricRain: 'mm',
      metricTemp: `°${unit}`,
      metricWind,
      zoom: '5',
      overlay,
      product: 'ecmwf',
      level,
      lat: selectedCity.lat.toFixed(2),
      lon: selectedCity.lon.toFixed(2),
      _r: String(reloadNonce),
    });
    return `https://embed.windy.com/embed.html?${params.toString()}`;
  }, [overlay, unit, selectedCity.lat, selectedCity.lon, reloadNonce]);

  const directUrl = useMemo(() => {
    return `https://www.windy.com/${selectedCity.lat.toFixed(2)}/${selectedCity.lon.toFixed(2)}?${overlay},${selectedCity.lat.toFixed(2)},${selectedCity.lon.toFixed(2)},5`;
  }, [overlay, selectedCity.lat, selectedCity.lon]);

  // Reset status to loading whenever embed source changes and start a safety timeout
  useEffect(() => {
    setStatus('loading');
    const timer = window.setTimeout(() => {
      setStatus((prev) => (prev === 'loading' ? 'error' : prev));
    }, 15000);
    return () => window.clearTimeout(timer);
  }, [embedUrl]);

  const handleReload = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-2">
            <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              {t.map.title}
            </h2>
            <span className="text-xs font-mono text-slate-400 dark:text-slate-500 whitespace-nowrap">
              {t.map.domainLabel}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.map.subtitle}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0 min-w-0">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap min-w-0 flex-1">
            {OVERLAY_IDS.map((id) => {
              const active = overlay === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setOverlay(id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    active
                      ? 'bg-sky-500 text-white border-sky-500 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {t.map.overlays[id]}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleReload}
            title={t.controls.reloadMap}
            aria-label={t.controls.reloadMap}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
          >
            <RotateCw className={`w-4 h-4 ${status === 'loading' ? 'animate-spin text-sky-500' : ''}`} />
          </button>
        </div>
      </div>

      {/* Primary Full-Width ECMWF Embed Frame */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="relative h-[420px] sm:h-[580px] lg:h-[620px] w-full bg-slate-100 dark:bg-slate-900">
          {/* Loading Skeleton */}
          {status === 'loading' && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-slate-100/95 dark:bg-slate-900/95 animate-pulse p-6 text-center">
              <Loader2 className="w-7 h-7 animate-spin text-sky-500" />
              <div className="text-sm font-medium text-slate-700 dark:text-slate-200">{t.map.loadingText}</div>
              <div className="h-2 w-48 rounded-full bg-slate-200 dark:bg-slate-800 mt-1" />
            </div>
          )}

          {/* Fallback Error Card */}
          {status === 'error' ? (
            <div className="absolute inset-0 z-20 flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-900">
              <div className="max-w-md w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6 shadow-sm text-center space-y-4">
                <div className="w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto">
                  <CloudOff className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {t.map.errorTitle}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {t.map.errorMessage}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleReload}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 dark:bg-sky-500 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-600 transition-colors cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    {t.controls.reloadMap}
                  </button>
                  <a
                    href={directUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    {t.map.openWindyExternal}
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <iframe
              key={embedUrl}
              title={t.map.title}
              src={embedUrl}
              className="w-full h-full border-0"
              onLoad={() => setStatus('loaded')}
              onError={() => setStatus('error')}
              allowFullScreen
            />
          )}
        </div>

        {/* Clean Footer Attribution Bar */}
        <div className="border-t border-slate-200 dark:border-slate-800 px-4 py-2.5 bg-slate-50 dark:bg-slate-900/95 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span>{t.map.modelNote}</span>
          <a
            href={directUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap"
          >
            <span>{t.map.openWindyExternal}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
