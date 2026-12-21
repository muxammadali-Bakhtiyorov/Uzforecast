import type {
  ArchiveHourlyPoint,
  ArchiveResponse,
  ForecastDailyPoint,
  ForecastHourlyPoint,
  ForecastResponse,
  GeocodingResult,
} from '../types/weather';

const FORECAST_BASE = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_BASE = 'https://geocoding-api.open-meteo.com/v1/search';
const ARCHIVE_BASE = 'https://archive-api.open-meteo.com/v1/archive';

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const errBody = (await res.json()) as { reason?: string };
      if (errBody?.reason) detail = errBody.reason;
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(detail);
  }
  return (await res.json()) as T;
}

interface RawForecastPayload {
  latitude: number;
  longitude: number;
  elevation: number;
  timezone: string;
  timezone_abbreviation: string;
  utc_offset_seconds: number;
  current: ForecastResponse['current'];
  hourly: {
    time: string[];
    temperature_2m: (number | null)[];
    relative_humidity_2m: (number | null)[];
    dew_point_2m: (number | null)[];
    apparent_temperature: (number | null)[];
    precipitation_probability: (number | null)[];
    precipitation: (number | null)[];
    rain: (number | null)[];
    snowfall: (number | null)[];
    snow_depth: (number | null)[];
    pressure_msl: (number | null)[];
    wind_speed_10m: (number | null)[];
  };
  daily: {
    time: string[];
    temperature_2m_max: (number | null)[];
    temperature_2m_min: (number | null)[];
    precipitation_sum: (number | null)[];
    snowfall_sum: (number | null)[];
  };
}

export async function fetchLiveForecast(lat: number, lon: number, signal?: AbortSignal): Promise<ForecastResponse> {
  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lon.toFixed(4),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,snowfall,weather_code,pressure_msl,wind_speed_10m,wind_direction_10m,cloud_cover',
    hourly:
      'temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation_probability,precipitation,rain,snowfall,snow_depth,pressure_msl,wind_speed_10m',
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum',
    timezone: 'auto',
    forecast_days: '10',
  });

  const raw = await fetchJson<RawForecastPayload>(`${FORECAST_BASE}?${params.toString()}`, signal);

  const hourly: ForecastHourlyPoint[] = (raw.hourly?.time ?? []).map((time, i) => ({
    time,
    temperature_2m: raw.hourly.temperature_2m[i] ?? 0,
    apparent_temperature: raw.hourly.apparent_temperature[i] ?? 0,
    dew_point_2m: raw.hourly.dew_point_2m[i] ?? 0,
    relative_humidity_2m: raw.hourly.relative_humidity_2m[i] ?? 0,
    precipitation_probability: raw.hourly.precipitation_probability[i] ?? 0,
    precipitation: raw.hourly.precipitation[i] ?? 0,
    rain: raw.hourly.rain[i] ?? 0,
    snowfall: raw.hourly.snowfall[i] ?? 0,
    // Open-Meteo returns snow_depth in meters; multiply by 100 for cm
    snow_depth_cm: Number(((raw.hourly.snow_depth[i] ?? 0) * 100).toFixed(1)),
    pressure_msl: raw.hourly.pressure_msl[i] ?? 1013.25,
    wind_speed_10m: raw.hourly.wind_speed_10m[i] ?? 0,
  }));

  const daily: ForecastDailyPoint[] = (raw.daily?.time ?? []).map((date, i) => ({
    date,
    temperature_2m_max: raw.daily.temperature_2m_max[i] ?? 0,
    temperature_2m_min: raw.daily.temperature_2m_min[i] ?? 0,
    precipitation_sum: raw.daily.precipitation_sum[i] ?? 0,
    snowfall_sum: raw.daily.snowfall_sum[i] ?? 0,
  }));

  return {
    latitude: raw.latitude,
    longitude: raw.longitude,
    elevation: raw.elevation,
    timezone: raw.timezone,
    timezone_abbreviation: raw.timezone_abbreviation,
    utc_offset_seconds: raw.utc_offset_seconds,
    current: raw.current,
    hourly,
    daily,
  };
}

export async function searchLocations(
  query: string,
  language: 'en' | 'ru' | 'uz' = 'en',
  signal?: AbortSignal
): Promise<GeocodingResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  // Open-Meteo Geocoding API supports 'en' and 'ru' (use 'en' fallback for 'uz' Latin)
  const apiLang = language === 'ru' ? 'ru' : 'en';
  const params = new URLSearchParams({
    name: trimmed,
    count: '8',
    language: apiLang,
    format: 'json',
  });
  const data = await fetchJson<{ results?: GeocodingResult[] }>(`${GEOCODING_BASE}?${params.toString()}`, signal);
  return data.results ?? [];
}

interface RawArchivePayload {
  latitude: number;
  longitude: number;
  elevation: number;
  timezone: string;
  hourly: {
    time: string[];
    temperature_2m: (number | null)[];
    apparent_temperature: (number | null)[];
    dew_point_2m: (number | null)[];
    relative_humidity_2m: (number | null)[];
    rain: (number | null)[];
    snowfall: (number | null)[];
    snow_depth: (number | null)[];
  };
}

export async function fetchArchiveClimatology(
  lat: number,
  lon: number,
  year: number,
  signal?: AbortSignal
): Promise<ArchiveResponse> {
  const startDate = `${year}-01-01`;
  const now = new Date();
  const safeMax = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);
  const yearEnd = `${year}-12-31`;
  const safeEndStr = safeMax.toISOString().slice(0, 10);
  const endDate = yearEnd > safeEndStr ? safeEndStr : yearEnd;

  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lon.toFixed(4),
    start_date: startDate,
    end_date: endDate,
    hourly: 'temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,rain,snowfall,snow_depth',
    timezone: 'auto',
  });

  const raw = await fetchJson<RawArchivePayload>(`${ARCHIVE_BASE}?${params.toString()}`, signal);

  const hourly: ArchiveHourlyPoint[] = (raw.hourly?.time ?? []).map((time, i) => {
    const monthStr = time.slice(5, 7);
    const month = Math.max(0, Math.min(11, parseInt(monthStr, 10) - 1));
    const snowM = raw.hourly.snow_depth[i];
    return {
      time,
      month,
      temperature_2m: raw.hourly.temperature_2m[i] ?? null,
      apparent_temperature: raw.hourly.apparent_temperature[i] ?? null,
      dew_point_2m: raw.hourly.dew_point_2m[i] ?? null,
      relative_humidity_2m: raw.hourly.relative_humidity_2m[i] ?? null,
      rain: raw.hourly.rain[i] ?? null,
      snowfall: raw.hourly.snowfall[i] ?? null,
      snow_depth_cm: snowM === null || snowM === undefined ? null : Number((snowM * 100).toFixed(1)),
    };
  });

  return {
    latitude: raw.latitude,
    longitude: raw.longitude,
    elevation: raw.elevation,
    timezone: raw.timezone,
    year,
    hourly,
    startDate,
    endDate,
  };
}
