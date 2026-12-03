// What the macOS notch shows, derived from the same data the canvas draws (no second source of truth), and
// what the notch may ask the canvas to do. Deterministic; the in-memory store and routes live in
// app/api/notch/ and lib/notch-store.ts. Contract: frontend/README.md "Notch".
import { CHANNELS, THRESHOLD, usedThisWeek, type ActivityEvent, type Channel, type Company, type Knowledge, type Mode, type Proposal, type Trend, type Watch } from "./api";
import { brief } from "./brief";

export type NotchPhase = "idle" | "ask_channels" | "research" | "ask_context" | "monitors" | "watching" | "decision" | "generating" | "ready" | "posted";
export type NotchState = {
  phase: NotchPhase;
  headline: string;
  subline: string;
  company: { name: string; domain: string; logoUrl: string | null } | null;
  sources: { name: string; logoUrl: string | null }[];
  counter: number;
  // The decision (stop 6): awaiting = Review waits for Make a video / Skip; reasons as on the canvas card.
  reason: { eventId: string; event: string; score: number; threshold: number; angle: string; reasons: { text: string; ok: boolean }[]; awaiting: boolean } | null;
  video: { id: string; thumbUrl: string | null; durationSec: number | null } | null;
  channels: { id: Channel; name: string; picked: boolean; perWeek: number; usedThisWeek: number; state: "waiting" | "posted" | "off" | "next_week" }[];
  mode: "review" | "autopilot";
  seq: number;
};
export type NotchInput = { company: Company; watches: Watch[]; trends: Trend[]; proposals: Proposal[]; activity: ActivityEvent[]; knowledge: Knowledge[]; mode: Mode | null };
export type NotchCommand =
  | { kind: "approve"; videoId: string }
  | { kind: "reject"; videoId: string; reason?: string }
  | { kind: "context"; name: string; text: string }
  | { kind: "start"; url: string }
  | { kind: "continue" }
  | { kind: "make"; eventId?: string }
  | { kind: "skip"; eventId?: string }
  | { kind: "simulate"; what: "event" | "minor" | "next" | "restart" }
  | { kind: "mode"; mode: "review" | "autopilot" }
  | { kind: "channels"; picked: { channel: Channel; perWeek: number }[] }
  | { kind: "takedown"; videoId: string };
export type NotchAction = { do: "accept"; id: string } | { do: "reject"; id: string; reason: string } | { do: "drop"; name: string; detail?: string } | { do: "start"; url: string } | { do: "continue" }
  | { do: "decide"; make: boolean; eventId?: string } | { do: "simulate"; what: "event" | "minor" | "next" | "restart" }
  | { do: "mode"; mode: "approve" | "autopilot" } | { do: "channels"; picked: { channel: Channel; perWeek: number }[] } | { do: "takedown"; id: string };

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

const PICKABLE: Channel[] = ["linkedin", "instagram"]; // LinkedIn and Instagram only (team, 2026-12-03)
const label = (c: Channel) => (CHANNELS.find((x) => x.id === c)?.label ?? c).replace(/ Reels?$/, "");
const POSTED_FOR_MS = 15000; // "posted" is the notch's news for a while, then it is calm again

