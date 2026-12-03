import { describe, expect, it } from "vitest";
import { LIBRARY, RUN_CLIP } from "@/lib/library";
import type { ActivityEvent, Proposal } from "@/lib/api";
import { libraryClips } from "./library";

const posted = { id: "p-x", trendId: "t-x", title: "Google Custom Search API ends January 1", status: "published", createdAt: "2026-12-03T15:00:00Z", published: [{ channel: "linkedin", link: null }, { channel: "instagram", link: null }] } as unknown as Proposal;
const judged = { id: "e1", kind: "decision_opened", trendId: "t-x", score: 87 } as unknown as ActivityEvent;

describe("libraryClips", () => {
  it("is the earlier runs alone before anything is posted", () => {
    expect(libraryClips([], [])).toEqual(LIBRARY);
  });
  it("puts the run's posted video first, with its trend, score, day and channels", () => {
    const [first, ...rest] = libraryClips([posted], [judged]);
    expect(first).toMatchObject({ src: RUN_CLIP.src, trend: posted.title, score: 87, date: "2026-12-03", channels: ["linkedin", "instagram"] });
    expect(rest).toEqual(LIBRARY);
  });
  it("leaves out a video that was not posted", () => {
    expect(libraryClips([{ ...posted, status: "draft" }], [judged])).toEqual(LIBRARY);
  });
});
