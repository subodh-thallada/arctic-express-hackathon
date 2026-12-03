/**
 * Virality from public text only: Keenable sees public pages, not the counters behind logins (product.md
 * "Honest limits"), so engagement is whatever counts the snippet prints. Unknown engagement never scores as viral.
 */
import type { Engagement } from "../types";

const SUFFIX: Record<string, number> = { k: 1e3, m: 1e6, b: 1e9 };

export function parseCount(raw: string): number | undefined {
  const m = raw.trim().match(/^(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)\s*([kmb])?$/i);
  if (!m) return undefined;
  const base = Number(m[1].replace(/,/g, ""));
  if (!Number.isFinite(base)) return undefined;
  return Math.round(base * (m[2] ? SUFFIX[m[2].toLowerCase()] : 1));
}

const METRIC: [RegExp, keyof Engagement][] = [
  [/^(likes?|reactions?|hearts?)$/i, "likes"],
  [/^(comments?|replies|reply)$/i, "comments"],
  [/^(reposts?|retweets?|shares?)$/i, "shares"],
  [/^(views?|plays?)$/i, "views"],
  [/^(upvotes?|points?|votes?)$/i, "score"],
];

const PATTERN =
  /(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)\s*([kmb])?\s+(likes?|reactions?|hearts?|comments?|replies|reply|reposts?|retweets?|shares?|views?|plays?|upvotes?|points?|votes?)\b/gi;

export function parseEngagement(text: string): Engagement {
  const out: Engagement = {};
  for (const m of text.matchAll(PATTERN)) {
    const value = parseCount(`${m[1]}${m[2] ?? ""}`);
    const key = METRIC.find(([re]) => re.test(m[3]))?.[1];
    if (value === undefined || !key) continue;
    out[key] = Math.max(out[key] ?? 0, value);
  }
  return out;
}

/** Comments and shares cost the audience more than a like, so they count for more. */
export function engagementTotal(eng?: Engagement | null): number {
  // Records written before the store ignored undefined hold null here.
  const e = eng ?? {};
  return (e.likes ?? 0) + 2 * (e.comments ?? 0) + 3 * (e.shares ?? 0) + (e.views ?? 0) / 100 + (e.score ?? 0);
}

/** 0..1: how likely a post is to be (or become) viral, from engagement size, engagement per hour and freshness. */
export function viralScore(p: { engagement?: Engagement | null; publishedAt?: string; observedAt?: string }, now = new Date()): number {
  const t = Date.parse(p.publishedAt ?? p.observedAt ?? "") || now.getTime();
  const ageHours = Math.max(0.5, (now.getTime() - t) / 3.6e6);
  const recency = Math.pow(0.5, ageHours / 36);
  const total = engagementTotal(p.engagement);
  if (total <= 0) return Math.min(0.5, 0.15 + 0.35 * recency);
  const size = Math.min(1, Math.log10(1 + total) / 5);
  const speed = Math.min(1, Math.log10(1 + total / ageHours) / 4);
  return Math.max(0, Math.min(1, 0.45 * size + 0.35 * speed + 0.2 * recency));
}
