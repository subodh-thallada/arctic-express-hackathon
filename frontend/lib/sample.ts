// SAMPLE layer: what the screens show when no backend is set. Three ready workspaces (CREEM,
// Keenable, and the invented Fieldnote); state lives in this page only and starts over on each load. The live
// screen replays a script built from real, verified source pages.
import type {
  Knowledge, ActivityEvent, AgentName, Channel, Company, Draft, Drop, DropKind, Learning, LiveMessage, Missed, Mode, Proposal, Source, Trend, Wallet, Watch, Workspace,
} from "./api";
import { THRESHOLD, usedThisWeek } from "./api";
import { climb, drift, history, startHeat } from "./heat";
import { crawlPool } from "@/components/canvas/crawl";
import { SAMPLE_TRENDS } from "./sample-trends";
import { CREEM_WS, KEENABLE_WS } from "./sample-sponsors";
import type { SampleDecision, SampleInsight, SampleResearch, SampleStory, SampleTrend, SampleWorkspace } from "./sample-types";
import { sampleScoreParts } from "./score";

const KEY = "kairos-sample-v4"; // v4: a saved run is kept only past both cards (152)
const PRICE = 1; // credits per accepted pack; the real price is the team's to set
const LABEL: Record<Channel, string> = { linkedin: "LinkedIn", instagram: "Instagram Reel", x: "X", youtube: "YouTube", tiktok: "TikTok" };
const NEVER = ["Name a competitor without a source", "Use a real person's face, voice or name", "Reuse anyone's footage, music or words"];

const FIELDNOTE_WS: SampleWorkspace = {
  id: "fieldnote",
  company: {
    url: "https://fieldnote.com",
    name: "Fieldnote",
    sells: "AI meeting notes that write the summary and the follow-ups for you",
    audience: "Small teams that live in back-to-back calls",
    tone: "Plain, dry",
    team: "Three founders, no marketing hire",
    competitors: ["Notion", "Fireflies", "Otter"],
  },
  facts: [],
  watches: [
    { id: "w-otter", label: "Otter.ai pricing", kind: "competitor", target: "https://otter.ai/pricing" },
    { id: "w-topic-notes", label: "AI meeting notes", kind: "topic", target: "AI meeting notes" },
    { id: "w-hn", label: "Hacker News front page", kind: "community", target: "https://news.ycombinator.com" },
  ],
  trends: SAMPLE_TRENDS as SampleTrend[],
  research: {
    // The final demo content (firstmate round6/display-content.md, section 1); SAMPLE, not checked facts.
    file: { name: "brand-voice.md", insight: { id: "f-voice", text: "Voice: plain, dry, no exclamation marks", mark: "file", fresh: "file" } },
    steps: [
      { lane: "site", method: "Search", what: "site:{site}", result: "site:{site}: 14 results" },
      { lane: "competitors", method: "Search", what: "\u201cAI meeting notes alternatives\u201d", result: "\u201cAI meeting notes alternatives\u201d: 9 results" },
      { lane: "audience", method: "Fetch", what: "reddit.com/r/productivity", result: "reddit.com/r/productivity: 25 threads", finding: { id: "f-nobot", text: "People want notes without a bot", mark: "reddit", fresh: "today" } },
      { lane: "site", method: "Fetch", what: "{site}/pricing", result: "{site}/pricing: 3 plans" },
      { lane: "competitors", method: "Fetch", what: "notion.com/releases", result: "notion.com/releases: 1 new post", finding: { id: "f-notion", text: "Notion ships AI features every week", mark: "notion", fresh: "2d" } },
      { lane: "audience", method: "Search", what: "\u201cnotes without a bot\u201d", result: "\u201cnotes without a bot\u201d: 12 results" },
      { lane: "site", method: "Fetch", what: "{site}/blog", result: "{site}/blog: 6 posts" },
      { lane: "competitors", method: "Fetch", what: "otter.ai/blog", result: "otter.ai/blog: 3 posts", finding: { id: "f-otter", text: "Otter launched sales-call summaries", mark: "globe", fresh: "2d" } },
      { lane: "audience", method: "Fetch", what: "news.ycombinator.com", result: "news.ycombinator.com: 6 matches", finding: { id: "f-botfatigue", text: "Meeting-bot fatigue: 6 new posts today", mark: "hackernews", fresh: "today" } },
    ],
    monitors: [
      { id: "m-notion", label: "notion.com/releases", kind: "site", target: "https://www.notion.com/releases", from: "f-notion", method: "Monitor" },
      { id: "m-otter", label: "otter.ai/blog", kind: "site", target: "https://otter.ai/blog", from: "f-otter", method: "Monitor" },
      { id: "m-nobot", label: "\u201cnotes without a bot\u201d", kind: "topic", target: "notes without a bot", from: "f-nobot", method: "Search" },
    ],
  },
  // display-content.md section 1: the rejected event, then the decision (SAMPLE scores, set by the team).
  story: {
    rejected: {
      watch: "m-nobot", fired: "reddit.com: 1 new thread", event: "Reddit thread \u201cBest free notetaker?\u201d", mark: "reddit", score: 46,
      reasons: [{ text: "on your topic", ok: true }, { text: "1 source", ok: false }, { text: "nothing new", ok: false }],
    },
    fires: {
      watch: "m-notion", fired: "New post on /releases", event: "Notion launched AI Meeting Notes", mark: "notion", sourceUrl: "https://www.notion.com/releases", score: 84,
      reasons: [{ text: "on your topic", ok: true }, { text: "3 sources agree", ok: true }, { text: "your audience cares", ok: true }],
      angle: "Notion does everything. Fieldnote only does notes.", trend: "t-notion-notetaker",
    },
  },
};
const WORKSPACES: SampleWorkspace[] = [CREEM_WS, KEENABLE_WS, FIELDNOTE_WS];
// Any other site runs the same replay with rows read off its domain only: what Keenable did, never claims
// about the company, and no trend fires (there is no checked story to tell about it).
function generic(h: string): SampleWorkspace {
  const name = h.split(".")[0].replace(/^./, (c) => c.toUpperCase());
  return {
    id: `site:${h}`,
    company: { url: `https://${h}`, name, sells: "", audience: "", tone: "", team: "", competitors: [] },
    facts: [],
    watches: [],
    trends: [],
    research: {
      steps: [
        { lane: "site", method: "Search", what: "site:{site}", result: "site:{site}: 12 results", finding: { id: "f-pages", text: "{site}: 12 pages to read", mark: "globe", fresh: "today" } },
        { lane: "competitors", method: "Search", what: "\u201c{name} alternatives\u201d", result: "\u201c{name} alternatives\u201d: 8 results", finding: { id: "f-alt", text: "8 pages compare {name}", mark: "globe", fresh: "today" } },
        { lane: "site", method: "Fetch", what: "{site}", result: "{site}: home page read" },
        { lane: "audience", method: "Search", what: "\u201c{name}\u201d reviews", result: "\u201c{name}\u201d reviews: 5 results", finding: { id: "f-reviews", text: "5 reviews mention {name}", mark: "globe", fresh: "today" } },
        { lane: "site", method: "Fetch", what: "{site}/blog", result: "{site}/blog: read" },
        { lane: "audience", method: "Fetch", what: "news.ycombinator.com", result: "news.ycombinator.com: 30 stories" },
      ],
      monitors: [
        { id: "m-blog", label: "{site}/blog", kind: "site", target: "https://{site}/blog", from: "f-pages", method: "Monitor" },
        { id: "m-name", label: "\u201c{name}\u201d", kind: "topic", target: "{name}", from: "f-reviews", method: "Search" },
      ],
    },
  };
}
const wsById = (id: string) => (id.startsWith("site:") ? generic(id.slice(5)) : WORKSPACES.find((w) => w.id === id) ?? FIELDNOTE_WS);
const withNever = (c: Company): Company => ({ ...c, never: c.never ?? NEVER });

