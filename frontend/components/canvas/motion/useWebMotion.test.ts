import { describe, expect, it } from "vitest";
import { DRAG_START, dragStarted, heldAt } from "./useWebMotion";

describe("a press on a node", () => {
  it("stays a click until it has moved past the threshold", () => {
    expect(dragStarted({ x: 10, y: 10 }, { x: 10 + DRAG_START, y: 10 })).toBe(false);
    expect(dragStarted({ x: 10, y: 10 }, { x: 13, y: 13 })).toBe(true);
  });

  it("carries the node by as far as the pointer moved in the world, whatever the zoom", () => {
    const camera = { x: 40, y: -20, scale: 2 };
    expect(heldAt({ x: 100, y: 50 }, { x: 200, y: 200 }, { x: 320, y: 180 }, camera)).toEqual({ x: 160, y: 40 });
  });
});
