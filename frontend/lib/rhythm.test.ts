import { describe, expect, it } from "vitest";
import { nextSlot, rhythmLabel } from "./rhythm";

const now = new Date("2026-12-03T12:00:00"); // a Thursday

describe("nextSlot", () => {
  it("one a day with nothing posted today is open today", () =>
    expect(nextSlot({ count: 1, per: "day" }, [], now)).toEqual({ when: "today", left: 1 }));
  it("one a day already used moves to tomorrow", () =>
    expect(nextSlot({ count: 1, per: "day" }, ["2026-12-03T09:00:00"], now)).toEqual({ when: "tomorrow", left: 0 }));
  it("a post from yesterday does not count today", () =>
    expect(nextSlot({ count: 1, per: "day" }, ["2026-12-02T20:00:00"], now)).toEqual({ when: "today", left: 1 }));
  it("two a day with one used leaves one today", () =>
    expect(nextSlot({ count: 2, per: "day" }, ["2026-12-03T09:00:00"], now)).toEqual({ when: "today", left: 1 }));
  it("one a week used this week moves to next week", () =>
    expect(nextSlot({ count: 1, per: "week" }, ["2026-12-01T10:00:00"], now)).toEqual({ when: "next week", left: 0 }));
  it("one a week unused is this week", () =>
    expect(nextSlot({ count: 1, per: "week" }, ["2026-11-27T10:00:00"], now)).toEqual({ when: "this week", left: 1 }));
});

describe("rhythmLabel", () => {
  it("reads as words", () => {
    expect(rhythmLabel({ count: 1, per: "day" })).toBe("1 video a day");
    expect(rhythmLabel({ count: 3, per: "week" })).toBe("3 videos a week");
  });
});
