/**
 * Creem (https://docs.creem.io): merchant of record for the agency. Products and checkouts sell credit packs and
 * the Autopilot plan, a customer-credits account holds each startup's balance, every accepted proposal is a debit,
 * and the prompt moderation API screens video prompts (Creem requires it for gen-AI video products).
 */
import crypto from "node:crypto";
import { config } from "../config";
import { fetchJson, safeEqual } from "../util";

export function creemConfigured(): boolean {
  return Boolean(config.creem.apiKey);
}

function call<T>(method: string, path: string, body?: unknown, extraHeaders: Record<string, string> = {}): Promise<T> {
  if (!config.creem.apiKey) throw new Error("CREEM_API_KEY is not configured");
  return fetchJson<T>(`${config.creem.baseUrl}${path}`, {
    method,
    headers: {
      "x-api-key": config.creem.apiKey,
      Accept: "application/json",
      "User-Agent": "arctic-ad-agency/0.1",
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...extraHeaders,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    timeoutMs: 25_000,
    label: `Creem ${method} ${path}`,
  });
}

/* ------------------------------- Catalog ------------------------------- */

export interface CreemProduct {
  id: string;
  name: string;
  price: number;
  currency: string;
  billing_type: "onetime" | "recurring";
  status: string;
  product_url?: string;
  external_id?: string;
}

export interface ProductInput {
  externalId: string;
  name: string;
  description: string;
  priceCents: number;
  billing: "onetime" | "monthly";
  /** Credits the purchase grants into the bucket (Creem fulfils it). */
  grantsCredits?: number;
}

/** Create the product, or update the one with the same external_id (Creem upsert semantics). */
export function upsertProduct(p: ProductInput): Promise<CreemProduct> {
  const body: Record<string, unknown> = {
    external_id: p.externalId,
    name: p.name,
    description: p.description,
    price: p.priceCents,
    currency: config.creem.currency,
    billing_type: p.billing === "monthly" ? "recurring" : "onetime",
    tax_mode: "exclusive",
    tax_category: "saas",
  };
  // The test API rejects billing_period "once" on one-time products (400 seen 2026-12-03), so send it only for plans.
  if (p.billing === "monthly") body.billing_period = "every-month";
  if (p.grantsCredits) {
    body.features = [
      {
        type: "customerCredits",
        description: `${p.grantsCredits} ad credits`,
        customer_credits: { amount: String(p.grantsCredits), unit_label: "credits", bucket_name: config.creem.bucket },
      },
    ];
  }
  return call<CreemProduct>("POST", "/v1/products", body, { "Idempotency-Key": `product-${p.externalId}-${p.priceCents}-${p.grantsCredits ?? 0}` });
}

export async function listProducts(): Promise<CreemProduct[]> {
  const r = await call<{ items?: CreemProduct[] }>("GET", "/v1/products/search?page_size=50");
  return r.items ?? [];
}

/* ------------------------------- Checkout ------------------------------- */

export interface CreemCheckout {
  id: string;
  checkout_url: string;
  status: string;
}

export function createCheckout(p: {
  productId: string;
  requestId: string;
  successUrl?: string;
  metadata: Record<string, string>;
  customerId?: string;
  email?: string;
}): Promise<CreemCheckout> {
  const customer = p.customerId ? { id: p.customerId } : p.email ? { email: p.email } : undefined;
  return call<CreemCheckout>("POST", "/v1/checkouts", {
    product_id: p.productId,
    request_id: p.requestId,
    ...(p.successUrl ? { success_url: p.successUrl } : {}),
    metadata: p.metadata,
    ...(customer ? { customer } : {}),
  });
}

/* ------------------------------- Customers & credits ------------------------------- */

export interface CreemCustomer {
  id: string;
  email: string;
  name?: string;
}

export function createCustomer(p: { email: string; name: string; externalId: string }): Promise<CreemCustomer> {
  return call<CreemCustomer>("POST", "/v1/customers", { email: p.email, name: p.name, external_id: p.externalId, suppress_test_mode_emails: true });
}

export interface CreditAccount {
  id: string;
  customer_id: string;
  name: string;
  status: "active" | "frozen" | "closed";
}

export async function listCreditAccounts(customerId: string): Promise<CreditAccount[]> {
  const r = await call<{ data?: CreditAccount[] }>("GET", `/v1/customer-credits/accounts?customer_id=${encodeURIComponent(customerId)}&limit=50`);
  return r.data ?? [];
}

export function createCreditAccount(customerId: string, initialBalance: number): Promise<CreditAccount> {
  return call<CreditAccount>("POST", "/v1/customer-credits/accounts", {
    customer_id: customerId,
    name: config.creem.bucket,
    unit_label: "credits",
    initial_balance: String(initialBalance),
  });
}

/** The customer's bucket account, created with the starter balance when it does not exist yet. */
export async function ensureCreditAccount(customerId: string, starter: number): Promise<CreditAccount> {
  const existing = (await listCreditAccounts(customerId)).find((a) => a.name === config.creem.bucket && a.status !== "closed");
  return existing ?? createCreditAccount(customerId, starter);
}

export async function getBalance(accountId: string): Promise<number> {
  const r = await call<{ balance: string }>("GET", `/v1/customer-credits/accounts/${encodeURIComponent(accountId)}/balance`);
  return Number(r.balance);
}

export interface CreditTransaction {
  id: string;
  reference: string;
  idempotency_key: string;
}

export function debit(accountId: string, p: { amount: number; reference: string; idempotencyKey: string; moderationId?: string }): Promise<CreditTransaction> {
  return call<CreditTransaction>("POST", `/v1/customer-credits/accounts/${encodeURIComponent(accountId)}/debit`, {
    amount: String(p.amount),
    reference: p.reference,
    idempotency_key: p.idempotencyKey,
    ...(p.moderationId ? { moderation_id: p.moderationId } : {}),
  });
}

export function credit(accountId: string, p: { amount: number; reference: string; idempotencyKey: string }): Promise<CreditTransaction> {
  return call<CreditTransaction>("POST", `/v1/customer-credits/accounts/${encodeURIComponent(accountId)}/credit`, {
    amount: String(p.amount),
    reference: p.reference,
    idempotency_key: p.idempotencyKey,
  });
}

export function reverse(accountId: string, transactionId: string): Promise<CreditTransaction> {
  return call<CreditTransaction>("POST", `/v1/customer-credits/accounts/${encodeURIComponent(accountId)}/reverse`, { transaction_id: transactionId });
}

/* ------------------------------- Moderation ------------------------------- */

export interface ModerationResult {
  id: string;
  decision: "allow" | "deny" | "flag";
}

export function moderatePrompt(prompt: string, externalId: string): Promise<ModerationResult> {
  return call<ModerationResult>("POST", "/v1/moderation/prompt", { prompt: prompt.slice(0, 4000), external_id: externalId });
}

/* ------------------------------- Subscriptions ------------------------------- */

export function cancelSubscription(id: string): Promise<unknown> {
  return call("POST", `/v1/subscriptions/${encodeURIComponent(id)}/cancel`, {});
}

/* ------------------------------- Webhooks ------------------------------- */

export interface WebhookEndpoint {
  id: string;
  url: string;
  delivery_mode: "http" | "cli";
  status: string;
  events: string[];
  secret?: string;
}

export const WEBHOOK_EVENTS = [
  "checkout.completed",
  "subscription.active",
  "subscription.paid",
  "subscription.canceled",
  "subscription.expired",
  "credits.granted",
  "customer_credits.exhausted",
  "refund.created",
];

export async function listWebhooks(): Promise<WebhookEndpoint[]> {
  const r = await call<{ items?: WebhookEndpoint[]; data?: WebhookEndpoint[] } | WebhookEndpoint[]>("GET", "/v1/webhooks");
  return Array.isArray(r) ? r : r.items ?? r.data ?? [];
}

export function createWebhook(p: { url?: string; mode: "http" | "cli"; name: string }): Promise<WebhookEndpoint> {
  return call<WebhookEndpoint>("POST", "/v1/webhooks", {
    ...(p.url ? { url: p.url } : {}),
    delivery_mode: p.mode,
    name: p.name,
    events: WEBHOOK_EVENTS,
  });
}

export async function webhookSecret(id: string): Promise<string> {
  const r = await call<{ secret?: string }>("GET", `/v1/webhooks/${encodeURIComponent(id)}/secret`);
  return r.secret ?? "";
}

export interface PendingEvent {
  id: string;
  event_type: string;
  /** The exact delivery body; the signature header is computed over this string. */
  body: string;
  headers?: Record<string, string>;
}

/** Events queued for a CLI-mode endpoint: how a server with no public URL still receives webhooks. */
export async function pendingEvents(endpointId: string): Promise<PendingEvent[]> {
  const r = await call<{ items?: PendingEvent[] }>("GET", `/v1/webhooks/${encodeURIComponent(endpointId)}/events/pending?limit=50`);
  return r.items ?? [];
}

export function ackEvent(endpointId: string, eventId: string, statusCode: number, responseBody = ""): Promise<unknown> {
  return call("POST", `/v1/webhooks/${encodeURIComponent(endpointId)}/events/${encodeURIComponent(eventId)}/ack`, {
    status_code: statusCode,
    response_body: responseBody.slice(0, 10_000),
  });
}

/** Creem signs the raw body with HMAC-SHA256 (hex) in the `creem-signature` header. */
export function verifyWebhook(rawBody: Buffer | string, signature: string | undefined, secret: string): boolean {
  if (!secret || !signature) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqual(expected, signature);
}

export interface CreemEvent {
  id: string;
  eventType: string;
  created_at?: number;
  object: Record<string, unknown>;
}
