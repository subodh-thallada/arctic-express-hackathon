// What Kairos knows for the demo company, laid out like the Many Minions knowledge map (183): a hub, the tools
// and sources around it, and small lists of the things known hanging off them. SAMPLE: a mock store the team
// asked for; facts and trends come from the run's own content, the learnings are stand-ins.
export type Mark = { img?: string; icon?: "box" | "message" | "users" | "swords" | "flame" | "play" | "bulb" | "bolt"; thumb?: string };
export type Leaf = { label: string; mark?: Mark; fresh?: boolean };
export type MapNode = { id: string; label: string; sub: string; x: number; y: number; mark: Mark; hub?: boolean; leaves?: Leaf[]; side?: "left" | "right" };
export type MapEdge = { from: string; to: string; dot?: boolean };
export type KMap = { nodes: MapNode[]; edges: MapEdge[]; things: number; runs: number };

export const SIZE = { w: 1400, h: 820 };
const PAST_RUNS = 4;

export function knowledgeMap(posted: boolean): KMap {
  const videos: Leaf[] = [
    { label: "Your index is three days stale", mark: { thumb: "/videos/run-3.jpg" } },
    { label: "Agents need fresh pages", mark: { thumb: "/videos/run-4.jpg" } },
    { label: "Built while they were out", mark: { thumb: "/videos/run-2.jpg" } },
    { label: "Founder on a call: search is down", mark: { thumb: "/videos/run-1.jpg" } },
    ...(posted ? [{ label: "Google Custom Search API ends January 1 · video", mark: { thumb: "/videos/main.jpg" }, fresh: true }] : []),
  ];
  const learnings: Leaf[] = [
    { label: "Deadline hooks outperform feature hooks" },
    { label: "Terminal demos hold attention on LinkedIn" },
    { label: "Posts before 10:00 get more saves" },
    ...(posted ? [{ label: "A date in the first second holds viewers", fresh: true }] : []),
  ];
  const nodes: MapNode[] = [
    { id: "kairos", label: "Kairos", sub: "for Keenable", x: 700, y: 440, mark: { icon: "bolt" }, hub: true },
    { id: "keenable", label: "Keenable", sub: "Tool · search", x: 700, y: 235, mark: { img: "/brand/keenable.png" } },
    { id: "facts", label: "What you sell · 4", sub: "Keenable", x: 540, y: 120, mark: { icon: "box" }, side: "left", leaves: [{ label: "Web search for AI agents" }, { label: "100,000 requests free a month" }, { label: "$4 per 1,000 after" }, { label: "Ranked pages, one call" }] },
    { id: "audience", label: "Audience · 2", sub: "Keenable", x: 860, y: 120, mark: { icon: "users" }, side: "right", leaves: [{ label: "Developers with site search" }, { label: "AI agent builders" }] },
    { id: "competitors", label: "Competitors · 3", sub: "Keenable", x: 1040, y: 230, mark: { icon: "swords" }, side: "right", leaves: [{ label: "Exa", mark: { img: "/brand/exa.png" } }, { label: "Tavily", mark: { img: "/brand/tavily.png" } }, { label: "Brave", mark: { img: "/brand/brave.png" } }] },
    { id: "voice", label: "Voice · 2", sub: "brand-voice.md", x: 880, y: 350, mark: { icon: "message" }, side: "right", leaves: [{ label: "Plain, technical" }, { label: "No hype words" }] },
    { id: "google", label: "Google", sub: "Source · deprecation notice", x: 400, y: 360, mark: { img: "/brand/google.png" } },
    { id: "hn", label: "Hacker News", sub: "Source", x: 255, y: 465, mark: { img: "/brand/hackernews.svg" } },
    { id: "reddit", label: "Reddit", sub: "Source · r/webdev", x: 360, y: 690, mark: { img: "/brand/reddit.svg" } },
    { id: "trends", label: "Trends · 3", sub: "seen at the sources", x: 170, y: 250, mark: { icon: "flame" }, side: "right", leaves: [{ label: "Google Custom Search API ends January 1 · 87", mark: { img: "/brand/google.png" } }, { label: "Developers asking for a replacement · 62", mark: { img: "/brand/hackernews.svg" } }, { label: "Search API pricing compared", mark: { img: "/brand/reddit.svg" } }] },
    { id: "higgsfield", label: "Higgsfield", sub: "Tool · video", x: 1060, y: 500, mark: { img: "/brand/higgsfield.png" } },
    { id: "tiktok", label: "TikTok", sub: "Reference · @pagolink", x: 1230, y: 380, mark: { img: "/brand/tiktok.svg" } },
    { id: "videos", label: `Videos · ${videos.length}`, sub: "Higgsfield", x: 990, y: 640, mark: { icon: "play" }, side: "right", leaves: videos },
    { id: "learnings", label: `Learnings · ${learnings.length}`, sub: "from what was posted", x: 600, y: 610, mark: { icon: "bulb" }, side: "left", leaves: learnings },
    { id: "linkedin", label: "LinkedIn", sub: "Channel", x: 820, y: 720, mark: { img: "/brand/linkedin.svg" } },
    { id: "instagram", label: "Instagram", sub: "Channel", x: 960, y: 740, mark: { img: "/brand/instagram.svg" } },
    { id: "creem", label: "CREEM", sub: "Tool · payments", x: 680, y: 760, mark: { img: "/brand/creem.svg" } },
  ];
  const edges: MapEdge[] = [
    { from: "kairos", to: "keenable", dot: true }, { from: "keenable", to: "facts" }, { from: "keenable", to: "audience" }, { from: "keenable", to: "competitors" },
    { from: "kairos", to: "voice" }, { from: "kairos", to: "google" }, { from: "kairos", to: "hn" }, { from: "kairos", to: "reddit" },
    { from: "google", to: "trends", dot: true }, { from: "hn", to: "trends" }, { from: "reddit", to: "trends" },
    { from: "kairos", to: "higgsfield", dot: true }, { from: "higgsfield", to: "tiktok" }, { from: "higgsfield", to: "videos" },
    { from: "kairos", to: "learnings" }, { from: "kairos", to: "linkedin", dot: true }, { from: "kairos", to: "instagram" }, { from: "kairos", to: "creem" },
  ];
  const things = nodes.reduce((n, x) => n + (x.leaves?.length ?? 0), 0) + nodes.filter((x) => !x.hub && !x.leaves).length;
  return { nodes, edges, things, runs: PAST_RUNS + (posted ? 1 : 0) };
}
