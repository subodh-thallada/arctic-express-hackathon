/**
 * One full agency cycle for a brand (product.md steps 2-5): collect readings, label stories, apply the trend rule,
 * judge competitor posts, and turn the best moments into proposals.
 */
import { emit } from "../activity";
import { config } from "../config";
import * as keenable from "../integrations/keenable";
import { callStructured } from "../integrations/llm";
import { googleTrends, hackerNewsFrontPage, type FeedItem } from "../integrations/sources";
import { store } from "../store";
import type { Brand, Signal, Trend } from "../types";
import { hostOf, mapLimit, newId, now, truncate } from "../util";
import { createProposal } from "./create";
import { evaluateTopic, groupByTopic } from "./detect";
import { CHANNEL_SITE, CULTURE_QUERIES, platformOf } from "./platforms";
import { CLUSTER_SCHEMA, CLUSTER_SYSTEM, FIT_SCHEMA, FIT_SYSTEM, VIRAL_SCHEMA, VIRAL_SYSTEM } from "./prompts";
import { parseEngagement, viralScore } from "./virality";

/* Shared readings (culture-wide queries and free feeds) are fetched once per window and reused by every brand. */
const shared = new Map<string, { at: number; items: Omit<Signal, "id" | "brandId">[] }>();

async function cached(key: string, ttlMs: number, load: () => Promise<Omit<Signal, "id" | "brandId">[]>) {
  const hit = shared.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.items;
  const items = await load();
  shared.set(key, { at: Date.now(), items });
  return items;
}

function fromSearch(r: keenable.SearchResult, query: string, kind: Signal["kind"], competitor?: string): Omit<Signal, "id" | "brandId"> {
  const host = hostOf(r.url);
  const engagement = parseEngagement(`${r.title} ${r.snippet}`);
  const base = {
    kind,
    source: "keenable_search",
    platform: platformOf(host),
    url: r.url,
    host,
    title: truncate(r.title, 300),
    snippet: truncate(r.snippet, 1200),
    publishedAt: r.publishedAt,
    observedAt: now(),
    query,
    competitor,
    engagement: Object.keys(engagement).length ? engagement : undefined,
  };
  return { ...base, viralScore: viralScore(base) };
}

function fromFeed(f: FeedItem): Omit<Signal, "id" | "brandId"> {
  const host = hostOf(f.url) || (f.source === "hackernews" ? "news.ycombinator.com" : "trends.google.com");
  const base = {
    kind: "trend" as const,
    source: f.source,
    platform: f.source === "hackernews" ? ("hackernews" as const) : platformOf(host),
    url: f.url,
    host,
    title: f.title,
    snippet: f.snippet,
    publishedAt: f.publishedAt,
    observedAt: now(),
    engagement: f.score !== undefined || f.comments !== undefined ? { score: f.score, comments: f.comments } : undefined,
  };
  return { ...base, viralScore: viralScore(base) };
}

/** Store readings, one per brand and URL; a repeat reading refreshes engagement but keeps the label. */
export async function saveSignals(brandId: string, items: Omit<Signal, "id" | "brandId">[]): Promise<Signal[]> {
  const fresh: Signal[] = [];
  for (const it of items) {
    if (!it.url) continue;
    const prev = await store().signals.findOne({ brandId, url: it.url });
    if (prev) {
      if (it.engagement) await store().signals.update(prev.id, { engagement: it.engagement, viralScore: Math.max(prev.viralScore ?? 0, it.viralScore ?? 0) });
      continue;
    }
    const s: Signal = { ...it, id: newId("sig"), brandId };
    await store().signals.insert(s);
    fresh.push(s);
  }
  return fresh;
}

