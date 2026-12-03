import { describe, expect, it } from "vitest";
import { sampleScore, sampleScoreParts } from "./score";

const NOW = new Date("2026-12-03T12:00:00Z");
const src = (site: string, date: string | null) => ({ url: `https://${site}/a`, title: site, site, date });

describe("sampleScore", () => {
  it("one fresh source: sources 10 + recency 30 + movement 0 + fit 10", () => {
    expect(sampleScore([src("a.com", "2026-12-02")], NOW)).toBe(50);
  });
  it("three independent fresh sources reach the propose band", () => {
    expect(sampleScore([src("a.com", "2026-12-01"), src("b.com", "2026-11-30"), src("c.com", null)], NOW)).toBe(90);
  });
  it("the same site twice counts once", () => {
    expect(sampleScore([src("a.com", "2026-12-01"), src("a.com", "2026-12-01")], NOW)).toBe(50);
  });
  it("a stale date earns no recency", () => {
    expect(sampleScore([src("a.com", "2026-06-01"), src("b.com", "2026-05-01")], NOW)).toBe(40);
  });
  it("no date at all earns no recency", () => {
    expect(sampleScore([src("a.com", null)], NOW)).toBe(20);
  });
  it("never exceeds 100", () => {
    const many = ["a", "b", "c", "d", "e", "f"].map((s) => src(`${s}.com`, "2026-12-03"));
    expect(sampleScore(many, NOW)).toBe(100);
  });
});

describe("sampleScoreParts", () => {
  it("splits the score into the four parts", () => {
    expect(sampleScoreParts([src("a.com", "2026-11-25"), src("b.com", null)], NOW)).toEqual({ sources: 20, recency: 20, movement: 10, fit: 10 });
  });
  it("no sources scores nothing", () => {
    expect(sampleScoreParts([], NOW)).toEqual({ sources: 0, recency: 0, movement: 0, fit: 0 });
  });
});
