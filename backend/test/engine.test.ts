/**
 * The video engine and the newer contract over HTTP: Higgsfield and Creem stubbed at fetch, the real completed-status
 * response from 2026-12-03 as the fixture. No network, no spend.
 */
import { readFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { applyResult, startRender, videoSlotsLeft } from "../src/agency/media";
import { createApp } from "../src/http/app";
import { parseMultipartFile } from "../src/http/contract";
import { memoryStore, setStore, type Store } from "../src/store";
import type { Brand, Proposal, Signal, Trend } from "../src/types";

const completed = JSON.parse(readFileSync(new URL("./fixtures/higgsfield-status-completed.json", import.meta.url), "utf8"));
const realFetch = globalThis.fetch;
const submitted: { path: string; body: Record<string, unknown> }[] = [];
let db: Store;
let base = "";
let server: ReturnType<ReturnType<typeof createApp>["listen"]>;

beforeAll(async () => {
  process.env.HF_KEY = "id:secret";
  process.env.HIGGSFIELD_VIDEO_MODEL = "alibaba/wan-3.0/text-to-video";
  process.env.VIDEO_DAILY_CAP = "2";
  process.env.CREEM_API_KEY = "creem_test_fake";
  vi.stubGlobal("fetch", async (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const json = (d: unknown) => new Response(JSON.stringify(d), { status: 200, headers: { "Content-Type": "application/json" } });
    if (url.startsWith("https://api.higgsfield.ai/")) {
      const path = new URL(url).pathname;
      if (path.startsWith("/requests/")) return json(completed);
      submitted.push({ path, body: JSON.parse(String(init?.body ?? "{}")) });
      return json({ status: "queued", request_id: `req-${submitted.length}` });
    }
    if (url.startsWith("https://test-api.creem.io")) {
      const path = new URL(url).pathname;
      const body = init?.body ? JSON.parse(String(init.body)) : {};
      if (path.endsWith("/moderation/prompt")) return json({ id: "mod_1", decision: "allow" });
      if (path.endsWith("/balance")) return json({ balance: "20" });
      if (path.endsWith("/debit")) return json({ id: `cct_${body.idempotency_key}`, reference: body.reference, idempotency_key: body.idempotency_key, entries: [] });
      return json({});
    }
    return realFetch(input, init);
  });
  db = memoryStore();
  setStore(db);
  server = createApp().listen(0);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  const t0 = new Date().toISOString();
  const brand: Brand = {
    id: "b1", name: "Acme", website: "https://acme.test", oneLiner: "x", audience: "founders", voice: "plain", keywords: ["k"], trendQueries: [],
    competitors: [], channels: ["linkedin", "tiktok"], autopilot: false, plan: "free", status: "active", showcase: true,
    creemCustomerId: "cust_1", creemCreditAccountId: "cca_1", createdAt: t0, updatedAt: t0,
  };
  await db.brands.insert(brand);
  const post: Signal = {
    id: "v1", brandId: "b1", kind: "viral_post", source: "keenable_search", platform: "linkedin", url: "https://www.linkedin.com/posts/someone_activity-1",
    host: "linkedin.com", title: "I fired our biggest customer", snippet: "3,400 reactions", observedAt: t0, topic: "fmt:founder failure story with a turn",
    format: { network: "linkedin", name: "founder failure story with a turn", skeleton: ["Line 1: the loss", "Line 2: the turn"], hook: "Lead with the loss", why: "Vulnerability earns comments" },
  };
  await db.signals.insert(post);
  const trend: Trend = {
    id: "t1", brandId: "b1", topic: "fmt:founder failure story with a turn", summary: "s", signalIds: ["v1"], hosts: ["linkedin.com"], platforms: ["linkedin"],
    firstSeen: t0, lastSeen: t0, velocity: 1, kind: "community", status: "proposed", score: 84, parts: { sources: 30, recency: 30, movement: 16, fit: 8 },
    format: post.format, proposalId: "p1", createdAt: t0, updatedAt: t0,
  };
  await db.trends.insert(trend);
  const pack = (id: string): Proposal => ({
    id, brandId: "b1", origin: { type: "trend", refId: "t1", title: "LinkedIn format: founder failure story with a turn" },
    content: { angle: "a", hook: "We lost our best customer on purpose", linkedin: { text: "t" }, tiktok: { caption: "c", hashtags: [], script: [] }, video: { prompt: "A cinematic shot", durationSeconds: 8, aspectRatio: "9:16" }, imagePrompt: "i" },
    evidence: [], media: [
      { provider: "higgsfield", kind: "image", status: "not_started", prompt: "i", updatedAt: t0 },
      { provider: "higgsfield", kind: "video", status: "not_started", prompt: "A cinematic shot", updatedAt: t0 },
    ], status: "ready", score: 84, priceCredits: 6, publications: [], createdAt: t0, updatedAt: t0,
  });
  for (const id of ["p1", "p2", "p3"]) await db.proposals.insert(pack(id));
});

afterAll(() => {
  server.close();
  vi.unstubAllGlobals();
  for (const k of ["HF_KEY", "HIGGSFIELD_VIDEO_MODEL", "VIDEO_DAILY_CAP", "CREEM_API_KEY"]) delete process.env[k];
});

const call = async (path: string, body?: unknown, cookie = "") => {
  const r = await realFetch(base + path, {
    method: body === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: r.status, body: await r.json().catch(() => null), cookies: r.headers.getSetCookie() };
};

describe("video engine", () => {
  it("submits a short vertical clip with the model's own fields, screened by moderation first", async () => {
    await startRender("p1", "video");
    const sub = submitted.find((s) => s.path === "/alibaba/wan-3.0/text-to-video")!;
    expect(sub.body).toEqual({ prompt: "A cinematic shot", duration: 4, resolution: expect.any(String), aspect_ratio: "9:16", generate_audio: false });
    const p = (await db.proposals.get("p1"))!;
    expect(p.media.find((m) => m.kind === "video")).toMatchObject({ status: "queued", jobId: "req-1", moderation: "allow" });
  });

  it("the notch says generating while the clip renders", async () => {
    const s = await call("/k/api/notch/state?brand=b1");
    expect(s.body).toMatchObject({ state: "generating", videoId: "p1", progress: { total: 1 } });
  });

  it("a completed render puts a playable clip on the pack", async () => {
    await applyResult("req-1", completed);
    const sel = await call("/k/api/workspaces/select", { id: "b1" });
    const cookie = sel.cookies.map((c) => c.split(";")[0]).join("; ");
    const p = (await call("/k/api/proposals/p1", undefined, cookie)).body;
    expect(p.drafts.tiktok.video).toEqual({ url: completed.video.url, state: "ready", label: expect.any(String) });
  });

  it("the notch opens on the ready video and approving it accepts the pack through Creem", async () => {
    const s = await call("/k/api/notch/state?brand=b1");
    expect(s.body).toMatchObject({ state: "ready", videoId: "p1", title: "LinkedIn format: founder failure story with a turn", channel: "TikTok" });
    const a = await call("/k/api/notch/approve?brand=b1", { videoId: "p1" });
    expect(a.body).toEqual({ ok: true, status: "accepted" });
    expect((await db.proposals.get("p1"))?.status).toBe("accepted");
  });

  it("stops at the daily clip cap and says why on the card", async () => {
    await startRender("p2", "video");
    expect(await videoSlotsLeft()).toBe(0);
    await startRender("p3", "video");
    const p3 = (await db.proposals.get("p3"))!;
    expect(p3.media.find((m) => m.kind === "video")).toMatchObject({ status: "skipped", error: expect.stringContaining("video budget") });
    expect(submitted.filter((s) => s.path.includes("text-to-video")).length).toBe(2);
  });
});

describe("Keenable research on the canvas", () => {
  it("runs each call as a working row answered by a finding, and the findings lead the Intelligence stack", async () => {
    vi.stubGlobal("fetch", async (input: string | URL | Request, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      const json = (d: unknown) => new Response(JSON.stringify(d), { status: 200, headers: { "Content-Type": "application/json" } });
      if (url.includes("keenable.ai/v1/fetch")) return json({ results: [{ url: "https://acme.test", content: "Acme sells billing to AI startups." }] });
      if (url.includes("keenable.ai/v1/search")) return json({ results: [{ title: "Acme vs Rival", url: "https://rival.test/a", snippet: "", published_at: new Date().toISOString() }] });
      return realFetch(input, init);
    });
    const { research } = await import("../src/agency/research");
    const found = await research((await db.brands.get("b1"))!);
    expect(found.length).toBe(5);
    const events = await db.events.find({ brandId: "b1", agent: "Keenable" });
    const started = events.filter((e) => e.kind === "research_fetch" || e.kind === "research_search");
    const answered = events.filter((e) => e.kind === "finding");
    expect(started.length).toBe(5);
    expect(new Set(answered.map((e) => e.findingId))).toEqual(new Set(started.map((e) => e.findingId)));
    expect(started.find((e) => e.kind === "research_fetch")).toMatchObject({ method: "Fetch", sourceUrl: "https://acme.test" });
    const sel = await call("/k/api/workspaces/select", { id: "b1" });
    const cookie = sel.cookies.map((c) => c.split(";")[0]).join("; ");
    const knowledge = (await call("/k/api/knowledge", undefined, cookie)).body as { kind: string; text: string; mark?: string; fresh?: string; from?: string }[];
    expect(knowledge[0]).toMatchObject({ kind: "finding", text: "Acme sells billing to AI startups.", mark: "globe", fresh: "today", from: "site" });
    expect(knowledge.some((k) => k.kind === "finding" && k.mark === "reddit")).toBe(true);
    const activity = (await call("/k/api/activity", undefined, cookie)).body as { agent: string; kind: string; findingId?: string; method?: string }[];
    expect(activity.some((e) => e.agent === "Keenable" && e.kind === "finding" && e.findingId && e.method)).toBe(true);
    expect((await research((await db.brands.get("b1"))!)).length).toBe(5);
  });
});

describe("knowledge, pins and formats on the canvas", () => {
  let cookie = "";
  beforeAll(async () => {
    const sel = await call("/k/api/workspaces/select", { id: "b1" });
    cookie = sel.cookies.map((c) => c.split(";")[0]).join("; ");
  });

  it("shows a format trend by its network and name, linked to the viral post", async () => {
    const [t] = (await call("/k/api/trends", undefined, cookie)).body;
    expect(t.title).toBe("LinkedIn format: Founder failure story with a turn");
    expect(t.reference).toEqual({ url: "https://www.linkedin.com/posts/someone_activity-1", platform: "linkedin" });
    expect(t.why).toContain("Hook: Lead with the loss");
  });

  it("a note that starts with never becomes a rule every agent obeys, and removing it takes it back", async () => {
    const list = (await call("/k/api/knowledge", { text: "Never joke about security" }, cookie)).body as { id: string; kind: string; origin: string }[];
    const rule = list.find((k) => k.origin === "user")!;
    expect(rule.kind).toBe("rule");
    expect((await db.brands.get("b1"))?.guardrails).toContain("joke about security");
    await call(`/k/api/knowledge/${rule.id}/remove`, {}, cookie);
    expect((await db.brands.get("b1"))?.guardrails ?? []).not.toContain("joke about security");
  });

  it("removing something Kairos added keeps it away, and pins stick", async () => {
    const list = (await call("/k/api/knowledge", undefined, cookie)).body as { id: string; kind: string }[];
    expect(list.find((k) => k.id === "voice")).toBeTruthy();
    await call("/k/api/knowledge/audience/pin", { pinned: true }, cookie);
    await call("/k/api/knowledge/voice/remove", {}, cookie);
    const after = (await call("/k/api/knowledge", undefined, cookie)).body as { id: string; pinned?: boolean }[];
    expect(after.find((k) => k.id === "voice")).toBeUndefined();
    expect(after.find((k) => k.id === "audience")?.pinned).toBe(true);
  });

  it("pins a watch and a channel", async () => {
    const w = (await call("/k/api/watches/m-linkedin/pin", { pinned: true }, cookie)).body as { id: string; pinned?: boolean; target: string }[];
    expect(w.find((x) => x.id === "m-linkedin")).toMatchObject({ pinned: true, target: "https://www.linkedin.com/feed/" });
    const m = (await call("/k/api/mode", { mode: "approve", dailyBudget: 3, channels: ["x"], pinned: ["linkedin"] }, cookie)).body;
    expect(m.pinned).toEqual(["linkedin"]);
    expect((await db.brands.get("b1"))?.autopilotChannels).toEqual(["x", "linkedin"]);
  });

  it("takes a file dropped on the notch as a document", async () => {
    const boundary = "----kairos";
    const body = `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="pricing.md"\r\nContent-Type: text/markdown\r\n\r\n# Pricing\nPro is $29\r\n--${boundary}--\r\n`;
    expect(parseMultipartFile(Buffer.from(body), `multipart/form-data; boundary=${boundary}`)).toMatchObject({ name: "pricing.md", type: "text/markdown" });
    const r = await realFetch(`${base}/k/api/notch/context?brand=b1`, { method: "POST", headers: { "Content-Type": `multipart/form-data; boundary=${boundary}` }, body });
    expect(await r.json()).toEqual({ ok: true, name: "pricing.md" });
    const drops = await db.drops.find({ brandId: "b1" });
    expect(drops[0]).toMatchObject({ kind: "document", name: "pricing.md", detail: "# Pricing\nPro is $29" });
  });
});
