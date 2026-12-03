/**
 * Money, all through Creem (D-006): each startup has a Creem customer with a credits account; packs and the
 * Autopilot plan are Creem products whose purchase grants credits into that account; accepting a proposal debits it,
 * idempotent on the proposal id, and a video that fails after acceptance gets its debit reversed.
 */
import { emit } from "../activity";
import { config } from "../config";
import * as creem from "../integrations/creem";
import { store } from "../store";
import type { Brand, Proposal } from "../types";
import { HttpError, now } from "../util";
import { ledger } from "./memory";

export type Sku = "pack" | "autopilot";

interface Catalog {
  pack?: creem.CreemProduct;
  autopilot?: creem.CreemProduct;
  syncedAt?: string;
}

export async function getCatalog(): Promise<Catalog> {
  return ((await store().settings.get("creem_catalog"))?.value as Catalog) ?? {};
}

/** Create or update the store's products. Safe to run on every boot: Creem upserts by external_id. */
export async function ensureCatalog(): Promise<Catalog> {
  if (!creem.creemConfigured()) return {};
  const p = config.pricing;
  const pack = await creem.upsertProduct({
    externalId: `ad_credits_pack_${p.packCredits}`,
    name: `${p.packCredits} ad credits`,
    description: `${p.packCredits} credits for trend-matched posts and AI videos. A post package costs ${p.postCredits} credit, a rendered video ${p.videoCredits} more. Credits only spend inside the agency.`,
    priceCents: p.packPriceCents,
    billing: "onetime",
    grantsCredits: p.packCredits,
  });
  const autopilot = await creem.upsertProduct({
    externalId: "ad_agency_autopilot_monthly",
    name: "Agency Autopilot",
    description: `24/7 trend and competitor monitoring that posts for you. Includes ${p.autopilotMonthlyCredits} credits every month.`,
    priceCents: p.autopilotPriceCents,
    billing: "monthly",
    grantsCredits: p.autopilotMonthlyCredits,
  });
  const catalog: Catalog = { pack, autopilot, syncedAt: now() };
  await store().settings.upsert({ id: "creem_catalog", value: catalog });
  return catalog;
}

function placeholderEmail(brand: Brand): string {
  return `brand+${brand.id.replace(/[^a-z0-9]/gi, "").toLowerCase()}@example.com`;
}

/** Customer plus credits account with the starter balance. Live mode needs a real email. */
export async function ensureWallet(brand: Brand): Promise<Brand> {
  if (!creem.creemConfigured()) return brand;
  let { creemCustomerId, creemCreditAccountId } = brand;
  if (!creemCustomerId) {
    const email = brand.contactEmail || (config.creem.mode === "test" ? placeholderEmail(brand) : "");
    if (!email) throw new HttpError(400, "contactEmail is required to bill this brand in live mode");
    const c = await creem.createCustomer({ email, name: brand.name, externalId: brand.id });
    creemCustomerId = c.id;
  }
  if (!creemCreditAccountId) {
    const acct = await creem.ensureCreditAccount(creemCustomerId, config.creem.starterCredits);
    creemCreditAccountId = acct.id;
  }
  const updated = (await store().brands.update(brand.id, { creemCustomerId, creemCreditAccountId, updatedAt: now() })) ?? brand;
  if (!brand.creemCreditAccountId) {
    await ledger({ brandId: brand.id, kind: "topup", title: "Starter credits", credits: config.creem.starterCredits }, `starter:${brand.id}`);
    await emit("billing.wallet", `Wallet opened with ${config.creem.starterCredits} starter credits`, { brandId: brand.id });
  }
  return updated;
}

export async function balance(brand: Brand): Promise<number | null> {
  if (!creem.creemConfigured() || !brand.creemCreditAccountId) return null;
  return creem.getBalance(brand.creemCreditAccountId);
}

export async function checkout(brand: Brand, sku: Sku, successUrl?: string): Promise<{ url: string; id: string }> {
  let catalog = await getCatalog();
  if (!catalog[sku]) catalog = await ensureCatalog();
  const product = catalog[sku];
  if (!product) throw new HttpError(503, "Creem is not configured");
  const b = await ensureWallet(brand);
  const co = await creem.createCheckout({
    productId: product.id,
    requestId: `${brand.id}:${sku}:${Date.now()}`,
    successUrl: successUrl || (config.publicBaseUrl ? `${config.publicBaseUrl}/api/billing/return` : undefined),
    metadata: { brandId: brand.id, sku },
    customerId: b.creemCustomerId,
  });
  await emit("billing.checkout", `Checkout opened for ${product.name}`, { brandId: brand.id, data: { checkoutId: co.id } });
  return { url: co.checkout_url, id: co.id };
}

