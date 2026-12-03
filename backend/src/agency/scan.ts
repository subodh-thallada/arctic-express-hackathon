/**
 * One full agency cycle for a brand (product.md "What it does" 2-5): read what the watch list points at, label
 * stories, score every story with the product.md confidence score (D-013), judge competitor posts, and turn the
 * best moments into packs. Each step is narrated to the agent strip.
 */
import { emit } from "../activity";
import { config } from "../config";
import * as keenable from "../integrations/keenable";
import { callStructured } from "../integrations/llm";
import * as radar from "../integrations/radar";
import { googleTrends, hackerNewsFrontPage, type FeedItem } from "../integrations/sources";
import { store } from "../store";
import { POST_CHANNELS, type Brand, type Channel, type PostFormat, type Signal, type Trend, type WatchItem } from "../types";
import { hostOf, mapLimit, newId, now, truncate } from "../util";
import { createProposal } from "./create";
import { evaluateTopic, groupByTopic } from "./detect";
import { deriveWatchItems, slugOf } from "./onboard";
import { CHANNEL_SITE, COMMUNITIES, COMMUNITY_PLATFORMS, FORMAT_PAGES, NETWORK_LABEL, VIRAL_QUERY, VIRAL_SITE, platformOf } from "./platforms";
import { CLUSTER_SCHEMA, CLUSTER_SYSTEM, FIT_SCHEMA, FIT_SYSTEM, FORMAT_FAMILIES, FORMAT_PAGE_PROMPT, FORMAT_SCHEMA, FORMAT_SYSTEM, VIRAL_SCHEMA, VIRAL_SYSTEM } from "./prompts";
import { decide, scoreParts } from "./score";
import { engagementTotal, parseEngagement, viralScore } from "./virality";

type Reading = Omit<Signal, "id" | "brandId">;

/* Shared readings (culture-wide queries and free feeds) are fetched once per window and reused by every brand. */
const shared = new Map<string, { at: number; items: Reading[] }>();

async function cached(key: string, ttlMs: number, load: () => Promise<Reading[]>) {
  const hit = shared.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.items;
  const items = await load();
  shared.set(key, { at: Date.now(), items });
  return items;
}

