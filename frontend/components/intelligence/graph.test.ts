import { describe, expect, it } from "vitest";
import type { ActivityEvent, Proposal, Trend } from "../../lib/api";
import { MAX_NODES, buildGraph, centreOf, domainOf, sliceAt } from "./graph";

const T0 = Date.UTC(2026, 11, 3, 9, 0);
const at = (s: number) => new Date(T0 + s * 1000).toISOString();
let n = 0;
const ev = (over: Partial<ActivityEvent>): ActivityEvent => ({
  id: `e${++n}`, agent: "Watcher", action: "Reading", kind: "read", note: "", at: at(n), ...over,
});
const trend = (over: Partial<Trend> = {}): Trend => ({
  id: "t1", title: "Pricing change", kind: "competitor", score: 40, status: "watching", sources: [], updatedAt: at(100), ...over,
});
const prop = (over: Partial<Proposal> = {}): Proposal => ({
  id: "p-t1", trendId: "t1", title: "Pricing change", why: "", score: 88, sources: [], drafts: {}, priceCredits: 1, status: "draft", createdAt: at(50), ...over,
});

// A trend found on two sites, checked, triggered at 88 and made into a pack.
function hotStory() {
  n = 0;
  const events: ActivityEvent[] = [
    ev({ agent: "Watcher", kind: "read", sourceUrl: "https://www.example.com/a", trendId: "t1", note: "Something moved" }),
    ev({ agent: "Verifier", kind: "read", sourceUrl: "https://news.site.org/b", trendId: "t1", note: "Second source" }),
    ev({ agent: "Verifier", kind: "trigger", trendId: "t1", score: 88, note: "Trend confirmed" }),
    ev({ agent: "Writer", kind: "make", trendId: "t1", note: "Writing" }),
    ev({ agent: "Video", kind: "make", trendId: "t1", note: "Storyboard" }),
    ev({ agent: "Publisher", kind: "ready", trendId: "t1", note: "Pack ready" }),
  ];
  const trends = [trend({ score: 88, status: "proposed", proposalId: "p-t1", sources: [
    { url: "https://www.example.com/a", title: "A", site: "example.com", date: null },
    { url: "https://news.site.org/b", title: "B", site: "news.site.org", date: null },
  ] })];
  return { events, trends, proposals: [prop()] };
}

describe("domainOf", () => {
  it("strips www and keeps the host", () => {
    expect(domainOf("https://www.example.com/x?y=1")).toBe("example.com");
    expect(domainOf("not a url")).toBe(null);
  });
});

