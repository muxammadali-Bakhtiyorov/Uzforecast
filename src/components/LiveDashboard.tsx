import { useCallback, useMemo, useState } from 'react';
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download } from 'lucide-react';
import {
  TRANSLATIONS,
  formatLocalizedDay,
  formatLocalizedHourTick,
  formatLocalizedHourTooltip,
  getCityDisplayName,
  type Language,
} from '../i18n';
import type { CityLocation, ForecastRange, ForecastResponse, TempUnit } from '../types/weather';
import { WEATHER_COLORS, convertTemp, downloadCsvFile, tempUnitLabel } from '../utils/weather';
import { KpiStrip } from './KpiStrip';

interface LiveDashboardProps {
  city: CityLocation;
  data: ForecastResponse | null;
  unit: TempUnit;
  language: Language;
  isDark: boolean;
  isLoading: boolean;
}

const RANGE_IDS: { id: ForecastRange; hours: number }[] = [
  { id: '24h', hours: 24 },
  { id: '72h', hours: 72 },
  { id: '7d', hours: 168 },
  { id: '10d', hours: 240 },
];

interface TooltipPayloadEntry {
  name: string;
  value: number;
  color: string;
  dataKey: string;
  unit?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
  tooltipMap: Map<string, string>;
}

function SyncedTooltip({ active, payload, label, tooltipMap }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const displayTime = label ? tooltipMap.get(label) ?? label : '';
  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm shadow-lg px-3 py-2.5 min-w-[180px] max-w-[260px]">
      <div className="text-[11px] font-semibold font-mono text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-1.5 mb-1.5">
        {displayTime}
      </div>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-3 text-xs">
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 min-w-0 truncate">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
              <span className="truncate">{entry.name}</span>
            </span>
            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-50 shrink-0">
              {typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}
              {entry.unit ?? ''}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ChartSkeleton({ height = 240 }: { height?: number }) {
  return (
    <div
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm animate-pulse"
      style={{ minHeight: height + 64 }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="h-4 w-56 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="h-3 w-40 bg-slate-100 dark:bg-slate-800/70 rounded" />
      </div>
      <div className="w-full rounded-lg bg-slate-100 dark:bg-slate-800/60" style={{ height }} />
    </div>
  );
}

export function LiveDashboard({ city, data, unit, language, isDark, isLoading }: LiveDashboardProps) {
  const t = TRANSLATIONS[language];
  const [range, setRange] = useState<ForecastRange>('72h');
  const [visibleTempSeries, setVisibleTempSeries] = useState({
    temp: true,
    apparent: true,
    dewPoint: true,
  });

  const uTemp = tempUnitLabel(unit);
  const freezingPoint = unit === 'F' ? 32 : 0;

  const gridStroke = isDark ? '#1e293b' : '#e2e8f0';
  const axisTickColor = isDark ? '#94a3b8' : '#64748b';
  const freezingStroke = isDark ? '#475569' : '#94a3b8';

  const { chartData, tickMap, tooltipMap, tickInterval } = useMemo(() => {
    const tMap = new Map<string, string>();
    const ttMap = new Map<string, string>();
    if (!data?.hourly?.length) {
      return { chartData: [], tickMap: tMap, tooltipMap: ttMap, tickInterval: 6 };
    }

    const hoursCount = RANGE_IDS.find((r) => r.id === range)?.hours ?? 72;
    const nowHourPrefix = (data.current?.time ?? '').slice(0, 13);
    const startIdx = Math.max(
      0,
      data.hourly.findIndex((h) => h.time.slice(0, 13) >= nowHourPrefix)
    );
    const slice = data.hourly.slice(startIdx, startIdx + hoursCount);
    const isShortRange = range === '24h';

    const rows = slice.map((h) => {
      tMap.set(h.time, formatLocalizedHourTick(h.time, language, isShortRange));
      ttMap.set(h.time, formatLocalizedHourTooltip(h.time, language));
      return {
        time: h.time,
        temperature: Number(convertTemp(h.temperature_2m, unit).toFixed(1)),
        apparent: Number(convertTemp(h.apparent_temperature, unit).toFixed(1)),
        dewPoint: Number(convertTemp(h.dew_point_2m, unit).toFixed(1)),
        humidity: Math.round(h.relative_humidity_2m),
        precipProb: Math.round(h.precipitation_probability),
        rain: Number(h.rain.toFixed(2)),
        snowfall: Number(h.snowfall.toFixed(2)),
        snowDepth: Number(h.snow_depth_cm.toFixed(1)),
      };
    });

    const interval = range === '24h' ? 2 : range === '72h' ? 5 : range === '7d' ? 11 : 23;
    return { chartData: rows, tickMap: tMap, tooltipMap: ttMap, tickInterval: interval };
  }, [data, range, unit, language]);

  const dailyView = useMemo(() => {
    if (!data?.daily?.length) return { items: [], min: 0, max: 1 };
    const items = data.daily.map((d, idx) => {
      const { dayLabel, shortDate } = formatLocalizedDay(d.date, language);
      return {
        ...d,
        displayDay: idx === 0 ? t.today : dayLabel,
        shortDate,
        minT: convertTemp(d.temperature_2m_min, unit),
        maxT: convertTemp(d.temperature_2m_max, unit),
      };
    });
    const min = Math.min(...items.map((d) => d.minT));
    const max = Math.max(...items.map((d) => d.maxT));
    return { items, min, max };
  }, [data, unit, language, t.today]);

  const formatXAxis = useCallback((isoTime: string) => tickMap.get(isoTime) ?? isoTime, [tickMap]);

  const handleExportForecastCsv = useCallback(() => {
    if (!data) return;
    const headers = [
      t.csv.timestamp,
      t.csv.temperature(uTemp),
      t.csv.apparent(uTemp),
      t.csv.dewPoint(uTemp),
      t.csv.humidity,
      t.csv.precipProb,
      t.csv.rain,
      t.csv.snowfall,
      t.csv.snowDepth,
      t.csv.pressure,
      t.csv.windSpeed,
    ];
    const rows = data.hourly.map((h) => [
      h.time,
      convertTemp(h.temperature_2m, unit).toFixed(1),
      convertTemp(h.apparent_temperature, unit).toFixed(1),
      convertTemp(h.dew_point_2m, unit).toFixed(1),
      Math.round(h.relative_humidity_2m),
      Math.round(h.precipitation_probability),
      h.rain.toFixed(2),
      h.snowfall.toFixed(2),
      h.snow_depth_cm.toFixed(1),
      h.pressure_msl.toFixed(1),
      h.wind_speed_10m.toFixed(1),
    ]);
    const localizedCity = getCityDisplayName(city, 'en').name;
    const safeName = localizedCity.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadCsvFile(`uzforecast-${safeName}-10day-forecast.csv`, headers, rows);
  }, [data, t.csv, uTemp, unit, city]);

  const toggleSeries = useCallback((key: keyof typeof visibleTempSeries) => {
    setVisibleTempSeries((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.temp && !next.apparent && !next.dewPoint) return prev;
      return next;
    });
  }, []);

  const rainUnitSuffix = ` ${t.dashboard.unitRain}`;
  const snowUnitSuffix = ` ${t.dashboard.unitSnow}`;

  return (
    <div className="space-y-5">
      {/* Top 6-Card KPI Strip */}
      <KpiStrip data={data} unit={unit} language={language} isLoading={isLoading} />

      {/* Chart Control Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {t.dashboard.meteogramTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t.dashboard.meteogramSubtitle}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-2.5 w-full sm:w-auto shrink-0">
          <div
            role="group"
            aria-label={t.dashboard.meteogramTitle}
            className="flex sm:inline-flex items-center p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 w-full sm:w-auto"
          >
            {RANGE_IDS.map((r) => {
              const active = range === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRange(r.id)}
                  className={`flex-1 sm:flex-none px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold rounded-md transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    active
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-50 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {t.ranges[r.id]}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleExportForecastCsv}
            disabled={!data}
            className="inline-flex items-center justify-center gap-1.5 h-[36px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            {t.controls.exportCsv}
          </button>
        </div>
      </div>

      {/* Three Stacked Synchronized Time-Series Charts */}
      {isLoading && !data ? (
        <div className="space-y-4">
          <ChartSkeleton height={240} />
          <ChartSkeleton height={185} />
          <ChartSkeleton height={210} />
        </div>
      ) : (
        <div className="space-y-4">
          {/* Panel 1: Temperature, Apparent Temp & Dew Point */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div className="flex items-baseline gap-2 min-w-0">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {t.dashboard.panel1Title}
                </h3>
                <span className="text-xs font-mono text-slate-400 dark:text-slate-500 shrink-0">({uTemp})</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                <button
                  type="button"
                  onClick={() => toggleSeries('temp')}
                  className={`inline-flex items-center gap-1.5 cursor-pointer transition-opacity whitespace-nowrap ${
                    visibleTempSeries.temp ? 'opacity-100' : 'opacity-40 line-through'
                  }`}
                >
                  <span className="w-3 h-0.5 rounded-full" style={{ backgroundColor: WEATHER_COLORS.temperature }} />
                  <span className="text-slate-600 dark:text-slate-300 font-medium">{t.dashboard.seriesTemp2m}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleSeries('apparent')}
                  className={`inline-flex items-center gap-1.5 cursor-pointer transition-opacity whitespace-nowrap ${
                    visibleTempSeries.apparent ? 'opacity-100' : 'opacity-40 line-through'
                  }`}
                >
                  <span className="w-3 h-0.5 rounded-full" style={{ backgroundColor: WEATHER_COLORS.apparent }} />
                  <span className="text-slate-600 dark:text-slate-300 font-medium">{t.dashboard.seriesFeelsLike}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleSeries('dewPoint')}
                  className={`inline-flex items-center gap-1.5 cursor-pointer transition-opacity whitespace-nowrap ${
                    visibleTempSeries.dewPoint ? 'opacity-100' : 'opacity-40 line-through'
                  }`}
                >
                  <span className="w-3 h-0.5 rounded-full" style={{ backgroundColor: WEATHER_COLORS.dewPoint }} />
                  <span className="text-slate-600 dark:text-slate-300 font-medium">{t.dashboard.seriesDewPoint}</span>
                </button>
              </div>
            </div>

            <div className="h-[210px] sm:h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  syncId="uzforecast-live"
                  margin={{ top: 8, right: 16, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis
                    dataKey="time"
                    tickFormatter={formatXAxis}
                    interval={tickInterval}
                    tick={{ fontSize: 11, fill: axisTickColor, fontFamily: 'JetBrains Mono, monospace' }}
                    axisLine={{ stroke: gridStroke }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v) => `${v}°`}
                    tick={{ fontSize: 11, fill: axisTickColor, fontFamily: 'JetBrains Mono, monospace' }}
                    axisLine={false}
                    tickLine={false}
                    domain={['auto', 'auto']}
                  />
                  <Tooltip content={<SyncedTooltip tooltipMap={tooltipMap} />} />
                  <ReferenceLine
                    y={freezingPoint}
                    stroke={freezingStroke}
                    strokeDasharray="5 4"
                    strokeWidth={1.25}
                    label={{
                      value: `${freezingPoint}${uTemp}`,
                      position: 'insideTopRight',
                      fill: axisTickColor,
                      fontSize: 10,
                      fontFamily: 'JetBrains Mono, monospace',
                    }}
                  />
                  {visibleTempSeries.temp && (
                    <Line
                      type="monotone"
                      dataKey="temperature"
                      name={t.dashboard.seriesTemp2m}
                      unit={uTemp}
                      stroke={WEATHER_COLORS.temperature}
                      strokeWidth={2.25}
                      dot={false}
                      activeDot={{ r: 4, strokeWidth: 0 }}
                      isAnimationActive={false}
                    />
                  )}
                  {visibleTempSeries.apparent && (
                    <Line
                      type="monotone"
                      dataKey="apparent"
                      name={t.dashboard.seriesFeelsLike}
                      unit={uTemp}
                      stroke={WEATHER_COLORS.apparent}
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, strokeWidth: 0 }}
                      isAnimationActive={false}
                    />
                  )}
                  {visibleTempSeries.dewPoint && (
                    <Line
                      type="monotone"
                      dataKey="dewPoint"
                      name={t.dashboard.seriesDewPoint}
                      unit={uTemp}
                      stroke={WEATHER_COLORS.dewPoint}
                      strokeWidth={1.9}
                      dot={false}
                      activeDot={{ r: 4, strokeWidth: 0 }}
                      isAnimationActive={false}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Panel 2: Relative Humidity & Rain Probability (Fixed 0–100%) */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div className="flex items-baseline gap-2 min-w-0">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {t.dashboard.panel2Title}
                </h3>
                <span className="text-xs font-mono text-slate-400 dark:text-slate-500 shrink-0">(0–100%)</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">
                  <span className="w-3 h-2 rounded-sm opacity-80" style={{ backgroundColor: WEATHER_COLORS.humidity }} />
                  {t.dashboard.seriesHumidity} (%)
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">
                  <span
                    className="w-3 h-0.5 rounded-full border-t-2 border-dashed"
                    style={{ borderColor: WEATHER_COLORS.rain }}
                  />
                  {t.dashboard.seriesPrecipProb} (%)
                </span>
              </div>
            </div>

            <div className="h-[175px] sm:h-[195px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={chartData}
                  syncId="uzforecast-live"
                  margin={{ top: 8, right: 16, left: -12, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="humidityFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={WEATHER_COLORS.humidity} stopOpacity={isDark ? 0.34 : 0.24} />
                      <stop offset="95%" stopColor={WEATHER_COLORS.humidity} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis
                    dataKey="time"
                    tickFormatter={formatXAxis}
                    interval={tickInterval}
                    tick={{ fontSize: 11, fill: axisTickColor, fontFamily: 'JetBrains Mono, monospace' }}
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
                  <Tooltip content={<SyncedTooltip tooltipMap={tooltipMap} />} />
                  <Area
                    type="monotone"
                    dataKey="humidity"
                    name={t.dashboard.seriesHumidity}
                    unit="%"
                    stroke={WEATHER_COLORS.humidity}
                    strokeWidth={2}
                    fill="url(#humidityFill)"
                    activeDot={{ r: 4, strokeWidth: 0 }}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="precipProb"
                    name={t.dashboard.seriesPrecipProb}
                    unit="%"
                    stroke={WEATHER_COLORS.rain}
                    strokeWidth={1.8}
                    strokeDasharray="4 3"
                    dot={false}
                    activeDot={{ r: 4, strokeWidth: 0 }}
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Panel 3: Hourly Rain, Snowfall & Snow Depth */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div className="flex items-baseline gap-2 min-w-0">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {t.dashboard.panel3Title}
                </h3>
                <span className="text-xs font-mono text-slate-400 dark:text-slate-500 shrink-0">
                  ({t.dashboard.unitRain} / {t.dashboard.unitSnow})
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">
                  <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: WEATHER_COLORS.rain }} />
                  {t.dashboard.seriesRain} ({t.dashboard.unitRain})
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">
                  <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: WEATHER_COLORS.snowfall }} />
                  {t.dashboard.seriesSnowfall} ({t.dashboard.unitSnow})
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">
                  <span className="w-3 h-0.5 rounded-full" style={{ backgroundColor: WEATHER_COLORS.snowDepth }} />
                  {t.dashboard.seriesSnowDepthAxis}
                </span>
              </div>
            </div>

            <div className="h-[195px] sm:h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={chartData}
                  syncId="uzforecast-live"
                  margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis
                    dataKey="time"
                    tickFormatter={formatXAxis}
                    interval={tickInterval}
                    tick={{ fontSize: 11, fill: axisTickColor, fontFamily: 'JetBrains Mono, monospace' }}
                    axisLine={{ stroke: gridStroke }}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    domain={[0, (max: number) => Math.max(2, Math.ceil(max * 1.15))]}
                    tick={{ fontSize: 11, fill: axisTickColor, fontFamily: 'JetBrains Mono, monospace' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[0, (max: number) => Math.max(5, Math.ceil(max * 1.2))]}
                    tickFormatter={(v) => `${v}${t.dashboard.unitSnow}`}
                    tick={{ fontSize: 11, fill: WEATHER_COLORS.snowDepth, fontFamily: 'JetBrains Mono, monospace' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<SyncedTooltip tooltipMap={tooltipMap} />} />
                  <Bar
                    yAxisId="left"
                    dataKey="rain"
                    name={t.dashboard.seriesRain}
                    unit={rainUnitSuffix}
                    fill={WEATHER_COLORS.rain}
                    radius={[2, 2, 0, 0]}
                    maxBarSize={14}
                    isAnimationActive={false}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="snowfall"
                    name={t.dashboard.seriesSnowfall}
                    unit={snowUnitSuffix}
                    fill={WEATHER_COLORS.snowfall}
                    radius={[2, 2, 0, 0]}
                    maxBarSize={14}
                    isAnimationActive={false}
                  />
                  <Line
                    yAxisId="right"
                    type="stepAfter"
                    dataKey="snowDepth"
                    name={t.dashboard.seriesSnowDepth}
                    unit={snowUnitSuffix}
                    stroke={WEATHER_COLORS.snowDepth}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4, strokeWidth: 0 }}
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* 10-Day Daily Outlook Strip */}
      {dailyView.items.length > 0 && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3.5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.dashboard.outlookTitle}
            </h3>
            <span className="text-xs font-mono text-slate-400 dark:text-slate-500">
              {t.dashboard.outlookSubtitle} ({uTemp}) · {t.dashboard.seriesRain} ({t.dashboard.unitRain}) ·{' '}
              {t.dashboard.seriesSnowfall} ({t.dashboard.unitSnow})
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 xl:grid-cols-10 gap-2.5">
            {dailyView.items.map((day) => {
              const span = Math.max(1, dailyView.max - dailyView.min);
              const leftPct = ((day.minT - dailyView.min) / span) * 100;
              const widthPct = Math.max(8, ((day.maxT - day.minT) / span) * 100);
              return (
                <div
                  key={day.date}
                  className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-2.5 flex flex-col gap-2 min-w-0"
                >
                  <div className="flex items-baseline justify-between gap-1">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {day.displayDay}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                      {day.shortDate}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-mono tabular-nums">
                      <span className="text-slate-500 dark:text-slate-400">{day.minT.toFixed(0)}°</span>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">{day.maxT.toFixed(0)}°</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 relative overflow-hidden">
                      <div
                        className="h-full rounded-full absolute top-0"
                        style={{
                          left: `${leftPct}%`,
                          width: `${Math.min(100 - leftPct, widthPct)}%`,
                          background: `linear-gradient(90deg, ${WEATHER_COLORS.temperature}, ${WEATHER_COLORS.apparent})`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400 flex items-center justify-between pt-0.5 border-t border-slate-200/70 dark:border-slate-700/60">
                    <span style={{ color: day.precipitation_sum > 0 ? WEATHER_COLORS.rain : undefined }}>
                      {day.precipitation_sum.toFixed(1)}{t.dashboard.unitRain}
                    </span>
                    <span style={{ color: day.snowfall_sum > 0 ? WEATHER_COLORS.snowfall : undefined }}>
                      {day.snowfall_sum.toFixed(1)}{t.dashboard.unitSnow}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
