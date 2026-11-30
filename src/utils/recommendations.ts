import type {
  DailyForecastDay,
  PlanningRecommendation,
  TemperatureUnit,
} from '../types/weather';
import {
  formatTemperature,
  formatWindSpeed,
  getWeatherDescriptor,
} from './weatherCodes';

interface RecommendationInput {
  day: DailyForecastDay;
  currentWindKmh: number;
  currentTempC?: number;
  unit: TemperatureUnit;
}

export function generateDailyRecommendations({
  day,
  currentWindKmh,
  currentTempC,
  unit,
}: RecommendationInput): PlanningRecommendation[] {
  const recommendations: PlanningRecommendation[] = [];
  const descriptor = getWeatherDescriptor(day.weatherCode);
  const precip = day.precipitationProbability;
  const maxTemp = day.tempMaxC;
  const minTemp = day.tempMinC;
  const diurnalSwing = maxTemp - minTemp;
  const effectiveWind = day.isToday ? currentWindKmh : 0;

  // 1. Precipitation / Storm / Snow guidance
  if (descriptor.category === 'storm') {
    recommendations.push({
      id: 'storm-safety',
      category: 'Weather Alert',
      headline: 'Plan indoor shelter for peak storm hours',
      guidance:
        'Thunderstorm activity is forecast. Carry waterproof protection, avoid exposed open terrain during lightning, and build extra buffer into commutes.',
      priority: 'caution',
      metricContext: `${descriptor.shortLabel} · ${precip}% precip chance`,
    });
  } else if (descriptor.category === 'snow') {
    recommendations.push({
      id: 'snow-travel',
      category: 'Commute & Footwear',
      headline: 'Wear insulated, slip-resistant footwear',
      guidance:
        'Snowfall can create slick sidewalks and slower transit. Allow extra travel time and keep a warm outer layer ready.',
      priority: 'caution',
      metricContext: `${descriptor.shortLabel} · Low ${formatTemperature(minTemp, unit)}`,
    });
  } else if (precip >= 60 || descriptor.category === 'rain') {
    recommendations.push({
      id: 'rain-umbrella',
      category: 'Rain Protection',
      headline: 'Carry an umbrella and water-resistant shell',
      guidance:
        'High probability of rainfall makes covered transit and waterproof shoes worthwhile if you are stepping out between errands.',
      priority: 'caution',
      metricContext: `${precip}% peak rain chance`,
    });
  } else if (precip >= 30 || descriptor.category === 'drizzle') {
    recommendations.push({
      id: 'light-rain',
      category: 'Light Precip',
      headline: 'Pack a compact umbrella just in case',
      guidance:
        'Passing showers or drizzle remain possible. A light hooded jacket keeps you covered without overpacking.',
      priority: 'advisory',
      metricContext: `${precip}% rain chance`,
    });
  } else if (descriptor.category === 'fog') {
    recommendations.push({
      id: 'fog-visibility',
      category: 'Visibility',
      headline: 'Expect reduced morning visibility on roads',
      guidance:
        'Foggy air can slow early commutes. Use low-beam headlights when driving and wear high-visibility outerwear if cycling.',
      priority: 'advisory',
      metricContext: descriptor.label,
    });
  } else {
    recommendations.push({
      id: 'dry-window',
      category: 'Outdoor Window',
      headline: 'Dry sky conditions favor outdoor plans',
      guidance:
        'Low precipitation risk across the day makes this a dependable window for walking commutes, errands, or outdoor exercise.',
      priority: 'favorable',
      metricContext: `${precip}% rain chance · ${descriptor.shortLabel}`,
    });
  }

  // 2. Thermal / Hydration / Layering guidance
  if (maxTemp >= 30) {
    recommendations.push({
      id: 'heat-hydration',
      category: 'Hydration & Heat',
      headline: 'Stay hydrated and limit midday sun exposure',
      guidance:
        'High daytime heat increases fluid loss. Carry water, opt for breathable light-colored fabrics, and schedule strenuous activity early or after dusk.',
      priority: 'caution',
      metricContext: `High ${formatTemperature(maxTemp, unit)}`,
    });
  } else if (maxTemp >= 24) {
    recommendations.push({
      id: 'warm-hydration',
      category: 'Hydration & Sun',
      headline: 'Keep water handy and apply sun protection',
      guidance:
        'Warm afternoon temperatures make sunglasses, sunscreen, and regular water breaks helpful during extended time outside.',
      priority: 'advisory',
      metricContext: `High ${formatTemperature(maxTemp, unit)}`,
    });
  } else if (minTemp <= 4) {
    recommendations.push({
      id: 'cold-layering',
      category: 'Cold Weather Gear',
      headline: 'Dress in thermal base layers and an insulated coat',
      guidance:
        'Chilly overnight and early-morning temperatures warrant gloves and a warm outer layer, especially before sunrise or after dark.',
      priority: 'caution',
      metricContext: `Low ${formatTemperature(minTemp, unit)}`,
    });
  } else if (diurnalSwing >= 10) {
    recommendations.push({
      id: 'layer-swing',
      category: 'Smart Layering',
      headline: 'Use removable layers for a wide temperature swing',
      guidance:
        'Expect noticeable cooling between afternoon highs and morning lows. A light sweater or jacket keeps transitions comfortable.',
      priority: 'advisory',
      metricContext: `${formatTemperature(minTemp, unit)} to ${formatTemperature(maxTemp, unit)}`,
    });
  } else {
    const refTemp = day.isToday && currentTempC !== undefined ? currentTempC : maxTemp;
    recommendations.push({
      id: 'mild-comfort',
      category: 'Thermal Comfort',
      headline: 'Comfortable temperatures require light standard layers',
      guidance:
        'Moderate thermal conditions keep outdoor and indoor transitions easy without heavy outerwear.',
      priority: 'favorable',
      metricContext: `Range ${formatTemperature(minTemp, unit)} – ${formatTemperature(refTemp, unit)}`,
    });
  }

  // 3. Wind or UV / Daily Rhythm guidance
  if (effectiveWind >= 32) {
    const wind = formatWindSpeed(effectiveWind, unit);
    recommendations.push({
      id: 'wind-advisory',
      category: 'Wind Conditions',
      headline: 'Wear a windbreaker and brace for gusty crosswinds',
      guidance:
        'Sustained brisk winds can make temperatures feel cooler than the thermometer reads and affect cycling or umbrella use.',
      priority: 'caution',
      metricContext: `${wind.value} ${wind.label} wind`,
    });
  } else if (descriptor.category === 'clear' && maxTemp >= 16 && maxTemp < 30 && precip < 20) {
    recommendations.push({
      id: 'clear-uv',
      category: 'Daylight Planning',
      headline: 'Bring sunglasses for bright, unobstructed daylight',
      guidance:
        'Clear skies offer crisp visibility all day. UV protection is still helpful around solar noon even in mild air.',
      priority: 'favorable',
      metricContext: `${descriptor.shortLabel} · High ${formatTemperature(maxTemp, unit)}`,
    });
  } else if (effectiveWind >= 18) {
    const wind = formatWindSpeed(effectiveWind, unit);
    recommendations.push({
      id: 'breeze-note',
      category: 'Airflow & Breeze',
      headline: 'Light breeze adds a crisp feel in shaded areas',
      guidance:
        'A noticeable breeze is active today—a light wind-resistant outer layer is practical near waterfronts or open streets.',
      priority: 'advisory',
      metricContext: `${wind.value} ${wind.label} wind`,
    });
  } else {
    recommendations.push({
      id: 'steady-commute',
      category: 'Evening & Transit',
      headline: 'Low wind and steady conditions support flexible errands',
      guidance:
        'Calm airflow keeps perceived temperature close to actual readings, making evening walks or outdoor dining predictable.',
      priority: 'favorable',
      metricContext: `${day.dayFull} · ${day.dateFormatted}`,
    });
  }

  return recommendations;
}