describe("buildGraph", () => {
  it("is deterministic: same input, same nodes, links and positions", () => {
    const a = hotStory();
    const g1 = buildGraph(a.events, a.trends, a.proposals);
    const g2 = buildGraph([...a.events].reverse(), [...a.trends], [...a.proposals]);
    expect(g2).toEqual(g1);
  });

  it("draws links only from events and records", () => {
    const a = hotStory();
    const g = buildGraph(a.events, a.trends, a.proposals);
    const ids = new Set(g.nodes.map((x) => x.id));
    for (const l of g.links) {
      expect(ids.has(l.from) && ids.has(l.to)).toBe(true);
      expect(l.at).toMatch(/^2026-/);
    }
    const kinds = g.links.map((l) => `${l.kind}:${l.from}>${l.to}`).sort();
    expect(kinds).toEqual([
      "checked:agent:Verifier>trend:t1",
      "made by:agent:Video>pack:t1",
      "made by:agent:Writer>pack:t1",
      "made:trend:t1>pack:t1",
      "read:agent:Verifier>src:news.site.org",
      "read:agent:Watcher>src:example.com",
      "ready:agent:Publisher>pack:t1",
      "supports:src:example.com>trend:t1",
      "supports:src:news.site.org>trend:t1",
    ]);
    // the link keeps the time of the event that made it
    expect(g.links.find((l) => l.kind === "read" && l.from === "agent:Watcher")!.at).toBe(a.events[0].at);
  });

  it("makes no pack and no making link without an event or record for it", () => {
    n = 0;
    const g = buildGraph([ev({ sourceUrl: "https://a.com/1", trendId: "t1" })], [trend()], []);
    expect(g.nodes.some((x) => x.kind === "pack")).toBe(false);
    expect(g.links.some((l) => l.kind === "made" || l.kind === "made by")).toBe(false);
  });

  it("groups by stage: below 80 deciding, at 80 with a draft waiting for you", () => {
    const a = hotStory();
    const g = buildGraph(a.events, [...a.trends, trend({ id: "t2", score: 52 })], a.proposals);
    const group = (id: string) => g.nodes.find((x) => x.id === id)!.group;
    expect(group("src:example.com")).toBe("watching");
    expect(group("agent:Watcher")).toBe("watching");
    expect(group("agent:Verifier")).toBe("deciding");
    expect(group("trend:t2")).toBe("deciding");
    expect(group("trend:t1")).toBe("waiting");
    expect(group("pack:t1")).toBe("waiting");
    expect(group("agent:Writer")).toBe("making");
    expect(g.groups.find((x) => x.id === "waiting")!.count).toBe(3); // Publisher, trend, pack
  });

  it("puts a pack still being made in Making", () => {
    const a = hotStory();
    const g = buildGraph(a.events.slice(0, 4), a.trends.map((t) => ({ ...t, proposalId: undefined })), []);
    expect(g.nodes.find((x) => x.id === "pack:t1")!.group).toBe("making");
  });

  it("marks the path of a trend at or above 80 as hot", () => {
    const a = hotStory();
    const g = buildGraph(a.events, [...a.trends, trend({ id: "t2", score: 60, sources: [{ url: "https://c.com/x", title: "C", site: "c.com", date: null }] })], a.proposals);
    const hot = new Set(g.nodes.filter((x) => x.hot).map((x) => x.id));
    expect([...hot].sort()).toEqual(["agent:Verifier", "pack:t1", "src:example.com", "src:news.site.org", "trend:t1"]);
    const hotLinks = g.links.filter((l) => l.hot).map((l) => `${l.kind}:${l.from}>${l.to}`).sort();
    expect(hotLinks).toEqual([
      "checked:agent:Verifier>trend:t1",
      "made:trend:t1>pack:t1",
      "supports:src:example.com>trend:t1",
      "supports:src:news.site.org>trend:t1",
    ]);
  });

  it("never marks a refused trend hot", () => {
    const g = buildGraph([], [trend({ score: 85, status: "refused" })], []);
    expect(g.nodes.find((x) => x.id === "trend:t1")!.hot).toBe(false);
    expect(g.nodes.find((x) => x.id === "trend:t1")!.group).toBe("deciding");
  });

  it("caps at 60 nodes, dropping the oldest sources first and saying so", () => {
    n = 0;
    const events = Array.from({ length: 80 }, (_, i) => ev({ sourceUrl: `https://s${String(i).padStart(2, "0")}.com/`, trendId: "t1" }));
    const g = buildGraph(events, [trend()], []);
    expect(g.nodes.length).toBe(MAX_NODES);
    expect(g.dropped).toBeGreaterThan(0);
    const srcIds = g.nodes.filter((x) => x.kind === "source").map((x) => x.id);
    expect(srcIds).not.toContain("src:s00.com"); // the oldest went first
    expect(srcIds).toContain("src:s79.com");
    const ids = new Set(g.nodes.map((x) => x.id));
    expect(g.links.every((l) => ids.has(l.from) && ids.has(l.to))).toBe(true);
  });

  it("focus shows only that trend's sub-graph", () => {
    const a = hotStory();
    n = 100;
    const other = ev({ agent: "Watcher", sourceUrl: "https://other.net/z", trendId: "t2" });
    const g = buildGraph([...a.events, other], [...a.trends, trend({ id: "t2", score: 30 })], a.proposals, "t1");
    const ids = g.nodes.map((x) => x.id);
    expect(ids).not.toContain("trend:t2");
    expect(ids).not.toContain("src:other.net");
    expect(ids).toContain("trend:t1");
    expect(ids).toContain("pack:t1");
    expect(ids).toContain("agent:Writer");
  });

  it("places every node inside its group's box", () => {
    const a = hotStory();
    const g = buildGraph(a.events, a.trends, a.proposals);
    for (const node of g.nodes) {
      const box = g.groups.find((x) => x.id === node.group)!;
      expect(node.x).toBeGreaterThan(box.x);
      expect(node.x).toBeLessThan(box.x + box.w);
      expect(node.y).toBeGreaterThan(box.y);
      expect(node.y).toBeLessThan(box.y + box.h);
    }
  });
});

describe("sliceAt", () => {
  it("shows the graph as of an event: later events, packs and scores are left out", () => {
    const a = hotStory();
    const s = sliceAt(a.events, a.trends, a.proposals, 1); // after the second read, before the trigger
    expect(s.events.length).toBe(2);
    expect(s.proposals).toEqual([]);
    expect(s.trends[0].status).toBe("watching");
    expect(s.trends[0].proposalId).toBeUndefined();
    const g = buildGraph(s.events, s.trends, s.proposals);
    expect(g.nodes.some((x) => x.hot)).toBe(false);
    expect(g.nodes.some((x) => x.kind === "pack")).toBe(false);
  });

  it("keeps the trigger score once the trigger is in", () => {
    const a = hotStory();
    const s = sliceAt(a.events, a.trends, a.proposals, 2);
    expect(s.trends[0].score).toBe(88);
    expect(s.trends[0].status).toBe("proposed");
  });
});

describe("centreOf", () => {
  it("points at the node an event is about", () => {
    n = 0;
    expect(centreOf(ev({ sourceUrl: "https://www.a.com/x", trendId: "t1" }))).toBe("src:a.com");
    expect(centreOf(ev({ kind: "make", agent: "Writer", trendId: "t1" }))).toBe("pack:t1");
    expect(centreOf(ev({ kind: "trigger", agent: "Verifier", trendId: "t1" }))).toBe("trend:t1");
    expect(centreOf(ev({ kind: "idle", agent: "Watcher" }))).toBe("agent:Watcher");
  });
});
