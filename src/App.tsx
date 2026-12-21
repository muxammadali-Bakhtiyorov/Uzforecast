/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Header } from './components/Header';
import { LocationBar } from './components/LocationBar';
import { ErrorBanner } from './components/ErrorBanner';
import { LiveDashboard } from './components/LiveDashboard';
import { SynopticMap } from './components/SynopticMap';
import { HistoricalAnalysis } from './components/HistoricalAnalysis';
import {
  LANGUAGE_STORAGE_KEY,
  TRANSLATIONS,
  formatLocalizedTimestamp,
  getCityDisplayName,
  type Language,
} from './i18n';
import { fetchLiveForecast } from './services/openMeteo';
import type { CityLocation, ForecastResponse, TempUnit, ViewTab } from './types/weather';
import { UZBEKISTAN_PRESETS, formatUtcOffset } from './utils/weather';

const STORAGE_UNIT_KEY = 'uzforecast_unit';
const STORAGE_THEME_KEY = 'uzforecast_theme';

function readStoredLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'ru' || saved === 'uz' || saved === 'en') return saved;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ViewTab>('dashboard');
  const [selectedCity, setSelectedCity] = useState<CityLocation>(UZBEKISTAN_PRESETS[0]);
  const [language, setLanguage] = useState<Language>(readStoredLanguage);

  const [unit, setUnit] = useState<TempUnit>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_UNIT_KEY);
      return saved === 'F' ? 'F' : 'C';
    } catch {
      return 'C';
    }
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const forecastReqIdRef = useRef(0);
  const forecastAbortRef = useRef<AbortController | null>(null);
  const languageRef = useRef<Language>(language);
  languageRef.current = language;

  const t = TRANSLATIONS[language];

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  // Persist unit preference
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_UNIT_KEY, unit);
    } catch {
      // ignore storage errors
    }
  }, [unit]);

  // Persist language preference and update <html lang>
  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // ignore storage errors
    }
  }, [language]);

  const loadForecast = useCallback(async (city: CityLocation) => {
    forecastAbortRef.current?.abort();
    const controller = new AbortController();
    forecastAbortRef.current = controller;
    const reqId = ++forecastReqIdRef.current;

    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchLiveForecast(city.lat, city.lon, controller.signal);
      if (forecastReqIdRef.current !== reqId) return;
      setForecast(res);
    } catch (err) {
      if ((err as Error).name === 'AbortError' || forecastReqIdRef.current !== reqId) return;
      setError((err as Error).message || TRANSLATIONS[languageRef.current].dashboard.forecastErrorDefault);
    } finally {
      if (forecastReqIdRef.current === reqId) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadForecast(selectedCity);
    return () => {
      forecastAbortRef.current?.abort();
    };
  }, [selectedCity, loadForecast]);

  const handleToggleTheme = useCallback(() => {
    setIsDark((prev) => !prev);
  }, []);

  const handleRefresh = useCallback(() => {
    loadForecast(selectedCity);
  }, [loadForecast, selectedCity]);

  const cityDisplay = useMemo(
    () => getCityDisplayName(selectedCity, language),
    [selectedCity, language]
  );

  const timezoneLabel = useMemo(() => {
    const offset = forecast ? formatUtcOffset(forecast.utc_offset_seconds) : 'GMT+5';
    return `${offset} ${cityDisplay.name}`;
  }, [forecast, cityDisplay.name]);

  const lastUpdated = useMemo(
    () =>
      forecast?.current?.time
        ? formatLocalizedTimestamp(forecast.current.time, language)
        : undefined,
    [forecast?.current?.time, language]
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        unit={unit}
        onUnitChange={setUnit}
        language={language}
        onLanguageChange={setLanguage}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        timezoneLabel={timezoneLabel}
      />

      <LocationBar
        selectedCity={selectedCity}
        onSelectCity={setSelectedCity}
        language={language}
        elevation={forecast?.elevation ?? selectedCity.elevation}
        lastUpdated={lastUpdated}
        isRefreshing={isLoading}
        onRefresh={handleRefresh}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-5 sm:py-6 space-y-5">
        {error && activeTab === 'dashboard' && (
          <ErrorBanner
            title={t.dashboard.forecastErrorTitle(cityDisplay.name)}
            message={error}
            retryLabel={t.controls.retry}
            onRetry={handleRefresh}
          />
        )}

        {activeTab === 'dashboard' && (
          <LiveDashboard
            city={selectedCity}
            data={forecast}
            unit={unit}
            language={language}
            isDark={isDark}
            isLoading={isLoading}
          />
        )}

        {activeTab === 'map' && (
          <SynopticMap
            selectedCity={selectedCity}
            unit={unit}
            language={language}
          />
        )}

        {activeTab === 'historical' && (
          <HistoricalAnalysis
            city={selectedCity}
            liveForecast={forecast}
            unit={unit}
            language={language}
            isDark={isDark}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-4 px-3 sm:px-6 mt-auto">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div>
            <span className="font-semibold text-slate-700 dark:text-slate-300">{t.appName}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{t.tagline}</span>
          </div>
          <div className="font-mono text-[11px] shrink-0">{t.footerSource}</div>
        </div>
      </footer>
    </div>
  );
}
