import { describe, expect, it } from "vitest";
import type { Proposal, Trend } from "./api";
import { STAGES, stageOf, stageWord } from "./stages";

const trend = (over: Partial<Trend> = {}): Trend => ({
  id: "t", title: "T", kind: "topic", score: 40, status: "watching", sources: [], updatedAt: "", ...over,
});
const prop = (status: Proposal["status"], over: Partial<Proposal> = {}): Proposal => ({
  id: "p", trendId: "t", title: "T", why: "", score: 90, sources: [], drafts: {}, priceCredits: 1, status, createdAt: "", ...over,
});

describe("stageOf", () => {
  it("a trend under watch is watching", () => expect(stageOf(trend())).toBe("watching"));
  it("proposed before its pack arrives is still watching", () => expect(stageOf(trend({ status: "proposed" }))).toBe("watching"));
  it("a draft pack waits for you", () => expect(stageOf(trend({ status: "proposed" }), prop("draft"))).toBe("waiting"));
  it("accepted is posted", () => expect(stageOf(trend({ status: "proposed" }), prop("accepted"))).toBe("posted"));
  it("published is posted", () => expect(stageOf(trend({ status: "proposed" }), prop("published"))).toBe("posted"));
  it("refused by the agents is declined", () => expect(stageOf(trend({ status: "refused" }))).toBe("declined"));
  it("rejected by you is declined", () => expect(stageOf(trend({ status: "proposed" }), prop("rejected"))).toBe("declined"));
  it("taken down is declined", () => expect(stageOf(trend({ status: "proposed" }), prop("taken_down"))).toBe("declined"));
  it("lists the four stages in order", () => expect(STAGES.map((s) => s.label)).toEqual(["Waiting for you", "Watching", "Posted", "Declined"]));
});

describe("stageWord", () => {
  it("says who declined", () => {
    expect(stageWord(trend({ status: "refused" }))).toBe("Declined by Kairos");
    expect(stageWord(trend({ status: "proposed" }), prop("rejected"))).toBe("Rejected by you");
  });
  it("names the channel it was published to", () =>
    expect(stageWord(trend({ status: "proposed" }), prop("published", { published: [{ channel: "linkedin", link: null }] }))).toBe("Published to LinkedIn"));
});
