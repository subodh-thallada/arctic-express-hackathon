"use client";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { LIBRARY, PAST, RUN_CLIP, pastHeight, shortDate, type LibraryClip } from "@/lib/library";
import { Ban, Check, FileText, Flame, Hourglass, Lightbulb, MessageSquare, Package, Pin, Plus, Sparkles, Swords, Users, X, Zap } from "lucide-react";
import { api, staged, usedThisWeek, CHANNELS, REJECT_REASONS, THRESHOLD, type ActivityEvent, type Channel, type Knowledge, type Proposal, type Watch, type Workspace, type Company } from "@/lib/api";
import { nextSwungId, wakeDrop } from "./motion/DotField.client";
import { useWebMotion } from "./motion/useWebMotion";
import { shownAt } from "./motion/webMotion";
import type { KnowledgeWeb } from "./motion/web";
import { brief } from "@/lib/brief";
import { hostOf, pickScene, sourceKind } from "./scene";
import { dropAt, lay, STACKS, TOP, type Entry, type Laid, type Move, type StackId } from "./stacks";
import { SiteField } from "./SiteField";
import { Sidebar, SIDE, type ViewId } from "@/components/shell/Sidebar";
import shell from "@/components/shell/shell.module.css";
import { Pages } from "@/components/shell/Pages";
import { landing } from "@/components/pages/route";
import { useNotch } from "./useNotch";
import { useCanvasData, type CanvasData } from "./useCanvasData";
import { useView } from "./useView";
import { burst, crawlPool, nextGap, type CrawlLine } from "./crawl";
import s from "./canvas.module.css";
import glass from "@/kit/Glass.module.css";
import pill from "@/kit/Pill.module.css";
import eyebrow from "@/kit/Eyebrow.module.css";
import menu from "@/kit/GlassMenu.module.css";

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
  calendar: <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></>,
  replay: <><path d="M3 12a9 9 0 109-9 9 9 0 00-6.4 2.7L3 8" /><path d="M3 3v5h5" /></>,
  play: <path d="M8.5 5.5v13l10.5-6.5z" fill="currentColor" />,
  minus: <path d="M5 12h14" />,
  plus: <path d="M5 12h14M12 5v14" />,
  fit: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  trend: <><path d="M3 17l6-6 4 4 8-8" /><path d="M15 7h6v6" /></>,
  spinner: <path d="M12 3a9 9 0 109 9" strokeWidth={2} />,
  download: <path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14" />,
};
const I = ({ n, style }: { n: keyof typeof P; style?: React.CSSProperties }) => <svg className={s.i} viewBox="0 0 24 24" style={style} aria-hidden>{P[n]}</svg>;

const LABEL: Record<StackId, { icon: keyof typeof P; word: string; brand?: { src: string; name: string; live?: boolean } }> = {
  company: { icon: "building", word: "Company" },
  intelligence: { icon: "spark", word: "Intelligence", brand: { src: "/brand/keenable.png", name: "Keenable", live: true } },
  monitor: { icon: "radar", word: "Monitor" },
  generation: { icon: "clapper", word: "Generation", brand: { src: "/brand/higgsfield.png", name: "Higgsfield" } },
  distribution: { icon: "send", word: "Distribution" },
};
// The mock's stack widths and the gaps after each stack (Monitor leaves room for the score)
// Every stack has one width and its rows never grow; text wraps to two lines at most (team, 2026-12-03).
const WIDE: Record<StackId, number> = { company: 220, intelligence: 340, monitor: 260, generation: 180, distribution: 220 };
const GAPS: Partial<Record<StackId, number>> = { company: 56, intelligence: 48, monitor: 104, generation: 56 };
// The feed lists what each call returned, the moment it returns (the working row above shows the call itself).
const FIT_PAD = 32; // px a side: the stacks fill the window they sit in (team, 2026-12-03)
const FRAME_MIN = 600; // five insights, two calls at work and the Keenable panel under them: the usual run never moves the camera
const FEED_ROWS = 8;
const FEED_STEP = 34; // a feed line (32) and the gap under it
const FEED_SPARE = 5; // lines kept past the window, so the strip can trail a burst without showing its end
// With milliseconds, so the crawl's speed shows.
const hms = (iso: string) => { const d = new Date(iso); return `${hm(iso, true)}.${String(d.getMilliseconds()).padStart(3, "0")}`; };
const hm = (iso: string, sec = false) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", ...(sec ? { second: "2-digit" } : {}) });

