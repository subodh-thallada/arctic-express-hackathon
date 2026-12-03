// The Past library: clips made in earlier runs, bundled with the app under public/videos. The clips are real.
// Their captions (what set each one off, its score, its date, where it went) are scripted for the demo at the
// team's request (2026-12-03), not read from a run.
import type { Channel } from "./api";

export type LibraryClip = { id: string; src: string; poster: string; trend: string; score?: number; date: string; channels: Channel[] };

// Newest first.
export const LIBRARY: LibraryClip[] = [
  { id: "run-4", src: "/videos/run-4.mp4", poster: "/videos/run-4.jpg", trend: "Founders asking who takes the payments", score: 84, date: "2026-11-27", channels: ["linkedin", "instagram"] },
  { id: "run-3", src: "/videos/run-3.mp4", poster: "/videos/run-3.jpg", trend: "Agents that search the live web", score: 82, date: "2026-11-20", channels: ["linkedin"] },
];

// The clip of the run on screen: what the Generation tile plays when the run has no clip of its own, and what
// joins the library once it is posted.
export const RUN_CLIP = { id: "main", src: "/videos/main.mp4", poster: "/videos/main.jpg" };

/** "27 Nov" from an ISO date, in the reader's own calendar order. */
export const shortDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
