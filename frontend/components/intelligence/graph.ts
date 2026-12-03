// The intelligence graph as data: who read what, what it supports, what got made. Pure and
// deterministic, so the same log always draws the same picture and the replay can rebuild any
// moment from the log alone.
import { AGENTS, THRESHOLD, type ActivityEvent, type AgentName, type Proposal, type Trend } from "../../lib/api";

export type NodeKind = "agent" | "source" | "trend" | "pack";
export type GroupId = "watching" | "deciding" | "making" | "waiting" | "decided";
export type LinkKind = "read" | "supports" | "checked" | "made" | "made by" | "ready";

export type GNode = {
  id: string;
  kind: NodeKind;
  label: string;
  group: GroupId;
  x: number;
  y: number;
  hot: boolean;
  at: string | null; // the latest event or record time that touched it
  eventId: string | null; // the latest event that touched it
  url?: string;
  trendId?: string;
  agent?: AgentName;
};
export type GLink = { id: string; kind: LinkKind; from: string; to: string; at: string; eventId: string | null; hot: boolean };
export type GGroup = { id: GroupId; label: string; count: number; x: number; y: number; w: number; h: number };
export type Graph = { nodes: GNode[]; links: GLink[]; groups: GGroup[]; dropped: number; width: number; height: number };

export const MAX_NODES = 60;

const GROUP_LABEL: Record<GroupId, string> = {
  watching: "Watching",
  deciding: "Deciding",
  making: "Making",
  waiting: "Waiting for you",
  decided: "Decided",
};
// A snake through the stages: across the top, then back along the bottom.
const GRID: Record<GroupId, [number, number]> = {
  watching: [0, 0],
  deciding: [1, 0],
  making: [2, 0],
  waiting: [2, 1],
  decided: [1, 1],
};
const GROUP_ORDER: GroupId[] = ["watching", "deciding", "making", "waiting", "decided"];
const AGENT_GROUP: Record<AgentName, GroupId> = { Watcher: "watching", Verifier: "deciding", Writer: "making", Video: "making", Publisher: "waiting" };

export const agentId = (a: AgentName) => `agent:${a}`;
export const srcId = (domain: string) => `src:${domain}`;
export const trendId = (id: string) => `trend:${id}`;
export const packId = (trend: string) => `pack:${trend}`;

export function domainOf(url: string | undefined | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

const byTime = (a: ActivityEvent, b: ActivityEvent) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id);
const later = (a: string | null, b: string | null) => (!a ? b : !b ? a : a >= b ? a : b);
const isHot = (t: Trend) => t.status !== "refused" && t.score >= THRESHOLD.propose;
const MADE_KINDS = new Set<ActivityEvent["kind"]>(["make", "ready"]);

// The node an event is about, for "Follow live".
export function centreOf(e: ActivityEvent): string {
  const d = domainOf(e.sourceUrl);
  if (d) return srcId(d);
  if (e.trendId && MADE_KINDS.has(e.kind)) return packId(e.trendId);
  if (e.trendId) return trendId(e.trendId);
  return agentId(e.agent);
}

// The inputs as they stood right after event `index` (events sorted oldest first). Trend records
// only hold the present, so their past is read back from the log: sources seen so far, the last
// score an event carried, refused or proposed only once that event is in.
export function sliceAt(events: ActivityEvent[], trends: Trend[], proposals: Proposal[], index: number) {
  const sorted = [...events].sort(byTime);
  const upto = sorted.slice(0, Math.max(0, index) + 1);
  const cut = upto.length ? upto[upto.length - 1].at : "";
  const props = proposals.filter((p) => p.createdAt <= cut);
  const seenUrls = new Set(upto.map((e) => e.sourceUrl).filter(Boolean));
  const out: Trend[] = [];
  for (const t of trends) {
    const mine = upto.filter((e) => e.trendId === t.id);
    if (!mine.length) continue;
    const scored = mine.filter((e) => typeof e.score === "number");
    const status = mine.some((e) => e.kind === "refuse") ? "refused" : mine.some((e) => e.kind === "trigger") ? "proposed" : "watching";
    const pack = props.find((p) => p.trendId === t.id);
    out.push({
      ...t,
      score: scored.length ? scored[scored.length - 1].score! : 0,
      status,
      sources: t.sources.filter((s) => seenUrls.has(s.url)),
      proposalId: pack?.id,
      updatedAt: mine[mine.length - 1].at,
    });
  }
  return { events: upto, trends: out, proposals: props, cut };
}

