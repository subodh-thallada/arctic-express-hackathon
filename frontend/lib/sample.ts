// SAMPLE layer: what the screens show when no backend is set. Three ready workspaces (CREEM,
// Keenable, and the invented Fieldnote); state lives in this page only and starts over on each load. The live
// screen replays a script built from real, verified source pages.
import type {
  Knowledge, ActivityEvent, AgentName, Channel, Company, Draft, Drop, DropKind, Learning, LiveMessage, Missed, Mode, Proposal, Source, Trend, Wallet, Watch, Workspace,
} from "./api";
import { SAMPLE_TRENDS } from "./sample-trends";
import { CREEM_WS, KEENABLE_WS } from "./sample-sponsors";
import type { SampleInsight, SampleResearch, SampleTrend, SampleWorkspace } from "./sample-types";
import { sampleScoreParts } from "./score";

const KEY = "kairos-sample-v3";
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
    mode: { mode: "approve", dailyBudget: 2, channels: ["linkedin", "x", "instagram", "youtube"], paused: false, focus: "", videoTiming: "first", rhythm: { count: 1, per: "day" }, follow: ["linkedin", "x"] },
    watches: [], // Keenable starts the Monitors itself, from what it finds (the replay's research steps)
    learnings: [],
    replayDone: false,
  };
}

let mem: State | null = null;
function root(): State {
  if (mem) return mem;
  // One source of truth for the demo: every page load starts the same replay from the empty canvas, so
  // nothing an earlier visit or an earlier build stored can show through.
  try {
    if (typeof localStorage !== "undefined")
      Object.keys(localStorage).filter((k) => k.startsWith("kairos-")).forEach((k) => localStorage.removeItem(k));
  } catch {
    /* private mode: nothing stored */
  }
  mem = { active: null, ws: {} };
  return mem;
}
function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(mem));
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
  running?.stop();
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
  continueReplay();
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
  s.proposals[id] = { ...p, status: "accepted", drafts: renderVideo(p.drafts, "rendering") };
  if (Object.values(p.drafts).some((d) => d?.video?.state === "still")) {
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
  if ((m.focus ?? "") !== (before.focus ?? "")) {
    const hits = focusWatches(s, m.focus ?? "");
    emitNow?.(ev("Watcher", "think", m.focus ? `New focus: ${m.focus}` : "Focus cleared",
      m.focus ? (hits.length ? `Checking first: ${hits.slice(0, 3).join(", ")}. (SAMPLE)` : "No watch matches it yet: add one below. (SAMPLE)") : "Back to the normal order."));
  }
  if (!!m.paused !== !!before.paused) {
    emitNow?.(ev("Watcher", m.paused ? "idle" : "think", m.paused ? "Paused" : "Running again", m.paused ? "Nothing is watched, made or posted until you resume." : "Picking up where it stopped."));
    if (!m.paused) flushPaused();
  }
  return wait(m, 100);
}

// Play the scripted day again for the active company: trends, packs and the agent log start over;
// the company, its sources, its files and the wallet stay as the user left them.
export function replayAgain() {
  running?.stop();
  const r = root();
  const id = activeId();
  const old = wsState(id);
  const fresh = freshWs(wsById(id));
  r.ws[id] = { ...fresh, company: old.company, watches: old.watches.filter((w) => w.addedByUser), drops: old.drops, wallet: old.wallet, kn: old.kn };
  persist();
  return Promise.resolve({ ok: true });
}

