/**
 * The agency as one Vercel function (D-018): every path is routed here and Express handles it as before. The store
 * opens on the first request of each instance. What a long-running server did at boot runs on each deployment's
 * first cron tick (scheduler.ts tick), because a function has no boot of its own and no timers that outlive a request.
 */
import type { IncomingMessage, ServerResponse } from "node:http";
import { createApp } from "./http/app";
import { openStore } from "./store";

const app = createApp();

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    // Cached after the first success; a failed connect is retried by the next request instead of poisoning the instance.
    await openStore();
  } catch (err) {
    console.error("[serverless] store:", (err as Error).message);
    res.writeHead(503, { "Content-Type": "application/json" }).end(JSON.stringify({ error: "store unavailable" }));
    return;
  }
  app(req as never, res as never);
}
