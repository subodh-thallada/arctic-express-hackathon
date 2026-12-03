import { enqueue } from "@/lib/notch-store";
import { body, json, preflight } from "../cors";

export const dynamic = "force-dynamic";
// The open canvas carries this out within a second, exactly as its own control would.
export async function POST(req: Request) {
  const b = await body(req);
  const kinds = ["event", "minor", "next", "restart"] as const;
  const what = kinds.find((k) => k === b.kind);
  if (!what) return json(req, { error: "kind is one of event, minor, next, restart" }, 400);
  enqueue({ kind: "simulate", what });
  return json(req, { queued: true }, 202);
}
export const OPTIONS = preflight;
