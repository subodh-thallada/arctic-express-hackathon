// The Past library: clips from earlier runs, bundled with the app under public/videos. The team states all four
// are its own generated runs (2026-12-03). Each caption is the clip's own line or what it shows; the dates are
// scripted for the demo at the team's request, not read from a run.
import type { Channel } from "./api";

export type LibraryClip = { id: string; src: string; poster: string; trend: string; score?: number; date: string; channels?: Channel[] };

// Newest first. Captions speak of Keenable alone (team, 2026-12-03).
export const LIBRARY: LibraryClip[] = [
  { id: "run-4", src: "/videos/run-4.mp4", poster: "/videos/run-4.jpg", trend: "Agents need fresh pages", date: "2026-11-27" },
  { id: "run-3", src: "/videos/run-3.mp4", poster: "/videos/run-3.jpg", trend: "Your index is three days stale", date: "2026-11-20" },
  { id: "run-2", src: "/videos/run-2.mp4", poster: "/videos/run-2.jpg", trend: "Built while they were out", date: "2026-11-13" },
  { id: "run-1", src: "/videos/run-1.mp4", poster: "/videos/run-1.jpg", trend: "Founder on a call: search is down", date: "2026-11-06" },
];

// The clip of the run on screen: what the Generation tile plays when the run has no clip of its own, and what
// joins the library once it is posted.
export const RUN_CLIP = { id: "main", src: "/videos/main.mp4", poster: "/videos/main.jpg", trend: "Google Custom Search API ends January 1" };

/** "27 Nov" from an ISO date. */
export const shortDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

// Past is a grid two clips across: how tall it is for a number of clips, so the stack can make room for it.
export const PAST = { across: 2, gap: 8, card: 228, row: 12 };
export const pastHeight = (clips: number) => { const rows = Math.ceil(clips / PAST.across); return rows * PAST.card + Math.max(0, rows - 1) * PAST.row; };
