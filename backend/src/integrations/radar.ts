/**
 * Public pages that track what is trending right now, read with a plain GET (all checked 2026-12-03 from a server,
 * robots.txt read for each). trends24.in is left out: its robots.txt bars AI crawlers. linkedin.com is never fetched
 * here: its robots.txt disallows every crawler, so LinkedIn posts come only through Keenable's index.
 */
import { config } from "../config";
import { fetchJson } from "../util";

const UA = "Mozilla/5.0 (compatible; KairosRadar/0.1; +https://kairos-agency-gamma.vercel.app)";

export interface RadarItem {
  title: string;
  url: string;
  snippet: string;
  /** A count that says how big it is (tweets, new videos, views), when the page prints one. */
  volume?: number;
  rank?: number;
}

async function getText(url: string): Promise<string> {
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "text/html,application/json" }, signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`${new URL(url).hostname} ${res.status}`);
  return res.text();
}

const decode = (s: string) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .trim();

/** "30.2K tweets" → 30200 */
export function parseVolume(raw?: string): number | undefined {
  const m = raw?.replace(/,/g, "").match(/([\d.]+)\s*([KMB])?/i);
  if (!m) return undefined;
  const n = Number(m[1]) * ({ K: 1e3, M: 1e6, B: 1e9 }[(m[2] ?? "").toUpperCase() as "K" | "M" | "B"] ?? 1);
  return Number.isFinite(n) ? Math.round(n) : undefined;
}

/* ------------------------------- X trending topics (getdaytrends.com, hourly) ------------------------------- */

export function parseGetDayTrends(html: string, base = "https://getdaytrends.com"): RadarItem[] {
  const out: RadarItem[] = [];
  const re = /<th scope="row" class="pos">(\d+)<\/th><td class="main"><a[^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>(?:<div class="desc">(?:<span class="small text-muted">([^<]*)<\/span>)?)?/g;
  for (const m of html.matchAll(re)) {
    const rank = Number(m[1]);
    const name = decode(m[3]);
    if (out.some((o) => o.title === name)) continue;
    const volume = parseVolume(m[4]);
    out.push({
      title: name,
      url: new URL(m[2], base).href,
      snippet: `#${rank} on X in the US right now${m[4] ? `, ${decode(m[4])}` : ""}`,
      volume,
      rank,
    });
  }
  return out;
}

export async function xTrending(): Promise<RadarItem[]> {
  return parseGetDayTrends(await getText("https://getdaytrends.com/united-states/")).slice(0, 25);
}

/* ------------------------------- Bluesky trending topics (public API, live) ------------------------------- */

export async function blueskyTrending(): Promise<RadarItem[]> {
  const d = await fetchJson<{ topics?: { topic: string; displayName?: string; description?: string; link?: string }[] }>(
    "https://public.api.bsky.app/xrpc/app.bsky.unspecced.getTrendingTopics?limit=15",
    { headers: { "User-Agent": UA }, label: "Bluesky", timeoutMs: 15_000 },
  );
  return (d.topics ?? []).map((t, i) => ({
    title: t.displayName ?? t.topic,
    url: t.link ? `https://bsky.app${t.link}` : `https://bsky.app/search?q=${encodeURIComponent(t.topic)}`,
    snippet: t.description ?? "Trending on Bluesky",
    rank: i + 1,
  }));
}

/* ------------------------------- TikTok sounds (tokchart.com, daily) ------------------------------- */

export function parseTokchart(html: string): RadarItem[] {
  const out: RadarItem[] = [];
  const parts = html.split('class="mk-who" href="').slice(1);
  for (const [i, part] of parts.entries()) {
    const url = part.slice(0, part.indexOf('"'));
    if (!url.includes("/sounds/") || out.some((o) => o.url === url)) continue;
    const title = decode(part.match(/class="mk-t[^"]*">([^<]*)/)?.[1] ?? "");
    const artist = decode(part.match(/class="mk-a[^"]*">([^<]*)/)?.[1] ?? "");
    const growth = part.match(/aria-label="([\d,]+) videos on ([^"→]+)→ ([\d,]+) on ([^"(]+)/);
    const to = growth ? Number(growth[3].replace(/,/g, "")) : undefined;
    out.push({
      title: title || url.split("/").pop()!,
      url,
      snippet: growth ? `TikTok sound: ${growth[1]} videos on ${growth[2].trim()} → ${growth[3]} on ${growth[4].trim()}${artist ? ` · ${artist}` : ""}` : `Trending TikTok sound${artist ? ` by ${artist}` : ""}`,
      volume: to,
      rank: i + 1,
    });
  }
  return out;
}

export async function tiktokSounds(): Promise<RadarItem[]> {
  return parseTokchart(await getText("https://tokchart.com/")).slice(0, 10);
}

/* ------------------------------- YouTube trending (kworb.net) ------------------------------- */

export function parseKworb(html: string): RadarItem[] {
  const out: RadarItem[] = [];
  // Rows: rank, change since the last reading (NEW, +3, -2, =), then the video link.
  const re = /<tr[^>]*><td>(\d+)<\/td><td>([^<]*)<\/td><td class="text"><div><a href="(https:\/\/(?:youtu\.be\/|www\.youtube\.com\/watch\?v=)[^"]+)"[^>]*>([^<]+)<\/a>/g;
  for (const m of html.matchAll(re)) {
    if (out.some((o) => o.url === m[3])) continue;
    const rank = Number(m[1]);
    const change = m[2].trim();
    out.push({
      title: decode(m[4]),
      url: m[3],
      snippet: `#${rank} on YouTube trending in the US${change ? ` (${change === "NEW" ? "new today" : change})` : ""}`,
      rank,
    });
  }
  return out;
}

export async function youtubeTrending(): Promise<RadarItem[]> {
  return parseKworb(await getText("https://kworb.net/youtube/trending/us.html")).slice(0, 15);
}

/* ------------------------------- TikTok post stats (RapidAPI, metadata only) ------------------------------- */

export interface TikTokStats {
  views?: number;
  likes?: number;
  comments?: number;
  shares?: number;
  saves?: number;
  description?: string;
  author?: string;
  hashtags: string[];
}

export function rapidConfigured(): boolean {
  return Boolean(config.radar.rapidApiKey);
}

/**
 * Public numbers and caption of one TikTok post. The API also offers the file; Kairos never takes it, because footage is
 * never reused (product.md "Content rules").
 */
export async function tiktokStats(url: string): Promise<TikTokStats> {
  const host = config.radar.rapidTikTokHost;
  const d = await fetchJson<{
    description?: string;
    author?: { username?: string };
    stats?: { views?: number; likes?: number; comments?: number; shares?: number; saves?: number };
    hashtags?: { hashtagName?: string }[];
  }>(`https://${host}/media?videoUrl=${encodeURIComponent(url)}`, {
    headers: { "x-rapidapi-key": config.radar.rapidApiKey, "x-rapidapi-host": host },
    label: "RapidAPI TikTok",
    timeoutMs: 20_000,
  });
  return {
    ...d.stats,
    description: d.description,
    author: d.author?.username,
    hashtags: (d.hashtags ?? []).map((h) => h.hashtagName ?? "").filter(Boolean),
  };
}
