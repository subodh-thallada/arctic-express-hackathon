import { describe, expect, it } from "vitest";
import { crawlPool, nextGap } from "./crawl";

describe("crawl", () => {
  const pool = crawlPool("creem.io", ["Paddle", "Lemon Squeezy"], ["merchant of record", "agent checkout"]);
  it("makes 320 lines that hardly repeat", () => {
    expect(pool).toHaveLength(320);
    expect(new Set(pool.map((l) => `${l.method} ${l.target} ${l.result}`)).size).toBeGreaterThan(300);
  });
  it("reads the company and its competitors", () => {
    expect(pool.some((l) => l.target.startsWith("creem.io"))).toBe(true);
    expect(pool.some((l) => l.target.startsWith("lemonsqueezy.com"))).toBe(true);
  });
  it("paces 45-90 ms with bursts, or 600 ms with reduced motion", () => {
    for (let i = 0; i < 50; i++) expect(nextGap(i, false) === 0 || (nextGap(i, false) >= 45 && nextGap(i, false) <= 90)).toBe(true);
    expect(nextGap(3, true)).toBe(600);
  });
});
