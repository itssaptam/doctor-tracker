"use client";

import { useState, type ReactNode } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/cn";

interface FilterBarProps {
  search: ReactNode;
  filters: ReactNode;
  activeCount: number;
  onClear: () => void;
}

/** Search always visible; filters inline on desktop, collapsible on mobile. */
export function FilterBar({ search, filters, activeCount, onClear }: FilterBarProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-3 p-4 sm:px-5">
      <div className="flex gap-2">
        <div className="min-w-0 flex-1">{search}</div>
        <Button variant="secondary" className="lg:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          <SlidersHorizontal className="h-4 w-4" />
          <span className="hidden sm:inline">Filters</span>
          {activeCount > 0 && (
            <span className="rounded-full bg-brand-600 px-1.5 text-[11px] leading-5 text-white">{activeCount}</span>
          )}
        </Button>
      </div>
      <div className={cn("flex-wrap items-end gap-3", open ? "grid grid-cols-1 sm:grid-cols-2" : "hidden", "lg:flex xl:flex-nowrap")}>
        {filters}
        {activeCount > 0 && (
          <Button variant="ghost" onClick={onClear} className="shrink-0 justify-self-start">
            <X className="h-4 w-4" /> Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}

export function FilterItem({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("flex flex-col gap-1 lg:w-44", className, "xl:w-auto xl:min-w-0 xl:flex-1")}>
      <span className="text-xs font-medium text-slate-500">{label}</span>
      {children}
    </label>
  );
}
