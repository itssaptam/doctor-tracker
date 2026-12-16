import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { Activity, ArrowUpRight, Database, Globe, Server, ShieldCheck } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LiveStats } from "@/features/landing/live-stats";
import { CtaFallback, SessionCta } from "@/features/landing/session-cta";
import {
  ChartVisual,
  RelationVisual,
  SearchVisual,
  SecurityVisual,
  ThemeVisual,
  UrlVisual,
} from "@/features/landing/feature-visuals";

export const metadata: Metadata = {
  title: { absolute: "Doctor Tracker · Clinic admin portal" },
  description:
    "Manage doctors and the patients under their care, with indexed search, shareable filters and live analytics. Built with Next.js, Express and MongoDB.",
};

const REPO_URL = "https://github.com/itssaptam/doctor-tracker";

const FEATURES: { title: string; body: string; visual: ReactNode; className: string }[] = [
  {
    title: "Search that stays fast",
    body: "Names, emails, phones and conditions are split into indexed search tokens. Typing runs an anchored prefix match on that index, not a regex scan of every record.",
    visual: <SearchVisual />,
    className: "lg:col-span-4",
  },
  {
    title: "Light, dark or system",
    body: "Every screen, chart and dialog has a designed dark theme, applied before first paint.",
    visual: <ThemeVisual />,
    className: "lg:col-span-2",
  },
  {
    title: "Filters you can share",
    body: "Search, filters, sort and page live in the URL. Bookmark a view, or send it to a colleague.",
    visual: <UrlVisual />,
    className: "lg:col-span-2",
  },
  {
    title: "Analytics computed by the database",
    body: "Registrations over time, caseload per doctor, departments and top conditions, from MongoDB aggregations over 7 days to 12 months.",
    visual: <ChartVisual />,
    className: "lg:col-span-4",
  },
  {
    title: "Doctors and their patients",
    body: "Open a doctor to see and manage the patients in their care, or reassign a patient from the patients workspace.",
    visual: <RelationVisual />,
    className: "lg:col-span-3",
  },
  {
    title: "Secure by default",
    body: "The Express API owns every check, so nothing private is trusted to the browser.",
    visual: <SecurityVisual />,
    className: "lg:col-span-3",
  },
];

const PATH = [
  { icon: Globe, title: "Browser", body: "Talks only to its own origin. No tokens in JavaScript." },
  { icon: ShieldCheck, title: "Next.js", body: "Renders the UI, guards routes and proxies /api same-origin." },
  { icon: Server, title: "Express API", body: "Verifies the session, validates input, runs every query." },
  { icon: Database, title: "MongoDB", body: "Compound indexes shaped to each list, filter and chart." },
];

const DECISIONS = [
  {
    n: "01",
    title: "Search tokens over $regex",
    body: "An unanchored case-insensitive regex can't use an index and scans every document. Token prefixes can, so search stays quick as the data grows.",
  },
  {
    n: "02",
    title: "The URL as the source of truth",
    body: "TanStack Query caches server data per filter combination, and the filters themselves are the URL. No global store, and the back button just works.",
  },
  {
    n: "03",
    title: "Data scripts that refuse to hurt you",
    body: "The reset script only runs on databases named *-dev or *-test, never in production, and the clean-up script asks you to type the database name first.",
  },
];