export async function collectTrends(brand: Brand): Promise<Signal[]> {
  const items: Omit<Signal, "id" | "brandId">[] = [];
  const brandQueries = await mapLimit(brand.trendQueries.slice(0, 6), 3, (q) =>
    keenable.search(q, { maxResults: 8, publishedAfter: "3d", snippetMaxLength: 500 }).then((rs) => rs.map((r) => fromSearch(r, q, "trend"))),
  );
  for (const r of brandQueries) if (r) items.push(...r);

  const culture = await mapLimit(CULTURE_QUERIES, 3, (q) =>
    cached(`culture:${q}`, 60 * 60_000, () =>
      keenable.search(q, { maxResults: 6, publishedAfter: "7d", snippetMaxLength: 500 }).then((rs) => rs.map((r) => fromSearch(r, q, "trend"))),
    ),
  );
  for (const r of culture) if (r) items.push(...r);

  const feeds = await Promise.allSettled([
    cached("hn", 30 * 60_000, async () => (await hackerNewsFrontPage(20)).map(fromFeed)),
    cached("gtrends", 30 * 60_000, async () => (await googleTrends("US")).slice(0, 15).map(fromFeed)),
  ]);
  for (const f of feeds) if (f.status === "fulfilled") items.push(...f.value);

  // Monitors without a webhook are read here; with a webhook their results arrive on their own.
  if (!config.publicBaseUrl) {
    for (const w of await store().watches.find({ brandId: brand.id, status: "active" })) {
      if (!w.keenableMonitorId) continue;
      const results = await keenable.monitorResults(w.keenableMonitorId).catch(() => []);
      for (const r of results) items.push(monitorSignal(r, w.query, w.kind === "competitor" ? "competitor_post" : "trend"));
    }
  }
  return saveSignals(brand.id, items);
}

export function monitorSignal(r: keenable.MonitorResult, query: string, kind: Signal["kind"]): Omit<Signal, "id" | "brandId"> {
  const host = hostOf(r.url);
  const base = {
    kind,
    source: "keenable_monitor",
    platform: platformOf(host),
    url: r.url,
    host,
    title: r.title ?? r.url,
    snippet: r.summary ?? "",
    publishedAt: r.published_at ?? undefined,
    observedAt: now(),
    query,
  };
  return { ...base, viralScore: viralScore(base) };
}

export async function collectCompetitorPosts(brand: Brand): Promise<Signal[]> {
  const jobs = brand.competitors.slice(0, 5).flatMap((c) => brand.channels.map((ch) => ({ c, ch })));
  const results = await mapLimit(jobs, 4, ({ c, ch }) =>
    keenable
      .search(`"${c.name}"`, {
        site: CHANNEL_SITE[ch],
        maxResults: 5,
        publishedAfter: "14d",
        snippetMaxLength: 800,
        objective: `Posts published by ${c.name}${c.website ? ` (${c.website})` : ""} or about its product, a competitor of ${brand.name}`,
      })
      .then((rs) => rs.map((r) => fromSearch(r, `${c.name} on ${ch}`, "competitor_post", c.name))),
  );
  return saveSignals(brand.id, results.flatMap((r) => r ?? []));
}

/* ------------------------------- Labelling and the trend rule ------------------------------- */

interface ClusterOut {
  assignments: { id: string; topic: string; relevant: boolean }[];
  topics: { label: string; summary: string }[];
}

export async function labelSignals(brand: Brand): Promise<number> {
  const recent = await store().signals.find({ brandId: brand.id, kind: "trend" }, { sort: "observedAt", desc: true, limit: 400 });
  const unlabelled = recent.filter((s) => !s.topic).slice(0, 80);
  if (!unlabelled.length) return 0;
  const trends = await store().trends.find({ brandId: brand.id }, { sort: "updatedAt", desc: true, limit: 40 });
  const res = await callStructured<ClusterOut>({
    tier: "fast",
    system: CLUSTER_SYSTEM,
    user: `Brand: ${brand.name}: ${brand.oneLiner}\nMarket keywords: ${brand.keywords.join(", ")}\n\nExisting topic labels:\n${
      trends.map((t) => `- ${t.topic}`).join("\n") || "(none)"
    }\n\nPages:\n${unlabelled.map((s) => `${s.id} | ${s.host} | ${s.title} | ${truncate(s.snippet, 220)}`).join("\n")}`,
    toolName: "submit_topics",
    schema: CLUSTER_SCHEMA,
    maxTokens: 6000,
  });
  const summaries = new Map(res.data.topics.map((t) => [t.label.toLowerCase().trim(), t.summary]));
  const ids = new Set(unlabelled.map((s) => s.id));
  for (const a of res.data.assignments) {
    if (!ids.has(a.id)) continue;
    await store().signals.update(a.id, { topic: a.relevant ? a.topic.toLowerCase().trim() : "_irrelevant" });
  }
  await store().settings.upsert({ id: `topic_summaries:${brand.id}`, value: Object.fromEntries(summaries) });
  return res.data.assignments.length;
}

