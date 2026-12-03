/**
 * Keenable (https://docs.keenable.ai): the agency's eyes. Search finds dated pages per platform, Fetch reads a
 * startup's site, Monitors push new pages on a topic by signed webhook (or we poll their results).
 */
import crypto from "node:crypto";
import { config } from "../config";
import { fetchJson, HttpError, safeEqual, sleep } from "../util";

export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
  publishedAt?: string;
  acquiredAt?: string;
}

export interface SearchOptions {
  maxResults?: number;
  publishedAfter?: string;
  site?: string;
  excludeDomains?: string[];
  snippetMaxLength?: number;
  mode?: "pro" | "realtime";
  objective?: string;
}

function headers(): Record<string, string> {
  const h: Record<string, string> = { "Content-Type": "application/json", Accept: "application/json" };
  if (config.keenable.apiKey) h["X-API-Key"] = config.keenable.apiKey;
  else h["X-Keenable-Title"] = config.appName;
  return h;
}

async function call<T>(path: string, body?: unknown, method = "POST", idempotencyKey?: string): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fetchJson<T>(`${config.keenable.baseUrl}${path}`, {
        method,
        headers: { ...headers(), ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
        timeoutMs: 45_000,
        label: `Keenable ${path}`,
      });
    } catch (err) {
      const status = err instanceof HttpError ? err.status : 0;
      // 402 means out of credits: retrying cannot help (Keenable docs, rate limits page).
      if (attempt >= 3 || (status && status !== 429 && status < 500)) throw err;
      await sleep(1000 * attempt);
    }
  }
}

export async function search(query: string, opts: SearchOptions = {}): Promise<SearchResult[]> {
  const body: Record<string, unknown> = {
    query,
    max_results: Math.min(50, Math.max(1, opts.maxResults ?? 10)),
    snippet_max_length: Math.min(10_000, Math.max(180, opts.snippetMaxLength ?? 500)),
  };
  if (opts.publishedAfter) body.published_after = opts.publishedAfter;
  if (opts.site) body.site = opts.site;
  if (opts.excludeDomains?.length) body.exclude_domains = opts.excludeDomains;
  if (opts.mode) body.mode = opts.mode;
  if (opts.objective) body.objective = opts.objective;
  const path = config.keenable.apiKey ? "/v1/search" : "/v1/search/public";
  const data = await call<{ results?: { title?: string; url?: string; snippet?: string; published_at?: string; acquired_at?: string }[] }>(path, body);
  return (data.results ?? [])
    .filter((r) => typeof r.url === "string")
    .map((r) => ({ title: r.title || r.url!, url: r.url!, snippet: r.snippet ?? "", publishedAt: r.published_at, acquiredAt: r.acquired_at }));
}

export interface FetchedPage {
  url: string;
  title?: string;
  content: string;
  error?: string;
}

export async function fetchPages(urls: string[], opts: { prompt?: string; maxChars?: number; maxAgeHours?: number } = {}): Promise<FetchedPage[]> {
  const content: Record<string, unknown> = {};
  if (opts.prompt) content.prompt = opts.prompt.slice(0, 2000);
  if (opts.maxChars) content.max_chars = opts.maxChars;
  const body: Record<string, unknown> = { urls: urls.slice(0, 20) };
  if (Object.keys(content).length) body.content = content;
  if (opts.maxAgeHours !== undefined) body.retrieval = { max_age_hours: opts.maxAgeHours };
  const path = config.keenable.apiKey ? "/v1/fetch" : "/v1/fetch/public";
  const data = await call<{ results?: { url?: string; title?: string; content?: string; error?: unknown }[] }>(path, body);
  return (data.results ?? []).map((r, i) => ({
    url: r.url ?? urls[i],
    title: r.title,
    content: r.content ?? "",
    error: r.error ? (typeof r.error === "string" ? r.error : JSON.stringify(r.error)) : undefined,
  }));
}

/* ------------------------------- Monitors ------------------------------- */

export interface Monitor {
  id: string;
  name?: string;
  status: string;
  webhook?: { url?: string; secret?: string };
}

export interface MonitorResult {
  id?: string;
  url: string;
  title: string | null;
  published_at: string | null;
  summary: string | null;
  importance: number | null;
  kind: string | null;
}

export async function createMonitor(p: {
  name: string;
  query: string;
  webhookUrl?: string;
  includeDomains?: string[];
  metadata?: Record<string, string>;
  idempotencyKey: string;
}): Promise<Monitor> {
  const body: Record<string, unknown> = {
    name: p.name.slice(0, 200),
    search: { query: p.query.slice(0, 2000), max_results: 20, ...(p.includeDomains?.length ? { include_domains: p.includeDomains } : {}) },
    schedule: { type: "interval", value: config.keenable.monitorInterval },
    metadata: p.metadata,
  };
  if (p.webhookUrl) body.webhook = { url: p.webhookUrl, events: ["monitor.result.found", "monitor.result.changed", "monitor.disabled"] };
  return call<Monitor>("/v1/monitors", body, "POST", p.idempotencyKey);
}

/** Attach a webhook to a monitor created without one; only this first attach returns the signing secret. */
export async function attachWebhook(id: string, webhookUrl: string): Promise<Monitor> {
  return call<Monitor>(`/v1/monitors/${encodeURIComponent(id)}`, {
    webhook: { url: webhookUrl, events: ["monitor.result.found", "monitor.result.changed", "monitor.disabled"] },
  }, "PATCH");
}

export async function deleteMonitor(id: string): Promise<void> {
  await call(`/v1/monitors/${encodeURIComponent(id)}`, undefined, "DELETE");
}

export async function monitorResults(id: string, minImportance = 3): Promise<MonitorResult[]> {
  const data = await call<{ data?: MonitorResult[] }>(`/v1/monitors/${encodeURIComponent(id)}/results?min_importance=${minImportance}`, undefined, "GET");
  return data.data ?? [];
}

/**
 * Verify a Monitors webhook (Standard Webhooks scheme): base64 HMAC-SHA256 over "<id>.<timestamp>.<raw body>",
 * keyed with the base64-decoded part of the secret after "whsec_". The header may list several "v1,<sig>" entries.
 */
export function verifyMonitorWebhook(
  rawBody: Buffer | string,
  h: { id?: string; timestamp?: string; signature?: string },
  secret: string,
  toleranceSeconds = 300,
  nowSeconds = Math.floor(Date.now() / 1000),
): boolean {
  if (!h.id || !h.timestamp || !h.signature || !secret) return false;
  const ts = Number(h.timestamp);
  if (!Number.isFinite(ts) || Math.abs(nowSeconds - ts) > toleranceSeconds) return false;
  const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const expected = crypto
    .createHmac("sha256", key)
    .update(`${h.id}.${h.timestamp}.${typeof rawBody === "string" ? rawBody : rawBody.toString("utf8")}`)
    .digest("base64");
  return h.signature.split(" ").some((part) => {
    const [version, sig] = part.split(",");
    return version === "v1" && !!sig && safeEqual(sig, expected);
  });
}
