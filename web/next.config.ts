import type { NextConfig } from "next";

// With KAIROS_BACKEND_URL set, /api/* is proxied to the backend's Kairos contract (/k/api/*): one origin for the
// browser, so the workspace cookie and the live stream need no CORS (D-014).
const backend = process.env.KAIROS_BACKEND_URL?.replace(/\/+$/, "");

// The gate builds into its own folder so it never clobbers a running dev server's .next.
const config: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  distDir: process.env.NEXT_DIST_DIR || ".next",
  async rewrites() {
    return backend ? [{ source: "/api/:path*", destination: `${backend}/k/api/:path*` }] : [];
  },
};

export default config;
