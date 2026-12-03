import { describe, expect, it } from "vitest";
import { dropAt, GAP, lay, type Entry } from "./stacks";

const row = (id: string, stack: Entry["stack"], w = 150): Entry => ({ id, stack, kind: "row", w, h: 48 });
const items: Entry[] = [
  row("site", "company", 140), row("file", "company", 170),
  { id: "voice", stack: "intelligence", kind: "chip", w: 80, h: 32 }, { id: "aud", stack: "intelligence", kind: "chip", w: 100, h: 32 },
  row("s1", "monitor"),
  { id: "v1", stack: "generation", kind: "ready", w: 176, h: 268 }, { id: "v2", stack: "generation", kind: "tile", w: 80, h: 144 },
  row("li", "distribution"), { id: "past", stack: "distribution", kind: "past", w: 132, h: 116 },
];
const labels = { company: 80, intelligence: 110, monitor: 80, generation: 160, distribution: 120 };

describe("the five stacks", () => {
  const l = lay(items, {}, labels);
  const st = (id: string) => l.stacks.find((s) => s.id === id)!;
  it("put a label on top and the items under it, one gap apart, rows as wide as the widest", () => {
    expect(l.at.site).toMatchObject({ x: 0, y: 32, w: 170 });
    expect(l.at.file).toMatchObject({ y: 32 + 48 + 8, w: 170 });
    expect(st("company").w).toBe(170);
  });
  it("keep chips their own width, the first one level with the first row", () => {
    expect(l.at.voice).toMatchObject({ y: 40, w: 80 });
    expect(l.at.aud.y).toBe(32 + 48 + 8);
  });
  it("set the video tiles side by side", () => {
    expect(l.at.v2.x - l.at.v1.x).toBe(176 + 8);
    expect(l.at.v2.y).toBe(l.at.v1.y);
  });
  it("leave the past pile a little further down", () => expect(l.at.past.y).toBe(32 + 48 + 16));
  it("run left to right with one gap, and join neighbours at the first row's middle", () => {
    expect(st("intelligence").x).toBe(170 + GAP);
    expect(l.wires[0]).toEqual({ from: "company", to: "intelligence", x1: 170, x2: 170 + GAP, y: 56 });
    expect(l.wires).toHaveLength(4);
  });
  it("are as wide as their widest item", () => {
    expect(st("monitor").w).toBe(150);
    expect(st("generation").w).toBe(176 + 8 + 80);
  });
});

describe("moving an item", () => {
  it("lands in the stack under it, at its place there", () => {
    const l = lay(items, {}, labels);
    const mon = l.stacks.find((s) => s.id === "monitor")!;
    expect(dropAt(l, "site", { x: mon.x + 20, y: 20 })).toEqual({ stack: "monitor", index: 0 });
    expect(dropAt(l, "site", { x: mon.x + 20, y: 200 })).toEqual({ stack: "monitor", index: 1 });
    const moved = lay(items, { site: { stack: "monitor", index: 1 } }, labels);
    expect(moved.at.site).toMatchObject({ stack: "monitor", y: 32 + 48 + 8 });
  });
});

describe("gaps", () => {
  it("can differ after each stack, as in the mock", () => {
    const l = lay(items, {}, labels, { company: 56 });
    expect(l.stacks[1].x).toBe(170 + 56);
    expect(l.stacks[2].x - (l.stacks[1].x + l.stacks[1].w)).toBe(GAP);
  });
});
