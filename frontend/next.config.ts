import type { NextConfig } from "next";

// The gate builds into its own folder so it never clobbers a running dev server's .next.
const config: NextConfig = { reactStrictMode: true, devIndicators: false, distDir: process.env.NEXT_DIST_DIR || ".next" };

export default config;
