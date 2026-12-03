import type { NotchState } from "@/lib/notch";
import { sync } from "@/lib/notch-store";
import { body, json, preflight } from "../cors";

export const dynamic = "force-dynamic";
// The open canvas reports what it shows and takes back what the notch asked for since the last report.
export async function POST(req: Request) {
  const b = await body(req);
  if (!b.state || typeof b.state !== "object") return json(req, { error: "state is required" }, 400);
  const c = (b.canvas ?? {}) as { id?: unknown; since?: unknown };
  const canvas = { id: typeof c.id === "string" ? c.id : "anonymous", since: typeof c.since === "number" ? c.since : 0 };
  return json(req, { commands: sync(b.state as NotchState, canvas) });
}
export const OPTIONS = preflight;
