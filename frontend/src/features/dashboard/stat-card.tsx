import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, TrendingDown, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  tone: string;
  hint?: string;
  trend?: number | null;
  /** Makes the whole card a link, e.g. to the full list behind the number. */
  href?: string;
}

export function StatCard({ label, value, icon: Icon, tone, hint, trend, href }: StatCardProps) {
  const card = (
    <Card
      className={cn(
        "p-4 sm:p-5",
        href &&
          "h-full transition duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md group-hover:ring-brand-300 dark:group-hover:ring-brand-500/50 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="flex items-center gap-1 text-xs font-medium text-slate-500 sm:text-sm">
          {label}
          {href && (
            <ArrowUpRight
              className="h-3.5 w-3.5 text-slate-400 opacity-0 transition group-hover:text-brand-600 group-hover:opacity-100 group-focus-visible:opacity-100 dark:group-hover:text-brand-400"
              aria-hidden
            />
          )}
        </p>
        <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9", tone)}>
          <Icon className="h-4 w-4 sm:h-4.5 sm:w-4.5" aria-hidden />
        </span>
      </div>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:mt-2 sm:text-3xl">{value}</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        {trend != null && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-medium",
              trend >= 0 ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" : "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
            )}
          >
            {trend >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {Math.abs(trend)}%
          </span>
        )}
        {hint && <span className="text-slate-500">{hint}</span>}
      </div>
    </Card>
  );

  if (!href) return card;
  return (
    <Link
      href={href}
      aria-label={`${label}: ${value}. View all`}
      className="group block rounded-xl focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 focus-visible:outline-none"
    >
      {card}
    </Link>
  );
}

export function StatCardSkeleton() {
  return (
    <Card className="space-y-3 p-4 sm:p-5">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-8 w-20" />
      <Skeleton className="h-3 w-32" />
    </Card>
  );
}
