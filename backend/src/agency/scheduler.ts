/**
 * The 24/7 loop. A slow cycle scans every active brand (competitors every few cycles, they move slower);
 * a fast cycle drains async work: finished renders, the Creem event queue, and autopilot approvals.
 */
import { emit } from "../activity";
import { config } from "../config";
import { store } from "../store";
import { drainPendingEvents } from "./billing";
import { pollRenders } from "./media";
import { acceptProposal, onMediaOutcome, publishChannel } from "./proposals";
import { ACT_NOW_AT } from "./score";
import { scanBrand } from "./scan";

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

/** Packs Autopilot already declined to take this process lifetime, so the strip says it once. */
const held = new Set<string>();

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

export function schedulerState() {
  return { running: Boolean(scanTimer), scanning, cycle, scanIntervalMinutes: config.agency.scanIntervalMinutes, pollSeconds: config.agency.pollSeconds };
}
