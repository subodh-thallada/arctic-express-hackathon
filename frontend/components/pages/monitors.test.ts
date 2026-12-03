import { describe, expect, it } from "vitest";
import { plainTarget, previewWatches, sourceRow } from "./monitors";

describe("plainTarget", () => {
  it("drops the scheme, www and a trailing slash from a page", () => {
    expect(plainTarget({ kind: "community", target: "https://www.reddit.com/r/webdev/" })).toBe("reddit.com/r/webdev");
  });
  it("quotes a topic as the words it searches", () => {
    expect(plainTarget({ kind: "topic", target: "Google Custom Search API shutdown" })).toBe("“Google Custom Search API shutdown”");
  });
});

describe("sourceRow", () => {
  it("names the Intelligence row the Monitor came from", () => {
    expect(sourceRow({ from: "k-f-team" }, [{ id: "k-f-team", text: "Talked about now: Google search API shutdown" }])).toBe("Talked about now: Google search API shutdown");
  });
  it("is empty when the Monitor was added by hand", () => {
    expect(sourceRow({}, [])).toBeUndefined();
  });
});

describe("previewWatches", () => {
  it("is the demo's three Monitors, each with a trend and a starting heat, hottest first", () => {
    const ws = previewWatches();
    expect(ws.map((w) => w.id)).toEqual(["m-google", "m-hn", "m-webdev"]);
    expect(ws.every((w) => w.trend && typeof w.heat === "number")).toBe(true);
    expect(ws[0].heat).toBeGreaterThan(ws[1].heat!);
  });
});