// The last score an event carried for a trend up to the end of `events`, or null if none did.
export function scoreFromLog(events: ActivityEvent[], trend: string): number | null {
  let s: number | null = null;
  for (const e of [...events].sort(byTime)) if (e.trendId === trend && typeof e.score === "number") s = e.score;
  return s;
}

export function buildGraph(events: ActivityEvent[], trends: Trend[], proposals: Proposal[], focusTrendId?: string | null): Graph {
  let evs = [...events].sort(byTime);
  let trs = [...trends].sort((a, b) => a.id.localeCompare(b.id));
  let pps = [...proposals].sort((a, b) => a.id.localeCompare(b.id));
  if (focusTrendId) {
    evs = evs.filter((e) => e.trendId === focusTrendId);
    trs = trs.filter((t) => t.id === focusTrendId);
    pps = pps.filter((p) => p.trendId === focusTrendId);
  }

  const nodes = new Map<string, GNode>();
  const links = new Map<string, GLink>();
  const lastAt = new Map<string, string>();
  const trendById = new Map(trs.map((t) => [t.id, t]));
  const packOf = new Map<string, Proposal>();
  for (const p of pps) packOf.set(p.trendId, p);

  const touch = (n: GNode, at: string | null, eventId: string | null) => {
    if (at && (!n.at || at >= n.at)) {
      n.at = at;
      if (eventId) n.eventId = eventId;
    }
  };
  const node = (id: string, make: () => Omit<GNode, "id" | "x" | "y" | "hot" | "at" | "eventId">): GNode => {
    let n = nodes.get(id);
    if (!n) {
      n = { id, ...make(), x: 0, y: 0, hot: false, at: null, eventId: null };
      nodes.set(id, n);
    }
    return n;
  };
  const link = (kind: LinkKind, from: string, to: string, at: string, eventId: string | null) => {
    const id = `${kind}|${from}|${to}`;
    const l = links.get(id);
    if (!l) {
      links.set(id, { id, kind, from, to, at, eventId, hot: false });
      lastAt.set(id, at);
      return;
    }
    // The earliest event or record is its birth; the latest event is the one that redraws it live.
    if (at < l.at) l.at = at;
    if (eventId && at >= (lastAt.get(id) ?? "")) {
      l.eventId = eventId;
      lastAt.set(id, at);
    }
  };

  const agentNode = (a: AgentName) => node(agentId(a), () => ({ kind: "agent", label: a, group: AGENT_GROUP[a], agent: a }));
  const sourceNode = (domain: string, url: string) => node(srcId(domain), () => ({ kind: "source", label: domain, group: "watching", url }));
  const trendNode = (id: string) => {
    const t = trendById.get(id);
    return node(trendId(id), () => ({ kind: "trend", label: t?.title ?? id, group: "deciding", trendId: id }));
  };
  const packNode = (tid: string) => node(packId(tid), () => ({ kind: "pack", label: `pack · ${trendById.get(tid)?.title ?? tid}`, group: "making", trendId: tid }));

  if (!focusTrendId) AGENTS.forEach(agentNode);

  // Records first, so a node's label comes from the record; events then add links and times.
  for (const t of trs) {
    const tn = trendNode(t.id);
    touch(tn, t.updatedAt, null);
    for (const s of t.sources) {
      const d = domainOf(s.url) ?? s.site;
      const sn = sourceNode(d, s.url);
      touch(sn, t.updatedAt, null);
      link("supports", sn.id, tn.id, t.updatedAt, null);
    }
  }
  for (const p of pps) {
    if (!trendById.has(p.trendId) && focusTrendId) continue;
    const tn = trendNode(p.trendId);
    const pn = packNode(p.trendId);
    touch(pn, p.createdAt, null);
    link("made", tn.id, pn.id, p.createdAt, null);
  }

  for (const e of evs) {
    const an = agentNode(e.agent);
    touch(an, e.at, e.id);
    const d = domainOf(e.sourceUrl);
    const sn = d ? sourceNode(d, e.sourceUrl!) : null;
    if (sn) {
      touch(sn, e.at, e.id);
      sn.url = e.sourceUrl;
      link("read", an.id, sn.id, e.at, e.id);
    }
    if (!e.trendId) continue;
    const tn = trendNode(e.trendId);
    if (sn) link("supports", sn.id, tn.id, e.at, e.id);
    if (MADE_KINDS.has(e.kind) && (e.agent === "Writer" || e.agent === "Video" || e.agent === "Publisher")) {
      const pn = packNode(e.trendId);
      touch(pn, e.at, e.id);
      link("made", tn.id, pn.id, e.at, e.id);
      link(e.agent === "Publisher" ? "ready" : "made by", an.id, pn.id, e.at, e.id);
    } else {
      touch(tn, e.at, e.id);
      if (e.agent === "Verifier" && !sn) link("checked", an.id, tn.id, e.at, e.id);
    }
  }

  // Stages, from the records.
  for (const n of nodes.values()) {
    if (n.kind === "trend") {
      const t = trendById.get(n.trendId!);
      const p = packOf.get(n.trendId!);
      if (p && p.status !== "draft") n.group = "decided";
      else n.group = t && isHot(t) ? "waiting" : "deciding";
    } else if (n.kind === "pack") {
      const p = packOf.get(n.trendId!);
      n.group = !p ? "making" : p.status === "draft" ? "waiting" : "decided";
    }
  }

  // The cap: the oldest sources go first, then the oldest trends that are not hot, with their packs.
  let dropped = 0;
  const drop = (id: string) => {
    if (nodes.delete(id)) dropped++;
  };
  const oldest = (a: GNode, b: GNode) => (a.at ?? "").localeCompare(b.at ?? "") || a.id.localeCompare(b.id);
  if (nodes.size > MAX_NODES) {
    const srcs = [...nodes.values()].filter((n) => n.kind === "source").sort(oldest);
    for (const s of srcs) {
      if (nodes.size <= MAX_NODES) break;
      drop(s.id);
    }
    const trendsOld = [...nodes.values()].filter((n) => n.kind === "trend" && !isHot(trendById.get(n.trendId!) ?? ({ score: 0, status: "watching" } as Trend))).sort(oldest);
    for (const t of trendsOld) {
      if (nodes.size <= MAX_NODES) break;
      drop(t.id);
      drop(packId(t.trendId!));
    }
  }
  for (const [id, l] of links) if (!nodes.has(l.from) || !nodes.has(l.to)) links.delete(id);

  // The hot path: sources → Verifier → trend → pack, for every trend at or past the line.
  for (const t of trs) {
    if (!isHot(t) || !nodes.has(trendId(t.id))) continue;
    const tid = trendId(t.id);
    nodes.get(tid)!.hot = true;
    for (const l of links.values()) {
      const on = (l.to === tid && (l.kind === "supports" || l.kind === "checked")) || (l.from === tid && l.kind === "made");
      if (!on) continue;
      l.hot = true;
      nodes.get(l.from)!.hot = true;
      nodes.get(l.to)!.hot = true;
    }
  }

  const list = [...nodes.values()].sort((a, b) => a.id.localeCompare(b.id));
  const groups = layout(list);
  const width = Math.max(0, ...groups.map((g) => g.x + g.w));
  const height = Math.max(0, ...groups.map((g) => g.y + g.h));
  const linkList = [...links.values()].sort((a, b) => a.id.localeCompare(b.id));
  return { nodes: list, links: linkList, groups, dropped, width, height };
}

