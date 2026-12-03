import { describe, expect, it } from "vitest";
import { knowledgeGraph, SIZE } from "./knowledge";

describe("knowledgeGraph", () => {
  it("counts what it knows from the nodes it draws", () => {
    const g = knowledgeGraph(false);
    expect(g.things).toBe(g.nodes.filter((n) => n.group).length);
    expect(g.runs).toBe(4);
  });
  it("adds the run's video and one learning once the run is posted", () => {
    const before = knowledgeGraph(false), after = knowledgeGraph(true);
    expect(after.things).toBe(before.things + 2);
    expect(after.runs).toBe(5);
    expect(after.nodes.filter((n) => n.fresh).map((n) => n.group)).toEqual(["videos", "learnings"]);
  });
  it("draws the same picture every time, inside the page, every edge between real nodes", () => {
    const g = knowledgeGraph(true);
    expect(knowledgeGraph(true)).toEqual(g);
    const ids = new Set([g.centre.id, ...g.nodes.map((n) => n.id)]);
    for (const e of g.edges) expect(ids.has(e.from) && ids.has(e.to)).toBe(true);
    for (const n of g.nodes) {
      expect(n.x).toBeGreaterThanOrEqual(0); expect(n.x).toBeLessThanOrEqual(SIZE.w);
      expect(n.y).toBeGreaterThanOrEqual(0); expect(n.y).toBeLessThanOrEqual(SIZE.h);
    }
  });
});
