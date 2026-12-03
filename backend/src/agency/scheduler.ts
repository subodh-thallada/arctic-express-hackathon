/**
 * The 24/7 loop. A slow cycle scans every active brand (competitors every few cycles, they move slower);
 * a fast cycle drains async work: finished renders, the Creem event queue, and autopilot approvals.
 * A long-running server drives it with timers; on Vercel a cron calls tick() instead (D-018).
 */
import { emit } from "../activity";
import { config } from "../config";
import { store } from "../store";
import type { Brand } from "../types";
import { drainPendingEvents, ensureCatalog, ensureWebhookDelivery } from "./billing";
import { pollRenders } from "./media";
import { ensureWatches } from "./onboard";
import { acceptProposal, onMediaOutcome, publishChannel } from "./proposals";
import { ACT_NOW_AT } from "./score";
import { rescore, scanBrand } from "./scan";

let scanTimer: NodeJS.Timeout | null = null;
let pollTimer: NodeJS.Timeout | null = null;
let scanning = false;
let polling = false;
let cycle = 0;
const COMPETITOR_EVERY = 3;

export async function scanAll(): Promise<void> {
  if (scanning) return;
  scanning = true;
  cycle++;
  try {
    for (const b of await store().brands.find({ status: "active" })) {
      if (b.paused) continue;
      await scanBrand(b.id, { competitors: cycle % COMPETITOR_EVERY === 1 }).catch((err) =>
        emit("scan.failed", (err as Error).message.slice(0, 200), { brandId: b.id }),
      );
    }
  } finally {
    scanning = false;
  }
}

/**
 * Autopilot (product.md): the yes is the standing rule the owner wrote. It takes only "act now" packs (score 80 and
 * over), never past the daily budget or the balance, and posts to the channels the owner allowed; anything else
 * waits for a human. Each pack is judged once.
 */
export async function runAutopilot(): Promise<void> {
  // Packs Autopilot already declined, so the strip says it once; kept in the store because instances share no memory (D-018).
  const saved = ((await store().settings.get(HELD))?.value as string[] | undefined) ?? [];
  const held = new Set(saved);
  try {
    await autopilotPass(held);
  } finally {
    if (held.size > saved.length) await store().settings.upsert({ id: HELD, value: [...held].slice(-500) });
  }
}

const HELD = "autopilot_held";

async function autopilotPass(held: Set<string>): Promise<void> {
  for (const b of await store().brands.find({ status: "active", autopilot: true })) {
    if (b.paused) continue;
    if (config.agency.autopilotRequiresPlan && b.plan !== "autopilot") continue;
    const today = new Date().toISOString().slice(0, 10);
    const spentToday = (await store().ledger.find({ brandId: b.id, kind: "accepted" }))
      .filter((l) => l.at.slice(0, 10) === today)
      .reduce((n, l) => n - l.credits, 0);
    let spent = spentToday;
    // The posting rhythm caps how many packs Autopilot takes per day or per week.
    const rhythm = b.rhythm ?? { count: 1, per: "day" as const };
    const windowStart = rhythm.per === "day" ? `${today}T00:00:00.000Z` : new Date(Date.now() - 7 * 86_400_000).toISOString();
    let posted = (await store().proposals.find({ brandId: b.id, acceptedBy: "autopilot" })).filter((p) => p.updatedAt >= windowStart).length;
    for (const p of await store().proposals.find({ brandId: b.id, status: "ready" }, { sort: "createdAt", limit: 5 })) {
      if (held.has(p.id)) continue;
      const price = p.priceCredits ?? config.pricing.postCredits;
      const channels = (b.autopilotChannels ?? []).filter((c) => b.channels.includes(c));
      const why =
        (p.score ?? 0) < ACT_NOW_AT
          ? `Score ${p.score ?? "?"} is under ${ACT_NOW_AT}: proposed, not act-now.`
          : spent + price > (b.dailyBudget ?? 0)
            ? `Over today's budget (${spent + price} of ${b.dailyBudget ?? 0} credits).`
            : posted >= rhythm.count
              ? `Your rhythm is ${rhythm.count} a ${rhythm.per}, and that is posted already.`
              : !channels.length
                ? "No channel is allowed for Autopilot."
                : null;
      if (why) {
        held.add(p.id);
        await emit("autopilot.hold", `${why} This one waits for you.`, { brandId: b.id, agent: "Publisher", kind: "think", action: "Holding for a human", trendId: p.origin.refId });
        continue;
      }
      try {
        await emit("autopilot.accept", `Inside today's budget (${spent + price} of ${b.dailyBudget} credits).`, {
          brandId: b.id, agent: "Publisher", kind: "make", action: "Accepting on autopilot", trendId: p.origin.refId,
        });
        await acceptProposal(p.id, { by: "autopilot" });
        spent += price;
        posted++;
        for (const c of channels) await publishChannel(p.id, c, "autopilot");
      } catch (err) {
        held.add(p.id);
        await emit("autopilot.paused", `Autopilot stopped: ${(err as Error).message.slice(0, 160)}`, { brandId: b.id, agent: "Publisher", kind: "think", action: "Holding for a human" });
        break;
      }
    }
  }
}

