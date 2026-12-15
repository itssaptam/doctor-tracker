const dateFmt = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" });
const numberFmt = new Intl.NumberFormat("en");

export const formatDate = (iso: string) => dateFmt.format(new Date(iso));
export const formatNumber = (n: number) => numberFmt.format(n);

export const initials = (name: string) =>
  name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "YYYY-MM-DD" (local) -> ISO timestamp at the start / end of that local day. */
export function dayBoundary(day: string | undefined, edge: "start" | "end") {
  if (!day) return undefined;
  const date = new Date(`${day}T${edge === "start" ? "00:00:00.000" : "23:59:59.999"}`);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}
