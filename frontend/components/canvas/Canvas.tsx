"use client";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Ban, Check, Eye, FileText, Hourglass, Lightbulb, MessagesSquare, Pin, Plus, Sparkles, X, Zap } from "lucide-react";
import { api, CHANNELS, isSample, REJECT_REASONS, THRESHOLD, type Channel, type Knowledge, type Proposal, type Watch, type Workspace } from "@/lib/api";
import { DotField, nextSwungId, wakeDrop } from "./motion/DotField.client";
import { useWebMotion } from "./motion/useWebMotion";
import { shownAt } from "./motion/webMotion";
import type { KnowledgeWeb } from "./motion/web";
import { hostOf, pickScene, sourceKind } from "./scene";
import { dropAt, lay, STACKS, TOP, type Entry, type Laid, type Move, type StackId } from "./stacks";
import { SiteField } from "./SiteField";
import { useCanvasData, type CanvasData } from "./useCanvasData";
import { useView } from "./useView";
import s from "./canvas.module.css";

/* The icon paths are the swarm-final mock's own, so the canvas matches it stroke for stroke. */
const P: Record<string, ReactNode> = {
  building: <path d="M5 21V5a2 2 0 012-2h7a2 2 0 012 2v16M16 10h2a2 2 0 012 2v9M3 21h18M9 7h3M9 11h3M9 15h3" />,
  file: <><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></>,
  spark: <path d="M11 3l1.9 5.1L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" />,
  mic: <path d="M12 3a3 3 0 00-3 3v6a3 3 0 006 0V6a3 3 0 00-3-3zM5 11a7 7 0 0014 0M12 18v3" />,
  users: <><circle cx="9" cy="8" r="3" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5.2a3 3 0 010 5.6M18 14.3c1.8.8 3 2.6 3 4.7" /></>,
  radar: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><path d="M12 12l6.4-6.4" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>,
  reddit: <><ellipse cx="12" cy="14.5" rx="8" ry="5.5" /><circle cx="18.5" cy="5.5" r="1.8" /><path d="M12 9l1.5-5 3.3.8" /><circle cx="9" cy="14" r=".9" fill="currentColor" /><circle cx="15" cy="14" r=".9" fill="currentColor" /></>,
  clapper: <><rect x="3" y="10" width="18" height="10" rx="2" /><path d="M3 10l-.7-3.4 16.6-3.6.8 3.5zM7.5 5.5l2.6 3M12.5 4.4l2.6 3" /></>,
  send: <path d="M21 3L10 14M21 3l-7 18-4-7-7-4z" />,
  linkedin: <><rect x="3.5" y="3.5" width="17" height="17" rx="3.5" /><path d="M8 10.5V16M8 7.8v.1M11.5 16v-5.5M11.5 13c0-1.5 1-2.5 2.3-2.5S16 11.4 16 13v3" /></>,
  x: <path d="M5 4l14 16M19 4L5 20" />,
  instagram: <><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17" cy="7" r=".7" fill="currentColor" /></>,
  youtube: <><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="M10 9.5v5l4.5-2.5z" /></>,
  tiktok: <path d="M14 4v10.5a3.5 3.5 0 11-3.5-3.5M14 4c.5 2.5 2.3 4 5 4" />,
  layers: <path d="M4 8l8-4 8 4-8 4zM4 12.5l8 4 8-4M4 17l8 4 8-4" />,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18" /></>,
  fileplus: <><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" /><path d="M14 3v5h5M12 12v6M9 15h6" /></>,
  replay: <><path d="M3 12a9 9 0 109-9 9 9 0 00-6.4 2.7L3 8" /><path d="M3 3v5h5" /></>,
  minus: <path d="M5 12h14" />,
  plus: <path d="M5 12h14M12 5v14" />,
  fit: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  trend: <><path d="M3 17l6-6 4 4 8-8" /><path d="M15 7h6v6" /></>,
  spinner: <path d="M12 3a9 9 0 109 9" strokeWidth={2} />,
};
const I = ({ n, style }: { n: keyof typeof P; style?: React.CSSProperties }) => <svg className={s.i} viewBox="0 0 24 24" style={style} aria-hidden>{P[n]}</svg>;

