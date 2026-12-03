"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, isSample, type AgentName, type Mode } from "@/lib/api";
import { agentSpots, hostOf, layoutCanvas, type CEdge, type CNode } from "./layout";
import { CompanyCard, FileCard, LearnedCard, PackCard, SourceCard, TrendCard } from "./Nodes";
import { Notch } from "./Notch";
import { useCanvasData } from "./useCanvasData";
import s from "./canvas.module.css";

type View = { x: number; y: number; k: number };
const PAD = 120;
const clampK = (k: number) => Math.min(1.6, Math.max(0.3, k));
const SHORT: Record<AgentName, string> = { Watcher: "Wa", Verifier: "Ve", Writer: "Wr", Video: "Vi", Publisher: "Pu" };

// Connectors leave a card's right edge and enter the next card's left edge; cards in the same column
// (what was learned, under the company) join bottom to top instead.
function curve(a: CNode, b: CNode): { d: string; p1: [number, number]; p2: [number, number] } {
  if (Math.abs(a.x - b.x) < 40) {
    const top = a.y > b.y ? b : a;
    const low = top === a ? b : a;
    const p1: [number, number] = [top.x + top.w / 2, top.y + top.h];
    const p2: [number, number] = [low.x + low.w / 2, low.y];
    const m = (p2[1] - p1[1]) / 2;
    return { d: `M${p1[0]},${p1[1]} C${p1[0]},${p1[1] + m} ${p2[0]},${p2[1] - m} ${p2[0]},${p2[1]}`, p1, p2 };
  }
  const p1: [number, number] = [a.x + a.w, a.y + a.h / 2];
  const p2: [number, number] = [b.x, b.y + b.h / 2];
  const m = (p2[0] - p1[0]) / 2;
  return { d: `M${p1[0]},${p1[1]} C${p1[0] + m},${p1[1]} ${p2[0] - m},${p2[1]} ${p2[0]},${p2[1]}`, p1, p2 };
}

const Icon = {
  select: <path d="M5 3l12 7-5 1.5L9.5 17z" />,
  source: <><circle cx="10" cy="10" r="6.5" /><path d="M10 7v6M7 10h6" /></>,
  file: <><path d="M6 3h6l3 3v11H6z" /><path d="M12 3v3h3" /></>,
  fit: <path d="M4 8V4h4M16 8V4h-4M4 12v4h4M16 12v4h-4" />,
  history: <><circle cx="10" cy="10" r="6.5" /><path d="M10 6.5V10l2.5 1.5" /></>,
};
const Svg = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {children}
  </svg>
);

