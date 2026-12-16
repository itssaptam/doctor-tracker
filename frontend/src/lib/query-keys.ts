/** Centralised query keys so invalidation stays consistent. */
export const queryKeys = {
  me: ["me"] as const,
  stats: (days: number) => ["stats", days] as const,
  doctors: {
    all: ["doctors"] as const,
    list: (params: object) => ["doctors", "list", params] as const,
    detail: (id: string) => ["doctors", "detail", id] as const,
    patients: (id: string, params: object) => ["doctors", "detail", id, "patients", params] as const,
    // Under "doctors" so patient changes (which invalidate doctors.all) refresh it too.
    stats: (id: string) => ["doctors", "detail", id, "stats"] as const,
    meta: ["doctors", "meta"] as const,
    options: ["doctors", "options"] as const,
  },
  patients: {
    all: ["patients"] as const,
    list: (params: object) => ["patients", "list", params] as const,
    meta: ["patients", "meta"] as const,
  },
};
