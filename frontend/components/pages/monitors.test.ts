import { describe, expect, it } from "vitest";
import { plainTarget, sourceRow } from "./monitors";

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
