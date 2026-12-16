"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/cn";
import { getTheme, setTheme, subscribeTheme, type Theme } from "@/lib/theme";

const OPTIONS: { value: Theme; label: string; Icon: typeof Sun }[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

/** `compact` shows icons only (labels stay available to screen readers and as tooltips). */
export function ThemeToggle({ className, compact = false }: { className?: string; compact?: boolean }) {
  // The server can't know the stored choice; "system" until hydrated.
  const theme = useSyncExternalStore(subscribeTheme, getTheme, () => "system" as Theme);

  return (
    <div
      role="radiogroup"
      aria-label="Color theme"
      className={cn("inline-flex rounded-lg bg-slate-100 p-0.5 ring-1 ring-slate-200/70 ring-inset", className)}
    >
      {OPTIONS.map(({ value, label, Icon }) => {
        const active = theme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={label}
            title={label}
            onClick={() => setTheme(value)}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors",
              compact ? "px-2" : "px-2.5",
              "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-500",
              active ? "bg-surface text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800",
            )}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden />
            <span className={cn(compact && "sr-only")}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
