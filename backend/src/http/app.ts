/** The HTTP API the dashboard (and any agent) drives. Long jobs run in the background and report through /api/events. */
import express, { type NextFunction, type Request, type Response } from "express";
import { subscribe } from "../activity";
import { balance, checkout, ensureCatalog, getCatalog, type Sku } from "../agency/billing";
import { createProposal } from "../agency/create";
import { completeOnboarding, createBrand, ensureWatches, removeWatches, type OnboardInput } from "../agency/onboard";
import { acceptProposal, rejectProposal } from "../agency/proposals";
import { isScanning, scanBrand } from "../agency/scan";
import { schedulerState, tick } from "../agency/scheduler";
import { startRender } from "../agency/media";
import { publishProposal } from "../agency/distribute";
import { config } from "../config";
import { creemConfigured, listProducts } from "../integrations/creem";
import { higgsfieldConfigured } from "../integrations/higgsfield";
import { llmConfigured } from "../integrations/llm";
import { uploadPostConfigured } from "../integrations/publish";
import { store } from "../store";
import { POST_CHANNELS, type Brand, type Channel } from "../types";
import { HttpError, later, now, safeEqual } from "../util";
import { contractRouter } from "./contract";
import { webhooks } from "./webhooks";

const running = new Set<string>();

/** Run a long job once per key in the background; errors go to the activity feed, not the request. */
function background(key: string, fn: () => Promise<unknown>): boolean {
  if (running.has(key)) return false;
  running.add(key);
  later(fn().finally(() => running.delete(key)), `bg ${key}`);
  return true;
}

async function mustBrand(id: string): Promise<Brand> {
  const b = await store().brands.get(id);
  if (!b) throw new HttpError(404, "brand not found");
  return b;
}

