/**
 * The money path end to end over HTTP with an in-memory store and Creem stubbed at fetch: accept debits once
 * (idempotent), reject costs nothing, a short balance answers 402, and a signed Creem webhook is handled once.
 */
import crypto from "node:crypto";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/http/app";
import { memoryStore, setStore, type Store } from "../src/store";
import type { Brand, Proposal } from "../src/types";

let base = "";
let server: ReturnType<ReturnType<typeof createApp>["listen"]>;
let db: Store;
let balance = 10;
const debits: { key: string; amount: string }[] = [];
const realFetch = globalThis.fetch;

function creemStub(url: string, init?: RequestInit): Response | null {
  if (!url.startsWith("https://test-api.creem.io")) return null;
  const path = new URL(url).pathname;
  const body = init?.body ? JSON.parse(String(init.body)) : {};
  const json = (d: unknown, status = 200) => new Response(JSON.stringify(d), { status, headers: { "Content-Type": "application/json" } });
  if (path.endsWith("/balance")) return json({ balance: String(balance) });
  if (path.endsWith("/debit")) {
    if (!debits.some((d) => d.key === body.idempotency_key)) {
      debits.push({ key: body.idempotency_key, amount: body.amount });
      balance -= Number(body.amount);
    }
    return json({ id: `cct_${body.idempotency_key}`, reference: body.reference, idempotency_key: body.idempotency_key, entries: [] });
  }
  if (path === "/v1/products") return json({ id: `prod_${body.external_id}`, name: body.name, price: body.price, currency: "USD", billing_type: body.billing_type, status: "active" });
  if (path === "/v1/checkouts") return json({ id: "ch_1", checkout_url: "https://checkout.creem.io/ch_1", status: "pending" });
  return json({ message: `unstubbed ${path}` }, 404);
}

