import type { Overview } from "@/lib/types";

const pad = (n: number) => String(n).padStart(2, "0");
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const monthKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;

const dayLabel = new Intl.DateTimeFormat("en", { day: "numeric", month: "short" });
const monthLabel = new Intl.DateTimeFormat("en", { month: "short", year: "2-digit" });

export interface TimelinePoint {
  key: string;
  label: string;
  patients: number;
  doctors: number;
}

/**
 * The API only returns buckets that have data; fill the gaps with zeros so the
 * chart shows a continuous, evenly spaced time axis in the user's time zone.
 */
export function buildTimeline(overview: Overview): TimelinePoint[] {
  const { since, until, bucket } = overview.range;
  const byKey = new Map(overview.timeline.map((p) => [p.date, p]));
  const points: TimelinePoint[] = [];

  const cursor = new Date(since);
  const end = new Date(until);
  if (bucket === "month") cursor.setDate(1);
  cursor.setHours(0, 0, 0, 0);

  while (cursor <= end) {
    const key = bucket === "month" ? monthKey(cursor) : dayKey(cursor);
    const hit = byKey.get(key);
    points.push({
      key,
      label: (bucket === "month" ? monthLabel : dayLabel).format(cursor),
      patients: hit?.patients ?? 0,
      doctors: hit?.doctors ?? 0,
    });
    if (bucket === "month") cursor.setMonth(cursor.getMonth() + 1);
    else cursor.setDate(cursor.getDate() + 1);
  }
  return points;
}
