export type FieldErrors = Record<string, string>;

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: FieldErrors,
  ) {
    super(message);
  }
}

type Params = Record<string, string | number | undefined | null>;

/** Builds a query string, dropping empty values. */
export function toQuery(params: Params = {}) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") qs.set(key, String(value));
  }
  const s = qs.toString();
  return s ? `?${s}` : "";
}

let redirecting = false;

/** Session is invalid: clear the cookie (so the route proxy agrees) and go to login. */
function redirectToLogin() {
  if (typeof window === "undefined" || redirecting || window.location.pathname === "/login") return;
  redirecting = true;
  const next = encodeURIComponent(window.location.pathname + window.location.search);
  // A full reload (not client routing) guarantees no stale cached data survives.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  fetch("/api/auth/logout", { method: "POST" }).finally(() => window.location.assign(`/login?next=${next}`));
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: "same-origin",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Network error — check your connection", 0);
  }

  if (res.status === 204) return undefined as T;

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith("/auth/login")) redirectToLogin();
    throw new ApiError(
      payload?.error?.message ?? `Request failed (${res.status})`,
      res.status,
      payload?.error?.details,
    );
  }
  return payload as T;
}

export const api = {
  get: <T>(path: string, params?: Params) => request<T>("GET", path + toQuery(params)),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  patch: <T>(path: string, body: unknown) => request<T>("PATCH", path, body),
  delete: (path: string) => request<void>("DELETE", path),
};
