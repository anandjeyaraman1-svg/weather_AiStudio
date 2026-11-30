import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import type {
  DailyForecastDay,
  PlanningRecommendation,
  RecommendationPriority,
  TemperatureUnit,
} from '../types/weather';
import { generateDailyRecommendations } from '../utils/recommendations';
import { formatTemperature, getWeatherDescriptor } from '../utils/weatherCodes';

interface PlanningRecommendationsProps {
  daily: DailyForecastDay[];
  selectedDayIndex: number;
  onSelectDay: (index: number) => void;
  currentWindKmh: number;
  currentTempC: number;
  unit: TemperatureUnit;
}

function PriorityCue({ priority }: { priority: RecommendationPriority }) {
  switch (priority) {
    case 'caution':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800 whitespace-nowrap shrink-0">
          <AlertTriangle className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
          <span>Action Recommended</span>
        </span>
      );
    case 'advisory':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-800 whitespace-nowrap shrink-0">
          <Info className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
          <span>Helpful Note</span>
        </span>
      );
    case 'favorable':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800 whitespace-nowrap shrink-0">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          <span>Favorable</span>
        </span>
      );
  }
}

export function PlanningRecommendations({
  daily,
  selectedDayIndex,
  onSelectDay,
  currentWindKmh,
  currentTempC,
  unit,
}: PlanningRecommendationsProps) {
  const selectedDay = daily[selectedDayIndex] ?? daily[0];
  if (!selectedDay) return null;

  const descriptor = getWeatherDescriptor(selectedDay.weatherCode);
  const recommendations: PlanningRecommendation[] = generateDailyRecommendations({
    day: selectedDay,
    currentWindKmh,
    currentTempC,
    unit,
  });

  return (
    <section
      id="planning"
      aria-labelledby="planning-heading"
      className="bg-white border border-slate-200 rounded-xl p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 tabular-nums">
            <span>
              {selectedDay.dayFull}, {selectedDay.dateFormatted}
            </span>
            <span aria-hidden="true">·</span>
            <span>{descriptor.label}</span>
            <span aria-hidden="true">·</span>
            <span>
              {formatTemperature(selectedDay.tempMaxC, unit)} /{' '}
              {formatTemperature(selectedDay.tempMinC, unit)}
            </span>
          </div>
          <h2 id="planning-heading" className="mt-1 text-lg font-semibold text-slate-900">
            Daily Planning Guidance
          </h2>
        </div>

        {/* Interactive day switcher */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto shrink-0">
          {daily.map((day, idx) => {
            const active = idx === selectedDayIndex;
            return (
              <button
                key={day.date}
                type="button"
                onClick={() => onSelectDay(idx)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {day.dayShort}
              </button>
            );
          })}
        </div>
      </div>

      {/* Recommendations list separated by subtle hairline dividers — no nested bordered cards or left accent stripes */}
      <div className="divide-y divide-slate-100">
        {recommendations.map((item) => (
          <div
            key={item.id}
            className="py-5 first:pt-5 last:pb-1 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-start"
          >
            <div className="md:col-span-3 space-y-1">
              <p className="text-xs font-medium text-slate-500">{item.category}</p>
              <PriorityCue priority={item.priority} />
            </div>

            <div className="md:col-span-6 space-y-1">
              <h3 className="text-base font-semibold text-slate-900">{item.headline}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.guidance}</p>
            </div>

            <div className="md:col-span-3 md:text-right">
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {item.metricContext}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
