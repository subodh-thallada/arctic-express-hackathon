import { describe, expect, it } from "vitest";
import { evaluateTopic, groupByTopic } from "../src/agency/detect";
import type { Signal } from "../src/types";

const now = new Date("2026-12-03T12:00:00Z");
let n = 0;
function sig(p: Partial<Signal>): Signal {
  n++;
  return {
    id: `s${n}`,
    brandId: "b1",
    kind: "trend",
    source: "keenable_search",
    platform: "web",
    url: `https://example${n}.com/a`,
    host: `example${n}.com`,
    title: "t",
    snippet: "",
    observedAt: "2026-12-03T10:00:00Z",
    ...p,
  };
}

describe("groupByTopic", () => {
  it("groups by topic label and skips unlabelled signals", () => {
    const g = groupByTopic([sig({ topic: "a" }), sig({ topic: "a" }), sig({ topic: "b" }), sig({})]);
    expect(g.get("a")?.length).toBe(2);
    expect(g.get("b")?.length).toBe(1);
    expect(g.size).toBe(2);
  });
});

describe("evaluateTopic", () => {
  const opts = { minSources: 3, windowHours: 96, viralThreshold: 0.55 };

  it("confirms a topic reported by three independent hosts inside the window", () => {
    const r = evaluateTopic([sig({ host: "tokchart.com" }), sig({ host: "virlo.ai" }), sig({ host: "tiktok.com", platform: "tiktok" })], now, opts);
    expect(r.status).toBe("confirmed");
    expect(r.hosts.sort()).toEqual(["tiktok.com", "tokchart.com", "virlo.ai"]);
    expect(r.platforms).toContain("tiktok");
  });

  it("counts the same host once", () => {
    const r = evaluateTopic([sig({ host: "a.com" }), sig({ host: "a.com" }), sig({ host: "b.com" })], now, opts);
    expect(r.status).toBe("emerging");
    expect(r.hosts.length).toBe(2);
  });

  it("ignores signals older than the window", () => {
    const old = "2026-11-20T00:00:00Z";
    const r = evaluateTopic([sig({ host: "a.com" }), sig({ host: "b.com" }), sig({ host: "c.com", publishedAt: old, observedAt: old })], now, opts);
    expect(r.status).toBe("emerging");
    expect(r.signals.length).toBe(2);
  });

  it("confirms two hosts when one post is already viral", () => {
    const r = evaluateTopic([sig({ host: "a.com", viralScore: 0.8 }), sig({ host: "b.com" })], now, opts);
    expect(r.status).toBe("confirmed");
  });

  it("reports velocity as hosts per day over the window", () => {
    const r = evaluateTopic([sig({ host: "a.com" }), sig({ host: "b.com" }), sig({ host: "c.com" }), sig({ host: "d.com" })], now, opts);
    expect(r.velocity).toBeCloseTo(4 / 4, 5);
  });

  it("uses the earliest and latest timestamps for first/last seen", () => {
    const r = evaluateTopic(
      [sig({ host: "a.com", publishedAt: "2026-12-01T00:00:00Z" }), sig({ host: "b.com", publishedAt: "2026-12-03T09:00:00Z" })],
      now,
      opts,
    );
    expect(r.firstSeen).toBe("2026-12-01T00:00:00.000Z");
    expect(r.lastSeen).toBe("2026-12-03T09:00:00.000Z");
  });
});