export async function detectTrends(brand: Brand, at = new Date()): Promise<Trend[]> {
  const signals = await store().signals.find({ brandId: brand.id, kind: "trend" }, { sort: "observedAt", desc: true, limit: 600 });
  const groups = groupByTopic(signals.filter((s) => s.topic && s.topic !== "_irrelevant"));
  const summaries = ((await store().settings.get(`topic_summaries:${brand.id}`))?.value ?? {}) as Record<string, string>;
  const changed: Trend[] = [];
  for (const [topic, list] of groups) {
    const v = evaluateTopic(list, at, {
      minSources: config.agency.minIndependentSources,
      windowHours: config.agency.trendWindowHours,
      viralThreshold: config.agency.viralThreshold,
    });
    if (!v.signals.length) continue;
    const prev = await store().trends.findOne({ brandId: brand.id, topic });
    const t: Trend = {
      id: prev?.id ?? newId("trend"),
      brandId: brand.id,
      topic,
      summary: summaries[topic] ?? prev?.summary ?? v.signals[0].title,
      signalIds: v.signals.map((s) => s.id),
      hosts: v.hosts,
      platforms: v.platforms,
      firstSeen: v.firstSeen,
      lastSeen: v.lastSeen,
      velocity: v.velocity,
      status: v.status,
      fitScore: prev?.fitScore,
      fitReason: prev?.fitReason,
      proposalId: prev?.proposalId,
      createdAt: prev?.createdAt ?? now(),
      updatedAt: now(),
    };
    await store().trends.upsert(t);
    if (!prev || prev.status !== t.status || prev.hosts.length !== t.hosts.length) changed.push(t);
    if (t.status === "confirmed" && prev?.status !== "confirmed") {
      await emit("trend.confirmed", `Trend confirmed: "${topic}" on ${t.hosts.length} independent sites`, { brandId: brand.id, data: { trendId: t.id } });
    }
  }
  return changed;
}

/* ------------------------------- Picking moments ------------------------------- */

interface FitOut {
  items: { id: string; fit: number; reason: string; angle: string }[];
}

async function scoreFit(brand: Brand, trends: Trend[]): Promise<Map<string, FitOut["items"][number]>> {
  if (!trends.length) return new Map();
  const res = await callStructured<FitOut>({
    tier: "fast",
    system: FIT_SYSTEM,
    user: `Brand: ${brand.name}: ${brand.oneLiner}\nAudience: ${brand.audience}\n\nTrends:\n${trends
      .map((t) => `${t.id} | ${t.topic} | ${t.summary} | ${t.hosts.length} sites, ${t.platforms.join("/")}`)
      .join("\n")}`,
    toolName: "submit_fit",
    schema: FIT_SCHEMA,
    maxTokens: 3000,
  });
  return new Map(res.data.items.map((i) => [i.id, i]));
}

interface ViralOut {
  items: { id: string; relevant: boolean; score: number; mechanism: string }[];
}

async function judgeCompetitorPosts(brand: Brand, posts: Signal[]): Promise<Map<string, ViralOut["items"][number]>> {
  if (!posts.length) return new Map();
  const lines = posts.map(
    (p) => `${p.id} | ${p.platform} | ${p.competitor} | published ${p.publishedAt ?? "?"} | ${p.title} | ${truncate(p.snippet, 400)}`,
  );
  const res = await callStructured<ViralOut>({
    tier: "fast",
    system: VIRAL_SYSTEM,
    user: `Competitors of ${brand.name} (${brand.oneLiner}): ${brand.competitors.map((c) => c.name).join(", ")}.\n\n${lines.join("\n")}`,
    toolName: "submit_virality",
    schema: VIRAL_SCHEMA,
    maxTokens: 3000,
  });
  return new Map(res.data.items.map((i) => [i.id, i]));
}

export interface ScanReport {
  brandId: string;
  newSignals: number;
  newCompetitorPosts: number;
  confirmedTrends: number;
  proposals: string[];
  errors: string[];
}

/** One scan per brand at a time, whoever asks (scheduler, API, webhook): two at once would propose the same trend twice. */
const inFlight = new Map<string, Promise<ScanReport>>();

export function scanBrand(brandId: string, opts: { competitors?: boolean } = {}): Promise<ScanReport> {
  const running = inFlight.get(brandId);
  if (running) return running;
  const job = runScan(brandId, opts).finally(() => inFlight.delete(brandId));
  inFlight.set(brandId, job);
  return job;
}

export function isScanning(brandId: string): boolean {
  return inFlight.has(brandId);
}

