"use client";

import { useState, FormEvent } from "react";
import { Search, LocateFixed, Loader2 } from "lucide-react";

export default function SearchBar({
  onSearch,
  loading,
  placeholder = "Search a city, zip code, or landmark…",
}: {
  onSearch: (query: string) => void;
  loading?: boolean;
  placeholder?: string;
}) {
  const [value, setValue] = useState("");
  const [geoLoading, setGeoLoading] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (value.trim()) onSearch(value.trim());
  }

  function useMyLocation() {
    if (!navigator.geolocation) return;
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const q = `${pos.coords.latitude},${pos.coords.longitude}`;
        setValue(q);
        onSearch(q);
        setGeoLoading(false);
      },
      () => setGeoLoading(false),
      { timeout: 8000 }
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <div className="flex flex-1 items-center gap-2 rounded-xl2 border border-base-border bg-base-panelAlt px-4 py-2.5">
        <Search size={16} className="text-text-faint shrink-0" />
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          aria-label="Location search"
          className="w-full bg-transparent text-sm placeholder:text-text-faint focus:outline-none"
        />
      </div>
      <button
        type="button"
        onClick={useMyLocation}
        aria-label="Use my current location"
        className="flex items-center justify-center rounded-xl2 border border-base-border bg-base-panelAlt p-2.5 text-text-muted hover:text-teal hover:border-teal/40 transition-colors"
      >
        {geoLoading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <LocateFixed size={16} />
        )}
      </button>
      <button
        type="submit"
        disabled={loading}
        className="rounded-xl2 bg-teal-lavender px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
      >
        {loading ? "Searching…" : "Search"}
      </button>
    </form>
  );
}