// ---- Layout -------------------------------------------------------------------------------

const RING0 = 86;
const RING_STEP = 64;
const SPACING = 96; // along the ring, so the mono labels under the dots rarely touch
const PAD_X = 64;
const PAD_TOP = 64; // room for the group's header
const PAD_BOTTOM = 44; // room for the last row's labels
const MIN_W = 240;
const MIN_H = 200;
const GAP = 56;

function ringCapacity(r: number) {
  return Math.max(4, Math.floor((2 * Math.PI * r) / SPACING));
}

// Places the nodes of one group around (0,0): its agents in the middle, everything else on rings.
function placeLocal(members: GNode[]) {
  const centre = members.filter((n) => n.kind === "agent");
  const rest = members.filter((n) => n.kind !== "agent");
  centre.forEach((n, i) => {
    n.x = centre.length === 1 ? 0 : (i - (centre.length - 1) / 2) * 92;
    n.y = 0;
  });
  let i = 0;
  let ring = 0;
  if (!centre.length && rest.length) {
    rest[0].x = 0;
    rest[0].y = 0;
    i = 1;
  }
  while (i < rest.length) {
    const r = RING0 + ring * RING_STEP;
    const cap = Math.min(ringCapacity(r), rest.length - i);
    const offset = -Math.PI / 2 + ring * 0.37;
    for (let k = 0; k < cap; k++, i++) {
      const a = offset + (k / cap) * 2 * Math.PI;
      rest[i].x = Math.round(Math.cos(a) * r * 1.25); // a little wider than tall, like the labels
      rest[i].y = Math.round(Math.sin(a) * r);
    }
    ring++;
  }
}

