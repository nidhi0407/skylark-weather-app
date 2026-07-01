"use client";

import type { CurrentWeather } from "@/lib/types";
import { Wind, Cloud, Clock } from "lucide-react";

export default function DetailsPanel({ current }: { current: CurrentWeather }) {
  const localTime = current.time
    ? new Date(current.time).toLocaleTimeString(undefined, {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

  const stats = [
    { icon: Wind, label: "Wind", value: `${current.windspeed_kmh ?? "—"} km/h` },
    { icon: Cloud, label: "Conditions", value: current.weather_description ?? "—" },
    { icon: Clock, label: "Local time", value: localTime },
  ];

  return (
    <div className="rounded-xl2 border border-base-border bg-base-panel p-5">
      <h3 className="font-display text-sm font-semibold text-text-muted mb-4">
        Live conditions
      </h3>
      <div className="space-y-3">
        {stats.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-text-muted">
              <Icon size={14} className="text-lavender" />
              {label}
            </span>
            <span className="font-mono">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
