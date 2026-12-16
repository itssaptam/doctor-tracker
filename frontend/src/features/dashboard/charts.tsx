"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import type { Overview } from "@/lib/types";
import { formatNumber } from "@/lib/format";
import type { TimelinePoint } from "./timeline";
import { CHART_COLORS } from "./chart-colors";


// Neutral chart colors come from the theme variables, so charts follow dark mode.
const axis = { fontSize: 12, fill: "var(--color-slate-500)" };

function ChartTooltip({ active, payload, label }: Partial<TooltipContentProps<number, string>>) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg bg-surface px-3 py-2 text-xs shadow-lg ring-1 ring-slate-200">
      {label && <p className="mb-1 font-medium text-slate-900">{label}</p>}
      {payload.map((item) => (
        <p key={String(item.dataKey ?? item.name)} className="flex items-center gap-2 text-slate-600">
          <span className="h-2 w-2 rounded-full" style={{ background: item.color ?? item.payload?.fill }} />
          {item.name}: <span className="font-medium text-slate-900">{formatNumber(Number(item.value))}</span>
        </p>
      ))}
    </div>
  );
}

export function TimelineChart({ data }: { data: TimelinePoint[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="fillPatients" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART_COLORS[0]} stopOpacity={0.25} />
            <stop offset="100%" stopColor={CHART_COLORS[0]} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="fillDoctors" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART_COLORS[1]} stopOpacity={0.25} />
            <stop offset="100%" stopColor={CHART_COLORS[1]} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--color-slate-200)" strokeDasharray="3 3" />
        <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} minTickGap={24} />
        <YAxis tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: "var(--color-slate-300)" }} />
        <Area type="monotone" dataKey="patients" name="New patients" stroke={CHART_COLORS[0]} strokeWidth={2} fill="url(#fillPatients)" />
        <Area type="monotone" dataKey="doctors" name="New doctors" stroke={CHART_COLORS[1]} strokeWidth={2} fill="url(#fillDoctors)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function PatientsPerDoctorChart({ data }: { data: Overview["patientsPerDoctor"] }) {
  const rows = data.map((d) => ({ ...d, short: d.name.replace(/^Dr\.?\s+/, "") }));
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }} barCategoryGap={6}>
        <CartesianGrid horizontal={false} stroke="var(--color-slate-200)" strokeDasharray="3 3" />
        <XAxis type="number" tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <YAxis type="category" dataKey="short" tick={axis} tickLine={false} axisLine={false} width={110} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--color-slate-100)" }} />
        <Bar dataKey="count" name="Patients" fill={CHART_COLORS[0]} radius={[0, 4, 4, 0]} maxBarSize={22} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SpecializationChart({ data }: { data: Overview["specializations"] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} dataKey="patients" name="Patients" nameKey="specialization" innerRadius="62%" outerRadius="95%" paddingAngle={2} stroke="none">
          {data.map((entry, i) => (
            <Cell key={entry.specialization} fill={CHART_COLORS[i % CHART_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<ChartTooltip />} />
      </PieChart>
    </ResponsiveContainer>
  );
}
