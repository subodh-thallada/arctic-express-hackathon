"use client";
import { AGENTS as MASCOTS, AgentMascot, type AgentName } from "../mascot/AgentMascot";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PART_MAX, THRESHOLD, api, isSample, type ActivityEvent, type Proposal, type ScoreParts, type Trend } from "@/lib/api";
import { buildGraph, centreOf, scoreFromLog, sliceAt, type GLink, type GNode, type Graph } from "./graph";
import s from "./intelligence.module.css";

const PART_LABEL: Record<keyof ScoreParts, string> = { sources: "Sources", recency: "Recency", movement: "Movement", fit: "Fit" };
const FRESH_KEEP = 8; // live events whose links still get to draw themselves
const K_MIN = 0.25;
const K_MAX = 3;

type View = { x: number; y: number; k: number };

const byTime = (a: ActivityEvent, b: ActivityEvent) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id);
const clock = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
const day = (iso: string) => new Date(iso).toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" });
const short = (t: string, n = 22) => (t.length > n ? t.slice(0, n - 1) + "…" : t);

function curve(a: GNode, b: GNode) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  // bend sideways by a share of the length, so long links arc like the reference and short ones stay tight
  const bend = 0.16;
  return `M${a.x},${a.y} Q${mx - dy * bend},${my + dx * bend} ${b.x},${b.y}`;
}

// The drawing. Memoised so pan, zoom and the card never re-render 60 nodes.
const Canvas = memo(function Canvas({ graph, fresh, selected }: { graph: Graph; fresh: ReadonlySet<string>; selected: string | null }) {
  const byId = useMemo(() => new Map(graph.nodes.map((n) => [n.id, n])), [graph]);
  const near = useMemo(() => {
    if (!selected) return null;
    const ids = new Set([selected]);
    graph.links.forEach((l) => {
      if (l.from === selected) ids.add(l.to);
      if (l.to === selected) ids.add(l.from);
    });
    return ids;
  }, [graph, selected]);
  const linkClass = (l: GLink) =>
    [s.link, l.hot ? s.hot : "", near && !(near.has(l.from) && near.has(l.to)) ? s.faded : "", l.eventId && fresh.has(l.eventId) ? s.draw : ""].join(" ");
  return (
    <>
      {graph.groups.map((g) => (
        <g key={g.id} className={`${s.group} ${s[`g_${g.id}`] ?? ""}`}>
          <path d={`M${g.x + 16},${g.y} H${g.x + g.w - 28} L${g.x + g.w},${g.y + 28} V${g.y + g.h - 16} Q${g.x + g.w},${g.y + g.h} ${g.x + g.w - 16},${g.y + g.h} H${g.x + 28} L${g.x},${g.y + g.h - 28} V${g.y + 16} Q${g.x},${g.y} ${g.x + 16},${g.y} Z`} />
          <text x={g.x + 16} y={g.y + 22} className={s.groupLabel}>
            <tspan className={s.groupDot}>● </tspan>{g.label}
            <tspan className={s.groupCount} dx={8}>{g.count}</tspan>
          </text>
        </g>
      ))}
      <g>
        {graph.links.map((l) => {
          const a = byId.get(l.from);
          const b = byId.get(l.to);
          if (!a || !b) return null;
          return <path key={`${l.id}#${l.eventId ?? ""}`} d={curve(a, b)} className={linkClass(l)} pathLength={1} />;
        })}
      </g>
      <g>
        {graph.nodes.map((n) => {
          const r = n.kind === "agent" ? 7.5 : n.kind === "source" ? 5 : 6;
          const dim = near && !near.has(n.id);
          return (
            <g
              key={n.id}
              className={`${s.node} ${s[`k_${n.kind}`] ?? ""} ${n.hot ? s.nodeHot : ""} ${dim ? s.faded : ""} ${selected === n.id ? s.nodeOn : ""}`}
              transform={`translate(${n.x},${n.y})`}
              data-node={n.id}
            >
              <title>{n.label}</title>
              <circle r={16} className={s.hit} />
              {n.eventId && fresh.has(n.eventId) && <circle key={n.eventId} r={r} className={s.pulse} />}
              {n.kind === "agent" && AGENT_SET.has(n.label) ? (
                <g transform="translate(-14,-18)">
                  <AgentMascot agent={n.label as AgentName} working={!!n.eventId && fresh.has(n.eventId)} size={28} />
                </g>
              ) : n.kind === "pack" ? (
                <rect x={-r} y={-r} width={r * 2} height={r * 2} rx={2} className={s.core} />
              ) : (
                <circle r={r} className={s.core} />
              )}
              <text y={r + 14} className={s.label}>{short(n.label)}</text>
            </g>
          );
        })}
      </g>
    </>
  );
});

