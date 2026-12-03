import { describe, expect, it } from "vitest";
import type { ActivityEvent, Drop, Learning, Proposal, Trend, Watch } from "@/lib/api";
import { pickScene, sourceKind } from "./scene";

const w = (id: string, kind: Watch["kind"] = "site", extra: Partial<Watch> = {}): Watch => ({ id, label: id, kind, target: `https://${id}.com`, on: true, ...extra });
const t = (id: string, score: number, status: Trend["status"], updatedAt: string, proposalId?: string): Trend =>
  ({ id, title: id, kind: "topic", score, status, sources: [], proposalId, updatedAt });
const p = (id: string, trendId: string, status: Proposal["status"], createdAt: string): Proposal =>
  ({ id, trendId, title: id, why: "", score: 90, sources: [], drafts: {}, priceCredits: 1, status, createdAt });
const now = Date.parse("2026-12-03T12:00:00Z");

const base = {
  watches: [w("a"), w("b"), w("c"), w("d"), w("off", "site", { on: false }), w("mine", "topic", { addedByUser: true })],
  trends: [
    t("hot", 92, "proposed", "2026-12-03T11:50:00Z", "p2"),
    t("older", 85, "proposed", "2026-12-03T11:00:00Z", "p1"),
    t("no", 20, "refused", "2026-12-03T11:40:00Z"),
    t("no2", 30, "refused", "2026-12-03T10:00:00Z"),
  ],
  proposals: [p("p2", "hot", "draft", "2026-12-03T11:51:00Z"), p("p1", "older", "published", "2026-12-03T11:01:00Z"), p("p0", "x", "accepted", "2026-11-20T10:00:00Z")],
  learnings: [1, 2, 3, 4].map((i) => ({ id: `l${i}`, text: `t${i}`, from: "accept", at: i === 4 ? "2026-12-03T10:00:00Z" : `2026-12-01T0${i}:00:00Z` }) as Learning),
  drops: [{ id: "d1", kind: "document", name: "a.md", changed: "", at: "1" }, { id: "d2", kind: "brand", name: "brand-voice.md", changed: "", at: "2" }] as Drop[],
  activity: [{ id: "e", agent: "Watcher", action: "Reading", kind: "read", note: "", sourceUrl: "https://d.com/x", at: "2026-12-03T11:59:58Z" }] as ActivityEvent[],
};

describe("pickScene", () => {
  const s = pickScene(base, now);
  it("shows five sources: what the user added, then what an agent just read", () => {
    expect(s.sources.map((x) => x.id)).toEqual(["mine", "d", "a", "b", "c"]);
    expect(s.moreSources).toBe(0);
  });
  it("leads with the trend whose video waits for a yes", () => {
    expect(s.trend?.id).toBe("hot");
    expect(s.pack?.id).toBe("p2");
  });
  it("shows the latest declined trend, faded", () => expect(s.declined?.id).toBe("no"));
  it("counts past videos and this week's from real decisions", () => {
    expect(s.pastCount).toBe(2);
    expect(s.pastThisWeek).toBe(1);
  });
  it("keeps the three newest learnings and counts today's", () => {
    expect(s.learned.map((l) => l.id)).toEqual(["l4", "l3", "l2"]);
    expect(s.learnedToday).toBe(1);
  });
  it("shows the newest file", () => expect(s.file?.id).toBe("d2"));
  it("names each source by the Keenable product that watches it", () => {
    expect(sourceKind(w("x", "site"))).toBe("Monitor");
    expect(sourceKind(w("x", "topic"))).toBe("Search");
    expect(sourceKind(w("x", "competitor"))).toBe("Search");
    expect(sourceKind(w("x", "community"))).toBe("Fetch");
  });
  it("never shows a social network as a source: Keenable reads the open web, those are only places to post", () => {
    const social = pickScene({ ...base, watches: [w("li", "site", { target: "https://www.linkedin.com/company/x" }), w("xx", "site", { target: "https://x.com/someone" }), w("ok")] }, now);
    expect(social.sources.map((x) => x.id)).toEqual(["ok"]);
    expect(social.moreSources).toBe(0);
  });
  it("the latest posted video, with where it went", () => {
    const posted = pickScene({ ...base, proposals: [...base.proposals, { ...p("p9", "y", "published", "2026-12-03T11:30:00Z"), published: [{ channel: "linkedin", link: "https://example.com/post" }] }] }, now);
    expect(posted.lastPosted?.id).toBe("p9");
  });
  it("puts a ready video before a newer one still generating", () => {
    const gen = { ...p("p3", "hot", "draft", "2026-12-03T11:55:00Z"), drafts: { tiktok: { text: "", video: { url: null, label: "", state: "rendering" as const } } } };
    expect(pickScene({ ...base, proposals: [gen, p("p2", "older", "draft", "2026-12-03T11:51:00Z")] }, now).pack?.id).toBe("p2");
  });
  it("lists the pages read under each source, newest first, at most two", () => {
    const many = pickScene({ ...base, activity: ["x", "y", "z", "y"].map((n, i) => ({ id: `e${i}`, agent: "Watcher", action: "", kind: "read", note: "", sourceUrl: `https://d.com/${n}`, at: `2026-12-03T11:5${i}:00Z` }) as ActivityEvent) }, now);
    expect(many.pages.d).toEqual(["https://d.com/y", "https://d.com/z"]);
  });
  it("counts the distinct pages the agents read", () => expect(s.pagesRead).toBe(1));
  it("with nothing waiting, falls back to the best trend and no video", () => {
    const e = pickScene({ ...base, proposals: [] }, now);
    expect(e.trend?.id).toBe("hot");
    expect(e.pack).toBeNull();
  });
});
