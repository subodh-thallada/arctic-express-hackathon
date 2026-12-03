// What the canvas shows at once: a few dots per group, so this picks the ones that matter right
// now from the full data.
import type { ActivityEvent, Drop, Learning, Proposal, Trend, Watch } from "@/lib/api";

export type SceneInput = { watches: Watch[]; trends: Trend[]; proposals: Proposal[]; learnings: Learning[]; drops: Drop[]; activity: ActivityEvent[] };
export type Scene = {
  sources: Watch[];
  moreSources: number;
  trend: Trend | null;
  pack: Proposal | null;
  declined: Trend | null;
  pastCount: number;
  pastThisWeek: number;
  learned: Learning[];
  learnedToday: number;
  file: Drop | null;
  lastPosted: Proposal | null;
  pagesRead: number;
  drafts: Proposal[];
  posted: Proposal[];
  files: Drop[];
  pages: Record<string, string[]>;
};

// Keenable reads the open web; these networks cannot be read, only posted to.
const POST_ONLY = ["linkedin.com", "x.com", "twitter.com", "instagram.com", "tiktok.com", "facebook.com", "threads.net"];
const postOnly = (w: Watch) => w.kind === "site" && POST_ONLY.some((h) => hostOf(w.target) === h || hostOf(w.target).endsWith(`.${h}`));

const POSTED: Proposal["status"][] = ["accepted", "published", "taken_down"];
const SHOWN = 3;
const SOURCES = 5; // the discs Kairos is watching, on screen at once
const PAGES = 2; // pages read shown under each source
const WEEK = 7 * 24 * 3600 * 1000;

export function hostOf(u: string): string {
  try {
    return new URL(/^https?:\/\//i.test(u) ? u : `https://${u}`).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

// Keenable Monitors watch a page, Search runs a query, Fetch reads a community page on each check.
export function sourceKind(w: Watch): "Monitor" | "Search" | "Fetch" {
  return w.kind === "site" ? "Monitor" : w.kind === "community" ? "Fetch" : "Search";
}

export function pickScene(d: SceneInput, now: number): Scene {
  const on = d.watches.filter((w) => w.on && !postOnly(w));
  const lastRead = new Map<string, string>();
  for (const e of d.activity) if (e.agent === "Watcher" && e.sourceUrl) lastRead.set(hostOf(e.sourceUrl), e.at);
  const readAt = (w: Watch) => lastRead.get(hostOf(w.target)) ?? "";
  const added = on.filter((w) => w.addedByUser).reverse();
  const rest = on.filter((w) => !w.addedByUser).map((w, i) => ({ w, i })).sort((a, b) => readAt(b.w).localeCompare(readAt(a.w)) || a.i - b.i).map((x) => x.w);
  const sources = [...added, ...rest].slice(0, SOURCES);

  // A video that is ready for a yes comes before a newer one still generating.
  const generating = (p: Proposal) => Object.values(p.drafts).some((x) => x?.video?.state === "rendering");
  const drafts = d.proposals
    .filter((p) => p.status === "draft")
    .sort((a, b) => Number(generating(a)) - Number(generating(b)) || b.createdAt.localeCompare(a.createdAt));
  const pack = drafts[0] ?? null;
  const ranked = [...d.trends].filter((t) => t.status !== "refused").sort((a, b) => b.score - a.score);
  const trend = (pack && d.trends.find((t) => t.id === pack.trendId)) || ranked[0] || null;
  const declined = d.trends.filter((t) => t.status === "refused").sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0] ?? null;

  const posted = d.proposals.filter((p) => POSTED.includes(p.status));
  const today = new Date(now).toISOString().slice(0, 10);
  const learned = [...d.learnings].sort((a, b) => b.at.localeCompare(a.at));
  const files = d.drops.filter((f) => f.kind !== "note");

  return {
    sources,
    moreSources: on.length - sources.length,
    trend,
    pack: pack && trend && pack.trendId === trend.id ? pack : null,
    declined,
    pastCount: posted.length,
    pastThisWeek: posted.filter((p) => now - Date.parse(p.createdAt) < WEEK).length,
    learned: learned.slice(0, SHOWN),
    learnedToday: learned.filter((l) => l.at.slice(0, 10) === today).length,
    file: files[files.length - 1] ?? null,
    lastPosted: [...posted].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null,
    pagesRead: new Set(d.activity.filter((e) => e.sourceUrl).map((e) => e.sourceUrl)).size,
    drafts: drafts.slice(0, SHOWN),
    posted: [...posted].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, SHOWN),
    files: files.slice(-SHOWN),
    pages: Object.fromEntries(sources.map((w) => {
      const read = d.activity.filter((e) => e.agent === "Watcher" && e.sourceUrl && hostOf(e.sourceUrl) === hostOf(w.target)).map((e) => e.sourceUrl!).reverse();
      return [w.id, [...new Set(read)].slice(0, PAGES)];
    })),
  };
}
