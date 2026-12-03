// What the Monitors page says about each Monitor, from the same data the canvas reads (168).
import type { Knowledge, Proposal, Watch } from "@/lib/api";
import { startHeat } from "@/lib/heat";
import { KEENABLE_WS } from "@/lib/sample-sponsors";

// Before a run the page still shows what the run will watch (175): the demo company's three Monitors and their
// trends at their starting heat, marked as waiting for the run.
export const READY = "ready · starts with the run";
export function previewWatches(): Watch[] {
  const r = KEENABLE_WS.research;
  return (r?.monitors ?? []).map((m, i) => ({
    id: m.id, label: m.label, kind: m.kind, target: m.target, on: true, from: `k-${m.from}`,
    ...startHeat(i), trend: KEENABLE_WS.patterns?.trends[m.id]?.title, evidence: KEENABLE_WS.patterns?.trends[m.id]?.evidence,
  })) as Watch[];
}

// A proposal in one of these states has a video that was approved.
export const POSTED: Proposal["status"][] = ["accepted", "published", "taken_down"];

// Every Monitor is checked on this rhythm in the product; the sample replays it faster.
export const EVERY = "every 15 min";

// The target as a person reads it: a page without its scheme and "www.", a topic as the words it searches.
export function plainTarget(w: Pick<Watch, "kind" | "target">): string {
  if (w.kind === "topic" || !/^https?:\/\//i.test(w.target)) return `“${w.target}”`;
  return w.target.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
}

// The Intelligence row a Monitor was started from, as the canvas labels it ("Talked about now: …").
export function sourceRow(w: Pick<Watch, "from">, knowledge: Pick<Knowledge, "id" | "text">[]): string | undefined {
  return w.from ? knowledge.find((k) => k.id === w.from)?.text : undefined;
}
