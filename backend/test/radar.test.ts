/** Radar parsers against real pages saved 2026-12-03, and the video request shapes against Higgsfield's schemas. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { NEGATIVE_PROMPT, outputUrl, videoBody } from "../src/integrations/higgsfield";
import { parseGetDayTrends, parseKworb, parseTokchart, parseVolume } from "../src/integrations/radar";

const fixture = (name: string) => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8");

describe("radar parsers", () => {
  it("reads volumes like the pages print them", () => {
    expect(parseVolume("30.2K tweets")).toBe(30_200);
    expect(parseVolume("1,247,226")).toBe(1_247_226);
    expect(parseVolume("2.1M")).toBe(2_100_000);
    expect(parseVolume(undefined)).toBeUndefined();
  });

  it("reads X trending topics with rank, volume and link from getdaytrends", () => {
    const items = parseGetDayTrends(fixture("getdaytrends-us.html"));
    expect(items.length).toBeGreaterThanOrEqual(5);
    expect(items[0]).toMatchObject({ title: "Good Thursday", rank: 1, volume: 30_200, url: "https://getdaytrends.com/united-states/trend/Good%20Thursday/" });
    expect(items.find((i) => i.title === "Jungkook")?.volume).toBe(407_700);
    expect(new Set(items.map((i) => i.title)).size).toBe(items.length);
  });

  it("reads TikTok sounds with their 14-day growth from tokchart", () => {
    const items = parseTokchart(fixture("tokchart.html"));
    expect(items.length).toBeGreaterThanOrEqual(3);
    expect(items[0].url).toMatch(/^https:\/\/tokchart\.com\/sounds\//);
    expect(items[0].title).toBe("boom clap");
    expect(items[0].volume).toBe(1_247_226);
    expect(items[0].snippet).toContain("192,300 videos on 20 Nov");
  });

  it("reads YouTube trending videos from kworb", () => {
    const items = parseKworb(fixture("kworb-us.html"));
    expect(items.length).toBeGreaterThanOrEqual(3);
    expect(items[0].url).toMatch(/^https:\/\/(youtu\.be\/|www\.youtube\.com\/watch\?v=)/);
    expect(items[0].rank).toBe(1);
    expect(items[0].snippet).toContain("new today");
  });
});

describe("video request shapes", () => {
  it("sends Wan 3.0 only the fields its schema takes, at the clip length asked", () => {
    expect(videoBody("alibaba/wan-3.0/text-to-video", "p", "9:16", 4)).toEqual({
      prompt: "p",
      duration: 4,
      resolution: expect.any(String),
      aspect_ratio: "9:16",
      generate_audio: false,
    });
  });
  it("keeps Seedance at its 4 s minimum and PixVerse with the content-rule negative prompt", () => {
    expect(videoBody("bytedance/seedance-2.0/text-to-video", "p", "9:16", 2).duration).toBe(4);
    expect(videoBody("pixverse/v6/text-to-video", "p", "9:16", 4).negative_prompt).toBe(NEGATIVE_PROMPT);
  });
  it("reads the clip URL from a real completed status and from a webhook payload", () => {
    const status = JSON.parse(fixture("higgsfield-status-completed.json"));
    expect(outputUrl(status)).toMatch(/^https:\/\/.+\.mp4$/);
    expect(outputUrl({ payload: { video: { url: "https://x/v.mp4" } } })).toBe("https://x/v.mp4");
  });
});
