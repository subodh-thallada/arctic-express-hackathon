/** Onboarding (product.md step 1): paste a website, the agency learns product, audience and competitors. */
import { emit } from "../activity";
import { config } from "../config";
import * as keenable from "../integrations/keenable";
import { callStructured } from "../integrations/llm";
import { store } from "../store";
import { POST_CHANNELS, type Brand, type Channel, type Competitor, type Watch, type WatchItem } from "../types";
import { HttpError, hostOf, newId, now, truncate } from "../util";
import { ensureWallet } from "./billing";
import { COMMUNITIES } from "./platforms";
import { research } from "./research";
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

export interface Profile {
  name: string;
  oneLiner: string;
  audience: string;
  voice: string;
  team: string;
  keywords: string[];
  trendQueries: string[];
  competitors: Competitor[];
  channels: Channel[];
}

/** product.md "Content rules": the never list every new company starts with. */
export const DEFAULT_GUARDRAILS = [
  "Name a competitor without a source",
  "Use a real person's face, voice or name without their consent",
  "Reuse anyone's footage, music or words",
];

export const slugOf = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

/**
 * A new Keenable Monitor on the canvas: one monitor_created per watch row it serves, from the finding that led to it
 * (a topic monitor from what the site said, the competitor monitor from the alternatives search).
 */
async function announceMonitor(brand: Brand, kind: Watch["kind"], query: string, monitorId: string): Promise<void> {
  const findings = await store().findings.find({ brandId: brand.id });
  const from = findings.find((f) => f.lane === (kind === "competitor" ? "competitors" : "site"))?.id ?? "site";
  const fresh = (await store().brands.get(brand.id)) ?? brand;
  const items = fresh.watchItems ?? deriveWatchItems(fresh);
  const ids =
    kind === "competitor"
      ? items.filter((w) => w.kind === "competitor" && w.on).map((w) => w.id)
      : items.filter((w) => w.kind === "topic" && w.target === query).map((w) => w.id);
  if (!ids.length) return;
  await store().brands.update(brand.id, { watchItems: items.map((w) => (ids.includes(w.id) ? { ...w, from } : w)) });
  for (const watchId of ids) {
    const w = items.find((x) => x.id === watchId)!;
    await emit("keenable.monitor_created", `Watching ${w.label}`, {
      brandId: brand.id, agent: "Keenable", kind: "monitor_created", action: "Monitor started", method: "Monitor", watchId, from,
      result: `monitor ${monitorId.slice(-6)}`,
    });
  }
}

