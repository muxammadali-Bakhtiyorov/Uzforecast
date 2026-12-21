import { CloudRain, Droplets, Gauge, Navigation, Thermometer, Wind } from 'lucide-react';
import {
  TRANSLATIONS,
  getLocalizedPressureUnit,
  getLocalizedWindUnit,
  getLocalizedWmoLabel,
  type Language,
} from '../i18n';
import type { ForecastResponse, TempUnit } from '../types/weather';
import {
  WEATHER_COLORS,
  convertTemp,
  convertTempDelta,
  convertWind,
  tempUnitLabel,
  windCardinalKey,
} from '../utils/weather';
import { WeatherIcon } from './WeatherIcon';

interface KpiStripProps {
  data: ForecastResponse | null;
  unit: TempUnit;
  language: Language;
  isLoading: boolean;
}

function KpiSkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm animate-pulse"
        >
          <div className="h-3 w-20 bg-slate-200 dark:bg-slate-800 rounded" />
          <div className="h-7 w-24 bg-slate-200 dark:bg-slate-800 rounded mt-3" />
          <div className="h-3 w-28 bg-slate-100 dark:bg-slate-800/70 rounded mt-2.5" />
        </div>
      ))}
    </div>
  );
}

export function KpiStrip({ data, unit, language, isLoading }: KpiStripProps) {
  if (isLoading && !data) return <KpiSkeleton />;
  if (!data?.current) return null;

  const t = TRANSLATIONS[language];
  const { current, daily, hourly } = data;
  const uTemp = tempUnitLabel(unit);
  const uWind = getLocalizedWindUnit(unit, language);
  const uPress = getLocalizedPressureUnit(language);

  const today = daily?.[0];
  const currentTemp = convertTemp(current.temperature_2m ?? 0, unit);
  const feelsLike = convertTemp(current.apparent_temperature ?? 0, unit);
  const feelsDelta = convertTempDelta((current.apparent_temperature ?? 0) - (current.temperature_2m ?? 0), unit);
  const high = today ? convertTemp(today.temperature_2m_max, unit) : currentTemp;
  const low = today ? convertTemp(today.temperature_2m_min, unit) : currentTemp;

  const currentHourKey = (current.time ?? '').slice(0, 13);
  const currentHourSlot =
    hourly.find((h) => h.time.slice(0, 13) === currentHourKey) ?? hourly[0];
  const dewPoint = convertTemp(currentHourSlot?.dew_point_2m ?? 0, unit);
  const snowDepthCm = currentHourSlot?.snow_depth_cm ?? 0;

  const wmoLabel = getLocalizedWmoLabel(current.weather_code ?? 0, language);
  const windVal = convertWind(current.wind_speed_10m ?? 0, unit);
  const cardinalKey = windCardinalKey(current.wind_direction_10m ?? 0);
  const cardinalLabel = t.cardinals[cardinalKey] ?? cardinalKey;

  const pressureVal = current.pressure_msl ?? 1013.25;
  const pressureState =
    pressureVal >= 1020
      ? t.pressureStates.high
      : pressureVal <= 1005
      ? t.pressureStates.low
      : t.pressureStates.standard;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5 sm:gap-3.5">
      {/* 1. Temperature 2m */}
      <div
        title={`${t.dashboard.seriesTemp2m}: ${currentTemp.toFixed(1)}${uTemp}`}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-4 shadow-sm flex flex-col justify-between min-w-0"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
            {t.kpi.temperature}
          </span>
          <WeatherIcon code={current.weather_code ?? 0} className="w-4 h-4 shrink-0" />
        </div>
        <div className="mt-2 sm:mt-2.5 flex items-baseline gap-1">
          <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
            {currentTemp.toFixed(1)}
          </span>
          <span className="text-xs font-semibold font-mono" style={{ color: WEATHER_COLORS.temperature }}>
            {uTemp}
          </span>
        </div>
        <div className="mt-1.5 sm:mt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-1 text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          <span className="font-sans truncate" title={wmoLabel}>{wmoLabel}</span>
          <span className="shrink-0">
            {t.kpi.highShort} {high.toFixed(0)}° / {t.kpi.lowShort} {low.toFixed(0)}°
          </span>
        </div>
      </div>

      {/* 2. Apparent Temp (Feels Like) */}
      <div
        title={`${t.kpi.feelsLike}: ${feelsLike.toFixed(1)}${uTemp}`}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-4 shadow-sm flex flex-col justify-between min-w-0"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
            {t.kpi.feelsLike}
          </span>
          <Thermometer className="w-4 h-4 shrink-0" style={{ color: WEATHER_COLORS.apparent }} />
        </div>
        <div className="mt-2 sm:mt-2.5 flex items-baseline gap-1">
          <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
            {feelsLike.toFixed(1)}
          </span>
          <span className="text-xs font-semibold font-mono" style={{ color: WEATHER_COLORS.apparent }}>
            {uTemp}
          </span>
        </div>
        <div className="mt-1.5 sm:mt-2 text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums leading-snug">
          {feelsDelta >= 0 ? `+${feelsDelta.toFixed(1)}` : feelsDelta.toFixed(1)}
          {uTemp}{' '}
          <span className="font-sans">{t.kpi.vsAirTemp}</span>
        </div>
      </div>

      {/* 3. Relative Humidity & Dew Point */}
      <div
        title={`${t.kpi.humidity}: ${Math.round(current.relative_humidity_2m ?? 0)}% · ${t.kpi.dewPoint}: ${dewPoint.toFixed(1)}${uTemp}`}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-4 shadow-sm flex flex-col justify-between min-w-0"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
            {t.kpi.humidity}
          </span>
          <Droplets className="w-4 h-4 shrink-0" style={{ color: WEATHER_COLORS.humidity }} />
        </div>
        <div className="mt-2 sm:mt-2.5 flex items-baseline gap-1">
          <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
            {Math.round(current.relative_humidity_2m ?? 0)}
          </span>
          <span className="text-xs font-semibold font-mono" style={{ color: WEATHER_COLORS.humidity }}>
            %
          </span>
        </div>
        <div className="mt-1.5 sm:mt-2 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 leading-snug">
          <span className="font-sans">{t.kpi.dewPoint}</span>{' '}
          <span className="font-semibold whitespace-nowrap" style={{ color: WEATHER_COLORS.dewPoint }}>
            {dewPoint.toFixed(1)}
            {uTemp}
          </span>
        </div>
      </div>

      {/* 4. Precipitation & Snowfall */}
      <div
        title={`${t.kpi.precipitation}: ${(current.rain ?? 0).toFixed(1)} ${t.dashboard.unitRain} · ${t.kpi.snowDepth}: ${snowDepthCm.toFixed(1)} ${t.dashboard.unitSnow}`}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-4 shadow-sm flex flex-col justify-between min-w-0"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
            {t.kpi.precipitation}
          </span>
          <CloudRain className="w-4 h-4 shrink-0" style={{ color: WEATHER_COLORS.rain }} />
        </div>
        <div className="mt-2 sm:mt-2.5 flex items-baseline gap-1 flex-wrap">
          <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
            {(current.rain ?? 0).toFixed(1)}
          </span>
          <span className="text-xs font-semibold font-mono" style={{ color: WEATHER_COLORS.rain }}>
            {t.dashboard.unitRain}
          </span>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono tabular-nums whitespace-nowrap">
            · {(current.snowfall ?? 0).toFixed(1)} {t.dashboard.unitSnow}
          </span>
        </div>
        <div className="mt-1.5 sm:mt-2 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 leading-snug">
          <span className="font-sans">{t.kpi.snowDepth}</span>{' '}
          <span className="font-semibold whitespace-nowrap" style={{ color: WEATHER_COLORS.snowDepth }}>
            {snowDepthCm.toFixed(1)} {t.dashboard.unitSnow}
          </span>
        </div>
      </div>

      {/* 5. Wind Speed & Direction */}
      <div
        title={`${t.kpi.wind10m}: ${windVal.toFixed(1)} ${uWind} (${cardinalLabel}, ${Math.round(current.wind_direction_10m ?? 0)}°)`}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-4 shadow-sm flex flex-col justify-between min-w-0"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
            {t.kpi.wind10m}
          </span>
          <Wind className="w-4 h-4 text-slate-400 shrink-0" />
        </div>
        <div className="mt-2 sm:mt-2.5 flex items-baseline gap-1 flex-wrap">
          <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
            {windVal.toFixed(1)}
          </span>
          <span className="text-xs font-semibold font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {uWind}
          </span>
        </div>
        <div className="mt-1.5 sm:mt-2 flex items-center gap-1.5 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 truncate">
          <Navigation
            className="w-3 h-3 text-sky-500 shrink-0"
            style={{ transform: `rotate(${((current.wind_direction_10m ?? 0) + 180) % 360}deg)` }}
            aria-hidden="true"
          />
          <span className="truncate">
            {cardinalLabel} ({Math.round(current.wind_direction_10m ?? 0)}°)
          </span>
        </div>
      </div>

      {/* 6. Sea-Level Pressure */}
      <div
        title={`${t.kpi.pressureMsl}: ${pressureVal.toFixed(1)} ${uPress}`}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-4 shadow-sm flex flex-col justify-between min-w-0"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
            {t.kpi.pressureMsl}
          </span>
          <Gauge className="w-4 h-4 text-slate-400 shrink-0" />
        </div>
        <div className="mt-2 sm:mt-2.5 flex items-baseline gap-1 flex-wrap">
          <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
            {pressureVal.toFixed(1)}
          </span>
          <span className="text-xs font-semibold font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {uPress}
          </span>
        </div>
        <div className="mt-1.5 sm:mt-2 text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums leading-snug">
          <span className="font-sans">{pressureState}</span> · {Math.round(current.cloud_cover ?? 0)}%{' '}
          <span className="font-sans">{t.kpi.cloudCover}</span>
        </div>
      </div>
    </div>
  );
}
