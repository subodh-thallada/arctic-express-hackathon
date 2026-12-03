// SAMPLE score for the replay only; the backend computes the real one. 0-100 from:
// independent sites (10 each, max 40), recency of the newest date (max 30),
// movement as more sources appear (10 per extra site, max 20), fit to the company (10).
type Src = { site: string; date: string | null };

export function sampleScore(sources: Src[], now: Date = new Date()): number {
  const sites = new Set(sources.map((s) => s.site)).size;
  const days = sources
    .map((s) => (s.date ? (now.getTime() - new Date(s.date).getTime()) / 86_400_000 : Infinity))
    .reduce((a, b) => Math.min(a, b), Infinity);
  const recency = days <= 7 ? 30 : days <= 14 ? 20 : days <= 30 ? 10 : 0;
  const total = Math.min(sites, 4) * 10 + recency + Math.min(20, Math.max(0, sites - 1) * 10) + 10;
  return Math.min(100, total);
}
