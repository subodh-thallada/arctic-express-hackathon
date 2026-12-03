// The one client the screens use. NEXT_PUBLIC_API_BASE empty = built-in sample data and a
// scripted live replay; set = the teammates' backend. Wiring guide: web/README.md.
import * as sample from "./sample";
import { workspaceFor } from "./workspace";

// ---- Shapes the backend returns -------------------------------------------------------

export type Channel = "linkedin" | "instagram" | "x" | "youtube" | "tiktok";
export const CHANNELS: { id: Channel; label: string }[] = [
  { id: "linkedin", label: "LinkedIn" },
  { id: "instagram", label: "Instagram Reel" },
  { id: "x", label: "X" },
  { id: "youtube", label: "YouTube" },
  { id: "tiktok", label: "TikTok" },
];

export type Company = {
  url: string;
  // Running counts for the Patterns panel (sources read, posts scanned, references found); SAMPLE in the sample.
  stats?: { sources: number; posts: number; references: number };
  name: string;
  sells: string;
  audience: string;
  tone: string;
  team: string;
  competitors: string[];
  never?: string[]; // guardrails: things Kairos must never do for this company
};

export type Source = { url: string; title: string; site: string; date: string | null };

export type AgentName = "Watcher" | "Verifier" | "Writer" | "Video" | "Publisher" | "Keenable";
export const AGENTS: AgentName[] = ["Watcher", "Verifier", "Writer", "Video", "Publisher"];

// One thing an agent did. kind "trigger" = a trend crossed the threshold.
export type ActivityEvent = {
  id: string;
  agent: AgentName;
  action: string; // "Reading", "Checking", "Writing the LinkedIn post" ...
  kind: "read" | "think" | "score" | "refuse" | "trigger" | "make" | "ready" | "idle" | "ask_opened" | "ask_resolved" | "decision_opened" | "decision_resolved" | "reference_found" | KeenableKind;
  note: string; // one line of what it thinks
  sourceUrl?: string;
  trendId?: string;
  score?: number;
  at: string; // ISO time
  // Keenable events only (agent "Keenable"); see frontend/README.md "Keenable events".
  method?: "Search" | "Fetch" | "Monitor";
  result?: string; // one short line: "fieldnote.com: 14 pages", "New post on /releases"
  findingId?: string; // finding: the knowledge item it made
  watchId?: string; // monitor_*: the watch it concerns
  from?: string; // what it came from: "site", a drop id, or a finding id
  // decision_opened only (agent "Verifier"): Kairos judging what a Monitor brought in; see the README.
  event?: string; // what happened, one line: "Notion launched AI Meeting Notes"
  mark?: Knowledge["mark"];
  reasons?: { text: string; ok: boolean }[];
  verdict?: "make" | "skip";
  angle?: string;
  auto?: boolean; // decision_opened: Autopilot goes on by itself, so no buttons
};
export type KeenableKind = "research_search" | "research_fetch" | "finding" | "monitor_created" | "monitor_checked" | "monitor_fired";

// How a score was made: the four parts add up to the score (max 40 / 30 / 20 / 10).
export type ScoreParts = { sources: number; recency: number; movement: number; fit: number };
export const PART_MAX: ScoreParts = { sources: 40, recency: 30, movement: 20, fit: 10 };

export type TrendStatus = "watching" | "proposed" | "refused";
export type Trend = {
  id: string;
  title: string;
  kind: "competitor" | "community" | "topic";
  score: number; // 0-100, computed by the backend
  status: TrendStatus;
  reason?: string; // why refused, in plain words
  why?: string; // one line: how the agents read it
  parts?: ScoreParts;
  // A trending video this trend is about, shown with the platform's own player. Its format is remade;
  // its footage is never reused.
  reference?: { url: string; platform: Channel };
  sources: Source[];
  proposalId?: string;
  updatedAt: string;
};

// video.state: "still" = a still preview only (video is made on Accept), "rendering" = being made,
// "ready" = the clip (url may still be null in sample mode: a labelled placeholder).
export type Draft = { text: string; video?: { url: string | null; label: string; state?: "still" | "rendering" | "ready" } };