export function notchState(d: NotchInput | null, seq: number, now = Date.now()): NotchState {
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
  const findings = d.knowledge.filter((k) => k.kind === "finding");
  const newest = findings[findings.length - 1];
  const postedOn = new Set((posted?.published ?? []).map((x) => x.channel));
  const picked = new Set(d.mode?.channels ?? []);
  const askOpen = (note: string) => [...d.activity].reverse().find((e) => (e.kind === "ask_opened" || e.kind === "ask_resolved") && e.note === note)?.kind === "ask_opened";
  // The decision still open: the last one over the threshold that no decision_resolved answered yet.
  const opened = [...d.activity].reverse().find((e) => e.kind === "decision_opened");
  const resolved = new Set(d.activity.filter((e) => e.kind === "decision_resolved").map((e) => e.findingId));
  const decision = opened && opened.verdict === "make" && !resolved.has(opened.id) ? opened : null;
  const lastPost = [...d.activity].reverse().find((e) => e.agent === "Publisher" && /^Posted on /.test(e.action));
  const trendOf = (id?: string) => d.trends.find((t) => t.id === id);

  const s: NotchState = {
    ...empty,
    company: { name: d.company.name, domain, logoUrl: markFor(d.company.url) },
    sources: watches.map((w) => ({ name: w.label, logoUrl: w.kind === "site" ? markFor(w.target) : null })),
    reason: decision
      ? { eventId: decision.id, event: decision.event ?? decision.note, score: decision.score ?? 0, threshold: THRESHOLD.propose, angle: decision.angle ?? "", reasons: decision.reasons ?? [], awaiting: !decision.auto }
      : null,
    video: draft && !generating(draft) ? { id: draft.id, thumbUrl: null, durationSec: null } : null,
    channels: PICKABLE.map((c) => {
      const perWeek = d.mode?.cadence?.[c] ?? 1;
      const used = usedThisWeek(d.proposals, c, now);
      return { id: c, name: label(c), picked: picked.has(c), perWeek, usedThisWeek: used, state: postedOn.has(c) ? "posted" : !picked.has(c) ? "off" : used >= perWeek ? "next_week" : "waiting" };
    }),
    mode: d.mode?.mode === "autopilot" ? "autopilot" : "review",
  };
  if (askOpen("channels")) return { ...s, phase: "ask_channels", headline: "Where should videos go?", subline: "Pick one or more", counter: picked.size };
  if (draft && generating(draft)) return { ...s, phase: "generating", headline: draft.title, subline: "Higgsfield is making the video", counter: draft.score };
  if (draft) return { ...s, phase: "ready", headline: draft.title, subline: s.mode === "autopilot" ? "Video ready · posting" : "Video ready · approve or reject", counter: draft.score };
  if (decision) {
    const sc = decision.score ?? 0;
    return { ...s, phase: "decision", headline: `${decision.event ?? decision.note}. This might blow up.`, subline: `Confidence ${sc}% · needs ${THRESHOLD.propose}`, counter: sc };
  }
  if (askOpen("context")) return { ...s, phase: "ask_context", headline: "Any file to add?", subline: "Drop a brand file, or skip", counter: findings.length };
  if (open.length) return { ...s, phase: "research", headline: newest ? `${brief(newest.text)}.` : `Reading ${domain}`, subline: `Keenable is reading ${open[open.length - 1].note}`, counter: answered.size };
  if (posted && lastPost && now - Date.parse(lastPost.at) < POSTED_FOR_MS) {
    const on = [...postedOn].map(label);
    const where = on.length > 1 ? `${on.slice(0, -1).join(", ")} and ${on[on.length - 1]}` : on[0] ?? "";
    return { ...s, phase: "posted", headline: `Posted: ${trendOf(posted.trendId)?.title ?? posted.title}`, subline: `Live on ${where} · score ${posted.score}`, counter: postedOn.size };
  }
  if (watches.some((w) => !checked.has(w.id))) return { ...s, phase: "monitors", headline: `Setting up ${watches.length} ${watches.length === 1 ? "monitor" : "monitors"}`, subline: watches[watches.length - 1].label, counter: watches.length };
  if (watches.length) return { ...s, phase: "watching", headline: lastCheck ? `All quiet · last check ${hm(lastCheck.at)}` : "All quiet", subline: `Watching ${watches.length} ${watches.length === 1 ? "thing" : "things"} for ${d.company.name}`, counter: watches.length };
  if (answered.size) return { ...s, phase: "monitors", headline: "Setting up monitors", subline: `from ${findings.length} insights`, counter: 0 };
  return { ...s, phase: "research", headline: `Reading ${domain}`, subline: "Keenable is starting", counter: 0 };
}

// What a notch command does on the canvas, or null when it no longer applies (the video was decided).
export function applyCommand(c: NotchCommand, proposals: Proposal[]): NotchAction | null {
  if (c.kind === "start") return { do: "start", url: c.url };
  if (c.kind === "continue") return { do: "continue" };
  if (c.kind === "context") return { do: "drop", name: c.name, detail: c.text.split("\n").find((l) => l.trim())?.replace(/^#+\s*/, "").slice(0, 120) };
  if (c.kind === "make" || c.kind === "skip") return { do: "decide", make: c.kind === "make", eventId: c.eventId };
  if (c.kind === "simulate") return { do: "simulate", what: c.what };
  if (c.kind === "mode") return { do: "mode", mode: c.mode === "autopilot" ? "autopilot" : "approve" };
  if (c.kind === "channels") return c.picked.length ? { do: "channels", picked: c.picked } : null;
  if (c.kind === "takedown") return proposals.some((x) => x.id === c.videoId && (x.status === "published" || x.status === "accepted")) ? { do: "takedown", id: c.videoId } : null;
  const p = proposals.find((x) => x.id === c.videoId && x.status === "draft");
  if (!p) return null;
  return c.kind === "approve" ? { do: "accept", id: p.id } : { do: "reject", id: p.id, reason: c.reason ?? "Not for us" };
}
