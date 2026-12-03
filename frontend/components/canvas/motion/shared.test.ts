import { describe, expect, it } from "vitest";
import { travelFrom } from "./shared";

const box = (left: number, top: number, width: number, height: number) => ({ left, top, width, height });

describe("a thing that turns up in a new place", () => {
  it("starts where it was last seen and at the size it had there", () => {
    expect(travelFrom(box(100, 200, 44, 78), box(300, 260, 88, 156), 1)).toEqual({ x: -200, y: -60, scale: 0.5 });
  });

  it("measures the way in the canvas's own units when the canvas is zoomed", () => {
    expect(travelFrom(box(100, 200, 88, 156), box(300, 260, 88, 156), 2)).toEqual({ x: -100, y: -30, scale: 1 });
  });

  it("does not move for a place it already holds, or one a pixel or two away", () => {
    expect(travelFrom(box(100, 200, 44, 78), box(101, 201, 44, 78), 1)).toBeNull();
  });

  it("does not move from or to a place with no size", () => {
    expect(travelFrom(box(0, 0, 0, 0), box(300, 260, 88, 156), 1)).toBeNull();
    expect(travelFrom(box(100, 200, 44, 78), box(300, 260, 0, 0), 1)).toBeNull();
  });
});
