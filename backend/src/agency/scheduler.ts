/**
 * The 24/7 loop. A slow cycle scans every active brand (competitors every few cycles, they move slower);
 * a fast cycle drains async work: finished renders, the Creem event queue, and autopilot approvals.
 */
import { emit } from "../activity";
import { config } from "../config";
import { store } from "../store";
import { drainPendingEvents } from "./billing";
import { pollRenders } from "./media";
import { acceptProposal, onMediaOutcome } from "./proposals";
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
      await scanBrand(b.id, { competitors: cycle % COMPETITOR_EVERY === 1 }).catch((err) =>
        emit("scan.failed", (err as Error).message.slice(0, 200), { brandId: b.id }),
      );
    }
  } finally {
    scanning = false;
  }
}

/** Autopilot accepts ready proposals on the brand's behalf; it stops on the first billing refusal. */
export async function runAutopilot(): Promise<void> {
  for (const b of await store().brands.find({ status: "active", autopilot: true })) {
    if (config.agency.autopilotRequiresPlan && b.plan !== "autopilot") continue;
    for (const p of await store().proposals.find({ brandId: b.id, status: "ready" }, { sort: "createdAt", limit: 3 })) {
      try {
        await acceptProposal(p.id, { by: "autopilot" });
      } catch (err) {
        await emit("autopilot.paused", `Autopilot stopped: ${(err as Error).message.slice(0, 160)}`, { brandId: b.id });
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

export function schedulerState() {
  return { running: Boolean(scanTimer), scanning, cycle, scanIntervalMinutes: config.agency.scanIntervalMinutes, pollSeconds: config.agency.pollSeconds };
}
