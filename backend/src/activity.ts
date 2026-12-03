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

/** Admin stream: named "activity" events, optionally for one brand. */
export function subscribe(res: Response, brandId?: string): () => void {
  return onActivity((ev) => {
    if (brandId && ev.brandId && brandId !== ev.brandId) return;
    res.write(`event: activity\ndata: ${JSON.stringify(ev)}\n\n`);
  });
}
