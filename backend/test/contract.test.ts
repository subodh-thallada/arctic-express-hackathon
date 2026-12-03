/**
 * The Kairos contract (frontend/lib/api.ts) over HTTP with an in-memory store and Creem stubbed at fetch: workspaces are a
 * cookie per visitor, decisions move the ledger and leave learnings, switching a site off rescores its trend.
 */
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/http/app";
import { referenceOf } from "../src/http/contract";
import { memoryStore, setStore, type Store } from "../src/store";
import type { Brand, Proposal, Signal, Trend } from "../src/types";

let base = "";
let server: ReturnType<ReturnType<typeof createApp>["listen"]>;
let db: Store;
let balance = 5;
const checkouts: Record<string, unknown>[] = [];
const realFetch = globalThis.fetch;

beforeAll(async () => {
  process.env.CREEM_API_KEY = "creem_test_fake";
  vi.stubGlobal("fetch", async (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (!url.startsWith("https://test-api.creem.io")) return realFetch(input, init);
    const path = new URL(url).pathname;
    const body = init?.body ? JSON.parse(String(init.body)) : {};
    const json = (d: unknown) => new Response(JSON.stringify(d), { status: 200, headers: { "Content-Type": "application/json" } });
    if (path.endsWith("/balance")) return json({ balance: String(balance) });
    if (path.endsWith("/debit")) {
      balance -= Number(body.amount);
      return json({ id: `cct_${body.idempotency_key}`, reference: body.reference, idempotency_key: body.idempotency_key, entries: [] });
    }
    if (path === "/v1/products") return json({ id: `prod_${body.external_id}`, name: body.name, price: body.price, currency: "USD", billing_type: body.billing_type, status: "active" });
    if (path === "/v1/checkouts") {
      checkouts.push(body);
      return json({ id: "ch_9", checkout_url: "https://creem.io/test/checkout/ch_9", status: "pending", success: body.success_url });
    }
    return json({});
  });
  db = memoryStore();
  setStore(db);
  server = createApp().listen(0);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  await seed();
});

afterAll(() => {
  server.close();
  vi.unstubAllGlobals();
  delete process.env.CREEM_API_KEY;
});

const t0 = new Date().toISOString();
function brand(id: string, name: string, showcase: boolean): Brand {
  return {
    id, name, website: `https://${id}.test`, oneLiner: "sells things", audience: "founders", voice: "plain", keywords: ["x"], trendQueries: ["topic one"],
    competitors: [{ name: "Rival" }], channels: ["linkedin", "x"], autopilot: false, plan: "free", status: "active", showcase,
    creemCustomerId: "cust_1", creemCreditAccountId: "cca_1", guardrails: ["Reuse anyone's words"], createdAt: t0, updatedAt: t0,
  };
}

async function seed() {
  await db.brands.insert(brand("acme", "Acme", true));
  await db.brands.insert(brand("other", "Other Co", true));
  await db.brands.insert(brand("private", "Private Co", false));
  const sig = (id: string, host: string): Signal => ({
    id, brandId: "acme", kind: "trend", source: "keenable_search", platform: "web", url: `https://${host}/a`, host, title: `Story on ${host}`,
    snippet: "", publishedAt: new Date(Date.now() - 3.6e6).toISOString(), observedAt: t0, topic: "ai receptionists",
  });
  for (const [id, host] of [["s1", "a.com"], ["s2", "b.com"], ["s3", "c.com"], ["s4", "d.com"]] as const) await db.signals.insert(sig(id, host));
  const trend: Trend = {
    id: "tr1", brandId: "acme", topic: "ai receptionists", summary: "AI receptionists book appointments", signalIds: ["s1", "s2", "s3", "s4"],
    hosts: ["a.com", "b.com", "c.com", "d.com"], platforms: ["web"], firstSeen: t0, lastSeen: t0, velocity: 1, kind: "topic", status: "proposed",
    score: 87, parts: { sources: 40, recency: 30, movement: 0, fit: 9 }, fitScore: 0.9, fitReason: "Fits.", proposalId: "p1", createdAt: t0, updatedAt: t0,
  };
  await db.trends.insert(trend);
  const p = (id: string): Proposal => ({
    id, brandId: "acme", origin: { type: "trend", refId: "tr1", title: "ai receptionists" },
    content: { angle: "Why now", hook: "Hook", linkedin: { text: "LinkedIn draft text that is fairly long" }, x: { post: "X draft", thread: [] }, video: { prompt: "p", durationSeconds: 5, aspectRatio: "9:16" }, imagePrompt: "i" },
    evidence: [{ title: "Story", url: "https://a.com/a", host: "a.com", publishedAt: t0 }], media: [], status: "ready", score: 87, priceCredits: 1,
    learnedFrom: "Tone from your company card: plain.", publications: [], createdAt: t0, updatedAt: t0,
  });
  await db.proposals.insert(p("p1"));
  await db.proposals.insert(p("p2"));
}

