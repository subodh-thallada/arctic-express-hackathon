/**
 * Deploy the agency to a Boat VM so it runs 24/7 with a public HTTPS URL (webhooks from Creem, Keenable, Higgsfield).
 * Re-running it redeploys into the same sandbox and keeps the same URL. The sandbox id lives in the store's settings.
 *
 *   npm run deploy:boat
 */
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as boat from "../integrations/boat";
import { openStore } from "../store";

const BACKEND = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const APP = "/home/user/agency";
const PORT = 8787;
const NAME = "arctic-ad-agency";

const store = await openStore();
const saved = (await store.settings.get("boat_deploy"))?.value as { sandboxId?: string; url?: string } | undefined;

let sandbox: boat.Sandbox | null = null;
const sandboxId = saved?.sandboxId ?? (await boat.listSandboxes()).find((s) => s.name === NAME && s.state !== "archived")?.id;
if (sandboxId) {
  sandbox = await boat.getSandbox(sandboxId).catch(() => null);
  if (sandbox && !["ready", "idle", "running"].includes(sandbox.state)) {
    console.log(`resuming ${sandbox.id} (${sandbox.state})`);
    await boat.resumeSandbox(sandbox.id).catch((e) => console.warn("resume:", (e as Error).message));
  }
}
if (!sandbox || ["error", "archived", "cancelled"].includes(sandbox.state)) {
  sandbox = await boat.createSandbox({ name: NAME });
  console.log(`created sandbox ${sandbox.id}`);
}
// Saved before anything else can fail, so a rerun reuses this VM instead of creating another.
await store.settings.upsert({ id: "boat_deploy", value: { ...saved, sandboxId: sandbox.id } });
sandbox = await boat.waitReady(sandbox.id);
const id = sandbox.id;

const node = await boat.exec(id, "node --version; npm --version", 60);
console.log(`node in VM: ${node.stdout.trim().replace(/\n/g, " / ")}`);
const major = Number(node.stdout.match(/v(\d+)/)?.[1] ?? 0);
if (major < 20) {
  console.log("installing Node 22");
  const r = await boat.exec(id, "curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt-get install -y nodejs", 600);
  if (r.exitCode !== 0) throw new Error(`node install failed: ${r.stderr.slice(-500)}`);
}

// Pack the source without node_modules or secrets; the .env is written separately with the public URL filled in.
// Relative paths only: Git Bash's GNU tar reads "C:" in an absolute Windows path as a remote host.
const tarball = "../.agency-deploy.tgz";
execFileSync("tar", ["-czf", tarball, "--exclude=./node_modules", "--exclude=./.env", "--exclude=./dist", "."], { cwd: BACKEND });
const tgz = readFileSync(join(BACKEND, tarball));
rmSync(join(BACKEND, tarball), { force: true });
console.log(`uploading ${(tgz.length / 1024).toFixed(0)} KiB`);
await boat.writeFile(id, "/home/user/agency.tgz", tgz.toString("base64"), "base64");

const install = await boat.exec(id, `mkdir -p ${APP} && tar -xzf /home/user/agency.tgz -C ${APP} && cd ${APP} && npm ci --no-audit --no-fund 2>&1 | tail -5`, 600);
console.log(install.stdout.trim());
if (install.exitCode !== 0) throw new Error(`install failed: ${install.stderr.slice(-800)}`);

const url = await boat.host(id, PORT);
console.log(`public url: ${url}`);

const env = readFileSync(join(BACKEND, ".env"), "utf8")
  .split(/\r?\n/)
  .filter((l) => !/^PUBLIC_BASE_URL=/.test(l))
  .concat(`PUBLIC_BASE_URL=${url.replace(/\/+$/, "")}`)
  .join("\n");
await boat.writeFile(id, `${APP}/.env`, Buffer.from(env).toString("base64"), "base64");

// A restart loop keeps the agency up if the process dies; pkill stops the previous deploy first.
await boat.writeFile(
  id,
  `${APP}/run.sh`,
  `#!/usr/bin/env bash\ncd ${APP}\nwhile true; do\n  npx tsx --env-file=.env src/index.ts >> /home/user/agency.log 2>&1\n  echo "[run.sh] exited $?, restarting in 5s" >> /home/user/agency.log\n  sleep 5\ndone\n`,
);
// Stop the previous deploy by PID: pkill left processes alive on Boat. Bracketed patterns never match this shell.
await boat.exec(
  id,
  [
    `for p in $(ps -eo pid,args | grep -E "agency/[r]un.sh|src/[i]ndex.ts" | awk '{print $1}'); do kill -9 "$p" 2>/dev/null; done`,
    `for i in $(seq 1 20); do ss -ltn | grep -q ":${PORT} " || break; sleep 1; done`,
    `chmod +x ${APP}/run.sh; true`,
  ].join("\n"),
  60,
);
// Boat owns detached processes; a backgrounded "nohup ... &" dies with the command (seen 2026-12-03).
await boat.execDetached(id, `setsid bash ${APP}/run.sh`);

await store.settings.upsert({ id: "boat_deploy", value: { sandboxId: id, url, deployedAt: new Date().toISOString() } });

let healthy = false;
for (let i = 0; i < 30 && !healthy; i++) {
  await new Promise((r) => setTimeout(r, 4000));
  healthy = await fetch(`${url.replace(/\/+$/, "")}/health`, { signal: AbortSignal.timeout(8000) })
    .then((r) => r.ok)
    .catch(() => false);
}
const log = await boat.exec(id, "tail -n 25 /home/user/agency.log", 30);
console.log(log.stdout);
console.log(healthy ? `\nDEPLOYED: ${url}` : `\nNot healthy yet; check the log above (sandbox ${id}).`);
await store.close();
process.exit(healthy ? 0 : 1);
