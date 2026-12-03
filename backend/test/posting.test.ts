/**
 * Posting through LinkedIn's and Meta's own APIs, with both stubbed at fetch: the request shapes their docs ask for,
 * the route a channel takes, waiting for the clip, and never posting one pack twice to one network.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { routeFor } from "../src/agency/distribute";
import { acceptProposal, onMediaOutcome, publishChannel } from "../src/agency/proposals";
import { postToInstagram } from "../src/integrations/instagram";
import { littleText, postToLinkedIn } from "../src/integrations/linkedin";
import { memoryStore, setStore } from "../src/store";
import type { Brand, MediaJob, Proposal } from "../src/types";

interface Call {
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string;
}
let calls: Call[] = [];
let igStatus: string[] = [];
let liVideoStatus: string[] = [];

const json = (d: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(d), { status, headers: { "Content-Type": "application/json", ...headers } });

function stub(url: string, init: RequestInit = {}): Response {
  const headers = Object.fromEntries(new Headers(init.headers).entries());
  const body = init.body instanceof Uint8Array ? `<${init.body.byteLength} bytes>` : String(init.body ?? "");
  calls.push({ method: init.method ?? "GET", url, headers, body });
  const u = new URL(url);
  if (u.host === "cdn.test") return new Response(new Uint8Array(10), { status: 200 });
  if (u.host === "api.linkedin.com") {
    if (u.search === "?action=initializeUpload" && u.pathname === "/rest/videos") {
      return json({
        value: {
          video: "urn:li:video:V1",
          uploadToken: "",
          uploadInstructions: [
            { uploadUrl: "https://upload.linkedin.test/p1", firstByte: 0, lastByte: 5 },
            { uploadUrl: "https://upload.linkedin.test/p2", firstByte: 6, lastByte: 9 },
          ],
        },
      });
    }
    if (u.search === "?action=finalizeUpload") return new Response(null, { status: 200 });
    if (u.pathname.startsWith("/rest/videos/")) return json({ status: liVideoStatus.shift() ?? "AVAILABLE" });
    if (u.pathname === "/rest/images") return json({ value: { uploadUrl: "https://upload.linkedin.test/img", image: "urn:li:image:I1" } });
    if (u.pathname === "/rest/posts") return new Response(null, { status: 201, headers: { "x-restli-id": "urn:li:share:42" } });
  }
  if (u.host === "upload.linkedin.test") return new Response(null, { status: 201, headers: { etag: `etag-${u.pathname.slice(1)}` } });
  if (u.host === "graph.facebook.com") {
    if (u.pathname.endsWith("/media")) return json({ id: "C1" });
    if (u.pathname.endsWith("/C1")) return json({ status_code: igStatus.shift() ?? "FINISHED" });
    if (u.pathname.endsWith("/media_publish")) return json({ id: "M1" });
    if (u.pathname.endsWith("/M1")) return json({ permalink: "https://www.instagram.com/reel/abc/" });
  }
  return json({ message: `unstubbed ${url}` }, 404);
}

beforeAll(() => {
  process.env.PUBLISH_POLL_MS = "0";
  process.env.PUBLISH_POLL_TRIES = "5";
  vi.stubGlobal("fetch", async (input: string | URL | Request, init?: RequestInit) =>
    stub(typeof input === "string" ? input : input instanceof URL ? input.href : input.url, init),
  );
});

afterAll(() => {
  vi.unstubAllGlobals();
  for (const k of ["PUBLISH_POLL_MS", "PUBLISH_POLL_TRIES", "LINKEDIN_ACCESS_TOKEN", "INSTAGRAM_ACCESS_TOKEN", "UPLOAD_POST_API_KEY"]) delete process.env[k];
});

beforeEach(() => {
  calls = [];
  igStatus = [];
  liVideoStatus = [];
  process.env.LINKEDIN_ACCESS_TOKEN = "li-token";
  process.env.INSTAGRAM_ACCESS_TOKEN = "ig-token";
  delete process.env.UPLOAD_POST_API_KEY;
});

describe("LinkedIn little text", () => {
  it("escapes every reserved character so the post is not cut short", () => {
    expect(littleText("Ship it (today) #launch @team [v2] a_b*c~d <x> {y} | \\")).toBe(
      "Ship it \\(today\\) \\#launch \\@team \\[v2\\] a\\_b\\*c\\~d \\<x\\> \\{y\\} \\| \\\\",
    );
  });
});

describe("LinkedIn Posts API", () => {
  it("uploads the clip in its parts, waits until it is available, then posts it", async () => {
    liVideoStatus = ["PROCESSING", "AVAILABLE"];
    const r = await postToLinkedIn({ author: "urn:li:organization:7", text: "Hello (world)", title: "Hook", videoUrl: "https://cdn.test/clip.mp4" });
    expect(r).toEqual({ id: "urn:li:share:42", url: "https://www.linkedin.com/feed/update/urn:li:share:42/" });

    const init = calls.find((c) => c.url.endsWith("/rest/videos?action=initializeUpload"))!;
    expect(init.headers["linkedin-version"]).toBe("202611");
    expect(init.headers["x-restli-protocol-version"]).toBe("2.0.0");
    expect(JSON.parse(init.body)).toEqual({ initializeUploadRequest: { owner: "urn:li:organization:7", fileSizeBytes: 10, uploadCaptions: false, uploadThumbnail: false } });

    const parts = calls.filter((c) => c.url.startsWith("https://upload.linkedin.test/p"));
    expect(parts.map((c) => [c.method, c.body])).toEqual([["PUT", "<6 bytes>"], ["PUT", "<4 bytes>"]]);
    expect(parts.every((c) => !c.headers.authorization)).toBe(true);

    const fin = calls.find((c) => c.url.endsWith("?action=finalizeUpload"))!;
    expect(JSON.parse(fin.body).finalizeUploadRequest).toEqual({ video: "urn:li:video:V1", uploadToken: "", uploadedPartIds: ["etag-p1", "etag-p2"] });
    expect(calls.filter((c) => c.url.includes("/rest/videos/urn%3Ali%3Avideo%3AV1"))).toHaveLength(2);

    const post = JSON.parse(calls.find((c) => c.url.endsWith("/rest/posts"))!.body);
    expect(post).toEqual({
      author: "urn:li:organization:7",
      commentary: "Hello \\(world\\)",
      visibility: "PUBLIC",
      distribution: { feedDistribution: "MAIN_FEED", targetEntities: [], thirdPartyDistributionChannels: [] },
      content: { media: { id: "urn:li:video:V1", title: "Hook" } },
      lifecycleState: "PUBLISHED",
      isReshareDisabledByAuthor: false,
    });
  });

  it("uploads a cover with the token and posts it when there is no clip", async () => {
    await postToLinkedIn({ author: "urn:li:person:p", text: "t", imageUrl: "https://cdn.test/cover.png" });
    expect(calls.find((c) => c.url === "https://upload.linkedin.test/img")?.headers.authorization).toBe("Bearer li-token");
    expect(JSON.parse(calls.find((c) => c.url.endsWith("/rest/posts"))!.body).content).toEqual({ media: { id: "urn:li:image:I1" } });
  });

  it("refuses to post a clip LinkedIn could not process", async () => {
    liVideoStatus = ["PROCESSING_FAILED"];
    await expect(postToLinkedIn({ author: "urn:li:person:p", text: "t", videoUrl: "https://cdn.test/clip.mp4" })).rejects.toThrow(/could not process/);
    expect(calls.some((c) => c.url.endsWith("/rest/posts"))).toBe(false);
  });
});

describe("Instagram content publishing", () => {
  it("makes a Reel container, waits for FINISHED, publishes it and reads the permalink", async () => {
    igStatus = ["IN_PROGRESS", "FINISHED"];
    const r = await postToInstagram({ userId: "1789", caption: "Caption #tag", videoUrl: "https://cdn.test/clip.mp4" });
    expect(r).toEqual({ id: "M1", url: "https://www.instagram.com/reel/abc/" });
    const container = calls[0];
    expect(container.url).toBe("https://graph.facebook.com/v27.0/1789/media");
    expect(Object.fromEntries(new URLSearchParams(container.body))).toEqual({
      media_type: "REELS",
      video_url: "https://cdn.test/clip.mp4",
      share_to_feed: "true",
      caption: "Caption #tag",
      access_token: "ig-token",
    });
    const publish = calls.find((c) => c.url.endsWith("/1789/media_publish"))!;
    expect(new URLSearchParams(publish.body).get("creation_id")).toBe("C1");
  });

  it("posts a photo when there is only a cover", async () => {
    await postToInstagram({ userId: "1789", caption: "c", imageUrl: "https://cdn.test/cover.jpg" });
    expect(new URLSearchParams(calls[0].body).get("image_url")).toBe("https://cdn.test/cover.jpg");
  });

  it("has no text-only post and stops on a container error", async () => {
    await expect(postToInstagram({ userId: "1789", caption: "c" })).rejects.toThrow(/no text-only post/);
    igStatus = ["ERROR"];
    await expect(postToInstagram({ userId: "1789", caption: "c", videoUrl: "https://cdn.test/clip.mp4" })).rejects.toThrow(/ERROR/);
    expect(calls.some((c) => c.url.endsWith("/media_publish"))).toBe(false);
  });
});

const brand: Brand = {
  id: "brand_p",
  name: "Acme",
  website: "https://acme.test",
  oneLiner: "x",
  audience: "y",
  voice: "z",
  keywords: [],
  trendQueries: [],
  competitors: [],
  channels: ["linkedin", "instagram", "x"],
  autopilot: false,
  plan: "free",
  linkedinAuthor: "urn:li:organization:7",
  instagramUserId: "1789",
  status: "active",
  createdAt: "2026-12-03T00:00:00Z",
  updatedAt: "2026-12-03T00:00:00Z",
};

const job = (kind: MediaJob["kind"], status: MediaJob["status"], url?: string): MediaJob => ({ provider: "higgsfield", kind, status, prompt: "p", url, updatedAt: "2026-12-03T00:00:00Z" });

function pack(id: string, status: Proposal["status"], media: MediaJob[]): Proposal {
  return {
    id,
    brandId: brand.id,
    origin: { type: "manual", title: "t" },
    content: {
      angle: "a",
      hook: "Big hook",
      x: { post: "Post for X", thread: [] },
      linkedin: { text: "Post for LinkedIn" },
      instagram: { caption: "Reel caption", hashtags: ["launch"], reel: [] },
      video: { prompt: "p", durationSeconds: 4, aspectRatio: "9:16" },
      imagePrompt: "i",
    },
    evidence: [],
    media,
    status,
    publications: [],
    createdAt: "2026-12-03T00:00:00Z",
    updatedAt: "2026-12-03T00:00:00Z",
  };
}

describe("which way a channel posts", () => {
  it("prefers the network's own API, needs media for Instagram, and falls back to hand-over without a token", () => {
    process.env.UPLOAD_POST_API_KEY = "up";
    const b = { ...brand, uploadPostUser: "acme" };
    const withClip = pack("r1", "accepted", [job("video", "completed", "https://cdn.test/clip.mp4")]);
    const bare = pack("r2", "accepted", []);
    expect(routeFor(b, withClip, "linkedin")).toBe("linkedin_api");
    expect(routeFor(b, withClip, "instagram")).toBe("instagram_api");
    expect(routeFor(b, withClip, "x")).toBe("upload_post");
    expect(routeFor(b, bare, "instagram")).toBeNull();
    expect(routeFor(b, pack("r3", "accepted", [job("video", "running")]), "instagram")).toBe("instagram_api");
    delete process.env.UPLOAD_POST_API_KEY;
    delete process.env.INSTAGRAM_ACCESS_TOKEN;
    expect(routeFor(b, withClip, "instagram")).toBeNull();
    expect(routeFor({ ...brand, linkedinAuthor: undefined }, withClip, "linkedin")).toBeNull();
  });
});

describe("posting at the end of the pipeline", () => {
  const db = memoryStore();
  beforeAll(() => setStore(db));
  beforeEach(async () => {
    await db.brands.upsert(brand);
  });

  it("holds the post until the clip is done, then posts the clip once", async () => {
    await db.proposals.upsert(pack("p_wait", "accepted", [job("video", "running"), job("image", "completed", "https://cdn.test/cover.png")]));
    const held = await publishChannel("p_wait", "instagram");
    expect(held.postWhenReady).toEqual(["instagram"]);
    expect(held.status).toBe("accepted");
    expect(calls.some((c) => c.url.includes("graph.facebook.com"))).toBe(false);

    const done = (await db.proposals.update("p_wait", { media: [job("video", "completed", "https://cdn.test/clip.mp4"), job("image", "completed", "https://cdn.test/cover.png")] }))!;
    await onMediaOutcome({ proposal: done, kind: "video", status: "completed" });
    const after = (await db.proposals.get("p_wait"))!;
    expect(after.status).toBe("published");
    expect(after.published).toEqual([{ channel: "instagram", link: "https://www.instagram.com/reel/abc/" }]);
    expect(after.postWhenReady).toEqual([]);
    expect(new URLSearchParams(calls.find((c) => c.url.endsWith("/1789/media"))!.body).get("video_url")).toBe("https://cdn.test/clip.mp4");

    // The same clip reported again, or a second click, posts nothing more.
    await onMediaOutcome({ proposal: after, kind: "video", status: "completed" });
    await publishChannel("p_wait", "instagram");
    expect(calls.filter((c) => c.url.endsWith("/media_publish"))).toHaveLength(1);
  });

  it("a human yes posts every connected channel and leaves the rest to copy and open", async () => {
    await db.proposals.upsert(pack("p_yes", "ready", [job("image", "completed", "https://cdn.test/cover.jpg")]));
    const p = await acceptProposal("p_yes", { by: "human" });
    expect(p.published?.sort((a, z) => a.channel.localeCompare(z.channel))).toEqual([
      { channel: "instagram", link: "https://www.instagram.com/reel/abc/" },
      { channel: "linkedin", link: "https://www.linkedin.com/feed/update/urn:li:share:42/" },
    ]);
    expect(JSON.parse(calls.find((c) => c.url.endsWith("/rest/posts"))!.body).commentary).toBe("Post for LinkedIn");
    expect(new URLSearchParams(calls.find((c) => c.url.endsWith("/1789/media"))!.body).get("caption")).toBe("Reel caption\n\n#launch");
  });

  it("a failed post keeps the yes and the channel open to publish by hand", async () => {
    process.env.LINKEDIN_ACCESS_TOKEN = "li-token";
    await db.proposals.upsert(pack("p_fail", "ready", []));
    vi.stubGlobal("fetch", async (input: string | URL | Request, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      return url.endsWith("/rest/posts") ? json({ message: "token expired" }, 401) : stub(url, init);
    });
    const p = await acceptProposal("p_fail", { by: "human" });
    expect(p.status).toBe("accepted");
    expect(p.published ?? []).toEqual([]);
    const events = await db.events.find({ brandId: brand.id });
    expect(events.some((e) => e.type === "publish.failed" && /LinkedIn did not post/.test(e.message))).toBe(true);
    vi.stubGlobal("fetch", async (input: string | URL | Request, init?: RequestInit) =>
      stub(typeof input === "string" ? input : input instanceof URL ? input.href : input.url, init),
    );
  });
});