export async function pollOnce(): Promise<void> {
  if (polling) return;
  polling = true;
  try {
    for (const o of await pollRenders().catch(() => [])) await onMediaOutcome(o).catch((e) => console.warn("[poll] media", (e as Error).message));
    await drainPendingEvents().catch((e) => console.warn("[poll] creem", (e as Error).message));
    await runAutopilot().catch((e) => console.warn("[poll] autopilot", (e as Error).message));
  } finally {
    polling = false;
  }
}

export function startScheduler(): void {
  if (!config.agency.schedulerEnabled || scanTimer) return;
  scanTimer = setInterval(() => void scanAll(), config.agency.scanIntervalMinutes * 60_000);
  pollTimer = setInterval(() => void pollOnce(), config.agency.pollSeconds * 1000);
  // First scan shortly after boot, so a restart never leaves the agency idle for a full interval.
  setTimeout(() => void scanAll(), 15_000);
  console.log(`[scheduler] scans every ${config.agency.scanIntervalMinutes} min, polls every ${config.agency.pollSeconds} s`);
}

export function stopScheduler(): void {
  if (scanTimer) clearInterval(scanTimer);
  if (pollTimer) clearInterval(pollTimer);
  scanTimer = pollTimer = null;
}

/** Brands a cron tick should scan: active, not paused, last scanned longer ago than the interval; never-scanned and stalest first. */
export function dueBrands(brands: Brand[], atMs: number, intervalMinutes: number): Brand[] {
  const cut = atMs - intervalMinutes * 60_000;
  return brands
    .filter((b) => b.status === "active" && !b.paused && (!b.lastScanAt || Date.parse(b.lastScanAt) <= cut))
    .sort((a, b) => (a.lastScanAt ?? "").localeCompare(b.lastScanAt ?? ""));
}

/** A scan has taken up to 237 s (PLANS.md), so a tick starts another only while most of its 300 s is left. */
const TICK_SCAN_WINDOW_MS = 45_000;

export interface TickReport {
  setup: boolean;
  scanned: string[];
}

/**
 * One cron run on Vercel (D-018), in place of the timers: the async work the poll timer drained, then due brands one
 * at a time while the function has room. A brand left over is the stalest next tick.
 */
export async function tick(): Promise<TickReport> {
  const started = Date.now();
  const setup = await setUpDeployment();
  await pollOnce();
  const scanned: string[] = [];
  for (const b of dueBrands(await store().brands.find({ status: "active" }), started, config.agency.scanIntervalMinutes)) {
    if (Date.now() - started > TICK_SCAN_WINDOW_MS) break;
    // Competitors move slower: every third scan of a brand looks at them, as the timer cycle did.
    const n = (((await store().settings.get(`scan_cycle:${b.id}`))?.value as number | undefined) ?? 0) + 1;
    await store().settings.upsert({ id: `scan_cycle:${b.id}`, value: n });
    await scanBrand(b.id, { competitors: n % COMPETITOR_EVERY === 1 }).catch((err) =>
      emit("scan.failed", (err as Error).message.slice(0, 200), { brandId: b.id }),
    );
    scanned.push(b.id);
  }
  if (scanned.length) await runAutopilot().catch((e) => console.warn("[tick] autopilot", (e as Error).message));
  return { setup, scanned };
}

/**
 * What a long-running server did at boot, once per deployment: Creem catalog and webhook, monitors pointed at this
 * URL, scores recomputed under the current rule (D-013). Returns whether it ran.
 */
async function setUpDeployment(): Promise<boolean> {
  const key = `${process.env.VERCEL_DEPLOYMENT_ID ?? "local"} ${config.publicBaseUrl}`;
  if ((await store().settings.get("deploy_setup"))?.value === key) return false;
  await ensureCatalog().catch((e) => console.warn("[setup] creem catalog", (e as Error).message));
  await ensureWebhookDelivery().catch((e) => console.warn("[setup] creem webhook", (e as Error).message));
  for (const b of await store().brands.find({ status: "active" })) {
    await rescore(b).catch((e) => console.warn(`[setup] rescore ${b.id}`, (e as Error).message));
    if (config.publicBaseUrl) await ensureWatches(b).catch((e) => console.warn(`[setup] watches ${b.id}`, (e as Error).message));
  }
  await store().settings.upsert({ id: "deploy_setup", value: key });
  return true;
}

export function schedulerState() {
  return {
    mode: process.env.VERCEL ? "cron" : "timers",
    running: Boolean(scanTimer),
    scanning,
    cycle,
    scanIntervalMinutes: config.agency.scanIntervalMinutes,
    pollSeconds: config.agency.pollSeconds,
  };
}