export function reset() {
  running?.stop();
  mem = { active: null, ws: {} };
  persist();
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

// A gate step holds every later step until the user (or the notch) answers, or ASK_MS passes.
type Step = { at: number; run: (emit: (m: LiveMessage) => void, s: WsState) => void; gate?: boolean };
const ASK_MS = 8000;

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
const CALL_MS = [2100, 1700, 2400, 1900, 2200, 1800, 2300, 2000, 1900];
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
  const free = [600, 1100]; // two workers
  let end = 0;
  r.steps.forEach((st, i) => {
    const wk = free[0] <= free[1] ? 0 : 1;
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
  // Before the Monitors: one quiet question, "Any file to add?", that waits up to ASK_MS.
  steps.push({ at: end + 500, gate: true, run: (emit) => emit(ev("Writer", "ask_opened", "Any file to add?", "context")) });
  let t = end + 700;
  r.monitors.forEach((m) => {
    t += 1100;
    steps.push({ at: t, run: (emit, s) => {
      const label = fill(m.label, s);
      if (!s.watches.some((x) => x.id === m.id)) s.watches = [...s.watches, { id: m.id, label, kind: m.kind, target: fill(m.target, s), on: true, from: `k-${m.from}` }];
      emit(kev("monitor_created", m.method, label, { watchId: m.id, from: `k-${m.from}` }));
    } });
  });
  r.monitors.forEach((m) => {
    t += 500;
    steps.push({ at: t, run: (emit, s) => emit(kev("monitor_checked", m.method, `${fill(m.label, s)}: nothing new`, { watchId: m.id })) });
  });
  return t + 800;
}

// While the replay runs, the Monitors keep checking: a quiet check every couple of seconds.
function checkSteps(w: SampleWorkspace, steps: Step[], from: number, to: number) {
  const ms = researchFor(w).monitors;
  if (!ms.length) return;
  let i = 0;
  for (let t = from + 1200; t < to; t += 2600) {
    const m = ms[i++ % ms.length];
    steps.push({ at: t, run: (emit, s) => { const x = s.watches.find((x) => x.id === m.id); if (x?.on) emit(kev("monitor_checked", m.method, `${x.label}: nothing new`, { watchId: m.id })); } });
  }
}

// A source the trend script reads is what a Monitor fired on: the one that watches its site, else the
// first Search monitor.
function fired(s: WsState, w: SampleWorkspace, src: { site: string; url: string; title: string }) {
  const ms = researchFor(w).monitors.filter((m) => s.watches.find((x) => x.id === m.id)?.on);
  const own = ms.find((m) => m.kind === "site" && host(m.target).endsWith(src.site.replace(/^www\./, "")));
  const m = own ?? ms.find((x) => x.method === "Search") ?? ms[0];
  if (!m) return null;
  const path = (() => { try { return new URL(src.url).pathname.split("/").filter(Boolean)[0]; } catch { return ""; } })();
  return kev("monitor_fired", m.method, own ? `New post on /${path || ""}` : `${src.site}: 1 new result`, { watchId: m.id, sourceUrl: src.url });
}

function buildScript(w: SampleWorkspace): Step[] {
  const steps: Step[] = [];
  const start = researchSteps(w, steps);
  let t = start;
  const order = [...w.trends].sort((a, b) => (a.strength === "strong" ? 1 : 0) - (b.strength === "strong" ? 1 : 0));
  order.forEach((st) => {
    st.sources.forEach((src) => {
      steps.push({
        at: t,
        run: (emit, s) => {
          if (!siteOn(s, src.site)) {
            emit(ev("Watcher", "think", `Skipping ${src.site}`, "You switched this source off.", { trendId: st.id }));
            return;
          }
          const prev = s.trends.find((x) => x.id === st.id);
          const found = [...(prev?.sources ?? []), src as Source];
          const first = found.length === 1;
          const tag = inFocus(s, st) ? "In focus · " : "";
          const f = fired(s, w, src);
          if (f) emit(f);
          emit(ev(first ? "Watcher" : "Verifier", "read", first ? `Reading ${src.site}` : `Checking a second source on ${src.site}`,
            tag + (first ? `Something moved: “${st.title}”` : `Same story, independent site. ${found.length} sources now.`), { sourceUrl: src.url, trendId: st.id }));
          const parts = st.parts && found.length === st.sources.length ? st.parts : sampleScoreParts(found);
          const tr: Trend = { id: st.id, title: st.title, kind: st.kind, score: total(parts), parts, why: st.note, status: "watching", sources: found, updatedAt: new Date().toISOString() };
          upsertTrend(s, tr);
          emit({ type: "trend", trend: tr });
        },
      });
      t += 1500;
    });
    const verdictAt = t;
    steps.push({
      at: verdictAt,
      run: (emit, s) => {
        const cur = s.trends.find((x) => x.id === st.id);
        if (!cur) return;
        if (st.strength === "weak" || cur.score < 50) {
          const tr: Trend = { ...cur, status: "refused", reason: st.refusal ?? "Too few sources left", updatedAt: new Date().toISOString() };
          upsertTrend(s, tr);
          emit({ type: "trend", trend: tr });
          emit(ev("Verifier", "refuse", "Not proposing", `${tr.reason}. Not confident enough: not proposed.`, { trendId: st.id, score: tr.score }));
        } else if (st.strength === "middle" || cur.score < 80) {
          emit(ev("Verifier", "think", "Keeping an eye on it", st.note, { trendId: st.id, score: cur.score }));
        } else {
          const tr: Trend = { ...cur, status: "proposed", proposalId: `p-${st.id}`, updatedAt: new Date().toISOString() };
          upsertTrend(s, tr);
          emit({ type: "trend", trend: tr });
          emit(ev("Verifier", "trigger", "Trend confirmed", `${st.note} Score ${cur.score}: making the pack now.`, { trendId: st.id, score: cur.score }));
        }
      },
    });
    if (st.strength === "strong") {
      const make = (dt: number, agent: AgentName, action: string, note: (s: WsState) => string) =>
        steps.push({ at: verdictAt + dt, run: (emit, s) => { if (s.trends.find((x) => x.id === st.id)?.status === "proposed") emit(ev(agent, "make", action, note(s), { trendId: st.id })); } });
      make(1200, "Writer", "Writing the LinkedIn post", () => `Angle: ${st.angle}`);
      make(2000, "Video", "Planning the short video", (s) => s.mode.videoTiming === "first"
        ? "Making it now, before you see the pack. Hook, then the product. No real faces or voices. (SAMPLE)"
        : "Storyboard and a still only. The clip is made after your yes. (SAMPLE)");
      make(2600, "Writer", "Writing the X post", () => "Same idea, cut short. All new words, nothing copied.");
      make(3900, "Writer", "Checking your never list", (s) => `Kept: ${(s.company?.never ?? NEVER).join(" · ")}.`);
      steps.push({ at: verdictAt + 5200, run: (emit, s) => ready(emit, s, st) });
      // Making a clip takes a while; the pack waits in a generating state until it is done.
      steps.push({ at: verdictAt + 5200 + VIDEO_MS, run: (emit, s) => videoDone(emit, s, st) });
    }
    t += st.strength === "strong" ? 9000 : 1500;
  });
  checkSteps(w, steps, start, t);
  steps.push({ at: t, run: (emit, s) => { s.replayDone = true; emit(ev("Watcher", "idle", "Watching", "All watches checked. Next check in 10 minutes.")); } });
  return steps.sort((a, b) => a.at - b.at);
}

const VIDEO_MS = 14000; // long enough that the next clip starts before this one is done, as when several render at once

// One video at a time: the next one starts only once the one before was decided, so a step that comes
// early waits and looks again.
const LATER = 1500;
function later(f: (emit: (m: LiveMessage) => void, s: WsState) => void) {
  const active = activeId();
  setTimeout(() => {
    if (emitNow && activeId() === active) f(emitNow, load());
  }, LATER);
}

function videoDone(emit: (m: LiveMessage) => void, s: WsState, st: SampleTrend) {
  const p = s.proposals[`p-${st.id}`];
  if (!p) {
    if (s.trends.find((x) => x.id === st.id)?.status === "proposed") later((e, s2) => videoDone(e, s2, st));
    return;
  }
  if (!Object.values(p.drafts).some((d) => d?.video?.state === "rendering")) return;
  const left = VIDEO_MS - (Date.now() - Date.parse(p.createdAt));
  if (left > 200) {
    const active = activeId();
    setTimeout(() => { if (emitNow && activeId() === active) videoDone(emitNow, load(), st); }, left);
    return;
  }
  s.proposals[p.id] = { ...p, drafts: renderVideo(p.drafts, "ready") };
  emit(ev("Video", "ready", "Video ready", "The clip is made. It waits for your yes. (SAMPLE)", { trendId: st.id }));
  emit({ type: "proposal", proposal: s.proposals[p.id] });
}

function ready(emit: (m: LiveMessage) => void, s: WsState, st: SampleTrend) {
  const pid = `p-${st.id}`;
  const cur = s.trends.find((x) => x.id === st.id);
  if (s.proposals[pid] || cur?.status !== "proposed") return; // never reset a decision made on an earlier visit
  if (Object.values(s.proposals).some((x) => x.status === "draft")) return later((e, s2) => ready(e, s2, st));
  const c = s.company ?? withNever(wsById(activeId()).company);
  const lesson = s.learnings[0];
  const proposal: Proposal = {
    id: pid, trendId: st.id, title: st.title, why: st.note, score: cur.score, sources: st.sources as Source[],
    drafts: packFor(st, c, s.mode.videoTiming), priceCredits: PRICE, status: "draft", createdAt: new Date().toISOString(),
    learnedFrom: lesson ? lesson.text : `Tone from your company card: ${c.tone.charAt(0).toLowerCase() + c.tone.slice(1).replace(/\.$/, "")}.`,
  };
  s.proposals[pid] = proposal;
  emit(ev("Publisher", "ready", "Waiting for your yes", "Pack ready. Nothing is posted or charged until you accept.", { trendId: st.id }));
  emit({ type: "proposal", proposal });
  if (s.mode.mode === "autopilot") setTimeout(() => autopilot(emit, proposal), 900);
}

function autopilot(emit: (m: LiveMessage) => void, p: Proposal) {
  const s = load();
  const today = new Date().toDateString();
  const spent = s.wallet.items.filter((x) => x.kind === "accepted" && new Date(x.at).toDateString() === today).reduce((n, x) => n - x.credits, 0);
  const channel = s.mode.channels[0];
  if (s.mode.paused || !channel || spent + p.priceCredits > s.mode.dailyBudget || s.wallet.credits < p.priceCredits) {
    emit(ev("Publisher", "think", "Holding for a human", "Outside the autopilot limits: this one waits for you.", { trendId: p.trendId }));
    return;
  }
  emit(ev("Publisher", "make", "Accepting on autopilot", `Inside today's budget (${spent + p.priceCredits} of ${s.mode.dailyBudget} credits).`, { trendId: p.trendId }));
  void accept(p.id)
    .then(() => publish(p.id, channel))
    .then(() => {
      const st = load();
      st.proposals[p.id] = { ...st.proposals[p.id], autopilot: true };
      persist();
      emit({ type: "proposal", proposal: st.proposals[p.id] });
      emit(ev("Publisher", "make", "Published on autopilot (SAMPLE)", `Marked as posted on ${LABEL[channel]}. You can take it down from the pack.`, { trendId: p.trendId }));
      if (typeof window !== "undefined") window.dispatchEvent(new Event("wallet-changed"));
    });
}

let running: { stop: () => void } | null = null;
let gateOpen: (() => void) | null = null;
// The open question is answered: a file came in, the user skipped, or the notch said go on.
export function continueReplay() {
  gateOpen?.();
  return Promise.resolve({ ok: true });
}
let emitNow: ((m: LiveMessage) => void) | null = null;
let paused: (() => void)[] = [];
function flushPaused() {
  const q = paused;
  paused = [];
  q.forEach((f, i) => setTimeout(f, 500 + i * 900));
}

const LOG_MAX = 160;
export function getActivity() {
  return wait(load().log ?? [], 0);
}

export function startReplay(listener: (m: LiveMessage) => void): () => void {
  // Every agent event is also kept, so a view opened later can draw what already happened.
  const onMessage = (m: LiveMessage) => {
    if (m.type === "activity") {
      const s = load();
      s.log = [...(s.log ?? []), m.event].slice(-LOG_MAX);
      persist();
    }
    listener(m);
  };
  running?.stop();
  paused = [];
  emitNow = onMessage;
  const s = load();
  s.trends.slice().reverse().forEach((trend) => onMessage({ type: "trend", trend }));
  Object.values(s.proposals).forEach((proposal) => onMessage({ type: "proposal", proposal }));
  if (s.mode.paused) onMessage(ev("Watcher", "idle", "Paused", "Nothing is watched, made or posted until you resume."));
  if (s.replayDone) {
    if (!s.mode.paused) onMessage(ev("Watcher", "idle", "Watching", "All watches checked. Next check in 10 minutes."));
    return () => { emitNow = null; };
  }
  if (s.mode.focus) onMessage(ev("Watcher", "think", `Focus: ${s.mode.focus}`, "Matching sources are read first and marked “In focus”. (SAMPLE)"));
  // Resume where an earlier visit stopped; each step reads the latest state, so a decision made
  // in the meantime is never overwritten. While paused, steps queue up and run on resume.
  const active = activeId();
  const steps = buildScript(wsById(active));
  const from = s.replayStep ?? 0;
  const base = from > 0 ? (steps[from]?.at ?? 0) - 300 : 0;
  let stopped = false;
  const gateAt = steps.findIndex((x, i) => i >= from && x.gate);
  const held: (() => void)[] = [];
  const timers: ReturnType<typeof setTimeout>[] = [];
  steps.slice(from).forEach((st, k) => {
    const run = () => {
      if (stopped || activeId() !== active) return;
      const cur = load();
      if (cur.mode.paused) { paused.push(run); return; }
      st.run(onMessage, cur);
      cur.replayStep = Math.max(cur.replayStep ?? 0, from + k + 1);
      persist();
      if (st.gate) {
        gateOpen = () => {
          gateOpen = null;
          clearTimeout(timeout);
          onMessage(ev("Writer", "ask_resolved", "Going on", "context"));
          const t0 = st.at;
          held.splice(0).forEach((f, i) => timers.push(setTimeout(f, Math.max(0, steps[gateAt + 1 + i].at - t0))));
        };
        const timeout = setTimeout(() => gateOpen?.(), ASK_MS);
        timers.push(timeout);
      }
    };
    if (gateAt >= 0 && from + k > gateAt) held.push(run);
    else timers.push(setTimeout(run, st.at - base));
  });
  const stop = () => { stopped = true; gateOpen = null; timers.forEach(clearTimeout); emitNow = null; };
  running = { stop };
  return stop;
}
