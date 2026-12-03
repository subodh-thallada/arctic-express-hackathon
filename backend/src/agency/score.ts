/**
 * The confidence score of product.md, in our own code: independent sources (up to 40), how recent (up to 30),
 * movement between our own readings (up to 20), fit to the company (up to 10). Under 50 declined with the reason
 * shown, 50 and over proposed, 80 and over "act now" and postable in Autopilot (D-013). The bands are starting
 * values, not calibrated.
 */
export type ScoreParts = { sources: number; recency: number; movement: number; fit: number };
export const PROPOSE_AT = 50;
export const ACT_NOW_AT = 80;

export interface ScoreInput {
  /** Independent hosts reporting the story (switched-off sites already removed). */
  hosts: number;
  /** Epoch ms of the newest dated source, or null. */
  newestAt: number | null;
  /** Hosts added since our first reading of this story. */
  hostsGained: number;
  /** Engagement counts rose between two of our readings. */
  engagementGrew: boolean;
  /** 0..1 engagement speed of the strongest post in the story (virality.ts). */
  viral: number;
  /** 0..1 fit from the analyst, null until judged. */
  fit: number | null;
}

export function scoreParts(i: ScoreInput, now = new Date()): ScoreParts {
  const ageHours = i.newestAt === null ? Infinity : Math.max(0, (now.getTime() - i.newestAt) / 3.6e6);
  return {
    sources: Math.min(4, Math.max(0, i.hosts)) * 10,
    recency: Number.isFinite(ageHours) ? Math.round(30 * Math.max(0, 1 - ageHours / 168)) : 0,
    movement: Math.min(20, 10 * Math.max(0, i.hostsGained) + (i.engagementGrew ? 10 : 0) + Math.round(10 * Math.max(0, Math.min(1, i.viral)))),
    fit: i.fit === null ? 0 : Math.round(10 * Math.max(0, Math.min(1, i.fit))),
  };
}

export function totalOf(p: ScoreParts): number {
  return Math.min(100, p.sources + p.recency + p.movement + p.fit);
}

export interface Verdict {
  status: "watching" | "proposed" | "refused";
  score: number;
  actNow: boolean;
  reason?: string;
}

export function decide(
  p: ScoreParts,
  ctx: {
    fitKnown: boolean;
    hosts: number;
    ageHours: number;
    fitReason?: string;
    kind?: "competitor" | "community" | "topic";
    /** What `hosts` counts: independent sites, or (for a post format) independent viral posts. */
    unit?: "site" | "post";
  },
): Verdict {
  const score = totalOf(p);
  // No pack is written before the fit is judged: that check is where the never list and brand sense apply.
  if (!ctx.fitKnown && score + 10 >= PROPOSE_AT) return { status: "watching", score, actNow: false };
  if (ctx.fitKnown && score >= PROPOSE_AT) return { status: "proposed", score, actNow: score >= ACT_NOW_AT };
  let reason = "Not confident enough";
  // A competitor post is one page by nature; what matters is whether it moves.
  if (ctx.kind === "competitor" && p.movement < 5 && p.recency > 0) reason = "Not taking off yet";
  else if (ctx.hosts <= 1 && ctx.kind !== "competitor") reason = ctx.unit === "post" ? "Only one viral post uses it so far" : "One source only";
  else if (p.recency === 0) reason = `Too old: the newest source is ${Math.round(ctx.ageHours / 24)} days old`;
  else if (ctx.fitKnown && p.fit < 5) reason = ctx.fitReason ? `Off brand: ${ctx.fitReason}` : "Off brand";
  return { status: "refused", score, actNow: false, reason };
}
