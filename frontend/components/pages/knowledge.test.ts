import { describe, expect, it } from "vitest";
import { knowledgeMap, SIZE } from "./knowledge";

describe("knowledgeMap", () => {
  it("counts every leaf and every source or tool it knows", () => {
    const m = knowledgeMap(false);
    const leaves = m.nodes.reduce((n, x) => n + (x.leaves?.length ?? 0), 0);
    expect(m.things).toBe(leaves + m.nodes.filter((x) => !x.hub && !x.leaves).length);
    expect(m.runs).toBe(4);
  });
  it("adds the run's video and one learning once the run is posted", () => {
    const before = knowledgeMap(false), after = knowledgeMap(true);
    expect(after.things).toBe(before.things + 2);
    expect(after.runs).toBe(5);
    expect(after.nodes.flatMap((n) => (n.leaves ?? []).filter((l) => l.fresh).map(() => n.id))).toEqual(["videos", "learnings"]);
  });
  it("keeps every node inside the map and every edge between real nodes", () => {
    const m = knowledgeMap(true);
    const ids = new Set(m.nodes.map((n) => n.id));
    for (const e of m.edges) expect(ids.has(e.from) && ids.has(e.to)).toBe(true);
    for (const n of m.nodes) {
      expect(n.x).toBeGreaterThan(0); expect(n.x).toBeLessThan(SIZE.w);
      expect(n.y).toBeGreaterThan(0); expect(n.y).toBeLessThan(SIZE.h);
    }
  });
});
