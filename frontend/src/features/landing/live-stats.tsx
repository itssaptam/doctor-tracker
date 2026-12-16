"use client";

import { useEffect, useRef, useState } from "react";

interface Summary {
  doctors: number;
  patients: number;
  specializations: number;
  hospitals: number;
  conditions: number;
}

const ITEMS: { key: keyof Summary; label: string }[] = [
  { key: "patients", label: "Patients" },
  { key: "doctors", label: "Doctors" },
  { key: "hospitals", label: "Hospitals" },
  { key: "specializations", label: "Specializations" },
  { key: "conditions", label: "Conditions" },
];

/** Counts up from 0 once the numbers scroll into view (instant with reduced motion). */
function CountUp({ value, start }: { value: number; start: boolean }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!start) return;
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1200;
    let frame = 0;
    const began = performance.now();
    const tick = (now: number) => {
      const t = duration ? Math.min(1, (now - began) / duration) : 1;
      setShown(Math.round(value * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, start]);
  return <>{shown.toLocaleString("en-US")}</>;
}

/**
 * Headline numbers read live from the API's public summary endpoint (counts only).
 * Uses plain fetch, not the app's API client, so a signed-out visitor is never
 * redirected to the login page.
 */
export function LiveStats() {
  const [data, setData] = useState<Summary | null>(null);
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDListElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/public/summary", { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((body: { data: Summary }) => setData(body.data))
      .catch((e) => e?.name !== "AbortError" && setFailed(true));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && setVisible(true), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (failed) return null;

  return (
    <div>
      <p className="mb-5 flex items-center justify-center gap-2 text-xs font-medium tracking-wide text-slate-500 uppercase">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:hidden" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
        </span>
        Live counts from the database
      </p>
      <dl ref={ref} className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10 ring-1 ring-white/10 sm:grid-cols-5">
        {ITEMS.map(({ key, label }) => (
          <div key={key} className="bg-[#0a1124]/90 px-5 py-6 text-center last:col-span-2 sm:last:col-span-1">
            <dt className="text-xs font-medium text-slate-500">{label}</dt>
            <dd className="mt-1.5 text-3xl font-semibold tracking-tight text-white tabular-nums">
              {data ? <CountUp value={data[key]} start={visible} /> : <span className="text-slate-400">—</span>}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
