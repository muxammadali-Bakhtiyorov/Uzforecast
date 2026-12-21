import type { ArchiveHourlyPoint, MonthlyClimatologyPoint, TempUnit, VariableStats } from '../types/weather';
import { WEATHER_COLORS, convertTemp, tempUnitLabel } from './weather';

export function computeMonthlyClimatology(
  hourly: ArchiveHourlyPoint[],
  unit: TempUnit,
  monthNames: string[]
): MonthlyClimatologyPoint[] {
  const buckets = Array.from({ length: 12 }, () => ({
    temp: [] as number[],
    apparent: [] as number[],
    dew: [] as number[],
    hum: [] as number[],
    rainSum: 0,
    snowSum: 0,
    snowDepthMax: 0,
  }));

  for (const row of hourly) {
    const b = buckets[row.month];
    if (!b) continue;
    if (row.temperature_2m !== null && !Number.isNaN(row.temperature_2m)) {
      b.temp.push(convertTemp(row.temperature_2m, unit));
    }
    if (row.apparent_temperature !== null && !Number.isNaN(row.apparent_temperature)) {
      b.apparent.push(convertTemp(row.apparent_temperature, unit));
    }
    if (row.dew_point_2m !== null && !Number.isNaN(row.dew_point_2m)) {
      b.dew.push(convertTemp(row.dew_point_2m, unit));
    }
    if (row.relative_humidity_2m !== null && !Number.isNaN(row.relative_humidity_2m)) {
      b.hum.push(row.relative_humidity_2m);
    }
    if (row.rain !== null && !Number.isNaN(row.rain)) {
      b.rainSum += row.rain;
    }
    if (row.snowfall !== null && !Number.isNaN(row.snowfall)) {
      b.snowSum += row.snowfall;
    }
    if (row.snow_depth_cm !== null && !Number.isNaN(row.snow_depth_cm) && row.snow_depth_cm > b.snowDepthMax) {
      b.snowDepthMax = row.snow_depth_cm;
    }
  }

  const avg = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);

  return buckets.map((b, i) => {
    const tAvg = avg(b.temp);
    const aAvg = avg(b.apparent);
    const dAvg = avg(b.dew);
    const hAvg = avg(b.hum);
    return {
      monthIndex: i,
      month: monthNames[i] ?? String(i + 1),
      tempMean: tAvg !== null ? Number(tAvg.toFixed(1)) : null,
      apparentMean: aAvg !== null ? Number(aAvg.toFixed(1)) : null,
      dewPointMean: dAvg !== null ? Number(dAvg.toFixed(1)) : null,
      tempMin: b.temp.length ? Number(Math.min(...b.temp).toFixed(1)) : null,
      tempMax: b.temp.length ? Number(Math.max(...b.temp).toFixed(1)) : null,
      humidityMean: hAvg !== null ? Number(hAvg.toFixed(1)) : null,
      rainSum: Number(b.rainSum.toFixed(1)),
      snowfallSum: Number(b.snowSum.toFixed(1)),
      snowDepthMax: Number(b.snowDepthMax.toFixed(1)),
    };
  });
}

function summarize(values: (number | null)[], decimals: number) {
  const valid = values.filter((v): v is number => v !== null && !Number.isNaN(v)).sort((a, b) => a - b);
  const count = valid.length;
  if (count === 0) {
    return { count: 0, mean: null, median: null, min: null, max: null, stdDev: null, decimals };
  }
  const sum = valid.reduce((acc, v) => acc + v, 0);
  const mean = sum / count;
  const mid = Math.floor(count / 2);
  const median = count % 2 === 0 ? (valid[mid - 1] + valid[mid]) / 2 : valid[mid];
  const min = valid[0];
  const max = valid[count - 1];
  const variance = valid.reduce((acc, v) => acc + (v - mean) ** 2, 0) / count;
  const stdDev = Math.sqrt(variance);
  return { count, mean, median, min, max, stdDev, decimals };
}

export function computeSummaryStatistics(
  hourly: ArchiveHourlyPoint[],
  unit: TempUnit,
  rainUnit = 'mm',
  snowUnit = 'cm'
): VariableStats[] {
  const uTemp = tempUnitLabel(unit);
  return [
    {
      key: 'temperature_2m',
      unit: uTemp,
      color: WEATHER_COLORS.temperature,
      ...summarize(
        hourly.map((h) => (h.temperature_2m === null ? null : convertTemp(h.temperature_2m, unit))),
        1
      ),
    },
    {
      key: 'apparent_temperature',
      unit: uTemp,
      color: WEATHER_COLORS.apparent,
      ...summarize(
        hourly.map((h) => (h.apparent_temperature === null ? null : convertTemp(h.apparent_temperature, unit))),
        1
      ),
    },
    {
      key: 'dew_point_2m',
      unit: uTemp,
      color: WEATHER_COLORS.dewPoint,
      ...summarize(
        hourly.map((h) => (h.dew_point_2m === null ? null : convertTemp(h.dew_point_2m, unit))),
        1
      ),
    },
    {
      key: 'relative_humidity_2m',
      unit: '%',
      color: WEATHER_COLORS.humidity,
      ...summarize(hourly.map((h) => h.relative_humidity_2m), 1),
    },
    {
      key: 'rain',
      unit: rainUnit,
      color: WEATHER_COLORS.rain,
      ...summarize(hourly.map((h) => h.rain), 2),
    },
    {
      key: 'snowfall',
      unit: snowUnit,
      color: WEATHER_COLORS.snowfall,
      ...summarize(hourly.map((h) => h.snowfall), 2),
    },
    {
      key: 'snow_depth_cm',
      unit: snowUnit,
      color: WEATHER_COLORS.snowDepth,
      ...summarize(hourly.map((h) => h.snow_depth_cm), 1),
    },
  ];
}
