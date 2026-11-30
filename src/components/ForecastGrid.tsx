import { Droplets } from 'lucide-react';
import type { DailyForecastDay, TemperatureUnit } from '../types/weather';
import { formatTemperature, getWeatherDescriptor } from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface ForecastGridProps {
  daily: DailyForecastDay[];
  unit: TemperatureUnit;
  selectedDayIndex: number;
  onSelectDay: (index: number) => void;
}

export function ForecastGrid({
  daily,
  unit,
  selectedDayIndex,
  onSelectDay,
}: ForecastGridProps) {
  return (
    <section id="forecast" aria-labelledby="forecast-heading" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
        <h2 id="forecast-heading" className="text-lg font-semibold text-slate-900">
          7-Day Forecast
        </h2>
        <p className="text-sm text-slate-500">
          Select any day to inspect tailored planning guidance
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3">
        {daily.map((day, idx) => {
          const isSelected = idx === selectedDayIndex;
          const descriptor = getWeatherDescriptor(day.weatherCode);

          return (
            <button
              key={day.date}
              type="button"
              onClick={() => onSelectDay(idx)}
              aria-pressed={isSelected}
              className={`group text-left rounded-xl p-4 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
                isSelected
                  ? 'bg-white border-2 border-blue-600'
                  : 'bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
              }`}
            >
              {/* Day & Date header — clean unboxed typography */}
              <div className="flex items-baseline justify-between gap-2">
                <span
                  className={`text-sm font-semibold ${
                    isSelected ? 'text-blue-700' : 'text-slate-900'
                  }`}
                >
                  {day.dayShort}
                </span>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  {day.dateFormatted}
                </span>
              </div>

              {/* Icon + Condition */}
              <div className="mt-4 flex items-center gap-3">
                <WeatherIcon
                  code={day.weatherCode}
                  isDay={true}
                  className="h-7 w-7 shrink-0"
                  strokeWidth={1.75}
                />
                <span className="text-xs font-medium text-slate-700 leading-tight line-clamp-2">
                  {descriptor.shortLabel}
                </span>
              </div>

              {/* High / Low Temperatures */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-baseline justify-between">
                <div className="font-mono tabular-nums">
                  <span className="text-base font-semibold text-slate-900">
                    {formatTemperature(day.tempMaxC, unit)}
                  </span>
                  <span className="mx-1 text-slate-400">/</span>
                  <span className="text-sm text-slate-500">
                    {formatTemperature(day.tempMinC, unit)}
                  </span>
                </div>
              </div>

              {/* Precipitation probability bar */}
              <div className="mt-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Droplets className="h-3 w-3 text-blue-600" aria-hidden="true" />
                    <span>Precip</span>
                  </span>
                  <span className="font-mono font-medium text-slate-700 tabular-nums">
                    {day.precipitationProbability}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-blue-600/80 transition-all duration-200"
                    style={{ width: `${Math.max(day.precipitationProbability, 4)}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
