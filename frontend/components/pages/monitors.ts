// What the Monitors page says about each Monitor, from the same data the canvas reads (168).
import type { Knowledge, Watch } from "@/lib/api";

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
