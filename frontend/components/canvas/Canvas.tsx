"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Building2, CirclePlus, Download, File, FilePlus, Layers, Maximize, MousePointer2, Play, Radar, RotateCcw, Search,
  Sparkles, TrendingDown, TrendingUp, ZoomIn, ZoomOut, type LucideIcon,
} from "lucide-react";
import { api, CHANNELS, isSample, REJECT_REASONS, THRESHOLD, type Company, type Proposal } from "@/lib/api";
import { CARD, CELL, COLUMNS, cellOf, layoutGrid, placeAll, rowsOf, wiresFor, xyOf, type Cell, type Item } from "./grid";
import { hostOf, pickScene, sourceKind } from "./scene";
import { useCanvasData, type CanvasData } from "./useCanvasData";
import { useView } from "./useView";
import s from "./kairos.module.css";

const FRESH_MS = 6000;
const HEAD = 56; // room above the cards for the column labels
const ago = (iso: string, now: number) => {
  const m = Math.max(0, Math.round((now - Date.parse(iso)) / 60000));
  return m < 1 ? "just now" : m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`;
};
const clock = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const posKey = (c: Company) => `kairos-canvas-cells:${c.url}`;
const short = (x: string) => {
  const first = x.split(/[.,;:]/)[0].trim();
  return first.length > 28 ? `${first.slice(0, 27)}…` : first;
};

type Thumb = { kind: "site"; host: string } | { kind: "query" } | { kind: "video"; url?: string | null; rendering?: boolean } | { kind: "stack"; count: number };
type Card = { icon: LucideIcon; label: string; title: string; line: string; live?: boolean; faded?: boolean; thumb?: Thumb; chips?: string[]; dots?: number; generating?: boolean };

// Entering from the website box, the canvas assembles itself: company and sources scale in one by
// one, the wires draw out, then the trend and the video arrive, and last the button.
const STAGGER = 60;
const WIRE_MS = 600;
function stages(items: Item[]) {
  const first = items.filter((i) => i.col <= 1);
  const second = items.filter((i) => i.col >= 2);
  const wiresAt = first.length * STAGGER + 250;
  const secondAt = wiresAt + WIRE_MS;
  const at = new Map<string, number>();
  first.forEach((i, n) => at.set(i.id, n * STAGGER));
  second.forEach((i, n) => at.set(i.id, secondAt + n * STAGGER));
  return { at, wiresAt, buttonAt: secondAt + second.length * STAGGER + 250 };
}
const ICON = { size: 15, strokeWidth: 1.5 } as const;
const KEENABLE: Record<ReturnType<typeof sourceKind>, LucideIcon> = { Monitor: Radar, Search, Fetch: Download };

export function Canvas() {
  const router = useRouter();
  const building = useSearchParams().get("build") === "1";
  const { data, state, error, reload, replay } = useCanvasData();
  const box = useRef<HTMLDivElement>(null);
  const { view, setView, fit, zoomCenter, panHandlers } = useView(box);
  const [now, setNow] = useState(() => Date.now());
  const [selected, setSelected] = useState<string | null>(null);
  const [moved, setMoved] = useState<Record<string, Cell>>({});
  const [dragging, setDragging] = useState<{ id: string; dx: number; dy: number } | null>(null);
  const [pending, setPending] = useState<Cell | null>(null);
  const [dropOver, setDropOver] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const fitted = useRef(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (state === "empty") router.replace("/");
  }, [state, router]);
  useEffect(() => {
    if (!data) return;
    try {
      setMoved(JSON.parse(localStorage.getItem(posKey(data.company)) ?? "{}"));
    } catch {
      setMoved({});
    }
  }, [data?.company.url]); // eslint-disable-line react-hooks/exhaustive-deps

  const scene = useMemo(() => (data ? pickScene(data, now) : null), [data, now]);
  const items = useMemo(() => {
    if (!scene) return [];
    const base = layoutGrid({
      sources: scene.sources.map((w) => w.id),
      moreSources: scene.moreSources,
      trend: scene.trend?.id ?? null,
      declined: scene.declined?.id ?? null,
      pack: scene.pack?.id ?? null,
      file: scene.file?.id ?? null,
      learned: scene.learned.length > 0,
    });
    return placeAll(base, moved);
  }, [scene, moved]);
  const wires = useMemo(() => wiresFor(items), [items]);
  const stage = useMemo(() => stages(items), [items]);

  const bounds = useMemo(() => {
    const rows = Math.max(1, ...items.map((i) => i.row + rowsOf(i.kind)));
    return { x: -20, y: -HEAD, w: (COLUMNS.length - 1) * CELL.x + CARD.w + 40, h: rows * CELL.y + HEAD };
  }, [items]);
  useEffect(() => {
    if (items.length && !fitted.current) {
      fit(bounds);
      fitted.current = true;
    }
  }, [items, bounds, fit]);

  // Which cards an agent touched in the last seconds: they and the wires into them light up.
  const live = useMemo(() => {
    const out = new Set<string>();
    if (!data) return out;
    for (const e of data.activity) {
      if (now - Date.parse(e.at) > FRESH_MS) continue;
      if (e.agent === "Watcher" && e.sourceUrl) {
        const w = scene?.sources.find((x) => hostOf(x.target) === hostOf(e.sourceUrl!));
        if (w) out.add(`source:${w.id}`);
      }
      if (e.agent === "Verifier" && scene?.trend) out.add(`trend:${scene.trend.id}`);
      if ((e.agent === "Writer" || e.agent === "Video") && scene?.pack) out.add(`pack:${scene.pack.id}`);
      if (e.agent === "Publisher") out.add("past");
    }
    return out;
  }, [data, scene, now]);

  const saveMoved = (next: Record<string, Cell>) => {
    setMoved(next);
    if (data) localStorage.setItem(posKey(data.company), JSON.stringify(next));
  };

  // Drag a card; on release it snaps to the nearest free cell. A press without movement selects it.
  const cardDown = (e: React.PointerEvent, it: Item) => {
    if ((e.target as HTMLElement).closest("button,a,input,textarea,video,select")) return;
    e.stopPropagation();
    const start = { x: e.clientX, y: e.clientY };
    let movedFar = false;
    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - start.x) / view.k;
      const dy = (ev.clientY - start.y) / view.k;
      if (Math.abs(dx) + Math.abs(dy) > 4) movedFar = true;
      if (movedFar) setDragging({ id: it.id, dx, dy });
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setDragging(null);
      if (!movedFar) {
        setSelected((cur) => (cur === it.id ? null : it.id));
        return;
      }
      const p = xyOf(it);
      saveMoved({ ...moved, [it.id]: cellOf({ x: p.x + (ev.clientX - start.x) / view.k, y: p.y + (ev.clientY - start.y) / view.k }) });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const zoomTo = (it: Item) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    const p = xyOf(it);
    const k = 1.4;
    setView({ k, x: r.width / 2 - (p.x + CARD.w / 2) * k, y: r.height / 2 - (p.y + (CARD.h * rowsOf(it.kind)) / 2) * k });
  };

  const toWorld = (clientX: number, clientY: number) => {
    const r = box.current!.getBoundingClientRect();
    return { x: (clientX - r.left - view.x) / view.k, y: (clientY - r.top - view.y) / view.k };
  };

  const addFiles = async (files: FileList | File[]) => {
    for (const f of Array.from(files)) {
      const first = /\.(md|txt)$/i.test(f.name) ? (await f.text()).split("\n").find((l) => l.trim())?.replace(/^#+\s*/, "").slice(0, 120) : undefined;
      await api.addDrop({ kind: "document", name: f.name, detail: first }).catch((e: unknown) => setNote(String(e)));
    }
    reload();
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDropOver(false);
    const block = e.dataTransfer.getData("application/x-kairos-block");
    if (block === "source") {
      // A source always joins the watching column, at the free row nearest the drop.
      const c = cellOf(toWorld(e.clientX, e.clientY));
      setPending({ col: 1, row: c.row });
    } else if (block === "file") fileInput.current?.click();
    else if (e.dataTransfer.files.length) void addFiles(e.dataTransfer.files);
  };

  // Backspace or Delete removes the selected source or file (the others are the pipeline itself).
  const remove = useCallback(
    (id: string) => {
      const [kind, ref] = id.split(":");
      const done = () => {
        setSelected(null);
        reload();
      };
      if (kind === "source") void api.setWatch(ref, false).then(done);
      if (kind === "file") void api.removeDrop(ref).then(done);
    },
    [reload],
  );
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest?.("input,textarea");
      if (typing) return;
      if ((e.key === "Backspace" || e.key === "Delete") && selected) remove(selected);
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, remove]);

  if (state === "down")
    return (
      <div className={s.root}>
        <div className={s.canvas}>
          <div className={s.card} style={{ left: "50%", top: "40%", width: 420, transform: "translateX(-50%)" }} role="alert">
            <div className={s.eyebrow}>Backend</div>
            <div className={s.h3}>The backend is not answering.</div>
            <p className={s.muted}>{error}</p>
            <button type="button" className={`${s.btn} ${s.lime}`} onClick={reload}>Try again</button>
          </div>
        </div>
      </div>
    );
  if (!data || !scene) return <div className={s.root}><div className={s.canvas} aria-busy /></div>;

  const pos = (it: Item) => {
    const p = xyOf(it);
    return dragging?.id === it.id ? { x: p.x + dragging.dx, y: p.y + dragging.dy } : p;
  };
  const byId = new Map(items.map((i) => [i.id, i]));
  const wirePath = (a: Item, b: Item) => {
    const pa = pos(a);
    const pb = pos(b);
    const ha = CARD.h * rowsOf(a.kind);
    const hb = CARD.h * rowsOf(b.kind);
    if (a.col === b.col) {
      // Same column: loop out on the left so the wire never runs through a card in between.
      const p1 = [pa.x, pa.y + ha / 2];
      const p2 = [pb.x, pb.y + hb / 2];
      return { d: `M${p1[0]},${p1[1]} C${p1[0] - 44},${p1[1]} ${p2[0] - 44},${p2[1]} ${p2[0]},${p2[1]}`, p1, p2 };
    }
    const [l, r] = pa.x < pb.x ? [{ p: pa, h: ha }, { p: pb, h: hb }] : [{ p: pb, h: hb }, { p: pa, h: ha }];
    const p1 = [l.p.x + CARD.w, l.p.y + Math.min(l.h, CARD.h) / 2];
    const p2 = [r.p.x, r.p.y + Math.min(r.h, CARD.h) / 2];
    const m = (p2[0] - p1[0]) / 2;
    return { d: `M${p1[0]},${p1[1]} C${p1[0] + m},${p1[1]} ${p2[0] - m},${p2[1]} ${p2[0]},${p2[1]}`, p1, p2 };
  };


  return (
    <div className={s.root}>
      <div
        ref={box}
        className={s.canvas}
        data-drop={dropOver || undefined}
        style={{ backgroundPosition: `${view.x}px ${view.y}px`, backgroundSize: `${40 * view.k}px ${40 * view.k}px` }}
        {...panHandlers}
        onDragOver={(e) => { e.preventDefault(); setDropOver(true); }}
        onDragLeave={() => setDropOver(false)}
        onDrop={onDrop}
      >
        <div className={s.world} style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}>
          {COLUMNS.map((c, i) => (
            <div key={c.id} className={s.colHead} style={{ left: i * CELL.x, top: -HEAD + 8, width: CARD.w }}>{c.label}</div>
          ))}
          <svg className={s.wires} aria-hidden>
            {wires.map((w) => {
              const a = byId.get(w.from);
              const b = byId.get(w.to);
              if (!a || !b) return null;
              const { d, p1, p2 } = wirePath(a, b);
              const on = live.has(w.from) || live.has(w.to) || undefined;
              const delay = building ? { animationDelay: `${stage.wiresAt}ms` } : undefined;
              const ringDelay = building ? { animationDelay: `${stage.wiresAt + WIRE_MS}ms` } : undefined;
              return (
                <g key={w.id} data-build={building || undefined}>
                  {building && (
                    <mask id={`draw-${w.id}`} maskUnits="userSpaceOnUse" x={-5000} y={-5000} width={20000} height={20000}>
                      <path d={d} pathLength={1} className={s.draw} style={delay} />
                    </mask>
                  )}
                  <path className={s.wire} d={d} data-live={on} mask={building ? `url(#draw-${w.id})` : undefined} />
                  <circle className={`${s.ring} ${building ? s.ringIn : ""}`} cx={p1[0]} cy={p1[1]} r={5} data-live={on} style={ringDelay} />
                  <circle className={`${s.ring} ${building ? s.ringIn : ""}`} cx={p2[0]} cy={p2[1]} r={5} data-live={on} style={ringDelay} />
                </g>
              );
            })}
          </svg>
          {items.map((it) => {
            const p = pos(it);
            const card = describe(it, data, scene, live, now);
            if (!card) return null;
            const sel = selected === it.id;
            return (
              <div
                key={it.id}
                data-card={it.id}
                className={`${s.card} ${s.gridCard}`}
                data-build={building || undefined}
                data-drag=""
                data-dragging={dragging?.id === it.id || undefined}
                data-selected={sel || undefined}
                data-live={card.live || undefined}
                data-faded={card.faded || undefined}
                style={{ left: p.x, top: p.y, width: CARD.w, height: CARD.h * rowsOf(it.kind) + (rowsOf(it.kind) - 1) * (CELL.y - CARD.h), animationDelay: building ? `${stage.at.get(it.id) ?? 0}ms` : undefined, zIndex: sel || dragging?.id === it.id ? 3 : undefined }}
                onPointerDown={(e) => cardDown(e, it)}
                onDoubleClick={() => zoomTo(it)}
              >
                <div className={`${s.eyebrow} ${s.labelRow}`}><card.icon {...ICON} aria-hidden />{card.label}</div>
                {card.thumb && card.thumb.kind !== "site" && card.thumb.kind !== "query" && <ThumbView t={card.thumb} />}
                {card.generating && <div className={`${s.media} ${s.videoThumb} ${s.shimmer}`} aria-hidden />}
                <div className={s.titleRow}>
                  {card.thumb && (card.thumb.kind === "site" || card.thumb.kind === "query") && <ThumbView t={card.thumb} />}
                  <div className={s.titleText}>
                    <div className={s.title}>{card.title}</div>
                    {card.line && (
                      <div className={s.line}>
                        {card.live && <span className={s.dot} data-pulse />}
                        {card.line}
                      </div>
                    )}
                  </div>
                </div>
                {card.chips && card.chips.length > 0 && (
                  <div className={s.chips2}>{card.chips.map((c, i) => <span key={`${i}-${c}`} className={s.factChip}>{c}</span>)}</div>
                )}
                {card.dots ? (
                  <div className={s.pageDots} title={`${card.dots} pages read`} aria-label={`${card.dots} pages read`}>
                    {Array.from({ length: Math.min(card.dots, 40) }, (_, i) => <i key={i} />)}
                  </div>
                ) : null}
                {it.kind === "pack" && scene.pack && !card.generating && (
                  <div className={building ? s.lateIn : undefined} style={building ? { animationDelay: `${stage.buttonAt}ms` } : undefined}>
                    <Decide p={scene.pack} onDone={reload} />
                  </div>
                )}
                {sel && <Details it={it} data={data} scene={scene} reload={reload} onRemove={remove} />}
              </div>
            );
          })}
          {pending && (
            <AddSource
              at={xyOf(pending)}
              onDone={() => { setPending(null); reload(); }}
              onCancel={() => setPending(null)}
            />
          )}
        </div>
      </div>

      <Link href="/" className={`${s.pillbox} ${s.lite} ${s.brand}`} data-ui title="Start over with another website">
        <span className={s.word}>Kairos</span>
        <span className={s.muted}>{data.company.name}</span>
      </Link>
      <div className={`${s.pillbox} ${s.lite} ${s.creditsPill}`} data-ui>
        {data.mode && (
          <div className={s.modeSwitch} role="radiogroup" aria-label="How Kairos posts">
            {(["approve", "autopilot"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={data.mode!.mode === m}
                title={m === "approve" ? "You approve each video" : `Kairos posts on its own, up to ${data.mode!.dailyBudget} a day`}
                onClick={() => void api.setMode({ ...data.mode!, mode: m }).then(reload)}
              >
                {m === "approve" ? "Review" : "Autopilot"}
              </button>
            ))}
          </div>
        )}
        <span className={s.dot} />
        <span>{data.wallet?.credits ?? "–"} credits</span>
      </div>

      <div className={`${s.lite} ${s.zoomCtl}`} data-ui>
        <button type="button" onClick={() => zoomCenter(1 / 1.2)} aria-label="Zoom out" title="Zoom out"><ZoomOut {...ICON} size={17} /></button>
        <span>{Math.round(view.k * 100)}%</span>
        <button type="button" onClick={() => zoomCenter(1.2)} aria-label="Zoom in" title="Zoom in"><ZoomIn {...ICON} size={17} /></button>
        <button type="button" onClick={() => fit(bounds)} aria-label="Fit to view" title="Fit to view"><Maximize {...ICON} size={17} /></button>
      </div>

      <nav className={`${s.lite} ${s.dock}`} aria-label="Tools" data-ui>
        <button type="button" className={s.icon} title="Select" aria-label="Select" aria-pressed><MousePointer2 {...ICON} size={19} /></button>
        <span className={s.sep} />
        <button type="button" className={s.icon} title="Add a source (drag onto the canvas, or click)" aria-label="Add a source" draggable onDragStart={(e) => e.dataTransfer.setData("application/x-kairos-block", "source")} onClick={() => setPending({ col: 1, row: scene.sources.length + (scene.moreSources ? 1 : 0) })}>
          <CirclePlus {...ICON} size={19} />
        </button>
        <button type="button" className={s.icon} title="Add a file (drag onto the canvas, or click)" aria-label="Add a file" draggable onDragStart={(e) => e.dataTransfer.setData("application/x-kairos-block", "file")} onClick={() => fileInput.current?.click()}>
          <FilePlus {...ICON} size={19} />
        </button>
        <input ref={fileInput} type="file" multiple hidden onChange={(e) => e.target.files && void addFiles(e.target.files)} />
      </nav>

      <button type="button" className={`${s.lite} ${s.replay}`} data-ui title="Replay the day (demo)" aria-label="Replay the day" onClick={() => { fitted.current = false; void replay(); }}>
        <RotateCcw {...ICON} size={18} />
      </button>

      {isSample && (
        <button type="button" className={s.cap} style={{ right: 96, bottom: 52 }} data-ui onClick={() => { api.resetSample(); window.location.assign("/"); }} title="Everything here is sample data. Click to start over.">
          Sample data
        </button>
      )}
      {note && <button type="button" className={`${s.lite} ${s.toast}`} onClick={() => setNote(null)}>{note}</button>}
    </div>
  );
}

