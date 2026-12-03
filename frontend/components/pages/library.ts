// What the Library page lists (168): this run's posted video first, then the earlier runs, as Past does.
import { LIBRARY, RUN_CLIP, type LibraryClip } from "@/lib/library";
import type { ActivityEvent, Proposal } from "@/lib/api";

const POSTED: Proposal["status"][] = ["accepted", "published", "taken_down"];

export function libraryClips(proposals: Proposal[], activity: ActivityEvent[]): LibraryClip[] {
  const run = proposals
    .filter((p) => POSTED.includes(p.status))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((p) => ({
      ...RUN_CLIP,
      id: p.id,
      trend: p.title,
      score: activity.find((e) => e.kind === "decision_opened" && e.trendId === p.trendId)?.score,
      date: p.createdAt.slice(0, 10),
      channels: (p.published ?? []).map((x) => x.channel),
    }));
  return [...run, ...LIBRARY];
}
