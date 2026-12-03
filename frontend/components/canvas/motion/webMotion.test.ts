import { describe, expect, it } from "vitest";
import type { KnowledgeWeb, WebNode } from "./web";
import { REST, shownAt, webMotionSettled, webMotionStep, type WebMotionInput, type WebMotionState } from "./webMotion";

const at = (id: string, x: number, y: number): WebNode => ({ id, x, y });
const webOf = (nodes: WebNode[], pairs: [string, string][]): KnowledgeWeb => ({ nodes, links: pairs.map(([from, to]) => ({ from, to })) });
/** a — b — c in a row, and d on its own. */
const row = webOf([at("a", 0, 0), at("b", 100, 0), at("c", 200, 0), at("d", 0, 300)], [["a", "b"], ["b", "c"]]);
const node = (id: string) => row.nodes.find((n) => n.id === id)!;
const run = (state: WebMotionState, input: Omit<WebMotionInput, "web" | "dt">, steps: number, web = row) => {
  let s = state;
  for (let i = 0; i < steps; i += 1) s = webMotionStep(s, { web, dt: 1 / 60, ...input });
  return s;
};
const drag = { id: "a", x: 0, y: -80 };

describe("the web's give", () => {
  it("puts the held node exactly where the pointer holds it", () => {
    const s = webMotionStep(REST, { web: row, held: drag, hover: null, dt: 1 / 60 });
    expect(shownAt(node("a"), s)).toEqual({ x: 0, y: -80 });
    expect(s.offsets.get("a")).toMatchObject({ vx: 0, vy: 0 });
  });

  it("pulls a joined node partway after the drag, one two lines away less, and an unjoined node not at all", () => {
    const s = run(REST, { held: drag, hover: null }, 90);
    const b = shownAt(node("b"), s).y, c = shownAt(node("c"), s).y;
    expect(b).toBeCloseTo(-80 * 0.35, 0);
    expect(c).toBeCloseTo(-80 * 0.12, 0);
    expect(b).toBeLessThan(c);
    expect(shownAt(node("d"), s)).toEqual({ x: 0, y: 300 });
    expect(s.offsets.has("d")).toBe(false);
  });

  it("takes the strongest share when a node is reached along more than one path", () => {
    const loop = webOf([at("a", 0, 0), at("b", 100, 0), at("c", 200, 0)], [["a", "b"], ["b", "c"], ["c", "a"]]);
    const s = run(REST, { held: drag, hover: null }, 90, loop);
    expect(s.offsets.get("c")!.y).toBeCloseTo(-80 * 0.35, 0);
  });

  it("springs everything home and still within about a second of letting go, leaving nothing moving", () => {
    const held = run(REST, { held: drag, hover: null }, 30);
    expect(webMotionSettled(held, drag)).toBe(false);
    const released = run(held, { held: null, hover: null }, 60);
    expect(webMotionSettled(released, null)).toBe(true);
    expect(released.offsets.size).toBe(0);
  });

  it("leans a node's neighbours a few px toward it when pointed at, and leaves the rest", () => {
    const s = run(REST, { held: null, hover: "b" }, 90);
    const a = shownAt(node("a"), s), c = shownAt(node("c"), s);
    expect(a.x).toBeGreaterThan(0);
    expect(a.x).toBeLessThanOrEqual(4.05);
    expect(c.x).toBeLessThan(200);
    expect(c.x).toBeGreaterThanOrEqual(195.95);
    expect(shownAt(node("b"), s)).toEqual({ x: 100, y: 0 });
    expect(shownAt(node("d"), s)).toEqual({ x: 0, y: 300 });
  });

  it("is never settled while a node is held, even one held at home", () => {
    const s = webMotionStep(REST, { web: row, held: { id: "a", x: 0, y: 0 }, hover: null, dt: 1 / 60 });
    expect(webMotionSettled(s, { id: "a", x: 0, y: 0 })).toBe(false);
    expect(webMotionSettled(REST, null)).toBe(true);
  });

  it("steps a web of 300 nodes quickly", () => {
    const nodes = Array.from({ length: 300 }, (_, i) => at(`n${String(i)}`, (i % 20) * 60, Math.floor(i / 20) * 60));
    const pairs = nodes.slice(1).map((n, i): [string, string] => [n.id, `n${String(Math.floor(i / 3))}`]);
    const big = webOf(nodes, pairs);
    let s = run(REST, { held: { id: "n0", x: 40, y: 40 }, hover: null }, 5, big);
    const start = performance.now();
    s = webMotionStep(s, { web: big, held: { id: "n0", x: 50, y: 50 }, hover: null, dt: 1 / 60 });
    expect(performance.now() - start).toBeLessThan(5);
    expect(s.offsets.size).toBeGreaterThan(3);
  });
});
