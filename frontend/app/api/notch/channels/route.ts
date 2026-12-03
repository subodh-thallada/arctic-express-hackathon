import type { Channel } from "@/lib/api";
import { enqueue } from "@/lib/notch-store";
import { body, json, preflight } from "../cors";

export const dynamic = "force-dynamic";
// The open canvas carries this out within a second, exactly as its own control would.
export async function POST(req: Request) {
  const b = await body(req);
  // picked: [{name, perWeek}], name a channel id or its label ("linkedin" or "LinkedIn").
  const ids: Record<string, Channel> = { linkedin: "linkedin", x: "x", instagram: "instagram", youtube: "youtube" };
  const picked = (Array.isArray(b.picked) ? b.picked : [])
    .map((p: { name?: unknown; perWeek?: unknown }) => ({ channel: ids[String(p?.name ?? "").toLowerCase()], perWeek: Number(p?.perWeek) || 1 }))
    .filter((p: { channel?: Channel }) => !!p.channel) as { channel: Channel; perWeek: number }[];
  if (!picked.length) return json(req, { error: "picked needs at least one of linkedin, x, instagram, youtube" }, 400);
  enqueue({ kind: "channels", picked });
  return json(req, { queued: true }, 202);
}
export const OPTIONS = preflight;
