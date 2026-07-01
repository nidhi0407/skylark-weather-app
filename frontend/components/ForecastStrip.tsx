"use client";

import type { DayTemperature } from "@/lib/types";

function dayLabel(iso: string, index: number) {
  if (index === 0) return "Today";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(undefined, { weekday: "short" });
}

export default function ForecastStrip({ days }: { days: DayTemperature[] }) {
  if (!days.length) return null;

  return (
    <div className="rounded-xl2 border border-base-border bg-base-panel p-5">
      <h3 className="font-display text-sm font-semibold text-text-muted mb-4">
        5-day forecast
      </h3>
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
        {days.map((d, i) => (
          <div
            key={d.date}
            className="flex flex-col items-center gap-1.5 rounded-xl bg-base-panelAlt px-2 py-3 text-center"
          >
            <span className="text-xs text-text-muted">{dayLabel(d.date, i)}</span>
            <span className="text-xl" aria-hidden>
              {d.weather_description?.split(" ")[0] ?? "❓"}
            </span>
            <span className="font-mono text-sm">
              {d.temp_max_c ?? "—"}°{" "}
              <span className="text-text-faint">{d.temp_min_c ?? "—"}°</span>
            </span>
            {typeof d.precipitation_probability === "number" &&
              d.precipitation_probability > 0 && (
                <span className="font-mono text-[11px] text-teal">
                  {d.precipitation_probability}%
                </span>
              )}
          </div>
        ))}
      </div>
    </div>
  );
}