type WsState = {
  company: Company | null;
  trends: Trend[];
  proposals: Record<string, Proposal>;
  wallet: Wallet;
  mode: Mode;
  watches: Watch[];
  learnings: Learning[];
  drops?: Drop[];
  log?: ActivityEvent[]; // the last agent events, oldest first, for the graph and its replay
  replayDone: boolean;
  replayStep?: number;
  kn?: { added: Knowledge[]; removed: string[]; pinned: string[] };
  findings?: Knowledge[]; // what Keenable found when it read the site
};
type State = { active: string | null; ws: Record<string, WsState> };

function freshWs(_w: SampleWorkspace): WsState {
  return {
    company: null,
    trends: [],
    proposals: {},
    wallet: {
      plan: "Pay per yes",
      credits: 3,
      items: [{ id: "l-start", kind: "topup", title: "Starter credits (SAMPLE)", credits: 3, at: new Date().toISOString() }],
    },
    mode: { mode: "approve", dailyBudget: 2, channels: ["linkedin", "instagram"], paused: false, focus: "", videoTiming: "first", rhythm: { count: 1, per: "day" }, follow: ["linkedin", "instagram"], cadence: { linkedin: 3, instagram: 1 } },
    watches: [], // Keenable starts the Monitors itself, from what it finds (the replay's research steps)
    learnings: [],
    replayDone: false,
  };
}

let mem: State | null = null;
function root(): State {
  if (mem) return mem;
  // A running demo survives a reload or a hot reload in its tab (sessionStorage); a new tab, and Restart,
  // start from the empty canvas. Nothing an earlier build left in localStorage shows through (138).
  try {
    if (typeof localStorage !== "undefined")
      Object.keys(localStorage).filter((k) => k.startsWith("kairos-")).forEach((k) => localStorage.removeItem(k));
    if (typeof sessionStorage !== "undefined") Object.keys(sessionStorage).filter((k) => k.startsWith("kairos-") && k !== KEY).forEach((k) => sessionStorage.removeItem(k));
    const kept = typeof sessionStorage !== "undefined" ? sessionStorage.getItem(KEY) : null;
    // Only a run whose crawl had started comes back; before that a reload is the empty canvas again.
    const saved = kept ? (JSON.parse(kept) as State) : null;
    const ws = saved?.active ? saved.ws[saved.active] : undefined;
    if (ws && (ws.log ?? []).some((e) => e.kind === "research_search" || e.kind === "research_fetch")) mem = saved;
  } catch {
    /* private mode or a broken copy: start empty */
  }
  mem ??= { active: null, ws: {} };
  return mem;
}
function persist() {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(mem));
  } catch {
    /* private mode: memory only */
  }
}
function wsState(id: string): WsState {
  const r = root();
  if (!r.ws[id]) r.ws[id] = freshWs(wsById(id));
  return r.ws[id];
}
const activeId = () => root().active ?? "fieldnote";
// The active workspace's state; mutate it, then persist().
const load = (): WsState => wsState(activeId());
const wait = <T>(v: T, ms = 250) => new Promise<T>((r) => setTimeout(() => r(structuredClone(v)), ms));
const notFound = () => Promise.reject(new Error("This proposal does not exist (any more)."));
const total = (p: { sources: number; recency: number; movement: number; fit: number }) => Math.min(100, p.sources + p.recency + p.movement + p.fit);

// ---- Workspaces and company ----------------------------------------------------------

export function getWorkspaces() {
  const list: Workspace[] = WORKSPACES.map((w) => ({ id: w.id, name: w.company.name, url: w.company.url }));
  return wait({ active: root().active ?? "", list }, 0);
}
export function selectWorkspace(id: string) {
  killFlow();
  const r = root();
  r.active = wsById(id).id;
  const s = wsState(r.active);
  if (!s.company) s.company = withNever(wsById(r.active).company); // ready workspaces need no onboarding
  persist();
  return getWorkspaces();
}

function matchWorkspace(text: string): SampleWorkspace {
  const u = text.toLowerCase();
  const known = WORKSPACES.find((w) => u.includes(w.id) || u.includes(host(w.company.url)));
  if (known) return known;
  const h = host(text.trim().split(/\s/)[0].toLowerCase());
  return h.includes(".") ? generic(h) : FIELDNOTE_WS;
}
export function readSite(url: string) {
  return wait(withNever(matchWorkspace(url).company), 900);
}
export function saveCompany(c: Company) {
  const r = root();
  r.active = matchWorkspace(c.url || c.name).id;
  wsState(r.active).company = c;
  persist();
  return wait(c);
}
export function getCompany() {
  return wait(root().active ? load().company : null, 0);
}

// The last 30 days for a company that just joined: what Kairos would have proposed. Real dated pages.
export function getMissed() {
  const w = wsById(activeId());
  const now = Date.now();
  const items: Missed[] = w.trends.map((t) => {
    const parts = sampleScoreParts(t.sources);
    const dates = t.sources.map((s) => s.date).filter((d): d is string => !!d).sort();
    const date = dates.length ? dates[dates.length - 1] : null;
    const score = total(parts);
    const wouldPropose = t.strength !== "weak" && score >= 80;
    return { id: t.id, title: t.title, date, score, wouldPropose, reason: wouldPropose ? undefined : t.refusal ?? "Below the bar to propose", sources: t.sources as Source[] };
  }).filter((m) => !m.date || now - new Date(m.date).getTime() <= 30 * 86_400_000);
  return wait(items.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "")), 700);
}

// ---- Trends, proposals, learnings ----------------------------------------------------------

export function getTrends() {
  return wait(load().trends, 0);
}
export function getProposal(id: string) {
  const p = load().proposals[id];
  return p ? wait(p, 150) : notFound();
}
export function getLearnings() {
  return wait(load().learnings, 0);
}
function learn(s: WsState, from: Learning["from"], text: string, dropId?: string) {
  s.learnings = [{ id: `lr-${Date.now()}-${s.learnings.length}`, from, text, at: new Date().toISOString(), dropId }, ...s.learnings].slice(0, 12);
}

// ---- The drop ----------------------------------------------------------------------------------