const AGENT_SET = new Set<string>(MASCOTS);

function Card({ node, events, trend, proposal, scrubbing, onClose, onFocus }: {
  node: GNode; events: ActivityEvent[]; trend?: Trend; proposal?: Proposal; scrubbing: boolean; onClose: () => void; onFocus: (id: string) => void;
}) {
  const e = node.eventId ? events.find((x) => x.id === node.eventId) : undefined;
  const url = e?.sourceUrl ?? node.url;
  const score = trend ? (scrubbing ? scoreFromLog(events, trend.id) : trend.score) : null;
  const KIND = { agent: "Agent", source: "Source", trend: "Trend", pack: "Pack" } as const;
  return (
    <aside className={s.card} aria-label={`${KIND[node.kind]}: ${node.label}`}>
      <div className={s.cardHead}>
        <span className={s.cardKind}>{KIND[node.kind]}{node.hot && <span className={s.cardHot}> · on the path of a trend past {THRESHOLD.propose}</span>}</span>
        <button className={s.close} onClick={onClose} aria-label="Close">×</button>
      </div>
      <h2 className={s.cardTitle}>{node.label}</h2>
      {e ? (
        <p className={s.thought}>
          <span className={s.who}>{e.agent} · {e.action}</span>
          {e.note}
        </p>
      ) : (
        <p className={s.muted}>No agent event in view for this one yet.</p>
      )}
      <dl className={s.facts}>
        {(e?.at ?? node.at) && (<><dt>Time</dt><dd>{day(e?.at ?? node.at!)}</dd></>)}
        {url && (<><dt>Source</dt><dd><a href={url} target="_blank" rel="noreferrer">{short(url.replace(/^https?:\/\/(www\.)?/, ""), 44)} ↗</a></dd></>)}
        {trend && (<><dt>Score</dt><dd>{score === null ? "not scored yet at this point" : <><b className={score >= THRESHOLD.propose ? s.over : ""}>{score}</b> / 100 · proposes at {THRESHOLD.propose}</>}</dd></>)}
        {trend && (<><dt>Status</dt><dd>{trend.status}{trend.reason ? ` · ${trend.reason}` : ""}</dd></>)}
        {proposal && (<><dt>Pack</dt><dd>{proposal.status}</dd></>)}
      </dl>
      {trend?.parts && !scrubbing && (
        <div className={s.parts} aria-label="How the score is made">
          {(Object.keys(PART_MAX) as (keyof ScoreParts)[]).map((k) => (
            <div key={k} className={s.part}>
              <span>{PART_LABEL[k]}</span>
              <span className={s.partTrack}><span style={{ width: `${(trend.parts![k] / PART_MAX[k]) * 100}%` }} /></span>
              <span className={s.partNum}>{trend.parts![k]} / {PART_MAX[k]}</span>
            </div>
          ))}
        </div>
      )}
      {trend && trend.sources.length > 0 && (
        <ul className={s.srcList}>
          {trend.sources.map((x) => (
            <li key={x.url}><a href={x.url} target="_blank" rel="noreferrer">{x.title}</a> <span className={s.muted}>· {x.site}</span></li>
          ))}
        </ul>
      )}
      <div className={s.cardActions}>
        {node.trendId && <button className={s.btn} onClick={() => onFocus(node.trendId!)}>Only this trend</button>}
        {proposal && <Link className={s.btn} href={`/agents?p=${proposal.id}`}>Open the pack →</Link>}
      </div>
    </aside>
  );
}

