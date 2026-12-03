"use client";
// The Knowledge map: the Many Minions fork's round nodes (WebNode), straight lines with lists hung off one
// trunk, travelling pulses and minimap (185-187), moved exactly as the main canvas moves (196): its useView
// for pan, pinch and fit, and its useWebMotion for nodes, which follow a drag and spring home on release.
// A list moves rigidly with its node, so its bracket never comes apart (195).
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Box, Lightbulb, Maximize2, Minus, Play, Plus, Search, Swords, X } from "lucide-react";
import { GraphMinimap } from "./GraphMinimap";
import { knowledgeMap, WEB_LIST, type WebLinkKind, type WebNode as WebNodeData } from "./knowledgeWeb";
import { useView } from "@/components/canvas/useView";
import { useWebMotion } from "@/components/canvas/motion/useWebMotion";
import { shownAt } from "@/components/canvas/motion/webMotion";
import { WebNode } from "./WebNode";
import styles from "./Knowledge.module.css";

const ICONS = { box: Box, swords: Swords, play: Play, bulb: Lightbulb, plus: Plus } as const;
const PULSE_SECONDS = 5;
const FIT_PAD = 32; // the main canvas's own fit padding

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
  const box = useRef<HTMLDivElement>(null);
  const { view, setView, fit, zoomCenter, panHandlers } = useView(box);
  const camera = useMemo(() => ({ x: view.x, y: view.y, scale: view.k }), [view]);
  const [size, setSize] = useState({ width: 0, height: 0 });
  // As on the main canvas: framed on open and on resize until the user pans or zooms; Fit always recentres.
  const touched = useRef(false);
  const refit = () => fit({ x: map.bounds.x, y: map.bounds.y, w: map.bounds.width, h: map.bounds.height }, FIT_PAD);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => { setSize({ width: el.clientWidth, height: el.clientHeight }); if (!touched.current) refit(); };
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    measure();
    return () => watch.disconnect();
  }, [map]); // eslint-disable-line react-hooks/exhaustive-deps
  const parent = useMemo(() => new Map(map.nodes.flatMap((n) => n.members.map((m) => [m, n] as const))), [map]);
  // The springs know the round nodes and the lines between them; a list's rows ride on their node.
  const springs = useMemo(() => ({ nodes: map.nodes.filter((n) => !parent.has(n.id)), links: map.links.filter((l) => !parent.has(l.to)) }), [map, parent]);
  const motion = useWebMotion({ web: springs, camera, hover: null, hostRef: box, onPress: (id) => setPicked((c) => (c === id ? null : id)) });
  const shownNodes = useMemo(() => map.nodes.map((n) => {
    const p = parent.get(n.id);
    if (!p) return { ...n, ...shownAt(n, motion.state) };
    const moved = shownAt(p, motion.state);
    return { ...n, x: n.x + moved.x - p.x, y: n.y + moved.y - p.y };
  }), [map, parent, motion.state]);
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
          ref={box}
          className={styles.graphCanvas}
          data-framed={size.width > 0}
          role="application"
          aria-label="Knowledge map: drag or scroll to move, pinch to zoom"
          tabIndex={0}
          onPointerDown={(e) => {
            if (!(e.target as HTMLElement).closest("[data-card],[data-ui]")) { setPicked(null); touched.current = true; }
            panHandlers.onPointerDown(e);
          }}
          onPointerMove={(e) => { if (!motion.move(e)) panHandlers.onPointerMove(e); }}
          onPointerUp={() => { if (!motion.release()) panHandlers.onPointerUp(); }}
          onPointerCancel={() => motion.cancel()}
          onWheelCapture={() => (touched.current = true)}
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
                  data-card=""
                  held={motion.holding === n.id || motion.holding === parent.get(n.id)?.id}
                  // A press on a list's row holds the node the list hangs off.
                  onPointerDown={(e) => motion.hold(e, parent.get(n.id)?.id ?? n.id)}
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
            onJump={(p) => { touched.current = true; setView((v) => ({ ...v, x: size.width / 2 - p.x * v.k, y: size.height / 2 - p.y * v.k })); }} />
          <div className={styles.zoom} data-ui>
            <button type="button" onClick={() => { touched.current = true; zoomCenter(1 / 1.2); }} aria-label="Zoom out" title="Zoom out"><Minus size={16} /></button>
            <button type="button" onClick={() => { touched.current = true; zoomCenter(1.2); }} aria-label="Zoom in" title="Zoom in"><Plus size={16} /></button>
            <button type="button" onClick={() => { touched.current = false; refit(); }} aria-label="Fit to view" title="Fit to view"><Maximize2 size={15} /></button>
          </div>
          {sel && (
            <aside className={styles.note} aria-label={sel.name} data-ui onPointerDown={(e) => e.stopPropagation()}>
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