const DROP_EFFECT: Record<DropKind, (name: string, detail?: string) => string> = {
  own_post: (n) => `Read your own post “${n}”: drafts follow its length and voice. (SAMPLE)`,
  demo: (n) => `Your demo “${n}” becomes the second half of every short video, after the hook. (SAMPLE)`,
  brand: (n) => `Brand kit “${n}”: video stills and cards use its colours and fonts. (SAMPLE)`,
  document: (n) => `Read “${n}”: product facts in drafts now come from it. (SAMPLE)`,
  liked_link: (n) => `More like ${n}: its format and hook only. Never its footage, music or words. (SAMPLE)`,
  date: (n, d) => `Dates that matter: ${n}${d ? ` on ${d}` : ""}. Kairos plans around it. (SAMPLE)`,
  note: (n) => `New guardrail: never ${n.replace(/^never\s+/i, "")}.`,
};
export function getDrops() {
  return wait(load().drops ?? [], 0);
}
export function addDrop(d: { kind: DropKind; name: string; detail?: string }) {
  const s = load();
  const name = d.name.trim();
  if (!name) return Promise.reject(new Error("Add a file, a link or a few words first."));
  const drop: Drop = { id: `d-${Date.now()}`, kind: d.kind, name, detail: d.detail, changed: DROP_EFFECT[d.kind](name, d.detail), at: new Date().toISOString() };
  s.drops = [drop, ...(s.drops ?? [])];
  if (d.kind === "note" && s.company) s.company = { ...s.company, never: [...(s.company.never ?? NEVER), name.replace(/^never\s+/i, "")] };
  learn(s, "drop", drop.changed, drop.id);
  if (d.kind === "document" && d.detail) {
    const k: Knowledge = { id: `k-${drop.id}`, kind: "finding", text: d.detail, origin: "kairos", from: drop.id, mark: "file", fresh: "file" };
    s.findings = [...(s.findings ?? []), k];
  }
  persist();
  emitNow?.(ev("Writer", "think", "Took in your drop", drop.changed));
  // A file goes onto the files card's list; Done or Skip on the card is what moves on (149).
  return wait(s.drops, 300);
}
export function removeDrop(id: string) {
  const s = load();
  const drop = (s.drops ?? []).find((x) => x.id === id);
  s.drops = (s.drops ?? []).filter((x) => x.id !== id);
  s.learnings = s.learnings.filter((l) => l.dropId !== id);
  if (drop?.kind === "note" && s.company) s.company = { ...s.company, never: (s.company.never ?? []).filter((n) => n !== drop.name.replace(/^never\s+/i, "")) };
  persist();
  return wait(s.drops, 150);
}

export function accept(id: string) {
  const s = load();
  const p = s.proposals[id];
  if (!p) return notFound();
  if (p.status !== "draft") return wait({ proposal: p, wallet: s.wallet }); // a double click charges once
  if (s.wallet.credits < p.priceCredits) return Promise.reject(new Error("Not enough credits. Top up to accept this pack."));
  const still = Object.values(p.drafts).some((d) => d?.video?.state === "still");
  s.proposals[id] = { ...p, status: "accepted", drafts: still ? renderVideo(p.drafts, "rendering") : p.drafts };
  if (still) {
    setTimeout(() => {
      const cur = load().proposals[id];
      if (!cur) return;
      load().proposals[id] = { ...cur, drafts: renderVideo(cur.drafts, "ready") };
      persist();
      emitNow?.({ type: "proposal", proposal: load().proposals[id] });
      emitNow?.(ev("Video", "make", "Video ready", `The short video for “${p.title}” is done. (SAMPLE placeholder)`, { trendId: p.trendId }));
    }, 4000);
    emitNow?.(ev("Video", "make", "Rendering the video", `You said yes, so the clip for “${p.title}” is being made now. (SAMPLE)`, { trendId: p.trendId }));
  }
  s.wallet = {
    ...s.wallet,
    credits: s.wallet.credits - p.priceCredits,
    items: [{ id: `l-${id}`, kind: "accepted", title: p.title, credits: -p.priceCredits, proposalId: id, at: new Date().toISOString() }, ...s.wallet.items],
  };
  const kind = s.trends.find((t) => t.id === p.trendId)?.kind ?? "topic";
  learn(s, "accept", `You said yes to “${p.title}”. More ${kind} reactions like this, sooner.`);
  persist();
  emitNow?.({ type: "proposal", proposal: s.proposals[id] });
  fanOut(id);
  return wait({ proposal: s.proposals[id], wallet: s.wallet }, 500);
}

function renderVideo(d: Proposal["drafts"], to: "rendering" | "ready"): Proposal["drafts"] {
  const out: Proposal["drafts"] = {};
  for (const [k, v] of Object.entries(d) as [Channel, Draft][]) {
    const label = to === "ready" ? "Short video for TikTok, Reels and Shorts (SAMPLE: the generated clip plays here)" : "Rendering the video… (SAMPLE)";
    out[k] = v.video && v.video.state !== "ready" ? { ...v, video: { ...v.video, state: to, label } } : v;
  }
  return out;
}

export function reject(id: string, reason: string) {
  const s = load();
  const p = s.proposals[id];
  if (!p) return notFound();
  if (p.status !== "draft") return wait(p);
  s.proposals[id] = { ...p, status: "rejected", rejectReason: reason };
  s.wallet = {
    ...s.wallet,
    items: [{ id: `l-${id}`, kind: "rejected", title: p.title, credits: 0, proposalId: id, reason, at: new Date().toISOString() }, ...s.wallet.items],
  };
  learn(s, "reject", `“${reason}” on “${p.title}”. Fewer drafts like this one.`);
  if (flow?.pending?.kind === "approve" && flow.pending.id === id) flow.pending = null;
  if (flow) flow.busy = false;
  persist();
  return wait(s.proposals[id]);
}

export function editDraft(id: string, channel: Channel, text: string) {
  const s = load();
  const p = s.proposals[id];
  if (!p) return notFound();
  const before = p.drafts[channel]?.text ?? "";
  s.proposals[id] = { ...p, drafts: { ...p.drafts, [channel]: { ...p.drafts[channel], text } } };
  const cut = before.length ? Math.round((1 - text.length / before.length) * 100) : 0;
  learn(s, "edit", cut >= 10
    ? `You cut the ${LABEL[channel]} draft by ${cut}%. Shorter ${LABEL[channel]} drafts from now on.`
    : `You rewrote the ${LABEL[channel]} draft. Your wording is the example from now on.`);
  persist();
  return wait(s.proposals[id]);
}

export function publish(id: string, channel: Channel) {
  const s = load();
  const p = s.proposals[id];
  if (!p || p.status === "draft" || p.status === "rejected" || p.status === "taken_down")
    return Promise.reject(new Error("Accept the pack before publishing it."));
  const published = [...(p.published ?? []).filter((x) => x.channel !== channel), { channel, link: null }];
  s.proposals[id] = { ...p, status: "published", published };
  persist();
  return wait(s.proposals[id], 600);
}

// Take down an Autopilot post. Whether the credit comes back is not decided, so it does not.
export function takeDown(id: string) {
  const s = load();
  const p = s.proposals[id];
  if (!p) return notFound();
  if (p.status !== "published") return Promise.reject(new Error("Only a published pack can be taken down."));
  s.proposals[id] = { ...p, status: "taken_down" };
  learn(s, "reject", `You took down “${p.title}”. Autopilot holds packs like this for you from now on.`);
  persist();
  emitNow?.(ev("Publisher", "think", "Taken down", `“${p.title}” is marked as removed. Copy the removal to each channel by hand (SAMPLE).`, { trendId: p.trendId }));
  return wait(s.proposals[id], 400);
}

// ---- Watches ------------------------------------------------------------------------------

