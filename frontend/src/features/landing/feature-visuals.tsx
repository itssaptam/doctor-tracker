import { Check, Link2, Moon, Search, Sun } from "lucide-react";

/*
 * Small, static illustrations for the landing page feature grid. Each one is
 * drawn with the app's own tokens, so it matches the product in both themes.
 */

export function SearchVisual() {
  const rows = [
    { name: "Dr. Leah Tanaka", meta: "Cardiology · City General", hit: "Card" },
    { name: "Dr. Omar Ward", meta: "Cardiology · Riverside Medical", hit: "Card" },
    { name: "Dr. Nora Evans", meta: "Cardiac Surgery · Lakeview", hit: "Card" },
  ];
  return (
    <div className="rounded-xl bg-surface p-3 shadow-xs ring-1 ring-slate-200">
      <div className="flex h-9 items-center gap-2 rounded-lg px-3 text-sm ring-2 ring-brand-500">
        <Search className="h-4 w-4 text-slate-400" aria-hidden />
        <span className="text-slate-900">card</span>
        <span className="h-4 w-px animate-pulse bg-brand-500 motion-reduce:animate-none" />
        <span className="ml-auto rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">^card</span>
      </div>
      <ul className="mt-2 divide-y divide-slate-100">
        {rows.map((r) => (
          <li key={r.name} className="flex items-center justify-between gap-3 px-1 py-2 text-xs">
            <span className="shrink-0 font-medium text-slate-900">{r.name}</span>
            <span className="min-w-0 truncate text-slate-500">
              <mark className="rounded-sm bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">{r.hit}</mark>
              {r.meta.slice(r.hit.length)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function UrlVisual() {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2 overflow-hidden rounded-lg bg-surface px-3 py-2 font-mono text-[11px] shadow-xs ring-1 ring-slate-200">
        <Link2 className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden />
        <span className="truncate text-slate-500">
          /patients?<span className="text-brand-600 dark:text-brand-300">condition</span>=Asthma&amp;
          <span className="text-emerald-600 dark:text-emerald-300">sort</span>=name&amp;
          <span className="text-violet-600 dark:text-violet-300">page</span>=2
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {["Asthma", "Name (A–Z)", "Page 2"].map((c) => (
          <span key={c} className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200">
            {c}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ThemeVisual() {
  return (
    <div className="grid grid-cols-2 overflow-hidden rounded-xl ring-1 ring-slate-200">
      <div className="space-y-1.5 bg-white p-3">
        <Sun className="h-4 w-4 text-amber-500" aria-hidden />
        <div className="h-1.5 w-10 rounded-full bg-[#1d63f1]" />
        <div className="h-1.5 w-14 rounded-full bg-[#e2e8f0]" />
        <div className="h-1.5 w-8 rounded-full bg-[#e2e8f0]" />
      </div>
      <div className="space-y-1.5 bg-[#0f172a] p-3">
        <Moon className="h-4 w-4 text-[#8ec5ff]" aria-hidden />
        <div className="h-1.5 w-10 rounded-full bg-[#59a4ff]" />
        <div className="h-1.5 w-14 rounded-full bg-[#273247]" />
        <div className="h-1.5 w-8 rounded-full bg-[#273247]" />
      </div>
    </div>
  );
}

export function ChartVisual() {
  const bars = [38, 52, 44, 66, 58, 74, 90];
  return (
    <div className="flex items-end gap-4 rounded-xl bg-surface p-4 shadow-xs ring-1 ring-slate-200">
      <svg viewBox="0 0 200 70" preserveAspectRatio="none" className="h-20 min-w-0 flex-1" aria-hidden>
        <defs>
          <linearGradient id="landing-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1d63f1" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#1d63f1" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 55 C20 50 30 58 50 44 S80 30 100 36 S140 18 160 22 S190 8 200 6 L200 70 L0 70Z" fill="url(#landing-area)" />
        <path d="M0 55 C20 50 30 58 50 44 S80 30 100 36 S140 18 160 22 S190 8 200 6" fill="none" stroke="#1d63f1" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="flex h-20 items-end gap-1.5" aria-hidden>
        {bars.map((h, i) => (
          <div key={i} className="w-2.5 rounded-t bg-emerald-500/80" style={{ height: `${h}%` }} />
        ))}
      </div>
    </div>
  );
}

export function RelationVisual() {
  const patients = [
    { i: "ZS", c: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300" },
    { i: "DW", c: "bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300" },
    { i: "AK", c: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300" },
  ];
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white shadow-md shadow-brand-600/30">
        AC
      </span>
      <svg viewBox="0 0 60 70" className="h-16 w-10 shrink-0 text-slate-300" aria-hidden>
        <path d="M0 35 C30 35 30 8 60 8 M0 35 L60 35 M0 35 C30 35 30 62 60 62" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
      </svg>
      <div className="space-y-1.5">
        {patients.map((p) => (
          <span key={p.i} className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-semibold ${p.c}`}>
            {p.i}
          </span>
        ))}
      </div>
    </div>
  );
}

export function SecurityVisual() {
  const items = ["httpOnly JWT session cookie", "Zod validation on every request", "Helmet headers, locked CORS", "Sign-in limited to 10 tries / 15 min", "Admin role checked on every route"];
  return (
    <ul className="space-y-2">
      {items.map((t) => (
        <li key={t} className="flex items-center gap-2 text-xs text-slate-600">
          <span className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
            <Check className="h-3 w-3" aria-hidden />
          </span>
          {t}
        </li>
      ))}
    </ul>
  );
}