// Each source and channel in its own mark and colour (public/brand/, see the README credits).
const LINKEDIN = "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z";
export function ChannelMark({ c }: { c: Channel }) {
  if (c === "linkedin") return <svg width="18" height="18" fill="#0A66C2" style={{ flex: "none" }} viewBox="0 0 24 24" aria-hidden><path d={LINKEDIN} /></svg>;
  if (c === "tiktok") return <I n="tiktok" style={{ width: 18, height: 18 }} />;
  return <img src={`/brand/${c}.svg`} width={18} height={18} alt="" />;
}
export function SourceMark({ w, size = 18 }: { w: { kind: Watch["kind"]; target: string }; size?: number }) {
  const [broken, setBroken] = useState(false);
  const h = hostOf(w.target);
  const own = h.endsWith("notion.com") ? "notion" : h.includes("reddit.com") ? "reddit" : h.includes("ycombinator.com") ? "hackernews" : null;
  if (own) return <img src={`/brand/${own}.svg`} width={size} height={size} alt="" />;
  if (w.kind === "topic" || w.kind === "competitor" || !h) return <I n="search" style={{ width: size, height: size }} />;
  // Google's subdomains carry their own product icons; the monitor should show Google's mark.
  const icon = h.endsWith("google.com") ? "www.google.com" : h;
  return broken || h.endsWith(".example") ? <I n="globe" style={{ width: size, height: size }} /> : <img src={`https://${icon}/favicon.ico`} width={size} height={size} alt="" onError={() => setBroken(true)} />;
}
function InsightMark({ k }: { k: Knowledge }) {
  if (k.mark === "notion" || k.mark === "reddit" || k.mark === "hackernews") return <img src={`/brand/${k.mark}.svg`} width={16} height={16} alt="" />;
  if (k.mark === "file") return <FileText className={s.i} />;
  if (k.mark === "globe") return <I n="globe" />;
  return KN_ICON[k.kind];
}
// PATTERNS, above Intelligence and Monitor: the top trends the Monitors are watching right now (124).
const PAT_H = 204;
const PAT_ROW = { top: 58, h: 46 }; // where the first trend row starts inside the panel, and a row's height
const PAT_ROOM = PAT_H + 36; // 24px clear of the stack labels
// The two channels Kairos posts to (team, 2026-12-03: LinkedIn and Instagram only).
const PLAN_CHANNELS: Channel[] = ["linkedin", "instagram"];
// What the question starts on (team, 2026-12-03): LinkedIn three times a week, Instagram once.
const PLAN_DEFAULT: Partial<Record<Channel, number>> = { linkedin: 3, instagram: 1 };
const chLabel = (c: Channel) => CHANNELS.find((x) => x.id === c)?.label.replace(/ Reels?$/, "") ?? c;
// Is this question still open? ("channels" or "context": the last ask_opened without its ask_resolved)
const askOpen = (activity: ActivityEvent[], note: string) => [...activity].reverse().find((e) => (e.kind === "ask_opened" || e.kind === "ask_resolved") && e.note === note)?.kind === "ask_opened";
const FRESH_MS = 6000;
const short = (x: string, n = 22) => {
  const t = x.split(/[.,;:(]/)[0].trim() || x.trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
};
const TILE = { w: 180, h: 228 };
// The demo run's clip (team, 2026-12-03): what the Generation tile plays when the run has no clip of its own.
const RUN_VIDEO = RUN_CLIP;
const READY = { w: TILE.w, h: TILE.h + 8 + 36 };

// Text widths, so a stack is exactly as wide as its widest row (the mock's fit-content).
let ctx: CanvasRenderingContext2D | null = null;
function tw(text: string, font = "500 13px Figtree") {
  if (typeof document === "undefined") return text.length * 7;
  ctx ??= document.createElement("canvas").getContext("2d");
  if (!ctx) return text.length * 7;
  ctx.font = font;
  return Math.ceil(ctx.measureText(text).width);
}

type Origin = "kairos" | "user" | null;
type Row = Entry & {
  title: string; icon: ReactNode; dot?: "live" | "wait"; quiet?: boolean; origin?: Origin; pinned?: boolean; removable?: boolean; pinnable?: boolean; ghost?: StackId;
  look?: "glass" | "card" | "chip" | "live" | "ghost"; cat?: string; asking?: boolean; connected?: boolean; hint?: string; fresh?: string; sub?: string; tag?: string; from?: string; fired?: boolean;
};

// A row is as wide as its stack; text that does not fit takes a second line.
const rowW = (r: { stack: StackId; title: string; sub?: string; dot?: unknown; tag?: string; look?: Row["look"]; pinned?: boolean; fresh?: string }) => {
  const text = r.look === "chip" ? tw(r.title, "400 13.5px Figtree") + (r.pinned ? 22 : 0) + (r.fresh ? tw(r.fresh, "400 11px 'IBM Plex Mono'") + 10 : 0) : Math.max(tw(r.title, "400 15px Figtree"), r.sub ? tw(r.sub, "400 12px Figtree") : 0);
  const lead = r.tag ? 12 + tw(r.tag.toUpperCase(), "400 10px 'IBM Plex Mono'") + 12 + 10 : r.look === "chip" ? 14 + 8 : 18 + 10;
  return { w: WIDE[r.stack], lines: 12 + lead + text + (r.dot ? 18 : 0) + 12 + 2 > WIDE[r.stack] ? 2 : 1 };
};

// What Kairos learned comes as "Category: answer" in five fixed categories. The row shows the category as a
// small grey label in its own column and the answer after it, so the stack reads as a short list of facts.
const CATS: Record<string, ReactNode> = {
  "What you sell": <Package className={s.i} />,
  Competitors: <Swords className={s.i} />,
  Audience: <Users className={s.i} />,
  "Talked about now": <Flame className={s.i} />,
  "Your voice": <MessageSquare className={s.i} />,
};
const learnedAs = (text: string) => {
  const at = text.indexOf(": ");
  const label = at > 0 ? text.slice(0, at) : "";
  return CATS[label] ? { label, answer: text.slice(at + 2).trim() } : null;
};

function knowledgeShown(list: Knowledge[]) {
  // Pinned and what the user added first, then what Keenable found, then what Kairos learned.
  const score = (k: Knowledge) => (k.pinned ? 0 : k.origin === "user" ? 1 : k.kind === "finding" ? 2 : 3);
  return [...list].sort((a, b) => score(a) - score(b)).slice(0, 5);
}
const KN_ICON: Record<Knowledge["kind"], ReactNode> = {
  voice: <I n="mic" />,
  audience: <I n="users" />,
  rule: <Ban className={s.i} />,
  learned: <Lightbulb className={s.i} />,
  note: <FileText className={s.i} />,
  finding: <I n="spark" />,
};
const EG_MARK: Record<string, string> = { "creem.io": "/brand/creem.svg", "keenable.ai": "/brand/keenable.png" };
const generating = (p: Proposal) => Object.values(p.drafts).some((d) => d?.video?.state === "rendering");
type Wire = { id: string; d: string; on?: boolean; a: [number, number]; b: [number, number]; draw?: string; ghost?: boolean };
// What a wire runs to ("k", "work", "src", "badge", "tile", "ch"): the stylesheet times its drawing by it.
const wireTo = (id: string) => id.slice(id.indexOf(">") + 1).split(":")[0];
// One element per wire for as long as it runs between the same two places: the video tile is one place
// whether it waits, generates or shows a clip, so its wires stay when it changes and do not draw again.
const wireKey = (w: Wire) => `${w.id.replace(/^(vid:[^>]*|waiting)>/, "tile>")}${w.ghost ? "~" : ""}`;
const curve = (a: [number, number], b: [number, number]) => {
  const k = Math.max(24, (b[0] - a[0]) / 2);
  return `M${a[0]},${a[1]} C${a[0] + k},${a[1]} ${b[0] - k},${b[1]} ${b[0]},${b[1]}`;
};

// The Monitor row's live line, from the last Keenable event about it.
export function monitorLine(w: Watch, events: ActivityEvent[]): { line: string; fired: boolean } {
  const e = [...events].reverse().find((x) => x.agent === "Keenable" && x.watchId === w.id && x.kind.startsWith("monitor_"));
  if (!e) return { line: "starting", fired: false };
  // A short line that says what changed is shown as it is; a feed line falls back to its kind.
  const said = e.result && e.result.length <= 36 && !e.result.includes(":") ? e.result : /^New post/.test(e.result ?? "") ? "new post" : "new result";
  if (e.kind === "monitor_fired") return { line: `fired ${hm(e.at)} · ${said}`, fired: true };
  if (e.kind === "monitor_checked") return { line: `last check ${hm(e.at)} · nothing new`, fired: false };
  return { line: "starting", fired: false };
}

// Before a website is in, the canvas already shows what it will be: five stacks of faint rows, wired.
const EMPTY: CanvasData = {
  company: { url: "", name: "", sells: "", audience: "", tone: "", team: "", competitors: [] },
  watches: [], trends: [], proposals: [], learnings: [], drops: [], activity: [], wallet: null, knowledge: [],
  mode: { mode: "approve", dailyBudget: 2, channels: ["linkedin", "instagram"], paused: false, focus: "", videoTiming: "first", rhythm: { count: 1, per: "day" }, follow: [] },
};
const GHOSTS: Partial<Record<StackId, number>> = { intelligence: 4, monitor: 3 };

function entriesFor(d: CanvasData, sc: ReturnType<typeof pickScene>, now: number): Row[] {
  const out: Row[] = [];
  const empty = !d.company.url;
  const row = (r: Omit<Row, "w" | "h" | "kind"> & { kind?: Row["kind"]; h?: number }) => {
    const kind = r.kind ?? "row";
    const { w, lines } = rowW(r as Row);
    const h = r.h ?? (r.look === "chip" ? 36 : r.sub || r.look === "live" ? 56 : 44) + (lines - 1) * 18;
    out.push({ ...r, kind, w, h } as Row);
  };
  row({ id: "site", stack: "company", look: "glass", title: hostOf(d.company.url) || d.company.name, icon: <I n="globe" /> });
  // The answer to "Where, and how often?": what Kairos knows about how often to post (stop 1b).
  const plan = PLAN_CHANNELS.filter((c) => d.mode?.channels.includes(c));
  if (!empty && plan.length && !askOpen(d.activity, "channels")) {
    const per = plan.map((c) => d.mode?.cadence?.[c] ?? 1);
    const title = plan.length === 1 ? `${chLabel(plan[0])} · ${per[0] === 1 ? "once" : `${per[0]}x`} a week` : `${plan.map((c, i) => `${chLabel(c)} ${per[i]}x`).join(" · ")} a week`;
    row({ id: "plan", stack: "company", look: "card", title, icon: <I n="calendar" />, hint: plan.map((c) => `${chLabel(c)} ${d.mode?.cadence?.[c] ?? 1}x a week`).join(" · ") });
  }
  for (const f of sc.files) row({ id: `file:${f.id}`, stack: "company", look: "card", title: f.name, icon: <I n="file" />, origin: "user", removable: true });
  // While Kairos asks for a file, the drop row says so; a file, Skip, the notch or ~8 s answer it.
  const asking = askOpen(d.activity, "context");
  void asking;
  if (!empty) row({ id: "+company", stack: "company", title: "drop .md", icon: <I n="plus" />, ghost: "company" });
  // Faint rows hold each stack's place until real ones fill it, so Enter fills the canvas in and nothing moves away.
  const ghosts = (st: "intelligence" | "monitor") => {
    const have = out.filter((r) => r.stack === st && !r.ghost).length;
    for (let i = have; i < (GHOSTS[st] ?? 0); i++)
      row({ id: `ghost:${st}:${i}`, stack: st, look: "ghost", title: "", icon: null, from: st === "intelligence" ? "site" : `ghost:intelligence:${i}`, h: st === "monitor" ? 56 : 36 });
  };

  // The five categories keep one order for every company; anything else Kairos knows follows them.
  const catAt = (k: Knowledge) => { const c = learnedAs(k.text); return c ? Object.keys(CATS).indexOf(c.label) : Object.keys(CATS).length; };
  for (const k of [...knowledgeShown(d.knowledge)].sort((a, b) => catAt(a) - catAt(b))) {
    const from = !k.from ? undefined : k.from === "site" ? "site" : `file:${k.from}`;
    const cat = learnedAs(k.text);
    // A list of companies gets a second line instead of losing its last name.
    if (cat) row({ id: `k:${k.id}`, stack: "intelligence", look: "chip", cat: cat.label, title: cat.answer, hint: k.text, icon: CATS[cat.label], h: cat.answer.includes(", ") && cat.answer.length > 22 ? 54 : 36, origin: k.origin, pinned: k.pinned, removable: true, pinnable: true, from });
    else row({ id: `k:${k.id}`, stack: "intelligence", look: "chip", title: brief(k.text), hint: k.text, fresh: k.fresh, icon: <InsightMark k={k} />, origin: k.origin, pinned: k.pinned, removable: true, pinnable: true, from });
  }
  // Intelligence holds only what was learned; the calls themselves show in the Keenable panel alone (158).
  if (!d.watches.length) ghosts("intelligence");
  if (!empty) row({ id: "+intelligence", stack: "intelligence", title: "add", icon: <I n="plus" />, ghost: "intelligence" });

  for (const w of sc.sources) {
    const { line, fired } = monitorLine(w, d.activity);
    row({ id: `src:${w.id}`, stack: "monitor", look: "card", title: w.kind === "site" ? w.label || hostOf(w.target) : w.label, sub: line, icon: <SourceMark w={w} />, dot: fired ? "live" : undefined, fired, origin: w.addedByUser ? "user" : "kairos", pinned: w.pinned, removable: true, pinnable: true, from: w.from ? `k:${w.from}` : undefined });
  }
  if (!sc.drafts.length) ghosts("monitor");
  if (!empty) row({ id: "+monitor", stack: "monitor", title: "add", icon: <I n="plus" />, ghost: "monitor" });

  // One video at a time: generating, or finished and waiting for a yes, in the same portrait place.
  const lead = sc.drafts[0];
  if (lead) out.push({ id: `vid:${lead.id}`, stack: "generation", kind: "ready", ...READY, title: lead.title, icon: null });
  else out.push({ id: "waiting", stack: "generation", kind: "tile", ...TILE, title: "Waiting for a trend over 80", icon: null });

  const postedOn = new Set(sc.posted.flatMap((p) => (p.published ?? []).map((x) => x.channel)));
  const pinnedCh = new Set(d.mode?.pinned ?? []);
  const ghostCh = !sc.drafts.length && !sc.posted.length;
  // Picked channels in full colour with their weekly limit (or "next week" when it is used up); the rest faint.
  for (const c of PLAN_CHANNELS) {
    const on = !empty && !!d.mode?.channels.includes(c) && !askOpen(d.activity, "channels");
    const per = d.mode?.cadence?.[c] ?? 1;
    const full = usedThisWeek(d.proposals, c, now) >= per;
    row({ id: `ch:${c}`, stack: "distribution", look: on && !empty ? "card" : "ghost", title: chLabel(c), icon: <ChannelMark c={c} />, fresh: on ? (full ? "next week" : `${per}x / week`) : undefined, dot: postedOn.has(c) ? "live" : undefined, pinned: pinnedCh.has(c) });
  }
  void ghostCh;
  // Past is there from the first paint: earlier runs' clips are in the library before any website is entered.
  out.push({ id: "past", stack: "distribution", kind: "past", w: WIDE.distribution, h: 20 + 8 + pastHeight(LIBRARY.length + sc.posted.length), title: "Past", icon: null });
  return out;
}


export function Canvas() {
  const params = useSearchParams();
  const fromStart = params.get("build") === "1";
  const [step, setStep] = useState(params.get("step") === "1");
  const [replanning, setReplanning] = useState(false);
  // The rail beside the canvas: which place is open, and whether the rail is. The canvas stays mounted under
  // the other places, so a run keeps going.
  const [place, setPlace] = useState<ViewId>("canvas");
  const [sideOpen, setSideOpen] = useState(true);
  const side = { "--side": `${sideOpen ? SIDE.open : SIDE.shut}px` } as CSSProperties;
  useEffect(() => {
    if (step) void api.setStepMode(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // A link can open a place; back from a Creem checkout it opens Subscription and reads the wallet again (170).
  useEffect(() => {
    const { view, paid } = landing(window.location.search);
    if (view) setPlace(view);
    if (paid) window.dispatchEvent(new Event("wallet-changed"));
  }, []);
  const [building, setBuilding] = useState(fromStart);
  // The staggered build is for the first moments only; rows that arrive later pop in at once.
  useEffect(() => {
    if (!building) return;
    const id = setTimeout(() => setBuilding(false), 2500);
    return () => clearTimeout(id);
  }, [building]);
  const { data: read, state, error, reload, replay, relisten } = useCanvasData();
  const data = read ?? (state === "empty" ? EMPTY : null);
  const startRef = useRef<(url: string) => void>(() => undefined);
  // Restart: back to the empty canvas, as on a fresh load (presenter menu, R, or the notch).
  const restart = useCallback(async () => {
    if (staged) api.resetSample();
    else await api.replay();
    fitted.current = false;
    reload();
  }, [reload]);
  const restartRef = useRef(restart);
  restartRef.current = restart;
  useNotch(read, { start: (u) => startRef.current(u), changed: () => reload(), restart: () => void restart() });
  const box = useRef<HTMLDivElement>(null);
  const { view, setView, fit, zoomCenter, panHandlers } = useView(box);
  const [now, setNow] = useState(() => Date.now());
  const [selected, setSelected] = useState<string | null>(null);
  const [moves, setMoves] = useState<Record<string, Move>>({});
  const [typing, setTyping] = useState<StackId | null>(null);
  const [autofill, setAutofill] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [fontsReady, setFontsReady] = useState(false);
  // What is on the canvas when it opens is simply there; only what arrives afterwards draws and settles in.
  const [armed, setArmed] = useState(false);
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
      void api.bindWorkspace(pick?.url ?? raw).then((on) => on && window.dispatchEvent(new Event("wallet-changed"))).catch(() => undefined);
      fitted.current = false;
      seen.current = null;
      setSelected(null);
      relisten();
    } catch (e) {
      glideFrom.current = null;
      setStartError(e instanceof Error ? e.message : String(e));
    } finally {
      setStarting(false);
    }
  };  startRef.current = (u) => void start(u);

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
    const labels = Object.fromEntries(STACKS.map((id) => [id, WIDE[id]])) as Record<StackId, number>;
    return lay(rows, moves, labels, GAPS);
  }, [rows, moves]);
  const byId = useMemo(() => new Map(rows.map((r) => [r.id, r])), [rows]);
  const shownOnce = !!laid;
  useEffect(() => {
    if (!shownOnce) return setArmed(false);
    const id = setTimeout(() => setArmed(true), 600);
    return () => clearTimeout(id);
  }, [shownOnce]);
  const working = useMemo(() => {
    const ev = data?.activity ?? [];
    const answered = new Set(ev.filter((e) => e.kind === "finding").map((e) => e.findingId));
    return ev.some((e) => (e.kind === "research_search" || e.kind === "research_fetch") && !answered.has(e.findingId));
  }, [data?.activity]);
  // What the dock is busy with: Kairos's open question, else a finished video waiting for its yes.
  const asking = askOpen(data?.activity ?? [], "context");
  const askCh = !!data?.company.url && (replanning || askOpen(data?.activity ?? [], "channels"));
  const readyVid = scene?.drafts[0] && !generating(scene.drafts[0]) ? scene.drafts[0] : undefined;
  // A video that was waiting and is now approved: the moment the fan-out to the channels plays, once.
  const [fan, setFan] = useState(0);
  const waiting = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!scene) return;
    const sent = scene.posted.some((p) => waiting.current.has(p.id));
    waiting.current = new Set(scene.drafts.map((p) => p.id));
    if (sent) setFan(Date.now());
  }, [scene]);
  useEffect(() => {
    if (!fan) return;
    const id = setTimeout(() => setFan(0), 1600);
    return () => clearTimeout(id);
  }, [fan]);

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

  // A swung row left a wake in the dot field, as in many-minions' GraphSurface. The canvas has no dot grid any
  // more (team, 2026-12-03), so nothing sets `stir` and this does nothing; it is kept for a field that wants it.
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

  const frame = useRef(0);
  const feedTop = useRef(0);
  const glide = useRef(0);
  const bounds = useMemo(() => {
    if (!laid) return { x: 0, y: 0, w: 1, h: 1 };
    const last = laid.stacks[laid.stacks.length - 1];
    const tall = Math.max(...laid.stacks.map((x) => x.h));
    const intel = laid.stacks.find((x) => x.id === "intelligence");
    const mon = laid.stacks.find((x) => x.id === "monitor");
    const feed = intel && mon ? Math.max(feedTop.current, intel.h, mon.h) + 24 + 320 : 0; // the Keenable panel under them
    // The camera holds still while rows come and go: the frame it fits only ever grows.
    frame.current = Math.max(frame.current, tall, feed, FRAME_MIN);
    return { x: -24, y: -24 - PAT_ROOM, w: last.x + last.w + 48, h: frame.current + 48 + PAT_ROOM };
  }, [laid]);
  // The canvas fills the window: fitted on load, when the window changes and as the stacks grow, until the
  // user pans or zooms it themselves.
  const touched = useRef(false);
  const boundsKey = `${Math.round(bounds.w)}x${Math.round(bounds.h)}`;
  useEffect(() => {
    if (laid && fontsReady && (!fitted.current || !touched.current)) {
      // The first fit is simply there; a later one glides (canvas.module.css .board[data-glide]).
      const el = box.current;
      if (el && armed) {
        el.dataset.glide = "";
        window.clearTimeout(glide.current);
        glide.current = window.setTimeout(() => delete el.dataset.glide, 560);
      }
      fit(bounds, FIT_PAD);
      fitted.current = true;
    }
  }, [laid ? boundsKey : null, fontsReady]); // eslint-disable-line react-hooks/exhaustive-deps
  // The rail opening or shutting changes the room the canvas has: fit again, gliding.
  useEffect(() => {
    const el = box.current;
    if (!el || !fitted.current || touched.current) return;
    el.dataset.glide = "";
    window.clearTimeout(glide.current);
    glide.current = window.setTimeout(() => delete el.dataset.glide, 560);
    fit(bounds, FIT_PAD);
  }, [sideOpen]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const onResize = () => !touched.current && fit(bounds, FIT_PAD);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [bounds, fit]);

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
        const c = CHANNELS.filter((x) => PLAN_CHANNELS.includes(x.id)).find((x) => x.id === t.toLowerCase() || x.label.toLowerCase().startsWith(t.toLowerCase()));
        if (!c || !data.mode) return say("Try LinkedIn or Instagram");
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
      // The presenter's keys: Space or → next step, E something happens, R restart.
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === " " || e.key === "ArrowRight") { e.preventDefault(); void api.simulate("next"); }
      else if (e.key === "e" || e.key === "E") void api.simulate("event");
      else if (e.key === "r" || e.key === "R") void restartRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, remove]);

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
  if (!data || !scene || !laid) return <div className={s.root} style={side} aria-busy />;

  // Wiring, row to row, as in the mock: each row to what it came from; the firing path is drawn in black.
  const mid = (b: { y: number; h: number }) => b.y + b.h / 2;
  const R = (b: { x: number; y: number; w: number; h: number }): [number, number] => [b.x + b.w, mid(b)];
  const L = (b: { x: number; y: number; w: number; h: number }): [number, number] => [b.x, mid(b)];
  const list = (st: StackId) => laid.order[st].filter((e) => !(e as Row).ghost && e.kind !== "past").map((e) => ({ id: e.id, b: shown(e.id), row: e as Row }));
  const all = new Map([...STACKS.flatMap((st) => list(st))].map((x) => [x.id, x]));
  const mon = list("monitor"), gen = list("generation"), dist = list("distribution");
  const monStack = laid.stacks.find((x) => x.id === "monitor")!;
  const firstMon = mon[0];
  // Stop 6: the decision card stands where the score goes; once the video exists it folds into the score.
  const opened = [...data.activity].reverse().find((e) => e.kind === "decision_opened" && e.verdict === "make");
  const answer = opened && data.activity.find((e) => e.kind === "decision_resolved" && e.findingId === opened.id);
  const cardState: "open" | "badge" | null = !opened || !firstMon ? null
    : opened.verdict === "skip" ? (now - Date.parse(opened.at) < 4500 ? "open" : null)
    : answer?.verdict === "skip" ? null
    : selected === "badge" ? "open" : "badge";
  // Questions are asked in one place, the card above the dock (043): the found trend's, then the finished video's.
  const awaiting = !!opened && opened.verdict === "make" && !opened.auto && !answer;
  const badge = cardState && firstMon ? { x: monStack.x + monStack.w + 20, y: firstMon.b.y + 28 - 16 } : null;
  // What Past holds: this run's posted videos, newest first, then the library of earlier runs.
  const past: LibraryClip[] = [
    ...scene.posted.map((p) => ({ ...RUN_CLIP, id: p.id, trend: p.title, score: data.activity.find((e) => e.kind === "decision_opened" && e.trendId === p.trendId)?.score, date: new Date(now).toISOString().slice(0, 10), channels: (p.published ?? []).map((x) => x.channel) })),
    ...LIBRARY,
  ];
  const wires: Wire[] = [];
  const wire = (id: string, a: [number, number], b: [number, number], on?: boolean, draw?: string, ghost?: boolean) => wires.push({ id, d: curve(a, b), a, b, on, draw, ghost });
  for (const x of all.values()) {
    const from = x.row.from && all.get(x.row.from);
    if (from) wire(`${from.id}>${x.id}`, R(from.b), L(x.b), x.row.look === "live", x.row.look === "live" ? x.id : undefined, x.row.look === "ghost");
  }
  const tile = gen[0];
  const tileIn: [number, number] | null = tile ? [tile.b.x, tile.b.y + 28] : null;
  for (const m of mon) {
    const on = !!m.row.fired && !!badge;
    if (badge) wire(`${m.id}>badge`, R(m.b), [badge.x, badge.y + 16], on, on ? opened?.trendId : undefined);
    else if (tileIn) wire(`${m.id}>tile`, R(m.b), tileIn, false, undefined, m.row.look === "ghost");
  }
  if (badge && tileIn && cardState === "badge") wires.push({ id: "badge>tile", d: `M${badge.x + 64},${tileIn[1]} H${tileIn[0]}`, a: [badge.x + 64, tileIn[1]], b: tileIn, on: true, draw: opened?.trendId });
  // The plan row feeds what Kairos knows: a wire into the Intelligence stack, like the site's.
  const planRow = all.get("plan");
  const firstIntel = list("intelligence")[0];
  if (planRow && firstIntel) wire("plan>intel", R(planRow.b), L(firstIntel.b), false, "plan");
  // A thin wire rises from the Monitor stack into Patterns: what the Monitors see is what it sums up.
  const patX = monStack.x + monStack.w / 2;
  // The trend that crossed the line is what the found card is about: a wire runs from its row to the card.
  const hotAt = data.watches.filter((w) => w.on && w.heat !== undefined).sort((a, b) => b.heat! - a.heat!).slice(0, 3).findIndex((w) => w.heat! >= THRESHOLD.propose);
  // The reference node stands under the Generation tile (the trend's wire takes the space above it) and,
  // once Keenable finds one, its wire runs up into the tile (163, 165).
  const refFound = [...data.activity].reverse().find((e) => e.kind === "reference_found" && (!opened || e.trendId === opened.trendId));
  const refAt = tile ? { x: tile.b.x, y: tile.b.y + tile.b.h + 36, w: tile.b.w } : null;
  const tileFoot = tile ? tile.b.y + TILE.h : 0; // the tile itself; its row may also hold the yes buttons
  const refMaking = !!refFound && !!scene.drafts[0] && generating(scene.drafts[0]);
  if (refAt && tile) wires.push({ id: "ref>tile", d: `M${refAt.x + refAt.w / 2},${refAt.y} V${tileFoot}`, a: [refAt.x + refAt.w / 2, refAt.y], b: [refAt.x + refAt.w / 2, tileFoot], on: !!refFound, ghost: !refFound, draw: refFound?.trendId });
  if (badge && hotAt >= 0) {
    const from: [number, number] = [monStack.x + monStack.w, -PAT_ROOM + PAT_ROW.top + hotAt * PAT_ROW.h + PAT_ROW.h / 2];
    const to: [number, number] = tile ? [tile.b.x + tile.b.w / 2, tile.b.y] : [badge.x + 32, badge.y];
    wires.push({ id: "pat>badge", d: `M${from[0]},${from[1]} C${to[0]},${from[1]} ${to[0]},${from[1]} ${to[0]},${to[1]}`, a: from, b: to, on: true, draw: opened?.trendId });
  }
  wires.push({ id: "mon>pat", d: `M${patX},${TOP - 30} V${-PAT_ROOM + PAT_H}`, a: [patX, TOP - 30], b: [patX, -PAT_ROOM + PAT_H], on: false, ghost: !data.watches.some((w) => w.heat !== undefined) });
  if (tile) for (const c of dist) wire(`${tile.id}>${c.id}`, [tile.b.x + tile.b.w, tile.b.y + TILE.h / 2], L(c.b), c.row.dot === "live", undefined, c.row.look === "ghost");
  const pastWire: Wire | null = null;

  const stackAt = (st: StackId) => STACKS.indexOf(st);
  const intel = laid.stacks.find((x) => x.id === "intelligence")!;
  // The Keenable panel is a node: while it crawls its wire runs up into Intelligence (what it learned) (135, 137).
  const calls = data.activity.filter((e) => e.kind === "research_search" || e.kind === "research_fetch");
  const crawlOn = calls.length > 0 && calls.some((e) => !data.activity.some((f) => f.kind === "finding" && f.findingId === e.findingId));
  // While it crawls the panel only steps down as the stacks grow, so it never bobs with each call; once the
  // crawl is over it settles right under them.
  feedTop.current = crawlOn ? Math.max(feedTop.current, intel.h, monStack.h) : Math.max(intel.h, monStack.h);
  const feedAt = { x: intel.x, y: feedTop.current + 20, w: monStack.x + monStack.w - intel.x };
  const fx = intel.x + 48;
  wires.push({ id: "feed>k", d: `M${fx},${feedAt.y} V${intel.h}`, a: [fx, feedAt.y], b: [fx, intel.h], on: crawlOn, ghost: calls.length === 0 });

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
    if (id === "badge-old" && scene.trend) {
      const t = scene.trend;
      return <><span className={s.mono}>Trend · {t.score} / 100</span><b>{t.title}</b><div className={s.meter}><i style={{ width: `${t.score}%` }} /><s style={{ left: `${THRESHOLD.propose}%` }} /></div>{t.why && <span className={s.quiet}>{t.why}</span>}{t.sources.slice(0, 3).map((x) => <a key={x.url} href={x.url} target="_blank" rel="noreferrer">{x.site || hostOf(x.url)}</a>)}</>;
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
    if (id === "past") return scene.posted.length ? scene.posted.map((p) => <span key={p.id}>{p.title}</span>) : <span className={s.quiet}>Approved videos land here.</span>;
    if (id === "waiting") return <span className={s.quiet}>A video starts when a trend crosses 80.</span>;
    return null;
  }

  const popAt = (() => {
    if (!selected) return null;
    if (selected === "badge") return null;
    const b = laid.at[selected] && shown(selected);
    return b ? { x: b.x, y: b.y + b.h + 12 } : null;
  })();

  return (
    <div className={s.root} style={side}>
      <Sidebar view={place} onView={setPlace} open={sideOpen} onToggle={() => setSideOpen((o) => !o)} workspace={data.company.name ? { name: data.company.name, domain: hostOf(data.company.url) } : undefined} seed={data.wallet} />
      <div className={shell.win}>
      <div className={shell.stage}>
      <div
        ref={box}
        className={s.board}
        data-dim={askCh || asking || undefined}
        onPointerDown={(e) => {
          if (!(e.target as HTMLElement).closest("[data-card],[data-ui]")) {
            setSelected(null);
            touched.current = true;
          }
          panHandlers.onPointerDown(e);
        }}
        onPointerMove={(e) => {
          if (!motion.move(e)) panHandlers.onPointerMove(e);
        }}
        onPointerUp={() => {
          if (!motion.release()) panHandlers.onPointerUp();
        }}
        onPointerCancel={() => motion.cancel()}
        onWheelCapture={() => (touched.current = true)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.getData("application/x-kairos-block") === "source") setTyping("monitor");
          else if (e.dataTransfer.files.length) void addFiles(e.dataTransfer.files);
        }}
      >
        <div className={s.world} data-armed={armed || undefined} data-fan={fan > 0 || undefined} data-make={awaiting || undefined} style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}>
          <svg className={`${s.wires} ${building ? s.wiresIn : ""}`} style={building ? { animationDelay: `${wiresAt}ms` } : undefined} width={1} height={1} aria-hidden>
            {/* Every wire is a grey line that draws itself once; the black of a live one is a second line drawn
                over it when it goes live, so nothing is re-ordered and nothing draws twice. */}
            {[...wires, ...(pastWire ? [pastWire] : [])].map((w) => (
              <g key={wireKey(w)} data-ghost={w.ghost || undefined}>
                <path className={s.wire} d={w.d} data-ghost={w.ghost || undefined} data-to={wireTo(w.id)} pathLength={w.ghost ? undefined : 1} />
                <circle className={s.ring} cx={w.a[0]} cy={w.a[1]} r={3.5} />
                <circle className={s.ring} cx={w.b[0]} cy={w.b[1]} r={3.5} data-end="" />
              </g>
            ))}
            {wires.filter((w) => w.on).map((w) => (
              <g key={`${w.id}@${w.draw ?? ""}`}>
                <path className={s.wireOn} d={w.d} data-to={wireTo(w.id)} pathLength={1} />
                <circle className={s.ring} cx={w.a[0]} cy={w.a[1]} r={3.5} data-on="" />
                <circle className={s.ring} cx={w.b[0]} cy={w.b[1]} r={3.5} data-on="" data-end="" />
              </g>
            ))}
            {/* While the video is generating, dots travel up the reference's wire into the tile (165). */}
            {refMaking && wires.filter((w) => w.id === "ref>tile").map((w) => [0, 0.4, 0.8].map((d) => (
              <circle key={`refdot${d}`} r={2.5} fill="currentColor">
                <animateMotion dur="1.2s" begin={`${d}s`} repeatCount="indefinite" path={w.d} />
              </circle>
            )))}
            {/* The yes: one dash runs down each wire from the video to its channel, a beat apart. */}
            {fan > 0 && wires.filter((w) => wireTo(w.id) === "ch").map((w, i) => (
              <path key={`${w.id}@${fan}`} className={s.spark} d={w.d} pathLength={1} style={{ animationDelay: `${i * 70}ms` }} />
            ))}
            {/* What the crawl reads travels up its wire into Intelligence: three small dots, one after another. */}
            {crawlOn && [0, 1, 2].map((i) => (
              <circle key={`up${i}`} className={s.upDot} cx={fx} cy={feedAt.y} r={1.75} style={{ "--rise": `${intel.h - feedAt.y}px`, animationDelay: `${i * 233}ms` } as CSSProperties} />
            ))}
          </svg>

          {laid.stacks.map((st) => {
            const l = LABEL[st.id];
            return (
              <div key={st.id} className={`${s.eb} ${eyebrow.eyebrow} ${building ? s.in : ""}`} style={{ left: st.x, top: 0, ...(building ? { animationDelay: `${stackAt(st.id) * 140}ms` } : {}) }}>
                <I n={l.icon} />
                {l.word}
                {l.brand && <img src={l.brand.src} width={16} height={16} alt="" />}
                {l.brand && <span className={s.nm}>{l.brand.name}</span>}
                {l.brand?.live && <span className={s.pulse} data-working={working || undefined} aria-label="live" />}
                {st.id === "intelligence" && <span className={s.ebSub} style={{ left: st.w }}>what Kairos learned</span>}
              </div>
            );
          })}

          {(() => {
            // Two companies to try, as small rows under the field; they fade once a company is running.
            const co = laid.stacks.find((x) => x.id === "company")!;
            return (
              <div className={s.eg} style={{ left: co.x, top: TOP + 48 + 8, width: co.w }} data-off={data.company.url ? "" : undefined} data-ui>
                {startError ? <span role="alert">{startError}</span> : examples.filter((w) => w.id === "keenable").slice(0, 1).map((w) => (
                  <button key={w.id} type="button" className={`${glass.glass} ${s.egChip}`} disabled={starting || !!autofill || !!data.company.url} onClick={() => setAutofill(hostOf(w.url))}>
                    {EG_MARK[hostOf(w.url)] && <img src={EG_MARK[hostOf(w.url)]} alt="" />}
                    <span>{hostOf(w.url)}</span>
                  </button>
                ))}
              </div>
            );
          })()}
          {rows.map((r) => {
            const b = r.ghost ? laid.at[r.id] : shown(r.id);
            const cls = `${s.item} ${(building && r.id !== "site") || fresh.has(r.id) ? s.in : ""}`;
            const style = { transform: `translate(${b.x}px, ${b.y}px)`, width: b.w, ...delay(r) } as React.CSSProperties;
            if (r.ghost)
              return (
                <div key={r.id} className={`${cls} ${s.slot}`} style={style} data-card data-ui>
                  <Ghost row={r} w={b.w} open={typing === r.ghost} onOpen={() => setTyping(r.ghost!)} onClose={() => setTyping(null)} onAdd={(t) => void add(r.ghost!, t)} onFiles={(f) => void addFiles(f)} />
                </div>
              );
            const hold = (e: React.PointerEvent) => {
              if ((e.target as HTMLElement).closest("button,a,input,video")) return;
              motion.hold(e, r.id);
            };
            return (
              <div key={r.id} className={cls} style={style} data-card data-row={r.id} data-settle={r.look === "chip" && r.origin === "kairos" ? "" : undefined} data-held={motion.holding === r.id || undefined} data-selected={selected === r.id || undefined} onPointerDown={hold}>
                {r.id === "plan" && <button type="button" className={s.cover} aria-label="Change where and how often" onClick={() => setReplanning(true)} />}
                {r.id === "site" && <SiteField url={data.company.url || undefined} first={!data.company.url} busy={starting} fill={autofill ?? undefined} onSubmit={(u) => { setAutofill(null); void start(u); }} />}
                {r.kind === "row" && r.id !== "site" && (
                  <div
                    className={[s.r, r.look === "live" ? `${glass.glass} ${glass.live}` : r.look === "ghost" ? `${glass.glass} ${s.ghostRow}` : glass.glass, r.look === "chip" && s.chip, selected === r.id && s.hov].filter(Boolean).join(" ")}
                    style={{ width: b.w, height: r.h, borderRadius: r.look === "chip" ? (r.h > 36 ? 18 : 999) : undefined }}
                    data-live={r.look === "live" || undefined}
                  >
                    {r.tag && <span className={s.tag}>{r.tag}</span>}
                    {r.icon}
                    {r.cat && <span className={s.cat}>{r.cat}</span>}
                    <span className={s.tx} title={r.hint} data-ans={r.cat ? "" : undefined}>
                      <span className={s.ti} data-one={r.h <= (r.look === "chip" ? 36 : r.sub || r.look === "live" ? 56 : 44) ? "" : undefined}>{r.title}</span>
                      {r.sub && <small>{r.sub}</small>}
                      {r.look === "live" && <i className={s.shim} />}
                    </span>
                    {r.fresh && <span className={s.tm}>{r.fresh}</span>}
                    {r.pinned && <Pin className={s.i} />}
                    {r.connected && <Check className={`${s.i} ${s.connected}`} aria-label="connected" />}
                    {r.dot && <span className={r.dot === "live" ? s.pulse : s.waitDot} data-fired={r.dot === "live" ? "" : undefined} />}
                    <Acts r={r} onRemove={() => void remove(r.id)} onPin={() => void pin(r.id)} />
                  </div>
                )}
                {r.kind === "ready" && (() => {
                  const p = scene.drafts.find((x) => `vid:${x.id}` === r.id)!;
                  return <ReadyTile p={p} late={building ? wiresAt + 600 : 0} onDone={reload} />;
                })()}
                {r.kind === "tile" && (
                  <div className={`${s.thumb} ${glass.glass} ${s.ghostTile}`} title={r.title}>
                    <Hourglass className={s.waitIcon} />
                  </div>
                )}
                {r.kind === "past" && (
                  <>
                    <div className={`${s.eb} ${eyebrow.eyebrow}`} style={{ position: "relative" }}><I n="layers" />Past<span className={s.nm}>{past.length} {past.length === 1 ? "video" : "videos"}</span></div>
<div className={s.pastGrid} data-past="" style={{ marginTop: 8, gap: `${PAST.row}px ${PAST.gap}px` }}>
                      {past.map((c) => <PastCard key={c.id} c={c} />)}
                    </div>
                  </>
                )}
              </div>
            );
          })}

          {badge && cardState === "badge" && opened && (
            <button type="button" className={`${pill.pill} ${pill.glass} ${s.badge}`} data-card style={{ left: badge.x, top: badge.y }} onClick={() => setSelected("badge")} title={opened.event ?? opened.note}>
              <I n="trend" />
              {opened.score}
            </button>
          )}
          {badge && cardState === "open" && opened && (
            <DecisionCard
              e={opened}
              answered={!!answer}
              at={badge}
              channels={(data.mode?.channels ?? []).filter((c) => PLAN_CHANNELS.includes(c)).map((c) => ({ c, full: usedThisWeek(data.proposals, c, now) >= (data.mode?.cadence?.[c] ?? 1) }))}
              onDecide={(make) => void api.decideEvent(make, opened.id).then(reload)}
              folded={selected === "badge"}
            />
          )}

          <Feed key={data.company.url} events={data.activity} at={feedAt} watches={data.watches} working={working} company={data.company} />
          {refAt && !!data.company.url && <RefNode at={refAt} found={refFound} />}
          <Patterns at={{ x: intel.x, y: -PAT_ROOM, w: monStack.x + monStack.w - intel.x }} watches={data.watches} />

          {pop && popAt && (
            <div className={`${s.g} ${s.pop}`} style={{ left: popAt.x, top: popAt.y }} data-ui onPointerDown={(e) => e.stopPropagation()}>
              {pop}
            </div>
          )}
        </div>
      </div>

      <Pages view={place} data={data} />

      <nav className={`${glass.glass} ${s.bar} ${s.dock}`} aria-label="Tools" data-ui>
        <DockFace key="idle" asking={false} video={undefined} onDone={() => { setReplanning(false); reload(); }}>
            <button type="button" className={s.ib} title="Add a file" aria-label="Add a file" onClick={() => fileInput.current?.click()}><I n="fileplus" /></button>
            <button type="button" className={s.ib} title="Replay the day (demo)" aria-label="Replay the day" onClick={() => { fitted.current = false; void replay(); }}><I n="replay" /></button>
            {data.mode && (
              <div className={s.seg} role="radiogroup" aria-label="Who says yes">
                {(["approve", "autopilot"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={data.mode!.mode === m}
                    className={data.mode!.mode === m ? s.on : undefined}
                    title={m === "autopilot" ? `Kairos posts on its own, up to ${data.mode!.dailyBudget} a day` : "You approve each video"}
                    onClick={() => void api.setMode({ ...data.mode!, mode: m }).then(reload)}
                  >
                    {m === "approve" ? "Review" : "Autopilot"}
                  </button>
                ))}
              </div>
            )}
        </DockFace>
        <input ref={fileInput} type="file" multiple hidden onChange={(e) => e.target.files && void addFiles(e.target.files)} />
      </nav>
      <SimMenu step={step} onStep={(on) => { setStep(on); void api.setStepMode(on); }} onRestart={() => void restart()} />

      {/* The question pops up over the canvas, above the dock; the dock keeps its tools meanwhile. */}
      {askCh && <ChannelsAsk data={data} picking={replanning} onPicked={() => { setReplanning(false); reload(); }} />}
      {!askCh && asking && <FilesAsk drops={data.drops} onFiles={(f) => void addFiles(f)} onChoose={() => fileInput.current?.click()} />}
      {!askCh && !asking && awaiting && opened && (
        <MakeAsk
          e={opened}
          channels={(data.mode?.channels ?? []).filter((c) => PLAN_CHANNELS.includes(c)).map((c) => ({ c, full: usedThisWeek(data.proposals, c, now) >= (data.mode?.cadence?.[c] ?? 1) }))}
          onDecide={(make) => void api.decideEvent(make, opened.id).then(reload)}
        />
      )}
      {!askCh && !asking && !awaiting && readyVid && data.mode?.mode !== "autopilot" && <PostAsk key={readyVid.id} p={readyVid} onDone={reload} />}

      <div className={`${glass.glass} ${s.bar} ${s.zoom}`} data-ui>
        <button type="button" className={s.ib} onClick={() => { touched.current = true; zoomCenter(1 / 1.2); }} aria-label="Zoom out" title="Zoom out"><I n="minus" /></button>
        <button type="button" className={s.ib} onClick={() => { touched.current = true; zoomCenter(1.2); }} aria-label="Zoom in" title="Zoom in"><I n="plus" /></button>
        <button type="button" className={s.ib} onClick={() => { touched.current = false; fit(bounds, FIT_PAD); }} aria-label="Fit to view" title="Fit to view"><I n="fit" /></button>
      </div>

      {toast && <div className={`${s.g} ${s.pill} ${s.toast}`} role="status"><Check className={s.i} />{toast}</div>}
      <span hidden>{String(setView === null)}</span>
      </div>
      </div>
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

