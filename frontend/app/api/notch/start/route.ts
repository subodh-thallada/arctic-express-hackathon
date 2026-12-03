import { enqueue } from "@/lib/notch-store";
import { body, json, preflight } from "../cors";

export const dynamic = "force-dynamic";
// The open canvas carries this out within a second, exactly as its own control would.
export async function POST(req: Request) {
  const b = await body(req);
  if (typeof b.url !== "string" || !b.url.trim()) return json(req, { error: "url is required" }, 400);
  enqueue({ kind: "start", url: b.url.trim() });
  return json(req, { queued: true }, 202);
}
export const OPTIONS = preflight;
