// Shapes of the SAMPLE workspaces (lib/sample-*.ts). Sample mode only; the backend has its own data.
import type { Channel, Company, Knowledge, Watch } from "./api";

export type SampleSource = { url: string; title: string; site: string; date: string | null; sample?: boolean };
export type SampleTrend = {
  id: string;
  title: string;
  kind: "competitor" | "community" | "topic";
  strength: "strong" | "middle" | "weak";
  refusal?: string; // weak only: "One source only" or "Date is in the past"
  note: string; // one line: what the agent thinks
  angle: string; // one line: the post angle, original
  sources: SampleSource[];
  drafts?: Partial<Record<Channel, string>>; // strong only: posts written from the workspace's side
  // A sample stand-in the team asked for: the score parts once every source is found (they still add up).
  parts?: { sources: number; recency: number; movement: number; fit: number };
};
export type SampleWatch = { id: string; label: string; kind: "competitor" | "topic" | "community"; target: string };
export type SampleWorkspace = {
  id: string;
  company: Company;
  facts: { text: string; source: string }[]; // claims about the company, each with its own page
  watches: SampleWatch[];
  trends: SampleTrend[];
  research?: SampleResearch; // what Keenable finds when it reads the site; derived from the company if absent
  // The Patterns panel: each Monitor's trend in a few words, and the running counts (SAMPLE, team's stand-ins).
  patterns?: { trends: Record<string, { title: string; evidence: string }>; stats?: { sources: number; posts: number; references: number } };
  story?: SampleStory; // what the Monitors bring in during the replay; derived from the trends if absent
};
// One event a Monitor brings in and how Kairos judges it. A video needs 80 or more (THRESHOLD.propose).
export type SampleDecision = {
  watch: string; // the monitor that fired
  fired: string; // its feed line: "New post on /releases"
  event: string; // what happened, for the decision card
  mark?: Knowledge["mark"];
  sourceUrl?: string;
  score: number;
  reasons: { text: string; ok: boolean }[];
  angle?: string;
};
// First an event that is not worth a video, then one that is: its trend makes the one video.
// The video Keenable finds to make the new one from: shown as its platform mark, handle and link only (163).
export type SampleReference = { platform: "tiktok"; handle: string; name: string; url: string };
export type SampleStory = { rejected?: SampleDecision; fires?: SampleDecision & { trend: string | SampleTrend; reference?: SampleReference } };
// Keenable's first read of a company: one Search over the site, one Fetch of a page, the findings it
// makes, and the Monitors it starts from them.
export type SampleInsight = { id: string; text: string; mark?: Knowledge["mark"]; fresh?: string };
export type SampleResearch = {
  // A file the company brought (its brand voice), read before Keenable starts; it becomes a Company row.
  file?: { name: string; insight: SampleInsight };
  // Each step: one Keenable call (a Search or a Fetch) in one lane, its count when done, and the insight it
  // made, if any. "{site}" is the company's host, "{name}" its name. Two calls run at once.
  steps: { lane?: "site" | "competitors" | "audience"; method: "Search" | "Fetch"; what: string; result: string; finding?: SampleInsight }[];
  monitors?: { id: string; label: string; kind: Watch["kind"]; target: string; from: string; method: "Search" | "Fetch" | "Monitor"; firstCheck?: string }[];
};
