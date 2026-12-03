// SAMPLE layer: what the screens show when no backend is set. State lives in this browser only
// (localStorage); the live screen replays a script built from real, verified source pages.
import type {
  ActivityEvent, AgentName, Channel, Company, Draft, LiveMessage, Mode, Proposal, Source, Trend, Wallet,
} from "./api";
import { SAMPLE_TRENDS, type SampleTrend } from "./sample-trends";
import { sampleScore } from "./score";

const KEY = "agency-sample-v1";
const PRICE = 1; // credits per accepted piece; the real price is the team's to set

type State = {
  company: Company | null;
  trends: Trend[];
  proposals: Record<string, Proposal>;
  wallet: Wallet;
  mode: Mode;
  replayDone: boolean;
};

const SAMPLE_COMPANY: Company = {
  url: "https://fieldnote.example",
  name: "Fieldnote (SAMPLE)",
  sells: "AI meeting notes that write the summary and the follow-ups for you",
  audience: "Small teams that live in back-to-back calls",
  tone: "Plain, friendly, a little dry",
  team: "Three founders, no marketing hire",
  competitors: ["Otter.ai", "Fireflies.ai", "Granola", "Fathom"],
};

function fresh(): State {
  return {
    company: null,
    trends: [],
    proposals: {},
    wallet: {
      plan: "Pay per yes",
      credits: 3,
      items: [{ id: "l-start", kind: "topup", title: "Starter credits (SAMPLE)", credits: 3, at: new Date().toISOString() }],
    },
    mode: { mode: "approve", dailyBudget: 2, channels: ["linkedin", "x"] },
    replayDone: false,
  };
}

let mem: State | null = null;
function load(): State {
  if (mem) return mem;
  try {
    const raw = typeof localStorage === "undefined" ? null : localStorage.getItem(KEY);
    mem = raw ? (JSON.parse(raw) as State) : fresh();
  } catch {
    mem = fresh();
  }
  return mem;
}
function save(s: State) {
  mem = s;
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* private mode: memory only */
  }
}
const wait = <T>(v: T, ms = 250) => new Promise<T>((r) => setTimeout(() => r(structuredClone(v)), ms));

// ---- Company --------------------------------------------------------------------------

export function readSite(url: string) {
  const c = { ...SAMPLE_COMPANY, url: url.trim() || SAMPLE_COMPANY.url };
  return wait(c, 1400);
}
export function saveCompany(c: Company) {
  const s = load();
  save({ ...s, company: c });
  return wait(c);
}
export function getCompany() {
  return wait(load().company, 0);
}

// ---- Trends and proposals ----------------------------------------------------------------

export function getTrends() {
  return wait(load().trends, 0);
}
export function getProposal(id: string) {
  const p = load().proposals[id];
  return p ? wait(p, 150) : Promise.reject(new Error("This proposal does not exist (any more)."));
}

export function accept(id: string) {
  const s = load();
  const p = s.proposals[id];
  if (!p) return Promise.reject(new Error("This proposal does not exist (any more)."));
  if (p.status !== "draft") return wait({ proposal: p, wallet: s.wallet }); // a double click charges once
  if (s.wallet.credits < p.priceCredits)
    return Promise.reject(new Error("Not enough credits. Top up to accept this piece."));
  const np: Proposal = { ...p, status: "accepted" };
  const wallet: Wallet = {
    ...s.wallet,
    credits: s.wallet.credits - p.priceCredits,
    items: [
      { id: `l-${id}`, kind: "accepted", title: p.title, credits: -p.priceCredits, proposalId: id, at: new Date().toISOString() },
      ...s.wallet.items,
    ],
  };
  save({ ...s, proposals: { ...s.proposals, [id]: np }, wallet });
  return wait({ proposal: np, wallet }, 500);
}

export function reject(id: string, reason: string) {
  const s = load();
  const p = s.proposals[id];
  if (!p) return Promise.reject(new Error("This proposal does not exist (any more)."));
  if (p.status !== "draft") return wait(p);
  const np: Proposal = { ...p, status: "rejected", rejectReason: reason };
  const wallet: Wallet = {
    ...s.wallet,
    items: [{ id: `l-${id}`, kind: "rejected", title: p.title, credits: 0, proposalId: id, at: new Date().toISOString() }, ...s.wallet.items],
  };
  save({ ...s, proposals: { ...s.proposals, [id]: np }, wallet });
  return wait(np);
}