// The dock does one job at a time in one row: its tools, or Kairos's question, or the video's yes. The
// faces are keyed, so each swap mounts fresh and the stylesheet cross-fades it in at the same height.
function DockFace({ asking, video, onDone, channels, children }: { asking: boolean; video?: Proposal; onDone: () => void; channels?: ReactNode; children: ReactNode }) {
  const [busy, setBusy] = useState(false);
  const [why, setWhy] = useState(false);
  const run = (f: () => Promise<unknown>) => {
    setBusy(true);
    f().then(onDone).finally(() => setBusy(false));
  };
  if (channels) return <div key="channels" className={s.face} data-say="">{channels}</div>;
  if (asking)
    return (
      <div key="ask" className={s.face} data-say="">
        <span className={s.sayDot} aria-hidden />
        <span className={s.say}>Add a file?</span>
        <button type="button" className={s.quiet} onClick={() => void api.continueReplay()}>Skip</button>
      </div>
    );
  if (video && why)
    return (
      <div key="why" className={s.face} data-say="">
        <span className={s.sayDot} aria-hidden />
        {REJECT_REASONS.slice(0, 3).map((r) => <button key={r} type="button" className={s.quiet} disabled={busy} onClick={() => run(() => api.reject(video.id, r))}>{r}</button>)}
      </div>
    );
  if (video)
    return (
      <div key="ready" className={s.face} data-say="">
        <span className={s.sayDot} aria-hidden />
        <span className={s.say}>Video ready</span>
        <button type="button" className={s.quiet} disabled={busy} onClick={() => setWhy(true)} title="Rejecting is free">Reject</button>
        <button type="button" className={s.yes} disabled={busy} onClick={() => run(() => api.accept(video.id))} title={`Approve and post. ${video.priceCredits} credit, charged only on a yes.`}>Approve</button>
      </div>
    );
  return <div key="idle" className={s.face}>{children}</div>;
}

