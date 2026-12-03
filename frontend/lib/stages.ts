// Every trend is a record in one of four stages. Derived from what the backend already returns
// (trend status plus its pack's status); the short steps in between show in the agent strip.
import type { Channel, Proposal, Trend } from "./api";

export type Stage = "waiting" | "watching" | "posted" | "declined";
export const STAGES: { id: Stage; label: string }[] = [
  { id: "waiting", label: "Waiting for you" },
  { id: "watching", label: "Watching" },
  { id: "posted", label: "Posted" },
  { id: "declined", label: "Declined" },
];

const CHANNEL_NAME: Record<Channel, string> = { linkedin: "LinkedIn", instagram: "Instagram", x: "X", youtube: "YouTube", tiktok: "TikTok" };

export function stageOf(t: Trend, p?: Proposal | null): Stage {
  if (t.status === "refused") return "declined";
  if (p) {
    if (p.status === "draft") return "waiting";
    if (p.status === "accepted" || p.status === "published") return "posted";
    return "declined"; // rejected by you, or taken down
  }
  // proposed but the pack has not arrived yet: still with the agents
  return "watching";
}

// The word on the row: the stage, or the finer state inside it.
export function stageWord(t: Trend, p?: Proposal | null): string {
  const st = stageOf(t, p);
  if (st === "declined") {
    if (t.status === "refused") return "Declined by Kairos";
    return p?.status === "taken_down" ? "Taken down" : "Rejected by you";
  }
  if (st === "posted") {
    if (p?.status === "published") {
      const ch = p.published?.[0]?.channel;
      return ch ? `Published to ${CHANNEL_NAME[ch]}` : "Published";
    }
    return "Accepted";
  }
  return STAGES.find((s) => s.id === st)!.label;
}
