import { describe, expect, it } from "vitest";
import { engagementTotal, parseCount, parseEngagement, viralScore } from "../src/agency/virality";

describe("parseCount", () => {
  it("reads plain, comma, and suffixed numbers", () => {
    expect(parseCount("42")).toBe(42);
    expect(parseCount("12,345")).toBe(12345);
    expect(parseCount("1.2K")).toBe(1200);
    expect(parseCount("3.4m")).toBe(3_400_000);
    expect(parseCount("2B")).toBe(2_000_000_000);
  });
  it("returns undefined on junk", () => {
    expect(parseCount("abc")).toBeUndefined();
  });
});

describe("parseEngagement", () => {
  it("reads LinkedIn-style counts", () => {
    const e = parseEngagement("Founder story • 1,204 reactions · 87 comments · 15 reposts");
    expect(e).toEqual({ likes: 1204, comments: 87, shares: 15 });
  });
  it("reads views and likes on video platforms", () => {
    const e = parseEngagement("This reel has 2.3M views and 120K likes");
    expect(e.views).toBe(2_300_000);
    expect(e.likes).toBe(120_000);
  });
  it("reads HN points and Reddit upvotes as score", () => {
    expect(parseEngagement("512 points by pg 3 hours ago | 210 comments")).toEqual({ score: 512, comments: 210 });
    expect(parseEngagement("4.1k upvotes")).toEqual({ score: 4100 });
  });
  it("keeps the largest value when a metric repeats", () => {
    expect(parseEngagement("10 likes ... 1,500 likes").likes).toBe(1500);
  });
  it("returns an empty object when nothing matches", () => {
    expect(parseEngagement("no numbers about engagement here")).toEqual({});
  });
});

describe("viralScore", () => {
  const now = new Date("2026-12-03T12:00:00Z");
  it("ranks a fresh high-engagement post above an old one", () => {
    const fresh = viralScore({ engagement: { likes: 20_000, comments: 900, shares: 400 }, publishedAt: "2026-12-03T06:00:00Z" }, now);
    const old = viralScore({ engagement: { likes: 20_000, comments: 900, shares: 400 }, publishedAt: "2026-11-20T06:00:00Z" }, now);
    expect(fresh).toBeGreaterThan(old);
    expect(fresh).toBeGreaterThan(0.55);
  });
  it("keeps posts with unknown engagement under the default viral threshold", () => {
    expect(viralScore({ publishedAt: "2026-12-03T11:00:00Z" }, now)).toBeLessThan(0.55);
  });
  it("is bounded to [0, 1]", () => {
    const s = viralScore({ engagement: { views: 1e12, likes: 1e10 }, publishedAt: "2026-12-03T11:59:00Z" }, now);
    expect(s).toBeLessThanOrEqual(1);
    expect(s).toBeGreaterThanOrEqual(0);
  });
  it("treats a stored null engagement as none", () => {
    expect(engagementTotal(null)).toBe(0);
    expect(viralScore({ engagement: null, publishedAt: "2026-12-03T11:00:00Z" }, now)).toBeLessThan(0.55);
  });
  it("weights comments and shares above likes", () => {
    expect(engagementTotal({ comments: 100 })).toBeGreaterThan(engagementTotal({ likes: 100 }));
    expect(engagementTotal({ shares: 100 })).toBeGreaterThan(engagementTotal({ comments: 100 }));
  });
});
