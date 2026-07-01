"use client";

import { useState } from "react";
import SearchBar from "./SearchBar";
import HeroCard from "./HeroCard";
import ForecastStrip from "./ForecastStrip";
import DetailsPanel from "./DetailsPanel";
import CreateLookupForm from "./CreateLookupForm";
import ErrorBanner from "./ErrorBanner";
import { getCurrentWeather, getForecast, ApiClientError } from "@/lib/api";
import type { CurrentWeather, DayTemperature, LocationMatch } from "@/lib/types";
import { CloudOff, Search, CalendarDays, Route } from "lucide-react";

export default function Dashboard() {
  const [location, setLocation] = useState<LocationMatch | null>(null);
  const [current, setCurrent] = useState<CurrentWeather | null>(null);
  const [forecast, setForecast] = useState<DayTemperature[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  async function handleSearch(query: string) {
    setLoading(true);
    setError(null);
    setSearched(true);

    try {
      const [currentRes, forecastRes] = await Promise.all([
        getCurrentWeather(query),
        getForecast(query, 5),
      ]);

      setLocation(currentRes.location);
      setCurrent(currentRes.current);
      setForecast(forecastRes.forecast);
    } catch (e) {
      setError(
        e instanceof ApiClientError
          ? e.message
          : "Something went wrong fetching the weather. Please try again."
      );

      setLocation(null);
      setCurrent(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">

      <header>
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Dashboard
        </h2>

        <p className="mt-2 text-sm text-text-muted">
          Search a location, explore the forecast, compare destinations and
          save weather lookups.
        </p>
      </header>

      <SearchBar onSearch={handleSearch} loading={loading} />

      {error && (
        <ErrorBanner
          message={error}
          onDismiss={() => setError(null)}
        />
      )}

      {!searched && !error && (
        <div className="rounded-xl2 border border-dashed border-base-border bg-base-panel p-10">
          <CloudOff className="mx-auto text-text-faint" size={28} />

          <h3 className="mt-4 text-base font-medium text-center">
            Start by searching a location
          </h3>

          <p className="mt-2 text-center text-sm text-text-muted">
            View current weather, explore a five-day forecast, compare
            destinations and save lookups for later.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3 text-sm">

            <div className="flex items-center gap-2">
              <Search size={16} />
              <span>Current weather</span>
            </div>

            <div className="flex items-center gap-2">
              <CalendarDays size={16} />
              <span>5-day forecast</span>
            </div>

            <div className="flex items-center gap-2">
              <Route size={16} />
              <span>Trip comparison</span>
            </div>

          </div>
        </div>
      )}

      {location && current && (
        <div className="grid gap-5 lg:grid-cols-4">

          <div className="lg:col-span-3">
            <HeroCard
              location={location}
              current={current}
            />
          </div>

          <DetailsPanel current={current} />

        </div>
      )}

      {forecast.length > 0 && (
        <ForecastStrip days={forecast} />
      )}

      <CreateLookupForm />

    </div>
  );
}