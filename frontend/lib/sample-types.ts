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
};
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
