import crypto from "node:crypto";
import { waitUntil } from "@vercel/functions";

export const now = () => new Date().toISOString();

export function newId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(9).toString("base64url")}`;
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Work that outlives the reply. On Vercel the instance is frozen once the response ends, so the promise is handed to
 * waitUntil, which keeps it alive up to the function's max duration (D-018); a long-running server just lets it run.
 */
export function later(job: Promise<unknown>, label: string): void {
  waitUntil(job.catch((err) => console.warn(`[${label}]`, (err as Error).message)));
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

export function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly data?: unknown,
  ) {
    super(message);
  }
}

/** JSON fetch with timeout; throws HttpError with the body's message on a non-2xx answer. */
export async function fetchJson<T>(
  url: string,
  init: RequestInit & { timeoutMs?: number; label?: string } = {},
): Promise<T> {
  const { timeoutMs = 30_000, label = "request", ...rest } = init;
  const res = await fetch(url, { ...rest, signal: AbortSignal.timeout(timeoutMs) });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const d = data as { message?: unknown; error?: unknown; detail?: unknown } | null;
    const raw = d && typeof d === "object" ? d.message ?? d.error ?? d.detail : text;
    const msg = Array.isArray(raw) ? raw.join("; ") : typeof raw === "string" ? raw : JSON.stringify(raw ?? text).slice(0, 300);
    throw new HttpError(res.status, `${label} ${res.status}: ${msg}`, data);
  }
  return data as T;
}

/** Run fn over items with at most `limit` in flight; failures become undefined entries. */
export async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<(R | undefined)[]> {
  const out: (R | undefined)[] = new Array(items.length);
  let i = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      try {
        out[idx] = await fn(items[idx]);
      } catch (err) {
        console.warn("[mapLimit]", (err as Error).message);
        out[idx] = undefined;
      }
    }
  });
  await Promise.all(workers);
  return out;
}

export function truncate(s: string, n: number): string {
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}
