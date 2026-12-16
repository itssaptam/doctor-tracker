"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Activity, CalendarPlus, Stethoscope, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/cn";
import { useOverview } from "./api";
import { StatCard, StatCardSkeleton } from "./stat-card";
import { buildTimeline } from "./timeline";
import { CHART_COLORS } from "./chart-colors";

// Recharts is heavy and purely client-side: load it in its own chunk.
const chartFallback = () => <Skeleton className="h-full w-full" />;
const TimelineChart = dynamic(() => import("./charts").then((m) => m.TimelineChart), { ssr: false, loading: chartFallback });
const PatientsPerDoctorChart = dynamic(() => import("./charts").then((m) => m.PatientsPerDoctorChart), {
  ssr: false,
  loading: chartFallback,
});
const SpecializationChart = dynamic(() => import("./charts").then((m) => m.SpecializationChart), {
  ssr: false,
  loading: chartFallback,
});

const RANGES = [
  { days: 7, label: "7D" },
  { days: 30, label: "30D" },
  { days: 90, label: "90D" },
  { days: 365, label: "12M" },
];

const FILTER_KEYS = ["range"] as const;

function RangePicker({ value, onChange }: { value: number; onChange: (days: number) => void }) {
  return (
    <div role="radiogroup" aria-label="Date range" className="inline-flex rounded-lg bg-surface p-1 shadow-xs ring-1 ring-slate-200">
      {RANGES.map((r) => (
        <button
          key={r.days}
          role="radio"
          aria-checked={value === r.days}
          onClick={() => onChange(r.days)}
          className={cn(
            "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
            value === r.days ? "bg-brand-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100",
          )}
        >
          {r.label}
        </button>
      ))}
    </div>
  );
}

export function DashboardView() {
  const { values, update } = useUrlFilters(FILTER_KEYS);
  const days = RANGES.some((r) => String(r.days) === values.range) ? Number(values.range) : 30;
  const { data, isPending, isFetching, error } = useOverview(days);

  const timeline = useMemo(() => (data ? buildTimeline(data) : []), [data]);
  const rangeLabel = days === 365 ? "last 12 months" : `last ${days} days`;

  const trend = useMemo(() => {
    if (!data) return null;
    const { newPatients, prevNewPatients } = data.totals;
    if (!prevNewPatients) return null;
    return Math.round(((newPatients - prevNewPatients) / prevNewPatients) * 100);
  }, [data]);

  const maxCondition = Math.max(1, ...(data?.topConditions.map((c) => c.count) ?? []));

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={`Overview of doctors, patients and registrations over the ${rangeLabel}.`}
        actions={<RangePicker value={days} onChange={(d) => update({ range: d === 30 ? "" : d })} />}
      />

      {error && !data ? (
        <Card>
          <EmptyState icon={Activity} title="Couldn’t load analytics" description={error.message} />
        </Card>
      ) : (
        <div className={cn("space-y-6 transition-opacity", isFetching && data && "opacity-70")}>
          <section aria-label="Key metrics" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            {isPending || !data ? (
              Array.from({ length: 4 }, (_, i) => <StatCardSkeleton key={i} />)
            ) : (
              <>
                <StatCard
                  label="Total doctors"
                  value={formatNumber(data.totals.doctors)}
                  href="/doctors"
                  icon={Stethoscope}
                  tone="bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"
                  hint={`+${formatNumber(data.totals.newDoctors)} in ${rangeLabel}`}
                />
                <StatCard
                  label="Total patients"
                  value={formatNumber(data.totals.patients)}
                  href="/patients"
                  icon={Users}
                  tone="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
                  hint={`across ${formatNumber(data.totals.conditions)} conditions`}
                />
                <StatCard
                  label="New patients"
                  value={formatNumber(data.totals.newPatients)}
                  icon={CalendarPlus}
                  tone="bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400"
                  trend={trend}
                  hint="vs previous period"
                />
                <StatCard
                  label="Avg. patients / doctor"
                  value={String(data.totals.avgPatientsPerDoctor)}
                  icon={Activity}
                  tone="bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400"
                  hint="current caseload"
                />
              </>
            )}
          </section>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <Card className="flex flex-col xl:col-span-2">
              <CardHeader
                title="Registrations over time"
                description={`New patients and doctors per ${data?.range.bucket ?? "day"}`}
                action={
                  <div className="flex gap-4 text-xs text-slate-500">
                    <Legend color={CHART_COLORS[0]} label="Patients" />
                    <Legend color={CHART_COLORS[1]} label="Doctors" />
                  </div>
                }
              />
              <div className="h-72 px-3 pt-4 pb-3 xl:h-auto xl:min-h-72 xl:flex-1">{data ? <TimelineChart data={timeline} /> : chartFallback()}</div>
            </Card>

            <Card>
              <CardHeader title="Patients by specialization" description="Caseload per department" />
              <div className="px-5 pt-4 pb-5">
                <div className="mx-auto h-44 w-44">{data ? <SpecializationChart data={data.specializations} /> : chartFallback()}</div>
                <ul className="mt-5 space-y-2">
                  {data?.specializations.map((s, i) => (
                    <li key={s.specialization} className="flex items-center justify-between gap-2 text-sm">
                      <Legend color={CHART_COLORS[i % CHART_COLORS.length]} label={s.specialization} />
                      <span className="shrink-0 text-slate-500 tabular-nums">
                        {formatNumber(s.patients)}
                        <span className="ml-1.5 text-xs text-slate-400">
                          · {s.doctors} {s.doctors === 1 ? "doctor" : "doctors"}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <Card className="flex flex-col xl:col-span-2">
              <CardHeader
                title="Patients per doctor"
                description="Top 10 doctors by caseload"
                action={
                  <Link href="/doctors" className="text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300">
                    View all doctors →
                  </Link>
                }
              />
              <div className="h-80 px-3 pt-4 pb-3 xl:h-auto xl:min-h-80 xl:flex-1">
                {data ? <PatientsPerDoctorChart data={data.patientsPerDoctor} /> : chartFallback()}
              </div>
            </Card>

            <Card>
              <CardHeader title="Top conditions" description={data ? `Most common of ${data.totals.conditions} conditions` : undefined} />
              <ul className="space-y-3.5 px-5 pt-4 pb-5">
                {isPending
                  ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-6" />)
                  : data?.topConditions.map((c) => (
                      <li key={c.condition}>
                        <Link
                          href={`/patients?condition=${encodeURIComponent(c.condition)}`}
                          className="group block rounded-md focus-visible:outline-2 focus-visible:outline-brand-500"
                        >
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-700 group-hover:text-brand-700 dark:group-hover:text-brand-300">{c.condition}</span>
                            <span className="font-medium text-slate-900 tabular-nums">{formatNumber(c.count)}</span>
                          </div>
                          <div className="mt-1.5 h-1.5 rounded-full bg-slate-100">
                            <div className="h-full rounded-full bg-brand-500" style={{ width: `${(c.count / maxCondition) * 100}%` }} />
                          </div>
                        </Link>
                      </li>
                    ))}
              </ul>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2 text-slate-600">
      <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: color }} />
      <span className="truncate">{label}</span>
    </span>
  );
}
