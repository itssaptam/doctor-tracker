import type { NextConfig } from "next";

// The browser only talks to this Next.js app; `/api/*` is proxied to the
// Express server. Same-origin requests let the httpOnly auth cookie work
// without CORS and let `proxy.ts` see it for route protection.
const API_URL = process.env.API_URL ?? "http://localhost:4000";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
};

export default nextConfig;
