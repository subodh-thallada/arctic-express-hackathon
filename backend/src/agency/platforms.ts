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

/** Culture-wide trend pages every brand can ride, searched once per cycle and shared. */
export const CULTURE_QUERIES = [
  "trending TikTok sounds this week",
  "Instagram reels trends this week",
  "viral meme formats this week",
  "LinkedIn viral post trends this week",
  "trending topics on X today",
  "YouTube Shorts trends this week",
];
