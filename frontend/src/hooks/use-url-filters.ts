"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Keeps list filters in the URL so they survive reloads, can be shared and
 * work with the back button. Any change other than `page` resets to page 1.
 * `keys` must be a stable (module-level) array.
 */
export function useUrlFilters<K extends string>(keys: readonly K[]) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const values = useMemo(() => {
    const out = {} as Record<K, string>;
    for (const key of keys) out[key] = searchParams.get(key) ?? "";
    return out;
  }, [searchParams, keys]);

  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const update = useCallback(
    (patch: Partial<Record<K | "page", string | number>>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value === "" || value === undefined || value === null) next.delete(key);
        else next.set(key, String(value));
      }
      if (!("page" in patch)) next.delete("page");
      if (next.get("page") === "1") next.delete("page");
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [searchParams, router, pathname],
  );

  const reset = useCallback(() => router.replace(pathname, { scroll: false }), [router, pathname]);

  const activeCount = keys.filter((k) => values[k] && k !== "search" && k !== "sort").length;

  return { values, page, update, reset, activeCount };
}
