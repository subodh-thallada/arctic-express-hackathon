/**
 * Free trend feeds that need no key (checked 2026-12-03): Google Trends daily RSS and the Hacker News Algolia API.
 * Reddit's public JSON now returns 403 without OAuth, so Reddit is read through Keenable search instead.
 */
import { fetchJson } from "../util";

export interface FeedItem {
  title: string;
  url: string;
  snippet: string;
  publishedAt?: string;
  source: "google_trends" | "hackernews";
  score?: number;
  comments?: number;
}

export async function hackerNewsFrontPage(limit = 30): Promise<FeedItem[]> {
  const data = await fetchJson<{
    hits?: { title?: string; url?: string | null; points?: number; num_comments?: number; objectID: string; created_at?: string }[];
  }>(`https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=${limit}`, { label: "HN", timeoutMs: 15_000 });
  return (data.hits ?? [])
    .filter((h) => h.title)
    .map((h) => ({
      title: h.title!,
      url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
      snippet: `${h.points ?? 0} points | ${h.num_comments ?? 0} comments on Hacker News`,
      publishedAt: h.created_at,
      source: "hackernews" as const,
      score: h.points,
      comments: h.num_comments,
    }));
}

function tag(block: string, name: string): string | undefined {
  const m = block.match(new RegExp(`<${name}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${name}>`));
  return m ? decode(m[1].trim()) : undefined;
}

function decode(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

/** Parse the Google Trends RSS: each item is a search term with approximate traffic and linked news stories. */
export function parseGoogleTrendsRss(xml: string): FeedItem[] {
  const items = xml.split("<item>").slice(1).map((b) => b.split("</item>")[0]);
  return items.map((b) => {
    const title = tag(b, "title") ?? "";
    const traffic = tag(b, "ht:approx_traffic");
    const newsTitle = tag(b, "ht:news_item_title");
    const newsUrl = tag(b, "ht:news_item_url");
    const pub = tag(b, "pubDate");
    const traffNum = traffic ? Number(traffic.replace(/[^\d]/g, "")) : undefined;
    return {
      title,
      url: newsUrl || `https://trends.google.com/trends/explore?q=${encodeURIComponent(title)}`,
      snippet: [traffic ? `${traffic} searches` : "", newsTitle ?? ""].filter(Boolean).join(" | "),
      publishedAt: pub ? new Date(pub).toISOString() : undefined,
      source: "google_trends" as const,
      score: Number.isFinite(traffNum) ? traffNum : undefined,
    };
  });
}

export async function googleTrends(geo = "US"): Promise<FeedItem[]> {
  const res = await fetch(`https://trends.google.com/trending/rss?geo=${encodeURIComponent(geo)}`, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; ArcticAdAgency/0.1)" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Google Trends RSS ${res.status}`);
  return parseGoogleTrendsRss(await res.text());
}