function describe(it: Item, d: CanvasData, sc: NonNullable<ReturnType<typeof pickScene>>, live: Set<string>, now: number): Card | null {
  const on = live.has(it.id);
  switch (it.kind) {
    case "company":
      return {
        icon: Building2,
        label: "Company",
        title: d.company.name,
        line: "",
        // Three facts read from the site, then one chip per file dropped in.
        chips: [d.company.sells, d.company.audience, d.company.tone].filter(Boolean).map(short).slice(0, 3).concat(d.drops.filter((f) => f.kind !== "note").map((f) => f.name)),
        dots: sc.pagesRead,
      };
    case "file": {
      const f = d.drops.find((x) => x.id === it.ref);
      return f ? { icon: File, label: "File", title: f.name, line: "Considered next run" } : null;
    }
    case "learned":
      return { icon: Sparkles, label: "Learned", title: sc.learned[0]?.text ?? "", line: `${d.learnings.length} so far` };
    case "source": {
      const w = d.watches.find((x) => x.id === it.ref);
      if (!w) return null;
      const last = [...d.activity].reverse().find((e) => e.agent === "Watcher" && e.sourceUrl && hostOf(e.sourceUrl) === hostOf(w.target));
      return {
        icon: KEENABLE[sourceKind(w)],
        label: `Keenable ${sourceKind(w)}`,
        title: w.kind === "site" ? hostOf(w.target) : w.label,
        line: on ? "Reading now" : last ? `Checked ${clock(last.at)}` : "Every 10 min",
        thumb: w.kind === "site" ? { kind: "site", host: hostOf(w.target) } : { kind: "query" },
        live: on,
      };
    }
    case "more":
      return { icon: Layers, label: "Watching", title: `${sc.moreSources} more sources`, line: "Select to see them" };
    case "trend": {
      const t = sc.trend!;
      return { icon: TrendingUp, label: `${t.score} / 100`, title: t.title, line: `${t.sources.length} sources · ${ago(t.updatedAt, now)}`, live: on };
    }
    case "declined": {
      const t = sc.declined!;
      return { icon: TrendingDown, label: `${t.score} / 100`, title: t.title, line: t.reason ?? "Under the line", faded: true };
    }
    case "pack": {
      const p = sc.pack!;
      const chans = Object.keys(p.drafts).map((c) => CHANNELS.find((x) => x.id === c)?.label ?? c).join(", ");
      const v = Object.values(p.drafts).map((x) => x?.video).find(Boolean);
      const generating = v?.state === "rendering";
      return generating
        ? { icon: Play, label: "Video", title: "Generating", line: "", live: true, generating }
        : { icon: Play, label: "Waiting for your yes", title: p.title, line: chans, live: on, thumb: { kind: "video", url: v?.url } };
    }
    case "past":
      const last = sc.lastPosted;
      const where = last?.published?.[0];
      return {
        icon: Layers,
        label: sc.pastCount ? `Past videos · ${sc.pastCount}` : "Past videos",
        title: last ? last.title : "None yet",
        line: last ? `${where ? CHANNELS.find((x) => x.id === where.channel)?.label ?? where.channel : "Approved"}${isSample ? " · sample" : ""}` : "Approved videos land here",
        live: on,
        thumb: { kind: "stack", count: sc.pastCount },
      };
  }
}