export function proposalCost(p: Proposal, withVideo: boolean): { post: number; video: number } {
  return { post: config.pricing.postCredits, video: withVideo ? config.pricing.videoCredits : 0 };
}

/**
 * Debit the post (and video) credits. A retried accept reuses the same idempotency keys, so it never charges twice.
 * Throws 402 with a checkout link when the balance is short.
 */
export async function chargeProposal(brand: Brand, proposal: Proposal, withVideo: boolean): Promise<{ charged: number; postTx?: string; videoTx?: string }> {
  if (!creem.creemConfigured()) return { charged: 0 };
  const b = await ensureWallet(brand);
  const cost = proposalCost(proposal, withVideo);
  const total = cost.post + cost.video;
  const bal = await creem.getBalance(b.creemCreditAccountId!);
  if (bal < total) {
    const co = await checkout(b, "pack").catch(() => null);
    throw new HttpError(402, `Not enough credits: ${bal} left, ${total} needed`, { balance: bal, needed: total, checkoutUrl: co?.url });
  }
  const videoMedia = proposal.media.find((m) => m.kind === "video");
  const postTx = await creem.debit(b.creemCreditAccountId!, { amount: cost.post, reference: proposal.id, idempotencyKey: `${proposal.id}:post` });
  let videoTx: creem.CreditTransaction | undefined;
  if (cost.video) {
    videoTx = await creem.debit(b.creemCreditAccountId!, {
      amount: cost.video,
      reference: proposal.id,
      idempotencyKey: `${proposal.id}:video`,
      moderationId: videoMedia?.moderationId,
    });
  }
  await emit("billing.debit", `Charged ${total} credits for proposal "${proposal.content.hook.slice(0, 60)}"`, {
    brandId: brand.id,
    data: { proposalId: proposal.id, balanceAfter: bal - total },
  });
  return { charged: total, postTx: postTx.id, videoTx: videoTx?.id };
}

/** The customer only pays for what was delivered: reverse the video debit when the render fails. */
export async function refundVideo(brand: Brand, proposal: Proposal): Promise<void> {
  const txId = proposal.creditTransactions?.video;
  if (!creem.creemConfigured() || !brand.creemCreditAccountId || !txId) return;
  await creem.reverse(brand.creemCreditAccountId, txId);
  await ledger({ brandId: brand.id, kind: "refund", title: `Video failed: ${proposal.origin.title}`, credits: config.pricing.videoCredits, proposalId: proposal.id });
  await emit("billing.refund", `Video failed, ${config.pricing.videoCredits} credits returned`, { brandId: brand.id, data: { proposalId: proposal.id } });
}

/* ------------------------------- Webhooks ------------------------------- */

export async function webhookSecret(): Promise<string> {
  if (config.creem.webhookSecret) return config.creem.webhookSecret;
  const s = (await store().settings.get("creem_webhook"))?.value as { secret?: string } | undefined;
  return s?.secret ?? "";
}

/**
 * Register where Creem delivers events: our public URL when we have one, otherwise a CLI-mode endpoint whose queue
 * the scheduler drains (no tunnel needed on a laptop).
 */
export async function ensureWebhookDelivery(): Promise<{ id: string; mode: "http" | "cli" } | null> {
  if (!creem.creemConfigured()) return null;
  const url = config.publicBaseUrl ? `${config.publicBaseUrl}/api/webhooks/creem` : "";
  const mode: "http" | "cli" = url ? "http" : "cli";
  const name = url ? "ad-agency" : "ad-agency-local";
  const existing = (await creem.listWebhooks()).find((w) => (mode === "http" ? w.url === url : w.delivery_mode === "cli" && (w as { name?: string }).name === name));
  const ep = existing ?? (await creem.createWebhook({ url: url || undefined, mode, name }));
  const secret = ep.secret || (await creem.webhookSecret(ep.id));
  await store().settings.upsert({ id: "creem_webhook", value: { id: ep.id, mode, secret, url } });
  return { id: ep.id, mode };
}

export function verifySignature(raw: Buffer | string, signature: string | undefined, secret: string): boolean {
  return creem.verifyWebhook(raw, signature, secret);
}

