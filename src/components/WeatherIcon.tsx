import { Cloud, CloudFog, CloudLightning, CloudRain, CloudSnow, Sun } from 'lucide-react';
import { wmoCategory } from '../utils/weather';

interface WeatherIconProps {
  code: number;
  className?: string;
}

export function WeatherIcon({ code, className = 'w-4 h-4' }: WeatherIconProps) {
  const category = wmoCategory(code);
  switch (category) {
    case 'clear':
      return <Sun className={`${className} text-amber-500`} />;
    case 'cloudy':
      return <Cloud className={`${className} text-slate-400`} />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-400`} />;
    case 'rain':
      return <CloudRain className={`${className} text-cyan-500`} />;
    case 'snow':
      return <CloudSnow className={`${className} text-sky-400`} />;
    case 'storm':
      return <CloudLightning className={`${className} text-indigo-500`} />;
    default:
      return <Cloud className={`${className} text-slate-400`} />;
  }
}
