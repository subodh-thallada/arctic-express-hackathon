import { describe, expect, it } from "vitest";
import { fromLabel, monitorStatus } from "./monitorCard";

describe("a Monitor card's status", () => {
  it("says ready before a run, with nothing checked yet", () => {
    expect(monitorStatus({ line: "ready · starts with the run", fired: false }, true)).toEqual({ pill: "Ready", fired: false, under: "starts with the run" });
  });
  it("says watching after a quiet check, with the time of that check", () => {
    expect(monitorStatus({ line: "last check 17:47 · nothing new", fired: false }, false)).toEqual({ pill: "Watching", fired: false, under: "every 15 min · last check 17:47" });
  });
  it("says fired with its time, and what was seen underneath", () => {
    expect(monitorStatus({ line: "fired 17:46 · new post", fired: true }, false)).toEqual({ pill: "Fired 17:46", fired: true, under: "every 15 min · new post" });
  });
  it("says starting before the first check", () => {
    expect(monitorStatus({ line: "starting", fired: false }, false)).toEqual({ pill: "Starting", fired: false, under: "every 15 min" });
  });
});

describe("where a Monitor came from", () => {
  it("names the Intelligence row by its label alone", () => {
    expect(fromLabel("Talked about now: Google search API shutdown")).toBe("Talked about now");
  });
  it("keeps a row that has no label as it is", () => expect(fromLabel("Developers with site search")).toBe("Developers with site search"));
});