/** Read the site and its market, and write the brief. Cached per site so the edited card can be saved later. */
export async function readBrief(website: string, opts: { brandId?: string; knownCompetitors?: string[] } = {}): Promise<Profile> {
  const [site] = await keenable.fetchPages([website], { maxChars: 12_000 });
  const siteText = site?.content || "";
  await emit("brand.read", `Read ${website} (${siteText.length} characters)`, {
    brandId: opts.brandId,
    agent: "Watcher",
    kind: "read",
    action: `Reading ${hostOf(website)}`,
    sourceUrl: website,
  });
  const title = site?.title || hostOf(website);
  const market = await keenable
    .search(`${title} competitors and alternatives`, { maxResults: 10, snippetMaxLength: 300 })
    .catch(() => [] as keenable.SearchResult[]);
  const marketText = market.map((r) => `- ${r.title} (${hostOf(r.url)}): ${truncate(r.snippet, 250)}`).join("\n");
  const res = await callStructured<Profile>({
    tier: "heavy",
    system: ONBOARD_SYSTEM,
    user: `Website ${website}\n\n--- SITE TEXT ---\n${truncate(siteText, 12_000)}\n\n--- MARKET SEARCH RESULTS ---\n${marketText}${
      opts.knownCompetitors?.length ? `\n\nThe founder already named these competitors: ${opts.knownCompetitors.join(", ")}` : ""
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
  const prof = { ...res.data, team: res.data.team || "Not stated on the site" };
  await store().settings.upsert({ id: `brief:${website}`, value: { profile: prof, at: now() } });
  return prof;
}

/** Every watch a new company starts with: its competitors, its topics, and the culture-wide communities. */
export function deriveWatchItems(b: Pick<Brand, "competitors" | "trendQueries">): WatchItem[] {
  const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  return [
    ...b.competitors.map((c) => ({ id: `c-${slug(c.name)}`, label: c.name, kind: "competitor" as const, target: c.website || c.name, on: true })),
    ...b.trendQueries.map((q) => ({ id: `t-${slug(q)}`, label: q, kind: "topic" as const, target: q, on: true })),
    ...COMMUNITIES.map((c) => ({ id: `m-${c.key}`, label: c.label, kind: "community" as const, target: c.url, on: true })),
  ];
}

/** Read the site, research the market, write the brief, open the wallet, and start the watches (admin path). */
export async function completeOnboarding(brandId: string): Promise<Brand> {
  const brand = await store().brands.get(brandId);
  if (!brand) throw new HttpError(404, "brand not found");
  try {
    const prof = await readBrief(brand.website, { brandId, knownCompetitors: brand.competitors.map((c) => c.name) });
    const named = new Set(brand.competitors.map((c) => c.name.toLowerCase()));
    const competitors = [...brand.competitors, ...(prof.competitors ?? []).filter((c) => c.name && !named.has(c.name.toLowerCase()))].slice(0, 6);
    const trendQueries = (prof.trendQueries ?? []).slice(0, 6);
    const updated = (await store().brands.update(brandId, {
      name: brand.name === hostOf(brand.website) && prof.name ? prof.name : brand.name,
      oneLiner: prof.oneLiner,
      audience: prof.audience,
      voice: prof.voice,
      team: prof.team,
      keywords: (prof.keywords ?? []).slice(0, 10),
      trendQueries,
      competitors,
      guardrails: brand.guardrails ?? DEFAULT_GUARDRAILS,
      watchItems: brand.watchItems ?? deriveWatchItems({ competitors, trendQueries }),
      updatedAt: now(),
    }))!;
    await emit("brand.brief", `Brief written: ${truncate(prof.oneLiner, 120)}. Watching ${competitors.length} competitors.`, {
      brandId,
      agent: "Watcher",
      kind: "think",
      action: "Company layer ready",
      data: { competitors: competitors.map((c) => c.name), trendQueries },
    });
    return finishSetup(updated);
  } catch (err) {
    await store().brands.update(brandId, { status: "failed", error: (err as Error).message.slice(0, 500), updatedAt: now() });
    await emit("brand.failed", `Onboarding failed: ${(err as Error).message.slice(0, 200)}`, { brandId });
    throw err;
  }
}

/** Wallet, monitors, the first learning, then active. Shared by both onboarding paths. */
async function finishSetup(brand: Brand): Promise<Brand> {
  const brandId = brand.id;
  let updated = await ensureWallet(brand).catch(async (err) => {
    await emit("billing.error", `Wallet not opened: ${(err as Error).message.slice(0, 160)}`, { brandId });
    return brand;
  });
  // Research first, so each monitor can point at the finding that started it (frontend/README.md "Keenable events").
  await research(updated).catch(async (err) => {
    await emit("research.error", `Research stopped: ${(err as Error).message.slice(0, 160)}`, { brandId });
  });
  await ensureWatches(updated).catch(async (err) => {
    await emit("watch.error", `Monitors not created: ${(err as Error).message.slice(0, 160)}`, { brandId });
  });
  if (!(await store().learnings.findOne({ brandId, from: "seed" }))) {
    await store().learnings.insert({
      id: newId("lrn"),
      brandId,
      from: "seed",
      text: `Tone from your company card: ${updated.voice || "not set yet"}.`,
      at: now(),
    });
  }
  updated = (await store().brands.update(brandId, { status: "active", error: undefined, updatedAt: now() }))!;
  return updated;
}

/** The Company screen's card, as the startup confirmed or edited it. */
export interface CompanyCard {
  url: string;
  name: string;
  sells: string;
  audience: string;
  tone: string;
  team: string;
  competitors: string[];
  never?: string[];
}

/**
 * Save the card: reuse the brand for this site, or create it from the cached brief with the startup's edits on top.
 * The agents only ever see what the card says (edits win over the brief).
 */
export async function saveCompanyCard(card: CompanyCard, opts: { contactEmail?: string } = {}): Promise<Brand> {
  const website = normalizeWebsite(card.url);
  const cached = (await store().settings.get(`brief:${website}`))?.value as { profile?: Profile } | undefined;
  const prof = cached?.profile ?? (await readBrief(website));
  const known = new Map((prof.competitors ?? []).map((c) => [c.name.toLowerCase(), c]));
  const competitors: Competitor[] = (card.competitors ?? [])
    .map((n) => n.trim())
    .filter(Boolean)
    .slice(0, 8)
    .map((name) => ({ name, website: known.get(name.toLowerCase())?.website }));
  const fields = {
    name: card.name?.trim() || prof.name || hostOf(website),
    oneLiner: card.sells?.trim() || prof.oneLiner,
    audience: card.audience?.trim() || prof.audience,
    voice: card.tone?.trim() || prof.voice,
    team: card.team?.trim() || prof.team,
    guardrails: (card.never ?? DEFAULT_GUARDRAILS).map((n) => n.trim()).filter(Boolean),
    competitors,
  };
  const existing = await store().brands.findOne({ website });
  if (existing) {
    const watchItems = mergeCompetitorWatches(existing.watchItems ?? deriveWatchItems(existing), competitors);
    const updated = (await store().brands.update(existing.id, { ...fields, watchItems, updatedAt: now() }))!;
    await emit("brand.updated", "Company card saved", { brandId: existing.id, agent: "Watcher", kind: "think", action: "Company card updated" });
    return existing.status === "active" ? updated : finishSetup(updated);
  }
  const trendQueries = (prof.trendQueries ?? []).slice(0, 6);
  const brand: Brand = {
    id: newId("brand"),
    website,
    ...fields,
    keywords: (prof.keywords ?? []).slice(0, 10),
    trendQueries,
    channels: ["linkedin", "x", "instagram", "tiktok", "youtube"],
    autopilot: false,
    plan: "free",
    contactEmail: opts.contactEmail,
    status: "onboarding",
    dailyBudget: 3,
    autopilotChannels: ["linkedin", "x"],
    videoTiming: "on_accept",
    watchItems: deriveWatchItems({ competitors, trendQueries }),
    createdAt: now(),
    updatedAt: now(),
  };
  await store().brands.insert(brand);
  await emit("brand.created", `Watching for ${brand.name} from now on`, { brandId: brand.id, agent: "Watcher", kind: "think", action: "Company saved" });
  return finishSetup(brand);
}

/** Competitors edited on the card become competitor watches; switched-off ones stay off. */
function mergeCompetitorWatches(items: WatchItem[], competitors: Competitor[]): WatchItem[] {
  const fresh = deriveWatchItems({ competitors, trendQueries: [] }).filter((w) => w.kind === "competitor");
  const keep = items.filter((w) => w.kind !== "competitor");
  return [...fresh.map((f) => items.find((w) => w.id === f.id) ?? f), ...keep];
}

/**
 * Keenable Monitors are the always-on trigger: one per trend topic (up to 3) and one for competitor news.
 * With a public URL they push by webhook; without one the scheduler polls their results.
 */
export async function ensureWatches(brand: Brand): Promise<Watch[]> {
  if (!config.keenable.apiKey) return [];
  const existing = await store().watches.find({ brandId: brand.id, status: "active" });
  // Monitors follow the watch list: switched-off topics and competitors get none (the free tier is 100 monitors).
  const items = brand.watchItems ?? deriveWatchItems(brand);
  const topics = items.filter((w) => w.kind === "topic" && w.on).map((w) => w.target);
  const rivals = items.filter((w) => w.kind === "competitor" && w.on).map((w) => w.label);
  const wanted: { kind: Watch["kind"]; query: string; competitor?: string }[] = topics.slice(0, 3).map((q) => ({ kind: "trend" as const, query: q }));
  if (rivals.length) {
    wanted.push({ kind: "competitor", query: `New launches, announcements, campaigns and viral posts from ${rivals.join(", ")}` });
  }
  const webhookUrl = config.publicBaseUrl ? `${config.publicBaseUrl}/api/webhooks/keenable` : undefined;
  // Monitors made before the server had a public URL were polled, and ones made by an earlier server push to its URL
  // (the Boat VM before Vercel, D-018): point both at this one.
  if (webhookUrl) {
    for (const w of existing.filter((e) => e.keenableMonitorId && (!e.webhookSecret || e.webhookUrl !== webhookUrl))) {
      const m = await keenable.attachWebhook(w.keenableMonitorId!, webhookUrl).catch(() => null);
      // A webhook that only moved may keep its secret, so the answer can come back without one.
      const secret = m?.webhook?.secret ?? w.webhookSecret;
      if (m && secret) {
        await store().watches.update(w.id, { webhookSecret: secret, webhookUrl });
        w.webhookSecret = secret;
        w.webhookUrl = webhookUrl;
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
      webhookUrl: m.webhook?.secret ? webhookUrl : undefined,
      status: "active",
      createdAt: now(),
    };
    await store().watches.insert(watch);
    out.push(watch);
    await announceMonitor(brand, w.kind, w.query, m.id);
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
