export type TempUnit = 'C' | 'F';
export type ViewTab = 'dashboard' | 'map' | 'historical';
export type ForecastRange = '24h' | '72h' | '7d' | '10d';

export interface CityLocation {
  id: string;
  name: string;
  region?: string;
  country?: string;
  lat: number;
  lon: number;
  isPreset?: boolean;
  elevation?: number;
}

export interface ForecastCurrent {
  time: string;
  interval: number;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  precipitation: number;
  rain: number;
  snowfall: number;
  weather_code: number;
  pressure_msl: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
  cloud_cover: number;
}

export interface ForecastHourlyPoint {
  time: string;
  temperature_2m: number;
  apparent_temperature: number;
  dew_point_2m: number;
  relative_humidity_2m: number;
  precipitation_probability: number;
  precipitation: number;
  rain: number;
  snowfall: number;
  /** Converted from Open-Meteo meters to centimeters (cm) */
  snow_depth_cm: number;
  pressure_msl: number;
  wind_speed_10m: number;
}

export interface ForecastDailyPoint {
  date: string;
  temperature_2m_max: number;
  temperature_2m_min: number;
  precipitation_sum: number;
  snowfall_sum: number;
}

export interface ForecastResponse {
  latitude: number;
  longitude: number;
  elevation: number;
  timezone: string;
  timezone_abbreviation: string;
  utc_offset_seconds: number;
  current: ForecastCurrent;
  hourly: ForecastHourlyPoint[];
  daily: ForecastDailyPoint[];
}

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
}

export interface ArchiveHourlyPoint {
  time: string;
  month: number; // 0-11
  temperature_2m: number | null;
  apparent_temperature: number | null;
  dew_point_2m: number | null;
  relative_humidity_2m: number | null;
  rain: number | null;
  snowfall: number | null;
  /** Converted from Open-Meteo meters to centimeters (cm) */
  snow_depth_cm: number | null;
}

export interface ArchiveResponse {
  latitude: number;
  longitude: number;
  elevation: number;
  timezone: string;
  year: number;
  hourly: ArchiveHourlyPoint[];
  startDate: string;
  endDate: string;
}

export interface MonthlyClimatologyPoint {
  monthIndex: number;
  month: string;
  tempMean: number | null;
  apparentMean: number | null;
  dewPointMean: number | null;
  tempMin: number | null;
  tempMax: number | null;
  humidityMean: number | null;
  rainSum: number;
  snowfallSum: number;
  snowDepthMax: number;
}

export type StatVariableKey =
  | 'temperature_2m'
  | 'apparent_temperature'
  | 'dew_point_2m'
  | 'relative_humidity_2m'
  | 'rain'
  | 'snowfall'
  | 'snow_depth_cm';

export interface VariableStats {
  key: StatVariableKey;
  unit: string;
  color: string;
  count: number;
  mean: number | null;
  median: number | null;
  min: number | null;
  max: number | null;
  stdDev: number | null;
  decimals: number;
}
