/**
 * Vercel build (D-018): bundle src/serverless.ts into one CommonJS file and write the Build Output API layout by hand.
 * Vercel's own Node builder compiles file by file and keeps this codebase's extensionless imports, which Node's ESM
 * loader cannot resolve; one bundle sidesteps that, and the output states the route, streaming and cron exactly.
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";

const OUT = join(process.cwd(), ".vercel", "output");
const FUNC = join(OUT, "functions", "api.func");

rmSync(OUT, { recursive: true, force: true });
mkdirSync(FUNC, { recursive: true });

await build({
  entryPoints: ["src/serverless.ts"],
  outfile: join(FUNC, "index.js"),
  bundle: true,
  platform: "node",
  format: "cjs",
  target: "node22",
  // The MongoDB driver requires these only if installed (Kerberos, client-side encryption, ...); none is used here.
  external: ["kerberos", "snappy", "socks", "aws4", "mongodb-client-encryption", "@mongodb-js/zstd", "@aws-sdk/credential-providers", "gcp-metadata"],
  logLevel: "info",
});

// backend/package.json says "type": "module"; this file is CommonJS and must not inherit that.
writeFileSync(join(FUNC, "package.json"), JSON.stringify({ type: "commonjs" }));

writeFileSync(
  join(FUNC, ".vc-config.json"),
  JSON.stringify({
    runtime: "nodejs22.x",
    handler: "index.js",
    launcherType: "Nodejs",
    // Webhook signatures are checked against the raw body, so Vercel must not parse it first.
    shouldAddHelpers: false,
    // The live strip is Server-Sent Events; unstreamed, nothing would arrive until the function ends.
    supportsResponseStreaming: true,
    // Hobby's ceiling; a scan has taken up to 237 s (docs/PLANS.md).
    maxDuration: 300,
  }),
);

writeFileSync(
  join(OUT, "config.json"),
  JSON.stringify({
    version: 3,
    routes: [{ src: "/(.*)", dest: "/api" }],
    // Hobby allows one run a day; the 30-minute rhythm comes from .github/workflows/tick.yml (D-018).
    crons: [{ path: "/api/cron/tick", schedule: "17 6 * * *" }],
  }),
);

console.log("[build-vercel] wrote", OUT);
