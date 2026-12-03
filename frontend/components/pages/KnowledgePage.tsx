"use client";
// KNOWLEDGE, a side-panel page shaped like the Many Minions knowledge map (183): round logo nodes with a label and
// a grey kind line, the Kairos hub in the middle, short bracketed lists of what is known, thin edges with a few
// slow dots on them. Light, still, hand-placed. Search, Kinds and Table are shown but not wired.
import { useState } from "react";
import { Box, Flame, Lightbulb, MessageSquare, Play, Search, Swords, Users } from "lucide-react";
import type { CanvasData } from "@/components/canvas/useCanvasData";
import { Bolt } from "@/components/shell/Sidebar";
import { knowledgeMap, SIZE, type Leaf, type Mark, type MapNode } from "./knowledge";

const POSTED = ["accepted", "published", "taken_down"];
const LINE = "#E2E5EA";
const ICONS = { box: Box, message: MessageSquare, users: Users, swords: Swords, flame: Flame, play: Play, bulb: Lightbulb } as const;

function MarkIn({ m, size }: { m?: Mark; size: number }) {
  if (!m) return <span style={{ width: 6, height: 6, borderRadius: 3, background: "#C9CED6", display: "inline-block" }} />;
  if (m.thumb) return <img src={m.thumb} alt="" width={size + 4} height={size + 4} style={{ borderRadius: 4, objectFit: "cover" }} />;
  if (m.img) return <img src={m.img} alt="" width={size} height={size} />;
  if (m.icon === "bolt") return <span className="kbolt" style={{ display: "grid", width: 30, height: 30 }}><Bolt /></span>;
  const I = ICONS[m.icon as keyof typeof ICONS];
  return I ? <I size={size} strokeWidth={1.75} /> : null;
}

