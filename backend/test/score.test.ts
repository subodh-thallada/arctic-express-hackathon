import { describe, expect, it } from "vitest";
import { oneLine, skeletonLines } from "../src/agency/scan";
import { decide, scoreParts, totalOf } from "../src/agency/score";

const now = new Date("2026-12-03T12:00:00Z");
const hoursAgo = (h: number) => now.getTime() - h * 3.6e6;

describe("scoreParts (product.md: sources 40, recency 30, movement 20, fit 10)", () => {
  it("gives 10 per independent site, capped at 40", () => {
    expect(scoreParts({ hosts: 1, newestAt: null, hostsGained: 0, engagementGrew: false, viral: 0, fit: null }, now).sources).toBe(10);
    expect(scoreParts({ hosts: 7, newestAt: null, hostsGained: 0, engagementGrew: false, viral: 0, fit: null }, now).sources).toBe(40);
  });
  it("decays recency linearly to zero over a week", () => {
    const p = (h: number) => scoreParts({ hosts: 1, newestAt: hoursAgo(h), hostsGained: 0, engagementGrew: false, viral: 0, fit: null }, now).recency;
    expect(p(0)).toBe(30);
    expect(p(84)).toBe(15);
    expect(p(200)).toBe(0);
  });
  it("counts movement between readings: new sites, growing engagement, engagement speed", () => {
    const base = { hosts: 2, newestAt: null, fit: null };
    expect(scoreParts({ ...base, hostsGained: 1, engagementGrew: false, viral: 0 }, now).movement).toBe(10);
    expect(scoreParts({ ...base, hostsGained: 0, engagementGrew: true, viral: 0 }, now).movement).toBe(10);
    expect(scoreParts({ ...base, hostsGained: 0, engagementGrew: false, viral: 0.8 }, now).movement).toBe(8);
    expect(scoreParts({ ...base, hostsGained: 3, engagementGrew: true, viral: 1 }, now).movement).toBe(20);
  });
  it("scales fit to 10 and gives 0 before it is judged", () => {
    expect(scoreParts({ hosts: 1, newestAt: null, hostsGained: 0, engagementGrew: false, viral: 0, fit: 0.74 }, now).fit).toBe(7);
    expect(scoreParts({ hosts: 1, newestAt: null, hostsGained: 0, engagementGrew: false, viral: 0, fit: null }, now).fit).toBe(0);
  });
  it("totals to at most 100", () => {
    const p = scoreParts({ hosts: 9, newestAt: hoursAgo(0), hostsGained: 5, engagementGrew: true, viral: 1, fit: 1 }, now);
    expect(totalOf(p)).toBe(100);
  });
});

describe("decide (under 50 declined, 50 and over proposed, 80 and over act now)", () => {
  const parts = (sources: number, recency: number, movement: number, fit: number) => ({ sources, recency, movement, fit });

  it("proposes at 50 and marks act-now at 80", () => {
    expect(decide(parts(30, 15, 0, 5), { fitKnown: true, hosts: 3, ageHours: 84 })).toMatchObject({ status: "proposed", actNow: false });
    expect(decide(parts(40, 30, 0, 10), { fitKnown: true, hosts: 4, ageHours: 1 })).toMatchObject({ status: "proposed", actNow: true });
  });
  it("keeps watching while the fit is unknown and the trend could still reach 50", () => {
    expect(decide(parts(30, 15, 0, 0), { fitKnown: false, hosts: 3, ageHours: 84 }).status).toBe("watching");
  });
  it("never proposes before the fit is judged, however high the rest scores", () => {
    expect(decide(parts(40, 30, 0, 0), { fitKnown: false, hosts: 4, ageHours: 1 }).status).toBe("watching");
  });
  it("declines with the weakest reason in plain words", () => {
    expect(decide(parts(10, 25, 0, 5), { fitKnown: true, hosts: 1, ageHours: 10 })).toMatchObject({ status: "refused", reason: "One source only" });
    expect(decide(parts(30, 0, 0, 8), { fitKnown: true, hosts: 3, ageHours: 200 }).reason).toMatch(/^Too old/);
    expect(decide(parts(30, 15, 0, 2), { fitKnown: true, hosts: 3, ageHours: 84, fitReason: "Nothing to say about it" }).reason).toBe(
      "Off brand: Nothing to say about it",
    );
  });
  it("counts a format's viral posts as its sources and says so when only one uses it", () => {
    expect(decide(parts(10, 20, 6, 8), { fitKnown: true, hosts: 1, ageHours: 4, unit: "post" }).reason).toBe("Only one viral post uses it so far");
    expect(decide(parts(30, 28, 8, 8), { fitKnown: true, hosts: 3, ageHours: 4, unit: "post" }).status).toBe("proposed");
  });
  it("judges a competitor post by its movement, not by its single source", () => {
    expect(decide(parts(10, 25, 2, 8), { fitKnown: true, hosts: 1, ageHours: 10, kind: "competitor" }).reason).toBe("Not taking off yet");
  });
  it("declines without asking for the fit when even a perfect fit cannot reach 50", () => {
    expect(decide(parts(10, 20, 0, 0), { fitKnown: false, hosts: 1, ageHours: 40 }).status).toBe("refused");
  });
});

describe("oneLine", () => {
  it("keeps the analyst's first sentence and drops the angle", () => {
    expect(oneLine("This is M&A news about another company. Riding it reads as opportunistic. Angle: skip it.")).toBe("This is M&A news about another company.");
    expect(oneLine("No sentence end here Angle: x")).toBe("No sentence end here");
    expect(oneLine(undefined)).toBeUndefined();
  });
});

describe("skeletonLines", () => {
  it("accepts a list or the one string the model sometimes returns", () => {
    expect(skeletonLines(["Line 1: a claim", " Line 2: proof "])).toEqual(["Line 1: a claim", "Line 2: proof"]);
    expect(skeletonLines("1. Hook in five words 2. The turn 3. One question")).toEqual(["Hook in five words", "The turn", "One question"]);
    expect(skeletonLines(undefined)).toEqual([]);
  });
});