/** Bearer token on every admin route; `?token=` too, because a browser EventSource cannot set headers. */
function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (!config.adminToken) return next();
  const given = req.header("authorization")?.replace(/^Bearer /, "") ?? (typeof req.query.token === "string" ? req.query.token : "");
  if (given && safeEqual(given, config.adminToken)) return next();
  next(new HttpError(401, "missing or wrong bearer token"));
}

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
    if (req.method === "OPTIONS") return void res.sendStatus(204);
    next();
  });

  // Webhooks read the raw body for signature checks, so they mount before the JSON parser.
  app.use("/api/webhooks", webhooks);
  app.use(express.json({ limit: "1mb" }));
  // The Kairos screens (frontend/), reached through the Vercel proxy (D-014).
  app.use("/k/api", contractRouter());

  app.get("/health", (_req, res) => void res.json({ ok: true, at: now() }));

  // Vercel Cron and the GitHub Actions schedule both call this in place of the timers (D-018). Vercel sends
  // CRON_SECRET as a bearer token; the admin token is accepted too, for a tick run by hand.
  app.get("/api/cron/tick", async (req, res) => {
    const given = req.header("authorization")?.replace(/^Bearer /, "") ?? "";
    const allowed = [process.env.CRON_SECRET, config.adminToken].filter((t): t is string => Boolean(t));
    if (!given || !allowed.some((t) => safeEqual(given, t))) throw new HttpError(401, "missing or wrong cron secret");
    res.json(await tick());
  });

  app.get("/api/status", async (_req, res) => {
    res.json({
      app: config.appName,
      store: store().kind,
      publicBaseUrl: config.publicBaseUrl || null,
      integrations: {
        llm: llmConfigured() ? config.llm.provider : null,
        keenable: Boolean(config.keenable.apiKey),
        creem: creemConfigured() ? config.creem.mode : null,
        higgsfield: higgsfieldConfigured(),
        uploadPost: uploadPostConfigured(),
        boat: Boolean(config.boat.apiKey),
      },
      scheduler: schedulerState(),
      pricing: {
        creditsPerPost: config.pricing.postCredits,
        creditsPerVideo: config.pricing.videoCredits,
        starterCredits: config.creem.starterCredits,
      },
    });
  });

  /* Storefront: what a startup can buy, straight from the Creem catalog. */
  app.get("/api/store", async (_req, res) => {
    let catalog = await getCatalog();
    if (!catalog.pack && creemConfigured()) catalog = await ensureCatalog();
    res.json({ mode: config.creem.mode, products: [catalog.pack, catalog.autopilot].filter(Boolean) });
  });

  /* Return page after a Creem checkout; the webhook, not this redirect, is what grants anything. */
  app.get("/api/billing/return", (req, res) => {
    res.type("html").send(`<!doctype html><meta charset="utf-8"><title>Payment received</title><body style="font-family:system-ui;padding:40px">
<h1>Thanks, payment received.</h1><p>Your credits appear in the agency within a few seconds.</p><p><small>checkout ${String(req.query.checkout_id ?? "")}</small></p></body>`);
  });

  app.get("/api/events", requireAdmin, async (req, res) => {
    const brandId = typeof req.query.brandId === "string" ? req.query.brandId : undefined;
    if (req.header("accept")?.includes("text/event-stream")) {
      res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
      res.write(": connected\n\n");
      const off = subscribe(res, brandId);
      const ping = setInterval(() => res.write(": ping\n\n"), 25_000);
      // Ended before Vercel's 300 s cap so EventSource reconnects instead of seeing an error (D-018).
      const end = process.env.VERCEL ? setTimeout(() => res.end(), 270_000) : undefined;
      req.on("close", () => {
        clearInterval(ping);
        clearTimeout(end);
        off();
      });
      return;
    }
    res.json(await store().events.find(brandId ? { brandId } : {}, { sort: "at", desc: true, limit: Number(req.query.limit) || 100 }));
  });

  const api = express.Router();
  api.use(requireAdmin);

  /* ---------- brands ---------- */

  api.post("/brands", async (req, res) => {
    const input = req.body as OnboardInput;
    if (input.channels && !input.channels.every((c) => (POST_CHANNELS as readonly string[]).includes(c))) {
      throw new HttpError(400, `channels must be among ${POST_CHANNELS.join(", ")}`);
    }
    const brand = await createBrand(input);
    if (brand.status === "onboarding") {
      background(`onboard:${brand.id}`, async () => {
        await completeOnboarding(brand.id);
        await scanBrand(brand.id, { competitors: true });
      });
    }
    res.status(202).json(brand);
  });

  api.get("/brands", async (_req, res) => void res.json(await store().brands.find({}, { sort: "createdAt", desc: true })));

  api.get("/brands/:id", async (req, res) => {
    const b = await mustBrand(req.params.id);
    res.json({ ...b, credits: await balance(b).catch(() => null) });
  });

  api.patch("/brands/:id", async (req, res) => {
    const b = await mustBrand(req.params.id);
    const allowed = ["name", "oneLiner", "audience", "voice", "keywords", "trendQueries", "competitors", "channels", "autopilot", "contactEmail", "publishWebhookUrl", "uploadPostUser", "status", "showcase", "guardrails", "team"] as const;
    const patch: Partial<Brand> = {};
    for (const k of allowed) if (k in req.body) (patch as Record<string, unknown>)[k] = req.body[k];
    if (patch.channels && !patch.channels.every((c: Channel) => (POST_CHANNELS as readonly string[]).includes(c))) throw new HttpError(400, "bad channels");
    if (patch.autopilot === true && config.agency.autopilotRequiresPlan && b.plan !== "autopilot") {
      const co = await checkout(b, "autopilot").catch(() => null);
      throw new HttpError(402, "Autopilot needs the Agency Autopilot plan", { checkoutUrl: co?.url });
    }
    const updated = (await store().brands.update(b.id, { ...patch, updatedAt: now() }))!;
    if (patch.trendQueries || patch.competitors) await ensureWatches(updated).catch(() => {});
    res.json(updated);
  });

  api.delete("/brands/:id", async (req, res) => {
    const b = await mustBrand(req.params.id);
    await removeWatches(b.id);
    await store().brands.update(b.id, { status: "paused", autopilot: false, updatedAt: now() });
    res.json({ ok: true });
  });

  api.post("/brands/:id/scan", async (req, res) => {
    const b = await mustBrand(req.params.id);
    if (b.status !== "active") throw new HttpError(409, `brand is ${b.status}`);
    if (isScanning(b.id)) return void res.status(202).json({ started: false, message: "a scan is already running; follow /api/events" });
    background(`scan:${b.id}`, () => scanBrand(b.id, { competitors: req.body?.competitors !== false }));
    res.status(202).json({ started: true, message: "scan started; follow /api/events" });
  });

  api.post("/brands/:id/onboard", async (req, res) => {
    const b = await mustBrand(req.params.id);
    const started = background(`onboard:${b.id}`, () => completeOnboarding(b.id));
    res.status(202).json({ started });
  });

  api.get("/brands/:id/signals", async (req, res) => {
    const kind = req.query.kind === "competitor_post" ? "competitor_post" : req.query.kind === "trend" ? "trend" : undefined;
    res.json(await store().signals.find({ brandId: req.params.id, kind }, { sort: "observedAt", desc: true, limit: Number(req.query.limit) || 100 }));
  });

  api.get("/brands/:id/trends", async (req, res) => {
    const list = await store().trends.find({ brandId: req.params.id }, { sort: "updatedAt", desc: true, limit: 100 });
    res.json(list.sort((a, b) => (b.score ?? 0) - (a.score ?? 0)));
  });

  api.get("/brands/:id/competitor-posts", async (req, res) => {
    const list = await store().signals.find({ brandId: req.params.id, kind: "competitor_post" }, { sort: "observedAt", desc: true, limit: 100 });
    res.json(list.sort((a, b) => (b.viralScore ?? 0) - (a.viralScore ?? 0)));
  });

  api.get("/brands/:id/watches", async (req, res) => void res.json(await store().watches.find({ brandId: req.params.id, status: "active" })));

  api.get("/brands/:id/proposals", async (req, res) => {
    const status = typeof req.query.status === "string" ? (req.query.status as never) : undefined;
    res.json(await store().proposals.find({ brandId: req.params.id, status }, { sort: "createdAt", desc: true, limit: 100 }));
  });

  /** Respond to any moment by hand: a URL (competitor post, news) or a short brief. */
  api.post("/brands/:id/remix", async (req, res) => {
    const b = await mustBrand(req.params.id);
    const { url, title, text } = req.body as { url?: string; title?: string; text?: string };
    if (!url && !text) throw new HttpError(400, "url or text is required");
    const p = await createProposal(b, { type: "manual", title: title || url || "Custom moment", url, text });
    res.status(201).json(p);
  });

  api.get("/brands/:id/credits", async (req, res) => {
    const b = await mustBrand(req.params.id);
    res.json({ balance: await balance(b), accountId: b.creemCreditAccountId ?? null, plan: b.plan });
  });

  api.post("/brands/:id/checkout", async (req, res) => {
    const b = await mustBrand(req.params.id);
    const sku = (req.body?.sku ?? "pack") as Sku;
    if (sku !== "pack" && sku !== "autopilot") throw new HttpError(400, "sku must be pack or autopilot");
    res.json(await checkout(b, sku, req.body?.successUrl));
  });

  /* ---------- proposals ---------- */

  api.get("/proposals/:id", async (req, res) => {
    const p = await store().proposals.get(req.params.id);
    if (!p) throw new HttpError(404, "proposal not found");
    res.json(p);
  });

  api.post("/proposals/:id/accept", async (req, res) => {
    res.json(await acceptProposal(req.params.id, { withVideo: req.body?.withVideo, publish: true }));
  });

  api.post("/proposals/:id/reject", async (req, res) => {
    res.json(await rejectProposal(req.params.id, req.body?.reason));
  });

  api.post("/proposals/:id/publish", async (req, res) => {
    const p = await store().proposals.get(req.params.id);
    if (!p) throw new HttpError(404, "proposal not found");
    if (p.status !== "accepted" && p.status !== "published") throw new HttpError(409, "accept the proposal first");
    res.json(await publishProposal(await mustBrand(p.brandId), p));
  });

  api.post("/proposals/:id/render", async (req, res) => {
    const p = await store().proposals.get(req.params.id);
    if (!p) throw new HttpError(404, "proposal not found");
    const kind = req.body?.kind === "video" ? "video" : "image";
    // "Make the video first" (product.md "How we charge"): the agency carries the clip's cost until the yes; the daily cap still applies.
    const first = req.body?.first === true;
    if (kind === "video" && !first && p.status !== "accepted" && p.status !== "published") {
      throw new HttpError(402, "videos render after the proposal is accepted; send first: true to make it before the yes");
    }
    await startRender(p.id, kind);
    res.json(await store().proposals.get(p.id));
  });

  app.use("/api", api);

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const status = err instanceof HttpError ? err.status : 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: (err as Error).message, ...(err instanceof HttpError && err.data ? { details: err.data } : {}) });
  });
  return app;
}
