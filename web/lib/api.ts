// The one client the screens use. NEXT_PUBLIC_API_BASE empty = built-in sample data and a
// scripted live replay; set = the teammates' backend. Wiring guide: web/README.md.
import * as sample from "./sample";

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
  name: string;
  sells: string;
  audience: string;
  tone: string;
  team: string;
  competitors: string[];
};

export type Source = { url: string; title: string; site: string; date: string | null };

export type AgentName = "Watcher" | "Verifier" | "Writer" | "Video" | "Publisher";
export const AGENTS: AgentName[] = ["Watcher", "Verifier", "Writer", "Video", "Publisher"];

// One thing an agent did. kind "trigger" = a trend crossed the threshold.
export type ActivityEvent = {
  id: string;
  agent: AgentName;
  action: string; // "Reading", "Checking", "Writing the LinkedIn post" ...
  kind: "read" | "think" | "score" | "refuse" | "trigger" | "make" | "ready" | "idle";
  note: string; // one line of what it thinks
  sourceUrl?: string;
  trendId?: string;
  score?: number;
  at: string; // ISO time
};

export type TrendStatus = "watching" | "proposed" | "refused";
export type Trend = {
  id: string;
  title: string;
  kind: "competitor" | "community" | "topic";
  score: number; // 0-100, computed by the backend
  status: TrendStatus;
  reason?: string; // why refused, in plain words
  sources: Source[];
  proposalId?: string;
  updatedAt: string;
};

export type Draft = { text: string; video?: { url: string | null; label: string } };

export type ProposalStatus = "draft" | "accepted" | "rejected" | "published";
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
  published?: { channel: Channel; link: string | null }[];
  createdAt: string;
};

export type LedgerItem = {
  id: string;
  kind: "accepted" | "rejected" | "topup";
  title: string;
  credits: number; // signed: top-up positive, accept negative, reject 0
  proposalId?: string;
  at: string;
};

export type Wallet = { plan: string; credits: number; items: LedgerItem[] };

export type Mode = { mode: "approve" | "autopilot"; dailyBudget: number; channels: Channel[] };

// What the live stream carries (one SSE "message" each, JSON in data).
export type LiveMessage =
  | { type: "activity"; event: ActivityEvent }
  | { type: "trend"; trend: Trend }
  | { type: "proposal"; proposal: Proposal };

export const REJECT_REASONS = ["Off brand", "Not interesting", "Wrong facts"] as const;
// Score bands used on screen; the backend decides the status, these only colour the bar.
export const THRESHOLD = { propose: 80, refuse: 50 };

// ---- Calls --------------------------------------------------------------------------

const BASE = process.env.NEXT_PUBLIC_API_BASE ?? "";
export const isSample = BASE === "";

async function call<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(BASE + path, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
  return res.json() as Promise<T>;
}

export const api = {
  readSite: (url: string) => (isSample ? sample.readSite(url) : call<Company>("/api/company/read", { url })),
  saveCompany: (c: Company) => (isSample ? sample.saveCompany(c) : call<Company>("/api/company", c)),
  getCompany: () => (isSample ? sample.getCompany() : call<Company | null>("/api/company")),

  getTrends: () => (isSample ? sample.getTrends() : call<Trend[]>("/api/trends")),
  getProposal: (id: string) => (isSample ? sample.getProposal(id) : call<Proposal>(`/api/proposals/${id}`)),
  accept: (id: string) =>
    isSample ? sample.accept(id) : call<{ proposal: Proposal; wallet: Wallet }>(`/api/proposals/${id}/accept`, {}),
  reject: (id: string, reason: string) =>
    isSample ? sample.reject(id, reason) : call<Proposal>(`/api/proposals/${id}/reject`, { reason }),
  editDraft: (id: string, channel: Channel, text: string) =>
    isSample ? sample.editDraft(id, channel, text) : call<Proposal>(`/api/proposals/${id}/edit`, { channel, text }),
  publish: (id: string, channel: Channel) =>
    isSample ? sample.publish(id, channel) : call<Proposal>(`/api/proposals/${id}/publish`, { channel }),

  getWallet: () => (isSample ? sample.getWallet() : call<Wallet>("/api/wallet")),
  // Returns the CREEM checkout URL to open. Sample: a labelled TEST step, no real payment.
  topUp: () => (isSample ? sample.topUp() : call<{ checkoutUrl: string; test: boolean }>("/api/wallet/topup", {})),
  getMode: () => (isSample ? sample.getMode() : call<Mode>("/api/mode")),
  setMode: (m: Mode) => (isSample ? sample.setMode(m) : call<Mode>("/api/mode", m)),

  // Live agents and trends. Backend: SSE at /api/live. Returns a stop function.
  live(onMessage: (m: LiveMessage) => void): () => void {
    if (isSample) return sample.startReplay(onMessage);
    const es = new EventSource(BASE + "/api/live");
    es.onmessage = (e) => onMessage(JSON.parse(e.data) as LiveMessage);
    return () => es.close();
  },
  // Sample only: restart the scripted replay from the beginning.
  resetSample: () => sample.reset(),
  // Sample only: stands in for the CREEM test checkout plus its webhook.
  sampleCompleteTopUp: () => sample.completeTestTopUp(),
};
