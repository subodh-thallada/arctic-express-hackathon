import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { LIBRARY, RUN_CLIP, shortDate } from "./library";

describe("the Past library", () => {
  it("lists only clips and posters that ship with the app", () => {
    for (const c of [...LIBRARY, RUN_CLIP]) {
      expect(existsSync(join(__dirname, "..", "public", c.src)), c.src).toBe(true);
      expect(existsSync(join(__dirname, "..", "public", c.poster)), c.poster).toBe(true);
    }
  });
  it("is newest first with one id per clip", () => {
    const dates = LIBRARY.map((c) => c.date);
    expect([...dates].sort().reverse()).toEqual(dates);
    expect(new Set(LIBRARY.map((c) => c.id)).size).toBe(LIBRARY.length);
  });
  it("writes a date the short way", () => expect(shortDate("2026-11-27")).toBe("27 Nov"));
});
