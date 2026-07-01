"use client";

import type { CurrentWeather, LocationMatch } from "@/lib/types";
import { MapPin } from "lucide-react";

export default function HeroCard({
  location,
  current,
}: {
  location: LocationMatch;
  current: CurrentWeather;
}) {
  const place = [location.name, location.admin1, location.country]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="relative overflow-hidden rounded-xl2 border border-base-border bg-base-panel p-6 md:p-8">
      {/* Signature ambient gradient wash -- quiet, sits behind the content */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-teal-lavender opacity-25 blur-3xl"
      />

      <div className="relative flex items-center gap-1.5 text-sm text-text-muted">
        <MapPin size={14} />
        <span>{place}</span>
      </div>

      <div className="relative mt-4 flex items-end gap-4">
        <span className="font-display text-6xl md:text-7xl font-semibold tracking-tight">
          {current.temperature_c ?? "—"}°
        </span>
        <div className="pb-2">
          <p className="font-display text-lg font-medium">
            {current.weather_description ?? "Unknown conditions"}
          </p>
          <p className="text-sm text-text-muted">
            Wind {current.windspeed_kmh ?? "—"} km/h
          </p>
        </div>
      </div>

      {current.time && (
        <p className="relative mt-4 font-mono text-xs text-text-faint">
          Updated {new Date(current.time).toLocaleString()}
        </p>
      )}
    </div>
  );
}
