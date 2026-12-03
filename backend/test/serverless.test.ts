/**
 * The agency on Vercel (D-018): a cron tick replaces the in-process timers, the live streams read events other
 * function instances wrote, a stream that reconnects does not repeat what it sent, and monitors follow a moved URL.
 */
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { emit, tailEvents } from "../src/activity";
import { ensureWatches } from "../src/agency/onboard";
import { dueBrands } from "../src/agency/scheduler";
import { createApp } from "../src/http/app";
import { memoryStore, setStore, type Store } from "../src/store";
import type { ActivityEvent, Brand, Watch } from "../src/types";

let base = "";
let server: ReturnType<ReturnType<typeof createApp>["listen"]>;
let db: Store;
const realFetch = globalThis.fetch;
const t0 = "2026-12-03T10:00:00.000Z";

function brand(id: string, extra: Partial<Brand> = {}): Brand {
  return {
    id, name: id, website: `https://${id}.test`, oneLiner: "sells things", audience: "founders", voice: "plain", keywords: ["x"], trendQueries: ["topic"],
    competitors: [], channels: ["linkedin"], autopilot: false, plan: "free", status: "active", showcase: true, createdAt: t0, updatedAt: t0, ...extra,
  };
}

const event = (id: string, at: string, brandId = "live"): ActivityEvent => ({ id, type: "scan.done", message: id, brandId, at });

beforeAll(async () => {
  db = memoryStore();
  setStore(db);
  server = createApp().listen(0);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(() => {
  server.close();
  vi.unstubAllGlobals();
});

describe("dueBrands", () => {
  const at = Date.parse("2026-12-03T12:00:00.000Z");
  it("takes active, unpaused brands whose last scan is older than the interval, never-scanned and stalest first", () => {
    const out = dueBrands(
      [
        brand("fresh", { lastScanAt: "2026-12-03T11:45:00.000Z" }),
        brand("stale", { lastScanAt: "2026-12-03T10:00:00.000Z" }),
        brand("older", { lastScanAt: "2026-12-03T09:00:00.000Z" }),
        brand("never"),
        brand("paused", { paused: true }),
        brand("onboarding", { status: "onboarding" }),
      ],
      at,
      30,
    );
    expect(out.map((b) => b.id)).toEqual(["never", "older", "stale"]);
  });
});

describe("cron tick", () => {
  it("refuses a caller without the cron secret", async () => {
    process.env.CRON_SECRET = "cron-s3cret";
    process.env.SCAN_INTERVAL_MINUTES = "100000";
    try {
      expect((await realFetch(`${base}/api/cron/tick`)).status).toBe(401);
      expect((await realFetch(`${base}/api/cron/tick`, { headers: { Authorization: "Bearer wrong" } })).status).toBe(401);
      const ok = await realFetch(`${base}/api/cron/tick`, { headers: { Authorization: "Bearer cron-s3cret" } });
      expect(ok.status).toBe(200);
      expect(await ok.json()).toMatchObject({ scanned: [] });
    } finally {
      delete process.env.CRON_SECRET;
      delete process.env.SCAN_INTERVAL_MINUTES;
    }
  });
});

describe("tailEvents", () => {
  it("delivers events another instance stored, and an in-process emit only once", async () => {
    const got: string[] = [];
    const off = tailEvents("tail", (ev) => got.push(ev.id), { since: t0, everyMs: 30 });
    // Written straight to the store, as a function instance other than this one would.
    await db.events.insert(event("evt_elsewhere", new Date().toISOString(), "tail"));
    const mine = await emit("scan.done", "here", { brandId: "tail" });
    await db.events.insert(event("evt_other_brand", new Date().toISOString(), "someone-else"));
    await new Promise((r) => setTimeout(r, 150));
    off();
    expect(got.sort()).toEqual(["evt_elsewhere", mine.id].sort());
  });
});

describe("live resume", () => {
  it("sends the recent activity on a first connect, and nothing it already sent after Last-Event-ID", async () => {
    await db.brands.insert(brand("live"));
    await db.events.insert(event("evt_a", "2026-12-03T10:00:01.000Z"));
    await db.events.insert(event("evt_b", "2026-12-03T10:00:02.000Z"));
    const sel = await realFetch(`${base}/k/api/workspaces/select`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: "live" }) });
    const cookie = sel.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
    const read = async (headers: Record<string, string>) => {
      const ctrl = new AbortController();
      const r = await realFetch(`${base}/k/api/live`, { headers: { Cookie: cookie, ...headers }, signal: ctrl.signal });
      const reader = r.body!.getReader();
      let text = "";
      const until = Date.now() + 600;
      while (Date.now() < until) {
        const next = await Promise.race([reader.read(), new Promise<null>((res) => setTimeout(() => res(null), until - Date.now()))]);
        if (!next || next.done) break;
        text += new TextDecoder().decode(next.value);
      }
      ctrl.abort();
      return text;
    };
    const first = await read({});
    expect(first).toContain('"id":"evt_a"');
    expect(first).toContain("id: 2026-12-03T10:00:02.000Z");
    const again = await read({ "Last-Event-ID": "2026-12-03T10:00:01.000Z" });
    expect(again).not.toContain('"id":"evt_a"');
    expect(again).toContain('"id":"evt_b"');
  });
});

describe("ensureWatches", () => {
  it("re-points a monitor whose webhook still names an old server", async () => {
    process.env.KEENABLE_API_KEY = "k_fake";
    process.env.PUBLIC_BASE_URL = "https://new.example";
    const patched: { url: string; body: unknown }[] = [];
    vi.stubGlobal("fetch", async (input: string | URL | Request, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (!url.startsWith("https://api.keenable.ai")) return realFetch(input, init);
      patched.push({ url, body: init?.body ? JSON.parse(String(init.body)) : null });
      return new Response(JSON.stringify({ id: "mon_1", webhook: { secret: "whsec_new" } }), { status: 200, headers: { "Content-Type": "application/json" } });
    });
    try {
      const b = brand("watched", { watchItems: [] });
      await db.brands.insert(b);
      const w: Watch = { id: "watch_1", brandId: b.id, kind: "trend", query: "q", keenableMonitorId: "mon_1", webhookSecret: "whsec_old", webhookUrl: "https://old.example/api/webhooks/keenable", status: "active", createdAt: t0 };
      await db.watches.insert(w);
      await ensureWatches(b);
      expect(patched.map((p) => p.url)).toEqual(["https://api.keenable.ai/v1/monitors/mon_1"]);
      expect(await db.watches.get("watch_1")).toMatchObject({ webhookSecret: "whsec_new", webhookUrl: "https://new.example/api/webhooks/keenable" });
      // Already pointing here: nothing to do.
      await ensureWatches(b);
      expect(patched).toHaveLength(1);
    } finally {
      vi.unstubAllGlobals();
      delete process.env.KEENABLE_API_KEY;
      delete process.env.PUBLIC_BASE_URL;
    }
  });
});
