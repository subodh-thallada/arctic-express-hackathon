import { enqueue } from "@/lib/notch-store";
import { body, json, preflight } from "../cors";

export const dynamic = "force-dynamic";
// The open canvas carries this out within a second, exactly as its own control would.
export async function POST(req: Request) {
  const b = await body(req);
  const mode = b.mode === "autopilot" || b.mode === "yolo" ? "autopilot" : b.mode === "review" ? "review" : null;
  if (!mode) return json(req, { error: "mode is review or autopilot (yolo)" }, 400);
  enqueue({ kind: "mode", mode });
  return json(req, { queued: true }, 202);
}
export const OPTIONS = preflight;
