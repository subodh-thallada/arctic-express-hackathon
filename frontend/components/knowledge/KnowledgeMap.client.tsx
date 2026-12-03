"use client";
// The Knowledge map, the Many Minions fork's GraphSurface cut down to what our sample needs (185/186/187):
// their pan and wheel zoom (useGraphInteraction), their round nodes (WebNode), their straight lines with
// lists hung off one trunk, their travelling pulses and their minimap. A node can be dragged and stays where
// it is put for the session, its list with it (194); a press that does not move is a click on it.
import { useEffect, useMemo, useRef, useState } from "react";
import { Box, Lightbulb, Maximize2, Minus, Play, Plus, Search, Swords, X } from "lucide-react";
import { openingCamera, zoomAt } from "./graphCamera";
import { GraphMinimap } from "./GraphMinimap";
import { knowledgeMap, WEB_LIST, type WebLinkKind, type WebNode as WebNodeData } from "./knowledgeWeb";
import { useGraphInteraction } from "./useGraphInteraction";
import { WebNode } from "./WebNode";
import styles from "./Knowledge.module.css";

const ICONS = { box: Box, swords: Swords, play: Play, bulb: Lightbulb, plus: Plus } as const;
const PULSE_SECONDS = 5;

type Point = Readonly<{ x: number; y: number; label: WebNodeData["label"] }>;
const trunkX = (group: Point, side: WebNodeData["label"]) => group.x + (side === "right" ? WEB_LIST.trunk : -WEB_LIST.trunk);
// Most lines run straight; a list hangs off one line down its side, and each row is a short step across from it.
function linkPath(kind: WebLinkKind, from: Point, to: Point): string {
  if (kind !== "belongs" || to.label === "below") return `M${from.x} ${from.y}L${to.x} ${to.y}`;
  return `M${trunkX(from, to.label)} ${to.y}H${to.x}`;
}
function trunkPath(group: Point, listed: readonly Point[]): string | null {
  const side = listed[0]?.label;
  if (!side || side === "below") return null;
  const x = trunkX(group, side), ys = [group.y, ...listed.map((node) => node.y)];
  return `M${group.x} ${group.y}H${x}M${x} ${Math.min(...ys)}V${Math.max(...ys)}`;
}

