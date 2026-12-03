import type { Channel, Platform } from "../types";


/** The site filter Keenable search uses to find posts on each network. */
export const CHANNEL_SITE: Record<Channel, string> = {
  linkedin: "linkedin.com/posts",
  x: "x.com",
  instagram: "instagram.com",
  tiktok: "tiktok.com",
  youtube: "youtube.com",
};

export function platformOf(host: string): Platform {
  const h = host.toLowerCase();
  if (h.endsWith("linkedin.com")) return "linkedin";
  if (h === "x.com" || h.endsWith(".x.com") || h.endsWith("twitter.com")) return "x";
  if (h.endsWith("instagram.com")) return "instagram";
  if (h.endsWith("tiktok.com")) return "tiktok";
  if (h.endsWith("youtube.com") || h === "youtu.be") return "youtube";
  if (h.endsWith("reddit.com")) return "reddit";
  if (h === "news.ycombinator.com") return "hackernews";
  if (h.endsWith("producthunt.com")) return "producthunt";
  return "web";
}

/** Platforms where people, not publishers, move a story: a trend seen mostly there is a "community" trend. */
export const COMMUNITY_PLATFORMS: Platform[] = ["reddit", "hackernews", "tiktok", "instagram", "x", "youtube", "producthunt"];

export type Feed = "x-trending" | "bluesky" | "tokchart" | "youtube" | "formats" | "hn" | "gtrends";

export interface Community {
  key: string;
  label: string;
  /** The page it reads, so the canvas can show the site and the pages read under it. */
  url: string;
  /** A public trend page read directly (integrations/radar.ts). */
  feed?: Feed;
  /** Viral posts on this network, found through Keenable's index and read for their format. */
  viral?: Channel;
  /** A Keenable search shared by every brand. */
  query?: string;
}

/**
 * Culture-wide communities every brand can ride, each a watch the startup can switch off. Keys are stable ids
 * (`m-<key>`); a startup that "follows" a network's trend pages switches its community on.
 */
export const COMMUNITIES: Community[] = [
  { key: "linkedin", label: "Viral LinkedIn posts", url: "https://www.linkedin.com/feed/", viral: "linkedin" },
  { key: "x-today", label: "Viral posts on X", url: "https://x.com/explore", viral: "x" },
  { key: "x-trending", label: "Trending on X, hourly", url: "https://getdaytrends.com/united-states/", feed: "x-trending" },
  { key: "tiktok-sounds", label: "TikTok sounds and posts", url: "https://tokchart.com/", feed: "tokchart", viral: "tiktok" },
  { key: "reels", label: "Reels formats this week", url: "https://www.socialpilot.co/blog/instagram-reels-trends", feed: "formats", viral: "instagram" },
  { key: "tiktok-formats", label: "TikTok formats this week", url: "https://later.com/blog/tiktok-trends/", feed: "formats" },
  { key: "shorts", label: "YouTube trending", url: "https://kworb.net/youtube/trending/us.html", feed: "youtube", viral: "youtube" },
  { key: "bluesky", label: "Trending on Bluesky", url: "https://bsky.app/", feed: "bluesky" },
  { key: "memes", label: "Viral meme formats", url: "https://knowyourmeme.com/", query: "viral meme format this week" },
  { key: "reddit", label: "Reddit", url: "https://www.reddit.com/" },
  { key: "hn", label: "Hacker News front page", url: "https://news.ycombinator.com/", feed: "hn" },
  { key: "gtrends", label: "Google Trends daily", url: "https://trends.google.com/trending?geo=US", feed: "gtrends" },
];

/** The weekly pages that name short-video formats; read through Keenable Fetch with a prompt. */
export const FORMAT_PAGES: { key: string; url: string; network: Channel }[] = [
  { key: "reels", url: "https://www.socialpilot.co/blog/instagram-reels-trends", network: "instagram" },
  { key: "tiktok-formats", url: "https://later.com/blog/tiktok-trends/", network: "tiktok" },
];

/** What a network's search for viral posts asks of Keenable, beside the brand's own market. */
export const VIRAL_QUERY: Record<Channel, string> = {
  linkedin: "LinkedIn post by a founder or operator with thousands of reactions and hundreds of comments",
  x: "viral post or thread on X with thousands of likes and reposts",
  tiktok: "viral TikTok video with millions of views",
  instagram: "viral Instagram reel with millions of views",
  youtube: "viral YouTube Short with millions of views",
};

export const NETWORK_LABEL: Record<Channel, string> = { linkedin: "LinkedIn", x: "X", tiktok: "TikTok", instagram: "Reels", youtube: "Shorts" };

/** Where a viral post lives on each network (Keenable `site` filter). */
export const VIRAL_SITE: Record<Channel, string> = {
  linkedin: "linkedin.com/posts",
  x: "x.com",
  tiktok: "tiktok.com",
  instagram: "instagram.com/reel",
  youtube: "youtube.com/shorts",
};