/** A tiny cookie jar per visitor. */
function visitor() {
  const jar = new Map<string, string>();
  const call = async (path: string, body?: unknown) => {
    const r = await realFetch(base + path, {
      method: body === undefined ? "GET" : "POST",
      headers: { "Content-Type": "application/json", Cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; "), Origin: "https://kairos.example" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    for (const c of r.headers.getSetCookie()) {
      const [kv] = c.split(";");
      const i = kv.indexOf("=");
      jar.set(kv.slice(0, i), kv.slice(i + 1));
    }
    const text = await r.text();
    return { status: r.status, body: text ? JSON.parse(text) : null };
  };
  return { call };
}

describe("workspaces", () => {
  it("a new visitor has no company and sees only the ready (showcase) workspaces", async () => {
    const v = visitor();
    expect((await v.call("/k/api/company")).body).toBeNull();
    const ws = (await v.call("/k/api/workspaces")).body;
    expect(ws.active).toBe("");
    expect(ws.list.map((w: { name: string }) => w.name)).toEqual(["Acme", "Other Co"]);
  });

  it("selecting a workspace is per visitor", async () => {
    const a = visitor();
    const b = visitor();
    await a.call("/k/api/workspaces/select", { id: "acme" });
    await b.call("/k/api/workspaces/select", { id: "other" });
    expect((await a.call("/k/api/company")).body.name).toBe("Acme");
    expect((await b.call("/k/api/company")).body.name).toBe("Other Co");
    expect((await a.call("/k/api/company")).body.never).toEqual(["Reuse anyone's words"]);
  });
});

describe("trends and packs", () => {
  const v = visitor();
  beforeAll(async () => {
    await v.call("/k/api/workspaces/select", { id: "acme" });
  });

  it("lists scored trends with parts and dated sources", async () => {
    const [t] = (await v.call("/k/api/trends")).body;
    expect(t).toMatchObject({ id: "tr1", title: "AI receptionists", kind: "topic", score: 87, status: "proposed", proposalId: "p1" });
    expect(t.parts).toEqual({ sources: 40, recency: 30, movement: 0, fit: 9 });
    expect(t.sources).toHaveLength(4);
    expect(t.sources[0]).toMatchObject({ site: "a.com", url: "https://a.com/a" });
  });

  it("maps a pack to drafts per channel", async () => {
    const p = (await v.call("/k/api/proposals/p1")).body;
    expect(p).toMatchObject({ id: "p1", trendId: "tr1", status: "draft", priceCredits: 1, score: 87, learnedFrom: "Tone from your company card: plain." });
    expect(p.drafts.linkedin.text).toBe("LinkedIn draft text that is fairly long");
    expect(p.drafts.x.text).toBe("X draft");
  });

  it("accept returns the pack and the wallet, charges once, and learns", async () => {
    balance = 5;
    const r1 = (await v.call("/k/api/proposals/p1/accept", {})).body;
    expect(r1.proposal.status).toBe("accepted");
    expect(r1.wallet.credits).toBe(4);
    expect(r1.charge).toEqual({ provider: "creem", transactionId: "cct_p1:post", test: true });
    expect(r1.wallet.items[0].transactionId).toBe("cct_p1:post");
    expect(r1.wallet.items[0]).toMatchObject({ kind: "accepted", credits: -1, proposalId: "p1" });
    const r2 = (await v.call("/k/api/proposals/p1/accept", {})).body;
    expect(r2.wallet.credits).toBe(4);
    expect(r2.wallet.items.filter((i: { kind: string }) => i.kind === "accepted")).toHaveLength(1);
    const learnings = (await v.call("/k/api/learnings")).body;
    expect(learnings[0]).toMatchObject({ from: "accept" });
  });

  it("publishes one channel as copy-and-open without a posting key, then takes it down", async () => {
    const p = (await v.call("/k/api/proposals/p1/publish", { channel: "linkedin" })).body;
    expect(p.status).toBe("published");
    expect(p.published).toEqual([{ channel: "linkedin", link: null }]);
    expect((await v.call("/k/api/proposals/p1/takedown", {})).body.status).toBe("taken_down");
  });

  it("edits and rejects with a reason, at no cost", async () => {
    const e = (await v.call("/k/api/proposals/p2/edit", { channel: "linkedin", text: "Short" })).body;
    expect(e.drafts.linkedin.text).toBe("Short");
    const r = (await v.call("/k/api/proposals/p2/reject", { reason: "Off brand" })).body;
    expect(r).toMatchObject({ status: "rejected", rejectReason: "Off brand" });
    const w = (await v.call("/k/api/wallet")).body;
    expect(w.items.find((i: { proposalId?: string; kind: string }) => i.proposalId === "p2" && i.kind === "rejected").credits).toBe(0);
    const froms = (await v.call("/k/api/learnings")).body.map((l: { from: string }) => l.from);
    expect(froms).toEqual(expect.arrayContaining(["edit", "reject"]));
  });

  it("refuses to publish a pack that was not accepted", async () => {
    expect((await v.call("/k/api/proposals/p2/publish", { channel: "x" })).status).toBe(409);
  });
});

describe("watch list, drops, mode, top-up", () => {
  const v = visitor();
  beforeAll(async () => {
    await v.call("/k/api/workspaces/select", { id: "acme" });
  });

  it("lists every source site and rescores when one is switched off", async () => {
    const list = (await v.call("/k/api/watches")).body;
    expect(list.find((w: { id: string }) => w.id === "s-a.com")).toMatchObject({ kind: "site", on: true });
    await v.call("/k/api/watches/s-a.com", { on: false });
    const [t] = (await v.call("/k/api/trends")).body;
    expect(t.sources.map((s: { site: string }) => s.site)).not.toContain("a.com");
    expect(t.parts.sources).toBe(30);
  });

  it("adds a phrase as a topic and refuses a duplicate", async () => {
    const list = (await v.call("/k/api/watches", { target: "pricing news" })).body;
    expect(list[0]).toMatchObject({ kind: "topic", label: "pricing news", addedByUser: true });
    expect((await v.call("/k/api/watches", { target: "pricing news" })).status).toBe(409);
  });

  it("a dropped note becomes a guardrail, and removing it takes it back", async () => {
    const drops = (await v.call("/k/api/drops", { kind: "note", name: "never joke about security" })).body;
    expect(drops[0].changed).toBe("New guardrail: never joke about security.");
    expect((await v.call("/k/api/company")).body.never).toContain("joke about security");
    await v.call(`/k/api/drops/${drops[0].id}/remove`, {});
    expect((await v.call("/k/api/company")).body.never).not.toContain("joke about security");
  });

  it("saves the mode", async () => {
    process.env.AUTOPILOT_REQUIRES_PLAN = "false";
    const m = (
      await v.call("/k/api/mode", {
        mode: "autopilot", dailyBudget: 4, channels: ["x"], paused: true, focus: "pricing", videoTiming: "first", rhythm: { count: 3, per: "week" }, follow: ["tiktok"],
      })
    ).body;
    expect(m).toEqual({
      mode: "autopilot", dailyBudget: 4, channels: ["x"], paused: true, focus: "pricing", videoTiming: "first", rhythm: { count: 3, per: "week" }, follow: ["tiktok"], pinned: [],
    });
    // Following a network's trend pages is its community watch.
    const watches = (await v.call("/k/api/watches")).body as { id: string; on: boolean }[];
    expect(watches.find((w) => w.id === "m-tiktok-sounds")?.on).toBe(true);
    expect(watches.find((w) => w.id === "m-reels")?.on).toBe(false);
    delete process.env.AUTOPILOT_REQUIRES_PLAN;
  });

  it("opens a Creem checkout for credits that returns to the Subscription page", async () => {
    const r = (await v.call("/k/api/wallet/topup", {})).body;
    expect(r).toEqual({ checkoutUrl: "https://creem.io/test/checkout/ch_9", test: true });
    expect(checkouts.at(-1)).toMatchObject({ product_id: expect.stringMatching(/^prod_ad_credits_pack_/), success_url: "https://kairos.example/?view=subscription&checkout=done" });
  });

  it("opens a Creem checkout for the Autopilot subscription the same way", async () => {
    const r = (await v.call("/k/api/wallet/subscribe", {})).body;
    expect(r).toEqual({ checkoutUrl: "https://creem.io/test/checkout/ch_9", test: true });
    expect(checkouts.at(-1)).toMatchObject({ product_id: "prod_ad_agency_autopilot_monthly", success_url: "https://kairos.example/?view=subscription&checkout=done" });
  });
});

describe("activity and references", () => {
  it("returns past agent events oldest first", async () => {
    const v = visitor();
    await v.call("/k/api/workspaces/select", { id: "acme" });
    const list = (await v.call("/k/api/activity")).body as { at: string; agent: string }[];
    expect(list.length).toBeGreaterThan(0);
    expect(list.map((e) => e.at)).toEqual([...list.map((e) => e.at)].sort());
    expect(["Watcher", "Verifier", "Writer", "Video", "Publisher"]).toContain(list[0].agent);
  });

  it("points a trend at the trending post it is about, never at a profile or search page", () => {
    const s = (url: string, viralScore = 0) => ({ url, viralScore }) as Signal;
    expect(referenceOf([s("https://www.tiktok.com/discover/top-trending-sounds"), s("https://www.tiktok.com/@brand/video/7300", 0.4)])).toEqual({
      url: "https://www.tiktok.com/@brand/video/7300",
      platform: "tiktok",
    });
    expect(referenceOf([s("https://youtube.com/shorts/abc", 0.2), s("https://x.com/a/status/1", 0.9)])?.platform).toBe("x");
    expect(referenceOf([s("https://news.example.com/a")])).toBeUndefined();
  });
});

describe("live", () => {
  it("opens with the current trends, packs and recent activity", async () => {
    const v = visitor();
    await v.call("/k/api/workspaces/select", { id: "acme" });
    const ctrl = new AbortController();
    const jarCookie = (await v.call("/k/api/workspaces")).status === 200;
    expect(jarCookie).toBe(true);
    // Re-read the cookie the visitor holds, then stream.
    const sel = await realFetch(`${base}/k/api/workspaces/select`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: "acme" }) });
    const cookie = sel.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
    const r = await realFetch(`${base}/k/api/live`, { headers: { Cookie: cookie }, signal: ctrl.signal });
    const reader = r.body!.getReader();
    let text = "";
    const until = Date.now() + 3000;
    while (Date.now() < until && !(text.includes('"type":"trend"') && text.includes('"type":"proposal"'))) {
      const { value, done } = await reader.read();
      if (done) break;
      text += new TextDecoder().decode(value);
    }
    ctrl.abort();
    const msgs = text.split("\n").filter((l) => l.startsWith("data: ")).map((l) => JSON.parse(l.slice(6)));
    expect(msgs.some((m) => m.type === "trend" && m.trend.id === "tr1")).toBe(true);
    expect(msgs.some((m) => m.type === "proposal" && m.proposal.id === "p1")).toBe(true);
  });

  it("replay re-streams the stored day of events once, without touching the records", async () => {
    const sel = await realFetch(`${base}/k/api/workspaces/select`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: "acme" }) });
    const ws = sel.headers.getSetCookie().map((c) => c.split(";")[0]).find((c) => c.startsWith("kairos_ws="))!;
    const rep = await realFetch(`${base}/k/api/replay`, { method: "POST", headers: { "Content-Type": "application/json", Cookie: ws }, body: "{}" });
    expect(await rep.json()).toEqual({ ok: true });
    const replayCookie = rep.headers.getSetCookie()[0].split(";")[0];
    expect(replayCookie.startsWith("kairos_replay=")).toBe(true);
    const ctrl = new AbortController();
    const r = await realFetch(`${base}/k/api/live`, { headers: { Cookie: `${ws}; ${replayCookie}` }, signal: ctrl.signal });
    expect(r.headers.getSetCookie().some((c) => c.startsWith("kairos_replay=;") && c.includes("Max-Age=0"))).toBe(true);
    const reader = r.body!.getReader();
    let text = "";
    const until = Date.now() + 2500;
    while (Date.now() < until && (text.match(/"type":"activity"/g) ?? []).length < 2) {
      const { value, done } = await reader.read();
      if (done) break;
      text += new TextDecoder().decode(value);
    }
    ctrl.abort();
    expect((text.match(/"type":"activity"/g) ?? []).length).toBeGreaterThanOrEqual(2);
    expect((await db.proposals.get("p1"))?.status).not.toBe("ready");
  });
});
