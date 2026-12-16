import Link from "next/link";
import { cookies } from "next/headers";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";

const AUTH_COOKIE = "dt_token";

/**
 * Primary call to action: "Open dashboard" for a signed-in visitor, "Sign in"
 * otherwise. Reading the cookie makes this part dynamic, so it renders inside
 * a <Suspense> boundary with <CtaFallback> as the static shell.
 */
export async function SessionCta({ className }: { className?: string }) {
  const signedIn = (await cookies()).has(AUTH_COOKIE);
  return <CtaLink href={signedIn ? "/dashboard" : "/login"} label={signedIn ? "Open dashboard" : "Sign in to the demo"} className={className} />;
}

export function CtaFallback({ className }: { className?: string }) {
  return <CtaLink href="/login" label="Sign in to the demo" className={className} />;
}

function CtaLink({ href, label, className }: { href: string; label: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-slate-950 shadow-lg shadow-brand-500/20",
        "transition hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-300",
        className,
      )}
    >
      {label}
      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
    </Link>
  );
}
