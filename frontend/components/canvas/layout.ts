// Where everything sits on the canvas. Auto-laid-out in columns so the same data always draws the
// same picture and replay only adds to it: sources feed the company, the company feeds trends,
// trends feed packs, and what Kairos learned feeds back into the company.
import type { ActivityEvent, AgentName, Company, Drop, Learning, Proposal, Trend, Watch } from "@/lib/api";

export type NodeKind = "company" | "source" | "trend" | "pack" | "learned" | "file";
export type CNode = { id: string; kind: NodeKind; x: number; y: number; w: number; h: number; ref: string; host?: string };
export type CEdge = { id: string; from: string; to: string; hot: boolean };
export type CanvasGraph = { nodes: CNode[]; edges: CEdge[]; width: number; height: number };

export type CanvasInput = {
  company: Company;
  watches: Watch[];
  trends: Trend[];
  proposals: Proposal[];
  learnings: Learning[];
  drops: Drop[];
};

const COL = { source: 0, company: 320, trend: 720, pack: 1150 };
const SIZE: Record<NodeKind, [number, number]> = {
  source: [220, 52],
  company: [300, 168],
  trend: [320, 132],
  pack: [300, 340],
  learned: [300, 56],
  file: [300, 56],
};
const GAP = 20;
const MAX = { source: 10, trend: 7, learned: 4 };

export function hostOf(u: string): string {
  try {
    return new URL(/^https?:\/\//i.test(u) ? u : `https://${u}`).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

const RANK: Record<Trend["status"], number> = { proposed: 0, watching: 1, refused: 2 };

export function layoutCanvas(d: CanvasInput): CanvasGraph {
  const nodes: CNode[] = [];
  const edges: CEdge[] = [];
  const add = (kind: NodeKind, ref: string, x: number, y: number) => {
    const [w, h] = SIZE[kind];
    const n: CNode = { id: kind === "company" ? "company" : `${kind}:${ref}`, kind, x, y, w, h, ref };
    nodes.push(n);
    return n;
  };
  const link = (from: string, to: string, hot = false) => edges.push({ id: `${from}>${to}`, from, to, hot });

  const sources = d.watches.filter((w) => w.on).slice(0, MAX.source);
  sources.forEach((w, i) => {
    add("source", w.id, COL.source, i * (SIZE.source[1] + GAP)).host = hostOf(w.target);
  });
  const sourceSpan = Math.max(0, sources.length * (SIZE.source[1] + GAP) - GAP);

  const trends = [...d.trends]
    .sort((a, b) => RANK[a.status] - RANK[b.status] || b.score - a.score || a.id.localeCompare(b.id))
    .slice(0, MAX.trend);
  const byTrend = new Map(d.proposals.map((p) => [p.trendId, p]));
  let ty = 0;
  const trendNodes = trends.map((t) => {
    const n = add("trend", t.id, COL.trend, ty);
    const pack = byTrend.get(t.id);
    // A pack is taller than its trend; leave room so the next trend's pack cannot overlap it.
    ty += (pack ? Math.max(SIZE.trend[1], SIZE.pack[1]) : SIZE.trend[1]) + GAP;
    return { t, n, pack };
  });

  const company = add("company", d.company.url, COL.company, Math.max(0, Math.round(sourceSpan / 2 - SIZE.company[1] / 2)));
  sources.forEach((w) => link(`source:${w.id}`, "company"));

  const hostToSource = new Map(sources.map((w) => [hostOf(w.target), `source:${w.id}`]));
  for (const { t, n, pack } of trendNodes) {
    const from = t.sources.map((s) => hostToSource.get(hostOf(s.site || s.url))).find(Boolean) ?? "company";
    link(from, n.id, t.status === "proposed");
    if (pack) {
      const p = add("pack", pack.id, COL.pack, n.y);
      link(n.id, p.id, pack.status === "draft");
    }
  }

  let ly = company.y + company.h + GAP * 3;
  const below = (kind: "learned" | "file", ref: string) => {
    const n = add(kind, ref, COL.company, ly);
    ly += n.h + GAP;
    link(n.id, "company");
  };
  d.drops.forEach((f) => below("file", f.id));
  d.learnings.filter((l) => l.from !== "drop").slice(-MAX.learned).forEach((l) => below("learned", l.id));

  const width = Math.max(...nodes.map((n) => n.x + n.w));
  const height = Math.max(...nodes.map((n) => n.y + n.h));
  return { nodes, edges, width, height };
}

const MAKERS: AgentName[] = ["Writer", "Video", "Publisher"];

// Each agent's mascot sits on the node its latest event was about.
export function agentSpots(g: CanvasGraph, events: ActivityEvent[]): Partial<Record<AgentName, string>> {
  const has = new Set(g.nodes.map((n) => n.id));
  const packOf = new Map(g.edges.filter((e) => e.from.startsWith("trend:") && e.to.startsWith("pack:")).map((e) => [e.from, e.to]));
  const out: Partial<Record<AgentName, string>> = {};
  const latest = new Map<AgentName, ActivityEvent>();
  for (const e of events) {
    const prev = latest.get(e.agent);
    if (!prev || e.at >= prev.at) latest.set(e.agent, e);
  }
  for (const [agent, e] of latest) {
    let spot = "company";
    if (e.trendId && has.has(`trend:${e.trendId}`)) {
      const t = `trend:${e.trendId}`;
      spot = MAKERS.includes(agent) && packOf.has(t) ? packOf.get(t)! : t;
    } else if (e.sourceUrl) {
      const host = hostOf(e.sourceUrl);
      const hit = g.nodes.find((n) => n.kind === "source" && n.host === host);
      if (hit) spot = hit.id;
    }
    out[agent] = spot;
  }
  return out;
}