export function IntelligenceView() {
  const router = useRouter();
  const path = usePathname();
  const q = useSearchParams();
  const focus = q.get("t");

  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [trends, setTrends] = useState<Record<string, Trend>>({});
  const [props, setProps] = useState<Record<string, Proposal>>({});
  const [fresh, setFresh] = useState<string[]>([]);
  const [scrub, setScrub] = useState<number | null>(null);
  const [follow, setFollow] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const addEvents = useCallback((list: ActivityEvent[]) => {
    setEvents((cur) => {
      const seen = new Set(cur.map((e) => e.id));
      const add = list.filter((e) => !seen.has(e.id));
      return add.length ? [...cur, ...add].sort(byTime) : cur;
    });
  }, []);

  useEffect(() => {
    let alive = true;
    Promise.all([api.getActivity(), api.getTrends()])
      .then(async ([acts, ts]) => {
        if (!alive) return;
        addEvents(acts);
        setTrends((cur) => {
          const next = { ...cur };
          ts.forEach((t) => { if (!next[t.id]) next[t.id] = t; });
          return next;
        });
        const ps = await Promise.all(ts.filter((t) => t.proposalId).map((t) => api.getProposal(t.proposalId!).catch(() => null)));
        if (!alive) return;
        setProps((cur) => {
          const next = { ...cur };
          ps.forEach((p) => { if (p && !next[p.id]) next[p.id] = p; });
          return next;
        });
      })
      .catch((e) => alive && setError(e instanceof Error ? e.message : "Could not load the agents' log."))
      .finally(() => alive && setLoaded(true));
    let stop = () => {};
    try {
      stop = api.live((m) => {
        if (m.type === "activity") {
          addEvents([m.event]);
          setFresh((f) => [...f.slice(-(FRESH_KEEP - 1)), m.event.id]);
        } else if (m.type === "trend") setTrends((ts) => ({ ...ts, [m.trend.id]: m.trend }));
        else setProps((ps) => ({ ...ps, [m.proposal.id]: m.proposal }));
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "The live feed did not start.");
    }
    return () => {
      alive = false;
      stop();
    };
  }, [addEvents]);

  const trendList = useMemo(() => Object.values(trends), [trends]);
  const propList = useMemo(() => Object.values(props), [props]);
  const scrubbing = scrub !== null && scrub < events.length - 1;
  const shown = useMemo(
    () => (scrubbing ? sliceAt(events, trendList, propList, scrub!) : { events, trends: trendList, proposals: propList, cut: "" }),
    [scrubbing, scrub, events, trendList, propList],
  );
  const graph = useMemo(() => buildGraph(shown.events, shown.trends, shown.proposals, focus), [shown, focus]);
  const freshSet = useMemo(() => new Set(scrubbing ? [] : fresh), [fresh, scrubbing]);

  // ---- Pan and zoom: written straight to the DOM, so dragging never re-renders the graph ----
  const wrap = useRef<HTMLDivElement>(null);
  const layer = useRef<SVGGElement>(null);
  const view = useRef<View>({ x: 0, y: 0, k: 1 });
  const moved = useRef(false); // once the user pans or zooms, the view stops refitting itself
  const lastFocus = useRef<string | null | undefined>(undefined);
  const drag = useRef<{ x: number; y: number; vx: number; vy: number; moved: boolean } | null>(null);
  const [zoomPct, setZoomPct] = useState(100);

  const apply = useCallback((smooth: boolean) => {
    const g = layer.current;
    if (!g) return;
    const { x, y, k } = view.current;
    g.style.transition = smooth ? "transform 280ms cubic-bezier(0.23, 1, 0.32, 1)" : "none";
    g.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
    setZoomPct(Math.round(k * 100));
  }, []);

  const fit = useCallback((smooth: boolean) => {
    const el = wrap.current;
    if (!el || !graph.width) return;
    // clear of the control bar on top and the scrubber at the bottom
    const top = 64;
    const bottom = 64;
    const vw = el.clientWidth;
    const vh = el.clientHeight - top - bottom;
    const k = Math.min(K_MAX, Math.max(K_MIN, Math.min((vw - 64) / graph.width, (vh - 24) / graph.height, 1.25)));
    view.current = { k, x: (vw - graph.width * k) / 2, y: top + (vh - graph.height * k) / 2 };
    apply(smooth);
  }, [graph, apply]);

  // Keep the whole graph in view as it grows, until the user takes the camera; a new focus resets that.
  useEffect(() => {
    if (lastFocus.current !== focus) {
      const first = lastFocus.current === undefined;
      lastFocus.current = focus;
      moved.current = false;
      if (graph.nodes.length) fit(!first);
      return;
    }
    if (!moved.current && !follow && graph.nodes.length) fit(true);
  }, [graph, focus, fit, follow]);

  const zoomAt = useCallback((factor: number, cx: number, cy: number, smooth: boolean) => {
    const v = view.current;
    moved.current = true;
    const k = Math.min(K_MAX, Math.max(K_MIN, v.k * factor));
    view.current = { k, x: cx - ((cx - v.x) * k) / v.k, y: cy - ((cy - v.y) * k) / v.k };
    apply(smooth);
  }, [apply]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top, false);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt]);

  const centreOn = useCallback((id: string) => {
    const el = wrap.current;
    const n = graph.nodes.find((x) => x.id === id);
    if (!el || !n) return;
    const { k } = view.current;
    view.current = { k, x: el.clientWidth / 2 - n.x * k, y: (el.clientHeight + 64) / 2 - n.y * k };
    apply(true);
  }, [graph, apply]);

  // Follow live: recentre on whatever the newest event is about.
  const newest = fresh[fresh.length - 1];
  useEffect(() => {
    if (!follow || scrubbing || !newest) return;
    const e = events.find((x) => x.id === newest);
    if (e) centreOn(centreOf(e));
  }, [follow, scrubbing, newest, events, centreOn]);

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as Element).closest(`.${s.bar}, .${s.card}`)) return;
    drag.current = { x: e.clientX, y: e.clientY, vx: view.current.x, vy: view.current.y, moved: false };
    try {
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    } catch {
      // a synthetic pointer has no capture; dragging still works without it
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    d.moved = true;
    moved.current = true;
    view.current = { ...view.current, x: d.vx + dx, y: d.vy + dy };
    apply(false);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (d && !d.moved) {
      // a click, not a drag: pick the node under the pointer, or clear the card on empty canvas
      const hit = (document.elementFromPoint(e.clientX, e.clientY) as Element | null)?.closest("[data-node]");
      setSelected(hit ? hit.getAttribute("data-node") : null);
    }
  };

  const setFocus = (id: string | null) => {
    setSelected(id ? `trend:${id}` : null);
    router.replace(id ? `${path}?t=${encodeURIComponent(id)}` : path, { scroll: false });
  };

  const sel = selected ? graph.nodes.find((n) => n.id === selected) ?? null : null;
  const selTrend = sel?.trendId ? (shown.trends.find((t) => t.id === sel.trendId) ?? trends[sel.trendId]) : undefined;
  const selProp = sel?.trendId ? shown.proposals.find((p) => p.trendId === sel.trendId) : undefined;
  const at = scrubbing ? events[scrub!] : events[events.length - 1];
  const focusTitle = focus ? trends[focus]?.title ?? focus : null;

  return (
    <div
      ref={wrap}
      className={s.wrap}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (drag.current = null)}
    >
      <svg className={s.svg} aria-label="What the agents read, checked and made">
        <g ref={layer} className={s.layer}>
          <Canvas graph={graph} fresh={freshSet} selected={selected} />
        </g>
      </svg>

      <div className={s.bar}>
        <span className={s.title}>Knowledge graph</span>
        {focusTitle && (
          <span className={s.focusChip}>
            Only: {short(focusTitle, 34)}
            <button className={s.btn} onClick={() => setFocus(null)}>Show everything</button>
          </span>
        )}
        <span className={s.spacer} />
        <div className={s.seg} aria-label="Zoom">
          <button className={s.btn} onClick={() => zoomAt(1 / 1.25, (wrap.current?.clientWidth ?? 0) / 2, (wrap.current?.clientHeight ?? 0) / 2, true)} aria-label="Zoom out">−</button>
          <span className={s.zoom}>{zoomPct}%</span>
          <button className={s.btn} onClick={() => zoomAt(1.25, (wrap.current?.clientWidth ?? 0) / 2, (wrap.current?.clientHeight ?? 0) / 2, true)} aria-label="Zoom in">+</button>
          <button className={s.btn} onClick={() => { moved.current = false; fit(true); }}>Fit</button>
        </div>
        <button className={`${s.btn} ${follow ? s.btnOn : ""}`} aria-pressed={follow} onClick={() => setFollow((f) => !f)}>
          <span className={`${s.liveDot} ${follow ? s.liveDotOn : ""}`} /> Follow live
        </button>
      </div>

      <div className={s.scrubber}>
        <button className={`${s.btn} ${!scrubbing ? s.btnOn : ""}`} onClick={() => setScrub(null)} disabled={!scrubbing}>
          <span className={`${s.liveDot} ${!scrubbing ? s.liveDotOn : ""}`} /> Live
        </button>
        <input
          type="range"
          min={0}
          max={Math.max(0, events.length - 1)}
          value={scrubbing ? scrub! : Math.max(0, events.length - 1)}
          disabled={events.length < 2}
          onChange={(e) => {
            const v = Number(e.target.value);
            setScrub(v >= events.length - 1 ? null : v);
          }}
          aria-label="Replay the logged events"
          className={s.range}
        />
        <span className={s.at}>
          {at ? (
            <>
              {scrubbing ? `${scrub! + 1} of ${events.length}` : `${events.length} events`} · {clock(at.at)} · <b>{at.agent}</b> {short(at.action, 40)}
            </>
          ) : loaded ? "No agent events logged yet." : "Loading the log…"}
        </span>
      </div>

      <div className={s.corner}>
        {isSample && <span className={s.sample}>SAMPLE</span>}
        {graph.dropped > 0 && <span className={s.note}>{graph.nodes.length} nodes shown · {graph.dropped} older left out</span>}
        {error && <span className={s.err} role="alert">{error}</span>}
      </div>

      {loaded && !graph.nodes.length && (
        <p className={s.empty}>{focus ? "Nothing logged for this trend in view." : "The agents have not read anything yet. Their first reads draw here."}</p>
      )}

      {sel && (
        <Card
          key={sel.id}
          node={sel}
          events={shown.events}
          trend={selTrend}
          proposal={selProp}
          scrubbing={scrubbing}
          onClose={() => setSelected(null)}
          onFocus={(id) => setFocus(id)}
        />
      )}
    </div>
  );
}