/** Drain the CLI-mode queue: verify each event's signature exactly as an HTTP delivery would be, handle, ack. */
export async function drainPendingEvents(): Promise<number> {
  const s = (await store().settings.get("creem_webhook"))?.value as { id?: string; mode?: string; secret?: string } | undefined;
  if (!s?.id || s.mode !== "cli") return 0;
  const events = await creem.pendingEvents(s.id);
  for (const ev of events) {
    const sig = ev.headers?.["creem-signature"] ?? ev.headers?.["Creem-Signature"];
    let code = 200;
    let msg = "ok";
    if (s.secret && sig && !verifySignature(ev.body, sig, s.secret)) {
      code = 401;
      msg = "bad signature";
    } else {
      try {
        await handleCreemEvent(JSON.parse(ev.body) as creem.CreemEvent);
      } catch (err) {
        code = 500;
        msg = (err as Error).message;
      }
    }
    await creem.ackEvent(s.id, ev.id, code, msg).catch((e) => console.warn("[creem] ack failed", (e as Error).message));
  }
  return events.length;
}

function brandIdFrom(obj: Record<string, unknown>): string | undefined {
  const meta = (obj.metadata ?? {}) as Record<string, string>;
  if (meta.brandId) return meta.brandId;
  const sub = obj.subscription as { metadata?: Record<string, string> } | undefined;
  if (sub?.metadata?.brandId) return sub.metadata.brandId;
  return undefined;
}

async function brandForEvent(obj: Record<string, unknown>): Promise<Brand | null> {
  const id = brandIdFrom(obj);
  if (id) return store().brands.get(id);
  const cust = obj.customer as string | { id?: string } | undefined;
  const custId = typeof cust === "string" ? cust : cust?.id;
  return custId ? store().brands.findOne({ creemCustomerId: custId }) : null;
}

export async function handleCreemEvent(ev: creem.CreemEvent): Promise<void> {
  if (await store().processed.get(`creem:${ev.id}`)) return;
  const obj = ev.object ?? {};
  const brand = await brandForEvent(obj);
  switch (ev.eventType) {
    case "checkout.completed": {
      if (!brand) break;
      const sku = ((obj.metadata ?? {}) as Record<string, string>).sku;
      const cust = obj.customer as { id?: string } | undefined;
      if (cust?.id && !brand.creemCustomerId) await store().brands.update(brand.id, { creemCustomerId: cust.id });
      // The balance itself moves when Creem grants the product's credits; this line is the record of the purchase.
      const granted = sku === "autopilot" ? config.pricing.autopilotMonthlyCredits : config.pricing.packCredits;
      await ledger(
        {
          brandId: brand.id,
          kind: "topup",
          title: sku === "autopilot" ? "Autopilot plan, monthly credits" : `Top-up, ${granted} credits${config.creem.mode === "test" ? " (TEST payment)" : ""}`,
          credits: granted,
          transactionId: (obj.order as { transaction?: string } | undefined)?.transaction,
        },
        `checkout:${String(obj.id)}`,
      );
      await emit("billing.paid", `Payment received (${sku ?? "product"})`, { brandId: brand.id, data: { checkoutId: obj.id } });
      break;
    }
    case "subscription.active":
    case "subscription.paid": {
      if (!brand) break;
      // Buying Autopilot switches it on; the startup can still turn it off without cancelling.
      const firstActivation = brand.plan !== "autopilot";
      await store().brands.update(brand.id, {
        plan: "autopilot",
        ...(firstActivation ? { autopilot: true } : {}),
        creemSubscriptionId: obj.id as string,
        updatedAt: now(),
      });
      if (firstActivation) await emit("billing.plan", "Autopilot plan active: the agency now approves and posts on its own", { brandId: brand.id });
      break;
    }
    case "subscription.canceled":
    case "subscription.expired": {
      if (!brand) break;
      await store().brands.update(brand.id, { plan: "free", autopilot: false, updatedAt: now() });
      await emit("billing.plan", "Autopilot ended; proposals now wait for approval", { brandId: brand.id });
      break;
    }
    case "credits.granted": {
      if (!brand) break;
      const bal = await balance(brand).catch(() => null);
      await emit("billing.credits", `Credits added${bal !== null ? `, balance ${bal}` : ""}`, { brandId: brand.id });
      break;
    }
    case "customer_credits.exhausted": {
      if (!brand) break;
      await emit("billing.exhausted", "Out of credits: autopilot paused until a top-up", { brandId: brand.id });
      break;
    }
    default:
      break;
  }
  await store().processed.upsert({ id: `creem:${ev.id}`, at: now() });
}
