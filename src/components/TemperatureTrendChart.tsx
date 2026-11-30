import { useMemo, useState } from 'react';
import type { DailyForecastDay, TemperatureUnit } from '../types/weather';
import {
  formatTemperature,
  formatTemperatureValue,
  getWeatherDescriptor,
} from '../utils/weatherCodes';

interface TemperatureTrendChartProps {
  daily: DailyForecastDay[];
  unit: TemperatureUnit;
  selectedDayIndex: number;
  onSelectDay: (index: number) => void;
}

export function TemperatureTrendChart({
  daily,
  unit,
  selectedDayIndex,
  onSelectDay,
}: TemperatureTrendChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const activeIndex = hoveredIndex !== null ? hoveredIndex : selectedDayIndex;

  const chartModel = useMemo(() => {
    const width = 760;
    const height = 260;
    const padLeft = 46;
    const padRight = 24;
    const padTop = 26;
    const padBottom = 42;
    const plotWidth = width - padLeft - padRight;
    const plotHeight = height - padTop - padBottom;

    const highs = daily.map((d) => formatTemperatureValue(d.tempMaxC, unit));
    const lows = daily.map((d) => formatTemperatureValue(d.tempMinC, unit));
    const allVals = [...highs, ...lows];

    const rawMin = Math.min(...allVals);
    const rawMax = Math.max(...allVals);
    const span = Math.max(rawMax - rawMin, 6);
    const padding = Math.ceil(span * 0.18);
    const domainMin = Math.floor((rawMin - padding) / 2) * 2;
    const domainMax = Math.ceil((rawMax + padding) / 2) * 2;
    const domainSpan = Math.max(domainMax - domainMin, 4);

    const xForIndex = (idx: number) => {
      if (daily.length <= 1) return padLeft + plotWidth / 2;
      return padLeft + (idx / (daily.length - 1)) * plotWidth;
    };

    const yForTemp = (val: number) => {
      const ratio = (val - domainMin) / domainSpan;
      return padTop + plotHeight - ratio * plotHeight;
    };

    const points = daily.map((day, idx) => ({
      day,
      idx,
      x: xForIndex(idx),
      yHigh: yForTemp(highs[idx]),
      yLow: yForTemp(lows[idx]),
      highVal: highs[idx],
      lowVal: lows[idx],
    }));

    const buildSmoothPath = (coords: Array<{ x: number; y: number }>) => {
      if (coords.length === 0) return '';
      if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;
      let path = `M ${coords[0].x} ${coords[0].y}`;
      for (let i = 0; i < coords.length - 1; i++) {
        const p0 = coords[i];
        const p1 = coords[i + 1];
        const midX = (p0.x + p1.x) / 2;
        path += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
      }
      return path;
    };

    const highPath = buildSmoothPath(points.map((p) => ({ x: p.x, y: p.yHigh })));
    const lowPath = buildSmoothPath(points.map((p) => ({ x: p.x, y: p.yLow })));

    const highAreaPath =
      points.length > 0
        ? `${highPath} L ${points[points.length - 1].x} ${padTop + plotHeight} L ${points[0].x} ${
            padTop + plotHeight
          } Z`
        : '';

    const tickCount = 4;
    const ticks = Array.from({ length: tickCount + 1 }, (_, i) => {
      const val = Math.round(domainMin + (i / tickCount) * domainSpan);
      return { val, y: yForTemp(val) };
    });

    return {
      width,
      height,
      padLeft,
      padRight,
      padTop,
      padBottom,
      plotWidth,
      plotHeight,
      points,
      highPath,
      lowPath,
      highAreaPath,
      ticks,
    };
  }, [daily, unit]);

  const activePoint = chartModel.points[activeIndex] ?? chartModel.points[0];
  const activeDescriptor = activePoint ? getWeatherDescriptor(activePoint.day.weatherCode) : null;

  return (
    <section
      id="trend"
      aria-labelledby="trend-heading"
      className="bg-white border border-slate-200 rounded-xl p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <h2 id="trend-heading" className="text-lg font-semibold text-slate-900">
            7-Day Temperature Trend
          </h2>
          <p className="text-sm text-slate-500">
            Daily maximum and minimum progression across the forecast window
          </p>
        </div>

        {/* Clean line-style legend */}
        <div className="flex items-center gap-5 text-xs text-slate-600 shrink-0">
          <div className="flex items-center gap-2">
            <span className="inline-block w-5 h-0.5 bg-amber-600" aria-hidden="true" />
            <span>Daily High (°{unit})</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="inline-block w-5 h-0 border-t-2 border-dashed border-blue-600"
              aria-hidden="true"
            />
            <span>Daily Low (°{unit})</span>
          </div>
        </div>
      </div>

      {/* Live readout bar synced to hovered or selected day */}
      {activePoint && activeDescriptor ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-lg bg-slate-50 px-4 py-2.5 text-xs border border-slate-200/80">
          <div className="flex items-center gap-2 text-slate-700 font-medium">
            <span>
              {activePoint.day.dayFull}, {activePoint.day.dateFormatted}
            </span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span className="text-slate-600">{activeDescriptor.label}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums">
            <span className="text-amber-700 font-medium">
              High {formatTemperature(activePoint.day.tempMaxC, unit)}
            </span>
            <span className="text-blue-700 font-medium">
              Low {formatTemperature(activePoint.day.tempMinC, unit)}
            </span>
            <span className="text-slate-600">
              Spread{' '}
              {Math.abs(activePoint.highVal - activePoint.lowVal)}°{unit}
            </span>
            <span className="text-slate-600">
              Rain {activePoint.day.precipitationProbability}%
            </span>
          </div>
        </div>
      ) : null}

      {/* Responsive SVG Chart */}
      <div className="mt-4 w-full overflow-x-auto">
        <div className="min-w-[520px]">
          <svg
            viewBox={`0 0 ${chartModel.width} ${chartModel.height}`}
            className="w-full h-auto select-none overflow-visible"
            role="img"
            aria-label="7-day daily high and low temperature trend chart"
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <defs>
              <linearGradient id="highTempFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#D97706" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#D97706" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal grid lines & Y-axis labels */}
            {chartModel.ticks.map((tick) => (
              <g key={tick.val}>
                <line
                  x1={chartModel.padLeft}
                  y1={tick.y}
                  x2={chartModel.width - chartModel.padRight}
                  y2={tick.y}
                  stroke="#E2E8F0"
                  strokeWidth="1"
                />
                <text
                  x={chartModel.padLeft - 10}
                  y={tick.y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[11px] font-mono tabular-nums"
                >
                  {tick.val}°
                </text>
              </g>
            ))}

            {/* Subtle precipitation bars at the base of each day column */}
            {chartModel.points.map((pt) => {
              const barHeight = (pt.day.precipitationProbability / 100) * 26;
              return (
                <rect
                  key={`precip-${pt.day.date}`}
                  x={pt.x - 8}
                  y={chartModel.padTop + chartModel.plotHeight - barHeight}
                  width={16}
                  height={barHeight}
                  rx={2}
                  fill="#2563EB"
                  fillOpacity={pt.idx === activeIndex ? 0.24 : 0.12}
                />
              );
            })}

            {/* Area fill under High line */}
            {chartModel.highAreaPath ? (
              <path d={chartModel.highAreaPath} fill="url(#highTempFill)" />
            ) : null}

            {/* Active day crosshair vertical guide */}
            {activePoint ? (
              <line
                x1={activePoint.x}
                y1={chartModel.padTop}
                x2={activePoint.x}
                y2={chartModel.padTop + chartModel.plotHeight}
                stroke="#94A3B8"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
            ) : null}

            {/* Low temperature dashed curve */}
            <path
              d={chartModel.lowPath}
              fill="none"
              stroke="#2563EB"
              strokeWidth="2.25"
              strokeDasharray="6 4"
              strokeLinecap="round"
            />

            {/* High temperature solid curve */}
            <path
              d={chartModel.highPath}
              fill="none"
              stroke="#D97706"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Data vertices, labels, and interactive hit targets */}
            {chartModel.points.map((pt) => {
              const isActive = pt.idx === activeIndex;
              const colWidth =
                chartModel.points.length > 1
                  ? chartModel.plotWidth / (chartModel.points.length - 1)
                  : chartModel.plotWidth;

              return (
                <g key={pt.day.date}>
                  {/* High point */}
                  <circle
                    cx={pt.x}
                    cy={pt.yHigh}
                    r={isActive ? 5 : 3.5}
                    fill="#FFFFFF"
                    stroke="#D97706"
                    strokeWidth={isActive ? 2.5 : 2}
                  />
                  <text
                    x={pt.x}
                    y={pt.yHigh - 10}
                    textAnchor="middle"
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive ? 'fill-amber-800 font-semibold' : 'fill-slate-700 font-medium'
                    }`}
                  >
                    {pt.highVal}°
                  </text>

                  {/* Low point */}
                  <circle
                    cx={pt.x}
                    cy={pt.yLow}
                    r={isActive ? 4.5 : 3}
                    fill="#FFFFFF"
                    stroke="#2563EB"
                    strokeWidth={isActive ? 2.5 : 2}
                  />
                  <text
                    x={pt.x}
                    y={pt.yLow + 17}
                    textAnchor="middle"
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive ? 'fill-blue-800 font-semibold' : 'fill-slate-500'
                    }`}
                  >
                    {pt.lowVal}°
                  </text>

                  {/* X-axis Day label */}
                  <text
                    x={pt.x}
                    y={chartModel.height - 14}
                    textAnchor="middle"
                    className={`text-[11px] font-medium ${
                      isActive ? 'fill-slate-900 font-semibold' : 'fill-slate-500'
                    }`}
                  >
                    {pt.day.dayShort}
                  </text>

                  {/* Invisible interactive column trigger */}
                  <rect
                    x={pt.x - colWidth / 2}
                    y={0}
                    width={colWidth}
                    height={chartModel.height}
                    fill="transparent"
                    className="cursor-pointer"
                    tabIndex={0}
                    role="button"
                    aria-label={`Inspect ${pt.day.dayFull} (${pt.day.dateFormatted}): High ${pt.highVal}°, Low ${pt.lowVal}°`}
                    onMouseEnter={() => setHoveredIndex(pt.idx)}
                    onFocus={() => setHoveredIndex(pt.idx)}
                    onBlur={() => setHoveredIndex(null)}
                    onClick={() => onSelectDay(pt.idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectDay(pt.idx);
                      }
                    }}
                  />
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </section>
  );
}
