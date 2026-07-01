"use client";

import { useState, FormEvent } from "react";
import { createRequest, ApiClientError } from "@/lib/api";
import { CalendarPlus, Loader2, CheckCircle2 } from "lucide-react";
import ErrorBanner from "./ErrorBanner";

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export default function CreateLookupForm({ onCreated }: { onCreated?: () => void }) {
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState(todayIso());
  const [endDate, setEndDate] = useState(todayIso());
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      await createRequest({
        location_query: location.trim(),
        start_date: startDate,
        end_date: endDate,
        notes,
      });
      setSuccess(true);
      setLocation("");
      setNotes("");
      onCreated?.();
    } catch (e) {
      setError(
        e instanceof ApiClientError
          ? e.message
          : "Couldn't save that lookup. Check your inputs and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl2 border border-base-border bg-base-panel p-5">
      <h3 className="flex items-center gap-2 font-display text-sm font-semibold mb-4">
        <CalendarPlus size={15} className="text-teal" />
        Save a date-range lookup
      </h3>

      <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="block text-xs text-text-muted mb-1" htmlFor="loc">
            Location
          </label>
          <input
            id="loc"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City, zip code, or landmark"
            className="w-full rounded-xl2 border border-base-border bg-base-panelAlt px-3 py-2 text-sm focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-text-muted mb-1" htmlFor="start">
            Start date
          </label>
          <input
            id="start"
            type="date"
            required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full rounded-xl2 border border-base-border bg-base-panelAlt px-3 py-2 text-sm focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-text-muted mb-1" htmlFor="end">
            End date
          </label>
          <input
            id="end"
            type="date"
            required
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full rounded-xl2 border border-base-border bg-base-panelAlt px-3 py-2 text-sm focus:outline-none"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs text-text-muted mb-1" htmlFor="notes">
            Notes (optional)
          </label>
          <input
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Conference trip"
            className="w-full rounded-xl2 border border-base-border bg-base-panelAlt px-3 py-2 text-sm focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2 flex items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl2 bg-teal-lavender px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {loading ? "Saving…" : "Save lookup"}
          </button>
          {success && (
            <span className="flex items-center gap-1.5 text-sm text-teal">
              <CheckCircle2 size={15} /> Saved — check "Saved lookups"
            </span>
          )}
        </div>
      </form>

      {error && (
        <div className="mt-3">
          <ErrorBanner message={error} onDismiss={() => setError(null)} />
        </div>
      )}
    </div>
  );
}