function layout(nodes: GNode[]): GGroup[] {
  const local = new Map<GroupId, { members: GNode[]; minX: number; minY: number; w: number; h: number }>();
  for (const g of GROUP_ORDER) {
    const members = nodes.filter((n) => n.group === g);
    if (!members.length) continue;
    placeLocal(members);
    const xs = members.map((n) => n.x);
    const ys = members.map((n) => n.y);
    const minX = Math.min(...xs) - PAD_X;
    const maxX = Math.max(...xs) + PAD_X;
    const minY = Math.min(...ys) - PAD_TOP;
    const maxY = Math.max(...ys) + PAD_BOTTOM;
    const w = Math.max(MIN_W, maxX - minX);
    const h = Math.max(MIN_H, maxY - minY);
    // a box widened to its minimum keeps the nodes centred
    local.set(g, { members, minX: minX - (w - (maxX - minX)) / 2, minY, w, h });
  }
  const colW = [0, 0, 0];
  const rowH = [0, 0];
  for (const [g, l] of local) {
    const [c, r] = GRID[g];
    colW[c] = Math.max(colW[c], l.w);
    rowH[r] = Math.max(rowH[r], l.h);
  }
  const colX = [0, colW[0] + GAP, colW[0] + colW[1] + 2 * GAP];
  const rowY = [0, rowH[0] + GAP];
  const out: GGroup[] = [];
  for (const g of GROUP_ORDER) {
    const l = local.get(g);
    if (!l) continue;
    const [c, r] = GRID[g];
    const x = colX[c] + (colW[c] - l.w) / 2;
    const y = rowY[r];
    for (const n of l.members) {
      n.x = Math.round(n.x - l.minX + x);
      n.y = Math.round(n.y - l.minY + y);
    }
    out.push({ id: g, label: GROUP_LABEL[g], count: l.members.length, x, y, w: l.w, h: l.h });
  }
  return out;
}
