import type { TemperatureUnit } from '../types/weather';

export type WeatherVisualCategory =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'storm';

export interface WeatherCodeDescriptor {
  label: string;
  shortLabel: string;
  category: WeatherVisualCategory;
}

const WMO_CODES: Record<number, WeatherCodeDescriptor> = {
  0: { label: 'Clear Sky', shortLabel: 'Clear', category: 'clear' },
  1: { label: 'Mainly Clear', shortLabel: 'Mainly Clear', category: 'partly-cloudy' },
  2: { label: 'Partly Cloudy', shortLabel: 'Partly Cloudy', category: 'partly-cloudy' },
  3: { label: 'Overcast', shortLabel: 'Overcast', category: 'cloudy' },
  45: { label: 'Fog', shortLabel: 'Fog', category: 'fog' },
  48: { label: 'Depositing Rime Fog', shortLabel: 'Rime Fog', category: 'fog' },
  51: { label: 'Light Drizzle', shortLabel: 'Light Drizzle', category: 'drizzle' },
  53: { label: 'Moderate Drizzle', shortLabel: 'Drizzle', category: 'drizzle' },
  55: { label: 'Dense Drizzle', shortLabel: 'Dense Drizzle', category: 'drizzle' },
  56: { label: 'Light Freezing Drizzle', shortLabel: 'Freezing Drizzle', category: 'drizzle' },
  57: { label: 'Dense Freezing Drizzle', shortLabel: 'Freezing Drizzle', category: 'drizzle' },
  61: { label: 'Slight Rain', shortLabel: 'Light Rain', category: 'rain' },
  63: { label: 'Moderate Rain', shortLabel: 'Rain', category: 'rain' },
  65: { label: 'Heavy Rain', shortLabel: 'Heavy Rain', category: 'rain' },
  66: { label: 'Light Freezing Rain', shortLabel: 'Freezing Rain', category: 'rain' },
  67: { label: 'Heavy Freezing Rain', shortLabel: 'Freezing Rain', category: 'rain' },
  71: { label: 'Slight Snowfall', shortLabel: 'Light Snow', category: 'snow' },
  73: { label: 'Moderate Snowfall', shortLabel: 'Snow', category: 'snow' },
  75: { label: 'Heavy Snowfall', shortLabel: 'Heavy Snow', category: 'snow' },
  77: { label: 'Snow Grains', shortLabel: 'Snow Grains', category: 'snow' },
  80: { label: 'Slight Rain Showers', shortLabel: 'Showers', category: 'rain' },
  81: { label: 'Moderate Rain Showers', shortLabel: 'Rain Showers', category: 'rain' },
  82: { label: 'Violent Rain Showers', shortLabel: 'Heavy Showers', category: 'rain' },
  85: { label: 'Slight Snow Showers', shortLabel: 'Snow Showers', category: 'snow' },
  86: { label: 'Heavy Snow Showers', shortLabel: 'Heavy Snow', category: 'snow' },
  95: { label: 'Thunderstorm', shortLabel: 'Thunderstorm', category: 'storm' },
  96: { label: 'Thunderstorm with Slight Hail', shortLabel: 'Storm & Hail', category: 'storm' },
  99: { label: 'Thunderstorm with Heavy Hail', shortLabel: 'Severe Storm', category: 'storm' },
};

export function getWeatherDescriptor(code: number): WeatherCodeDescriptor {
  return (
    WMO_CODES[code] ?? {
      label: 'Variable Conditions',
      shortLabel: 'Variable',
      category: 'partly-cloudy',
    }
  );
}

export function formatTemperatureValue(tempC: number, unit: TemperatureUnit): number {
  if (unit === 'F') {
    return Math.round((tempC * 9) / 5 + 32);
  }
  return Math.round(tempC);
}

export function formatTemperature(tempC: number, unit: TemperatureUnit): string {
  return `${formatTemperatureValue(tempC, unit)}°${unit}`;
}

export function formatWindSpeed(speedKmh: number, unit: TemperatureUnit): { value: number; label: string } {
  if (unit === 'F') {
    return { value: Math.round(speedKmh * 0.621371), label: 'mph' };
  }
  return { value: Math.round(speedKmh), label: 'km/h' };
}

export function getCompassDirection(degrees: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round((((degrees % 360) + 360) % 360) / 45) % 8;
  return dirs[index];
}

export function formatCoordinates(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lon).toFixed(2)}°${lonDir}`;
}
