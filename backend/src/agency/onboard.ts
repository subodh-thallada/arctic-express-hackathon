/** Onboarding (product.md step 1): paste a website, the agency learns product, audience and competitors. */
import { emit } from "../activity";
import { config } from "../config";
import * as keenable from "../integrations/keenable";
import { callStructured } from "../integrations/llm";
import { store } from "../store";
import { POST_CHANNELS, type Brand, type Channel, type Competitor, type Watch } from "../types";
import { HttpError, hostOf, newId, now, truncate } from "../util";
import { ensureWallet } from "./billing";
import { ONBOARD_SCHEMA, ONBOARD_SYSTEM } from "./prompts";

export interface OnboardInput {
  website: string;
  name?: string;
  contactEmail?: string;
  channels?: Channel[];
  competitors?: Competitor[];
  autopilot?: boolean;
  publishWebhookUrl?: string;
  uploadPostUser?: string;
}

export function normalizeWebsite(raw: string): string {
  const s = raw.trim();
  if (!s) throw new HttpError(400, "website is required");
  const url = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
  if (!url.hostname.includes(".")) throw new HttpError(400, "website must be a domain");
  return url.origin + (url.pathname === "/" ? "" : url.pathname);
}

export async function createBrand(input: OnboardInput): Promise<Brand> {
  const website = normalizeWebsite(input.website);
  const existing = await store().brands.findOne({ website });
  if (existing) return existing;
  const brand: Brand = {
    id: newId("brand"),
    name: input.name?.trim() || hostOf(website),
    website,
    oneLiner: "",
    audience: "",
    voice: "",
    keywords: [],
    trendQueries: [],
    competitors: input.competitors ?? [],
    channels: input.channels?.length ? input.channels.filter((c) => POST_CHANNELS.includes(c)) : ["linkedin", "x", "instagram", "tiktok", "youtube"],
    autopilot: Boolean(input.autopilot),
    plan: "free",
    contactEmail: input.contactEmail,
    publishWebhookUrl: input.publishWebhookUrl,
    uploadPostUser: input.uploadPostUser,
    status: "onboarding",
    createdAt: now(),
    updatedAt: now(),
  };
  await store().brands.insert(brand);
  await emit("brand.created", `Onboarding ${brand.name}`, { brandId: brand.id });
  return brand;
}

interface Profile {
  name: string;
  oneLiner: string;
  audience: string;
  voice: string;
  keywords: string[];
  trendQueries: string[];
  competitors: Competitor[];
  channels: Channel[];
}

/** Read the site, research the market, write the brief, open the wallet, and start the watches. */
export async function completeOnboarding(brandId: string): Promise<Brand> {
  const brand = await store().brands.get(brandId);
  if (!brand) throw new HttpError(404, "brand not found");
  try {
    const [site] = await keenable.fetchPages([brand.website], { maxChars: 12_000 });
    const siteText = site?.content || "";
    await emit("brand.read", `Read ${brand.website} (${siteText.length} chars)`, { brandId });
    const title = site?.title || brand.name;
    const market = await keenable
      .search(`${title} competitors and alternatives`, { maxResults: 10, snippetMaxLength: 300 })
      .catch(() => [] as keenable.SearchResult[]);
    const marketText = market.map((r) => `- ${r.title} (${hostOf(r.url)}): ${truncate(r.snippet, 250)}`).join("\n");

    const res = await callStructured<Profile>({
      tier: "heavy",
      system: ONBOARD_SYSTEM,
      user: `Website ${brand.website}\n\n--- SITE TEXT ---\n${truncate(siteText, 12_000)}\n\n--- MARKET SEARCH RESULTS ---\n${marketText}${
        brand.competitors.length ? `\n\nThe founder already named these competitors: ${brand.competitors.map((c) => c.name).join(", ")}` : ""
      }`,
      toolName: "submit_brief",
      schema: ONBOARD_SCHEMA,
      maxTokens: 3000,
      validate: (d) => {
        const p = d as Partial<Profile>;
        if (!p.oneLiner || !p.trendQueries?.length) return "oneLiner and trendQueries are required";
        return null;
      },
    });
    const prof = res.data;
    const named = new Set(brand.competitors.map((c) => c.name.toLowerCase()));
    const competitors = [...brand.competitors, ...(prof.competitors ?? []).filter((c) => c.name && !named.has(c.name.toLowerCase()))].slice(0, 6);
    let updated = (await store().brands.update(brandId, {
      name: brand.name === hostOf(brand.website) && prof.name ? prof.name : brand.name,
      oneLiner: prof.oneLiner,
      audience: prof.audience,
      voice: prof.voice,
      keywords: (prof.keywords ?? []).slice(0, 10),
      trendQueries: (prof.trendQueries ?? []).slice(0, 6),
      competitors,
      updatedAt: now(),
    }))!;
    await emit("brand.brief", `Brief written: ${truncate(prof.oneLiner, 120)}. Watching ${competitors.length} competitors.`, {
      brandId,
      data: { competitors: competitors.map((c) => c.name), trendQueries: prof.trendQueries },
    });

    updated = await ensureWallet(updated).catch(async (err) => {
      await emit("billing.error", `Wallet not opened: ${(err as Error).message.slice(0, 160)}`, { brandId });
      return updated;
    });
    await ensureWatches(updated).catch(async (err) => {
      await emit("watch.error", `Monitors not created: ${(err as Error).message.slice(0, 160)}`, { brandId });
    });
    return (await store().brands.update(brandId, { status: "active", error: undefined, updatedAt: now() }))!;
  } catch (err) {
    await store().brands.update(brandId, { status: "failed", error: (err as Error).message.slice(0, 500), updatedAt: now() });
    await emit("brand.failed", `Onboarding failed: ${(err as Error).message.slice(0, 200)}`, { brandId });
    throw err;
  }
}