export function editDraft(id: string, channel: Channel, text: string) {
  const s = load();
  const p = s.proposals[id];
  if (!p) return Promise.reject(new Error("This proposal does not exist (any more)."));
  const np: Proposal = { ...p, drafts: { ...p.drafts, [channel]: { ...p.drafts[channel], text } } };
  save({ ...s, proposals: { ...s.proposals, [id]: np } });
  return wait(np);
}

export function publish(id: string, channel: Channel) {
  const s = load();
  const p = s.proposals[id];
  if (!p || p.status === "draft" || p.status === "rejected")
    return Promise.reject(new Error("Accept the piece before publishing it."));
  const published = [...(p.published ?? []).filter((x) => x.channel !== channel), { channel, link: null }];
  const np: Proposal = { ...p, status: "published", published };
  save({ ...s, proposals: { ...s.proposals, [id]: np } });
  return wait(np, 600);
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
  const wallet: Wallet = {
    ...s.wallet,
    credits: s.wallet.credits + credits,
    items: [{ id: `l-top-${Date.now()}`, kind: "topup", title: "Top-up, TEST payment (SAMPLE)", credits, at: new Date().toISOString() }, ...s.wallet.items],
  };
  save({ ...s, wallet });
  return wait(wallet, 900);
}
export function getMode() {
  return wait(load().mode, 0);
}
export function setMode(m: Mode) {
  save({ ...load(), mode: m });
  return wait(m, 100);
}

export function reset() {
  mem = fresh();
  save(mem);
}

// ---- Scripted live replay -------------------------------------------------------------------

function draftsFor(t: SampleTrend): Partial<Record<Channel, Draft>> {
  const video = { url: null, label: "Video preview (SAMPLE): the generated clip plays here" };
  return {
    linkedin: {
      text: `${t.angle}\n\nWe built Fieldnote for teams who would rather talk than type. The summary and the follow-ups are written before you leave the call.\n\nWhat would you hand off first?`,
    },
    instagram: { text: `${t.angle} Fieldnote writes the notes, you keep talking.`, video },
    x: { text: `${t.angle}\n\nFieldnote writes the summary and the follow-ups while you talk.` },
    youtube: { text: `${t.angle} A 30-second look at notes that write themselves.`, video },
    tiktok: { text: `${t.angle} POV: the meeting ends and the notes are already done.`, video },
  };
}

type Step = { at: number; run: (emit: (m: LiveMessage) => void, s: State) => void };

function ev(agent: AgentName, kind: ActivityEvent["kind"], action: string, note: string, extra: Partial<ActivityEvent> = {}): LiveMessage {
  return { type: "activity", event: { id: `${agent}-${Math.random().toString(36).slice(2, 8)}`, agent, kind, action, note, at: new Date().toISOString(), ...extra } };
}

function upsertTrend(s: State, t: Trend) {
  s.trends = [t, ...s.trends.filter((x) => x.id !== t.id)].sort((a, b) => b.score - a.score);
}

// The script: each trend's sources are "found" one at a time; the score is recomputed from
// what has been found so far (web/lib/score.ts), so the bar moves for a reason.
function buildScript(): Step[] {
  const steps: Step[] = [];
  let t = 400;
  const order = [...SAMPLE_TRENDS].sort((a, b) => (a.strength === "strong" ? 1 : 0) - (b.strength === "strong" ? 1 : 0));
  // weak and middle first so refusals are visible before the trigger
  order.forEach((st, i) => {
    st.sources.forEach((src, k) => {
      const found = st.sources.slice(0, k + 1);
      const agent: AgentName = k === 0 ? "Watcher" : "Verifier";
      steps.push({
        at: t,
        run: (emit, s) => {
          emit(ev(agent, "read", k === 0 ? `Reading ${src.site}` : `Checking a second source on ${src.site}`, k === 0 ? `Something moved: “${st.title}”` : `Same story, independent site. ${found.length} sources now.`, { sourceUrl: src.url, trendId: st.id }));
          const score = sampleScore(found);
          const tr: Trend = { id: st.id, title: st.title, kind: st.kind, score, status: "watching", sources: found as Source[], updatedAt: new Date().toISOString() };
          upsertTrend(s, tr);
          emit({ type: "trend", trend: tr });
        },
      });
      t += 1500;
    });
    // verdict
    steps.push({
      at: t,
      run: (emit, s) => {
        const cur = s.trends.find((x) => x.id === st.id);
        if (!cur) return;
        if (st.strength === "weak") {
          const tr: Trend = { ...cur, status: "refused", reason: st.refusal ?? "Not confident enough", updatedAt: new Date().toISOString() };
          upsertTrend(s, tr);
          emit({ type: "trend", trend: tr });
          emit(ev("Verifier", "refuse", "Not proposing", `${tr.reason}. Not confident enough: not proposed.`, { trendId: st.id, score: tr.score }));
        } else if (st.strength === "middle") {
          emit(ev("Verifier", "think", "Keeping an eye on it", st.note, { trendId: st.id, score: cur.score }));
        } else {
          trigger(emit, s, st, cur, i);
        }
      },
    });
    t += st.strength === "strong" ? 9000 : 1500;
  });
  steps.push({ at: t, run: (emit, s) => { s.replayDone = true; emit(ev("Watcher", "idle", "Watching", "All watches checked. Next check in 10 minutes.")); } });
  return steps;
}

