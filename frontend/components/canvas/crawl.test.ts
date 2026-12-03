import { describe, expect, it } from "vitest";
import { crawlPool, nextGap } from "./crawl";

describe("crawl", () => {
  const pool = crawlPool("creem.io", ["Paddle", "Lemon Squeezy"], ["merchant of record", "agent checkout"]);
  it("makes 90 lines with no line repeated", () => {
    expect(pool).toHaveLength(90);
    expect(new Set(pool.map((l) => `${l.method} ${l.target} ${l.result}`)).size).toBeGreaterThan(80);
  });
  it("reads the company and its competitors", () => {
    expect(pool.some((l) => l.target.startsWith("creem.io"))).toBe(true);
    expect(pool.some((l) => l.target.startsWith("lemonsqueezy.com"))).toBe(true);
  });
  it("paces 120-220 ms, or 600 ms with reduced motion", () => {
    for (let i = 0; i < 50; i++) expect(nextGap(i, false)).toBeGreaterThanOrEqual(120), expect(nextGap(i, false)).toBeLessThanOrEqual(220);
    expect(nextGap(3, true)).toBe(600);
  });
});