function siteOn(s: WsState, site: string) {
  return s.watches.find((w) => w.kind === "site" && w.target === site)?.on !== false;
}
// A switched-off site no longer counts: rescore every trend that is still being watched.
function rescore(s: WsState) {
  s.trends = s.trends.map((t) => {
    if (t.status !== "watching") return t;
    const parts = sampleScoreParts(t.sources.filter((x) => siteOn(s, x.site)));
    return { ...t, parts, score: total(parts) };
  });
}
export function getWatches() {
  return wait(load().watches, 0);
}
export function setWatch(id: string, on: boolean) {
  const s = load();
  s.watches = s.watches.map((w) => (w.id === id ? { ...w, on } : w));
  rescore(s);
  persist();
  const w = s.watches.find((x) => x.id === id);
  if (w) emitNow?.(ev("Watcher", "think", on ? `Watching ${w.label} again` : `Stopped watching ${w.label}`, on ? "Back on the list from the next check." : "Its pages no longer count towards any score."));
  return wait(s.watches, 120);
}
export function addWatch(target: string) {
  const s = load();
  const t = target.trim();
  if (!t) return Promise.reject(new Error("Type a website or a search phrase."));
  const isUrl = /^https?:\/\//.test(t) || /^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(t);
  const label = isUrl ? t.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "") : t;
  if (s.watches.some((w) => w.label.toLowerCase() === label.toLowerCase())) return Promise.reject(new Error("Already on your watch list."));
  s.watches = [{ id: `u-${Date.now()}`, label, kind: isUrl ? "site" : "topic", target: isUrl ? label : t, on: true, addedByUser: true }, ...s.watches];
  persist();
  emitNow?.(ev("Watcher", "think", `Added ${label}`, "On the list now. First reading in the next check (SAMPLE: the replay does not read it)."));
  return wait(s.watches, 300);
}

export function pinWatch(id: string, pinned: boolean) {
  const s = load();
  s.watches = s.watches.map((w) => (w.id === id ? { ...w, pinned } : w));
  persist();
  return wait(s.watches, 80);
}

// ---- What Kairos knows ---------------------------------------------------------------------

