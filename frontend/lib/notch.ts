// What the macOS notch shows, derived from the same data the canvas draws (no second source of truth), and
// what the notch may ask the canvas to do. Deterministic; the in-memory store and routes live in
// app/api/notch/ and lib/notch-store.ts. Contract: frontend/README.md "Notch".
import { CHANNELS, THRESHOLD, type ActivityEvent, type Company, type Knowledge, type Mode, type Proposal, type Trend, type Watch } from "./api";
import { brief } from "./brief";

export type NotchPhase = "idle" | "research" | "ask_context" | "monitors" | "watching" | "decision" | "generating" | "ready" | "posted";
export type NotchState = {
  phase: NotchPhase;
  headline: string;
  subline: string;
  company: { name: string; domain: string; logoUrl: string | null } | null;
  sources: { name: string; logoUrl: string | null }[];
  counter: number;
  reason: { event: string; score: number; threshold: number; angle: string } | null;
  video: { id: string; thumbUrl: string | null; durationSec: number | null } | null;
  channels: { name: string; state: "waiting" | "posted" }[];
  mode: "review" | "autopilot";
  seq: number;
};
export type NotchInput = { company: Company; watches: Watch[]; trends: Trend[]; proposals: Proposal[]; activity: ActivityEvent[]; knowledge: Knowledge[]; mode: Mode | null };
export type NotchCommand =
  | { kind: "approve"; videoId: string }
  | { kind: "reject"; videoId: string; reason?: string }
  | { kind: "context"; name: string; text: string }
  | { kind: "start"; url: string }
  | { kind: "continue" };
export type NotchAction = { do: "accept"; id: string } | { do: "reject"; id: string; reason: string } | { do: "drop"; name: string; detail?: string } | { do: "start"; url: string } | { do: "continue" };

const domainOf = (u: string) => u.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
// Only marks bundled with the app (public/brand/); anything else has none rather than a guessed URL.
const MARKS: Record<string, string> = { "creem.io": "/brand/creem.svg", "keenable.ai": "/brand/keenable.png", "notion.com": "/brand/notion.svg", "reddit.com": "/brand/reddit.svg", "news.ycombinator.com": "/brand/hackernews.svg" };
const markFor = (u: string) => {
  const d = domainOf(u);
  return Object.entries(MARKS).find(([k]) => d === k || d.endsWith(`.${k}`))?.[1] ?? null;
};
const hm = (iso: string) => new Date(iso).toTimeString().slice(0, 5);
const generating = (p: Proposal) => Object.values(p.drafts).some((d) => d?.video?.state === "rendering");
const POSTED: Proposal["status"][] = ["accepted", "published"];