function Brand({ className }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 ${className ?? ""}`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm shadow-brand-600/40">
        <Activity className="h-4.5 w-4.5" aria-hidden />
      </span>
      <span className="font-semibold tracking-tight">Doctor Tracker</span>
    </Link>
  );
}

function SectionHeading({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-semibold text-brand-600 dark:text-brand-400">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance text-slate-900 sm:text-4xl">{title}</h2>
      <p className="mt-4 text-base text-pretty text-slate-500">{body}</p>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="bg-slate-50">
      {/* Hero: always rendered with the dark tokens, whatever the visitor's theme. */}
      <section className="dark relative isolate overflow-hidden bg-[#050816] text-white">
        <div aria-hidden className="landing-grid absolute inset-0 -z-10" />
        <div aria-hidden className="landing-aurora absolute -top-40 left-1/2 -z-10 h-[620px] w-[1100px] -translate-x-1/2" />

        <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Brand className="text-white" />
          <nav aria-label="Landing" className="hidden items-center gap-8 text-sm text-slate-700 md:flex">
            <a href="#features" className="transition-colors hover:text-white">Features</a>
            <a href="#engineering" className="transition-colors hover:text-white">Engineering</a>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 transition-colors hover:text-white">
              GitHub <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          </nav>
          <ThemeToggle compact />
        </header>

        <div className="mx-auto max-w-6xl px-6 pt-14 pb-20 text-center sm:pt-20">
          <p className="landing-rise inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-white/10">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Admin portal for clinics and hospital groups
          </p>
          <h1 className="landing-rise mx-auto mt-6 max-w-4xl text-5xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-7xl [animation-delay:80ms]">
            Run your practice
            <span className="block bg-gradient-to-r from-brand-300 via-sky-300 to-emerald-300 bg-clip-text text-transparent">with total clarity.</span>
          </h1>
          <p className="landing-rise mx-auto mt-6 max-w-2xl text-lg text-pretty text-slate-500 [animation-delay:160ms]">
            Doctors, the patients in their care, and the numbers that matter, in one fast and secure workspace. Search in a keystroke, share any
            filtered view as a link, and read trends straight from the database.
          </p>
          <div className="landing-rise mt-9 flex flex-wrap items-center justify-center gap-3 [animation-delay:240ms]">
            <Suspense fallback={<CtaFallback />}>
              <SessionCta />
            </Suspense>
            <a
              href="#features"
              className="inline-flex h-11 items-center rounded-xl px-5 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/5"
            >
              Take the tour
            </a>
          </div>

          {/* Product shot: the real app, in the visitor's theme. */}
          <div className="landing-rise relative mx-auto mt-16 max-w-5xl [animation-delay:320ms]">
            <div aria-hidden className="absolute -inset-x-10 -inset-y-6 -z-10 rounded-[2rem] bg-brand-500/20 blur-3xl" />
            <div className="overflow-hidden rounded-2xl bg-white/5 p-1.5 ring-1 ring-white/15 shadow-2xl shadow-black/50 backdrop-blur">
              <div className="flex items-center gap-1.5 px-3 py-2">
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="mx-auto rounded-md bg-white/5 px-3 py-0.5 font-mono text-[11px] text-slate-500">doctor-tracker-saptam.vercel.app/dashboard</span>
              </div>
              <ProductShot />
            </div>
          </div>

          <div className="mx-auto mt-16 max-w-4xl">
            <LiveStats />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-8 px-6 py-24 sm:py-32">
        <SectionHeading
          eyebrow="Features"
          title="Everything an admin needs, nothing they don't"
          body="Built end to end: every tile below describes something you can try in the running app."
        />
        <div className="mx-auto mt-16 grid max-w-6xl gap-4 lg:grid-cols-6">
          {FEATURES.map((f) => (
            <article
              key={f.title}
              className={`group flex min-w-0 flex-col justify-between gap-8 rounded-2xl bg-surface p-6 shadow-xs ring-1 ring-slate-200/70 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${f.className}`}
            >
              <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-100">{f.visual}</div>
              <div>
                <h3 className="text-base font-semibold text-slate-900">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{f.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Engineering */}
      <section id="engineering" className="scroll-mt-8 border-y border-slate-200 bg-surface px-6 py-24 sm:py-32">
        <SectionHeading
          eyebrow="Engineering"
          title="Follow a request from click to database"
          body="A standalone Express API owns every rule; the Next.js app never touches the database directly."
        />
        <ol className="relative mx-auto mt-16 grid max-w-5xl gap-6 md:grid-cols-4">
          <div aria-hidden className="absolute top-7 right-[12.5%] left-[12.5%] hidden h-px bg-slate-200 md:block">
            <span className="landing-packet absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-brand-500 shadow-[0_0_12px_3px] shadow-brand-500/60" />
          </div>
          {PATH.map(({ icon: Icon, title, body }, i) => (
            <li key={title} className="relative text-center">
              <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-brand-600 shadow-sm ring-1 ring-slate-200 dark:text-brand-300">
                <Icon className="h-6 w-6" aria-hidden />
                <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[10px] font-semibold text-white">
                  {i + 1}
                </span>
              </span>
              <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
              <p className="mx-auto mt-1 max-w-[15rem] text-sm text-slate-500">{body}</p>
            </li>
          ))}
        </ol>

        <div className="mx-auto mt-20 grid max-w-5xl gap-4 md:grid-cols-3">
          {DECISIONS.map((d) => (
            <article key={d.n} className="rounded-2xl bg-slate-50 p-6 ring-1 ring-slate-200/70">
              <p className="font-mono text-sm text-brand-600 dark:text-brand-400">{d.n}</p>
              <h3 className="mt-3 font-semibold text-slate-900">{d.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{d.body}</p>
            </article>
          ))}
        </div>
        <p className="mt-10 text-center text-sm text-slate-500">
          Stack: Next.js 16 · React · Tailwind CSS 4 · TanStack Query · Recharts · Express 5 · Zod · MongoDB with Mongoose
        </p>
      </section>

      {/* Final call to action */}
      <section className="px-6 py-24 sm:py-32">
        <div className="dark relative isolate mx-auto max-w-5xl overflow-hidden rounded-3xl bg-[#050816] px-8 py-16 ring-1 ring-white/10 text-center text-white">
          <div aria-hidden className="landing-aurora absolute -top-32 left-1/2 -z-10 h-[420px] w-[800px] -translate-x-1/2 opacity-80" />
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">See it with real data.</h2>
          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            The demo is loaded with fictional doctors and patients spread over a year, so every chart, filter and page has something to show.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Suspense fallback={<CtaFallback />}>
              <SessionCta />
            </Suspense>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-1.5 rounded-xl px-5 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/5"
            >
              Read the code <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-slate-500 sm:flex-row">
          <Brand className="text-slate-900" />
          <p>Next.js, Express and MongoDB. All demo records are fictional.</p>
          <div className="flex gap-5">
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="hover:text-slate-900">GitHub</a>
            <a href="/api/health" className="hover:text-slate-900">API status</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function ProductShot() {
  const shared = "w-full rounded-xl";
  return (
    <>
      <Image
        src="/landing/dashboard-light.png"
        alt="Doctor Tracker dashboard with stat cards, a registrations chart and a breakdown by specialization"
        width={2880}
        height={1800}
        priority
        sizes="(min-width: 1024px) 1024px, 100vw"
        className={`${shared} block [html.dark_&]:hidden`}
      />
      <Image
        src="/landing/dashboard-dark.png"
        alt=""
        aria-hidden
        width={2880}
        height={1800}
        sizes="(min-width: 1024px) 1024px, 100vw"
        className={`${shared} hidden [html.dark_&]:block`}
      />
    </>
  );
}
