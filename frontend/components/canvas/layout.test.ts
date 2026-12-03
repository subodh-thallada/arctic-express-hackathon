import { describe, expect, it } from "vitest";
import type { ActivityEvent, Company, Learning, Proposal, Trend, Watch } from "@/lib/api";
import { agentSpots, layoutCanvas } from "./layout";

const company = { url: "https://fieldnote.example", name: "Fieldnote" } as Company;
const w = (id: string, target: string, on = true): Watch => ({ id, label: id, kind: "site", target, on });
const t = (id: string, score: number, status: Trend["status"], site: string, proposalId?: string): Trend =>
  ({ id, title: id, kind: "topic", score, status, sources: [{ url: `https://${site}/a`, title: "a", site, date: null }], proposalId, updatedAt: "2026-12-03T10:00:00Z" });
const p = (id: string, trendId: string, status: Proposal["status"] = "draft"): Proposal =>
  ({ id, trendId, title: id, why: "", score: 90, sources: [], drafts: {}, priceCredits: 1, status, createdAt: "2026-12-03T10:00:00Z" });

const input = {
  company,
  watches: [w("tc", "https://techcrunch.com"), w("off", "https://off.example", false), w("hn", "news.ycombinator.com")],
  trends: [t("low", 20, "refused", "techcrunch.com"), t("hot", 95, "proposed", "news.ycombinator.com", "p1"), t("mid", 70, "watching", "elsewhere.io")],
  proposals: [p("p1", "hot")],
  learnings: [{ id: "l1", text: "Shorter hooks", from: "accept", at: "2026-12-03T09:00:00Z" } as Learning],
  drops: [],
};

describe("layoutCanvas", () => {
  const g = layoutCanvas(input);
  const node = (id: string) => g.nodes.find((n) => n.id === id)!;

  it("places one company node and only the watches that are on", () => {
    expect(g.nodes.filter((n) => n.kind === "company")).toHaveLength(1);
    expect(g.nodes.some((n) => n.id === "source:off")).toBe(false);
    expect(node("source:tc")).toBeDefined();
  });

  it("orders trends with proposed first, then by score", () => {
    const ys = ["trend:hot", "trend:mid", "trend:low"].map((id) => node(id).y);
    expect(ys).toEqual([...ys].sort((a, b) => a - b));
  });

  it("puts columns left to right: sources, company, trends, packs", () => {
    expect(node("source:tc").x).toBeLessThan(node("company").x);
    expect(node("company").x).toBeLessThan(node("trend:hot").x);
    expect(node("trend:hot").x).toBeLessThan(node("pack:p1").x);
  });

  it("links a trend to the watch its source came from, else to the company", () => {
    expect(g.edges.some((e) => e.from === "source:hn" && e.to === "trend:hot")).toBe(true);
    expect(g.edges.some((e) => e.from === "company" && e.to === "trend:mid")).toBe(true);
    expect(g.edges.some((e) => e.from === "trend:hot" && e.to === "pack:p1")).toBe(true);
  });

  it("feeds what was learned back into the company", () => {
    expect(g.edges.some((e) => e.from === "learned:l1" && e.to === "company")).toBe(true);
  });

  it("no two nodes overlap", () => {
    for (const a of g.nodes)
      for (const b of g.nodes)
        if (a !== b) expect(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y).toBe(true);
  });

  it("is the same for the same input", () => expect(layoutCanvas(input)).toEqual(g));
});

describe("agentSpots", () => {
  const g = layoutCanvas(input);
  const ev = (agent: ActivityEvent["agent"], extra: Partial<ActivityEvent>, at: string): ActivityEvent =>
    ({ id: at, agent, action: "x", kind: "read", note: "", at, ...extra });

  it("puts each agent on the node of its latest event", () => {
    const spots = agentSpots(g, [
      ev("Watcher", { sourceUrl: "https://techcrunch.com/x" }, "2026-12-03T10:00:00Z"),
      ev("Watcher", { sourceUrl: "https://news.ycombinator.com/item" }, "2026-12-03T10:01:00Z"),
      ev("Verifier", { trendId: "mid" }, "2026-12-03T10:00:00Z"),
      ev("Writer", { trendId: "hot" }, "2026-12-03T10:00:00Z"),
    ]);
    expect(spots.Watcher).toBe("source:hn");
    expect(spots.Verifier).toBe("trend:mid");
    expect(spots.Writer).toBe("pack:p1"); // makers sit on the pack once there is one
  });

  it("falls back to the company when the target is not on the canvas", () => {
    expect(agentSpots(g, [ev("Publisher", { trendId: "gone" }, "2026-12-03T10:00:00Z")]).Publisher).toBe("company");
  });
});