async function runScan(brandId: string, opts: { competitors?: boolean }): Promise<ScanReport> {
  const brand = await store().brands.get(brandId);
  if (!brand) throw new Error("brand not found");
  const report: ScanReport = { brandId, newSignals: 0, newCompetitorPosts: 0, confirmedTrends: 0, proposals: [], errors: [] };
  const step = async <T>(name: string, fn: () => Promise<T>): Promise<T | undefined> => {
    try {
      return await fn();
    } catch (err) {
      report.errors.push(`${name}: ${(err as Error).message.slice(0, 200)}`);
      return undefined;
    }
  };

  await emit("scan.started", `Scanning trends${opts.competitors !== false ? " and competitors" : ""}`, { brandId });
  report.newSignals = (await step("trends", () => collectTrends(brand)))?.length ?? 0;
  if (opts.competitors !== false) report.newCompetitorPosts = (await step("competitors", () => collectCompetitorPosts(brand)))?.length ?? 0;
  await step("label", () => labelSignals(brand));
  await step("detect", () => detectTrends(brand));

  let budget = config.agency.maxProposalsPerScan;

  // Confirmed trends that fit the brand and have no proposal yet.
  const open = (await store().trends.find({ brandId, status: "confirmed" })).filter((t) => !t.proposalId);
  report.confirmedTrends = open.length;
  const unscored = open.filter((t) => t.fitScore == null);
  const fits = (await step("fit", () => scoreFit(brand, unscored))) ?? new Map();
  for (const t of unscored) {
    const f = fits.get(t.id);
    if (f) await store().trends.update(t.id, { fitScore: f.fit, fitReason: `${f.reason} Angle: ${f.angle}` });
  }
  const candidates = (await store().trends.find({ brandId, status: "confirmed" }))
    .filter((t) => !t.proposalId && (t.fitScore ?? 0) >= 0.6)
    .sort((a, b) => (b.fitScore ?? 0) - (a.fitScore ?? 0));
  for (const t of candidates) {
    if (budget <= 0) break;
    const signals = (await Promise.all(t.signalIds.slice(0, 10).map((id) => store().signals.get(id)))).filter(Boolean) as Signal[];
    const p = await step("create(trend)", () => createProposal(brand, { type: "trend", trend: t, signals, angle: t.fitReason }));
    if (p) {
      await store().trends.update(t.id, { proposalId: p.id });
      report.proposals.push(p.id);
      budget--;
    }
  }

  // Competitor posts that are taking off.
  const posts = (await store().signals.find({ brandId, kind: "competitor_post" }, { sort: "observedAt", desc: true, limit: 60 })).filter((p) => !p.used);
  const unjudged = posts.filter((p) => p.mechanism == null).slice(0, 40);
  const judged = (await step("virality", () => judgeCompetitorPosts(brand, unjudged))) ?? new Map();
  for (const p of unjudged) {
    const j = judged.get(p.id);
    if (!j) continue;
    if (!j.relevant) {
      // The search matched the name, but the post is neither by nor about the competitor: never remix it.
      await store().signals.update(p.id, { viralScore: 0, mechanism: "", used: true });
      continue;
    }
    // Heuristic from visible counts, or the analyst's read discounted because it cannot see the counters.
    const score = Math.max(p.viralScore ?? 0, j.score * 0.9);
    await store().signals.update(p.id, { viralScore: score, mechanism: j.mechanism });
  }
  const hot = (await store().signals.find({ brandId, kind: "competitor_post" }, { sort: "observedAt", desc: true, limit: 60 }))
    .filter((p) => !p.used && (p.viralScore ?? 0) >= config.agency.viralThreshold)
    .sort((a, b) => (b.viralScore ?? 0) - (a.viralScore ?? 0));
  for (const post of hot) {
    if (budget <= 0) break;
    await emit("competitor.viral", `${post.competitor} post may go viral on ${post.platform} (${Math.round((post.viralScore ?? 0) * 100)}%)`, {
      brandId,
      data: { url: post.url },
    });
    const p = await step("create(remix)", () => createProposal(brand, { type: "competitor_post", post, mechanism: post.mechanism }));
    await store().signals.update(post.id, { used: true });
    if (p) {
      report.proposals.push(p.id);
      budget--;
    }
  }

  await store().brands.update(brandId, { lastScanAt: now() });
  await emit(
    "scan.done",
    `Scan done: ${report.newSignals} new readings, ${report.newCompetitorPosts} competitor posts, ${report.proposals.length} proposals${
      report.errors.length ? `, ${report.errors.length} errors` : ""
    }`,
    { brandId, data: report },
  );
  return report;
}
