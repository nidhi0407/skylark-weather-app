"use client";

import { AlertTriangle, X } from "lucide-react";

export default function ErrorBanner({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss?: () => void;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl2 border border-rose/30 bg-rose/10 px-4 py-3 text-sm text-rose">
      <AlertTriangle size={18} className="mt-0.5 shrink-0" />
      <p className="flex-1 leading-snug">{message}</p>
      {onDismiss && (
        <button
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="shrink-0 text-rose/70 hover:text-rose"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
