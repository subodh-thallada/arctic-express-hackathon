// The node and line shapes, sizes and boxes are the Many Minions fork's (src/features/graph/knowledgeWeb.ts),
// so WebNode.tsx draws ours exactly as it draws theirs. Their layout pass reads their objects from a backend;
// ours is one hand-placed sample for Keenable at the density the team asked for (187): about a dozen round
// nodes, short lists on the outer side, the rest of what is known in each node's card. SAMPLE: the learnings
// are stand-ins the team asked for; facts, trends and videos come from the run's own content.
import type { GraphBox } from "./graphGeometry";

export type WebNodeKind = "hub" | "tool" | "group" | "object" | "route";
export type WebNode = Readonly<{
  id: string;
  kind: WebNodeKind;
  systemId: string | null;
  nodeId: string | null;
  objectKind: string | null;
  place: Readonly<{ name: string; path: readonly string[] }> | null;
  title: string | null;
  learning: boolean;
  members: readonly string[];
  expanded: boolean;
  label: "below" | "right" | "left";
  x: number;
  y: number;
  r: number;
}>;
export type WebLinkKind = "works" | "belongs" | "route" | "learning" | "identity";
export type WebLink = Readonly<{ id: string; from: string; to: string; kind: WebLinkKind }>;
export type KnowledgeWeb = Readonly<{ nodes: readonly WebNode[]; links: readonly WebLink[]; bounds: GraphBox }>;

export const WEB_RADIUS: Readonly<Record<WebNodeKind, number>> = { hub: 32, tool: 26, group: 20, object: 14, route: 12 };
export const HUB_ID = "hub";
export const WEB_LABEL = { gap: 6, width: 132, height: 50 };
// Narrower than their 210: our rows are short, and the spare width kept the map from opening near 1x (192).
export const WEB_ROW = { r: 10, gap: 8, width: 176, height: 30 };
export const WEB_LIST = { reach: WEB_LABEL.width / 2 + 22, trunk: WEB_LABEL.width / 2 + 6 };

export function webBox(node: Pick<WebNode, "label" | "r" | "x" | "y">): GraphBox {
  if (node.label === "below") {
    return { x: node.x - WEB_LABEL.width / 2, y: node.y - node.r, width: WEB_LABEL.width, height: node.r * 2 + WEB_LABEL.gap + WEB_LABEL.height };
  }
  const width = node.r * 2 + WEB_ROW.gap + WEB_ROW.width;
  return { x: node.label === "right" ? node.x - node.r : node.x + node.r - width, y: node.y - WEB_ROW.height / 2, width, height: WEB_ROW.height };
}

/** What a node shows: its name, the grey kind line, its logo or icon, and the things known that its card lists. */
export type Shown = Readonly<{ name: string; detail?: string; mark?: string; thumb?: string; icon?: "box" | "swords" | "play" | "bulb" | "plus"; facts: readonly string[]; fresh?: boolean }>;
export type KnowledgeMap = KnowledgeWeb & Readonly<{ shown: ReadonlyMap<string, Shown>; dots: readonly string[]; things: number; runs: number }>;

const PAST_RUNS = 4;
const TREND = "Google Custom Search API ends January 1 · 87";
/** An open list shows this many and folds the rest into one "N more" row, as their lists stay short. */
const LIST_MAX = 2;
/** How far the hand-placed positions are drawn in toward the hub: as close as the names allow, so the map opens near 1x. */
const SPREAD = { x: 0.8, y: 0.72 };

type Place = { id: string; kind: WebNodeKind; x: number; y: number; show: Shown; list?: { side: "left" | "right"; rows: Shown[] } };

