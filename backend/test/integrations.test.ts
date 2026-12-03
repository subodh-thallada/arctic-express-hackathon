import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { checkPackage, normalizePackage } from "../src/agency/create";
import { captionFor, hashtags } from "../src/agency/distribute";
import { normalizeWebsite } from "../src/agency/onboard";
import { verifyWebhook as verifyCreem } from "../src/integrations/creem";
import { verifyMonitorWebhook } from "../src/integrations/keenable";
import { extractJson } from "../src/integrations/llm";
import { intentUrl } from "../src/integrations/publish";
import { parseGoogleTrendsRss } from "../src/integrations/sources";
import type { Proposal } from "../src/types";

describe("Standard Webhooks verification (Keenable Monitors, Higgsfield)", () => {
  const secretBytes = crypto.randomBytes(24);
  const secret = `whsec_${secretBytes.toString("base64")}`;
  const body = JSON.stringify({ id: "evt_1", type: "monitor.result.found" });
  const ts = "1796300000";
  const sign = (b: string) => crypto.createHmac("sha256", secretBytes).update(`evt_1.${ts}.${b}`).digest("base64");

  it("accepts a correct signature", () => {
    expect(verifyMonitorWebhook(body, { id: "evt_1", timestamp: ts, signature: `v1,${sign(body)}` }, secret, 300, 1796300010)).toBe(true);
  });
  it("accepts when one of several signatures matches", () => {
    expect(verifyMonitorWebhook(body, { id: "evt_1", timestamp: ts, signature: `v1,AAAA v1,${sign(body)}` }, secret, 300, 1796300010)).toBe(true);
  });
  it("rejects a tampered body", () => {
    expect(verifyMonitorWebhook(body + " ", { id: "evt_1", timestamp: ts, signature: `v1,${sign(body)}` }, secret, 300, 1796300010)).toBe(false);
  });
  it("rejects an old timestamp", () => {
    expect(verifyMonitorWebhook(body, { id: "evt_1", timestamp: ts, signature: `v1,${sign(body)}` }, secret, 300, 1796309999)).toBe(false);
  });
  it("rejects missing headers", () => {
    expect(verifyMonitorWebhook(body, { id: "evt_1", timestamp: ts }, secret)).toBe(false);
  });
});

describe("Creem webhook verification", () => {
  it("checks hex HMAC-SHA256 of the raw body", () => {
    const body = '{"id":"evt_1","eventType":"checkout.completed"}';
    const sig = crypto.createHmac("sha256", "s3cret").update(body).digest("hex");
    expect(verifyCreem(body, sig, "s3cret")).toBe(true);
    expect(verifyCreem(body, sig, "other")).toBe(false);
    expect(verifyCreem(body, undefined, "s3cret")).toBe(false);
  });
});

describe("Google Trends RSS", () => {
  const xml = `<rss><channel><item><title>aurora borealis</title><ht:approx_traffic>200K+</ht:approx_traffic><pubDate>Wed, 3 Dec 2026 08:00:00 -0800</pubDate>
<ht:news_item><ht:news_item_title>Northern lights visible tonight &amp; tomorrow</ht:news_item_title><ht:news_item_url>https://news.example.com/aurora</ht:news_item_url></ht:news_item></item>
<item><title>snow day</title><ht:approx_traffic>50K+</ht:approx_traffic></item></channel></rss>`;
  it("reads title, traffic, date and the first news link", () => {
    const items = parseGoogleTrendsRss(xml);
    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({
      title: "aurora borealis",
      url: "https://news.example.com/aurora",
      score: 200,
      publishedAt: "2026-12-03T16:00:00.000Z",
      source: "google_trends",
    });
    expect(items[0].snippet).toContain("Northern lights visible tonight & tomorrow");
    expect(items[1].url).toBe("https://trends.google.com/trends/explore?q=snow%20day");
  });
});

describe("share links", () => {
  it("prefills the X composer", () => {
    const u = new URL(intentUrl("x", "Hello & welcome", "https://a.co")!);
    expect(u.origin + u.pathname).toBe("https://x.com/intent/tweet");
    expect(u.searchParams.get("text")).toBe("Hello & welcome");
    expect(u.searchParams.get("url")).toBe("https://a.co");
  });
  it("prefills LinkedIn and has no link for video-only networks", () => {
    expect(intentUrl("linkedin", "Hi there")).toBe("https://www.linkedin.com/feed/?shareActive=true&text=Hi%20there");
    expect(intentUrl("tiktok", "x")).toBeUndefined();
  });
});

describe("content package validation", () => {
  const ok = {
    angle: "a",
    hook: "h",
    video: { prompt: "p", durationSeconds: 5, aspectRatio: "9:16" },
    imagePrompt: "i",
    x: { post: "short", thread: ["one", "two"] },
    linkedin: { text: "t" },
  };
  it("accepts a complete package", () => expect(checkPackage(ok, ["x", "linkedin"])).toBeNull());
  it("asks for missing channels", () => expect(checkPackage(ok, ["x", "tiktok"])).toMatch(/tiktok/));
  it("enforces X length", () => expect(checkPackage({ ...ok, x: { post: "a".repeat(281), thread: [] } }, ["x"])).toMatch(/280/));
  it("needs a hook", () => expect(checkPackage({ ...ok, hook: " " }, [])).toMatch(/hook/));
  it("accepts a missing video block when the image prompt can stand in", () => {
    expect(checkPackage({ ...ok, video: undefined }, ["x"])).toBeNull();
  });
});

describe("normalizePackage", () => {
  it("fills video settings from the image prompt and clamps duration", () => {
    const n = normalizePackage({ hook: "h", imagePrompt: "a lake at dawn", video: { prompt: "", durationSeconds: 40 } });
    expect(n.video).toEqual({ prompt: "a lake at dawn", aspectRatio: "9:16", durationSeconds: 15 });
  });
  it("keeps a valid video block", () => {
    const v = { prompt: "p", aspectRatio: "16:9", durationSeconds: 6 };
    expect(normalizePackage({ hook: "h", imagePrompt: "i", video: v }).video).toEqual(v);
  });
});

describe("captions per network", () => {
  const p = {
    content: {
      hook: "Hook",
      instagram: { caption: "Cap", hashtags: ["growth", "#ai"], reel: [] },
      youtube: { title: "Title", description: "Desc", shortScript: [] },
    },
  } as unknown as Proposal;
  it("adds hashtags once and falls back to the hook", () => {
    expect(captionFor(p, "instagram").text).toBe("Cap\n\n#growth #ai");
    expect(captionFor(p, "youtube")).toEqual({ text: "Desc", title: "Title" });
    expect(captionFor(p, "linkedin").text).toBe("Hook");
  });
});

describe("hashtags", () => {
  it("joins multi-word tags, drops duplicates and stray marks", () => {
    expect(hashtags(["ML Engineering", "#ai", "ai", "dev-tok", ""])).toBe("\n\n#MLEngineering #ai #devtok");
    expect(hashtags([])).toBe("");
  });
});

describe("helpers", () => {
  it("normalizes websites", () => {
    expect(normalizeWebsite("linear.app")).toBe("https://linear.app");
    expect(normalizeWebsite("https://www.notion.so/product")).toBe("https://www.notion.so/product");
    expect(() => normalizeWebsite("localhost")).toThrow();
  });
  it("extracts JSON from fenced text", () => {
    expect(extractJson('Sure:\n```json\n{"a":1}\n```')).toEqual({ a: 1 });
    expect(extractJson("no json")).toBeUndefined();
  });
});