export type ProposalStatus = "draft" | "accepted" | "rejected" | "published" | "taken_down";
export type Proposal = {
  id: string;
  trendId: string;
  title: string;
  why: string;
  score: number;
  sources: Source[];
  drafts: Partial<Record<Channel, Draft>>;
  priceCredits: number;
  status: ProposalStatus;
  rejectReason?: string;
  learnedFrom?: string; // one line: which past decision shaped this draft
  autopilot?: boolean; // accepted and published by Autopilot, so it can be taken down
  published?: { channel: Channel; link: string | null }[];
  createdAt: string;
};

export type LedgerItem = {
  id: string;
  kind: "accepted" | "rejected" | "topup";
  title: string;
  credits: number; // signed: top-up positive, accept negative, reject 0
  proposalId?: string;
  reason?: string; // rejected: the one-click reason
  transactionId?: string; // the CREEM transaction behind a debit or top-up; never set in sample mode
  at: string;
};

// What a real Accept charged. Sample mode never returns it, so no fake transaction is ever shown.
export type Charge = { provider: "creem"; transactionId: string; test: boolean };

export type Wallet = { plan: string; credits: number; items: LedgerItem[] };

export type Mode = {
  mode: "approve" | "autopilot";
  dailyBudget: number;
  channels: Channel[];
  paused?: boolean; // "Pause everything": no watching, no drafts, no posts
  focus?: string; // "this week, focus on pricing news": what the watchers look at first
  videoTiming?: "on_accept" | "first"; // make the video after the yes (default) or before proposing
  // How often to post: Kairos picks the best moment inside it, and makes an evergreen piece if nothing moves.
  rhythm?: { count: number; per: "day" | "week" };
  follow?: Channel[]; // platform trend pages to follow (Instagram, TikTok, YouTube, LinkedIn, X)
  pinned?: Channel[]; // channels Kairos may never stop posting to
  cadence?: Partial<Record<Channel, number>>; // posts per week per channel; a channel at its limit waits for next week
  accounts?: Partial<Record<Channel, string>>; // the connected account per channel ("@creem_io"); sample: made up from the domain
};
export const CADENCES = [1, 2, 3, 5];
// Posts on a channel in the last 7 days, against its weekly limit.
export function usedThisWeek(proposals: Proposal[], c: Channel, now = Date.now()) {
  return proposals.filter((p) => (p.published ?? []).some((x) => x.channel === c) && now - Date.parse(p.createdAt) < 7 * 24 * 3600 * 1000).length;
}

// A trend from before the user joined: what Kairos would have done (Start, "What you missed").
export type Missed = { id: string; title: string; date: string | null; score: number; wouldPropose: boolean; reason?: string; sources: Source[] };

// A source the agents watch. The user can switch it off or add one.
export type Watch = {
  id: string;
  // How hot the trend this Monitor watches is right now, 0-100; at THRESHOLD.propose it is worth a video.
  heat?: number;
  direction?: "up" | "flat" | "down";
  points?: number[]; // the heat at each check, oldest first (the Patterns sparkline)
  trend?: string; // the trend it watches, in plain words
  evidence?: string; // one grey line of why it is moving ("312 comments today, your competitor")
  label: string;
  kind: "competitor" | "topic" | "community" | "site";
  target: string; // a URL or a search phrase
  on: boolean;
  addedByUser?: boolean;
  pinned?: boolean; // Kairos may never stop watching it
  from?: string; // the finding that made Kairos start watching it
};

// What Kairos knows about the company (the Intelligence stack): read from the site, learned from
// decisions, or added by the user. A pinned item is never changed or dropped by Kairos.
export type Knowledge = { id: string; kind: "voice" | "audience" | "rule" | "learned" | "note" | "finding"; text: string; origin: "kairos" | "user"; pinned?: boolean; from?: string /* "site" or a drop id */;
  mark?: "notion" | "reddit" | "hackernews" | "globe" | "file"; // whose mark the row shows
  fresh?: string; // how old what it says is: "2d", "today", or "file" for a dropped file
};

// What Kairos took from a decision (accept, reject with a reason, or an edit).
export type Learning = { id: string; text: string; from: "accept" | "reject" | "edit" | "drop" | "seed"; at: string; dropId?: string };

// "The drop": something the user gives Kairos so it gets better. Sample mode keeps files in the
// browser only (name and size, never uploaded).
export type DropKind = "own_post" | "demo" | "brand" | "document" | "liked_link" | "date" | "note";
export type Drop = { id: string; kind: DropKind; name: string; detail?: string; changed: string; at: string };

export type Workspace = { id: string; name: string; url: string };