export function KnowledgeMap({ posted }: { posted: boolean }) {
  const map = useMemo(() => knowledgeMap(posted), [posted]);
  const [picked, setPicked] = useState<string | null>(null);
  const [holding, setHolding] = useState<string | null>(null);
  const { hostRef, size, camera, overrides, moveCamera, begin, move, end, abort } = useGraphInteraction((id) => setPicked((now) => (id === null || id === now ? null : id)));
  // Where each node is drawn: where it was dragged to, or, for a row of a list, moved as far as its node was.
  const shownNodes = useMemo(() => {
    const parent = new Map(map.nodes.flatMap((n) => n.members.map((m) => [m, n] as const)));
    return map.nodes.map((n) => {
      const own = overrides.get(n.id);
      if (own) return { ...n, x: own.x, y: own.y };
      const p = parent.get(n.id), moved = p && overrides.get(p.id);
      return moved ? { ...n, x: n.x + moved.x - p.x, y: n.y + moved.y - p.y } : n;
    });
  }, [map, overrides]);
  const framed = useRef(false);
  const fit = (animate: boolean) => moveCamera(openingCamera(map.bounds, size), animate);
  useEffect(() => {
    if (!size.width || framed.current) return;
    framed.current = true;
    fit(false);
  }, [size]); // eslint-disable-line react-hooks/exhaustive-deps

  const byId = useMemo(() => new Map(shownNodes.map((n) => [n.id, n])), [shownNodes]);
  const lines = useMemo(() => [
    ...map.nodes.filter((n) => n.members.length).flatMap((g) => {
      const d = trunkPath(g, g.members.map((id) => byId.get(id)!));
      return d ? [{ id: `trunk:${g.id}`, d, kind: "belongs" as WebLinkKind, from: g.id, to: g.id }] : [];
    }),
    ...map.links.map((l) => ({ id: l.id, d: linkPath(l.kind, byId.get(l.from)!, byId.get(l.to)!), kind: l.kind, from: l.from, to: l.to })),
  ], [map, byId]);
  const centres = useMemo(() => new Map(map.nodes.filter((n) => n.label === "below").map((n) => [n.id, { x: n.x, y: n.y }])), [map]);
  const sel = picked ? map.shown.get(picked) : undefined;
  const near = (l: { from: string; to: string }) => picked !== null && (l.from === picked || l.to === picked);
  const zoomBy = (f: number) => moveCamera(zoomAt(camera, { x: size.width / 2, y: size.height / 2 }, f), true);

  return (
    <section className={styles.page} aria-label="Knowledge">
      <header className={styles.head}>
        <div>
          <h1>Knowledge</h1>
          <p>Kairos knows {map.things} things about Keenable from {map.runs} runs. The more it runs, the better it gets.</p>
        </div>
        <div className={styles.actions}>
          <label className={styles.search}><Search size={14} strokeWidth={1.75} aria-hidden /><input placeholder="Find on the map" aria-label="Find on the map" readOnly /></label>
          <button type="button" className={styles.kinds} disabled>Kinds ▾</button>
          <div className={styles.segmented} role="group" aria-label="View">
            <button type="button" aria-pressed>Map</button>
            <button type="button" aria-pressed={false} disabled>Table</button>
          </div>
        </div>
      </header>
      <div className={styles.graphSurface}>
        <div
          ref={hostRef}
          className={styles.graphCanvas}
          data-framed={framed.current && size.width > 0}
          role="application"
          aria-label="Knowledge map: drag to move, scroll to zoom"
          tabIndex={0}
          onPointerDown={(e) => {
            const el = e.target instanceof Element ? e.target : null;
            if (el?.closest("button, aside, input")) return;
            // A press on a node or its name holds that node; anywhere else, lines included, it pans.
            const id = el?.closest<HTMLElement>("[data-node]")?.dataset.node;
            const node = id ? byId.get(id) : undefined;
            if (node) { setHolding(node.id); begin(e, node.id, { x: node.x, y: node.y }); } else begin(e, null, undefined, true);
          }}
          onPointerMove={move}
          onPointerUp={() => { setHolding(null); end(); }}
          onPointerCancel={() => { setHolding(null); abort(); }}
          onLostPointerCapture={() => { setHolding(null); abort(); }}
          onKeyDown={(e) => e.key === "Escape" && setPicked(null)}
        >
          <div className={styles.graphCardWorld} style={{ transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})` }}>
            <svg className={styles.graphLinks} width="1" height="1" overflow="visible" aria-hidden>
              {lines.map((l) => {
                const lit = near(l);
                return <path key={l.id} d={l.d} data-kind={l.kind} data-lit={lit} data-dim={picked !== null && !lit} vectorEffect="non-scaling-stroke" />;
              })}
              {map.dots.map((id, i) => {
                const l = lines.find((x) => x.id === id)!;
                return <circle key={id} className={styles.graphPulse} r={2.5}><animateMotion dur={`${PULSE_SECONDS}s`} begin={`${i * 1.1}s`} repeatCount="indefinite" path={l.d} /></circle>;
              })}
            </svg>
            {shownNodes.map((n) => {
              const show = map.shown.get(n.id)!;
              const Icon = show.icon ? ICONS[show.icon] : null;
              const symbol = show.thumb
                // eslint-disable-next-line @next/next/no-img-element -- a poster already in public/videos
                ? <img src={show.thumb} alt="" draggable={false} style={{ width: n.r * 2, height: n.r * 2, flex: "none", borderRadius: "50%", objectFit: "cover" }} />
                : show.mark && n.kind !== "tool"
                // eslint-disable-next-line @next/next/no-img-element -- a 12px brand mark from public/brand
                ? <img src={show.mark} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                : Icon ? <Icon strokeWidth={1.75} /> : <span style={{ width: 4, height: 4, borderRadius: 2, background: "currentColor", flex: "none" }} />;
              const lit = picked !== null && (n.id === picked || map.links.some((l) => (l.from === picked && l.to === n.id) || (l.to === picked && l.from === n.id)));
              return (
                <WebNode
                  key={n.id}
                  node={n}
                  name={show.name}
                  detail={n.label === "below" ? show.detail ?? null : null}
                  mark={n.kind === "tool" ? show.mark ?? null : null}
                  symbol={symbol}
                  lit={lit}
                  dim={picked !== null && !lit}
                  selected={n.id === picked}
                  data-map-card={n.kind}
                  data-node={n.id}
                  held={holding === n.id}
                  role="button"
                  tabIndex={0}
                  aria-label={show.detail ? `${show.name}, ${show.detail}` : show.name}
                  aria-pressed={n.id === picked}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setPicked(n.id === picked ? null : n.id); } }}
                />
              );
            })}
          </div>
          <GraphMinimap camera={camera} positions={centres} viewport={size} world={map.bounds}
            onJump={(p) => moveCamera({ ...camera, x: size.width / 2 - p.x * camera.scale, y: size.height / 2 - p.y * camera.scale })} />
          <div className={styles.zoom} data-ui>
            <button type="button" onClick={() => zoomBy(1 / 1.2)} aria-label="Zoom out" title="Zoom out"><Minus size={16} /></button>
            <button type="button" onClick={() => zoomBy(1.2)} aria-label="Zoom in" title="Zoom in"><Plus size={16} /></button>
            <button type="button" onClick={() => fit(true)} aria-label="Fit to view" title="Fit to view"><Maximize2 size={15} /></button>
          </div>
          {sel && (
            <aside className={styles.note} aria-label={sel.name}>
              <button type="button" onClick={() => setPicked(null)} aria-label="Close"><X size={14} /></button>
              <small>{sel.detail ?? "On the map"}</small>
              <strong>{sel.name}</strong>
              {sel.facts.length ? <ul>{sel.facts.map((f) => <li key={f}>{f}</li>)}</ul> : <span style={{ color: "var(--text-secondary)" }}>Linked to {map.links.filter((l) => l.from === picked || l.to === picked).map((l) => map.shown.get(l.from === picked ? l.to : l.from)!.name).join(", ")}</span>}
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}

