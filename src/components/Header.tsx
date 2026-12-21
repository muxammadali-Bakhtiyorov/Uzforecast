import { Activity, BarChart3, Map, Moon, Sun } from 'lucide-react';
import { LANGUAGE_OPTIONS, TRANSLATIONS, type Language } from '../i18n';
import type { TempUnit, ViewTab } from '../types/weather';

interface HeaderProps {
  activeTab: ViewTab;
  onTabChange: (tab: ViewTab) => void;
  unit: TempUnit;
  onUnitChange: (unit: TempUnit) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  timezoneLabel: string;
}

export function Header({
  activeTab,
  onTabChange,
  unit,
  onUnitChange,
  language,
  onLanguageChange,
  isDark,
  onToggleTheme,
  timezoneLabel,
}: HeaderProps) {
  const t = TRANSLATIONS[language];

  const tabs: { id: ViewTab; label: string; shortLabel: string; icon: typeof Activity }[] = [
    { id: 'dashboard', label: t.tabs.dashboard, shortLabel: t.tabs.dashboardShort, icon: Activity },
    { id: 'map', label: t.tabs.map, shortLabel: t.tabs.mapShort, icon: Map },
    { id: 'historical', label: t.tabs.historical, shortLabel: t.tabs.historicalShort, icon: BarChart3 },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-12 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Brand Wordmark + Live status metadata */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
          <button
            type="button"
            onClick={() => onTabChange('dashboard')}
            className="flex items-center gap-1.5 sm:gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-lg cursor-pointer"
            aria-label={t.appName}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="shrink-0 sm:w-7 sm:h-7"
            >
              <rect width="28" height="28" rx="7" className="fill-slate-900 dark:fill-sky-500" />
              <path
                d="M6.5 17.5C8.5 13.5 11.2 12.2 14 14.5C16.8 16.8 19.3 15.2 21.5 10.5"
                stroke="#ffffff"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="14" cy="14.5" r="1.6" className="fill-sky-300 dark:fill-white" />
              <path
                d="M7 20.5H21"
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeDasharray="2 2.5"
              />
            </svg>
            <span className="text-[15px] sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap">
              {t.appName}
            </span>
          </button>
          <span className="hidden xl:inline text-slate-300 dark:text-slate-700 select-none" aria-hidden="true">
            |
          </span>
          <span className="hidden xl:inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap font-mono tabular-nums">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
            {t.liveStatus} · {timezoneLabel}
          </span>
        </div>

        {/* Center: View Switcher Tabs */}
        <nav
          aria-label="Primary views"
          className="hidden md:flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/70"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-1.5 lg:gap-2 px-3 lg:px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  isActive
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-50 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-sky-500' : ''}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Language Switcher (EN | RU | UZ) + Unit Toggle + Theme Switch */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <div
            role="group"
            aria-label={t.controls.languageAria}
            className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/70"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onLanguageChange(opt.code)}
                  title={opt.nativeName}
                  aria-pressed={active}
                  className={`px-1.5 sm:px-2 py-1 text-[10px] sm:text-[11px] font-semibold font-mono rounded-md transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    active
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-50 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label={t.controls.tempUnitAria}
            className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/70"
          >
            {(['C', 'F'] as TempUnit[]).map((u) => {
              const active = unit === u;
              return (
                <button
                  key={u}
                  type="button"
                  onClick={() => onUnitChange(u)}
                  className={`px-1.5 sm:px-2 py-1 text-[10px] sm:text-[11px] font-semibold font-mono rounded-md transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    active
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-50 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                  aria-pressed={active}
                >
                  °{u}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="p-1.5 sm:p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            aria-label={isDark ? t.controls.lightModeAria : t.controls.darkModeAria}
            title={isDark ? t.controls.lightModeAria : t.controls.darkModeAria}
          >
            {isDark ? <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile View Tabs Row */}
      <div className="md:hidden border-t border-slate-200/80 dark:border-slate-800 px-2.5 py-1.5 flex items-center gap-1 bg-slate-50/80 dark:bg-slate-900">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`flex-1 min-w-0 flex items-center justify-center gap-1.5 min-h-[36px] py-1.5 px-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-white dark:bg-slate-800 text-sky-600 dark:text-sky-400 shadow-sm border border-slate-200 dark:border-slate-700'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{tab.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