// What the live stream carries (one SSE "message" each, JSON in data).
export type LiveMessage =
  | { type: "activity"; event: ActivityEvent }
  | { type: "trend"; trend: Trend }
  | { type: "proposal"; proposal: Proposal };

export const REJECT_REASONS = ["Off brand", "Not interesting", "Wrong facts"] as const;
// Score bands used on screen; the backend decides the status, these only colour the bar.
export const THRESHOLD = { propose: 80, refuse: 50 };

// ---- Calls --------------------------------------------------------------------------

const RAW = process.env.NEXT_PUBLIC_API_BASE ?? "";
// "same-origin": this app's own /api, which next.config.ts proxies to the backend, so the workspace cookie and the
// live stream stay on one origin (D-014).
const BASE = RAW === "same-origin" ? "" : RAW;
export const isSample = RAW === "";
// Wired or not, the demo runs the staged flow (every stop, the presenter's keys, the scripted content) on the
// built-in store, so it always runs end to end; the real backend is called alongside where it is wired in
// (README "Demo flow"). NEXT_PUBLIC_STAGED=0 turns the staging off and talks to the backend alone.
export const staged = isSample || process.env.NEXT_PUBLIC_STAGED !== "0";

async function call<T>(path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      method: body === undefined ? "GET" : "POST",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    // fetch only throws when nothing answered (down, wrong port, CORS): say that in words.
    throw new Error(`Cannot reach the backend at ${BASE}. Is it running, and does it allow this origin (CORS)?`);
  }
  if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
  return res.json() as Promise<T>;
}

