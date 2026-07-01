"use client";

import { useState, FormEvent } from "react";
import type { CompareResult } from "@/lib/types";
import { compareLocations, ApiClientError } from "@/lib/api";
import { Loader2, Sparkles, TrendingUp, TrendingDown } from "lucide-react";
import ErrorBanner from "./ErrorBanner";
import TempCompareBar from "./TempCompareBar";
import ForecastStrip from "./ForecastStrip";

export default function CompareView() {
  const [home, setHome] = useState("");
  const [destination, setDestination] = useState("");
  const [result, setResult] = useState<CompareResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!home.trim() || !destination.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await compareLocations(home.trim(), destination.trim());
      setResult(data);
    } catch (e) {
      setError(
        e instanceof ApiClientError
          ? e.message
          : "Something went wrong comparing those locations."
      );
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-semibold">Compare a trip</h2>
        <p className="text-sm text-text-muted mt-1">
          See how your destination stacks up against home before you pack.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[180px]">
          <label className="block text-xs text-text-muted mb-1" htmlFor="home-input">
            Home
          </label>
          <input
            id="home-input"
            value={home}
            onChange={(e) => setHome(e.target.value)}
            placeholder="e.g. Bengaluru"
            className="w-full rounded-xl2 border border-base-border bg-base-panel px-3 py-2.5 text-sm focus:outline-none"
          />
        </div>
        <div className="flex-1 min-w-[180px]">
          <label className="block text-xs text-text-muted mb-1" htmlFor="dest-input">
            Destination
          </label>
          <input
            id="dest-input"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="e.g. London"
            className="w-full rounded-xl2 border border-base-border bg-base-panel px-3 py-2.5 text-sm focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl2 bg-teal-lavender px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {loading ? "Comparing…" : "Compare"}
        </button>
      </form>

      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      {result && (
        <div className="space-y-5">
          <div className="rounded-xl2 border border-base-border bg-base-panel p-6">
            <TempCompareBar
              homeLabel={result.home.name}
              homeTempC={result.home_current.temperature_c ?? 0}
              destLabel={result.destination.name}
              destTempC={
                result.destination_forecast[0]?.temp_max_c ?? 0
              }
            />

            {result.destination_historical_avg_max_c !== null &&
              result.temp_delta_c !== null && (
                <p className="mt-5 flex items-center gap-1.5 text-xs text-text-muted font-mono">
                  {result.temp_delta_c >= 0 ? (
                    <TrendingUp size={13} className="text-teal" />
                  ) : (
                    <TrendingDown size={13} className="text-lavender" />
                  )}
                  Destination is {Math.abs(result.temp_delta_c)}°C{" "}
                  {result.temp_delta_c >= 0 ? "warmer" : "colder"} than home right now
                  {" · "}last year's average for these dates was{" "}
                  {result.destination_historical_avg_max_c}°C
                </p>
              )}
          </div>

          <div className="rounded-xl2 border border-lavender/30 bg-lavender/5 p-5">
            <h3 className="flex items-center gap-2 font-display text-sm font-semibold mb-3">
              <Sparkles size={15} className="text-lavender" />
              What to pack
            </h3>
            <ul className="space-y-2 text-sm">
              {result.pack_suggestions.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>

          <ForecastStrip days={result.destination_forecast} />
        </div>
      )}
    </div>
  );
}