/**
 * Keenable Monitors are the always-on trigger: one per trend topic (up to 3) and one for competitor news.
 * With a public URL they push by webhook; without one the scheduler polls their results.
 */
export async function ensureWatches(brand: Brand): Promise<Watch[]> {
  if (!config.keenable.apiKey) return [];
  const existing = await store().watches.find({ brandId: brand.id, status: "active" });
  const wanted: { kind: Watch["kind"]; query: string; competitor?: string }[] = brand.trendQueries.slice(0, 3).map((q) => ({ kind: "trend" as const, query: q }));
  if (brand.competitors.length) {
    wanted.push({
      kind: "competitor",
      query: `New launches, announcements, campaigns and viral posts from ${brand.competitors.map((c) => c.name).join(", ")}`,
    });
  }
  const webhookUrl = config.publicBaseUrl ? `${config.publicBaseUrl}/api/webhooks/keenable` : undefined;
  // Monitors made before the server had a public URL were polled; switch them to push now that it has one.
  if (webhookUrl) {
    for (const w of existing.filter((e) => e.keenableMonitorId && !e.webhookSecret)) {
      const m = await keenable.attachWebhook(w.keenableMonitorId!, webhookUrl).catch(() => null);
      if (m?.webhook?.secret) {
        await store().watches.update(w.id, { webhookSecret: m.webhook.secret });
        w.webhookSecret = m.webhook.secret;
      }
    }
  }
  const out: Watch[] = [...existing];
  for (const w of wanted) {
    if (existing.some((e) => e.query === w.query)) continue;
    const m = await keenable.createMonitor({
      name: `${brand.name}: ${w.query}`,
      query: w.query,
      webhookUrl,
      metadata: { brandId: brand.id, kind: w.kind },
      idempotencyKey: `${brand.id}-${w.kind}-${Buffer.from(w.query).toString("base64url").slice(0, 60)}`,
    });
    const watch: Watch = {
      id: newId("watch"),
      brandId: brand.id,
      kind: w.kind,
      query: w.query,
      keenableMonitorId: m.id,
      webhookSecret: m.webhook?.secret,
      status: "active",
      createdAt: now(),
    };
    await store().watches.insert(watch);
    out.push(watch);
  }
  if (out.length > existing.length) await emit("watch.created", `${out.length - existing.length} Keenable monitor(s) watching 24/7`, { brandId: brand.id });
  return out;
}

export async function removeWatches(brandId: string): Promise<void> {
  for (const w of await store().watches.find({ brandId, status: "active" })) {
    if (w.keenableMonitorId) await keenable.deleteMonitor(w.keenableMonitorId).catch(() => {});
    await store().watches.update(w.id, { status: "deleted" });
  }
}
