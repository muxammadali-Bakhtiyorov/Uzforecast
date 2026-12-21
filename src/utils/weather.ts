import type { CityLocation, TempUnit } from '../types/weather';

export const WEATHER_COLORS = {
  temperature: '#0ea5e9', // Sky Blue
  apparent: '#f97316',    // Vivid Orange
  dewPoint: '#10b981',    // Emerald Green
  humidity: '#6366f1',    // Indigo
  rain: '#06b6d4',        // Cyan
  snowfall: '#f59e0b',    // Amber
  snowDepth: '#ef4444',   // Red
} as const;

export const UZBEKISTAN_PRESETS: CityLocation[] = [
  { id: 'tashkent', name: 'Tashkent', region: 'Tashkent Region', country: 'Uzbekistan', lat: 41.30, lon: 69.08, isPreset: true },
  { id: 'samarkand', name: 'Samarkand', region: 'Samarkand Region', country: 'Uzbekistan', lat: 39.65, lon: 66.96, isPreset: true },
  { id: 'bukhara', name: 'Bukhara', region: 'Bukhara Region', country: 'Uzbekistan', lat: 39.77, lon: 64.42, isPreset: true },
  { id: 'shahrisabz', name: 'Shahrisabz', region: 'Qashqadaryo', country: 'Uzbekistan', lat: 38.98, lon: 66.82, isPreset: true },
  { id: 'fergana', name: 'Fergana', region: 'Fergana Valley', country: 'Uzbekistan', lat: 40.38, lon: 71.79, isPreset: true },
  { id: 'nukus', name: 'Nukus', region: 'Karakalpakstan', country: 'Uzbekistan', lat: 42.46, lon: 59.61, isPreset: true },
];

export const ARCHIVE_YEARS = [2025, 2024, 2023, 2022, 2021];

export function convertTemp(valueC: number, unit: TempUnit): number {
  return unit === 'F' ? valueC * 1.8 + 32 : valueC;
}

export function convertTempDelta(deltaC: number, unit: TempUnit): number {
  return unit === 'F' ? deltaC * 1.8 : deltaC;
}

export function convertWind(kmh: number, unit: TempUnit): number {
  return unit === 'F' ? kmh * 0.621371 : kmh;
}

export function tempUnitLabel(unit: TempUnit): string {
  return unit === 'F' ? '°F' : '°C';
}

export function formatCoord(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}°${latDir} ${Math.abs(lon).toFixed(2)}°${lonDir}`;
}

export function windCardinalKey(degrees: number): string {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const idx = Math.round(((degrees % 360) + 360) % 360 / 22.5) % 16;
  return dirs[idx];
}

export function wmoCategory(code: number): 'clear' | 'cloudy' | 'fog' | 'rain' | 'snow' | 'storm' {
  if (code === 0 || code === 1) return 'clear';
  if (code === 2 || code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if ((code >= 51 && code <= 55) || (code >= 61 && code <= 65) || (code >= 80 && code <= 82)) return 'rain';
  if ((code >= 56 && code <= 57) || (code >= 66 && code <= 67) || (code >= 71 && code <= 77) || code === 85 || code === 86) {
    return 'snow';
  }
  if (code >= 95 && code <= 99) return 'storm';
  return 'cloudy';
}

export function formatUtcOffset(seconds: number): string {
  const sign = seconds >= 0 ? '+' : '-';
  const abs = Math.abs(seconds);
  const hours = Math.floor(abs / 3600);
  const mins = Math.floor((abs % 3600) / 60);
  return mins === 0 ? `GMT${sign}${hours}` : `GMT${sign}${hours}:${String(mins).padStart(2, '0')}`;
}

export function downloadCsvFile(
  filename: string,
  headers: string[],
  rows: (string | number | null | undefined)[][]
): void {
  const escape = (val: string | number | null | undefined) => {
    if (val === null || val === undefined) return '';
    const str = String(val);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const lines = [
    headers.map(escape).join(','),
    ...rows.map((r) => r.map(escape).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
