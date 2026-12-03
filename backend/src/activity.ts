/**
 * Activity feed: every agency step is stored and pushed live to listeners (the admin SSE stream and the Kairos
 * agent strip). Steps that belong to one agent carry its name, so the strip shows who is doing what.
 */
import type { Response } from "express";
import { store } from "./store";
import type { ActivityEvent, ActivityKind, AgentName } from "./types";
import { newId, now } from "./util";

type Listener = (ev: ActivityEvent) => void;
const listeners = new Set<Listener>();

export interface EmitOptions {
  brandId?: string;
  data?: unknown;
  agent?: AgentName;
  kind?: ActivityKind;
  /** Short present-tense line for the strip ("Reading tokchart.com"); the message is the note under it. */
  action?: string;
  sourceUrl?: string;
  trendId?: string;
  score?: number;
  method?: ActivityEvent["method"];
  result?: string;
  findingId?: string;
  watchId?: string;
  from?: string;
}

export async function emit(type: string, message: string, opts: EmitOptions = {}): Promise<ActivityEvent> {
  const ev: ActivityEvent = {
    id: newId("evt"),
    type,
    message,
    brandId: opts.brandId,
    data: opts.data,
    agent: opts.agent,
    kind: opts.kind,
    action: opts.action,
    sourceUrl: opts.sourceUrl,
    trendId: opts.trendId,
    score: opts.score,
    method: opts.method,
    result: opts.result,
    findingId: opts.findingId,
    watchId: opts.watchId,
    from: opts.from,
    at: now(),
  };
  console.log(`[${type}]${opts.brandId ? ` ${opts.brandId}` : ""} ${message}`);
  try {
    await store().events.insert(ev);
  } catch (err) {
    console.warn("[activity] store failed:", (err as Error).message);
  }
  for (const l of listeners) {
    try {
      l(ev);
    } catch (err) {
      console.warn("[activity] listener failed:", (err as Error).message);
    }
  }
  return ev;
}

export function onActivity(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** How far back each read looks past the newest event seen: an instance stamps `at` a moment before it inserts. */
const LOOKBACK_MS = 10_000;

/**
 * Every event for a stream, wherever it was emitted. Listeners only hear this process; on Vercel the scan, the webhook
 * and the stream often run in different instances (D-018), so the store is read too and each event is sent once.
 */
export function tailEvents(
  brandId: string | undefined,
  send: (ev: ActivityEvent) => void,
  opts: { since?: string; everyMs?: number } = {},
): () => void {
  const floor = opts.since ?? now();
  let newest = floor;
  const sent = new Set<string>();
  const deliver = (ev: ActivityEvent) => {
    if (sent.has(ev.id) || ev.at <= floor) return;
    sent.add(ev.id);
    if (sent.size > 1000) sent.delete(sent.values().next().value!);
    if (ev.at > newest) newest = ev.at;
    send(ev);
  };
  const off = onActivity((ev) => {
    if (!brandId || ev.brandId === brandId) deliver(ev);
  });
  const timer = setInterval(async () => {
    try {
      const from = new Date(Date.parse(newest) - LOOKBACK_MS).toISOString();
      const rows = await store().events.find(brandId ? { brandId } : {}, { sort: "at", desc: true, limit: 50 });
      for (const ev of rows.filter((e) => e.at > from).reverse()) deliver(ev);
    } catch {
      /* the next tick retries */
    }
  }, opts.everyMs ?? 2000);
  return () => {
    off();
    clearInterval(timer);
  };
}

/** Admin stream: named "activity" events, optionally for one brand. */
export function subscribe(res: Response, brandId?: string): () => void {
  return tailEvents(brandId, (ev) => res.write(`event: activity\ndata: ${JSON.stringify(ev)}\n\n`));
}