function Ghost({ row, w, open, onOpen, onClose, onAdd, onFiles }: { row: Row; w: number; open: boolean; onOpen: () => void; onClose: () => void; onAdd: (t: string) => void; onFiles: (f: FileList) => void }) {
  const [v, setV] = useState("");
  const [over, setOver] = useState(false);
  return (
    <label
      className={`${glass.glass} ${s.ghost}`}
      style={{ width: w }}
      data-over={over || undefined}
      data-ask={row.asking || undefined}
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
      {row.asking && !open && (
        <button type="button" className={s.skip} onClick={(e) => { e.preventDefault(); e.stopPropagation(); void api.continueReplay(); }}>Skip</button>
      )}
    </label>
  );
}

// The clip, large: it grows out of the tile to the middle of the screen over a dimmed canvas and plays with
// sound. Escape or a click outside puts it back. Rendered on the body, since the canvas itself is transformed.
export function Player({ src, poster, from, at, onClose, children }: { src: string; poster?: string; from: DOMRect; at: number; onClose: () => void; children?: ReactNode }) {
  const scrim = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [shape, setShape] = useState(9 / 16);
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || reduced()) return;
    const to = el.getBoundingClientRect();
    const dx = from.left + from.width / 2 - (to.left + to.width / 2), dy = from.top + from.height / 2 - (to.top + to.height / 2);
    el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${Math.max(0.2, from.height / to.height)})` }, { transform: "none" }], { duration: 180, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }); // open in under 200 ms (171)
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const close = useCallback(() => {
    const el = scrim.current;
    if (!el || reduced()) return onClose();
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "forwards" }).finished.then(onClose, onClose);
  }, [onClose]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); close(); } };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [close]);
  return createPortal(
    <div ref={scrim} className={s.playerScrim} role="dialog" aria-label="Video" onClick={(e) => { e.stopPropagation(); close(); }} onPointerDown={(e) => e.stopPropagation()}>
      <div className={s.playerCol} onClick={(e) => e.stopPropagation()}>
        <div ref={box} className={s.player} style={{ aspectRatio: String(shape) }}>
          <video
            src={src}
            poster={poster}
            autoPlay
            loop
            playsInline
            controls
            onLoadedMetadata={(e) => { const v = e.currentTarget; if (v.videoWidth && v.videoHeight) setShape(v.videoWidth / v.videoHeight); if (at) v.currentTime = at; }}
          />
        </div>
        {children && <div className={s.playerActs}>{children}</div>}
      </div>
    </div>,
    document.body,
  );
}

// One past clip in the Past grid: its poster upright, a play mark, and under it what it was about and when. It
// plays silently under the pointer and opens large, with sound, on a click.
function PastCard({ c }: { c: LibraryClip }) {
  const [big, setBig] = useState<DOMRect | null>(null);
  const clip = useRef<HTMLVideoElement>(null);
  return (
    <button
      type="button"
      className={s.pastCard}
      aria-label={`Play ${c.trend}`}
      onPointerDown={(e) => e.stopPropagation()}
      onMouseEnter={() => void clip.current?.play().catch(() => {})}
      onMouseLeave={() => { const v = clip.current; if (v) { v.pause(); v.currentTime = 0; } }}
      onClick={(e) => { e.stopPropagation(); clip.current?.pause(); setBig((clip.current ?? e.currentTarget).getBoundingClientRect()); }}
    >
      <span className={s.pastArt}>
        <video ref={clip} src={c.src} poster={c.poster} muted loop playsInline preload="none" />
        <I n="play" />
      </span>
      <span className={s.pastTrend}>{c.trend}</span>
      <span className={s.pastDate}>{shortDate(c.date)}</span>
      {big && <Player src={c.src} poster={c.poster} from={big} at={0} onClose={() => setBig(null)} />}
    </button>
  );
}

// The tile while its clip is being made: who is making it and for how long so far. The time is the real time
// since the tile appeared; the total is not known, so the bar claims no percentage.
// `step` is what Higgsfield is doing right now (167): it stands where "Generating" does.
function Making({ title, step }: { title: string; step?: string }) {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    const from = Date.now();
    const id = setInterval(() => setSec(Math.floor((Date.now() - from) / 1000)), 250);
    return () => clearInterval(id);
  }, []);
  return (
    <div className={`${s.v} ${s.thumb} ${s.making}`} title={title} data-making="">
      <img className={s.makingMark} src={LABEL.generation.brand?.src} alt="" />
      <span className={s.makingText}>{step ?? "Generating"} · {Math.floor(sec / 60)}:{String(sec % 60).padStart(2, "0")}</span>
      <div className={s.indet} aria-hidden><i /></div>
      {/* Fetched while it generates, so the finished clip shows at once, never a black wait (171). */}
      <video src={RUN_VIDEO.src} preload="auto" muted playsInline aria-hidden style={{ display: "none" }} />
    </div>
  );
}

function ReadyTile({ p, late, onDone }: { p: Proposal; late: number; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [big, setBig] = useState<{ from: DOMRect; at: number } | null>(null);
  const small = useRef<HTMLVideoElement>(null);
  // One clip plays at a time: the tile's rests while the large one is up.
  useEffect(() => {
    const v = small.current;
    if (!v) return;
    if (big) v.pause();
    else void v.play().catch(() => {});
  }, [big]);
  const v = Object.values(p.drafts).map((d) => d?.video).find(Boolean);
  const run = (f: () => Promise<unknown>) => {
    setBusy(true);
    f().then(onDone).finally(() => setBusy(false));
  };
  if (generating(p))
    return (
      <div className={s.ready}>
        <Making title={p.title} step={v?.label && v.label.length < 30 ? v.label : undefined} />
        <div className={s.br} style={{ visibility: "hidden" }} aria-hidden><span className={`${s.btn} ${s.q}`}>Reject</span></div>
      </div>
    );
  return (
    <div className={s.ready}>
      <div className={`${s.v} ${s.thumb} ${s.popIn}`}>
        <video ref={small} src={v?.url || RUN_VIDEO.src} poster={v?.url ? undefined : RUN_VIDEO.poster} muted loop playsInline autoPlay />
        <button type="button" className={s.playBtn} aria-label="Play large with sound" title="Play large with sound" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setBig({ from: e.currentTarget.parentElement!.getBoundingClientRect(), at: small.current?.currentTime ?? 0 }); }}>
          <I n="play" />
        </button>
        {big && (
          <Player src={v?.url || RUN_VIDEO.src} poster={v?.url ? undefined : RUN_VIDEO.poster} from={big.from} at={big.at} onClose={() => setBig(null)}>
            <button type="button" className={`${pill.pill} ${pill.white} ${s.pb}`} disabled={busy} onClick={() => { setBig(null); run(() => api.accept(p.id)); }}><I n="check" style={{ width: 14, height: 14 }} />Approve</button>
          </Player>
        )}
      </div>
      <div className={`${s.br} ${late ? s.lateIn : ""}`} style={late ? { animationDelay: `${late}ms` } : undefined}>
        {rejecting ? (
          <div className={s.reasons} style={{ flex: 1 }}>
            {REJECT_REASONS.slice(0, 3).map((r) => <button key={r} type="button" className={`${s.btn} ${s.q}`} disabled={busy} onClick={() => run(() => api.reject(p.id, r))}>{r}</button>)}
          </div>
        ) : (
          <>
            <button type="button" className={`${pill.pill} ${pill.glass} ${s.pb}`} disabled={busy} onClick={() => setRejecting(true)} title="Rejecting is free"><I n="close" style={{ width: 14, height: 14 }} />Reject</button>
            <button type="button" className={`${pill.pill} ${pill.white} ${s.pb}`} disabled={busy} onClick={() => run(() => api.accept(p.id))} title={`Approve and post. ${p.priceCredits} credit, charged only on a yes.`}><I n="check" style={{ width: 14, height: 14 }} />Approve</button>
          </>
        )}
      </div>
    </div>
  );
}

// The mock's own placeholder art for a clip that has no file yet (sample mode), in its quiet greys.
function Art() {
  // The round-6 mock's picture for a clip with no file yet: a notes page over a dusk field, a play button.
  return (
    <svg viewBox="0 0 176 224" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="k-sky" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stopColor="#33344A" /><stop offset=".5" stopColor="#6B6C86" /><stop offset=".85" stopColor="#B4B5C8" /><stop offset="1" stopColor="#DCDCE6" /></linearGradient>
        <radialGradient id="k-sun" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <linearGradient id="k-pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#EEEEF4" /></linearGradient>
      </defs>
      <rect width="176" height="224" fill="url(#k-sky)" />
      <circle cx="136" cy="160" r="84" fill="url(#k-sun)" />
      <path d="M0 178C36 162 68 188 104 174S152 160 176 170V224H0z" fill="#2A2B40" opacity=".55" />
      <path d="M0 196C40 182 74 206 112 194S158 182 176 190V224H0z" fill="#1B1C2C" opacity=".8" />
      <g transform="rotate(-6 88 92)">
        <rect x="40" y="36" width="96" height="108" rx="10" fill="url(#k-pg)" />
        <circle cx="54" cy="52" r="4" fill="#15162C" />
        <rect x="62" y="49" width="40" height="6" rx="3" fill="#15162C" />
        <rect x="50" y="66" width="76" height="4" rx="2" fill="#CDCEDC" />
        <rect x="50" y="76" width="60" height="4" rx="2" fill="#CDCEDC" />
        <rect x="50" y="90" width="76" height="26" rx="6" fill="#15162C" opacity=".07" />
        <g fill="#6E7191">
          <rect x="60" y="99" width="3" height="8" rx="1.5" /><rect x="68" y="95" width="3" height="16" rx="1.5" /><rect x="76" y="98" width="3" height="10" rx="1.5" /><rect x="84" y="94" width="3" height="18" rx="1.5" /><rect x="92" y="99" width="3" height="8" rx="1.5" /><rect x="100" y="96" width="3" height="14" rx="1.5" /><rect x="108" y="99" width="3" height="8" rx="1.5" />
        </g>
        <rect x="50" y="126" width="48" height="4" rx="2" fill="#CDCEDC" />
      </g>
      <rect x="16" y="196" width="72" height="6" rx="3" fill="#fff" />
      <rect x="16" y="208" width="44" height="4" rx="2" fill="#fff" fillOpacity=".6" />
      <circle cx="88" cy="112" r="20" fill="#fff" fillOpacity=".94" />
      <path d="M83 104v16l13-8z" fill="#15162C" />
    </svg>
  );
}

// What Keenable is doing, live: its last four calls, newest on top. The panel keeps one size; a new line
// moves the whole strip down by one, in under the header, and the oldest leaves under the foot.
// Stop 6, the decision card: what happened, the score and its three reasons, the verdict, the angle, and
// where it would go. In Review it waits for "Make a video" or "Skip"; in Autopilot it has no buttons.
function DecisionCard({ e, answered, at, channels, onDecide, folded }: {
  e: ActivityEvent; answered: boolean; at: { x: number; y: number }; channels: { c: Channel; full: boolean }[]; onDecide: (make: boolean) => void; folded: boolean;
}) {
  const make = e.verdict === "make";
  const going = channels.filter((x) => !x.full).map((x) => chLabel(x.c));
  const later = channels.filter((x) => x.full).map((x) => chLabel(x.c));
  return (
    <div className={`${glass.glass} ${s.decision}`} style={{ left: at.x, top: at.y, width: 248, maxWidth: "none" }} data-ui data-card data-verdict={e.verdict} data-folded={folded || undefined} onPointerDown={(ev) => ev.stopPropagation()}>
      <div className={s.dLine}>
        {e.mark && e.mark !== "file" && e.mark !== "globe" ? <img src={`/brand/${e.mark}.svg`} width={14} height={14} alt="" /> : <I n="globe" style={{ width: 14, height: 14 }} />}
        <span className={s.dEvent}>{e.event ?? e.note}</span>
        <span className={s.tm}>{hm(e.at)}</span>
      </div>
      <div className={s.dLine}>
        <b className={s.dScore}>{e.score}</b>
        {(e.reasons ?? []).map((r) => (
          <span key={r.text} className={s.dReason} data-ok={r.ok || undefined}>{r.ok ? <Check className={s.i} /> : <X className={s.i} />}{r.text}</span>
        ))}
      </div>
      <div className={s.dVerdict}>{make ? (e.auto || answered ? "Making a video" : "Make a video?") : "Not worth a video"}</div>
      {make && e.angle && <div className={s.dAngle}>Angle: {e.angle}</div>}
      {make && channels.length > 0 && (
        <div className={s.dAngle}>To {going.join(", ") || "no channel this week"}{later.length ? ` · ${later.join(", ")} next week` : ""}</div>
      )}
      {make && !e.auto && !answered && (
        <div className={s.dActs}>
          <button type="button" className={`${pill.pill} ${pill.white} ${s.pb}`} onClick={() => onDecide(true)}>Make a video</button>
          <button type="button" className={`${s.btn} ${s.q}`} onClick={() => onDecide(false)}>Skip</button>
        </div>
      )}
    </div>
  );
}

// The found trend's question, asked where every question is asked: what was found, its score and why, the angle,
// where it would go, then Make a video or Skip.
function MakeAsk({ e, channels, onDecide }: { e: ActivityEvent; channels: { c: Channel; full: boolean }[]; onDecide: (make: boolean) => void }) {
  const [busy, setBusy] = useState(false);
  const going = channels.filter((x) => !x.full).map((x) => chLabel(x.c));
  const later = channels.filter((x) => x.full).map((x) => chLabel(x.c));
  const answer = (make: boolean) => { setBusy(true); onDecide(make); };
  return (
    <div className={`${glass.glass} ${s.askCard}`} data-wide="" role="dialog" aria-label="Make a video?" data-ui onPointerDown={(ev) => ev.stopPropagation()}>
      <b className={s.askTitle}>Make a video?</b>
      <div className={s.askEvent}>{e.event ?? e.note}</div>
      <div className={s.askWhy}>
        <b>{e.score}</b>
        {(e.reasons ?? []).map((r) => <span key={r.text} data-ok={r.ok || undefined}>{r.ok ? <Check className={s.i} /> : <X className={s.i} />}{r.text}</span>)}
      </div>
      {e.angle && <div className={s.askNote}>Angle: {e.angle}</div>}
      {channels.length > 0 && <div className={s.askNote}>To {going.join(", ") || "no channel this week"}{later.length ? ` · ${later.join(", ")} next week` : ""}</div>}
      <div className={s.askActs}>
        <button type="button" className={s.quiet} disabled={busy} onClick={() => answer(false)}>Skip</button>
        <button type="button" className={s.askStart} disabled={busy} onClick={() => answer(true)}>Make a video</button>
      </div>
    </div>
  );
}

// The finished video's question, in the same card: post it or not. A no asks why, once, in the same place.
function PostAsk({ p, onDone }: { p: Proposal; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [why, setWhy] = useState(false);
  const run = (f: () => Promise<unknown>) => { setBusy(true); f().then(onDone).finally(() => setBusy(false)); };
  return (
    <div className={`${glass.glass} ${s.askCard}`} role="dialog" aria-label="Post this video?" data-ui onPointerDown={(ev) => ev.stopPropagation()}>
      <b className={s.askTitle}>{why ? "Why not?" : "Post this video?"}</b>
      {!why && <div className={s.askNote}>{p.title}</div>}
      {why ? (
        <div className={s.askReasons}>
          {REJECT_REASONS.slice(0, 3).map((r) => <button key={r} type="button" className={s.quiet} disabled={busy} onClick={() => run(() => api.reject(p.id, r))}>{r}</button>)}
        </div>
      ) : (
        <div className={s.askActs}>
          <button type="button" className={s.quiet} disabled={busy} onClick={() => setWhy(true)} title="Rejecting is free">Reject</button>
          <button type="button" className={s.askStart} disabled={busy} onClick={() => run(() => api.accept(p.id))} title={`Approve and post. ${p.priceCredits} credit, charged through CREEM only on a yes.`}>Approve</button>
        </div>
      )}
    </div>
  );
}

// "How often should Kairos post?" (stop 1b, 141): a small card right after the website. One row per channel:
// an on/off switch and a weekly number, 1-7. Nothing starts before Start; Enter is Start, Esc starts with the
// defaults (LinkedIn 3, Instagram 1). Picking a channel connects it (the sample's account is made up).
// Card 2, "Any files to add?": a drop area and the files taken in so far; Done or Skip starts the crawl (149).
function FilesAsk({ drops, onFiles, onChoose }: { drops: CanvasData["drops"]; onFiles: (f: FileList) => void; onChoose: () => void }) {
  const [over, setOver] = useState(false);
  const files = drops.filter((d) => d.kind !== "note");
  return (
    <div className={`${glass.glass} ${s.askCard}`} style={{ position: "fixed" }} role="dialog" aria-label="Any files to add?" data-ui onPointerDown={(e) => e.stopPropagation()}>
      <b className={s.askTitle}>Any files to add?</b>
      <div
        className={s.dropArea}
        data-over={over || undefined}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files); }}
      >
        Drop .md files here <button type="button" className={s.quiet} onClick={onChoose}>Choose files</button>
      </div>
      {files.length > 0 && <div className={s.fileChips}>{files.map((d) => <span key={d.id} className={s.fileChip}><I n="fileplus" />{d.name}</span>)}</div>}
      <div className={s.askActs}>
        <button type="button" className={s.quiet} onClick={() => void api.continueReplay()}>Skip</button>
        <button type="button" className={s.askStart} onClick={() => void api.continueReplay()}>Done</button>
      </div>
    </div>
  );
}

function ChannelsAsk({ data, picking, onPicked }: { data: CanvasData; picking: boolean; onPicked: () => void }) {
  const [pick, setPick] = useState<Partial<Record<Channel, number>>>(() => (picking ? Object.fromEntries((data.mode?.channels ?? []).filter((c) => PLAN_CHANNELS.includes(c)).map((c) => [c, data.mode?.cadence?.[c] ?? 1])) : { ...PLAN_DEFAULT }));
  const [busy, setBusy] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const picked = PLAN_CHANNELS.filter((c) => pick[c]);
  const step = (c: Channel, by: number) => setPick((p) => ({ ...p, [c]: Math.max(1, Math.min(7, (p[c] ?? 1) + by)) }));
  const start = (plan: Partial<Record<Channel, number>>) => {
    const list = PLAN_CHANNELS.filter((c) => plan[c]);
    if (!list.length || busy) return;
    setBusy(true);
    // The card shrinks into the Company stack, where its answer turns up as the plan row.
    const el = card.current, field = document.querySelector("[data-field]");
    if (el && field && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const a = el.getBoundingClientRect(), to = field.getBoundingClientRect();
      const dx = to.left + to.width / 2 - (a.left + a.width / 2), dy = to.bottom + to.height / 2 - (a.top + a.height / 2);
      el.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) scale(${Math.max(0.2, to.width / a.width)}, ${Math.max(0.12, to.height / a.height)})`, opacity: 0 }], { duration: 280, easing: "cubic-bezier(0.77, 0, 0.175, 1)", fill: "forwards" });
    }
    void api.pickChannels(list.map((c) => ({ channel: c, perWeek: plan[c] ?? 1 }))).then(onPicked).finally(() => setBusy(false));
  };
  const go = useRef(start);
  go.current = start;
  const now = useRef(pick);
  now.current = pick;
  useEffect(() => {
    // Enter starts with what is set; Escape keeps the defaults and starts.
    const key = (e: KeyboardEvent) => {
      if (e.key === "Enter") { e.preventDefault(); go.current(now.current); }
      else if (e.key === "Escape") { e.preventDefault(); go.current({ ...PLAN_DEFAULT }); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <div ref={card} className={`${glass.glass} ${s.askCard}`} role="dialog" aria-label="How often should Kairos post?" data-ui>
      <b className={s.askTitle}>How often should Kairos post?</b>
      {PLAN_CHANNELS.map((c) => {
        const on = !!pick[c];
        return (
          <div key={c} className={s.askRow} data-off={on ? undefined : ""}>
            <ChannelMark c={c} />
            <span className={s.askName}>{chLabel(c)}</span>
            {on && (
              <span className={s.stepper}>
                <button type="button" aria-label={`Fewer ${chLabel(c)} posts`} disabled={(pick[c] ?? 1) <= 1} onClick={() => step(c, -1)}>−</button>
                <b>{pick[c]}</b>
                <button type="button" aria-label={`More ${chLabel(c)} posts`} disabled={(pick[c] ?? 1) >= 7} onClick={() => step(c, 1)}>+</button>
                <small>per week</small>
              </span>
            )}
            <button type="button" role="switch" aria-checked={on} aria-label={`Post to ${chLabel(c)}`} className={s.sw} onClick={() => setPick((p) => ({ ...p, [c]: on ? undefined : PLAN_DEFAULT[c] ?? 1 }))}><i /></button>
          </div>
        );
      })}
      <button type="button" className={s.askStart} disabled={!picked.length || busy} onClick={() => start(pick)}>Start</button>
    </div>
  );
}

// The presenter's controls, out of the way in a corner: the events the demo needs, and step mode.
function SimMenu({ step, onStep, onRestart }: { step: boolean; onStep: (on: boolean) => void; onRestart: () => void }) {
  const [open, setOpen] = useState(false);
  const item = (label: string, key: string, run: () => void) => (
    <button type="button" className={menu.row} onClick={() => { run(); setOpen(false); }}><span className={menu.label}>{label}</span><span className={menu.value}>{key}</span></button>
  );
  return (
    <div className={s.sim} data-ui>
      <button type="button" className={s.ib} aria-label="Simulate" title="Simulate (presenter)" aria-expanded={open} onClick={() => setOpen((o) => !o)}><Zap className={s.i} /></button>
      {open && (
        <div className={`${glass.glass} ${menu.menu} ${s.simMenu}`}>
          {item("Something happens", "E", () => void api.simulate("event"))}
          {item("Next step", "→", () => void api.simulate("next"))}
          {item("Restart", "R", onRestart)}
          {item(step ? "Step mode: on" : "Step mode: off", "", () => onStep(!step))}
        </div>
      )}
    </div>
  );
}

// REFERENCE, under the Generation tile: the video Keenable found to make the new one from. Its platform's
// mark, handle and link only: the clip is never downloaded or shown as a still (163).
const REF_H = 92;
function RefNode({ at, found }: { at: { x: number; y: number; w: number }; found?: ActivityEvent }) {
  const link = found?.sourceUrl?.replace(/^https?:\/\/(www\.)?/, "");
  return (
    <div className={glass.glass} data-ui data-empty={found ? undefined : ""} style={{ position: "absolute", left: at.x, top: at.y, width: at.w, height: REF_H, padding: "10px 12px", display: "flex", flexDirection: "column", gap: 6, opacity: found ? 1 : 0.5, transition: "opacity 200ms" }}>
      <div className={eyebrow.eyebrow}>Reference</div>
      {found && link ? (
        <a href={found.sourceUrl} target="_blank" rel="noreferrer" title={found.sourceUrl} style={{ display: "flex", flexDirection: "column", gap: 3, color: "inherit", textDecoration: "none", minWidth: 0 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 500 }}><img src="/brand/tiktok.svg" width={14} height={14} alt="TikTok" />{found.action}</span>
          <span style={{ fontFamily: "var(--font-mono, ui-monospace, monospace)", fontSize: 10, lineHeight: 1.35, opacity: 0.7, wordBreak: "break-all" }}>{link}</span>
        </a>
      ) : (
        <span style={{ fontSize: 11, opacity: 0.6 }}>Found when a trend passes 80</span>
      )}
    </div>
  );
}

// "Trending in your market": the three trends the Monitors watch, hottest first, each with one heat bar
// against the tick where Kairos makes a video, and one word for where it is going (128).
function Patterns({ at, watches }: { at: { x: number; y: number; w: number }; watches: Watch[] }) {
  const top = watches.filter((w) => w.on && w.heat !== undefined);
  return (
    <div className={`${glass.glass} ${s.patterns}`} style={{ position: "absolute", left: at.x, top: at.y, width: at.w, height: PAT_H }} data-empty={top.length ? undefined : ""} data-ui>
      <div className={s.patHead}><b>Trending in your market</b><span className={s.patSub}>{top.some((w) => w.heat! >= THRESHOLD.propose) ? "Over 80: making a video" : "Kairos makes a video when one gets hot enough"}</span></div>
      <TrendRows watches={watches} />
    </div>
  );
}

// The trend rows on their own, so the Monitors page shows the same three bars as the canvas (168).
export function TrendRows({ watches, made }: { watches: Watch[]; made?: boolean }) {
  const top = watches.filter((w) => w.on && w.heat !== undefined).sort((a, b) => b.heat! - a.heat!).slice(0, 3);
  return <>{top.map((w, i) => <TrendRow key={w.id} w={w} i={i} made={made} />)}</>;
}

// One trend: its live number beside the bar, so the room sees it count up and pass 80 (171). At the crossing
// the number becomes a black pill, the tick says "over 80" and the row is swept once.
function TrendRow({ w, i, made }: { w: Watch; i: number; made?: boolean }) {
  const heat = Math.round(Math.max(0, Math.min(100, w.heat!)));
  const hot = heat >= THRESHOLD.propose;
  const word = hot ? (made ? "Video made" : "Hot · video") : i === 0 ? "Heating up" : heat >= 30 ? "Warm" : "Cooling"; // one row heats up at a time (161)
  const row = useRef<HTMLDivElement>(null);
  const was = useRef(hot);
  useEffect(() => {
    if (hot && !was.current && row.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      row.current.animate([{ backgroundColor: "color-mix(in srgb, var(--ink) 9%, transparent)" }, { backgroundColor: "transparent" }], { duration: 400, easing: "ease-out" });
    was.current = hot;
  }, [hot]);
  return (
    <div ref={row} className={s.patRow} data-hot={hot || undefined} data-word={word} style={{ gridTemplateColumns: "20px minmax(0, 1fr) 120px 36px 88px" }}>
      <SourceMark w={w} size={18} />
      <span className={s.patText}><span className={s.patTitle}>{w.trend ?? w.label}</span>{w.evidence && <small>{w.evidence}</small>}</span>
      <span className={s.patBar} title={i === 0 ? "the tick is where Kairos makes a video" : undefined}>
        <i style={{ clipPath: `inset(0 ${100 - heat}% 0 0 round 3px)` }} />
        <b style={{ left: `${THRESHOLD.propose}%` }}>{i === 0 && <em>{hot ? "over 80" : "video"}</em>}</b>
      </span>
      <span style={{ justifySelf: "end", fontSize: 12, fontVariantNumeric: "tabular-nums", ...(hot ? { fontWeight: 700, color: "var(--on-acc, #fff)", background: "var(--ink)", borderRadius: 10, padding: "1px 7px" } : { opacity: 0.6 }) }}>{heat}</span>
      <span className={s.patWord}>{word}</span>
    </div>
  );
}

function Feed({ events, at, watches, working, company }: { events: ActivityEvent[]; at: { x: number; y: number; w: number }; watches: Watch[]; working: boolean; company: Company }) {
  // Research is the crawl: from the first Keenable call until the Monitors are set up, the panel streams fast.
  // The panel is research only (137): it streams from the first call until every call has its answer, then
  // rests on what it read; Monitor checks live in the Monitor rows.
  const calls = events.filter((e) => e.kind === "research_search" || e.kind === "research_fetch");
  const answered = new Set(events.filter((e) => e.kind === "finding").map((e) => e.findingId));
  // One panel, one look (166): a finished crawl stays finished and still, through later events and reloads.
  const saved = `feedrun-${hostOf(company.url)}`;
  const kept = useMemo(() => {
    try {
      const x = JSON.parse(sessionStorage.getItem(saved) ?? "null") as { lines: CrawlLine[]; pages: number; searches: number; sites: string[] } | null;
      return x;
    } catch {
      return null;
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [ended, setEnded] = useState(!!kept);
  const done = ended || (calls.length > 0 && calls.every((e) => answered.has(e.findingId)));
  const crawling = calls.length > 0 && !done;
  const [crawl, setCrawl] = useState<CrawlLine[]>(kept?.lines ?? []);
  const [count, setCount] = useState({ pages: kept?.pages ?? 0, searches: kept?.searches ?? 0, sites: new Set<string>(kept?.sites ?? []) });
  useEffect(() => {
    if (!done || ended) return;
    setEnded(true);
    try {
      sessionStorage.setItem(saved, JSON.stringify({ lines: crawl, pages: count.pages, searches: count.searches, sites: [...count.sites] }));
    } catch {
      /* private mode */
    }
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!crawling || !company.url) return;
    const host = hostOf(company.url);
    const topics = [company.sells, company.audience].filter(Boolean).map((x) => x.replace(/^(an?|the)\s+/i, "").split(/\s+/).slice(0, 3).join(" ").toLowerCase());
    const pool = crawlPool(host, company.competitors ?? [], topics);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0, t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const n = reduced ? 1 : burst(i);
      const ls = Array.from({ length: n }, (_, k) => ({ ...pool[(i + k) % pool.length], id: i + k, at: Date.now() + k }));
      setCrawl((c) => [...ls.reverse(), ...c].slice(0, FEED_ROWS + FEED_SPARE));
      // Each line stands for a few pages read in parallel, so the counter spins in steps of 1-4.
      setCount((c) => ({
        pages: c.pages + ls.filter((l) => l.method === "Fetch").reduce((a, l) => a + 1 + (l.id % 4), 0),
        searches: c.searches + ls.filter((l) => l.method === "Search").length,
        sites: ls.reduce((set, l) => (l.method === "Fetch" ? new Set(set).add(l.target.split("/")[0]) : set), c.sites),
      }));
      i += n;
      t = setTimeout(tick, nextGap(i, reduced));
    };
    t = setTimeout(tick, 0);
    return () => clearTimeout(t);
  }, [crawling, company.url]); // eslint-disable-line react-hooks/exhaustive-deps
  const real = events.filter((e) => e.agent === "Keenable" && e.kind === "finding").slice(-(FEED_ROWS + 1)).reverse();
  const last = crawl.length ? crawl.map((l) => ({ id: `c${l.id}`, at: new Date(l.at).toISOString(), method: l.method, link: l.target, result: l.result, sourceUrl: l.method === "Fetch" ? l.target : undefined, watchId: undefined as string | undefined })) : real.map((e) => ({ ...e, link: undefined as string | undefined }));
  const markOf = (link: string) => (/ycombinator/.test(link) ? "/brand/hackernews.svg" : /reddit/.test(link) ? "/brand/reddit.svg" : null);
  const strip = useRef<HTMLDivElement>(null);
  const top = last[0]?.id;
  const was = useRef<string | undefined>(undefined);
  // The strip moves as one piece: new lines join above the window and the whole strip glides down after them at
  // an even pace, however many arrive at once. `off` is how far it still has to travel.
  const off = useRef(0);
  const raf = useRef(0);
  useLayoutEffect(() => {
    const el = strip.current, before = was.current;
    was.current = top;
    if (!el || !top || before === undefined || before === top || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const at = last.findIndex((x) => x.id === before);
    const added = at < 0 ? 1 : at;
    off.current = Math.max(off.current - added * FEED_STEP, -FEED_SPARE * FEED_STEP);
    el.style.translate = `0 ${off.current}px`;
    if (raf.current) return;
    let then = performance.now();
    const glide = (t: number) => {
      const dt = Math.min(64, t - then);
      then = t;
      off.current *= Math.exp(-dt / 110);
      if (off.current > -0.3) off.current = 0;
      el.style.translate = `0 ${off.current}px`;
      raf.current = off.current ? requestAnimationFrame(glide) : 0;
    };
    raf.current = requestAnimationFrame(glide);
  }, [top]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  if (!last.length) return null;
  const icon = (m?: string) => (m === "Monitor" ? "radar" : m === "Fetch" ? "download" : "search");
  return (
    <div className={`${glass.glass} ${s.feed}`} style={{ transform: `translate(${at.x}px, ${at.y}px)`, width: at.w }} data-ui>
      <div className={menu.head}>
        <span className={s.feedHead}><img src="/brand/keenable.png" width={16} height={16} alt="" />Keenable, live<span className={s.pulse} data-working={(crawling && working) || undefined} data-still={done || undefined} /></span>
        <span className={menu.counter}>{done && count.pages ? `crawl done · ${count.pages} pages · ${count.searches} searches · ${count.sites.size} sites` : count.pages ? `${count.pages} pages · ${count.searches} searches · ${count.sites.size} sites${crawling ? " · 12 in parallel" : ""}` : `last ${Math.min(last.length, FEED_ROWS)}`}</span>
      </div>
      <div className={s.feedList} style={{ height: FEED_ROWS * FEED_STEP - 2 }}>
        <div ref={strip} className={s.feedStrip}>
          {last.map((e) => {
            const w = e.watchId ? watches.find((x) => x.id === e.watchId) : undefined;
            return (
              <div key={e.id} className={`${menu.row} ${s.feedRow}`}>
                <span className={s.tm}>{hms(e.at)}</span>
                <span className={menu.icon}><I n={icon(e.method)} /></span>
                {w ? <SourceMark w={w} size={16} /> : e.link && markOf(e.link) ? <img src={markOf(e.link)!} width={16} height={16} alt="" /> : e.sourceUrl ? <I n="globe" /> : <I n="search" />}
                {e.link ? <span className={menu.label}><span className={s.link}>{e.link}</span> <span className={s.linkRes}>{e.result}</span></span> : <span className={menu.label}>{e.result}</span>}
                <span className={menu.value}>{e.method}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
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
