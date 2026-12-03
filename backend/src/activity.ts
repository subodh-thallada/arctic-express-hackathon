/** Activity feed: every agency step is stored and pushed live to SSE subscribers (the dashboard's ticker). */
import type { Response } from "express";
import { store } from "./store";
import type { ActivityEvent } from "./types";
import { newId, now } from "./util";

const subscribers = new Set<{ res: Response; brandId?: string }>();

export async function emit(type: string, message: string, opts: { brandId?: string; data?: unknown } = {}): Promise<ActivityEvent> {
  const ev: ActivityEvent = { id: newId("evt"), type, message, brandId: opts.brandId, data: opts.data, at: now() };
  console.log(`[${type}]${opts.brandId ? ` ${opts.brandId}` : ""} ${message}`);
  try {
    await store().events.insert(ev);
  } catch (err) {
    console.warn("[activity] store failed:", (err as Error).message);
  }
  for (const s of subscribers) {
    if (s.brandId && ev.brandId && s.brandId !== ev.brandId) continue;
    s.res.write(`event: activity\ndata: ${JSON.stringify(ev)}\n\n`);
  }
  return ev;
}

export function subscribe(res: Response, brandId?: string): () => void {
  const sub = { res, brandId };
  subscribers.add(sub);
  return () => subscribers.delete(sub);
}
