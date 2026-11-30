import { AlertCircle, Loader2, RotateCcw, Search } from 'lucide-react';
import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { CurrentWeatherSection } from './components/CurrentWeatherSection';
import { ForecastGrid } from './components/ForecastGrid';
import { PlanningRecommendations } from './components/PlanningRecommendations';
import { TemperatureTrendChart } from './components/TemperatureTrendChart';
import { WeatherSkeleton } from './components/WeatherSkeleton';
import { CityNotFoundError, fetchWeatherForCity } from './services/openMeteo';
import type { TemperatureUnit, WeatherDashboardData } from './types/weather';

const QUICK_CITIES = ['San Francisco', 'London', 'Tokyo', 'Reykjavik', 'Singapore'];
const DEFAULT_CITY = 'San Francisco';

export default function App() {
  const [searchInput, setSearchInput] = useState(DEFAULT_CITY);
  const [lastSubmittedQuery, setLastSubmittedQuery] = useState(DEFAULT_CITY);
  const [unit, setUnit] = useState<TemperatureUnit>('C');
  const [weatherData, setWeatherData] = useState<WeatherDashboardData | null>(null);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorState, setErrorState] = useState<{
    title: string;
    message: string;
    isNotFound: boolean;
  } | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const loadCityWeather = useCallback(async (cityName: string) => {
    const trimmed = cityName.trim();
    if (!trimmed) {
      setErrorState({
        title: 'City name required',
        message: 'Enter a city name (for example, Tokyo or Chicago) to load a forecast.',
        isNotFound: false,
      });
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLastSubmittedQuery(trimmed);
    setIsLoading(true);
    setErrorState(null);

    try {
      const data = await fetchWeatherForCity(trimmed, controller.signal);
      if (controller.signal.aborted) return;
      setWeatherData(data);
      setSelectedDayIndex(0);
      setSearchInput(data.location.name);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      if (err instanceof CityNotFoundError) {
        setErrorState({
          title: 'City not found',
          message: err.message,
          isNotFound: true,
        });
      } else if (err instanceof Error) {
        setErrorState({
          title: 'Unable to load forecast',
          message: err.message,
          isNotFound: false,
        });
      } else {
        setErrorState({
          title: 'Unexpected error',
          message: 'Something went wrong while fetching weather data. Please try again.',
          isNotFound: false,
        });
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadCityWeather(DEFAULT_CITY);
    return () => {
      abortRef.current?.abort();
    };
  }, [loadCityWeather]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void loadCityWeather(searchInput);
  };

  const handleQuickCity = (city: string) => {
    setSearchInput(city);
    void loadCityWeather(city);
  };

  const handleFocusSearch = () => {
    searchInputRef.current?.focus();
    searchInputRef.current?.select();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#overview"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            Meridian Weather
          </a>

          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#overview"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#trend"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Temperature Trend
            </a>
            <a
              href="#forecast"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              7-Day Forecast
            </a>
            <a
              href="#planning"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Daily Guidance
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleFocusSearch}
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              Search City
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Workspace Search & Unit Toolbar */}
        <section
          aria-label="City search and display units"
          className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <form onSubmit={handleSubmit} className="flex-1 flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <label htmlFor="city-search-input" className="sr-only">
                  Search city name
                </label>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  id="city-search-input"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search city (e.g., Seattle, Paris, Nairobi, Sydney)"
                  autoComplete="off"
                  className="w-full h-11 pl-10 pr-4 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="h-11 px-5 inline-flex items-center justify-center gap-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Searching...</span>
                  </>
                ) : (
                  <span>Get Forecast</span>
                )}
              </button>
            </form>

            {/* Unit Segmented Control */}
            <div
              role="group"
              aria-label="Temperature and wind unit"
              className="inline-flex items-center self-start lg:self-auto p-1 bg-slate-100 rounded-lg shrink-0"
            >
              <button
                type="button"
                onClick={() => setUnit('C')}
                aria-pressed={unit === 'C'}
                className={`px-3.5 py-2 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  unit === 'C'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                °C · km/h
              </button>
              <button
                type="button"
                onClick={() => setUnit('F')}
                aria-pressed={unit === 'F'}
                className={`px-3.5 py-2 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  unit === 'F'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                °F · mph
              </button>
            </div>
          </div>

          {/* Quick city presets */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <span className="text-slate-500 mr-1">Quick locations:</span>
            {QUICK_CITIES.map((city) => {
              const isCurrent =
                weatherData?.location.name.toLowerCase() === city.toLowerCase();
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => handleQuickCity(city)}
                  className={`px-2.5 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isCurrent
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900'
                  }`}
                >
                  {city}
                </button>
              );
            })}
          </div>
        </section>

        {/* Explicit Error Banner with accessible text + icon + recovery action */}
        {errorState ? (
          <div
            role="alert"
            className="bg-rose-50 border border-rose-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-rose-950">{errorState.title}</h2>
                <p className="mt-0.5 text-sm text-rose-900">{errorState.message}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!errorState.isNotFound && (
                <button
                  type="button"
                  onClick={() => void loadCityWeather(lastSubmittedQuery)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-rose-700 rounded-lg hover:bg-rose-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => handleQuickCity(weatherData?.location.name ?? DEFAULT_CITY)}
                className="px-3.5 py-2 text-xs font-medium text-rose-900 bg-white border border-rose-200 rounded-lg hover:bg-rose-100/60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
              >
                {weatherData ? `Keep ${weatherData.location.name}` : `Load ${DEFAULT_CITY}`}
              </button>
            </div>
          </div>
        ) : null}

        {/* Dashboard Content */}
        {isLoading && !weatherData ? (
          <WeatherSkeleton />
        ) : weatherData ? (
          <div className={`space-y-6 transition-opacity duration-200 ${isLoading ? 'opacity-60' : 'opacity-100'}`}>
            <CurrentWeatherSection data={weatherData} unit={unit} />

            <TemperatureTrendChart
              daily={weatherData.daily}
              unit={unit}
              selectedDayIndex={selectedDayIndex}
              onSelectDay={setSelectedDayIndex}
            />

            <ForecastGrid
              daily={weatherData.daily}
              unit={unit}
              selectedDayIndex={selectedDayIndex}
              onSelectDay={setSelectedDayIndex}
            />

            <PlanningRecommendations
              daily={weatherData.daily}
              selectedDayIndex={selectedDayIndex}
              onSelectDay={setSelectedDayIndex}
              currentWindKmh={weatherData.current.windSpeedKmh}
              currentTempC={weatherData.current.temperatureC}
              unit={unit}
            />
          </div>
        ) : null}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>Meridian Weather</span>
          <span>
            Forecast &amp; geocoding data provided by{' '}
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
              className="text-slate-700 underline underline-offset-2 hover:text-slate-900"
            >
              Open-Meteo
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
