"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type { Overview } from "@/lib/types";

const timeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

export function useOverview(days: number) {
  return useQuery({
    queryKey: queryKeys.stats(days),
    queryFn: () => api.get<{ data: Overview }>("/stats/overview", { days, tz: timeZone() }).then((r) => r.data),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}
