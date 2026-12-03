// SAMPLE score for the replay only; the backend computes the real one. 0-100 in four parts:
// independent sites (10 each, max 40), recency of the newest date (max 30),
// movement as more sources appear (10 per extra site, max 20), fit to the company (10).
type Src = { site: string; date: string | null };
export type Parts = { sources: number; recency: number; movement: number; fit: number };

export function sampleScoreParts(sources: Src[], now: Date = new Date()): Parts {
  const sites = new Set(sources.map((s) => s.site)).size;
  const days = sources
    .map((s) => (s.date ? (now.getTime() - new Date(s.date).getTime()) / 86_400_000 : Infinity))
    .reduce((a, b) => Math.min(a, b), Infinity);
  return {
    sources: Math.min(sites, 4) * 10,
    recency: days <= 7 ? 30 : days <= 14 ? 20 : days <= 30 ? 10 : 0,
    movement: Math.min(20, Math.max(0, sites - 1) * 10),
    fit: sites > 0 ? 10 : 0,
  };
}

export function sampleScore(sources: Src[], now: Date = new Date()): number {
  const p = sampleScoreParts(sources, now);
  return Math.min(100, p.sources + p.recency + p.movement + p.fit);
}
