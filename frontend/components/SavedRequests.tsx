"use client";

import { useEffect, useState } from "react";
import type { WeatherRequestOut } from "@/lib/types";
import {
  listRequests,
  updateRequest,
  deleteRequest,
  exportRequestUrl,
  ApiClientError,
} from "@/lib/api";
import { Trash2, Pencil, Download, Check, X, Loader2 } from "lucide-react";
import ErrorBanner from "./ErrorBanner";

const EXPORT_FORMATS = ["json", "csv", "md", "xml", "pdf"] as const;

export default function SavedRequests() {
  const [requests, setRequests] = useState<WeatherRequestOut[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editNotes, setEditNotes] = useState("");
  const [savingId, setSavingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  async function load() {
    try {
      setError(null);
      const data = await listRequests();
      setRequests(data);
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Couldn't load saved lookups.");
      setRequests([]);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function startEdit(r: WeatherRequestOut) {
    setEditingId(r.id);
    setEditNotes(r.notes || "");
  }

  async function saveEdit(id: number) {
    setSavingId(id);
    try {
      const updated = await updateRequest(id, { notes: editNotes });
      setRequests((prev) => prev?.map((r) => (r.id === id ? updated : r)) ?? null);
      setEditingId(null);
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Couldn't save that update.");
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(id: number) {
    setDeletingId(id);
    try {
      await deleteRequest(id);
      setRequests((prev) => prev?.filter((r) => r.id !== id) ?? null);
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Couldn't delete that entry.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold">Saved lookups</h2>
      </div>

      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      {requests === null && (
        <div className="flex items-center gap-2 text-text-muted text-sm">
          <Loader2 size={16} className="animate-spin" /> Loading…
        </div>
      )}

      {requests?.length === 0 && (
        <div className="rounded-xl2 border border-dashed border-base-border bg-base-panel p-8 text-center text-text-muted text-sm">
          No saved lookups yet. Create one from the Dashboard by searching a
          location with a date range.
        </div>
      )}

      <div className="space-y-3">
        {requests?.map((r) => (
          <div
            key={r.id}
            className="rounded-xl2 border border-base-border bg-base-panel p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display font-semibold">
                  {r.resolved_name}
                  {r.country ? `, ${r.country}` : ""}
                </p>
                <p className="text-xs text-text-muted font-mono">
                  {r.start_date} → {r.end_date}
                </p>
                <p className="text-xs text-text-faint mt-0.5">
                  requested as "{r.location_query}"
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                {editingId === r.id ? (
                  <>
                    <button
                      onClick={() => saveEdit(r.id)}
                      disabled={savingId === r.id}
                      aria-label="Save notes"
                      className="rounded-lg bg-teal/10 p-2 text-teal hover:bg-teal/20"
                    >
                      {savingId === r.id ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Check size={15} />
                      )}
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      aria-label="Cancel editing"
                      className="rounded-lg p-2 text-text-muted hover:bg-base-panelAlt"
                    >
                      <X size={15} />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => startEdit(r)}
                      aria-label={`Edit notes for ${r.resolved_name}`}
                      className="rounded-lg p-2 text-text-muted hover:bg-base-panelAlt hover:text-lavender"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => handleDelete(r.id)}
                      disabled={deletingId === r.id}
                      aria-label={`Delete lookup for ${r.resolved_name}`}
                      className="rounded-lg p-2 text-text-muted hover:bg-rose/10 hover:text-rose"
                    >
                      {deletingId === r.id ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Trash2 size={15} />
                      )}
                    </button>
                  </>
                )}
              </div>
            </div>

            {editingId === r.id ? (
              <textarea
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                rows={2}
                placeholder="Add a note…"
                className="mt-3 w-full rounded-lg border border-base-border bg-base-panelAlt px-3 py-2 text-sm focus:outline-none"
              />
            ) : (
              r.notes && (
                <p className="mt-3 text-sm text-text-muted italic">"{r.notes}"</p>
              )
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-base-border pt-3">
              <span className="flex items-center gap-1 text-xs text-text-faint">
                <Download size={12} /> Export:
              </span>
              {EXPORT_FORMATS.map((fmt) => (
                <a
                  key={fmt}
                  href={exportRequestUrl(r.id, fmt)}
                  download
                  className="rounded-md bg-base-panelAlt px-2 py-1 text-xs font-mono uppercase text-text-muted hover:text-teal hover:bg-teal/10"
                >
                  {fmt}
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
