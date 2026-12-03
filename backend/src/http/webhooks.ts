/** Webhook receivers. Each verifies its signature on the raw body before anything is parsed or stored. */
import { Router, raw } from "express";
import { emit } from "../activity";
import { handleCreemEvent, verifySignature, webhookSecret } from "../agency/billing";
import { applyResult } from "../agency/media";
import { onMediaOutcome } from "../agency/proposals";
import { monitorSignal, saveSignals } from "../agency/scan";
import type { CreemEvent } from "../integrations/creem";
import * as hf from "../integrations/higgsfield";
import { verifyMonitorWebhook, type MonitorResult } from "../integrations/keenable";
import { store } from "../store";
import { now } from "../util";

export const webhooks = Router();
const body = raw({ type: "*/*", limit: "2mb" });

webhooks.post("/creem", body, async (req, res) => {
  const rawBody = req.body as Buffer;
  const secret = await webhookSecret();
  if (!verifySignature(rawBody, req.header("creem-signature"), secret)) return void res.status(401).json({ error: "bad signature" });
  try {
    await handleCreemEvent(JSON.parse(rawBody.toString("utf8")) as CreemEvent);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

interface KeenableEvent {
  id: string;
  type: string;
  data: { monitor_id: string; result?: MonitorResult; reason?: string };
  metadata?: Record<string, string> | null;
}

webhooks.post("/keenable", body, async (req, res) => {
  const rawBody = req.body as Buffer;
  let ev: KeenableEvent;
  try {
    ev = JSON.parse(rawBody.toString("utf8"));
  } catch {
    return void res.status(400).json({ error: "bad json" });
  }
  // Each monitor has its own secret, so find the watch first, then verify with that secret.
  const watch = await store().watches.findOne({ keenableMonitorId: ev.data?.monitor_id });
  if (!watch?.webhookSecret) return void res.status(404).json({ error: "unknown monitor" });
  const ok = verifyMonitorWebhook(rawBody, {
    id: req.header("webhook-id"),
    timestamp: req.header("webhook-timestamp"),
    signature: req.header("webhook-signature"),
  }, watch.webhookSecret);
  if (!ok) return void res.status(401).json({ error: "bad signature" });
  if (await store().processed.get(`keenable:${ev.id}`)) return void res.json({ ok: true, duplicate: true });

  if ((ev.type === "monitor.result.found" || ev.type === "monitor.result.changed") && ev.data.result) {
    const fresh = await saveSignals(watch.brandId, [monitorSignal(ev.data.result, watch.query, watch.kind === "competitor" ? "competitor_post" : "trend")]);
    if (fresh.length) {
      await emit("monitor.hit", `Keenable monitor: ${ev.data.result.title ?? ev.data.result.url}`, {
        brandId: watch.brandId,
        data: { url: ev.data.result.url, importance: ev.data.result.importance },
      });
    }
  } else if (ev.type === "monitor.disabled") {
    await emit("monitor.disabled", `Keenable disabled a monitor: ${ev.data.reason ?? ""}`, { brandId: watch.brandId });
  }
  await store().processed.upsert({ id: `keenable:${ev.id}`, at: now() });
  res.json({ ok: true });
});

webhooks.post("/higgsfield", body, async (req, res) => {
  const rawBody = req.body as Buffer;
  const h = { id: req.header("webhook-id"), timestamp: req.header("webhook-timestamp"), signature: req.header("webhook-signature") };
  // Higgsfield leaves deliveries unsigned until the secret is first revealed; once we hold a secret, we require it.
  if (process.env.HIGGSFIELD_WEBHOOK_SECRET && !hf.verifyWebhook(rawBody, h)) return void res.status(401).json({ error: "bad signature" });
  try {
    const ev = JSON.parse(rawBody.toString("utf8")) as { request_id: string; status: hf.HfStatus; error?: string | null; payload?: { video?: { url?: string }; images?: { url?: string }[] } | null };
    const outcome = await applyResult(ev.request_id, ev);
    if (outcome) await onMediaOutcome(outcome);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});
