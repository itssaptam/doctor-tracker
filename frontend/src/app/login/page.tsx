import type { Metadata } from "next";
import { Suspense } from "react";
import { Activity, BarChart3, ShieldCheck, Stethoscope } from "lucide-react";
import { LoginForm } from "@/features/auth/login-form";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export const metadata: Metadata = { title: "Sign in" };

const HIGHLIGHTS = [
  { icon: Stethoscope, text: "Manage doctors and their patient lists in one place" },
  { icon: BarChart3, text: "Live analytics on registrations, conditions and workload" },
  { icon: ShieldCheck, text: "Secure, admin-only access with encrypted sessions" },
];

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-brand-700 p-12 dark:bg-brand-900 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.25), transparent 40%), radial-gradient(circle at 80% 70%, rgba(89,164,255,0.6), transparent 45%)",
          }}
        />
        <div className="relative flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/25">
            <Activity className="h-5 w-5" aria-hidden />
          </span>
          <span className="text-lg font-semibold">Doctor Tracker</span>
        </div>
        <div className="relative max-w-md">
          <h1 className="text-4xl leading-tight font-semibold tracking-tight">Your practice, at a glance.</h1>
          <ul className="mt-8 space-y-4">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-brand-50">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white/10">
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-brand-100/80">Built for clinic and hospital administrators.</p>
      </section>

      <section className="relative flex items-center justify-center px-6 py-12">
        <ThemeToggle className="absolute top-5 right-5" />
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
              <Activity className="h-5 w-5" aria-hidden />
            </span>
            <span className="text-lg font-semibold">Doctor Tracker</span>
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Welcome back</h2>
          <p className="mt-1 text-sm text-slate-500">Sign in to the admin portal to continue.</p>
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
