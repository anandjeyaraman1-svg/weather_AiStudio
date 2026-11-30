import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react';
import { getWeatherDescriptor } from '../utils/weatherCodes';

interface WeatherIconProps {
  code: number;
  isDay?: boolean;
  className?: string;
  strokeWidth?: number;
}

export function WeatherIcon({
  code,
  isDay = true,
  className = 'h-6 w-6',
  strokeWidth = 1.75,
}: WeatherIconProps) {
  const { category } = getWeatherDescriptor(code);

  switch (category) {
    case 'clear':
      return isDay ? (
        <Sun className={`${className} text-amber-500`} strokeWidth={strokeWidth} aria-hidden="true" />
      ) : (
        <Moon className={`${className} text-slate-600`} strokeWidth={strokeWidth} aria-hidden="true" />
      );
    case 'partly-cloudy':
      return (
        <CloudSun className={`${className} text-amber-500`} strokeWidth={strokeWidth} aria-hidden="true" />
      );
    case 'cloudy':
      return (
        <Cloud className={`${className} text-slate-500`} strokeWidth={strokeWidth} aria-hidden="true" />
      );
    case 'fog':
      return (
        <CloudFog className={`${className} text-slate-500`} strokeWidth={strokeWidth} aria-hidden="true" />
      );
    case 'drizzle':
      return (
        <CloudDrizzle className={`${className} text-blue-500`} strokeWidth={strokeWidth} aria-hidden="true" />
      );
    case 'rain':
      return (
        <CloudRain className={`${className} text-blue-600`} strokeWidth={strokeWidth} aria-hidden="true" />
      );
    case 'snow':
      return (
        <CloudSnow className={`${className} text-sky-500`} strokeWidth={strokeWidth} aria-hidden="true" />
      );
    case 'storm':
      return (
        <CloudLightning className={`${className} text-amber-600`} strokeWidth={strokeWidth} aria-hidden="true" />
      );
    default:
      return (
        <CloudSun className={`${className} text-slate-600`} strokeWidth={strokeWidth} aria-hidden="true" />
      );
  }
}