beforeAll(async () => {
  process.env.CREEM_API_KEY = "creem_test_fake";
  process.env.CREEM_WEBHOOK_SECRET = "whsecret";
  vi.stubGlobal("fetch", async (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    return creemStub(url, init) ?? realFetch(input, init);
  });
  db = memoryStore();
  setStore(db);
  server = createApp().listen(0);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(() => {
  server.close();
  vi.unstubAllGlobals();
  delete process.env.CREEM_API_KEY;
  delete process.env.CREEM_WEBHOOK_SECRET;
});

const brand: Brand = {
  id: "brand_t",
  name: "Acme",
  website: "https://acme.test",
  oneLiner: "x",
  audience: "y",
  voice: "z",
  keywords: [],
  trendQueries: [],
  competitors: [],
  channels: ["x", "linkedin"],
  autopilot: false,
  plan: "free",
  creemCustomerId: "cust_1",
  creemCreditAccountId: "cca_1",
  status: "active",
  createdAt: "2026-12-03T00:00:00Z",
  updatedAt: "2026-12-03T00:00:00Z",
};

function proposal(id: string): Proposal {
  return {
    id,
    brandId: brand.id,
    origin: { type: "manual", title: "t" },
    content: {
      angle: "a",
      hook: "Big hook",
      x: { post: "Post for X", thread: [] },
      linkedin: { text: "Post for LinkedIn" },
      video: { prompt: "p", durationSeconds: 5, aspectRatio: "9:16" },
      imagePrompt: "i",
    },
    evidence: [],
    media: [],
    status: "ready",
    publications: [],
    createdAt: "2026-12-03T00:00:00Z",
    updatedAt: "2026-12-03T00:00:00Z",
  };
}

const post = (path: string, body: unknown = {}, headers: Record<string, string> = {}) =>
  realFetch(base + path, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });

beforeEach(async () => {
  await db.brands.upsert(brand);
});

describe("accept / reject", () => {
  it("accepting debits the post credit once and hands over share links", async () => {
    balance = 10;
    debits.length = 0;
    await db.proposals.upsert(proposal("prop_a"));
    const r1 = await post("/api/proposals/prop_a/accept");
    expect(r1.status).toBe(200);
    const p = (await r1.json()) as Proposal;
    expect(p.status).toBe("published");
    expect(p.creditsCharged).toBe(1);
    expect(p.publications.map((x) => x.channel).sort()).toEqual(["linkedin", "x"]);
    expect(p.publications.find((x) => x.channel === "x")?.url).toContain("x.com/intent/tweet");

    const r2 = await post("/api/proposals/prop_a/accept");
    expect(r2.status).toBe(200);
    expect(debits).toEqual([{ key: "prop_a:post", amount: "1" }]);
    expect(balance).toBe(9);
  });

  it("rejecting costs nothing", async () => {
    debits.length = 0;
    await db.proposals.upsert(proposal("prop_r"));
    const r = await post("/api/proposals/prop_r/reject", { reason: "off brand" });
    expect(((await r.json()) as Proposal).status).toBe("rejected");
    expect(debits).toEqual([]);
  });

  it("answers 402 with a checkout link when credits run out", async () => {
    balance = 0;
    debits.length = 0;
    await db.proposals.upsert(proposal("prop_poor"));
    const r = await post("/api/proposals/prop_poor/accept");
    expect(r.status).toBe(402);
    const body = (await r.json()) as { details: { checkoutUrl: string; needed: number } };
    expect(body.details.needed).toBe(1);
    expect(body.details.checkoutUrl).toBe("https://checkout.creem.io/ch_1");
    expect(debits).toEqual([]);
    expect((await db.proposals.get("prop_poor"))?.status).toBe("ready");
  });
});

describe("autopilot gate", () => {
  it("answers 402 with an Autopilot checkout when the plan is missing", async () => {
    await db.brands.update(brand.id, { plan: "free", autopilot: false });
    const r = await realFetch(`${base}/api/brands/${brand.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ autopilot: true }),
    });
    expect(r.status).toBe(402);
    expect(((await r.json()) as { details: { checkoutUrl: string } }).details.checkoutUrl).toContain("checkout.creem.io");
    expect((await db.brands.get(brand.id))?.autopilot).toBe(false);
  });
});

describe("Creem webhook", () => {
  const sign = (b: string) => crypto.createHmac("sha256", "whsecret").update(b).digest("hex");

  it("rejects a bad signature", async () => {
    const r = await post("/api/webhooks/creem", '{"id":"evt_x","eventType":"subscription.active","object":{}}', { "creem-signature": "00" });
    expect(r.status).toBe(401);
  });

  it("activates the plan, and autopilot with it, once per event id", async () => {
    await db.brands.update(brand.id, { plan: "free", autopilot: false });
    const body = JSON.stringify({ id: "evt_sub1", eventType: "subscription.active", object: { id: "sub_1", metadata: { brandId: brand.id } } });
    const r = await post("/api/webhooks/creem", body, { "creem-signature": sign(body) });
    expect(r.status).toBe(200);
    expect((await db.brands.get(brand.id))?.plan).toBe("autopilot");
    expect((await db.brands.get(brand.id))?.autopilot).toBe(true);
    expect(await db.processed.get("creem:evt_sub1")).not.toBeNull();

    await db.brands.update(brand.id, { plan: "free" });
    await post("/api/webhooks/creem", body, { "creem-signature": sign(body) });
    expect((await db.brands.get(brand.id))?.plan).toBe("free");
  });

  it("ends autopilot on cancel", async () => {
    await db.brands.update(brand.id, { plan: "autopilot", autopilot: true });
    const body = JSON.stringify({ id: "evt_cancel", eventType: "subscription.canceled", object: { id: "sub_1", customer: { id: "cust_1" } } });
    await post("/api/webhooks/creem", body, { "creem-signature": sign(body) });
    const b = await db.brands.get(brand.id);
    expect(b?.plan).toBe("free");
    expect(b?.autopilot).toBe(false);
  });
});
