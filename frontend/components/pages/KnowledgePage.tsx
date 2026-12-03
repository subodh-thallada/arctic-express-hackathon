"use client";
// KNOWLEDGE, the fifth side-panel page (179): what Kairos knows about the company as one calm, still graph:
// the brand in the middle, what it knows grouped around it. Fixed positions; nodes fade in once on open.
import type { CanvasData } from "@/components/canvas/useCanvasData";
import { knowledgeGraph, SIZE, type KNode } from "./knowledge";

const POSTED = ["accepted", "published", "taken_down"];
const W = (n: KNode, size: number) => Math.min(300, Math.round(n.label.length * size * 0.56) + 28);

export function KnowledgePage({ data }: { data: CanvasData | null }) {
  const g = knowledgeGraph((data?.proposals ?? []).some((p) => POSTED.includes(p.status)));
  const at = new Map([g.centre, ...g.nodes].map((n) => [n.id, n]));
  const node = (n: KNode, i: number, kind: "centre" | "group" | "leaf") => {
    const size = kind === "leaf" ? 12 : 13;
    const w = W(n, size), h = kind === "centre" ? 36 : 28;
    return (
      <g key={n.id} style={{ opacity: 0, animation: `kfade 320ms ease-out ${i * 30}ms forwards` }}>
        <rect x={n.x - w / 2} y={n.y - h / 2} width={w} height={h} rx={h / 2} fill={kind === "centre" ? "var(--ink, #111)" : "#fff"} stroke="color-mix(in srgb, currentColor 14%, transparent)" strokeWidth={n.fresh ? 1.5 : 1} />
        <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize={size} fontWeight={kind === "leaf" ? 400 : 600} fill={kind === "centre" ? "#fff" : "currentColor"}>{n.label}</text>
      </g>
    );
  };
  return (
    <section aria-label="Knowledge" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <style>{"@keyframes kfade { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: none; } } @media (prefers-reduced-motion: reduce) { [aria-label=Knowledge] g { animation-duration: 1ms !important; } }"}</style>
      <h1 style={{ margin: 0, fontSize: 22, fontWeight: 600, minHeight: 48, display: "flex", alignItems: "center", padding: "0 4px" }}>Knowledge</h1>
      <p style={{ margin: "0 4px", fontSize: 14, opacity: 0.6 }}>Kairos knows {g.things} things about Keenable from {g.runs} runs. The more it runs, the better it gets.</p>
      <svg viewBox={`0 0 ${SIZE.w} ${SIZE.h}`} style={{ width: "100%", maxWidth: 1200, height: "auto", marginTop: 8 }} role="img" aria-label={`Knowledge graph: ${g.things} things about Keenable`}>
        {g.edges.map((e) => { const a = at.get(e.from)!, b = at.get(e.to)!; return <line key={`${e.from}>${e.to}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="color-mix(in srgb, currentColor 18%, transparent)" strokeWidth={1} />; })}
        {g.nodes.filter((n) => !n.group).map((n, i) => node(n, i + 1, "group"))}
        {g.nodes.filter((n) => n.group).map((n, i) => node(n, i + 8, "leaf"))}
        {node(g.centre, 0, "centre")}
      </svg>
    </section>
  );
}
