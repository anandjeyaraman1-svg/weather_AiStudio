import type { TemperatureUnit, WeatherDashboardData } from '../types/weather';
import {
  formatCoordinates,
  formatTemperature,
  formatTemperatureValue,
  formatWindSpeed,
  getCompassDirection,
  getWeatherDescriptor,
} from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherSectionProps {
  data: WeatherDashboardData;
  unit: TemperatureUnit;
}

function formatObservationTime(isoTime: string, timezoneAbbr: string): string {
  const parts = isoTime.split('T');
  if (parts.length !== 2) return isoTime;
  return `${parts[1]} ${timezoneAbbr}`;
}

export function CurrentWeatherSection({ data, unit }: CurrentWeatherSectionProps) {
  const { location, current, daily, timezoneAbbreviation, elevation } = data;
  const descriptor = getWeatherDescriptor(current.weatherCode);
  const todayForecast = daily[0];
  const wind = formatWindSpeed(current.windSpeedKmh, unit);
  const compass = getCompassDirection(current.windDirectionDeg);
  const currentTempVal = formatTemperatureValue(current.temperatureC, unit);

  const locationSubline = [location.admin1, location.country]
    .filter(Boolean)
    .join(', ');

  return (
    <section
      id="overview"
      aria-labelledby="current-weather-heading"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
    >
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
        {/* Left: Location identity + focal temperature */}
        <div className="space-y-4">
          <div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-slate-500 tabular-nums">
              <span>{formatCoordinates(location.latitude, location.longitude)}</span>
              <span aria-hidden="true">·</span>
              <span>Elevation {Math.round(elevation)} m</span>
              <span aria-hidden="true">·</span>
              <span>Observed {formatObservationTime(current.time, timezoneAbbreviation)}</span>
            </div>

            <h1
              id="current-weather-heading"
              className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 text-balance"
            >
              {location.name}
              {locationSubline ? (
                <span className="font-normal text-slate-500">, {locationSubline}</span>
              ) : null}
            </h1>
          </div>

          <div className="flex items-center gap-5 pt-1">
            <div className="flex items-baseline">
              <span className="font-mono text-5xl sm:text-6xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {currentTempVal}
              </span>
              <span className="ml-1.5 text-xl sm:text-2xl font-mono font-medium text-slate-500">
                °{unit}
              </span>
            </div>

            <div className="h-11 w-px bg-slate-200" aria-hidden="true" />

            <div className="flex items-center gap-3">
              <WeatherIcon
                code={current.weatherCode}
                isDay={current.isDay}
                className="h-9 w-9 shrink-0"
                strokeWidth={1.65}
              />
              <div>
                <p className="text-base sm:text-lg font-medium text-slate-900 leading-snug">
                  {descriptor.label}
                </p>
                <p className="text-xs text-slate-500">
                  {current.isDay ? 'Daytime observation' : 'Nighttime observation'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Single-level hairline metric strip (no nested boxes) */}
        <dl className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-x-8 gap-y-5 pt-6 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-200 lg:pl-8 shrink-0">
          <div>
            <dt className="text-xs font-medium text-slate-500">Wind Speed</dt>
            <dd className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
              {wind.value}
              <span className="ml-1 text-xs font-normal text-slate-500">{wind.label}</span>
            </dd>
            <dd className="mt-0.5 text-xs font-mono text-slate-500 tabular-nums">
              From {compass} ({Math.round(current.windDirectionDeg)}°)
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500">Today&apos;s Range</dt>
            <dd className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
              {todayForecast ? formatTemperature(todayForecast.tempMaxC, unit) : '—'}
              <span className="mx-1 text-slate-400 font-normal">/</span>
              <span className="text-slate-600">
                {todayForecast ? formatTemperature(todayForecast.tempMinC, unit) : '—'}
              </span>
            </dd>
            <dd className="mt-0.5 text-xs text-slate-500">High / Low</dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500">Rain Probability</dt>
            <dd className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
              {todayForecast ? `${todayForecast.precipitationProbability}%` : '—'}
            </dd>
            <dd className="mt-0.5 text-xs text-slate-500">Daily peak chance</dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500">Sky Condition</dt>
            <dd className="mt-1 text-base font-semibold text-slate-900 leading-7">
              {descriptor.shortLabel}
            </dd>
            <dd className="mt-0.5 text-xs font-mono text-slate-500 tabular-nums">
              WMO {current.weatherCode} · {data.timezone}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