const LABEL: Record<StackId, { icon: keyof typeof P; word: string; tag?: string }> = {
  company: { icon: "building", word: "Company" },
  intelligence: { icon: "spark", word: "Intelligence" },
  monitor: { icon: "radar", word: "Monitor" },
  generation: { icon: "clapper", word: "Generation", tag: "Higgsfield" },
  distribution: { icon: "send", word: "Distribution" },
};
const SHOWN_CHANNELS: Channel[] = ["linkedin", "x", "instagram", "youtube", "tiktok"];
const FRESH_MS = 6000;
const short = (x: string, n = 22) => {
  const t = x.split(/[.,;:(]/)[0].trim() || x.trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
};
const READY = { w: 176, h: 224 + 8 + 36 };

// Text widths, so a stack is exactly as wide as its widest row (the mock's fit-content).
let ctx: CanvasRenderingContext2D | null = null;
function tw(text: string, font = "500 13px Figtree") {
  if (typeof document === "undefined") return text.length * 7;
  ctx ??= document.createElement("canvas").getContext("2d");
  if (!ctx) return text.length * 7;
  ctx.font = font;
  return Math.ceil(ctx.measureText(text).width);
}
const labelW = (t: string) => 24 + Math.ceil(tw(t.toUpperCase(), "400 11px 'IBM Plex Mono'") + t.length * 0.88);

type Origin = "kairos" | "user" | null;
type Row = Entry & { title: string; icon: ReactNode; dot?: "live" | "wait"; quiet?: boolean; origin?: Origin; pinned?: boolean; removable?: boolean; pinnable?: boolean; ghost?: StackId };

const rowW = (r: { id?: string; title: string; dot?: unknown; origin?: Origin; pinned?: boolean }) =>
  r.id === "site" ? Math.max(200, 12 + 18 + 10 + tw(r.title) + 44) : 12 + 18 + 10 + tw(r.title) + (r.dot ? 16 : 0) + (r.origin === "kairos" || r.pinned ? 18 : 0) + 14;
const chipW = (r: { title: string; origin?: Origin; pinned?: boolean }) => 10 + 14 + 8 + tw(r.title, "400 13px Figtree") + (r.origin === "kairos" || r.pinned ? 18 : 0) + 14;

function knowledgeShown(list: Knowledge[]) {
  // Pinned and user-added first, then what Kairos read and learned; a short list keeps it legible.
  const score = (k: Knowledge) => (k.pinned ? 0 : k.origin === "user" ? 1 : k.kind === "voice" ? 2 : k.kind === "audience" ? 3 : k.kind === "learned" ? 4 : 5);
  return [...list].sort((a, b) => score(a) - score(b)).slice(0, 5);
}
const KN_ICON: Record<Knowledge["kind"], ReactNode> = {
  voice: <I n="mic" />,
  audience: <I n="users" />,
  rule: <Ban className={s.i} />,
  learned: <Lightbulb className={s.i} />,
  note: <FileText className={s.i} />,
};
function sourceIcon(w: Watch): ReactNode {
  if (w.kind === "site") return <b>{hostOf(w.target).charAt(0).toUpperCase()}</b>;
  if (w.kind === "community") return hostOf(w.target).includes("reddit") ? <I n="reddit" /> : <MessagesSquare className={s.i} />;
  return <I n="search" />;
}
const generating = (p: Proposal) => Object.values(p.drafts).some((d) => d?.video?.state === "rendering");

function entriesFor(d: CanvasData, sc: ReturnType<typeof pickScene>, now: number): Row[] {
  const out: Row[] = [];
  const row = (r: Omit<Row, "w" | "h" | "kind"> & { kind?: Row["kind"] }) => {
    const kind = r.kind ?? "row";
    out.push({ ...r, kind, w: kind === "chip" ? chipW(r) : rowW(r), h: kind === "chip" ? 32 : r.ghost ? 40 : 48 } as Row);
  };
  row({ id: "site", stack: "company", title: hostOf(d.company.url) || d.company.name, icon: <I n="globe" /> });
  for (const f of sc.files) row({ id: `file:${f.id}`, stack: "company", title: short(f.name, 26), icon: <I n="file" />, origin: "user", removable: true });
  row({ id: "+company", stack: "company", title: "Add a file or a note", icon: <Plus className={s.i} />, ghost: "company" });

  for (const k of knowledgeShown(d.knowledge)) row({ id: `k:${k.id}`, stack: "intelligence", kind: "chip", title: short(k.text, 20), icon: KN_ICON[k.kind], origin: k.origin, pinned: k.pinned, removable: true, pinnable: true });
  row({ id: "+intelligence", stack: "intelligence", title: "Tell Kairos", icon: <Plus className={s.i} />, ghost: "intelligence" });

  const support = new Set((sc.trend?.sources ?? []).map((x) => hostOf(x.url)));
  const readNow = new Set(d.activity.filter((e) => e.agent === "Watcher" && e.sourceUrl && now - Date.parse(e.at) < FRESH_MS).map((e) => hostOf(e.sourceUrl!)));
  for (const w of sc.sources) {
    const h = hostOf(w.target);
    const on = support.has(h) || readNow.has(h);
    row({ id: `src:${w.id}`, stack: "monitor", title: short(w.kind === "site" ? h : w.label, 26), icon: sourceIcon(w), dot: on ? "live" : "wait", quiet: !on, origin: w.addedByUser ? "user" : "kairos", pinned: w.pinned, removable: true, pinnable: true });
  }
  row({ id: "+monitor", stack: "monitor", title: "Watch a site or topic", icon: <Plus className={s.i} />, ghost: "monitor" });

  const ready = sc.drafts.filter((p) => !generating(p)).slice(0, 1);
  const gens = sc.drafts.filter(generating).slice(0, 2);
  for (const p of ready) out.push({ id: `vid:${p.id}`, stack: "generation", kind: "ready", ...READY, title: p.title, icon: null });
  for (const p of gens) out.push({ id: `vid:${p.id}`, stack: "generation", kind: "tile", w: 80, h: 144, title: p.title, icon: null });
  if (!ready.length && !gens.length) out.push({ id: "waiting", stack: "generation", kind: "tile", w: 80, h: 144, title: "Waiting for a trend over 80", icon: null });

  const postedOn = new Set(sc.posted.flatMap((p) => (p.published ?? []).map((x) => x.channel)));
  const pinnedCh = new Set(d.mode?.pinned ?? []);
  for (const c of SHOWN_CHANNELS.filter((c) => d.mode?.channels.includes(c))) {
    row({ id: `ch:${c}`, stack: "distribution", title: c === "instagram" ? "Instagram" : CHANNELS.find((x) => x.id === c)?.label ?? c, icon: <I n={c as keyof typeof P} />, dot: postedOn.has(c) ? "live" : "wait", pinned: pinnedCh.has(c), removable: true, pinnable: true });
  }
  row({ id: "+distribution", stack: "distribution", title: "Add a channel", icon: <Plus className={s.i} />, ghost: "distribution" });
  out.push({ id: "past", stack: "distribution", kind: "past", w: 132, h: 24 + 8 + 84, title: "Past", icon: null });
  return out;
}

type Wire = { id: string; d: string; on?: boolean; a: [number, number]; b: [number, number]; draw?: string };
const curve = (a: [number, number], b: [number, number]) => {
  const k = Math.max(24, (b[0] - a[0]) / 2);
  return `M${a[0]},${a[1]} C${a[0] + k},${a[1]} ${b[0] - k},${b[1]} ${b[0]},${b[1]}`;
};

export function Canvas() {
  const fromStart = useSearchParams().get("build") === "1";
  const [building, setBuilding] = useState(fromStart);
  const { data, state, error, reload, replay, relisten } = useCanvasData();
  const box = useRef<HTMLDivElement>(null);
  const { view, setView, fit, zoomCenter, panHandlers } = useView(box);
  const [now, setNow] = useState(() => Date.now());
  const [selected, setSelected] = useState<string | null>(null);
  const [moves, setMoves] = useState<Record<string, Move>>({});
  const [typing, setTyping] = useState<StackId | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [fontsReady, setFontsReady] = useState(false);
  const fitted = useRef(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const seen = useRef<Set<string> | null>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    void document.fonts?.ready.then(() => setFontsReady(true));
    return () => clearInterval(t);
  }, []);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  const [examples, setExamples] = useState<Workspace[]>([]);
  const glideFrom = useRef<DOMRect | null>(null);
  useEffect(() => {
    if (state === "empty") api.getWorkspaces().then((w) => setExamples(w.list)).catch(() => null);
  }, [state]);
  // One screen from the first keystroke: the website in, then the stacks build up from it.
  const start = async (raw: string, pick?: Workspace) => {
    setStarting(true);
    setStartError(null);
    glideFrom.current = box.current?.querySelector<HTMLElement>("[data-field]")?.getBoundingClientRect() ?? null;
    try {
      if (pick) await api.selectWorkspace(pick.id);
      else await api.saveCompany(await api.readSite(raw));
      fitted.current = false;
      seen.current = null;
      setSelected(null);
      setBuilding(true);
      relisten();
    } catch (e) {
      glideFrom.current = null;
      setStartError(e instanceof Error ? e.message : String(e));
    } finally {
      setStarting(false);
    }
  };
  const movesKey = data ? `kairos-canvas-moves:${data.company.url}` : null;
  useEffect(() => {
    if (!movesKey) return;
    try {
      setMoves(JSON.parse(localStorage.getItem(movesKey) ?? "{}"));
    } catch {
      setMoves({});
    }
  }, [movesKey]);
  const say = (t: string) => {
    setToast(t);
    setTimeout(() => setToast(null), 1800);
  };

  const scene = useMemo(() => (data ? pickScene(data, now) : null), [data, now]);
  const rows = useMemo(() => (data && scene ? entriesFor(data, scene, now) : []), [data, scene, now, fontsReady]); // eslint-disable-line react-hooks/exhaustive-deps
  const laid: Laid | null = useMemo(() => {
    if (!rows.length) return null;
    const labels = Object.fromEntries(STACKS.map((id) => [id, labelW(LABEL[id].word + (LABEL[id].tag ? ` ${LABEL[id].tag}` : ""))])) as Record<StackId, number>;
    return lay(rows, moves, labels);
  }, [rows, moves]);
  const byId = useMemo(() => new Map(rows.map((r) => [r.id, r])), [rows]);

  // The many-minions web: each item has a home from the layout; neighbours in a stack follow a drag.
  const web: KnowledgeWeb = useMemo(() => {
    if (!laid) return { nodes: [], links: [] };
    const movable = rows.filter((r) => !r.ghost);
    const links = STACKS.flatMap((st) => {
      const list = laid.order[st].filter((e) => !(e as Row).ghost);
      return list.slice(1).map((e, i) => ({ from: list[i].id, to: e.id }));
    });
    return { nodes: movable.map((r) => ({ id: r.id, x: laid.at[r.id].x, y: laid.at[r.id].y })), links };
  }, [laid, rows]);
  const camera = useMemo(() => ({ x: view.x, y: view.y, scale: view.k }), [view]);
  const onDrop = useCallback(
    (id: string, at: { x: number; y: number }) => {
      if (!laid) return;
      const b = laid.at[id];
      const mv = dropAt(laid, id, { x: at.x + b.w / 2, y: at.y + b.h / 2 });
      const real = laid.order[mv.stack].filter((e) => !(e as Row).ghost && e.kind !== "past" && e.id !== id).length;
      const next = { ...moves, [id]: { ...mv, index: Math.min(mv.index, real) } };
      setMoves(next);
      if (movesKey) localStorage.setItem(movesKey, JSON.stringify(next));
    },
    [laid, moves, movesKey],
  );
  const motion = useWebMotion({ web, camera, hover: null, hostRef: box, onPress: (id) => setSelected((c) => (c === id ? null : id)), onDrop });
  const shown = (id: string) => {
    const b = laid!.at[id];
    const node = web.nodes.find((n) => n.id === id);
    return node ? { ...b, ...shownAt(node, motion.state) } : b;
  };

  // A swung row leaves a wake in the dot field, as in many-minions' GraphSurface.
  const stir = useRef<((x: number, y: number, strength: number) => void) | null>(null);
  const swung = useRef<string | null>(null);
  const wakeTrail = useRef<{ x: number; y: number; t: number } | null>(null);
  const cameraRef = useRef(camera);
  useEffect(() => {
    cameraRef.current = camera;
  }, [camera]);
  useEffect(() => {
    const wasId = swung.current;
    const candidate = motion.holding ?? wasId;
    const id = nextSwungId(wasId, motion.holding, candidate !== null && motion.state.offsets.has(candidate));
    if (id !== wasId) wakeTrail.current = null;
    swung.current = id;
    if (!id || !laid?.at[id]) return;
    const node = web.nodes.find((n) => n.id === id);
    if (!node) return;
    const p = shownAt(node, motion.state);
    const cam = cameraRef.current;
    const { drop, strength, next } = wakeDrop(wakeTrail.current, p, performance.now(), cam.scale);
    wakeTrail.current = next;
    if (drop) stir.current?.(p.x * cam.scale + cam.x, p.y * cam.scale + cam.y, strength);
  }, [motion.state, motion.holding, web, laid]);

  const bounds = useMemo(() => {
    if (!laid) return { x: 0, y: 0, w: 1, h: 1 };
    const last = laid.stacks[laid.stacks.length - 1];
    return { x: -24, y: -24, w: last.x + last.w + 48, h: Math.max(...laid.stacks.map((x) => x.h)) + 48 };
  }, [laid]);
  useEffect(() => {
    if (laid && !fitted.current && fontsReady) {
      fit(bounds, 96);
      fitted.current = true;
    }
  }, [laid, bounds, fit, fontsReady]);

  // The field glides from the middle of the empty canvas to its place at the top of the Company stack.
  useEffect(() => {
    if (!glideFrom.current || !laid || !fitted.current) return;
    const from = glideFrom.current;
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => {
        const el = box.current?.querySelector<HTMLElement>('[data-row="site"] [data-field]');
        if (!el || !glideFrom.current) return;
        glideFrom.current = null;
        const to = el.getBoundingClientRect();
        const k = to.width / el.offsetWidth || 1;
        el.animate(
          [{ transformOrigin: "0 0", translate: `${(from.left - to.left) / k}px ${(from.top - to.top) / k}px`, scale: `${from.width / to.width} ${from.height / to.height}` }, { transformOrigin: "0 0", translate: "0 0", scale: "1" }],
          { duration: 720, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        );
      });
    });
    return () => cancelAnimationFrame(id);
  }, [laid, view]);

  // New items pop in on their own; on entry from the website box everything does, stack by stack.
  const fresh = useMemo(() => {
    const out = new Set<string>();
    if (!seen.current) {
      seen.current = new Set(rows.map((r) => r.id));
      return out;
    }
    for (const r of rows) if (!seen.current.has(r.id)) out.add(r.id);
    rows.forEach((r) => seen.current!.add(r.id));
    return out;
  }, [rows]);

  const remove = useCallback(
    async (id: string) => {
      const r = byId.get(id);
      if (!r?.removable || !data) return;
      const [kind, ref] = [id.slice(0, id.indexOf(":")), id.slice(id.indexOf(":") + 1)];
      if (kind === "file") await api.removeDrop(ref);
      if (kind === "k") await api.removeKnowledge(ref);
      if (kind === "src") await api.setWatch(ref, false);
      if (kind === "ch" && data.mode) await api.setMode({ ...data.mode, channels: data.mode.channels.filter((c) => c !== ref) });
      if (r.origin === "kairos") say("Learned: Kairos will not bring it back");
      setSelected(null);
      reload();
    },
    [byId, data, reload],
  );
  const pin = async (id: string) => {
    const r = byId.get(id);
    if (!r?.pinnable || !data) return;
    const ref = id.slice(id.indexOf(":") + 1);
    if (id.startsWith("k:")) await api.pinKnowledge(ref, !r.pinned);
    if (id.startsWith("src:")) await api.pinWatch(ref, !r.pinned);
    if (id.startsWith("ch:") && data.mode) {
      const list = (data.mode.pinned ?? []).filter((c) => c !== ref);
      await api.setMode({ ...data.mode, pinned: r.pinned ? list : [...list, ref as Channel] });
    }
    reload();
  };
  const add = async (stack: StackId, text: string) => {
    const t = text.trim();
    if (!t || !data) return;
    try {
      if (stack === "company") await api.addDrop({ kind: "document", name: t });
      if (stack === "intelligence") await api.addKnowledge(t);
      if (stack === "monitor") await api.addWatch(t);
      if (stack === "distribution") {
        const c = CHANNELS.find((x) => x.id === t.toLowerCase() || x.label.toLowerCase().startsWith(t.toLowerCase()));
        if (!c || !data.mode) return say("Try LinkedIn, X, Instagram, YouTube or TikTok");
        await api.setMode({ ...data.mode, channels: [...new Set([...data.mode.channels, c.id])] });
      }
      setTyping(null);
      reload();
    } catch (e) {
      say(e instanceof Error ? e.message : String(e));
    }
  };
  const addFiles = async (files: FileList | File[]) => {
    for (const f of Array.from(files)) {
      const first = /\.(md|txt)$/i.test(f.name) ? (await f.text()).split("\n").find((l) => l.trim())?.replace(/^#+\s*/, "").slice(0, 120) : undefined;
      await api.addDrop({ kind: "document", name: f.name, detail: first }).catch((e: unknown) => say(String(e)));
    }
    reload();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.("input,textarea")) return;
      if ((e.key === "Backspace" || e.key === "Delete") && selected) void remove(selected);
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, remove]);

  if (state === "empty")
    return (
      <div className={s.root}>
        <DotField className={s.ground} camera={{ x: 0, y: 0, scale: 1 }} pitch={24} radius={1} opacity={0.95} host={box} stir={stir} />
        <div ref={box} className={s.empty}>
          <div className={s.emptyIn}>
            <span className={s.word}>Kairos</span>
            <SiteField big busy={starting} onSubmit={(u) => void start(u)} />
            {startError && <span className={s.err} role="alert">{startError}</span>}
            {examples.length > 0 && (
              <span className={s.try}>
                Or try
                {examples.slice(0, 3).map((w) => <button key={w.id} type="button" disabled={starting} onClick={() => void start(w.url, w)}>{hostOf(w.url)}</button>)}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  if (state === "down")
    return (
      <div className={s.root}>
        <div className={`${s.g} ${s.pop}`} style={{ left: "50%", top: "40%", transform: "translateX(-50%)" }} role="alert">
          <b>The backend is not answering.</b>
          <span className={s.quiet}>{error}</span>
          <button type="button" className={`${s.btn} ${s.a}`} onClick={reload}>Try again</button>
        </div>
      </div>
    );
  if (!data || !scene || !laid) return <div className={s.root} aria-busy />;

  // Wiring, row to row: it shows which source fed the trend, which video it made and where it went.
  const R = (b: { x: number; y: number; w: number; h: number }): [number, number] => [b.x + b.w, b.y + Math.min(b.h, 48) / 2];
  const L = (b: { x: number; y: number; w: number; h: number }): [number, number] => [b.x, b.y + Math.min(b.h, 48) / 2];
  const list = (st: StackId) => laid.order[st].filter((e) => !(e as Row).ghost && e.kind !== "past").map((e) => ({ id: e.id, b: shown(e.id), row: e as Row }));
  const company = list("company"), know = list("intelligence"), mon = list("monitor"), gen = list("generation"), dist = list("distribution");
  const monStack = laid.stacks.find((x) => x.id === "monitor")!, genStack = laid.stacks.find((x) => x.id === "generation")!;
  const badge = scene.trend && scene.trend.score >= THRESHOLD.propose ? { x: (monStack.x + monStack.w + genStack.x) / 2, y: TOP + 24 } : null;
  const wires: Wire[] = [];
  const wire = (id: string, a: [number, number], b: [number, number], on?: boolean, draw?: string) => wires.push({ id, d: curve(a, b), a, b, on, draw });
  for (const c of company) for (const k of know) wire(`${c.id}>${k.id}`, R(c.b), L(k.b));
  const merge: [number, number] = [monStack.x - 24, mon.length ? (L(mon[0].b)[1] + L(mon[mon.length - 1].b)[1]) / 2 : TOP + 24];
  for (const k of know) wire(`${k.id}>merge`, R(k.b), merge);
  for (const m of mon) wire(`merge>${m.id}`, merge, L(m.b));
  const readyTile = gen.find((g) => g.row.kind === "ready");
  for (const m of mon) {
    const on = m.row.dot === "live" && !!badge && !m.row.quiet;
    if (badge) wire(`${m.id}>badge`, R(m.b), [badge.x - 28, badge.y], on, on ? scene.trend!.id : undefined);
    else for (const g of gen) wire(`${m.id}>${g.id}`, R(m.b), [g.b.x, g.b.y + 24]);
  }
  if (badge) for (const g of gen) wire(`badge>${g.id}`, [badge.x + 28, badge.y], [g.b.x, g.b.y + 24], g === readyTile, g === readyTile ? scene.trend!.id : undefined);
  const from = readyTile ?? gen[0];
  if (from) for (const c of dist) wire(`${from.id}>${c.id}`, [from.b.x + from.b.w, from.b.y + 24], L(c.b), c.row.dot === "live");
  const pastB = shown("past");
  const lastCh = dist[dist.length - 1];
  const pastWire: Wire | null = lastCh ? { id: "past", d: `M${lastCh.b.x + 24},${lastCh.b.y + 48} L${pastB.x + 24},${pastB.y}`, a: [lastCh.b.x + 24, lastCh.b.y + 48], b: [pastB.x + 24, pastB.y], on: scene.posted.length > 0 } : null;

  const stackAt = (st: StackId) => STACKS.indexOf(st);
  const delay = (r: Entry) => (building ? { animationDelay: `${stackAt(r.stack) * 140 + laid.order[r.stack].indexOf(r) * 60}ms` } : undefined);
  const wiresAt = STACKS.length * 140 + 300;
  const pop = selected ? popFor(selected) : null;

  function popFor(id: string): ReactNode {
    if (!data || !scene) return null;
    if (id === "site") return <CompanyEdit c={data.company} onSaved={reload} />;
    if (id.startsWith("file:")) {
      const f = data.drops.find((x) => `file:${x.id}` === id);
      return f && <><b>{f.name}</b><span className={s.quiet}>{f.detail ?? f.changed}</span><span className={s.mono}>Considered next run</span></>;
    }
    if (id.startsWith("k:")) {
      const k = data.knowledge.find((x) => `k:${x.id}` === id);
      return k && <><span className={s.mono}>{k.kind} · {k.origin === "kairos" ? "Kairos" : "you"}{k.pinned ? " · pinned" : ""}</span><span>{k.text}</span></>;
    }
    if (id.startsWith("src:")) {
      const w = data.watches.find((x) => `src:${x.id}` === id);
      return w && <><span className={s.mono}>Keenable {sourceKind(w)} · every 10 min</span><span>{w.target}</span>{(scene.pages[w.id] ?? []).map((u) => <a key={u} href={u} target="_blank" rel="noreferrer">{u.replace(/^https?:\/\//, "")}</a>)}</>;
    }
    if (id === "badge" && scene.trend) {
      const t = scene.trend;
      return <><span className={s.mono}>Trend · {t.score} / 100</span><b>{t.title}</b><div className={s.bar}><i style={{ width: `${t.score}%` }} /><s style={{ left: `${THRESHOLD.propose}%` }} /></div>{t.why && <span className={s.quiet}>{t.why}</span>}{t.sources.slice(0, 3).map((x) => <a key={x.url} href={x.url} target="_blank" rel="noreferrer">{x.site || hostOf(x.url)}</a>)}</>;
    }
    if (id.startsWith("vid:")) {
      const p = scene.drafts.find((x) => `vid:${x.id}` === id);
      const text = p && Object.values(p.drafts).find(Boolean)?.text;
      return p && <><span className={s.mono}>{generating(p) ? "Generating" : "Waiting for your yes"}</span><b>{p.title}</b>{text && <span className={s.quiet}>{short(text, 220)}</span>}</>;
    }
    if (id.startsWith("ch:")) {
      const c = id.slice(3);
      const n = scene.posted.filter((p) => p.published?.some((x) => x.channel === c)).length;
      return <><b>{byId.get(id)?.title}</b><span className={s.quiet}>{n ? `${n} posted here` : "Nothing posted here yet"}</span></>;
    }
    if (id === "past") return scene.posted.length ? scene.posted.map((p) => <span key={p.id}>{p.title}{isSample ? " · sample" : ""}</span>) : <span className={s.quiet}>Approved videos land here.</span>;
    if (id === "waiting") return <span className={s.quiet}>A video starts when a trend crosses 80.</span>;
    return null;
  }

  const popAt = (() => {
    if (!selected) return null;
    if (selected === "badge" && badge) return { x: badge.x - 148, y: badge.y + 24 };
    const b = laid.at[selected] && shown(selected);
    return b ? { x: b.x, y: b.y + b.h + 12 } : null;
  })();

  return (
    <div className={s.root}>
      <DotField className={s.ground} camera={camera} pitch={24} radius={1} opacity={view.k < 0.28 ? 0 : 0.95} host={box} stir={stir} />
      <div
        ref={box}
        className={s.board}
        onPointerDown={(e) => {
          if (!(e.target as HTMLElement).closest("[data-card],[data-ui]")) setSelected(null);
          panHandlers.onPointerDown(e);
        }}
        onPointerMove={(e) => {
          if (!motion.move(e)) panHandlers.onPointerMove(e);
        }}
        onPointerUp={() => {
          if (!motion.release()) panHandlers.onPointerUp();
        }}
        onPointerCancel={() => motion.cancel()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.getData("application/x-kairos-block") === "source") setTyping("monitor");
          else if (e.dataTransfer.files.length) void addFiles(e.dataTransfer.files);
        }}
      >
        <div className={s.world} style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}>
          <svg className={`${s.wires} ${building ? s.wiresIn : ""}`} style={building ? { animationDelay: `${wiresAt}ms` } : undefined} width={1} height={1} aria-hidden>
            {[...wires, ...(pastWire ? [pastWire] : [])].sort((a, b) => Number(!!a.on) - Number(!!b.on)).map((w) => (
              <g key={w.draw ? `${w.id}@${w.draw}` : w.id}>
                <path className={s.wire} d={w.d} data-on={w.on || undefined} pathLength={w.draw ? 1 : undefined} data-draw={w.draw ? "" : undefined} />
                <circle className={s.ring} cx={w.a[0]} cy={w.a[1]} r={3.5} data-on={w.on || undefined} />
                <circle className={s.ring} cx={w.b[0]} cy={w.b[1]} r={3.5} data-on={w.on || undefined} />
              </g>
            ))}
          </svg>

          {laid.stacks.map((st) => (
            <div key={st.id} className={`${s.t} ${s.mono} ${building ? s.in : ""}`} style={{ left: st.x, top: 0, ...(building ? { animationDelay: `${stackAt(st.id) * 140}ms` } : {}) }}>
              <I n={LABEL[st.id].icon} />
              {LABEL[st.id].word}
              {LABEL[st.id].tag && <em>{LABEL[st.id].tag}</em>}
            </div>
          ))}

          {rows.map((r) => {
            const b = r.ghost ? laid.at[r.id] : shown(r.id);
            const cls = `${s.item} ${(building && r.id !== "site") || fresh.has(r.id) ? s.in : ""}`;
            const style = { transform: `translate(${b.x}px, ${b.y}px)`, width: b.w, ...delay(r) } as React.CSSProperties;
            if (r.ghost)
              return (
                <div key={r.id} className={cls} style={style} data-card data-ui>
                  <Ghost row={r} w={b.w} open={typing === r.ghost} onOpen={() => setTyping(r.ghost!)} onClose={() => setTyping(null)} onAdd={(t) => void add(r.ghost!, t)} onFiles={(f) => void addFiles(f)} />
                </div>
              );
            const hold = (e: React.PointerEvent) => {
              if ((e.target as HTMLElement).closest("button,a,input,video")) return;
              motion.hold(e, r.id);
            };
            return (
              <div key={r.id} className={cls} style={style} data-card data-row={r.id} data-held={motion.holding === r.id || undefined} data-selected={selected === r.id || undefined} onPointerDown={hold}>
                {r.id === "site" && <SiteField url={data.company.url} busy={starting} onSubmit={(u) => void start(u)} />}
                {r.kind === "row" && r.id !== "site" && (
                  <div className={`${s.g} ${s.n}`} style={{ width: b.w }}>
                    {r.icon}
                    <span className={r.quiet ? s.quiet : undefined}>{r.title}</span>
                    <Marks r={r} />
                    {r.dot && <div className={r.dot === "live" ? s.live : s.wait} />}
                    <Acts r={r} onRemove={() => void remove(r.id)} onPin={() => void pin(r.id)} />
                  </div>
                )}
                {r.kind === "chip" && (
                  <div className={`${s.g} ${s.c}`}>
                    {r.icon}
                    {r.title}
                    <Marks r={r} />
                    <Acts r={r} onRemove={() => void remove(r.id)} onPin={() => void pin(r.id)} />
                  </div>
                )}
                {r.kind === "ready" && (() => {
                  const p = scene.drafts.find((x) => `vid:${x.id}` === r.id)!;
                  return <ReadyTile p={p} late={building ? wiresAt + 600 : 0} onDone={reload} />;
                })()}
                {r.kind === "tile" && (
                  <div className={`${s.v} ${s.gen}`} data-idle={r.id === "waiting" || undefined} title={r.title}>
                    {r.id === "waiting" ? <Hourglass className={s.i} /> : <I n="spinner" />}
                  </div>
                )}
                {r.kind === "past" && (
                  <>
                    <div className={`${s.t} ${s.mono}`} style={{ position: "relative" }}><I n="layers" />Past</div>
                    <div className={s.pile} data-empty={scene.posted.length === 0 || undefined} style={{ marginTop: 8 }}>
                      <i style={{ left: 6, transform: "rotate(-9deg)", background: "linear-gradient(170deg,#B9BACB,#55566E)" }} />
                      <i style={{ left: 40, top: 6, transform: "rotate(2deg)", background: "linear-gradient(170deg,#D6D7E2,#7C7D96)" }} />
                      <i style={{ left: 74, transform: "rotate(10deg)", background: "linear-gradient(170deg,#C5C6D4,#3C3D54)" }} />
                    </div>
                  </>
                )}
              </div>
            );
          })}

          {badge && (
            <button type="button" className={`${s.badge} ${building ? s.in : ""}`} data-card data-selected={selected === "badge" || undefined} style={{ left: badge.x - 28, top: badge.y - 14, ...(building ? { animationDelay: `${wiresAt}ms` } : {}) }} onClick={() => setSelected((c) => (c === "badge" ? null : "badge"))} title={scene.trend!.title}>
              <I n="trend" />
              {scene.trend!.score}
            </button>
          )}

          {pop && popAt && (
            <div className={`${s.g} ${s.pop}`} style={{ left: popAt.x, top: popAt.y }} data-ui onPointerDown={(e) => e.stopPropagation()}>
              {pop}
            </div>
          )}
        </div>
      </div>

      <span className={`${s.g} ${s.pill} ${s.nav}`} data-ui>Kairos</span>

      <nav className={`${s.g} ${s.pill} ${s.dock}`} aria-label="Tools" data-ui>
        <button type="button" className={s.ib} title="Watch a site or topic (or drag onto the canvas)" aria-label="Watch a site or topic" draggable onDragStart={(e) => e.dataTransfer.setData("application/x-kairos-block", "source")} onClick={() => setTyping("monitor")}><I n="globe" /></button>
        <button type="button" className={s.ib} title="Add a file" aria-label="Add a file" onClick={() => fileInput.current?.click()}><I n="fileplus" /></button>
        <span className={s.sep} />
        {data.mode && (
          <button
            type="button"
            className={s.ib}
            aria-pressed={data.mode.mode === "autopilot"}
            title={data.mode.mode === "autopilot" ? `Autopilot: Kairos posts on its own, up to ${data.mode.dailyBudget} a day. Click for Review.` : "Review: you approve each video. Click for Autopilot."}
            aria-label={data.mode.mode === "autopilot" ? "Autopilot on" : "Review"}
            onClick={() => void api.setMode({ ...data.mode!, mode: data.mode!.mode === "autopilot" ? "approve" : "autopilot" }).then(reload)}
          >
            {data.mode.mode === "autopilot" ? <Zap className={s.i} /> : <Eye className={s.i} />}
          </button>
        )}
        <span className={s.sep} />
        <button type="button" className={s.ib} title="Replay the day (demo)" aria-label="Replay the day" onClick={() => { fitted.current = false; void replay(); }}><I n="replay" /></button>
        <input ref={fileInput} type="file" multiple hidden onChange={(e) => e.target.files && void addFiles(e.target.files)} />
      </nav>

      <div className={`${s.g} ${s.pill} ${s.zoom}`} data-ui>
        <button type="button" className={s.ib} onClick={() => zoomCenter(1 / 1.2)} aria-label="Zoom out" title="Zoom out"><I n="minus" /></button>
        <button type="button" className={s.ib} onClick={() => zoomCenter(1.2)} aria-label="Zoom in" title="Zoom in"><I n="plus" /></button>
        <button type="button" className={s.ib} onClick={() => fit(bounds, 96)} aria-label="Fit to view" title="Fit to view"><I n="fit" /></button>
      </div>

      {isSample && (
        <button type="button" className={`${s.cap} ${s.mono}`} data-ui onClick={() => { api.resetSample(); window.location.assign("/"); }} title="Everything here is sample data. Click to start over.">Sample data</button>
      )}
      {toast && <div className={`${s.g} ${s.pill} ${s.toast}`} role="status"><Check className={s.i} />{toast}</div>}
      <span hidden>{String(setView === null)}</span>
    </div>
  );
}

function Marks({ r }: { r: Row }) {
  if (r.pinned) return <span className={s.mark} title="Pinned: Kairos never changes or drops it"><Pin className={s.i} /></span>;
  if (r.origin === "kairos") return <span className={s.mark} title="Added by Kairos"><Sparkles className={s.i} /></span>;
  return null;
}
function Acts({ r, onRemove, onPin }: { r: Row; onRemove: () => void; onPin: () => void }) {
  if (!r.removable && !r.pinnable) return null;
  return (
    <span className={`${s.acts} ${s.g} ${s.pill}`} data-ui>
      {r.pinnable && <button type="button" className={s.act} onClick={onPin} title={r.pinned ? "Unpin" : "Pin: Kairos may never change or drop it"} aria-label={r.pinned ? "Unpin" : "Pin"}><Pin className={s.i} /></button>}
      {r.removable && <button type="button" className={s.act} onClick={onRemove} title="Remove" aria-label="Remove"><X className={s.i} /></button>}
    </span>
  );
}

function Ghost({ row, w, open, onOpen, onClose, onAdd, onFiles }: { row: Row; w: number; open: boolean; onOpen: () => void; onClose: () => void; onAdd: (t: string) => void; onFiles: (f: FileList) => void }) {
  const [v, setV] = useState("");
  const [over, setOver] = useState(false);
  return (
    <label
      className={s.ghost}
      style={{ width: w }}
      data-over={over || undefined}
      onClick={() => !open && onOpen()}
      onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setOver(false);
        if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
        else {
          const t = e.dataTransfer.getData("text/uri-list") || e.dataTransfer.getData("text/plain");
          if (t) onAdd(t);
        }
      }}
    >
      <Plus className={s.i} />
      {open ? (
        <input
          autoFocus
          value={v}
          placeholder={row.title}
          onChange={(e) => setV(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && v.trim()) { onAdd(v); setV(""); }
            if (e.key === "Escape") onClose();
          }}
          onBlur={() => !v.trim() && onClose()}
        />
      ) : (
        <span>{row.title}</span>
      )}
    </label>
  );
}

