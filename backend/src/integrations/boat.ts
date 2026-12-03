/**
 * Boat (https://docs.boat.dev): the agency runs 24/7 inside a Boat VM. This client creates the sandbox with no
 * auto-stop, runs shell commands in it, writes files, and gives the server port a public HTTPS URL on on.boat.dev
 * so Creem, Keenable and Higgsfield can deliver webhooks. Request shapes match the client proven in ai-to-3d-verda.
 */
import { randomUUID } from "node:crypto";
import { config } from "../config";
import { fetchJson, sleep } from "../util";

function call<T>(method: string, path: string, body?: unknown, extra: Record<string, string> = {}, timeoutMs = 120_000): Promise<T> {
  if (!config.boat.apiKey) throw new Error("BOAT_API_KEY is not configured");
  return fetchJson<T>(`${config.boat.baseUrl}${path}`, {
    method,
    headers: { Authorization: `Bearer ${config.boat.apiKey}`, "Content-Type": "application/json", ...extra },
    body: body === undefined ? undefined : JSON.stringify(body),
    timeoutMs,
    label: `Boat ${method} ${path}`,
  });
}

export interface Sandbox {
  id: string;
  state: string;
  name?: string;
}

const READY = new Set(["ready", "idle", "running"]);

/** ttlSeconds null = no auto-stop (docs.boat.dev api/v1, "Create a sandbox without auto-stop"). */
export async function createSandbox(p: { name: string; type?: string }): Promise<Sandbox> {
  const body: Record<string, unknown> = { noEnv: true, ttlSeconds: null, name: p.name.slice(0, 120) };
  if (p.type) body.type = p.type;
  const r = await call<{ sandbox: Sandbox }>("POST", "/sandboxes", body, { "Idempotency-Key": randomUUID() });
  return r.sandbox;
}

export async function getSandbox(id: string): Promise<Sandbox> {
  return (await call<{ sandbox: Sandbox }>("GET", `/sandboxes/${encodeURIComponent(id)}`)).sandbox;
}

export async function listSandboxes(): Promise<Sandbox[]> {
  return (await call<{ sandboxes?: Sandbox[] }>("GET", "/sandboxes")).sandboxes ?? [];
}

export async function resumeSandbox(id: string): Promise<void> {
  await call("POST", `/sandboxes/${encodeURIComponent(id)}/resume`, {});
}

export async function waitReady(id: string, timeoutMs = 240_000): Promise<Sandbox> {
  const end = Date.now() + timeoutMs;
  for (;;) {
    const s = await getSandbox(id);
    if (READY.has(s.state)) return s;
    if (["error", "cancelled", "archived"].includes(s.state)) throw new Error(`sandbox ${id} is ${s.state}`);
    if (Date.now() > end) throw new Error(`sandbox ${id} still ${s.state} after ${timeoutMs / 1000}s`);
    await sleep(3000);
  }
}

export interface ExecResult {
  exitCode: number | null;
  stdout: string;
  stderr: string;
  timedOut: boolean;
}

/** Synchronous command, 600 s cap. */
export async function exec(id: string, command: string, timeoutSeconds = 300): Promise<ExecResult> {
  const r = await call<Partial<ExecResult>>(
    "POST",
    `/sandboxes/${encodeURIComponent(id)}/commands`,
    { command, timeoutSeconds: Math.min(600, timeoutSeconds) },
    {},
    (Math.min(600, timeoutSeconds) + 30) * 1000,
  );
  return { exitCode: r.exitCode ?? null, stdout: r.stdout ?? "", stderr: r.stderr ?? "", timedOut: Boolean(r.timedOut) };
}

/** Background process; returns its process id. */
export async function execDetached(id: string, command: string): Promise<number> {
  const r = await call<{ processId: number }>("POST", `/sandboxes/${encodeURIComponent(id)}/commands`, { command, detached: true });
  return r.processId;
}

/** PUT /sandboxes/{id}/files: 5 MiB decoded max; paths under /home/user or /tmp. */
export async function writeFile(id: string, path: string, content: string, encoding: "utf8" | "base64" = "utf8"): Promise<void> {
  await call("PUT", `/sandboxes/${encodeURIComponent(id)}/files`, { path, content, encoding }, {}, 60_000);
}

export async function host(id: string, port: number): Promise<string> {
  const r = await call<{ url?: string; host?: { url?: string } }>("POST", `/sandboxes/${encodeURIComponent(id)}/host`, {
    port,
    public: true,
    title: "ad agency api",
  });
  const url = r.url ?? r.host?.url;
  if (!url) throw new Error("Boat host returned no url");
  return url;
}