export function notchState(d: NotchInput | null, seq: number): NotchState {
  const empty: NotchState = { phase: "idle", headline: "Paste your website to start", subline: "", company: null, sources: [], counter: 0, reason: null, video: null, channels: [], mode: "review", seq };
  if (!d) return empty;
  const domain = domainOf(d.company.url);
  const keen = d.activity.filter((e) => e.agent === "Keenable");
  const answered = new Set(keen.filter((e) => e.kind === "finding").map((e) => e.findingId));
  const open = keen.filter((e) => (e.kind === "research_search" || e.kind === "research_fetch") && !answered.has(e.findingId));
  const watches = d.watches.filter((w) => w.on);
  const checked = new Set(keen.filter((e) => e.kind === "monitor_checked" || e.kind === "monitor_fired").map((e) => e.watchId));
  const lastCheck = [...keen].reverse().find((e) => e.kind === "monitor_checked" || e.kind === "monitor_fired");
  const draft = d.proposals.find((p) => p.status === "draft");
  const posted = [...d.proposals].filter((p) => POSTED.includes(p.status)).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  const hot = d.trends.find((t) => t.status === "proposed" && t.score >= THRESHOLD.propose && !d.proposals.some((p) => p.trendId === t.id));
  const lead = (draft && d.trends.find((t) => t.id === draft.trendId)) || hot || (posted && d.trends.find((t) => t.id === posted.trendId));
  const findings = d.knowledge.filter((k) => k.kind === "finding");
  const newest = findings[findings.length - 1];
  const postedOn = new Set((posted?.published ?? []).map((x) => x.channel));

  const s: NotchState = {
    ...empty,
    company: { name: d.company.name, domain, logoUrl: markFor(d.company.url) },
    sources: watches.map((w) => ({ name: w.label, logoUrl: w.kind === "site" ? markFor(w.target) : null })),
    reason: lead ? { event: lead.title, score: lead.score, threshold: THRESHOLD.propose, angle: lead.why ?? "" } : null,
    video: draft && !generating(draft) ? { id: draft.id, thumbUrl: null, durationSec: null } : null,
    channels: (d.mode?.channels ?? []).map((c) => ({ name: CHANNELS.find((x) => x.id === c)?.label ?? c, state: postedOn.has(c) ? "posted" : "waiting" })),
    mode: d.mode?.mode === "autopilot" ? "autopilot" : "review",
  };
  if (draft && generating(draft)) return { ...s, phase: "generating", headline: draft.title, subline: "Making the video", counter: draft.score };
  if (draft) return { ...s, phase: "ready", headline: draft.title, subline: "Video ready · approve or reject", counter: draft.score };
  if (hot) return { ...s, phase: "decision", headline: hot.title, subline: `Score ${hot.score} · starting a video`, counter: hot.score };
  const ask = [...d.activity].reverse().find((e) => e.kind === "ask_opened" || e.kind === "ask_resolved");
  if (ask?.kind === "ask_opened") return { ...s, phase: "ask_context", headline: "Any file to add?", subline: "Drop a brand file, or skip", counter: findings.length };
  if (open.length) return { ...s, phase: "research", headline: newest ? `${brief(newest.text)}.` : `Reading ${domain}`, subline: `Keenable is reading ${open[open.length - 1].note}`, counter: answered.size };
  if (posted) return { ...s, phase: "posted", headline: postedOn.size ? `Posted to ${[...postedOn].map((c) => CHANNELS.find((x) => x.id === c)?.label ?? c).join(", ")}` : "Approved · posting", subline: posted.title, counter: postedOn.size };
  if (watches.some((w) => !checked.has(w.id))) return { ...s, phase: "monitors", headline: `Setting up ${watches.length} ${watches.length === 1 ? "monitor" : "monitors"}`, subline: watches[watches.length - 1].label, counter: watches.length };
  if (watches.length) return { ...s, phase: "watching", headline: `Watching ${watches.length} ${watches.length === 1 ? "thing" : "things"} for ${d.company.name}`, subline: lastCheck ? `last check ${hm(lastCheck.at)} · nothing new` : "", counter: watches.length };
  if (answered.size) return { ...s, phase: "monitors", headline: "Setting up monitors", subline: `from ${findings.length} insights`, counter: 0 };
  return { ...s, phase: "research", headline: `Reading ${domain}`, subline: "Keenable is starting", counter: 0 };
}

// What a notch command does on the canvas, or null when it no longer applies (the video was decided).
export function applyCommand(c: NotchCommand, proposals: Proposal[]): NotchAction | null {
  if (c.kind === "start") return { do: "start", url: c.url };
  if (c.kind === "continue") return { do: "continue" };
  if (c.kind === "context") return { do: "drop", name: c.name, detail: c.text.split("\n").find((l) => l.trim())?.replace(/^#+\s*/, "").slice(0, 120) };
  const p = proposals.find((x) => x.id === c.videoId && x.status === "draft");
  if (!p) return null;
  return c.kind === "approve" ? { do: "accept", id: p.id } : { do: "reject", id: p.id, reason: c.reason ?? "Not for us" };
}