function ReadyTile({ p, late, onDone }: { p: Proposal; late: number; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const v = Object.values(p.drafts).map((d) => d?.video).find(Boolean);
  const run = (f: () => Promise<unknown>) => {
    setBusy(true);
    f().then(onDone).finally(() => setBusy(false));
  };
  return (
    <div className={s.ready}>
      <div className={`${s.v} ${s.thumb}`}>
        {v?.url ? <video src={v.url} muted loop playsInline autoPlay /> : <Art />}
        {isSample && !v?.url && <span className={`${s.sampleTag} ${s.mono}`}>Sample</span>}
        <div className={s.caption}>{p.title}</div>
      </div>
      <div className={`${s.br} ${late ? s.lateIn : ""}`} style={late ? { animationDelay: `${late}ms` } : undefined}>
        {rejecting ? (
          <div className={s.reasons} style={{ flex: 1 }}>
            {REJECT_REASONS.slice(0, 3).map((r) => <button key={r} type="button" className={`${s.btn} ${s.q}`} disabled={busy} onClick={() => run(() => api.reject(p.id, r))}>{r}</button>)}
          </div>
        ) : (
          <>
            <button type="button" className={`${s.btn} ${s.q}`} disabled={busy} onClick={() => setRejecting(true)} title="Rejecting is free"><I n="close" />Reject</button>
            <button type="button" className={`${s.btn} ${s.a}`} disabled={busy} onClick={() => run(() => api.accept(p.id))} title={`Approve and post. ${p.priceCredits} credit, charged through CREEM only on a yes.`}><I n="check" />Approve</button>
          </>
        )}
      </div>
    </div>
  );
}

// The mock's own placeholder art for a clip that has no file yet (sample mode), in its quiet greys.
function Art() {
  return (
    <svg viewBox="0 0 176 224" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="k-sky" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stopColor="#33344A" /><stop offset=".5" stopColor="#6B6C86" /><stop offset=".85" stopColor="#B4B5C8" /><stop offset="1" stopColor="#DCDCE6" /></linearGradient>
        <radialGradient id="k-sun" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="176" height="224" fill="url(#k-sky)" />
      <circle cx="136" cy="160" r="84" fill="url(#k-sun)" />
      <path d="M0 178C36 162 68 188 104 174S152 160 176 170V224H0z" fill="#2A2B40" opacity=".55" />
      <path d="M0 196C40 182 74 206 112 194S158 182 176 190V224H0z" fill="#1B1C2C" opacity=".8" />
      <circle cx="88" cy="100" r="20" fill="#fff" fillOpacity=".94" />
      <path d="M83 92v16l13-8z" fill="#15162C" />
    </svg>
  );
}

function CompanyEdit({ c, onSaved }: { c: CanvasData["company"]; onSaved: () => void }) {
  const [draft, setDraft] = useState(c);
  const save = (next: typeof c) => {
    setDraft(next);
    void api.saveCompany(next).then(onSaved);
  };
  const field = (k: "sells" | "audience" | "tone", label: string) => (
    <label className={s.field}>
      <span className={s.mono}>{label}</span>
      <input value={draft[k]} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} onBlur={() => save(draft)} onKeyDown={(e) => e.key === "Enter" && save(draft)} />
    </label>
  );
  return (
    <>
      <b>{c.name}</b>
      <span className={s.quiet}>{hostOf(c.url)}</span>
      {field("sells", "Product")}
      {field("audience", "Audience")}
      {field("tone", "Voice")}
    </>
  );
}