function fromSearch(r: keenable.SearchResult, query: string, kind: Signal["kind"], competitor?: string): Reading {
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

function fromFeed(f: FeedItem): Reading {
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
export async function saveSignals(brandId: string, items: Reading[]): Promise<Signal[]> {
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

/**
 * The brand's watch list, with every community brought up to the current definitions: a brand saved before a
 * community existed gets it switched on; one the startup switched off stays off.
 */
export function watchList(brand: Brand): WatchItem[] {
  const items = brand.watchItems ?? deriveWatchItems(brand);
  const byId = new Map(items.map((w) => [w.id, w]));
  const communities = COMMUNITIES.map((c) => {
    const prev = byId.get(`m-${c.key}`);
    return { id: `m-${c.key}`, label: c.label, kind: "community" as const, target: c.url, on: prev?.on ?? true, pinned: prev?.pinned };
  });
  return [...items.filter((w) => w.kind !== "community"), ...communities];
}

function communityOn(brand: Brand): Set<string> {
  return new Set(watchList(brand).filter((w) => w.kind === "community" && w.on).map((w) => w.id.slice(2)));
}

function radarReading(item: radar.RadarItem, platform: Signal["platform"], source: string, kind: Signal["kind"] = "trend"): Reading {
  const host = hostOf(item.url);
  const base = {
    kind,
    source,
    platform,
    url: item.url,
    host,
    title: truncate(item.title, 300),
    snippet: truncate(item.snippet, 800),
    publishedAt: now(),
    observedAt: now(),
    engagement: item.volume ? { score: item.volume } : undefined,
  };
  return { ...base, viralScore: viralScore(base) };
}

/** Public trend pages, read once per window and shared by every brand that follows them. */
async function radarFeeds(on: Set<string>): Promise<Reading[]> {
  const jobs: Promise<Reading[]>[] = [];
  const add = (key: string, ttlMs: number, load: () => Promise<Reading[]>) => on.has(key) && jobs.push(cached(`radar:${key}`, ttlMs, load));
  add("x-trending", 30 * 60_000, async () => (await radar.xTrending()).map((i) => radarReading(i, "x", "radar:getdaytrends")));
  add("bluesky", 30 * 60_000, async () => (await radar.blueskyTrending()).map((i) => radarReading(i, "web", "radar:bluesky")));
  add("tiktok-sounds", 6 * 60 * 60_000, async () => (await radar.tiktokSounds()).map((i) => radarReading(i, "tiktok", "radar:tokchart")));
  add("shorts", 60 * 60_000, async () => (await radar.youtubeTrending()).map((i) => radarReading(i, "youtube", "radar:kworb")));
  add("hn", 30 * 60_000, async () => (await hackerNewsFrontPage(20)).map(fromFeed));
  add("gtrends", 30 * 60_000, async () => (await googleTrends("US")).slice(0, 15).map(fromFeed));
  // The weekly format pages name short-video formats; Keenable reads them and lists each one.
  for (const page of FORMAT_PAGES) {
    add(page.key, 12 * 60 * 60_000, async () => {
      const [res] = await keenable.fetchPages([page.url], { prompt: FORMAT_PAGE_PROMPT, maxAgeHours: 24 });
      return (res?.content ?? "")
        .split("\n")
        .map((l) => l.replace(/^[-*\d.\s]+/, "").trim())
        .filter((l) => l.includes("|"))
        .slice(0, 12)
        .map((line) => {
          const [name, date, how, stage] = line.split("|").map((x) => x.trim());
          return radarReading(
            { title: `${NETWORK_LABEL[page.network]} format: ${name}`, url: `${page.url}#${encodeURIComponent(name.toLowerCase().replace(/\s+/g, "-"))}`, snippet: [how, stage, date].filter(Boolean).join(" · ") },
            page.network,
            "radar:formats",
            "viral_post",
          );
        });
    });
  }
  const settled = await Promise.allSettled(jobs);
  return settled.flatMap((s) => (s.status === "fulfilled" ? s.value : []));
}

/** Hosts of switched-off site watches: never searched, never counted in a score. */
export function mutedHosts(brand: Brand): Set<string> {
  return new Set(watchList(brand).filter((w) => w.kind === "site" && !w.on).map((w) => w.target.toLowerCase()));
}

export async function collectTrends(brand: Brand): Promise<Signal[]> {
  const items: Reading[] = [];
  const watches = watchList(brand);
  const muted = [...mutedHosts(brand)];
  const focus = brand.focus?.trim();
  // The focus line is read first, so the lanes visibly react to it.
  const topics = [...(focus ? [focus] : []), ...watches.filter((w) => w.kind === "topic" && w.on).map((w) => w.target)].slice(0, 7);
  for (const q of topics.slice(0, 3)) {
    await emit("watch.search", `Searching the live web for "${truncate(q, 80)}"`, {
      brandId: brand.id,
      agent: "Watcher",
      kind: "read",
      action: q === focus ? "Reading your focus first" : "Searching a topic",
    });
  }
  const topicResults = await mapLimit(topics, 3, (q) =>
    keenable
      .search(q, { maxResults: 8, publishedAfter: "3d", snippetMaxLength: 500, excludeDomains: muted })
      .then((rs) => rs.map((r) => fromSearch(r, q, "trend"))),
  );
  for (const r of topicResults) if (r) items.push(...r);

  const on = communityOn(brand);
  const communities = COMMUNITIES.filter((c) => on.has(c.key));
  const searchCommunities = await mapLimit(
    communities.filter((c) => c.query || c.key === "reddit"),
    3,
    (c) =>
      c.key === "reddit"
        ? keenable
            .search(brand.keywords.slice(0, 4).join(" OR ") || brand.name, { site: "reddit.com", maxResults: 6, publishedAfter: "7d", snippetMaxLength: 500 })
            .then((rs) => rs.map((r) => fromSearch(r, "reddit", "trend")))
        : cached(`culture:${c.query}`, 60 * 60_000, () =>
            keenable.search(c.query!, { maxResults: 6, publishedAfter: "7d", snippetMaxLength: 500 }).then((rs) => rs.map((r) => fromSearch(r, c.query!, "trend"))),
          ),
  );
  for (const r of searchCommunities) if (r) items.push(...r);
  const radarItems = await radarFeeds(on);
  items.push(...radarItems.filter((r) => r.kind === "trend"));
  // Format pages land as viral posts, so the format analyst reads them with the rest.
  await saveSignals(brand.id, radarItems.filter((r) => r.kind === "viral_post"));

  // Sites the startup added: what those pages say about its market.
  const sites = watches.filter((w) => w.kind === "site" && w.on && w.addedByUser);
  const siteResults = await mapLimit(sites, 3, (w) =>
    keenable
      .search(brand.keywords.slice(0, 3).join(" ") || brand.name, { site: w.target, maxResults: 5, publishedAfter: "14d", snippetMaxLength: 500 })
      .then((rs) => rs.map((r) => fromSearch(r, `site:${w.target}`, "trend"))),
  );
  for (const r of siteResults) if (r) items.push(...r);

  // Monitors without a webhook are read here; with a webhook their results arrive on their own.
  if (!config.publicBaseUrl) {
    for (const w of await store().watches.find({ brandId: brand.id, status: "active" })) {
      if (!w.keenableMonitorId) continue;
      const results = await keenable.monitorResults(w.keenableMonitorId).catch(() => []);
      for (const r of results) items.push(monitorSignal(r, w.query, w.kind === "competitor" ? "competitor_post" : "trend"));
    }
  }
  const mutedSet = new Set(muted);
  const fresh = await saveSignals(brand.id, items.filter((i) => !mutedSet.has(i.host)));
  for (const w of watches.filter((x) => x.kind === "topic" && x.on)) await monitorTick(brand, w.id, w.label, fresh.filter((s) => s.query === w.target));
  for (const c of communities.filter((x) => x.feed || x.query || x.key === "reddit")) {
    await monitorTick(brand, `m-${c.key}`, c.label, fresh.filter((s) => communityOf(s) === c.key));
  }
  for (const s of fresh.slice(0, 6)) {
    await emit("watch.read", `Something new: "${truncate(s.title, 100)}"`, {
      brandId: brand.id,
      agent: "Watcher",
      kind: "read",
      action: `Reading ${s.host}`,
      sourceUrl: s.url,
    });
  }
  return fresh;
}

export function monitorSignal(r: keenable.MonitorResult, query: string, kind: Signal["kind"]): Reading {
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
  const on = new Set(watchList(brand).filter((w) => w.kind === "competitor" && w.on).map((w) => w.label.toLowerCase()));
  const rivals = brand.competitors.filter((c) => on.has(c.name.toLowerCase())).slice(0, 5);
  const jobs = rivals.flatMap((c) => brand.channels.map((ch) => ({ c, ch })));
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
  const fresh = await saveSignals(brand.id, results.flatMap((r) => r ?? []));
  for (const c of rivals) await monitorTick(brand, `c-${slugOf(c.name)}`, c.name, fresh.filter((s) => s.competitor === c.name));
  if (rivals.length) {
    await emit("watch.competitors", `Read ${fresh.length} new posts from ${rivals.map((c) => c.name).join(", ")}`, {
      brandId: brand.id,
      agent: "Watcher",
      kind: "read",
      action: "Reading competitor posts",
      sourceUrl: fresh[0]?.url,
    });
  }
  return fresh;
}

/* ------------------------------- Viral posts and their formats ------------------------------- */

const VIDEO_POST = /tiktok\.com\/@[^/]+\/video\/\d+/;
const looked = new Map<string, radar.TikTokStats | null>();

/**
 * Viral posts on every network the startup follows, not only its competitors: one search in its own market and one
 * shared search for what is taking off on that network. TikTok posts get their public numbers from RapidAPI.
 */
export async function collectViralPosts(brand: Brand): Promise<Signal[]> {
  const on = communityOn(brand);
  const networks = (Object.keys(VIRAL_SITE) as Channel[]).filter((n) => COMMUNITIES.some((c) => c.viral === n && on.has(c.key)));
  if (!networks.length) return [];
  const market = brand.keywords.slice(0, 3).join(" ") || brand.oneLiner.slice(0, 80);
  const jobs = networks.flatMap((n) => [
    { n, q: market, shared: false },
    { n, q: VIRAL_QUERY[n], shared: true },
  ]);
  await emit("watch.viral", `Looking for posts taking off on ${networks.map((n) => NETWORK_LABEL[n]).join(", ")}`, {
    brandId: brand.id, agent: "Watcher", kind: "read", action: "Reading viral posts",
  });
  const results = await mapLimit(jobs, 4, ({ n, q, shared }) => {
    const run = () =>
      keenable
        .search(q, {
          site: VIRAL_SITE[n],
          maxResults: 6,
          publishedAfter: "7d",
          snippetMaxLength: 900,
          objective: `Posts with very high engagement (many reactions, comments, reposts or views)${shared ? "" : ` about ${market}`} whose format a startup could reuse`,
        })
        .then((rs) => rs.map((r) => ({ ...fromSearch(r, `viral ${n}: ${q}`, "viral_post"), platform: n })));
    return shared ? cached(`viral:${n}`, 2 * 60 * 60_000, run) : run();
  });
  const items = results.flatMap((r) => r ?? []);

  // Real counts for TikTok posts: the snippet rarely carries them.
  if (radar.rapidConfigured()) {
    let budget = config.radar.tiktokLookupsPerScan;
    for (const it of items) {
      if (!VIDEO_POST.test(it.url) || budget <= 0) continue;
      let stats = looked.get(it.url);
      if (stats === undefined) {
        budget--;
        stats = await radar.tiktokStats(it.url).catch(() => null);
        looked.set(it.url, stats);
      }
      if (!stats) continue;
      it.engagement = { views: stats.views, likes: stats.likes, comments: stats.comments, shares: stats.shares };
      if (stats.description) it.snippet = truncate(`${stats.description} (${stats.views ?? "?"} views, ${stats.likes ?? "?"} likes)`, 900);
      it.viralScore = viralScore(it);
    }
  }
  const fresh = await saveSignals(brand.id, items);
  for (const n of networks) {
    const c = COMMUNITIES.find((x) => x.viral === n && on.has(x.key));
    if (c) await monitorTick(brand, `m-${c.key}`, c.label, fresh.filter((s) => s.platform === n).sort((a, b) => (b.viralScore ?? 0) - (a.viralScore ?? 0)));
  }
  for (const s of fresh.sort((a, b) => (b.viralScore ?? 0) - (a.viralScore ?? 0)).slice(0, 4)) {
    await emit("watch.viral_post", `"${truncate(s.title, 90)}"${s.engagement ? ` (${engagementLine(s)})` : ""}`, {
      brandId: brand.id, agent: "Watcher", kind: "read", action: `Reading a viral ${NETWORK_LABEL[s.platform as Channel] ?? s.platform} post`, sourceUrl: s.url,
    });
  }
  return fresh;
}

const SOURCE_COMMUNITY: Record<string, string> = {
  "radar:getdaytrends": "x-trending",
  "radar:bluesky": "bluesky",
  "radar:tokchart": "tiktok-sounds",
  "radar:kworb": "shorts",
  hackernews: "hn",
  google_trends: "gtrends",
};

function communityOf(s: Signal): string | undefined {
  if (SOURCE_COMMUNITY[s.source]) return SOURCE_COMMUNITY[s.source];
  if (s.query === "reddit") return "reddit";
  return COMMUNITIES.find((c) => c.query && c.query === s.query)?.key;
}

/** A watch's check on the canvas: fired with what is new, or checked with nothing new (one event per watch per scan). */
async function monitorTick(brand: Brand, watchId: string, label: string, fresh: Signal[]): Promise<void> {
  const top = fresh[0];
  await emit(top ? "keenable.monitor_fired" : "keenable.monitor_checked", top ? `${label}: "${truncate(top.title, 90)}"` : `${label}: nothing new`, {
    brandId: brand.id,
    agent: "Keenable",
    kind: top ? "monitor_fired" : "monitor_checked",
    action: top ? "Monitor fired" : "Monitor checked",
    method: "Monitor",
    watchId,
    sourceUrl: top?.url,
    result: top ? `${fresh.length} new on ${top.host}` : "nothing new",
  });
}

function engagementLine(s: Signal): string {
  const e = s.engagement ?? {};
  const fmt = (n?: number) => (n === undefined ? "" : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(n));
  return [e.views && `${fmt(e.views)} views`, e.likes && `${fmt(e.likes)} likes`, e.comments && `${fmt(e.comments)} comments`, e.shares && `${fmt(e.shares)} shares`, e.score && `${fmt(e.score)} points`]
    .filter(Boolean)
    .join(", ");
}

/** The model sometimes returns the skeleton as one string; the Writer needs lines. */
export function skeletonLines(raw: unknown): string[] {
  const list = Array.isArray(raw) ? raw.map(String) : String(raw ?? "").split(/\n|(?:^|\s)\d+[.)]\s|;/);
  return list.map((l) => l.trim()).filter(Boolean).slice(0, 6);
}

interface FormatOut {
  items: { id: string; relevant: boolean; viral: number; network: Channel; formatLabel: string; skeleton: string[]; hook: string; why: string }[];
}

/** Name each new viral post's reusable format; posts sharing a format group into one story. */
export async function analyseFormats(brand: Brand): Promise<number> {
  const posts = (await store().signals.find({ brandId: brand.id, kind: "viral_post" }, { sort: "observedAt", desc: true, limit: 200 })).filter((s) => !s.topic).slice(0, 30);
  if (!posts.length) return 0;
  await emit("verify.formats", `Reading ${posts.length} viral posts for the format behind each one`, {
    brandId: brand.id, agent: "Verifier", kind: "think", action: "Naming the formats",
  });
  const known = [...new Set((await store().trends.find({ brandId: brand.id }, { sort: "updatedAt", desc: true, limit: 80 })).filter((t) => t.format).map((t) => t.topic.slice(4)))];
  const res = await callStructured<FormatOut>({
    tier: "fast",
    system: FORMAT_SYSTEM,
    user: `Existing format labels:\n${known.map((k) => `- ${k}`).join("\n") || "(none)"}\n\nPosts:\n${posts
      .map((p) => `${p.id} | ${p.platform} | ${p.engagement ? engagementLine(p) : "no counts shown"} | ${p.title} | ${truncate(p.snippet, 500)}`)
      .join("\n")}`,
    toolName: "submit_formats",
    schema: FORMAT_SCHEMA,
    maxTokens: 6000,
  });
  const ids = new Set(posts.map((p) => p.id));
  for (const f of res.data.items) {
    if (!ids.has(f.id)) continue;
    const post = posts.find((p) => p.id === f.id)!;
    if (!f.relevant) {
      await store().signals.update(f.id, { topic: "_irrelevant" });
      continue;
    }
    const label = f.formatLabel.toLowerCase().trim().replace(/\s+/g, " ");
    // A post that fits no known family cannot group with others, so it never becomes a format trend.
    if (!(FORMAT_FAMILIES as readonly string[]).includes(label)) {
      await store().signals.update(f.id, { topic: "_ungrouped" });
      continue;
    }
    const network = (POST_CHANNELS as readonly string[]).includes(f.network) ? f.network : (post.platform as Channel);
    await store().signals.update(f.id, {
      // Grouped per network: a LinkedIn list post and a TikTok list video are different formats to copy.
      topic: `fmt:${network}:${label}`,
      format: { network, name: label, skeleton: skeletonLines(f.skeleton), hook: f.hook, why: f.why },
      // Visible counts, or the analyst's read discounted because it cannot see the counters.
      viralScore: Math.max(post.viralScore ?? 0, Math.max(0, Math.min(1, f.viral)) * 0.9),
    });
  }
  return res.data.items.length;
}

/* ------------------------------- Labelling ------------------------------- */

interface ClusterOut {
  assignments: { id: string; topic: string; relevant: boolean }[];
  topics: { label: string; summary: string }[];
}

export async function labelSignals(brand: Brand): Promise<number> {
  const recent = await store().signals.find({ brandId: brand.id, kind: "trend" }, { sort: "observedAt", desc: true, limit: 400 });
  const unlabelled = recent.filter((s) => !s.topic).slice(0, 80);
  if (!unlabelled.length) return 0;
  await emit("verify.label", `Grouping ${unlabelled.length} new pages into stories`, { brandId: brand.id, agent: "Verifier", kind: "think", action: "Checking which pages tell the same story" });
  const trends = await store().trends.find({ brandId: brand.id }, { sort: "updatedAt", desc: true, limit: 40 });
  const res = await callStructured<ClusterOut>({
    tier: "fast",
    system: CLUSTER_SYSTEM,
    user: `Brand: ${brand.name}: ${brand.oneLiner}\nMarket keywords: ${brand.keywords.join(", ")}\n${brand.focus ? `This week's focus: ${brand.focus}\n` : ""}\nExisting topic labels:\n${
      trends.filter((t) => t.kind !== "competitor").map((t) => `- ${t.topic}`).join("\n") || "(none)"
    }\n\nPages:\n${unlabelled.map((s) => `${s.id} | ${s.host} | ${s.title} | ${truncate(s.snippet, 220)}`).join("\n")}`,
    toolName: "submit_topics",
    schema: CLUSTER_SCHEMA,
    maxTokens: 6000,
  });
  const summaries = ((await store().settings.get(`topic_summaries:${brand.id}`))?.value ?? {}) as Record<string, string>;
  for (const t of res.data.topics) summaries[t.label.toLowerCase().trim()] = t.summary;
  const ids = new Set(unlabelled.map((s) => s.id));
  for (const a of res.data.assignments) {
    if (!ids.has(a.id)) continue;
    await store().signals.update(a.id, { topic: a.relevant ? a.topic.toLowerCase().trim() : "_irrelevant" });
  }
  await store().settings.upsert({ id: `topic_summaries:${brand.id}`, value: summaries });
  return res.data.assignments.length;
}

/* ------------------------------- Scoring ------------------------------- */

function timeOf(s: Signal): number {
  return Date.parse(s.publishedAt ?? s.observedAt) || Date.parse(s.observedAt);
}

/** Append a reading when something changed or an hour passed: movement is measured between these. */
function nextReadings(prev: Trend | null, hosts: number, engagement: number, at: Date): NonNullable<Trend["readings"]> {
  const list = prev?.readings ?? [];
  const last = list[list.length - 1];
  const stale = !last || at.getTime() - Date.parse(last.at) > 3.6e6;
  if (last && !stale && last.hosts === hosts && last.engagement === engagement) return list;
  return [...list, { at: at.toISOString(), hosts, engagement }].slice(-24);
}

interface Story {
  topic: string;
  kind: Trend["kind"];
  summary: string;
  signals: Signal[];
  /** A format story: each viral post using it is an independent source, whatever site it is on. */
  format?: PostFormat;
}

/** Every story the brand has: labelled trend groups, plus each relevant competitor post as its own story. */
async function stories(brand: Brand, at: Date): Promise<Story[]> {
  const muted = mutedHosts(brand);
  const signals = (await store().signals.find({ brandId: brand.id, kind: "trend" }, { sort: "observedAt", desc: true, limit: 600 })).filter(
    (s) => !muted.has(s.host),
  );
  const summaries = ((await store().settings.get(`topic_summaries:${brand.id}`))?.value ?? {}) as Record<string, string>;
  const out: Story[] = [];
  for (const [topic, list] of groupByTopic(signals.filter((s) => s.topic && s.topic !== "_irrelevant"))) {
    const platforms = list.map((s) => s.platform);
    const social = platforms.filter((p) => COMMUNITY_PLATFORMS.includes(p)).length;
    out.push({ topic, kind: social * 2 > platforms.length ? "community" : "topic", summary: summaries[topic] ?? list[0].title, signals: list });
  }
  const rivals = (await store().signals.find({ brandId: brand.id, kind: "competitor_post" }, { sort: "observedAt", desc: true, limit: 120 })).filter(
    (p) => p.mechanism && !muted.has(p.host) && at.getTime() - timeOf(p) < 14 * 86_400_000,
  );
  for (const p of rivals) {
    out.push({ topic: `competitor:${p.id}`, kind: "competitor", summary: `${p.competitor}: ${p.mechanism}`, signals: [p] });
  }
  const viral = (await store().signals.find({ brandId: brand.id, kind: "viral_post" }, { sort: "observedAt", desc: true, limit: 300 })).filter(
    (p) => p.topic?.startsWith("fmt:") && p.format && !muted.has(p.host) && at.getTime() - timeOf(p) < 14 * 86_400_000,
  );
  for (const [topic, list] of groupByTopic(viral)) {
    const lead = [...list].sort((a, b) => (b.viralScore ?? 0) - (a.viralScore ?? 0))[0];
    const f = lead.format!;
    out.push({ topic, kind: "community", summary: `${NETWORK_LABEL[f.network]} format: ${f.why}`, signals: list, format: f });
  }
  return out;
}

/** The screen shows a decline reason as one line: the analyst's first sentence, without the suggested angle. */
export function oneLine(reason?: string): string | undefined {
  if (!reason) return undefined;
  const text = reason.split(" Angle:")[0].trim();
  const first = text.match(/^.*?[.!?](\s|$)/)?.[0].trim() ?? text;
  return truncate(first, 160);
}

/** Recompute every story's score and status (no model calls). Returns stories whose status changed. */
export async function rescore(brand: Brand, at = new Date()): Promise<Trend[]> {
  const changed: Trend[] = [];
  let scoreLines = 0;
  for (const st of await stories(brand, at)) {
    const v = evaluateTopic(st.signals, at, { minSources: 3, windowHours: config.agency.trendWindowHours, viralThreshold: config.agency.viralThreshold });
    if (!v.signals.length) continue;
    const prev = await store().trends.findOne({ brandId: brand.id, topic: st.topic });
    const engagement = Math.round(v.signals.reduce((n, s) => n + engagementTotal(s.engagement), 0));
    // A format counts the viral posts that use it: three LinkedIn posts in one format are three sources on one host.
    const independent = st.format ? new Set(v.signals.map((s) => s.url)).size : v.hosts.length;
    const readings = nextReadings(prev, independent, engagement, at);
    const first = readings[0];
    const newest = Math.max(...v.signals.map(timeOf));
    const fit = prev?.fitScore ?? null;
    const parts = scoreParts(
      {
        hosts: independent,
        newestAt: Number.isFinite(newest) ? newest : null,
        hostsGained: first ? independent - first.hosts : 0,
        engagementGrew: Boolean(first && engagement > first.engagement),
        viral: Math.max(0, ...v.signals.map((s) => s.viralScore ?? 0)),
        fit,
      },
      at,
    );
    const ageHours = Number.isFinite(newest) ? (at.getTime() - newest) / 3.6e6 : Infinity;
    const verdict = decide(parts, {
      fitKnown: fit !== null,
      hosts: independent,
      ageHours,
      fitReason: oneLine(prev?.fitReason),
      kind: st.kind,
      unit: st.format ? "post" : "site",
    });
    // A pack already made keeps its trend "proposed": the decision is the startup's now.
    const status = prev?.proposalId ? "proposed" : verdict.status;
    const t: Trend = {
      id: prev?.id ?? newId("trend"),
      brandId: brand.id,
      topic: st.topic,
      kind: st.kind,
      summary: st.summary,
      signalIds: v.signals.map((s) => s.id),
      hosts: v.hosts,
      platforms: v.platforms,
      firstSeen: v.firstSeen,
      lastSeen: v.lastSeen,
      velocity: v.velocity,
      status,
      score: verdict.score,
      parts,
      reason: status === "refused" ? verdict.reason : undefined,
      format: st.format,
      readings,
      fitScore: prev?.fitScore,
      fitReason: prev?.fitReason,
      proposalId: prev?.proposalId,
      createdAt: prev?.createdAt ?? now(),
      updatedAt: now(),
    };
    await store().trends.upsert(t);
    const label = st.kind === "competitor" ? truncate(st.signals[0].title, 80) : st.format ? `${NETWORK_LABEL[st.format.network]} format: ${st.format.name}` : st.topic;
    if (prev?.status !== t.status) {
      changed.push(t);
      if (t.status === "refused") {
        await emit("trend.refused", `${t.reason}. Not confident enough: not proposed.`, {
          brandId: brand.id, agent: "Verifier", kind: "refuse", action: `Not proposing "${truncate(label, 50)}"`, trendId: t.id, score: t.score,
        });
      } else if (t.status === "proposed") {
        const spread = st.format
          ? `used by ${t.signalIds.length} viral post${t.signalIds.length === 1 ? "" : "s"}`
          : `on ${t.hosts.length} independent site${t.hosts.length === 1 ? "" : "s"}`;
        await emit("trend.confirmed", `"${label}" ${spread}. Score ${t.score}: making the pack now.`, {
          brandId: brand.id, agent: "Verifier", kind: "trigger", action: "Trend confirmed", trendId: t.id, score: t.score, sourceUrl: st.signals[0].url,
        });
      }
    } else if (prev && Math.abs(prev.score - t.score) >= 5 && scoreLines < 4) {
      scoreLines++;
      await emit("trend.score", `"${truncate(label, 60)}" moved from ${prev.score} to ${t.score}`, {
        brandId: brand.id, agent: "Verifier", kind: "score", action: "Rescoring", trendId: t.id, score: t.score,
      });
    }
  }
  return changed;
}

/* ------------------------------- Model judgements ------------------------------- */

interface FitOut {
  items: { id: string; fit: number; reason: string; angle: string }[];
}

async function scoreFit(brand: Brand, trends: Trend[]): Promise<Map<string, FitOut["items"][number]>> {
  if (!trends.length) return new Map();
  const learnings = await store().learnings.find({ brandId: brand.id }, { sort: "at", desc: true, limit: 8 });
  const res = await callStructured<FitOut>({
    tier: "fast",
    system: FIT_SYSTEM,
    user: `Brand: ${brand.name}: ${brand.oneLiner}\nAudience: ${brand.audience}\n${brand.focus ? `This week's focus: ${brand.focus}\n` : ""}${
      brand.guardrails?.length ? `Never: ${brand.guardrails.join("; ")}\n` : ""
    }${learnings.length ? `What the startup taught us:\n${learnings.map((l) => `- ${l.text}`).join("\n")}\n` : ""}\nTrends:\n${trends
      .map((t) => `${t.id} | ${t.kind} | ${t.kind === "competitor" ? t.summary : `${t.topic} | ${t.summary}`} | ${t.hosts.length} sites, ${t.platforms.join("/")}`)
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

async function judgeNewCompetitorPosts(brand: Brand): Promise<void> {
  const posts = (await store().signals.find({ brandId: brand.id, kind: "competitor_post" }, { sort: "observedAt", desc: true, limit: 80 })).filter(
    (p) => p.mechanism == null,
  );
  const batch = posts.slice(0, 40);
  if (!batch.length) return;
  await emit("verify.competitors", `Judging ${batch.length} competitor posts: is it theirs, and is it taking off?`, {
    brandId: brand.id, agent: "Verifier", kind: "think", action: "Reading competitor posts",
  });
  const judged = await judgeCompetitorPosts(brand, batch);
  for (const p of batch) {
    const j = judged.get(p.id);
    if (!j) continue;
    // The search matched the name, but the post is neither by nor about the competitor: never remix it.
    if (!j.relevant) await store().signals.update(p.id, { viralScore: 0, mechanism: "", used: true });
    // Visible counts, or the analyst's read discounted because it cannot see the counters.
    else await store().signals.update(p.id, { viralScore: Math.max(p.viralScore ?? 0, j.score * 0.9), mechanism: j.mechanism });
  }
}

/* ------------------------------- The cycle ------------------------------- */

export interface ScanReport {
  brandId: string;
  newSignals: number;
  newCompetitorPosts: number;
  newViralPosts: number;
  proposedTrends: number;
  refusedTrends: number;
  proposals: string[];
  errors: string[];
}

/** One scan per brand at a time, whoever asks (scheduler, API, webhook): two at once would propose the same trend twice. */
const inFlight = new Map<string, Promise<ScanReport>>();

export function scanBrand(brandId: string, opts: { competitors?: boolean } = {}): Promise<ScanReport> {
  const running = inFlight.get(brandId);
  if (running) return running;
  const job = leased(brandId, () => runScan(brandId, opts)).finally(() => inFlight.delete(brandId));
  inFlight.set(brandId, job);
  return job;
}

/** Past the 300 s a Vercel function may run, a lease is from a scan that was cut off and no longer holds. */
const LEASE_MS = 6 * 60_000;

/**
 * The same rule across processes: on Vercel each request may run in its own instance (D-018). The lease is a row whose
 * id is the brand's, and inserting a second row with the same id fails, so only one scan holds it.
 */
async function leased(brandId: string, run: () => Promise<ScanReport>): Promise<ScanReport> {
  const id = `scan_lease:${brandId}`;
  const take = () => store().settings.insert({ id, value: now() }).then(() => true, () => false);
  if (!(await take())) {
    const since = (await store().settings.get(id))?.value as string | undefined;
    if (since && Date.now() - Date.parse(since) < LEASE_MS) {
      return { brandId, newSignals: 0, newCompetitorPosts: 0, newViralPosts: 0, proposedTrends: 0, refusedTrends: 0, proposals: [], errors: ["a scan is already running"] };
    }
    await store().settings.remove(id);
    if (!(await take())) throw new Error("another scan took the lease");
  }
  try {
    return await run();
  } finally {
    await store().settings.remove(id).catch(() => {});
  }
}

export function isScanning(brandId: string): boolean {
  return inFlight.has(brandId);
}

/** Make packs for proposed trends that have none yet, best score first, within the per-scan budget. */
export async function makePacks(brand: Brand, budget: number, report?: ScanReport): Promise<string[]> {
  const made: string[] = [];
  const ready = (await store().trends.find({ brandId: brand.id, status: "proposed" })).filter((t) => !t.proposalId).sort((a, b) => b.score - a.score);
  for (const t of ready) {
    if (made.length >= budget) break;
    const signals = (await Promise.all(t.signalIds.slice(0, 10).map((id) => store().signals.get(id)))).filter(Boolean) as Signal[];
    try {
      const p =
        t.format
          ? await createProposal(brand, { type: "format", trend: t, signals, format: t.format, angle: t.fitReason })
          : t.kind === "competitor" && signals[0]
            ? await createProposal(brand, { type: "competitor_post", post: signals[0], mechanism: signals[0].mechanism, trend: t })
            : await createProposal(brand, { type: "trend", trend: t, signals, angle: t.fitReason });
      await store().trends.update(t.id, { proposalId: p.id, updatedAt: now() });
      if (t.kind === "competitor" && signals[0]) await store().signals.update(signals[0].id, { used: true });
      made.push(p.id);
    } catch (err) {
      report?.errors.push(`create: ${(err as Error).message.slice(0, 200)}`);
    }
  }
  return made;
}

async function runScan(brandId: string, opts: { competitors?: boolean }): Promise<ScanReport> {
  const brand = await store().brands.get(brandId);
  if (!brand) throw new Error("brand not found");
  const report: ScanReport = { brandId, newSignals: 0, newCompetitorPosts: 0, newViralPosts: 0, proposedTrends: 0, refusedTrends: 0, proposals: [], errors: [] };
  if (brand.paused) {
    await emit("scan.paused", "Nothing is watched, made or posted until you resume.", { brandId, agent: "Watcher", kind: "idle", action: "Paused" });
    return report;
  }
  const step = async <T>(name: string, fn: () => Promise<T>): Promise<T | undefined> => {
    try {
      return await fn();
    } catch (err) {
      report.errors.push(`${name}: ${(err as Error).message.slice(0, 200)}`);
      return undefined;
    }
  };

  report.newSignals = (await step("trends", () => collectTrends(brand)))?.length ?? 0;
  if (opts.competitors !== false) report.newCompetitorPosts = (await step("competitors", () => collectCompetitorPosts(brand)))?.length ?? 0;
  report.newViralPosts = (await step("viral posts", () => collectViralPosts(brand)))?.length ?? 0;
  await step("label", () => labelSignals(brand));
  await step("judge competitors", () => judgeNewCompetitorPosts(brand));
  await step("formats", () => analyseFormats(brand));
  await step("score", () => rescore(brand));

  // Ask for the fit only where it can change the outcome: stories that could still reach the proposing score.
  const pending = (await store().trends.find({ brandId, status: "watching" })).filter((t) => t.fitScore == null).sort((a, b) => b.score - a.score).slice(0, 20);
  if (pending.length) {
    await emit("verify.fit", `Checking how ${pending.length} stories fit ${brand.name}`, { brandId, agent: "Verifier", kind: "think", action: "Checking the fit" });
    const fits = (await step("fit", () => scoreFit(brand, pending))) ?? new Map();
    for (const t of pending) {
      const f = fits.get(t.id);
      if (f) await store().trends.update(t.id, { fitScore: f.fit, fitReason: `${f.reason} Angle: ${f.angle}` });
    }
    await step("score", () => rescore(brand));
  }

  report.proposedTrends = (await store().trends.find({ brandId, status: "proposed" })).length;
  report.refusedTrends = (await store().trends.find({ brandId, status: "refused" })).length;
  report.proposals = await makePacks(brand, config.agency.maxProposalsPerScan, report);

  await store().brands.update(brandId, { lastScanAt: now() });
  await emit(
    "scan.done",
    `All watches checked: ${report.newSignals} new pages, ${report.newCompetitorPosts} competitor posts, ${report.proposals.length} new pack${
      report.proposals.length === 1 ? "" : "s"
    }. Next check in ${config.agency.scanIntervalMinutes} minutes.`,
    { brandId, data: report, agent: "Watcher", kind: "idle", action: "Watching" },
  );
  return report;
}
