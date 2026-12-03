import { describe, expect, it } from "vitest";
import { CELL, COLUMNS, cellOf, layoutGrid, placeAll, snap, wiresFor, xyOf } from "./grid";

const scene = {
  sources: ["a", "b", "c"],
  moreSources: 4,
  trend: "hot",
  declined: "no",
  pack: "p1",
  file: "d1",
  learned: true,
};

describe("layoutGrid", () => {
  const items = layoutGrid(scene);
  const at = (id: string) => items.find((i) => i.id === id)!;

  it("has four columns in order: company, watching, trend, video", () =>
    expect(COLUMNS.map((c) => c.id)).toEqual(["company", "watching", "trend", "video"]));

  it("puts each card in its column, top down", () => {
    expect(at("company")).toMatchObject({ col: 0, row: 0 });
    expect(at("file:d1")).toMatchObject({ col: 0, row: 2 }); // the company card takes two rows
    expect(at("learned")).toMatchObject({ col: 0, row: 3 });
    expect(["source:a", "source:b", "source:c", "more"].map((id) => at(id).row)).toEqual([0, 1, 2, 3]);
    expect(at("trend:hot")).toMatchObject({ col: 2, row: 0 });
    expect(at("declined:no")).toMatchObject({ col: 2, row: 1 });
    expect(at("pack:p1")).toMatchObject({ col: 3, row: 0 });
    expect(at("past")).toMatchObject({ col: 3, row: 2 }); // the video card takes two rows
  });

  it("leaves out what is not there", () => {
    const few = layoutGrid({ ...scene, moreSources: 0, declined: null, pack: null, file: null, learned: false });
    expect(few.map((i) => i.id)).toEqual(["company", "source:a", "source:b", "source:c", "trend:hot", "past"]);
  });
});

describe("snap and positions", () => {
  it("maps cells to pixels and back", () => {
    expect(xyOf({ col: 2, row: 1 })).toEqual({ x: 2 * CELL.x, y: CELL.y });
    expect(cellOf({ x: 2 * CELL.x + 30, y: CELL.y - 30 })).toEqual({ col: 2, row: 1 });
  });
  it("snaps a dropped card to the nearest cell, never off the grid", () => {
    expect(snap({ x: CELL.x * 1.4, y: CELL.y * 2.6 })).toEqual({ x: CELL.x, y: CELL.y * 3 });
    expect(snap({ x: -500, y: -40 })).toEqual({ x: 0, y: 0 });
  });
  it("a card moved onto a taken cell takes the next free row in that column", () => {
    const placed = placeAll(layoutGrid(scene), { "source:c": { col: 0, row: 0 } });
    const cells = placed.map((p) => `${p.col}:${p.row}`);
    expect(new Set(cells).size).toBe(cells.length);
    expect(placed.find((p) => p.id === "source:c")).toMatchObject({ col: 0, row: 4 });
  });
});

describe("wiresFor", () => {
  it("connects company to sources, sources to the trend, trend to video, video to past", () => {
    const w = wiresFor(layoutGrid(scene)).map((e) => `${e.from}>${e.to}`);
    expect(w).toEqual(expect.arrayContaining([
      "company>source:a", "source:a>trend:hot", "trend:hot>pack:p1", "pack:p1>past", "file:d1>company", "learned>company", "trend:hot>declined:no",
    ]));
  });
});