const slug = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40);
function knowledge(s: WsState): Knowledge[] {
  const kn = s.kn ?? { added: [], removed: [], pinned: [] };
  const read = s.findings ?? [];
  const learned = s.learnings.map((l): Knowledge => ({ id: `k-${l.id}`, kind: "learned", text: l.text, origin: "kairos" }));
  return [...kn.added, ...read, ...learned].filter((k) => !kn.removed.includes(k.id)).map((k) => ({ ...k, pinned: kn.pinned.includes(k.id) }));
}
const kn = (s: WsState) => (s.kn ??= { added: [], removed: [], pinned: [] });
export function getKnowledge() {
  return wait(knowledge(load()), 0);
}
export function addKnowledge(text: string) {
  const s = load();
  const t = text.trim();
  if (!t) return Promise.reject(new Error("Type what Kairos should know."));
  kn(s).added.unshift({ id: `k-u-${Date.now()}`, kind: /^(never|no|don't|do not)\b/i.test(t) ? "rule" : "note", text: t, origin: "user" });
  persist();
  return wait(knowledge(s), 120);
}
export function removeKnowledge(id: string) {
  const s = load();
  kn(s).removed.push(id);
  kn(s).added = kn(s).added.filter((k) => k.id !== id);
  persist();
  return wait(knowledge(s), 120);
}
export function pinKnowledge(id: string, pinned: boolean) {
  const s = load();
  const list = kn(s).pinned.filter((x) => x !== id);
  kn(s).pinned = pinned ? [...list, id] : list;
  persist();
  return wait(knowledge(s), 80);
}

// ---- Wallet and mode -----------------------------------------------------------------

export function getWallet() {
  return wait(load().wallet, 0);
}
export function topUp() {
  return wait({ checkoutUrl: "#test-checkout", test: true }, 300);
}
// Sample only: the labelled TEST step stands in for the Autopilot checkout; nothing is paid.
export function subscribe() {
  return wait({ checkoutUrl: "#test-checkout", test: true }, 300);
}
// Sample only: what the CREEM webhook does after a test payment.
export function completeTestTopUp(credits = 5) {
  const s = load();
  s.wallet = {
    ...s.wallet,
    credits: s.wallet.credits + credits,
    items: [{ id: `l-top-${Date.now()}`, kind: "topup", title: "Top-up, TEST payment (SAMPLE)", credits, at: new Date().toISOString() }, ...s.wallet.items],
  };
  persist();
  return wait(s.wallet, 900);
}
export function getMode() {
  return wait(load().mode, 0);
}
export function setMode(m: Mode) {
  const s = load();
  const before = s.mode;
  s.mode = m;
  persist();
  // Switching to Autopilot answers what is waiting, as Autopilot would have.
  if (m.mode === "autopilot" && before.mode !== "autopilot") {
    const p = flow?.pending;
    if (p?.kind === "decision") p.go(true);
    else if (p?.kind === "approve") void accept(p.id);
  }
  if ((m.focus ?? "") !== (before.focus ?? "")) {
    const hits = focusWatches(s, m.focus ?? "");
    emitNow?.(ev("Watcher", "think", m.focus ? `New focus: ${m.focus}` : "Focus cleared",
      m.focus ? (hits.length ? `Checking first: ${hits.slice(0, 3).join(", ")}. (SAMPLE)` : "No watch matches it yet: add one below. (SAMPLE)") : "Back to the normal order."));
  }
  if (!!m.paused !== !!before.paused) {
    emitNow?.(ev("Watcher", m.paused ? "idle" : "think", m.paused ? "Paused" : "Running again", m.paused ? "Nothing is watched, made or posted until you resume." : "Picking up where it stopped."));
  }
  return wait(m, 100);
}

// Play the scripted day again for the active company: trends, packs and the agent log start over;
// the company, its sources, its files and the wallet stay as the user left them.
export function replayAgain() {
  killFlow();
  const r = root();
  const id = activeId();
  const old = wsState(id);
  const fresh = freshWs(wsById(id));
  r.ws[id] = { ...fresh, company: old.company, watches: old.watches.filter((w) => w.addedByUser), drops: old.drops, wallet: old.wallet, kn: old.kn };
  persist();
  return Promise.resolve({ ok: true });
}

export function reset() {
  killFlow();
  mem = { active: null, ws: {} };
  try {
    sessionStorage.removeItem(KEY);
    Object.keys(sessionStorage).filter((k) => k.startsWith("feedrun-")).forEach((k) => sessionStorage.removeItem(k));
    Object.keys(localStorage).filter((k) => k.startsWith("kairos-")).forEach((k) => localStorage.removeItem(k));
  } catch {
    /* private mode */
  }
}

// ---- Scripted live replay -------------------------------------------------------------------

function focusWords(focus: string) {
  return focus.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !["this", "week", "focus", "news", "about"].includes(w));
}
function focusWatches(s: WsState, focus: string) {
  const words = focusWords(focus);
  if (!words.length) return [];
  return s.watches.filter((w) => w.on && words.some((x) => (w.label + " " + w.target).toLowerCase().includes(x))).map((w) => w.label);
}
function inFocus(s: WsState, st: SampleTrend) {
  const words = focusWords(s.mode.focus ?? "");
  return words.length > 0 && words.some((x) => (st.title + " " + st.note).toLowerCase().includes(x));
}

// The pack: one LinkedIn post, one X post and one short video (TikTok, Reels, Shorts), one yes.
function packFor(t: SampleTrend, c: Company, timing: Mode["videoTiming"]): Partial<Record<Channel, Draft>> {
  const first = timing === "first";
  const sells = c.sells.charAt(0).toLowerCase() + c.sells.slice(1);
  return {
    linkedin: { text: t.drafts?.linkedin ?? `${t.angle}\n\n${c.name}: ${sells}.\n\nWhat would you hand off first?` },
    x: { text: t.drafts?.x ?? `${t.angle}\n\n${c.name}: ${sells}.` },
    tiktok: {
      text: t.drafts?.tiktok ?? t.drafts?.instagram ?? t.angle,
      video: first
        ? { url: null, state: "rendering", label: "Short video for TikTok, Reels and Shorts (SAMPLE: the generated clip plays here)" }
        : { url: null, state: "still", label: "Still preview (SAMPLE). The video is made when you accept, so a no costs nothing." },
    },
  };
}

type Step = { at: number; run: (emit: (m: LiveMessage) => void, s: WsState) => void };

function ev(agent: AgentName, kind: ActivityEvent["kind"], action: string, note: string, extra: Partial<ActivityEvent> = {}): LiveMessage {
  return { type: "activity", event: { id: `${agent}-${Math.random().toString(36).slice(2, 8)}`, agent, kind, action, note, at: new Date().toISOString(), ...extra } };
}
function upsertTrend(s: WsState, t: Trend) {
  s.trends = [t, ...s.trends.filter((x) => x.id !== t.id)].sort((a, b) => b.score - a.score);
}

// Each trend's sources are "found" one at a time; the score is recomputed from what has been
// found so far (lib/score.ts), so the bar moves for a reason. Weak ones first, so refusals are
// on screen before the trigger.
// What Keenable finds on a workspace without written research: read off its company card.
function researchFor(w: SampleWorkspace): SampleResearch & { monitors: NonNullable<SampleResearch["monitors"]> } {
  if (w.research?.steps.length && w.research.monitors) return { ...w.research, monitors: w.research.monitors };
  const c = w.company;
  const lower = (x: string) => x.charAt(0).toLowerCase() + x.slice(1).replace(/\.$/, "");
  return {
    file: w.research?.file,
    steps: w.research?.steps ?? [
      { method: "Search", what: "{site}", result: "{site}: 12 pages", finding: { id: "f-sells", text: `Sells: ${lower(c.sells)}` } },
      { method: "Fetch", what: "{site}/about", result: "{site}/about, reading", finding: { id: "f-team", text: `Team: ${lower(c.team ?? "small")}` } },
      { method: "Search", what: "\u201c{name} alternatives\u201d", result: "\u201c{name} alternatives\u201d: 8 results", finding: { id: "f-comp", text: `Competitors: ${c.competitors.slice(0, 3).join(", ")}` } },
      { method: "Fetch", what: "{site}/blog", result: "{site}/blog, reading", finding: { id: "f-voice", text: `Voice: ${lower(c.tone)}` } },
      { method: "Search", what: "\u201c{name} reviews\u201d", result: "\u201c{name} reviews\u201d: 5 results", finding: { id: "f-aud", text: `Audience: ${lower(c.audience)}` } },
    ],
    monitors: w.research?.monitors ?? w.watches.map((x) => ({ ...x, from: x.kind === "competitor" ? "f-comp" : "f-sells", method: x.kind === "community" ? ("Fetch" as const) : x.kind === "topic" ? ("Search" as const) : ("Monitor" as const) })),
  };
}
const host = (u: string) => u.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
const kev = (kind: ActivityEvent["kind"], method: ActivityEvent["method"], result: string, extra: Partial<ActivityEvent> = {}) =>
  ev("Keenable", kind, method ?? "", extra.note ?? result, { method, result, ...extra });

// Keenable reads the company in front of you: three lanes (your site, competitors, audience), two calls
// working at once, so a black working row is always on screen while research runs (the longest phase,
// ~12 s). Each call ends with its count in the feed and, for some, an insight row; then the Monitors start,
// each from the insight that caused it.
// Research takes at least 12 s with four calls at once (136), each living 500-900 ms (142): the scripted
// calls that bring an insight are spread across it, the calls between them read pages and bring none.
const CALL_MS = [700, 560, 880, 640, 790, 520, 830, 600, 740, 680];
const RESEARCH_MS = 12000;
function researchSteps(w: SampleWorkspace, steps: Step[]): number {
  const r = researchFor(w);
  const fill = (x: string, s: WsState) => x.replaceAll("{site}", host(s.company?.url ?? w.company.url)).replaceAll("{name}", s.company?.name ?? w.company.name);
  const insight = (i: SampleInsight, s: WsState, from: string) => {
    const k: Knowledge = { id: `k-${i.id}`, kind: "finding", text: fill(i.text, s), origin: "kairos", from, mark: i.mark, fresh: i.fresh };
    if (!(s.kn?.removed ?? []).includes(k.id)) s.findings = [...(s.findings ?? []).filter((x) => x.id !== k.id), k];
    return k;
  };
  if (r.file) {
    const f = r.file;
    steps.push({ at: 200, run: (emit, s) => {
      const id = "d-voice";
      if (!(s.drops ?? []).some((d) => d.id === id)) s.drops = [...(s.drops ?? []), { id, kind: "brand", name: f.name, changed: "", at: new Date().toISOString() }];
      const k = insight(f.insight, s, id);
      emit(ev("Writer", "think", "Read", `${f.name}: ${k.text}`));
    } });
  }
  const free = [300, 450, 600, 750]; // four calls at once, so the black rows cycle quickly (129)
  let end = 0;
  const total = Math.ceil((RESEARCH_MS / 680) * free.length);
  const every = Math.max(1, Math.floor(total / Math.max(1, r.steps.length)));
  const pool = crawlPool(host(w.company.url), w.company.competitors ?? [], []);
  const calls = Array.from({ length: total }, (_, i) => {
    const real = i % every === every - 1 ? r.steps[Math.floor(i / every)] : undefined;
    if (real) return real;
    const l = pool[i % pool.length];
    return { method: l.method, what: l.target.replace(/^search: /, "“") + (l.method === "Search" ? "”" : ""), result: `${l.target}: ${l.result}` } as (typeof r.steps)[number];
  });
  for (const st of r.steps.slice(Math.ceil(total / every))) calls.push(st);
  calls.forEach((st, i) => {
    const wk = free.indexOf(Math.min(...free));
    const start = free[wk];
    const done = start + CALL_MS[i % CALL_MS.length];
    free[wk] = done + 250;
    end = Math.max(end, done);
    const callId = `call-${i}`;
    steps.push({ at: start, run: (emit, s) => {
      const what = fill(st.what, s);
      emit(kev(st.method === "Search" ? "research_search" : "research_fetch", st.method, what, { findingId: callId, sourceUrl: st.method === "Fetch" && /^[\w.-]+\.[a-z]{2,}/.test(what) ? `https://${what.split(",")[0]}` : undefined, from: "site", note: what }));
    } });
    steps.push({ at: done, run: (emit, s) => {
      const k = st.finding ? insight(st.finding, s, "site") : undefined;
      emit(kev("finding", st.method, fill(st.result, s), { findingId: callId, from: "site", note: k?.text ?? fill(st.result, s), ...(k ? { sourceUrl: undefined } : {}) }));
    } });
  });
  return end + 300;
}

// The Monitors Keenable starts from its insights (~4 s), each with its first quiet check.
function monitorSteps(w: SampleWorkspace, steps: Step[]): number {
  const r = researchFor(w);
  const fill = (x: string, s: WsState) => x.replaceAll("{site}", host(s.company?.url ?? w.company.url)).replaceAll("{name}", s.company?.name ?? w.company.name);
  // The Monitor that will fire starts hottest, the minor one next (README "Demo flow", 123).
  const st = storyFor(w);
  const order = [st.fires?.watch, st.rejected?.watch, ...r.monitors.map((m) => m.id)].filter((x, i, a): x is string => !!x && a.indexOf(x) === i);
  const heatOf = (id: string) => {
    const h = startHeat(Math.max(0, order.indexOf(id)));
    const p = w.patterns?.trends[id];
    return { ...h, points: history(h), trend: p?.title, evidence: p?.evidence };
  };
  // A short thinking beat ("choosing what to watch"), then the Monitors one by one, 600 ms apart (136).
  let t = 1500 - 600;
  r.monitors.forEach((m) => {
    t += 600;
    steps.push({ at: t, run: (emit, s) => {
      const label = fill(m.label, s);
      if (!s.watches.some((x) => x.id === m.id)) s.watches = [...s.watches, { id: m.id, label, kind: m.kind, target: fill(m.target, s), on: true, from: `k-${m.from}`, ...heatOf(m.id) }];
      emit(kev("monitor_created", m.method, label, { watchId: m.id, from: `k-${m.from}` }));
    } });
  });
  r.monitors.forEach((m) => {
    t += 500;
    steps.push({ at: t, run: (emit, s) => emit(kev("monitor_checked", m.method, `${fill(m.label, s)}: nothing new`, { watchId: m.id })) });
  });
  return t + 300;
}

// Without a written story, the trends tell one: the first middle or weak one is the minor event, the strong
// one is the event that passes. A site without trends has no event to show.
function storyFor(w: SampleWorkspace): SampleStory {
  if (w.story) return w.story;
  const ms = researchFor(w).monitors;
  const watch = (st: SampleTrend) => (ms.find((m) => m.kind === "site" && host(m.target).endsWith(st.sources[0]?.site ?? "-")) ?? ms[0])?.id ?? "";
  const judge = (st: SampleTrend) => {
    const parts = st.parts ?? sampleScoreParts(st.sources);
    const sites = new Set(st.sources.map((x) => x.site)).size;
    const reasons = [
      { text: "on your topic", ok: parts.fit > 0 },
      { text: sites > 1 ? `${sites} sources agree` : "1 source", ok: sites >= 3 },
      { text: parts.movement >= 20 ? "still spreading" : "nothing new", ok: parts.movement >= 20 },
    ];
    return { watch: watch(st), fired: `${st.sources[0]?.site ?? "the web"}: 1 new result`, event: st.title, sourceUrl: st.sources[0]?.url, score: total(parts), reasons };
  };
  const no = w.trends.find((x) => x.strength === "middle") ?? w.trends.find((x) => x.strength === "weak");
  const yes = w.trends.find((x) => x.strength === "strong");
  return {
    rejected: no && { ...judge(no), score: Math.min(judge(no).score, THRESHOLD.propose - 1) },
    fires: yes && { ...judge(yes), score: Math.max(judge(yes).score, THRESHOLD.propose), angle: yes.angle, trend: yes },
  };
}

// ---- The demo flow (README "Demo flow"): stops that run by themselves, and stops that wait.
// 1 idle, 2 research (~12 s, by itself), 3 "Any file to add?" (waits for a file or Skip), 4 Monitors set up
// (by itself), 5 watching (stays until the presenter triggers an event), 6 found something: the decision,
// 7 making the video, 8 ready, 9 posting. In Review every visible button waits for its click; in Autopilot
// stops 6 to 9 run by themselves and show no buttons. Step mode makes every self-running stop wait for Next.
type Pending =
  | { kind: "next"; go: () => void }
  | { kind: "ask"; go: () => void }
  | { kind: "decision"; id: string; go: (make: boolean) => void }
  | { kind: "approve"; id: string };
type Flow = { ws: string; pending: Pending | null; watching: boolean; busy: boolean; timers: ReturnType<typeof setTimeout>[]; check?: ReturnType<typeof setInterval>; afterChannels?: () => void };
let flow: Flow | null = null;
let stepMode = false;
let listener: ((m: LiveMessage) => void) | null = null;
// The video chain's beats, slow enough to read each one (167): the trend passes 80, the reference
// appears, its wire lights, then the clip is made under three changing labels.
const BEAT = { reference: 1500, generate: 3000, video: 8000 };
const VIDEO_MS = BEAT.video;
const MAKING = ["Writing the script", "Rendering scenes", "Adding captions"];
const POST_GAP = 900; // the fan-out: one channel after another

const LOG_MAX = 160;
// Every event is kept, so a view opened later draws what already happened, and passed to the open view.
function emit(m: LiveMessage) {
  if (m.type === "activity") {
    const s = load();
    s.log = [...(s.log ?? []), m.event].slice(-LOG_MAX);
    persist();
  }
  listener?.(m);
}
let emitNow: ((m: LiveMessage) => void) | null = null;
export function getActivity() {
  return wait(load().log ?? [], 0);
}

function killFlow() {
  if (!flow) return;
  flow.timers.forEach(clearTimeout);
  if (flow.check) clearInterval(flow.check);
  flow = null;
}
const live = (f: Flow) => flow === f && activeId() === f.ws;
function later(f: Flow, ms: number, run: () => void) {
  f.timers.push(setTimeout(() => live(f) && run(), ms));
}
function runSteps(f: Flow, steps: Step[], then: () => void) {
  const sorted = [...steps].sort((a, b) => a.at - b.at);
  sorted.forEach((st) => later(f, st.at, () => st.run(emit, load())));
  later(f, (sorted[sorted.length - 1]?.at ?? 0) + 50, then);
}
function stepGate(f: Flow, then: () => void) {
  if (!stepMode) return then();
  f.pending = { kind: "next", go: () => { f.pending = null; then(); } };
}

function begin(w: SampleWorkspace) {
  const f: Flow = { ws: activeId(), pending: null, watching: false, busy: false, timers: [] };
  flow = f;
  // Stop 1b: where the videos go, asked at once while research runs; Autopilot posts everywhere and asks nothing.
  // Nothing starts before Start on "How often should Kairos post?" (141); Autopilot asks nothing and goes.
  const s = load();
  if (s.mode.mode !== "autopilot") {
    s.mode = { ...s.mode, channels: [] };
    persist();
    emit(ev("Writer", "ask_opened", "Where to post?", "channels"));
    f.afterChannels = () => askFiles(f, w);
    return;
  }
  research(f, w);
}

// Card 2, "Any files to add?": the crawl starts only once it is answered (Done or Skip) (149).
function askFiles(f: Flow, w: SampleWorkspace) {
  emit(ev("Writer", "ask_opened", "Any files to add?", "context"));
  f.pending = {
    kind: "ask",
    go: () => {
      f.pending = null;
      emit(ev("Writer", "ask_resolved", "Going on", "context"));
      research(f, w);
    },
  };
}

function research(f: Flow, w: SampleWorkspace) {
  const research: Step[] = [];
  researchSteps(w, research);
  runSteps(f, research, () => stepGate(f, () => {
    const ms: Step[] = [];
    monitorSteps(w, ms);
    runSteps(f, ms, () => stepGate(f, () => watch(f, w)));
  }));
}

// Stop 5: calm. The Monitors keep checking and find nothing until the presenter makes something happen.
function watch(f: Flow, w: SampleWorkspace) {
  f.watching = true;
  emit(ev("Watcher", "idle", "Watching", "All quiet."));
  // The presenter needs no key: ~10 s into watching the top trend climbs over the line by itself, once per
  // run (161). E fires it at once; step mode keeps it manual.
  later(f, 10000, () => {
    const fired = (load().log ?? []).some((e) => e.kind === "decision_opened");
    if (!stepMode && f.watching && !f.busy && !fired) void simulate("event");
  });
  const ms = researchFor(w).monitors;
  let i = 0;
  if (ms.length && !f.check)
    f.check = setInterval(() => {
      if (!live(f)) return;
      const m = ms[i++ % ms.length];
      const s = load();
      const x = s.watches.find((y) => y.id === m.id);
      if (!x?.on) return;
      // Each check nudges the trend's heat a little; it never crosses the line by itself.
      if (x.heat !== undefined && !f.busy) {
        const d = drift(x.heat!, Math.floor(Math.random() * 5) - 2);
        s.watches = s.watches.map((y) => (y.id === m.id ? { ...y, ...d, points: [...(y.points ?? []), d.heat].slice(-12) } : y));
        persist();
      }
      emit(kev("monitor_checked", m.method, `${x.label}: nothing new`, { watchId: m.id }));
    }, 6000);
}

// Stop 6: a Monitor fires and Kairos judges it in the open (decision_opened): what happened, the score and
// its reasons, the verdict. Under 80 it says so and goes back to watching; over 80, Review waits for "Make a
// video" or "Skip", Autopilot goes on by itself.
function decide(f: Flow, w: SampleWorkspace, d: SampleDecision, st?: SampleTrend) {
  // The Monitor's heat climbs to the score and crosses the line, then the card opens from that row.
  const from = load().watches.find((x) => x.id === d.watch)?.heat;
  if (from === undefined || d.score < THRESHOLD.propose) return judge(f, w, d, st);
  f.busy = true;
  const steps = climb(from, d.score, 18); // ~4 s, so the room sees the bar travel to the tick (161)
  steps.forEach((h, i) =>
    later(f, (i + 1) * 220, () => {
      const s = load();
      s.watches = s.watches.map((x) => (x.id === d.watch ? { ...x, heat: h, direction: "up", points: [...(x.points ?? []), h].slice(-12) } : x));
      persist();
      emit(ev("Watcher", "think", `Heat ${h}`, d.event, { watchId: d.watch }));
      if (i === steps.length - 1) judge(f, w, d, st);
    }),
  );
}

function judge(f: Flow, w: SampleWorkspace, d: SampleDecision, st?: SampleTrend) {
  const s = load();
  const m = researchFor(w).monitors.find((x) => x.id === d.watch);
  if (m && s.watches.find((x) => x.id === m.id)?.on) emit(kev("monitor_fired", m.method, d.fired, { watchId: m.id, sourceUrl: d.sourceUrl }));
  const worth = d.score >= THRESHOLD.propose && !!st;
  const id = st?.id ?? `r-${d.watch}`;
  const tr: Trend = {
    id, title: st?.title ?? d.event, kind: st?.kind ?? "topic", score: d.score, why: d.angle ?? st?.note, sources: (st?.sources ?? []) as Source[], updatedAt: new Date().toISOString(),
    status: worth ? "proposed" : "refused", ...(worth ? {} : { reason: "Not worth a video" }),
  };
  upsertTrend(s, tr);
  persist();
  emit({ type: "trend", trend: tr });
  // Over 80 Kairos makes the video without asking (162); only step mode still waits for Next.
  const auto = !stepMode;
  const opened = ev("Verifier", "decision_opened", worth ? "Make a video" : "Not worth a video", d.event, {
    trendId: id, score: d.score, watchId: d.watch, sourceUrl: d.sourceUrl, event: d.event, mark: d.mark, reasons: d.reasons,
    verdict: worth ? "make" : "skip", angle: worth ? d.angle : undefined, auto: worth && auto,
  });
  emit(opened);
  if (!worth || !st) return;
  const eid = opened.type === "activity" ? opened.event.id : id;
  f.busy = true;
  const go = (make: boolean) => {
    if (f.pending?.kind === "decision") f.pending = null;
    emit(ev("Verifier", "decision_resolved", make ? "Making a video" : "Skipped", d.event, { trendId: id, verdict: make ? "make" : "skip", findingId: eid }));
    if (!make) {
      const cur = load();
      const t2: Trend = { ...tr, status: "refused", reason: "Skipped", updatedAt: new Date().toISOString() };
      upsertTrend(cur, t2);
      persist();
      emit({ type: "trend", trend: t2 });
      f.busy = false;
      return;
    }
    // Before it generates, Keenable finds the reference video the new one is made from (163).
    const ref = storyFor(w).fires?.reference;
    if (ref) emit(ev("Keenable", "reference_found", `${ref.handle} · ${ref.name}`, ref.url, { trendId: id, sourceUrl: ref.url }));
    later(f, ref ? BEAT.generate : 600, () => {
      ready(load(), st);
      MAKING.forEach((label, i) => later(f, (i * VIDEO_MS) / MAKING.length, () => makingLabel(`p-${st.id}`, label)));
      later(f, VIDEO_MS, () => videoDone(f, load(), st));
    });
  };
  if (auto) later(f, BEAT.reference, () => go(true));
  else f.pending = { kind: "decision", id: eid, go };
}

// What the generating tile says it is doing right now.
function makingLabel(pid: string, label: string) {
  const s = load();
  const p = s.proposals[pid];
  if (!p || p.status !== "draft") return;
  const drafts = Object.fromEntries(Object.entries(p.drafts).map(([k, d]) => [k, d?.video?.state === "rendering" ? { ...d, video: { ...d.video, label } } : d]));
  s.proposals[pid] = { ...p, drafts };
  persist();
  emit({ type: "proposal", proposal: s.proposals[pid] });
}

// Stop 7: Higgsfield makes the clip (generating), then stop 8: it waits for a yes, or posts by itself.
function ready(s: WsState, st: SampleTrend) {
  const pid = `p-${st.id}`;
  const cur = s.trends.find((x) => x.id === st.id);
  if (!cur || s.proposals[pid]) return;
  const c = s.company ?? withNever(wsById(activeId()).company);
  const proposal: Proposal = {
    id: pid, trendId: st.id, title: st.title, why: st.angle, score: cur.score, sources: st.sources as Source[],
    drafts: packFor(st, c, "first"), priceCredits: PRICE, status: "draft", createdAt: new Date().toISOString(),
    learnedFrom: `Tone from your company card: ${c.tone ? c.tone.charAt(0).toLowerCase() + c.tone.slice(1).replace(/\.$/, "") : "plain"}.`,
  };
  s.proposals[pid] = proposal;
  s.trends = s.trends.map((x) => (x.id === st.id ? { ...x, proposalId: pid } : x));
  persist();
  emit(ev("Video", "make", "Making the video", "Higgsfield is generating the clip. (SAMPLE)", { trendId: st.id }));
  emit({ type: "proposal", proposal });
}
function videoDone(f: Flow, s: WsState, st: SampleTrend) {
  const p = s.proposals[`p-${st.id}`];
  if (!p || p.status !== "draft") return;
  s.proposals[p.id] = { ...p, drafts: renderVideo(p.drafts, "ready") };
  persist();
  emit(ev("Video", "ready", "Video ready", "The clip is made. (SAMPLE)", { trendId: st.id }));
  emit({ type: "proposal", proposal: s.proposals[p.id] });
  if (s.mode.mode === "autopilot") later(f, 1500, () => void accept(p.id));
  else f.pending = { kind: "approve", id: p.id };
}

// Stop 9: after a yes, the post goes out to each channel in turn.
function fanOut(id: string) {
  const f = flow;
  const s = load();
  const p = s.proposals[id];
  if (!f || !p) return;
  if (f.pending?.kind === "approve") f.pending = null;
  const all = Object.values(s.proposals);
  const open = s.mode.channels.filter((c) => usedThisWeek(all, c) < (s.mode.cadence?.[c] ?? 1));
  for (const c of s.mode.channels.filter((c) => !open.includes(c))) emit(ev("Publisher", "think", `${LABEL[c]}: next week`, `This week's ${LABEL[c]} posts are used up, so this one skips it.`, { trendId: p.trendId }));
  if (!open.length) f.busy = false;
  open.forEach((c, i) =>
    later(f, (i + 1) * POST_GAP, () => {
      void publish(id, c).then((np) => {
        emit({ type: "proposal", proposal: np });
        emit(ev("Publisher", "make", `Posted on ${LABEL[c]}`, `“${p.title}” is live on ${LABEL[c]}. (SAMPLE: nothing is really posted)`, { trendId: p.trendId }));
        if (i === open.length - 1) f.busy = false;
      });
    }),
  );
}

// The presenter's controls (dock menu, keys, POST /api/notch/simulate).
export function simulate(kind: "event" | "minor" | "next" | "restart") {
  const f = flow;
  const w = wsById(activeId());
  if (kind === "restart") return replayAgain();
  if (!f) return Promise.resolve({ ok: false });
  const story = storyFor(w);
  if (kind === "next") {
    const p = f.pending;
    if (p?.kind === "next" || p?.kind === "ask") p.go();
    else if (p?.kind === "decision") p.go(true);
    else if (p?.kind === "approve") void accept(p.id);
    else if (f.watching && !f.busy) return simulate("event");
    return Promise.resolve({ ok: true });
  }
  if (!f.watching || f.busy) return Promise.resolve({ ok: false });
  // Below the threshold the person sees nothing: the Monitor only ticks its last check (team, 2026-12-03).
  if (kind === "minor" && story.rejected) {
    const m = researchFor(w).monitors.find((x) => x.id === story.rejected?.watch);
    const x = m && load().watches.find((y) => y.id === m.id);
    if (m && x?.on) emit(kev("monitor_checked", m.method, `${x.label}: nothing new`, { watchId: m.id }));
  }
  if (kind === "event" && story.fires) {
    const d = story.fires;
    const st = typeof d.trend === "string" ? w.trends.find((x) => x.id === d.trend) : d.trend;
    if (st) decide(f, w, d, { ...st, angle: d.angle ?? st.angle });
  }
  return Promise.resolve({ ok: true });
}
// "Make a video" / "Skip" on the decision card (canvas or notch).
export function decideEvent(make: boolean, eventId?: string) {
  const p = flow?.pending;
  if (p?.kind === "decision" && (!eventId || eventId === p.id)) p.go(make);
  return Promise.resolve({ ok: true });
}
export function setStepMode(on: boolean) {
  stepMode = on;
  if (!on && flow?.pending?.kind === "next") flow.pending.go();
  return Promise.resolve({ ok: true });
}
export function getStepMode() {
  return stepMode;
}
// "Where to post?" answered: only these channels get the posts, nothing about channels is asked later.
export function pickChannels(picked: { channel: Channel; perWeek: number }[]) {
  const s = load();
  const ok = picked.filter((x) => ["linkedin", "instagram"].includes(x.channel));
  if (!ok.length) return Promise.reject(new Error("Pick at least one channel."));
  const cadence = { ...s.mode.cadence, ...Object.fromEntries(ok.map((x) => [x.channel, Math.max(1, Math.min(7, Math.round(x.perWeek) || 1))])) };
  const handle = `@${host(s.company?.url ?? "").replace(/\./g, "_")}`;
  const accounts = { ...s.mode.accounts, ...Object.fromEntries(ok.map((x) => [x.channel, handle])) };
  s.mode = { ...s.mode, channels: ok.map((x) => x.channel), cadence, accounts };
  persist();
  emit(ev("Writer", "ask_resolved", "Posting to " + ok.map((x) => `${LABEL[x.channel]} ${cadence[x.channel]}x a week`).join(", "), "channels"));
  const go = flow?.afterChannels;
  if (flow) flow.afterChannels = undefined;
  go?.();
  return wait(s.mode, 0);
}
// The open question is answered: a file came in, the user skipped, or the notch said go on.
export function continueReplay() {
  const p = flow?.pending;
  if (p?.kind === "ask") p.go();
  return Promise.resolve({ ok: true });
}

export function startReplay(onMessage: (m: LiveMessage) => void): () => void {
  listener = onMessage;
  emitNow = emit;
  const s = load();
  s.trends.slice().reverse().forEach((trend) => onMessage({ type: "trend", trend }));
  Object.values(s.proposals).forEach((proposal) => onMessage({ type: "proposal", proposal }));
  // The flow lives as long as the page and its company; a view that reconnects only takes over the listening.
  if (s.company && (!flow || flow.ws !== activeId())) {
    // After a reload in the middle of watching, the flow picks up at watching; earlier stops start over.
    const watching = s.watches.some((w) => w.on) && (s.log ?? []).some((e: ActivityEvent) => e.kind === "idle");
    const crawled = (s.log ?? []).some((e: ActivityEvent) => e.kind === "research_search" || e.kind === "research_fetch");
    const w = wsById(activeId());
    if (watching) {
      flow = { ws: activeId(), pending: null, watching: false, busy: false, timers: [] };
      watch(flow, w);
    } else if (crawled) {
      // A reload mid-crawl never asks the cards again: it goes on to the Monitors and watching (152).
      const f: Flow = { ws: activeId(), pending: null, watching: false, busy: false, timers: [] };
      flow = f;
      const ms: Step[] = [];
      monitorSteps(w, ms);
      runSteps(f, ms, () => watch(f, w));
    } else begin(w);
  }
  return () => {
    if (listener === onMessage) listener = null;
  };
}