export function knowledgeMap(posted: boolean): KnowledgeMap {
  const videos = [
    ...(posted ? ["Google Custom Search API ends January 1 · video"] : []),
    "Your index is three days stale", "Agents need fresh pages", "Built while they were out", "Founder on a call: search is down",
  ];
  const POSTER: Record<string, string> = {
    "Google Custom Search API ends January 1 · video": "/videos/main.jpg", "Your index is three days stale": "/videos/run-3.jpg",
    "Agents need fresh pages": "/videos/run-4.jpg", "Built while they were out": "/videos/run-2.jpg", "Founder on a call: search is down": "/videos/run-1.jpg",
  };
  const learnings = [
    ...(posted ? ["A date in the first second holds viewers"] : []),
    "Deadline hooks outperform feature hooks", "Terminal demos hold attention on LinkedIn", "Posts before 10:00 get more saves",
  ];
  const sells = ["Web search for AI agents", "100k requests free a month", "$4 per 1,000 after", "Ranked pages, one call"];
  const shortList = (items: string[], mark?: (s: string, i: number) => Partial<Shown>) => [
    ...items.slice(0, LIST_MAX).map((name, i) => ({ name, facts: [], ...mark?.(name, i) })),
    ...(items.length > LIST_MAX ? [{ name: `${items.length - LIST_MAX} more`, facts: [], icon: "plus" as const }] : []),
  ];
  const places: Place[] = [
    { id: HUB_ID, kind: "hub", x: 0, y: 0, show: { name: "Kairos", detail: "for Keenable", facts: [] } },
    { id: "keenable", kind: "tool", x: 0, y: -190, show: { name: "Keenable", detail: "Tool · search", mark: "/brand/keenable.png", facts: ["Audience: developers with site search", "Audience: AI agent builders", "Voice: plain, technical", "Voice: no hype words"] } },
    { id: "sells", kind: "group", x: -230, y: -330, show: { name: `What it sells · ${sells.length}`, detail: "Keenable", icon: "box", facts: sells }, list: { side: "left", rows: shortList(sells) } },
    { id: "competitors", kind: "group", x: 250, y: -330, show: { name: "Competitors · 3", detail: "Keenable", icon: "swords", facts: ["Exa", "Tavily", "Brave"] },
      list: { side: "right", rows: [{ name: "Exa", mark: "/brand/exa.png", facts: [] }, { name: "Tavily", mark: "/brand/tavily.png", facts: [] }, { name: "Brave", mark: "/brand/brave.png", facts: [] }] } },
    // This run's trend hangs off its source once the run has posted (189); before, Google is only watched.
    { id: "google", kind: "tool", x: -420, y: -140, show: { name: "Google", detail: "Source · deprecation notice", mark: "/brand/google.png", facts: posted ? [TREND] : [] },
      ...(posted ? { list: { side: "left" as const, rows: [{ name: TREND, mark: "/brand/google.png", facts: [], fresh: true }] } } : {}) },
    { id: "hn", kind: "tool", x: -480, y: 100, show: { name: "Hacker News", detail: "Source", mark: "/brand/hackernews.svg", facts: ["Developers asking for a replacement · 62", "Search API pricing compared"] } },
    { id: "learnings", kind: "group", x: -300, y: 290, show: { name: `Learnings · ${learnings.length}`, detail: "from what was posted", icon: "bulb", facts: learnings, fresh: posted } },
    { id: "linkedin", kind: "tool", x: -120, y: 340, show: { name: "LinkedIn", detail: "Channel", mark: "/brand/linkedin.svg", facts: [] } },
    { id: "instagram", kind: "tool", x: 110, y: 360, show: { name: "Instagram", detail: "Channel", mark: "/brand/instagram.svg", facts: [] } },
    { id: "creem", kind: "tool", x: 340, y: 400, show: { name: "CREEM", detail: "Tool · payments", mark: "/brand/creem.svg", facts: [] } },
    { id: "higgsfield", kind: "tool", x: 400, y: 70, show: { name: "Higgsfield", detail: "Tool · video", mark: "/brand/higgsfield.png", facts: [] } },
    ...(posted ? [{ id: "tiktok", kind: "tool" as const, x: 650, y: -80, show: { name: "TikTok", detail: "Reference · @pagolink", mark: "/brand/tiktok.svg", facts: ["PagoLink.co on TikTok, the reference for this run's video"], fresh: true } }] : []),
    { id: "videos", kind: "group", x: 540, y: 250, show: { name: `Videos · ${videos.length}`, detail: "Higgsfield", icon: "play", facts: videos, fresh: posted },
      list: { side: "right", rows: shortList(videos, (name, i) => ({ thumb: POSTER[name], ...(posted && i === 0 ? { fresh: true } : {}) })) } },
  ];
  const joins: [string, string, WebLinkKind][] = [
    [HUB_ID, "keenable", "works"], [HUB_ID, "google", "works"], [HUB_ID, "hn", "works"], [HUB_ID, "higgsfield", "works"],
    [HUB_ID, "linkedin", "works"], [HUB_ID, "instagram", "works"], [HUB_ID, "creem", "works"], [HUB_ID, "learnings", "works"],
    ["keenable", "sells", "belongs"], ["keenable", "competitors", "belongs"], ...(posted ? [["higgsfield", "tiktok", "belongs"] as [string, string, WebLinkKind]] : []), ["higgsfield", "videos", "belongs"],
  ];

  const nodes: WebNode[] = [], links: WebLink[] = [], shown = new Map<string, Shown>();
  const base = { systemId: null, nodeId: null, objectKind: null, place: null, title: null, learning: false } as const;
  for (const p of places) {
    const rows = p.list?.rows ?? [];
    const ids = rows.map((_, i) => `${p.id}:${i}`);
    const x = Math.round(p.x * SPREAD.x), y = Math.round(p.y * SPREAD.y);
    nodes.push({ ...base, id: p.id, kind: p.kind, members: ids, expanded: rows.length > 0, label: "below", x, y, r: WEB_RADIUS[p.kind] });
    shown.set(p.id, p.show);
    const span = (rows.length - 1) * WEB_ROW.height, across = p.list?.side === "left" ? -1 : 1;
    rows.forEach((row, i) => {
      nodes.push({ ...base, id: ids[i]!, kind: "object", members: [], expanded: false, label: p.list!.side, x: x + across * WEB_LIST.reach, y: y - span / 2 + i * WEB_ROW.height, r: WEB_ROW.r });
      shown.set(ids[i]!, row);
      links.push({ id: `belongs:${p.id}>${ids[i]}`, from: p.id, to: ids[i]!, kind: "belongs" });
    });
  }
  for (const [from, to, kind] of joins) links.push({ id: `${kind}:${from}>${to}`, from, to, kind });
  const boxes = nodes.map(webBox);
  const left = Math.min(...boxes.map((b) => b.x)), right = Math.max(...boxes.map((b) => b.x + b.width));
  const top = Math.min(...boxes.map((b) => b.y)), bottom = Math.max(...boxes.map((b) => b.y + b.height));
  // Every thing known is in exactly one card, so the count is the cards' facts added up.
  const things = places.reduce((n, p) => n + p.show.facts.length, 0);
  return {
    nodes, links, shown, things, runs: PAST_RUNS + (posted ? 1 : 0),
    bounds: { x: left, y: top, width: right - left, height: bottom - top },
    dots: ["works:hub>keenable", "works:hub>google", "works:hub>higgsfield", "works:hub>creem"],
  };
}