export function Canvas() {
  const router = useRouter();
  const { data, state, error, reload } = useCanvasData();
  const box = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>({ x: 0, y: 0, k: 1 });
  const [fitted, setFitted] = useState(false);
  const [focus, setFocus] = useState<string | null>(null);
  const [panel, setPanel] = useState<"none" | "history" | "source">("none");
  const [draft, setDraft] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state === "empty") router.replace("/");
  }, [state, router]);

  const graph = useMemo(() => (data ? layoutCanvas(data) : null), [data]);
  const byId = useMemo(() => new Map(graph?.nodes.map((n) => [n.id, n]) ?? []), [graph]);
  const spots = useMemo(() => (graph && data ? agentSpots(graph, data.activity) : {}), [graph, data]);
  const lastAt = useMemo(() => {
    const m = new Map<AgentName, number>();
    for (const e of data?.activity ?? []) m.set(e.agent, Date.parse(e.at));
    return m;
  }, [data]);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const fit = useCallback(() => {
    if (!graph || !box.current) return;
    const r = box.current.getBoundingClientRect();
    const k = clampK(Math.min((r.width - PAD * 2) / graph.width, (r.height - PAD * 2 - 60) / graph.height, 1));
    setView({ k, x: (r.width - graph.width * k) / 2, y: (r.height - graph.height * k) / 2 + 10 });
  }, [graph]);
  useEffect(() => {
    if (graph && !fitted) {
      fit();
      setFitted(true);
    }
  }, [graph, fitted, fit]);

  const show = useCallback(
    (id: string) => {
      const n = byId.get(id) ?? byId.get(`pack:${id}`);
      if (!n || !box.current) return;
      const r = box.current.getBoundingClientRect();
      const k = Math.max(view.k, 0.85);
      setView({ k, x: r.width / 2 - (n.x + n.w / 2) * k, y: r.height / 2 - (n.y + n.h / 2) * k });
      setFocus(n.id);
      setTimeout(() => setFocus((f) => (f === n.id ? null : f)), 1800);
    },
    [byId, view.k],
  );

  // Pan by dragging the empty canvas; wheel zooms around the pointer.
  const drag = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("[data-node],button,a,input,video")) return;
    drag.current = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (d) setView((v) => ({ ...v, x: d.vx + e.clientX - d.x, y: d.vy + e.clientY - d.y }));
  };
  const onPointerUp = () => (drag.current = null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      setView((v) => {
        const k = clampK(v.k * Math.exp(-e.deltaY * 0.0015));
        return { k, x: px - ((px - v.x) * k) / v.k, y: py - ((py - v.y) * k) / v.k };
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [state]);
  const zoom = (f: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setView((v) => {
      const k = clampK(v.k * f);
      return { k, x: r.width / 2 - ((r.width / 2 - v.x) * k) / v.k, y: r.height / 2 - ((r.height / 2 - v.y) * k) / v.k };
    });
  };

  // A dropped file becomes a node tied to the company: its name and, for text, its first line.
  const addFiles = async (files: FileList | File[]) => {
    for (const f of Array.from(files)) {
      const text = /\.(md|txt)$/i.test(f.name) ? (await f.text()).split("\n").find((l) => l.trim())?.replace(/^#+\s*/, "").slice(0, 120) : undefined;
      await api.addDrop({ kind: "document", name: f.name, detail: text }).catch((e: unknown) => setNote(String(e)));
    }
    reload();
  };

  const addSource = (e: React.FormEvent) => {
    e.preventDefault();
    const t = draft.trim();
    if (!t) return;
    api
      .addWatch(t)
      .then(() => {
        setDraft("");
        setPanel("none");
        reload();
      })
      .catch((err: unknown) => setNote(err instanceof Error ? err.message : String(err)));
  };

  const setMode = (m: Mode) => api.setMode(m).then(reload);

  if (state === "down")
    return (
      <div className={s.stage}>
        <div className={`${s.glass} ${s.down}`} role="alert">
          <h1>The backend is not answering.</h1>
          <p>{error}</p>
          <button type="button" className={s.lime} onClick={reload}>Try again</button>
        </div>
      </div>
    );
  if (!data || !graph) return <div className={s.stage} aria-busy />;

  const onCount = data.watches.filter((w) => w.on).length;
  const agentsAt = new Map<string, AgentName[]>();
  for (const [a, id] of Object.entries(spots) as [AgentName, string][]) agentsAt.set(id, [...(agentsAt.get(id) ?? []), a]);

  const card = (n: CNode) => {
    switch (n.kind) {
      case "company": return <CompanyCard c={data.company} never={data.company.never?.length ?? 0} />;
      case "source": { const w = data.watches.find((x) => x.id === n.ref); return w && <SourceCard w={w} />; }
      case "trend": { const t = data.trends.find((x) => x.id === n.ref); return t && <TrendCard t={t} />; }
      case "pack": { const p = data.proposals.find((x) => x.id === n.ref); return p && <PackCard p={p} onChanged={reload} />; }
      case "learned": { const l = data.learnings.find((x) => x.id === n.ref); return l && <LearnedCard l={l} />; }
      case "file": { const f = data.drops.find((x) => x.id === n.ref); return f && <FileCard f={f} />; }
    }
  };
  const edgeEl = (e: CEdge) => {
    const a = byId.get(e.from);
    const b = byId.get(e.to);
    if (!a || !b) return null;
    const c = curve(a, b);
    return (
      <g key={e.id} className={s.edge} data-hot={e.hot || undefined}>
        <path d={c.d} />
        <circle cx={c.p1[0]} cy={c.p1[1]} r={4.5} className={s.ring} />
        <circle cx={c.p2[0]} cy={c.p2[1]} r={4.5} className={s.ring} />
      </g>
    );
  };

  return (
    <div className={s.stage}>
      <div
        ref={box}
        className={s.board}
        data-drag={dragOver || undefined}
        style={{ backgroundPosition: `${view.x}px ${view.y}px`, backgroundSize: `${22 * view.k}px ${22 * view.k}px` }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); void addFiles(e.dataTransfer.files); }}
      >
        <div className={s.world} style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}>
          <svg className={s.wires} width={graph.width + 40} height={graph.height + 40} aria-hidden>
            {graph.edges.map(edgeEl)}
          </svg>
          {graph.nodes.map((n) => (
            <div
              key={n.id}
              data-node={n.id}
              className={`${s.node} ${s[`k_${n.kind}`] ?? ""}`}
              data-focus={focus === n.id || undefined}
              style={{ left: n.x, top: n.y, width: n.w, minHeight: n.h }}
            >
              {card(n)}
              {agentsAt.get(n.id) && (
                <span className={s.agents}>
                  {agentsAt.get(n.id)!.map((a) => (
                    <span key={a} className={s.avatar} data-working={now - (lastAt.get(a) ?? 0) < 6000 || undefined} title={a}>
                      {SHORT[a]}
                    </span>
                  ))}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className={`${s.glass} ${s.pill} ${s.topLeft}`}>
        <span className={s.badge}>{data.company.name.slice(0, 1)}</span>
        <span className={s.pillText}>
          <span className={s.pillTitle}>{data.company.name}</span>
          <span className={s.pillSub}>Kairos · {onCount} sources</span>
        </span>
        <Link href="/" className={s.pillLink} title="Watch another company">Change</Link>
      </div>

      <Notch
        proposals={data.proposals}
        activity={data.activity}
        mode={data.mode}
        sources={onCount}
        onShow={(id) => show(`pack:${id}`)}
        onChanged={reload}
      />

      <div className={`${s.glass} ${s.pill} ${s.topRight}`}>
        {data.mode && (
          <button
            type="button"
            className={s.seg}
            onClick={() => setMode({ ...data.mode!, mode: data.mode!.mode === "autopilot" ? "approve" : "autopilot" })}
            title="Review each one, or let Autopilot post inside your limits"
          >
            {data.mode.mode === "autopilot" ? `Autopilot ≤${data.mode.dailyBudget}/day` : "Review each one"}
          </button>
        )}
        {data.mode && (
          <button type="button" className={s.seg} onClick={() => setMode({ ...data.mode!, paused: !data.mode!.paused })}>
            {data.mode.paused ? "Resume" : "Pause"}
          </button>
        )}
        <Link href="/plan" className={s.credits} title="Credits: a yes costs credits, a no is free">
          <span className="mono">{data.wallet?.credits ?? "–"}</span> credits
        </Link>
        {isSample && (
          <button type="button" className={s.sampleTag} title="Everything here is sample data. Click to start over." onClick={() => { api.resetSample(); window.location.assign("/"); }}>
            Sample
          </button>
        )}
      </div>

      <div className={`${s.glass} ${s.zoom}`}>
        <button type="button" onClick={() => zoom(1 / 1.2)} aria-label="Zoom out">−</button>
        <span className="mono">{Math.round(view.k * 100)}%</span>
        <button type="button" onClick={() => zoom(1.2)} aria-label="Zoom in">+</button>
      </div>

      {panel === "source" && (
        <form className={`${s.glass} ${s.addSource}`} onSubmit={addSource}>
          <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="A site, a competitor or a topic" aria-label="Add a source" onKeyDown={(e) => e.key === "Escape" && setPanel("none")} />
          <button type="submit" className={s.lime} disabled={!draft.trim()}>Watch it</button>
        </form>
      )}

      <nav className={`${s.glass} ${s.dock}`} aria-label="Canvas tools">
        <button type="button" aria-pressed={panel === "none"} title="Select" onClick={() => setPanel("none")}><Svg>{Icon.select}</Svg></button>
        <button type="button" aria-pressed={panel === "source"} title="Add a source" onClick={() => setPanel(panel === "source" ? "none" : "source")}><Svg>{Icon.source}</Svg></button>
        <button type="button" title="Drop a file (.md, notes, a brand kit)" onClick={() => fileInput.current?.click()}><Svg>{Icon.file}</Svg></button>
        <button type="button" title="Fit to screen" onClick={fit}><Svg>{Icon.fit}</Svg></button>
        <button type="button" className={s.dockStrong} aria-pressed={panel === "history"} title="What the agents did" onClick={() => setPanel(panel === "history" ? "none" : "history")}><Svg>{Icon.history}</Svg></button>
        <input ref={fileInput} type="file" multiple hidden onChange={(e) => e.target.files && void addFiles(e.target.files)} />
      </nav>

      {panel === "history" && (
        <aside className={`${s.glass} ${s.history}`} aria-label="What the agents did">
          <h2 className={s.eyebrow}>What the agents did</h2>
          <ol>
            {[...data.activity].reverse().slice(0, 40).map((e) => (
              <li key={e.id}>
                <span className={s.avatar}>{SHORT[e.agent]}</span>
                <span>
                  <b>{e.agent}</b> {e.action}
                  {e.note && <span className={s.histNote}>{e.note}</span>}
                  {e.sourceUrl && <a href={e.sourceUrl} target="_blank" rel="noreferrer" className="mono">{hostOf(e.sourceUrl)}</a>}
                </span>
                <time className="mono">{new Date(e.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>
              </li>
            ))}
          </ol>
        </aside>
      )}

      {note && (
        <button type="button" className={`${s.glass} ${s.toast}`} onClick={() => setNote(null)}>{note}</button>
      )}
    </div>
  );
}

