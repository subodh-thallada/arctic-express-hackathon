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

/**
 * Culture-wide communities every brand can ride. Search ones are read through Keenable once per cycle and shared;
 * feed ones come from free feeds. Each is a watch the startup can switch off.
 */
export const COMMUNITIES: { key: string; label: string; query?: string; feed?: "hn" | "gtrends" }[] = [
  { key: "tiktok-sounds", label: "TikTok trending sounds", query: "trending TikTok sounds this week" },
  { key: "reels", label: "Instagram Reels trends", query: "Instagram reels trends this week" },
  { key: "memes", label: "Viral meme formats", query: "viral meme formats this week" },
  { key: "linkedin", label: "LinkedIn viral formats", query: "LinkedIn viral post trends this week" },
  { key: "x-today", label: "Trending on X", query: "trending topics on X today" },
  { key: "shorts", label: "YouTube Shorts trends", query: "YouTube Shorts trends this week" },
  { key: "reddit", label: "Reddit", query: "reddit discussion this week" },
  { key: "hn", label: "Hacker News front page", feed: "hn" },
  { key: "gtrends", label: "Google Trends daily", feed: "gtrends" },
];