export function KnowledgePage({ data }: { data: CanvasData | null }) {
  const map = knowledgeMap((data?.proposals ?? []).some((p) => POSTED.includes(p.status)));
  const at = new Map(map.nodes.map((n) => [n.id, n]));
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <section aria-label="Knowledge" style={{ display: "flex", flexDirection: "column", gap: 4, height: "100%" }}>
      <style>{"@keyframes kfade { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: none; } } .kbolt svg { width: 30px; height: 30px; } @media (prefers-reduced-motion: reduce) { [aria-label=Knowledge] * { animation-duration: 1ms !important; } }"}</style>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 48, padding: "0 4px", gap: 12 }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 600 }}>Knowledge</h1>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 6, height: 30, padding: "0 10px", borderRadius: 8, border: `1px solid ${LINE}`, background: "#fff", width: 200, opacity: 0.8 }}>
            <Search size={14} /><input readOnly placeholder="Find on the map" aria-label="Find on the map" style={{ border: 0, outline: 0, background: "none", font: "inherit", width: "100%" }} />
          </label>
          <button type="button" disabled style={{ height: 30, padding: "0 10px", borderRadius: 8, border: `1px solid ${LINE}`, background: "#fff", font: "inherit", color: "inherit", opacity: 0.8 }}>Kinds ▾</button>
          <span role="tablist" style={{ display: "flex", padding: 2, borderRadius: 9, background: "color-mix(in srgb, currentColor 6%, transparent)" }}>
            <button type="button" role="tab" aria-selected style={{ height: 26, padding: "0 12px", border: 0, borderRadius: 7, background: "#fff", font: "inherit", color: "inherit", boxShadow: "0 1px 2px rgba(0,0,0,.06)" }}>Map</button>
            <button type="button" role="tab" aria-selected={false} disabled style={{ height: 26, padding: "0 12px", border: 0, borderRadius: 7, background: "none", font: "inherit", color: "inherit", opacity: 0.5 }}>Table</button>
          </span>
        </div>
      </header>
      <p style={{ margin: "0 4px", fontSize: 14, opacity: 0.6 }}>Kairos knows {map.things} things about Keenable from {map.runs} runs. The more it runs, the better it gets.</p>
      <div style={{ position: "relative", flex: 1, minHeight: 0, overflow: "hidden" }}>
        <div data-map style={{ position: "relative", width: "100%", aspectRatio: `${SIZE.w} / ${SIZE.h}`, maxHeight: "100%" }}>
          <svg viewBox={`0 0 ${SIZE.w} ${SIZE.h}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} aria-hidden>
            {map.edges.map((e) => {
              const a = at.get(e.from)!, b = at.get(e.to)!;
              const d = `M${a.x},${a.y} L${b.x},${b.y}`;
              return (
                <g key={`${e.from}>${e.to}`}>
                  <path d={d} stroke={LINE} strokeWidth={1.25} fill="none" />
                  {e.dot && <circle r={2.5} fill="#9AA3AF"><animateMotion dur="5s" repeatCount="indefinite" path={d} /></circle>}
                </g>
              );
            })}
          </svg>
          {map.nodes.map((n, i) => <Node key={n.id} n={n} i={i} picked={picked === n.id} onPick={() => setPicked(picked === n.id ? null : n.id)} />)}
          <Minimap nodes={map.nodes} />
        </div>
      </div>
    </section>
  );
}

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

function Node({ n, i, picked, onPick }: { n: MapNode; i: number; picked: boolean; onPick: () => void }) {
  const d = n.hub ? 60 : 44;
  return (
    <div style={{ position: "absolute", left: pct(n.x, SIZE.w), top: pct(n.y, SIZE.h), width: 0, height: 0, opacity: 0, animation: `kfade 320ms ease-out ${i * 30}ms forwards` }}>
      <button
        type="button"
        onClick={onPick}
        aria-pressed={picked}
        aria-label={`${n.label}, ${n.sub}`}
        style={{ position: "absolute", left: -d / 2, top: -d / 2, width: d, height: d, display: "grid", placeItems: "center", padding: 0, borderRadius: "50%", background: "#fff", border: `1px solid ${picked ? "currentColor" : LINE}`, boxShadow: "0 2px 8px rgba(17,24,39,.06)", cursor: "pointer", color: "inherit" }}
      >
        <MarkIn m={n.mark} size={20} />
      </button>
      <div style={{ position: "absolute", top: d / 2 + 6, left: -90, width: 180, textAlign: "center", pointerEvents: "none" }}>
        <div style={{ fontSize: 13, fontWeight: 600, lineHeight: "17px" }}>{n.label}</div>
        <div style={{ fontSize: 11, lineHeight: "15px", opacity: 0.55 }}>{n.sub}</div>
      </div>
      {n.leaves && <Leaves leaves={n.leaves} side={n.side ?? "right"} r={d / 2} />}
    </div>
  );
}

// A short list hanging off a node: a stub line to a small bracket, then one row per thing known.
function Leaves({ leaves, side, r }: { leaves: Leaf[]; side: "left" | "right"; r: number }) {
  const ROW = 24, stub = 22;
  const h = leaves.length * ROW;
  const right = side === "right";
  return (
    <div style={{ position: "absolute", top: -h / 2, [right ? "left" : "right"]: r + stub, display: "flex", flexDirection: "column", alignItems: right ? "flex-start" : "flex-end", [right ? "borderLeft" : "borderRight"]: `1px solid ${LINE}`, [right ? "paddingLeft" : "paddingRight"]: 10 }}>
      <span style={{ position: "absolute", top: h / 2, [right ? "left" : "right"]: -stub - 1, width: stub, borderTop: `1px solid ${LINE}` }} />
      {leaves.map((l) => (
        <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 6, height: ROW, fontSize: 12, fontWeight: l.fresh ? 600 : 500, whiteSpace: "nowrap", flexDirection: right ? "row" : "row-reverse" }}>
          <span style={{ width: 16, display: "grid", placeItems: "center", flex: "none" }}><MarkIn m={l.mark} size={12} /></span>
          {l.label}
        </div>
      ))}
    </div>
  );
}

function Minimap({ nodes }: { nodes: MapNode[] }) {
  return (
    <div aria-hidden style={{ position: "absolute", right: 8, bottom: 8, width: 140, height: 82, borderRadius: 10, border: `1px solid ${LINE}`, background: "rgba(255,255,255,.7)" }}>
      {nodes.map((n) => <span key={n.id} style={{ position: "absolute", left: pct(n.x, SIZE.w), top: pct(n.y, SIZE.h), width: 3, height: 3, borderRadius: 2, background: "#9AA3AF" }} />)}
    </div>
  );
}