// Pictures carry the cards: the source's own favicon, the video itself, a pile of past videos. Where
// there is no picture yet, a quiet gradient stands in.
function ThumbView({ t }: { t: Thumb }) {
  const [broken, setBroken] = useState(false);
  if (t.kind === "site")
    return (
      <span className={s.fav}>
        {!broken && <img src={`https://${t.host}/favicon.ico`} alt="" width={22} height={22} onError={() => setBroken(true)} />}
      </span>
    );
  if (t.kind === "query") return <span className={s.fav}><Search {...ICON} /></span>;
  if (t.kind === "video")
    return (
      <div className={`${s.media} ${s.scene} ${s.videoThumb} ${s.pop}`}>
        {t.url && !t.rendering ? <video src={t.url} muted loop playsInline autoPlay /> : <span className={`${s.play} ${t.rendering ? s.rendering : ""}`}><Play size={18} strokeWidth={1.5} fill="#f3f3f1" /></span>}
      </div>
    );
  return (
    <div className={s.pile} aria-hidden>
      {[0, 1, 2].map((i) => <span key={i} className={`${s.pileTile} ${s.scene}`} data-empty={t.count === 0 || undefined} />)}
    </div>
  );
}

function Decide({ p, onDone }: { p: Proposal; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const run = (f: () => Promise<unknown>) => {
    setBusy(true);
    setErr(null);
    f()
      .then(() => {
        window.dispatchEvent(new Event("wallet-changed"));
        onDone();
      })
      .catch((e: unknown) => setErr(e instanceof Error ? e.message : String(e)))
      .finally(() => setBusy(false));
  };
  return (
    <div className={s.decide}>
      {rejecting ? (
        REJECT_REASONS.map((r) => (
          <button key={r} type="button" className={`${s.btn} ${s.dark} ${s.small}`} disabled={busy} onClick={() => run(() => api.reject(p.id, r))}>{r}</button>
        ))
      ) : (
        <>
          <button type="button" className={`${s.btn} ${s.lime} ${s.small}`} disabled={busy} onClick={() => run(() => api.accept(p.id))}>
            Approve · {p.priceCredits} credit{p.priceCredits === 1 ? "" : "s"}
          </button>
          <button type="button" className={`${s.btn} ${s.dark} ${s.small}`} disabled={busy} onClick={() => setRejecting(true)}>Reject</button>
        </>
      )}
      <div className={s.fineLine}>{err ?? "Charged through CREEM only if you approve. Rejecting is free."}</div>
    </div>
  );
}

function Details({ it, data, scene, reload, onRemove }: { it: Item; data: CanvasData; scene: NonNullable<ReturnType<typeof pickScene>>; reload: () => void; onRemove: (id: string) => void }) {
  return (
    <div className={`${s.details} ${s.lite}`} data-ui onPointerDown={(e) => e.stopPropagation()}>
      {it.kind === "company" && <CompanyEdit c={data.company} onSaved={reload} />}
      {it.kind === "source" && (() => {
        const w = data.watches.find((x) => x.id === it.ref);
        return (
          <>
            <div className={s.muted}>{w?.target}</div>
            <button type="button" className={`${s.btn} ${s.dark} ${s.small}`} onClick={() => onRemove(it.id)}>Stop watching</button>
          </>
        );
      })()}
      {it.kind === "file" && (() => {
        const f = data.drops.find((x) => x.id === it.ref);
        return (
          <>
            {f?.detail && <div>{f.detail}</div>}
            <button type="button" className={`${s.btn} ${s.dark} ${s.small}`} onClick={() => onRemove(it.id)}>Remove</button>
          </>
        );
      })()}
      {it.kind === "learned" && scene.learned.map((l) => <div key={l.id}>· {l.text}</div>)}
      {(it.kind === "trend" || it.kind === "declined") && (() => {
        const t = it.kind === "trend" ? scene.trend! : scene.declined!;
        const cut = THRESHOLD.propose;
        return (
          <>
            <div className={s.bar}><i style={{ width: `${Math.min(t.score, cut)}%` }} />{t.score > cut && <u style={{ left: `${cut}%`, width: `${t.score - cut}%` }} />}<s style={{ left: `${cut}%` }} /></div>
            {t.parts && <div className={s.eyebrow}>Sources {t.parts.sources} · Recent {t.parts.recency} · Moving {t.parts.movement} · Fit {t.parts.fit}</div>}
            {t.why && <div>{t.why}</div>}
            {t.sources.slice(0, 3).map((x) => <a key={x.url} href={x.url} target="_blank" rel="noreferrer">{x.site || hostOf(x.url)} ↗</a>)}
          </>
        );
      })()}
      {it.kind === "pack" && scene.pack && (() => {
        const p = scene.pack;
        const draft = Object.values(p.drafts).find(Boolean);
        const v = Object.values(p.drafts).map((x) => x?.video).find(Boolean);
        return (
          <>
            <div className={`${s.media} ${s.scene}`} style={{ height: 150 }}>
              {v?.url && v.state !== "rendering" ? <video src={v.url} muted loop playsInline autoPlay /> : <span className={`${s.tag} ${v?.state === "rendering" ? s.rendering : ""}`} style={{ left: 10, top: 10, background: "rgba(20,20,20,.55)" }}>{v?.state === "rendering" ? "Rendering" : "Video starts after your yes"}</span>}
            </div>
            {draft && <div className={s.clamp}>{draft.text}</div>}
          </>
        );
      })()}
      {it.kind === "past" && <div className={s.muted}>Approved videos collect here.</div>}
      {it.kind === "more" && data.watches.filter((w) => w.on).slice(3, 12).map((w) => <div key={w.id} className={s.muted}>{w.label}</div>)}
    </div>
  );
}

function CompanyEdit({ c, onSaved }: { c: Company; onSaved: () => void }) {
  const [draft, setDraft] = useState(c);
  const [rule, setRule] = useState("");
  const save = (next: Company) => {
    setDraft(next);
    void api.saveCompany(next).then(onSaved);
  };
  const field = (k: "sells" | "audience" | "tone", label: string) => (
    <label className={s.row}>
      <b>{label}</b>
      <input className={s.input} value={draft[k]} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} onBlur={() => save(draft)} onKeyDown={(e) => e.key === "Enter" && save(draft)} />
    </label>
  );
  const rules = draft.never ?? [];
  return (
    <>
      {field("sells", "Product")}
      {field("audience", "Audience")}
      {field("tone", "Voice")}
      <div className={s.eyebrow} style={{ marginTop: 6 }}>Never</div>
      <div className={s.chips2}>
        {rules.map((r, i) => (
          <span key={`${i}-${r}`} className={s.chip}>
            {r}
            <button type="button" aria-label={`Remove the rule: ${r}`} onClick={() => save({ ...draft, never: rules.filter((_, j) => j !== i) })}>×</button>
          </span>
        ))}
      </div>
      <input
        className={s.input}
        value={rule}
        placeholder="Add a rule, e.g. no real faces"
        onChange={(e) => setRule(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && rule.trim()) {
            save({ ...draft, never: [...rules, rule.trim()] });
            setRule("");
          }
        }}
      />
    </>
  );
}

function AddSource({ at, onDone, onCancel }: { at: { x: number; y: number }; onDone: () => void; onCancel: () => void }) {
  const [v, setV] = useState("");
  const [err, setErr] = useState<string | null>(null);
  return (
    <form
      className={`${s.card} ${s.gridCard}`}
      data-ui
      style={{ left: at.x, top: at.y, width: CARD.w, height: CARD.h, zIndex: 4 }}
      onPointerDown={(e) => e.stopPropagation()}
      onSubmit={(e) => {
        e.preventDefault();
        if (!v.trim()) return;
        api.addWatch(v.trim()).then(onDone).catch((x: unknown) => setErr(x instanceof Error ? x.message : String(x)));
      }}
    >
      <div className={s.eyebrow}>New source</div>
      <input autoFocus className={s.input} value={v} onChange={(e) => setV(e.target.value)} placeholder="A site, a competitor or a topic" onKeyDown={(e) => e.key === "Escape" && onCancel()} onBlur={() => !v.trim() && onCancel()} />
      <div className={s.line}>{err ?? "Enter to watch it"}</div>
    </form>
  );
}