function trigger(emit: (m: LiveMessage) => void, s: State, st: SampleTrend, cur: Trend, i: number) {
  const pid = `p-${st.id}`;
  emit(ev("Verifier", "trigger", "Trend confirmed", `${st.note} Score ${cur.score}: making the content now.`, { trendId: st.id, score: cur.score }));
  const proposal: Proposal = {
    id: pid, trendId: st.id, title: st.title, why: st.note, score: cur.score, sources: st.sources as Source[],
    drafts: draftsFor(st), priceCredits: PRICE, status: "draft", createdAt: new Date().toISOString(),
  };
  const tr: Trend = { ...cur, status: "proposed", proposalId: pid, updatedAt: new Date().toISOString() };
  upsertTrend(s, tr);
  emit({ type: "trend", trend: tr });
  const later = (ms: number, f: () => void) => setTimeout(f, ms);
  later(1200, () => emit(ev("Writer", "make", "Writing the LinkedIn post", `Angle: ${st.angle}`, { trendId: st.id })));
  later(2600, () => emit(ev("Writer", "make", "Writing X, Reel, YouTube and TikTok", "Same idea, cut to each channel. All new words, nothing copied.", { trendId: st.id })));
  later(2000, () => emit(ev("Video", "make", "Making a short clip", "Hook, then the product. No real faces or voices. SAMPLE: placeholder preview.", { trendId: st.id })));
  later(5200, () => {
    s.proposals[pid] = proposal;
    save(s);
    emit(ev("Publisher", "ready", "Waiting for your yes", "Draft ready. Nothing is posted or charged until you accept.", { trendId: st.id }));
    emit({ type: "proposal", proposal });
    if (s.mode.mode === "autopilot" && i >= 0) autopilot(emit, s, proposal);
  });
}

function autopilot(emit: (m: LiveMessage) => void, s: State, p: Proposal) {
  const today = new Date().toDateString();
  const spent = s.wallet.items.filter((x) => x.kind === "accepted" && new Date(x.at).toDateString() === today).reduce((n, x) => n - x.credits, 0);
  const channel = s.mode.channels[0];
  if (!channel || spent + p.priceCredits > s.mode.dailyBudget || s.wallet.credits < p.priceCredits) {
    emit(ev("Publisher", "think", "Holding for a human", "Autopilot limit reached: this one waits for you."));
    return;
  }
  void accept(p.id).then(() => publish(p.id, channel)).then(() =>
    emit(ev("Publisher", "make", `Posted on autopilot (SAMPLE)`, `Inside today's budget, on ${channel}.`, { trendId: p.trendId })),
  );
}

let running: { stop: () => void } | null = null;
export function startReplay(onMessage: (m: LiveMessage) => void): () => void {
  running?.stop();
  const s = load();
  s.trends.slice().reverse().forEach((trend) => onMessage({ type: "trend", trend }));
  Object.values(s.proposals).forEach((proposal) => onMessage({ type: "proposal", proposal }));
  if (s.replayDone) {
    onMessage(ev("Watcher", "idle", "Watching", "All watches checked. Next check in 10 minutes."));
    return () => {};
  }
  const timers = buildScript().map((st) => setTimeout(() => { st.run(onMessage, s); save(s); }, st.at));
  const stop = () => timers.forEach(clearTimeout);
  running = { stop };
  return stop;
}
