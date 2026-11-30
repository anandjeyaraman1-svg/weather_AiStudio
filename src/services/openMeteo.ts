import type {
  DailyForecastDay,
  OpenMeteoForecastResponse,
  OpenMeteoGeocodingResponse,
  WeatherDashboardData,
} from '../types/weather';

export class CityNotFoundError extends Error {
  query: string;
  constructor(query: string) {
    super(`No matching city found for "${query}". Try checking the spelling or adding a country name.`);
    this.name = 'CityNotFoundError';
    this.query = query;
  }
}

export class WeatherApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WeatherApiError';
  }
}

function parseIsoDateParts(isoDate: string): {
  dayShort: string;
  dayFull: string;
  dateFormatted: string;
} {
  // Parse YYYY-MM-DD in UTC so local browser timezone never shifts the forecast calendar day
  const [yearStr, monthStr, dayStr] = isoDate.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr) - 1;
  const day = Number(dayStr);
  const dateObj = new Date(Date.UTC(year, month, day));

  return {
    dayShort: new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(dateObj),
    dayFull: new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' }).format(dateObj),
    dateFormatted: new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(dateObj),
  };
}

export async function fetchWeatherForCity(
  cityQuery: string,
  signal?: AbortSignal
): Promise<WeatherDashboardData> {
  const trimmed = cityQuery.trim();
  if (!trimmed) {
    throw new WeatherApiError('Please enter a city name to search.');
  }

  // 1. Geocode city name using Open-Meteo Geocoding API
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed
  )}&count=1`;

  let geoRes: Response;
  try {
    geoRes = await fetch(geoUrl, { signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new WeatherApiError(
      'Unable to connect to the Open-Meteo geocoding service. Please check your network connection and try again.'
    );
  }

  if (!geoRes.ok) {
    throw new WeatherApiError(
      `Location lookup failed (HTTP ${geoRes.status}). Please try again shortly.`
    );
  }

  const geoData: OpenMeteoGeocodingResponse = await geoRes.json();

  if (!geoData.results || geoData.results.length === 0) {
    throw new CityNotFoundError(trimmed);
  }

  const location = geoData.results[0];

  // 2. Fetch forecast using exact Open-Meteo Forecast API parameters
  const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weathercode&timezone=auto`;

  let forecastRes: Response;
  try {
    forecastRes = await fetch(forecastUrl, { signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new WeatherApiError(
      'Unable to connect to the Open-Meteo forecast service. Please check your network connection and try again.'
    );
  }

  if (!forecastRes.ok) {
    throw new WeatherApiError(
      `Weather forecast request failed (HTTP ${forecastRes.status}). Please try again shortly.`
    );
  }

  const forecastData: OpenMeteoForecastResponse = await forecastRes.json();

  if (!forecastData.current_weather || !forecastData.daily?.time?.length) {
    throw new WeatherApiError('Received incomplete weather data from Open-Meteo.');
  }

  const daily: DailyForecastDay[] = forecastData.daily.time.slice(0, 7).map((dateStr, idx) => {
    const { dayShort, dayFull, dateFormatted } = parseIsoDateParts(dateStr);
    const precipRaw = forecastData.daily.precipitation_probability_max[idx];
    return {
      date: dateStr,
      dayShort: idx === 0 ? 'Today' : dayShort,
      dayFull: idx === 0 ? 'Today' : dayFull,
      dateFormatted,
      isToday: idx === 0,
      tempMaxC: forecastData.daily.temperature_2m_max[idx],
      tempMinC: forecastData.daily.temperature_2m_min[idx],
      precipitationProbability: typeof precipRaw === 'number' ? precipRaw : 0,
      weatherCode: forecastData.daily.weathercode[idx],
    };
  });

  return {
    location,
    timezone: forecastData.timezone,
    timezoneAbbreviation: forecastData.timezone_abbreviation,
    elevation: forecastData.elevation,
    current: {
      time: forecastData.current_weather.time,
      temperatureC: forecastData.current_weather.temperature,
      windSpeedKmh: forecastData.current_weather.windspeed,
      windDirectionDeg: forecastData.current_weather.winddirection,
      isDay: forecastData.current_weather.is_day === 1,
      weatherCode: forecastData.current_weather.weathercode,
    },
    daily,
  };
}
