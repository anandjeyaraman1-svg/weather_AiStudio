export type TemperatureUnit = 'C' | 'F';

export interface GeocodingLocation {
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

export interface OpenMeteoGeocodingResponse {
  results?: GeocodingLocation[];
}

export interface CurrentWeatherRaw {
  time: string;
  interval: number;
  temperature: number;
  windspeed: number;
  winddirection: number;
  is_day: number;
  weathercode: number;
}

export interface DailyForecastRaw {
  time: string[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_probability_max: (number | null)[];
  weathercode: number[];
}

export interface OpenMeteoForecastResponse {
  latitude: number;
  longitude: number;
  elevation: number;
  timezone: string;
  timezone_abbreviation: string;
  current_weather: CurrentWeatherRaw;
  daily: DailyForecastRaw;
}

export interface DailyForecastDay {
  date: string;
  dayShort: string;
  dayFull: string;
  dateFormatted: string;
  isToday: boolean;
  tempMaxC: number;
  tempMinC: number;
  precipitationProbability: number;
  weatherCode: number;
}

export interface WeatherDashboardData {
  location: GeocodingLocation;
  timezone: string;
  timezoneAbbreviation: string;
  elevation: number;
  current: {
    time: string;
    temperatureC: number;
    windSpeedKmh: number;
    windDirectionDeg: number;
    isDay: boolean;
    weatherCode: number;
  };
  daily: DailyForecastDay[];
}

export type RecommendationPriority = 'advisory' | 'caution' | 'favorable';

export interface PlanningRecommendation {
  id: string;
  category: string;
  headline: string;
  guidance: string;
  priority: RecommendationPriority;
  metricContext: string;
}
