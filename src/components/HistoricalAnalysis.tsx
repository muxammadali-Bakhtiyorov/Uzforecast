import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Calendar, Download, Loader2 } from 'lucide-react';
import { TRANSLATIONS, getCityDisplayName, type Language } from '../i18n';
import type { ArchiveResponse, CityLocation, ForecastResponse, TempUnit } from '../types/weather';
import { fetchArchiveClimatology } from '../services/openMeteo';
import { computeMonthlyClimatology, computeSummaryStatistics } from '../utils/stats';
import {
  ARCHIVE_YEARS,
  WEATHER_COLORS,
  convertTemp,
  downloadCsvFile,
  tempUnitLabel,
} from '../utils/weather';
import { ErrorBanner } from './ErrorBanner';

interface HistoricalAnalysisProps {
  city: CityLocation;
  liveForecast: ForecastResponse | null;
  unit: TempUnit;
  language: Language;
  isDark: boolean;
}

interface TooltipItem {
  name: string;
  value: number;
  color: string;
  dataKey: string;
  unit?: string;
}

function ClimateTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipItem[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm shadow-lg px-3 py-2.5 min-w-[170px] max-w-[250px]">
      <div className="text-[11px] font-semibold font-mono text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-1.5 mb-1.5">
        {label}
      </div>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-3 text-xs">
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 min-w-0 truncate">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
              <span className="truncate">{entry.name}</span>
            </span>
            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-50 shrink-0">
              {typeof entry.value === 'number' ? entry.value.toFixed(1) : '—'}
              {entry.unit ?? ''}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HistoricalAnalysis({ city, liveForecast, unit, language, isDark }: HistoricalAnalysisProps) {
  const t = TRANSLATIONS[language];
  const [selectedYear, setSelectedYear] = useState<number>(2024);
  const [archive, setArchive] = useState<ArchiveResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const reqIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const languageRef = useRef<Language>(language);
  languageRef.current = language;

  const loadArchive = useCallback(
    async (lat: number, lon: number, year: number) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const reqId = ++reqIdRef.current;

      setIsLoading(true);
      setError(null);
      try {
        const res = await fetchArchiveClimatology(lat, lon, year, controller.signal);
        if (reqIdRef.current !== reqId) return;
        setArchive(res);
      } catch (err) {
        if ((err as Error).name === 'AbortError' || reqIdRef.current !== reqId) return;
        setError((err as Error).message || TRANSLATIONS[languageRef.current].historical.errorDefault);
      } finally {
        if (reqIdRef.current === reqId) {
          setIsLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    loadArchive(city.lat, city.lon, selectedYear);
    return () => {
      abortRef.current?.abort();
    };
  }, [city.lat, city.lon, selectedYear, loadArchive]);

  const monthlyData = useMemo(
    () => (archive ? computeMonthlyClimatology(archive.hourly, unit, t.months) : []),
    [archive, unit, t.months]
  );

  const summaryStats = useMemo(
    () =>
      archive
        ? computeSummaryStatistics(archive.hourly, unit, t.dashboard.unitRain, t.dashboard.unitSnow)
        : [],
    [archive, unit, t.dashboard.unitRain, t.dashboard.unitSnow]
  );

  const comparison = useMemo(() => {
    if (!liveForecast?.current?.time || monthlyData.length === 0) return null;
    const monthStr = liveForecast.current.time.slice(5, 7);
    const monthIdx = Math.max(0, Math.min(11, parseInt(monthStr, 10) - 1));
    const histMonth = monthlyData[monthIdx];
    if (!histMonth || histMonth.tempMean === null) return null;

    const liveTemp = convertTemp(liveForecast.current.temperature_2m, unit);
    const deltaTemp = liveTemp - histMonth.tempMean;
    const liveHum = liveForecast.current.relative_humidity_2m;
    const deltaHum = histMonth.humidityMean !== null ? liveHum - histMonth.humidityMean : null;

    return {
      monthName: t.months[monthIdx],
      liveTemp,
      histTempMean: histMonth.tempMean,
      deltaTemp,
      liveHum,
      histHumMean: histMonth.humidityMean,
      deltaHum,
      histRainSum: histMonth.rainSum,
      histSnowSum: histMonth.snowfallSum,
    };
  }, [liveForecast, monthlyData, unit, t.months]);

  const cityDisplay = getCityDisplayName(city, language);

  const handleExportArchiveCsv = useCallback(() => {
    if (!archive) return;
    const uTemp = tempUnitLabel(unit);
    const headers = [
      t.csv.timestamp,
      t.csv.temperature(uTemp),
      t.csv.apparent(uTemp),
      t.csv.dewPoint(uTemp),
      t.csv.humidity,
      t.csv.rain,
      t.csv.snowfall,
      t.csv.snowDepth,
    ];
    const rows = archive.hourly.map((h) => [
      h.time,
      h.temperature_2m !== null ? convertTemp(h.temperature_2m, unit).toFixed(1) : '',
      h.apparent_temperature !== null ? convertTemp(h.apparent_temperature, unit).toFixed(1) : '',
      h.dew_point_2m !== null ? convertTemp(h.dew_point_2m, unit).toFixed(1) : '',
      h.relative_humidity_2m !== null ? Math.round(h.relative_humidity_2m) : '',
      h.rain !== null ? h.rain.toFixed(2) : '',
      h.snowfall !== null ? h.snowfall.toFixed(2) : '',
      h.snow_depth_cm !== null ? h.snow_depth_cm.toFixed(1) : '',
    ]);
    const enName = getCityDisplayName(city, 'en').name;
    const safeName = enName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadCsvFile(`uzforecast-${safeName}-archive-${archive.year}.csv`, headers, rows);
  }, [archive, unit, t.csv, city]);

  const uTemp = tempUnitLabel(unit);
  const freezingPoint = unit === 'F' ? 32 : 0;
  const gridStroke = isDark ? '#1e293b' : '#e2e8f0';
  const axisTickColor = isDark ? '#94a3b8' : '#64748b';
  const freezingStroke = isDark ? '#475569' : '#94a3b8';
  const rainUnitSuffix = ` ${t.dashboard.unitRain}`;
  const snowUnitSuffix = ` ${t.dashboard.unitSnow}`;

  return (
    <div className="space-y-5">
      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {t.historical.title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums break-words">
            {archive
              ? t.historical.subtitleLoaded(
                  archive.startDate,
                  archive.endDate,
                  archive.hourly.length.toLocaleString()
                )
              : t.historical.subtitleDefault(cityDisplay.name)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-x-auto max-w-full">
            <Calendar className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 ml-0.5 shrink-0" />
            {ARCHIVE_YEARS.map((yr) => {
              const active = selectedYear === yr;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSelectedYear(yr)}
                  className={`px-2.5 py-1 text-xs font-semibold font-mono rounded-md transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-50 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {yr}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleExportArchiveCsv}
            disabled={!archive || isLoading}
            className="inline-flex items-center gap-1.5 h-[36px] px-3.5 rounded-lg bg-slate-900 dark:bg-sky-500 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-600 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            {t.controls.downloadCsv}
          </button>
        </div>
      </div>

      {error && (
        <ErrorBanner
          title={t.historical.errorTitle(selectedYear)}
          message={error}
          retryLabel={t.controls.retry}
          onRetry={() => loadArchive(city.lat, city.lon, selectedYear)}
        />
      )}

      {/* Live vs Historical Month Comparison Strip */}
      {comparison && !isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm min-w-0">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
              {t.historical.compareTempTitle(comparison.monthName, selectedYear)}
            </div>
            <div className="mt-2 flex items-baseline gap-2 font-mono tabular-nums flex-wrap">
              <span className="text-xl font-bold text-slate-900 dark:text-slate-50">
                {comparison.liveTemp.toFixed(1)}
                {uTemp}
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-500">
                {t.historical.vsWord} {comparison.histTempMean.toFixed(1)}
                {uTemp}
              </span>
              <span
                className={`text-xs font-semibold ml-auto ${
                  comparison.deltaTemp >= 0
                    ? 'text-orange-600 dark:text-orange-400'
                    : 'text-sky-600 dark:text-sky-400'
                }`}
              >
                {comparison.deltaTemp >= 0 ? '+' : ''}
                {comparison.deltaTemp.toFixed(1)}
                {uTemp}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm min-w-0">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
              {t.historical.compareHumTitle(comparison.monthName, selectedYear)}
            </div>
            <div className="mt-2 flex items-baseline gap-2 font-mono tabular-nums flex-wrap">
              <span className="text-xl font-bold text-slate-900 dark:text-slate-50">
                {Math.round(comparison.liveHum)}%
              </span>
              {comparison.histHumMean !== null && (
                <>
                  <span className="text-xs text-slate-400 dark:text-slate-500">
                    {t.historical.vsWord} {comparison.histHumMean.toFixed(1)}%
                  </span>
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 ml-auto">
                    {comparison.deltaHum !== null && comparison.deltaHum >= 0 ? '+' : ''}
                    {comparison.deltaHum?.toFixed(1)}%
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm min-w-0">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
              {t.historical.comparePrecipTitle(comparison.monthName, selectedYear)}
            </div>
            <div className="mt-2 flex items-baseline gap-3 font-mono tabular-nums flex-wrap">
              <span className="text-xl font-bold" style={{ color: WEATHER_COLORS.rain }}>
                {comparison.histRainSum.toFixed(1)}{' '}
                <span className="text-xs font-sans font-medium text-slate-500 dark:text-slate-400">
                  {t.historical.rainLabel}
                </span>
              </span>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span className="text-xl font-bold" style={{ color: WEATHER_COLORS.snowfall }}>
                {comparison.histSnowSum.toFixed(1)}{' '}
                <span className="text-xs font-sans font-medium text-slate-500 dark:text-slate-400">
                  {t.historical.snowLabel}
                </span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 3-Panel Monthly Climatology Charts */}
      {isLoading ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 flex flex-col items-center justify-center gap-3 shadow-sm">
          <Loader2 className="w-6 h-6 animate-spin text-sky-500" />
          <span className="text-sm text-slate-500 dark:text-slate-400 text-center">
            {t.historical.loadingText(selectedYear, cityDisplay.name)}
          </span>
        </div>
      ) : (
        monthlyData.length > 0 && (
          <>
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
              {/* Panel 1: Monthly Mean Temp / Feels Like / Dew Point */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm">
                <div className="mb-3">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {t.historical.panelThermalTitle}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <span className="w-2.5 h-0.5 rounded-full" style={{ backgroundColor: WEATHER_COLORS.temperature }} />
                      {t.historical.meanTempSeries} ({uTemp})
                    </span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <span className="w-2.5 h-0.5 rounded-full" style={{ backgroundColor: WEATHER_COLORS.apparent }} />
                      {t.kpi.feelsLike}
                    </span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <span className="w-2.5 h-0.5 rounded-full" style={{ backgroundColor: WEATHER_COLORS.dewPoint }} />
                      {t.kpi.dewPoint}
                    </span>
                  </div>
                </div>

                <div className="h-[245px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthlyData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                      <XAxis
                        dataKey="month"
                        tick={{ fontSize: 10, fill: axisTickColor, fontFamily: 'JetBrains Mono, monospace' }}
                        axisLine={{ stroke: gridStroke }}
                        tickLine={false}
                      />
                      <YAxis
                        tickFormatter={(v) => `${v}°`}
                        tick={{ fontSize: 11, fill: axisTickColor, fontFamily: 'JetBrains Mono, monospace' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<ClimateTooltip />} />
                      <ReferenceLine y={freezingPoint} stroke={freezingStroke} strokeDasharray="4 4" />
                      <Line
                        type="monotone"
                        dataKey="tempMean"
                        name={t.historical.meanTempSeries}
                        unit={uTemp}
                        stroke={WEATHER_COLORS.temperature}
                        strokeWidth={2.2}
                        dot={{ r: 2.5, strokeWidth: 0 }}
                        connectNulls
                        isAnimationActive={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="apparentMean"
                        name={t.kpi.feelsLike}
                        unit={uTemp}
                        stroke={WEATHER_COLORS.apparent}
                        strokeWidth={1.9}
                        dot={{ r: 2, strokeWidth: 0 }}
                        connectNulls
                        isAnimationActive={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="dewPointMean"
                        name={t.kpi.dewPoint}
                        unit={uTemp}
                        stroke={WEATHER_COLORS.dewPoint}
                        strokeWidth={1.9}
                        dot={{ r: 2, strokeWidth: 0 }}
                        connectNulls
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Panel 2: Monthly Mean Relative Humidity (%) */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm">
                <div className="mb-3">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {t.historical.panelHumidityTitle}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: WEATHER_COLORS.humidity }} />
                    <span>{t.historical.panelHumiditySub}</span>
                  </div>
                </div>

                <div className="h-[245px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                      <XAxis
                        dataKey="month"
                        tick={{ fontSize: 10, fill: axisTickColor, fontFamily: 'JetBrains Mono, monospace' }}
                        axisLine={{ stroke: gridStroke }}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        ticks={[0, 25, 50, 75, 100]}
                        tickFormatter={(v) => `${v}%`}
                        tick={{ fontSize: 11, fill: axisTickColor, fontFamily: 'JetBrains Mono, monospace' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<ClimateTooltip />} />
                      <Bar
                        dataKey="humidityMean"
                        name={t.historical.meanHumiditySeries}
                        unit="%"
                        fill={WEATHER_COLORS.humidity}
                        radius={[4, 4, 0, 0]}
                        maxBarSize={24}
                        isAnimationActive={false}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Panel 3: Monthly Rain vs Snowfall (Dual-Axis Grouped Bars) */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm">
                <div className="mb-3">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {t.historical.panelPrecipTitle}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: WEATHER_COLORS.rain }} />
                      {t.historical.rainAxisHint}
                    </span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: WEATHER_COLORS.snowfall }} />
                      {t.historical.snowAxisHint}
                    </span>
                  </div>
                </div>

                <div className="h-[245px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyData} margin={{ top: 8, right: 0, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                      <XAxis
                        dataKey="month"
                        tick={{ fontSize: 10, fill: axisTickColor, fontFamily: 'JetBrains Mono, monospace' }}
                        axisLine={{ stroke: gridStroke }}
                        tickLine={false}
                      />
                      <YAxis
                        yAxisId="rain"
                        tick={{ fontSize: 11, fill: WEATHER_COLORS.rain, fontFamily: 'JetBrains Mono, monospace' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        yAxisId="snow"
                        orientation="right"
                        tick={{ fontSize: 11, fill: WEATHER_COLORS.snowfall, fontFamily: 'JetBrains Mono, monospace' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<ClimateTooltip />} />
                      <Bar
                        yAxisId="rain"
                        dataKey="rainSum"
                        name={t.historical.rainTotalSeries}
                        unit={rainUnitSuffix}
                        fill={WEATHER_COLORS.rain}
                        radius={[3, 3, 0, 0]}
                        maxBarSize={14}
                        isAnimationActive={false}
                      />
                      <Bar
                        yAxisId="snow"
                        dataKey="snowfallSum"
                        name={t.historical.snowTotalSeries}
                        unit={snowUnitSuffix}
                        fill={WEATHER_COLORS.snowfall}
                        radius={[3, 3, 0, 0]}
                        maxBarSize={14}
                        isAnimationActive={false}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Summary Statistics Table */}
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {t.historical.tableTitle(selectedYear)}
                </h3>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {t.historical.tableSubtitle(cityDisplay.name)}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 pl-4 pr-3 sm:px-5 whitespace-nowrap sticky left-0 bg-slate-50 dark:bg-slate-800/95 z-10">
                        {t.historical.tableHeaders.variable}
                      </th>
                      <th className="py-2.5 px-3 sm:px-4 text-right whitespace-nowrap">{t.historical.tableHeaders.count}</th>
                      <th className="py-2.5 px-3 sm:px-4 text-right whitespace-nowrap">{t.historical.tableHeaders.mean}</th>
                      <th className="py-2.5 px-3 sm:px-4 text-right whitespace-nowrap">{t.historical.tableHeaders.median}</th>
                      <th className="py-2.5 px-3 sm:px-4 text-right whitespace-nowrap">{t.historical.tableHeaders.min}</th>
                      <th className="py-2.5 px-3 sm:px-4 text-right whitespace-nowrap">{t.historical.tableHeaders.max}</th>
                      <th className="py-2.5 pl-3 pr-4 sm:px-5 text-right whitespace-nowrap">{t.historical.tableHeaders.stdDev}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                    {summaryStats.map((row) => {
                      const fmt = (v: number | null) =>
                        v === null ? '—' : `${v.toFixed(row.decimals)}${row.unit === '%' ? '%' : ` ${row.unit}`}`;
                      return (
                        <tr
                          key={row.key}
                          className="group hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="py-3 pl-4 pr-3 sm:px-5 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap sticky left-0 bg-white dark:bg-slate-900 group-hover:bg-slate-50 dark:group-hover:bg-slate-800/80 z-10">
                            <span className="inline-flex items-center gap-2">
                              <span
                                className="w-2.5 h-2.5 rounded-sm shrink-0"
                                style={{ backgroundColor: row.color }}
                              />
                              {t.historical.vars[row.key]}
                            </span>
                          </td>
                          <td className="py-3 px-3 sm:px-4 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {row.count.toLocaleString()}
                          </td>
                          <td className="py-3 px-3 sm:px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {fmt(row.mean)}
                          </td>
                          <td className="py-3 px-3 sm:px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {fmt(row.median)}
                          </td>
                          <td className="py-3 px-3 sm:px-4 text-right font-mono tabular-nums text-sky-600 dark:text-sky-400 whitespace-nowrap">
                            {fmt(row.min)}
                          </td>
                          <td className="py-3 px-3 sm:px-4 text-right font-mono tabular-nums text-orange-600 dark:text-orange-400 whitespace-nowrap">
                            {fmt(row.max)}
                          </td>
                          <td className="py-3 pl-3 pr-4 sm:px-5 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {row.stdDev === null ? '—' : row.stdDev.toFixed(row.decimals)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )
      )}
    </div>
  );
}
