import { describe, expect, it } from "vitest";
import { climb, drift, history, startHeat } from "./heat";

describe("heat", () => {
  it("starts the firing trend at 62, then 41 and 18", () => expect([0, 1, 2].map((i) => startHeat(i).heat)).toEqual([62, 41, 18]));
  it("drifts without crossing the line at 80", () => {
    expect(drift(76, 2)).toEqual({ heat: 77, direction: "up" });
    expect(drift(41, -2)).toEqual({ heat: 39, direction: "down" });
    expect(drift(6, -2).heat).toBe(5);
  });
  it("draws a history that ends on the heat: up 14, flat, down 9", () => {
    expect(history(startHeat(0))).toEqual([48, 50, 52, 54, 56, 58, 60, 62]);
    expect(new Set(history(startHeat(1)))).toEqual(new Set([41]));
    expect(history(startHeat(2))[0]).toBe(27);
  });
  it("climbs to the decision's score", () => expect(climb(62, 87)).toEqual([67, 72, 77, 82, 87]));
});
