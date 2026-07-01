"use client";

import { Home, GitCompareArrows, Bookmark, Info } from "lucide-react";

export type View = "dashboard" | "compare" | "saved" | "Project";

const NAV_ITEMS: { id: View; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "compare", label: "Compare trip", icon: GitCompareArrows },
  { id: "saved", label: "Saved lookups", icon: Bookmark },
  { id: "Project", label: "Project", icon: Info },
];

export default function Sidebar({
  active,
  onChange,
}: {
  active: View;
  onChange: (v: View) => void;
}) {
  return (
    <nav
      aria-label="Primary"
      className="flex md:flex-col items-center md:items-stretch gap-1 md:gap-2 md:w-56 shrink-0 border-b md:border-b-0 md:border-r border-base-border bg-base-panel px-3 py-3 md:py-6"
    >
      <div className="hidden md:flex items-center gap-2 px-3 pb-6">
        <span className="h-2.5 w-2.5 rounded-full bg-teal-lavender" />
        <span className="font-display font-semibold text-lg tracking-tight">
          Skylark
        </span>
      </div>

      {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            aria-current={isActive ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? "bg-base-panelAlt text-text"
                : "text-text-muted hover:text-text hover:bg-base-panelAlt/60"
            }`}
          >
            <Icon
              size={18}
              className={isActive ? "text-teal" : "text-text-faint"}
            />
            <span className="hidden md:inline">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
