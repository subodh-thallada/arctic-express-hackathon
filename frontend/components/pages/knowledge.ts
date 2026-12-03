// What Kairos knows about the demo company, as the Knowledge page draws it (177, 179). SAMPLE: a mock store the
// team asked for; the product facts and the run's trends come from the run's own content, the learnings are
// stand-ins until real outcomes exist.
export type KNode = { id: string; label: string; group?: string; x: number; y: number; fresh?: boolean };
export type KEdge = { from: string; to: string };
export type KGraph = { nodes: KNode[]; edges: KEdge[]; things: number; runs: number; centre: KNode };

const GROUPS: { id: string; label: string; leaves: string[] }[] = [
  { id: "product", label: "Product", leaves: ["Web search for AI agents", "100,000 requests free a month", "$4 per 1,000 after", "Ranked pages, one call"] },
  { id: "voice", label: "Voice", leaves: ["Plain, technical", "No hype words"] },
  { id: "audience", label: "Audience", leaves: ["Developers with site search", "AI agent builders"] },
  { id: "competitors", label: "Competitors", leaves: ["Exa", "Tavily", "Brave"] },
  { id: "trends", label: "Trends", leaves: ["Google Custom Search API ends January 1 · 87", "Developers asking for a replacement · 62", "Search API pricing compared"] },
  { id: "videos", label: "Videos", leaves: ["I search the web", "I take payments", "While they're out partying", "Founder on a call", "Reference: @pagolink on TikTok"] },
  { id: "learnings", label: "Learnings", leaves: ["Deadline hooks outperform feature hooks", "Terminal demos hold attention on LinkedIn", "Posts before 10:00 get more saves"] },
];
// What one posted run adds: its video and what it taught.
const RUN_VIDEO = "Google Custom Search API ends January 1";
const RUN_LEARNING = "A date in the first second holds viewers";
const PAST_RUNS = 4;

export const SIZE = { w: 1200, h: 760 };
const C = { x: SIZE.w / 2, y: SIZE.h / 2 };
// Two still columns, no force layout: groups beside the centre, their leaves stacked outside them.
const LEFT = ["product", "voice", "audience"];
const COL = { left: { group: 400, leaf: 175 }, right: { group: 800, leaf: 1025 } };
const STEP = 34, GAP = 26;

export function knowledgeGraph(posted: boolean): KGraph {
  const centre: KNode = { id: "brand", label: "Keenable", x: C.x, y: C.y };
  const nodes: KNode[] = [];
  const edges: KEdge[] = [];
  for (const side of ["left", "right"] as const) {
    const gs = GROUPS.filter((g) => LEFT.includes(g.id) === (side === "left"));
    const leavesOf = (g: (typeof GROUPS)[number]) => [...g.leaves, ...(posted && g.id === "videos" ? [RUN_VIDEO] : posted && g.id === "learnings" ? [RUN_LEARNING] : [])];
    const total = gs.reduce((h, g) => h + leavesOf(g).length * STEP, 0) + GAP * (gs.length - 1) - STEP;
    let y = C.y - total / 2;
    for (const g of gs) {
      const leaves = leavesOf(g);
      const ys = leaves.map((_, i) => y + i * STEP);
      nodes.push({ id: g.id, label: g.label, x: COL[side].group, y: Math.round((ys[0] + ys[ys.length - 1]) / 2) });
      edges.push({ from: "brand", to: g.id });
      leaves.forEach((label, li) => {
        const id = `${g.id}:${li}`;
        nodes.push({ id, label, group: g.id, x: COL[side].leaf, y: Math.round(ys[li]), fresh: li >= g.leaves.length || undefined });
        edges.push({ from: g.id, to: id });
      });
      y += leaves.length * STEP + GAP;
    }
  }
  return { nodes, edges, things: nodes.filter((n) => n.group).length, runs: PAST_RUNS + (posted ? 1 : 0), centre };
}