export const api = {
  readSite: (url: string) => {
    return staged ? sample.readSite(url) : call<Company>("/api/company/read", { url });
  },
  saveCompany: (c: Company) => (staged ? sample.saveCompany(c) : call<Company>("/api/company", c)),
  getCompany: () => (staged ? sample.getCompany() : call<Company | null>("/api/company")),

  getTrends: () => (staged ? sample.getTrends() : call<Trend[]>("/api/trends")),
  getProposal: (id: string) => (staged ? sample.getProposal(id) : call<Proposal>(`/api/proposals/${id}`)),
  accept: (id: string) =>
    staged ? sample.accept(id) : call<{ proposal: Proposal; wallet: Wallet; charge?: Charge }>(`/api/proposals/${id}/accept`, {}),
  reject: (id: string, reason: string) =>
    staged ? sample.reject(id, reason) : call<Proposal>(`/api/proposals/${id}/reject`, { reason }),
  editDraft: (id: string, channel: Channel, text: string) =>
    staged ? sample.editDraft(id, channel, text) : call<Proposal>(`/api/proposals/${id}/edit`, { channel, text }),
  takeDown: (id: string) => (staged ? sample.takeDown(id) : call<Proposal>(`/api/proposals/${id}/takedown`, {})),
  getMissed: () => (staged ? sample.getMissed() : call<Missed[]>("/api/missed")),
  publish: (id: string, channel: Channel) =>
    staged ? sample.publish(id, channel) : call<Proposal>(`/api/proposals/${id}/publish`, { channel }),

  getWatches: () => (staged ? sample.getWatches() : call<Watch[]>("/api/watches")),
  setWatch: (id: string, on: boolean) => (staged ? sample.setWatch(id, on) : call<Watch[]>(`/api/watches/${id}`, { on })),
  addWatch: (target: string) => (staged ? sample.addWatch(target) : call<Watch[]>("/api/watches", { target })),
  pinWatch: (id: string, pinned: boolean) => (staged ? sample.pinWatch(id, pinned) : call<Watch[]>(`/api/watches/${id}/pin`, { pinned })),
  getKnowledge: () => (staged ? sample.getKnowledge() : call<Knowledge[]>("/api/knowledge")),
  addKnowledge: (text: string) => (staged ? sample.addKnowledge(text) : call<Knowledge[]>("/api/knowledge", { text })),
  removeKnowledge: (id: string) => (staged ? sample.removeKnowledge(id) : call<Knowledge[]>(`/api/knowledge/${id}/remove`, {})),
  pinKnowledge: (id: string, pinned: boolean) => (staged ? sample.pinKnowledge(id, pinned) : call<Knowledge[]>(`/api/knowledge/${id}/pin`, { pinned })),
  getDrops: () => (staged ? sample.getDrops() : call<Drop[]>("/api/drops")),
  addDrop: (d: { kind: DropKind; name: string; detail?: string }) => (staged ? sample.addDrop(d) : call<Drop[]>("/api/drops", d)),
  removeDrop: (id: string) => (staged ? sample.removeDrop(id) : call<Drop[]>(`/api/drops/${id}/remove`, {})),
  // The last agent events, oldest first (the live stream only carries what happens from now on).
  getActivity: () => (staged ? sample.getActivity() : call<ActivityEvent[]>("/api/activity")),
  getLearnings: () => (staged ? sample.getLearnings() : call<Learning[]>("/api/learnings")),

  // Workspaces: the demo switches between ready ones. A backend with one workspace may return [].
  getWorkspaces: () => (staged ? sample.getWorkspaces() : call<{ active: string; list: Workspace[] }>("/api/workspaces")),
  // Wired and staged: point the backend at its existing workspace for this site, so the wallet is real. Never
  // saves or reads a company there; true when one was selected.
  bindWorkspace: async (site: string) => {
    if (isSample || !staged) return false;
    const w = workspaceFor((await call<{ active: string; list: Workspace[] }>("/api/workspaces")).list, site);
    if (!w) return false;
    await call("/api/workspaces/select", { id: w.id });
    return true;
  },
  selectWorkspace: (id: string) =>
    staged ? sample.selectWorkspace(id) : call<{ active: string; list: Workspace[] }>("/api/workspaces/select", { id }),

  // Money is never staged: wired, the wallet, top-up and subscription are the backend's and real CREEM (170, 175).
  getWallet: () => (isSample ? sample.getWallet() : call<Wallet>("/api/wallet")),
  // Returns the CREEM checkout URL to open. Sample: a labelled TEST step, no real payment.
  topUp: () => (isSample ? sample.topUp() : call<{ checkoutUrl: string; test: boolean }>("/api/wallet/topup", {})),
  subscribe: () => (isSample ? sample.subscribe() : call<{ checkoutUrl: string; test: boolean }>("/api/wallet/subscribe", {})),
  getMode: () => (staged ? sample.getMode() : call<Mode>("/api/mode")),
  setMode: (m: Mode) => (staged ? sample.setMode(m) : call<Mode>("/api/mode", m)),

  // Live agents and trends. Backend: SSE at /api/live. Returns a stop function.
  live(onMessage: (m: LiveMessage) => void): () => void {
    if (staged) return sample.startReplay(onMessage);
    const es = new EventSource(BASE + "/api/live");
    es.onmessage = (e) => {
      try {
        onMessage(JSON.parse(e.data) as LiveMessage);
      } catch {
        // one malformed message must not stop the stream
      }
    };
    return () => es.close();
  },
  // Sample only: restart the scripted replay from the beginning.
  resetSample: () => sample.reset(),
  // Replays the stored day of events (labelled REPLAY on screen); a backend answers POST /api/replay.
  replay: () => (staged ? sample.replayAgain() : call<{ ok: boolean }>("/api/replay", {})),
  // Answer the open "Any file to add?" question and go on (the backend has no such pause yet).
  continueReplay: () => (staged ? sample.continueReplay() : Promise.resolve({ ok: true })),
  // The demo flow's presenter controls and its waiting buttons (README "Demo flow"); sample replay only, the
  // backend has no scripted flow yet.
  simulate: (what: "event" | "minor" | "next" | "restart") => (staged ? sample.simulate(what) : Promise.resolve({ ok: false })),
  decideEvent: (make: boolean, eventId?: string) => (staged ? sample.decideEvent(make, eventId) : Promise.resolve({ ok: false })),
  setStepMode: (on: boolean) => (staged ? sample.setStepMode(on) : Promise.resolve({ ok: false })),
  pickChannels: (picked: { channel: Channel; perWeek: number }[]) =>
    staged
      ? sample.pickChannels(picked).then(async (m) => {
          // Wired: on Start the real read begins too; the flow never waits on it (8 s, errors swallowed) (146).
          const url = !isSample ? (await sample.getCompany())?.url : undefined;
          if (url) {
            const ctl = new AbortController();
            const t = setTimeout(() => ctl.abort(), 8000);
            void fetch(`${BASE}/api/company/read`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }), signal: ctl.signal }).catch(() => undefined).finally(() => clearTimeout(t));
          }
          return m;
        })
      : Promise.resolve(null),
  // Sample only: stands in for the CREEM test checkout plus its webhook.
  sampleCompleteTopUp: () => sample.completeTestTopUp(),
};
