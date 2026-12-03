/**
 * The Kairos screen contract (frontend/README.md, types in frontend/lib/api.ts), served from the agency's own records. The
 * Vercel app proxies /api/* here (D-014), so the active workspace is a cookie per visitor: two people looking at
 * the demo never switch each other's company.
 */
import { Router, raw, type Request, type Response } from "express";
import { emit, tailEvents } from "../activity";
import { balance, checkout } from "../agency/billing";
import { hashtags } from "../agency/distribute";
import { learn } from "../agency/memory";
import { DEFAULT_GUARDRAILS, ensureWatches, normalizeWebsite, readBrief, saveCompanyCard, type CompanyCard } from "../agency/onboard";
import { acceptProposal, editDraft, publishChannel, rejectProposal, takeDown } from "../agency/proposals";
import { isScanning, rescore, scanBrand, watchList } from "../agency/scan";
import { packPrice } from "../agency/create";
import { NETWORK_LABEL } from "../agency/platforms";
import { config } from "../config";
import { higgsfieldConfigured } from "../integrations/higgsfield";
import { store } from "../store";
import { POST_CHANNELS, type ActivityEvent, type AgentName, type Finding, type Brand, type Channel, type Drop, type DropKind, type Proposal, type Signal, type Trend, type WatchItem } from "../types";
import { HttpError, hostOf, later, newId, now, truncate } from "../util";

/* ------------------------------- Contract shapes (mirror frontend/lib/api.ts) ------------------------------- */

type Source = { url: string; title: string; site: string; date: string | null };
type KTrend = {
  id: string;
  title: string;
  kind: Trend["kind"];
  score: number;
  status: Trend["status"];
  reason?: string;
  why?: string;
  parts?: Trend["parts"];
  sources: Source[];
  proposalId?: string;
  reference?: { url: string; platform: Channel };
  updatedAt: string;
};
type KDraft = { text: string; video?: { url: string | null; label: string; state?: "still" | "rendering" | "ready" } };
type KProposal = {
  id: string;
  trendId: string;
  title: string;
  why: string;
  score: number;
  sources: Source[];
  drafts: Partial<Record<Channel, KDraft>>;
  priceCredits: number;
  status: "draft" | "accepted" | "rejected" | "published" | "taken_down";
  rejectReason?: string;
  learnedFrom?: string;
  autopilot?: boolean;
  published?: { channel: Channel; link: string | null }[];
  createdAt: string;
};
type KActivity = {
  id: string;
  agent: AgentName;
  action: string;
  kind: NonNullable<ActivityEvent["kind"]>;
  note: string;
  sourceUrl?: string;
  trendId?: string;
  score?: number;
  method?: ActivityEvent["method"];
  result?: string;
  findingId?: string;
  watchId?: string;
  from?: string;
  at: string;
};

/* ------------------------------- Sessions ------------------------------- */

const WS = "kairos_ws";
const MINE = "kairos_mine";
/** Set by POST /replay: the visitor's next live connection plays the stored day of events again. */
const REPLAY = "kairos_replay";
const REPLAY_GAP_MS = 350;
/** Under the 300 s cap of a Vercel Hobby function (D-018). */
const LIVE_MAX_MS = 270_000;

function cookies(req: Request): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of (req.header("cookie") ?? "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

function cookieLine(req: Request, k: string, v: string, maxAge = 60 * 60 * 24 * 30): string {
  const local = /^(localhost|127\.0\.0\.1)$/.test(req.hostname);
  return `${k}=${encodeURIComponent(v)}; Path=/; Max-Age=${maxAge}; SameSite=Lax; HttpOnly${local ? "" : "; Secure"}`;
}

function setCookies(req: Request, res: Response, values: Record<string, string>, maxAge?: number) {
  res.setHeader("Set-Cookie", Object.entries(values).map(([k, v]) => cookieLine(req, k, v, maxAge)));
}

function mine(req: Request): string[] {
  return (cookies(req)[MINE] ?? "").split(".").filter(Boolean).slice(-10);
}

async function active(req: Request): Promise<Brand | null> {
  const id = cookies(req)[WS];
  if (!id) return null;
  const b = await store().brands.get(id);
  return b && b.status !== "failed" ? b : null;
}

async function mustActive(req: Request): Promise<Brand> {
  const b = await active(req);
  if (!b) throw new HttpError(409, "Choose a company first.");
  return b;
}

/* Reading a site and saving a company cost model and search calls; a public demo needs a ceiling. */
const hits = new Map<string, number[]>();
function limit(req: Request, key: string, perHour: number) {
  const ip = (req.header("x-forwarded-for") ?? req.ip ?? "?").split(",")[0].trim();
  const k = `${key}:${ip}`;
  const recent = (hits.get(k) ?? []).filter((t) => Date.now() - t < 3.6e6);
  if (recent.length >= perHour) throw new HttpError(429, "That is a lot of companies in one hour. Try again a little later.");
  recent.push(Date.now());
  hits.set(k, recent);
}

/* ------------------------------- Mapping ------------------------------- */

const ACRONYMS: Record<string, string> = { ai: "AI", mcp: "MCP", sdr: "SDR", sdrs: "SDRs", api: "API", apis: "APIs", saas: "SaaS", seo: "SEO", llm: "LLM", llms: "LLMs", crm: "CRM", b2b: "B2B", gtm: "GTM", ui: "UI", ux: "UX", eu: "EU" };
/** Topic labels are stored lowercase so stories group; show them as a title with acronyms intact. */
const cap = (s: string) => {
  const t = s.replace(/\b[a-z0-9]+\b/g, (w) => ACRONYMS[w] ?? w);
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
};

function companyOf(b: Brand) {
  return {
    url: b.website,
    name: b.name,
    sells: b.oneLiner,
    audience: b.audience,
    tone: b.voice,
    team: b.team ?? "",
    competitors: b.competitors.map((c) => c.name),
    never: b.guardrails ?? DEFAULT_GUARDRAILS,
  };
}

function sourceOf(s: { url: string; title: string; host: string; publishedAt?: string }): Source {
  return { url: s.url, title: s.title, site: s.host, date: s.publishedAt ?? null };
}

async function signalsOf(ids: string[]): Promise<Signal[]> {
  // One query per trend: Boat to Atlas is a long round trip.
  return store().signals.getMany(ids.slice(0, 10));
}

/** A post or video page on a network, as opposed to a profile, search or topic page. */
const VIDEO_PAGE: [RegExp, Channel][] = [
  [/tiktok\.com\/@[^/]+\/video\//, "tiktok"],
  [/youtube\.com\/(watch\?v=|shorts\/)|youtu\.be\//, "youtube"],
  [/instagram\.com\/(reel|reels|p)\//, "instagram"],
  [/(x|twitter)\.com\/[^/]+\/status\//, "x"],
  [/linkedin\.com\/(posts|feed\/update)\//, "linkedin"],
];

/** The trending post this trend is about, shown with the network's own player; its format is remade, never its footage. */
export function referenceOf(signals: Signal[]): KTrend["reference"] {
  const ranked = [...signals].sort((a, z) => (z.viralScore ?? 0) - (a.viralScore ?? 0));
  for (const s of ranked) {
    const hit = VIDEO_PAGE.find(([re]) => re.test(s.url));
    if (hit) return { url: s.url, platform: hit[1] };
  }
  return undefined;
}

async function trendOf(t: Trend): Promise<KTrend> {
  const signals = await signalsOf(t.signalIds);
  const lead = signals[0];
  return {
    id: t.id,
    title: t.format
      ? `${NETWORK_LABEL[t.format.network]} format: ${cap(t.format.name)}`
      : t.kind === "competitor" && lead
        ? `${lead.competitor ?? "Competitor"}: ${truncate(lead.title, 110)}`
        : cap(t.topic),
    kind: t.kind ?? "topic",
    score: t.score ?? 0,
    status: t.status ?? "watching",
    reason: t.reason,
    why: t.format
      ? `${signals.length} viral post${signals.length === 1 ? "" : "s"} use it. ${t.format.why} Hook: ${t.format.hook}`
      : t.kind === "competitor"
        ? t.summary
        : t.fitReason
          ? `${t.summary} ${t.fitReason}`
          : t.summary,
    parts: t.parts,
    sources: signals.map(sourceOf),
    proposalId: t.proposalId,
    reference: referenceOf(signals),
    updatedAt: t.updatedAt,
  };
}

function shotsText(shots?: { seconds: number; voiceover: string; onScreenText: string; visual: string }[]): string {
  if (!shots?.length) return "";
  let t = 0;
  return shots
    .map((s) => {
      const line = `${t}-${t + s.seconds}s  ${s.voiceover}${s.onScreenText ? `  [on screen: ${s.onScreenText}]` : ""}`;
      t += s.seconds;
      return line;
    })
    .join("\n");
}

function videoOf(p: Proposal): KDraft["video"] {
  const v = p.media.find((m) => m.kind === "video");
  if (v?.status === "completed" && v.url) return { url: v.url, state: "ready", label: "Short video for TikTok, Reels and Shorts" };
  if (v?.status === "queued" || v?.status === "running") return { url: null, state: "rendering", label: "Rendering the video…" };
  if (!higgsfieldConfigured()) return { url: null, state: "still", label: "Script and storyboard only: video rendering is off until a Higgsfield key is set." };
  if (v?.status === "failed") return { url: null, state: "still", label: `The video failed (${v.error ?? "unknown"}); its credits were returned.` };
  return { url: null, state: "still", label: "Still preview. The video is made when you accept, so a no costs nothing." };
}

export function draftsOf(p: Proposal): KProposal["drafts"] {
  const c = p.content;
  const e = p.edits ?? {};
  const tags = hashtags;
  const out: KProposal["drafts"] = {};
  if (c.linkedin) out.linkedin = { text: e.linkedin ?? c.linkedin.text };
  if (c.x) out.x = { text: e.x ?? c.x.post };
  if (c.instagram) out.instagram = { text: e.instagram ?? `${c.instagram.caption}${tags(c.instagram.hashtags)}\n\n${shotsText(c.instagram.reel)}`.trim(), video: videoOf(p) };
  if (c.tiktok) out.tiktok = { text: e.tiktok ?? `${c.tiktok.caption}${tags(c.tiktok.hashtags)}\n\n${shotsText(c.tiktok.script)}`.trim(), video: videoOf(p) };
  if (c.youtube) out.youtube = { text: e.youtube ?? `${c.youtube.title}\n\n${c.youtube.description}\n\n${shotsText(c.youtube.shortScript)}`.trim(), video: videoOf(p) };
  return out;
}

const STATUS: Record<Proposal["status"], KProposal["status"]> = {
  drafting: "draft",
  ready: "draft",
  accepted: "accepted",
  rejected: "rejected",
  published: "published",
  taken_down: "taken_down",
  failed: "rejected",
};

export async function proposalOf(p: Proposal, brand?: Brand | null): Promise<KProposal> {
  const b = brand ?? (await store().brands.get(p.brandId));
  const trend = p.origin.refId ? await store().trends.get(p.origin.refId) : null;
  return {
    id: p.id,
    trendId: trend?.id ?? p.origin.refId ?? "",
    title: cap(p.origin.title || p.content.hook),
    why: p.content.angle,
    score: p.score ?? trend?.score ?? 0,
    sources: p.evidence.map(sourceOf),
    drafts: draftsOf(p),
    priceCredits: p.priceCredits ?? (b ? packPrice(b) : config.pricing.postCredits),
    status: STATUS[p.status],
    rejectReason: p.rejectReason ?? (p.status === "failed" ? p.error : undefined),
    learnedFrom: p.learnedFrom,
    autopilot: p.acceptedBy === "autopilot",
    published:
      p.published ??
      (p.publications.length ? p.publications.map((x) => ({ channel: x.channel, link: x.status === "posted" ? x.url ?? null : null })) : undefined),
    createdAt: p.createdAt,
  };
}

function agentOf(ev: ActivityEvent): AgentName {
  if (ev.agent) return ev.agent;
  const t = ev.type;
  if (/^(trend|verify)/.test(t)) return "Verifier";
  if (/^media/.test(t)) return "Video";
  if (/^pack|^proposal\.ready/.test(t)) return "Writer";
  if (/^(publish|autopilot|billing|proposal)/.test(t)) return "Publisher";
  return "Watcher";
}

function kindOf(ev: ActivityEvent): KActivity["kind"] {
  if (ev.kind) return ev.kind;
  if (ev.type === "scan.done") return "idle";
  if (ev.type === "trend.confirmed") return "trigger";
  if (ev.type === "trend.refused") return "refuse";
  if (ev.type === "proposal.ready") return "ready";
  if (/^media/.test(ev.type)) return "make";
  if (/^(monitor|watch|brand\.read)/.test(ev.type)) return "read";
  return "think";
}

function activityOf(ev: ActivityEvent): KActivity {
  const action = ev.action ?? cap(ev.type.split(".").pop()!.replace(/_/g, " "));
  return {
    id: ev.id,
    agent: agentOf(ev),
    kind: kindOf(ev),
    action,
    note: ev.message,
    sourceUrl: ev.sourceUrl,
    trendId: ev.trendId,
    score: ev.score,
    method: ev.method,
    result: ev.result,
    findingId: ev.findingId,
    watchId: ev.watchId,
    from: ev.from,
    at: ev.at,
  };
}

async function walletOf(b: Brand) {
  const items = await store().ledger.find({ brandId: b.id }, { sort: "at", desc: true, limit: 60 });
  return {
    plan: b.plan === "autopilot" ? "Autopilot plan" : "Pay per yes",
    credits: (await balance(b).catch(() => null)) ?? 0,
    items: items.map((l) => ({
      id: l.id,
      kind: l.kind === "refund" ? ("topup" as const) : l.kind,
      title: l.kind === "refund" ? `Credit back: ${l.title}` : l.title,
      credits: l.credits,
      proposalId: l.proposalId,
      reason: l.reason,
      transactionId: l.transactionId,
      at: l.at,
    })),
  };
}

/** "Follow" a network's trend pages = its culture-wide community watch is on. */
const FOLLOW: Record<Channel, string> = { tiktok: "tiktok-sounds", instagram: "reels", youtube: "shorts", linkedin: "linkedin", x: "x-today" };

function modeOf(b: Brand) {
  const on = new Set(watchList(b).filter((w) => w.kind === "community" && w.on).map((w) => w.id.slice(2)));
  return {
    mode: b.autopilot ? ("autopilot" as const) : ("approve" as const),
    dailyBudget: b.dailyBudget ?? 3,
    channels: b.autopilotChannels ?? (["linkedin", "x"] as Channel[]),
    paused: Boolean(b.paused),
    focus: b.focus ?? "",
    videoTiming: b.videoTiming ?? ("on_accept" as const),
    rhythm: b.rhythm ?? { count: 1, per: "day" as const },
    follow: POST_CHANNELS.filter((c) => on.has(FOLLOW[c])),
    pinned: b.pinnedChannels ?? [],
  };
}

/** The watch list, plus every site the agents read from, so any source can be switched off (product.md screen 2). */
async function watchesOf(b: Brand): Promise<WatchItem[]> {
  const list = watchList(b);
  const known = new Set(list.map((w) => w.kind === "site" ? w.target : "").filter(Boolean));
  const trends = await store().trends.find({ brandId: b.id }, { sort: "updatedAt", desc: true, limit: 40 });
  const count = new Map<string, number>();
  for (const t of trends) for (const h of t.hosts) count.set(h, (count.get(h) ?? 0) + 1);
  const sites = [...count.entries()]
    .filter(([h]) => !known.has(h))
    .sort((a, z) => z[1] - a[1])
    .slice(0, 12)
    .map(([h]) => ({ id: `s-${h}`, label: h, kind: "site" as const, target: h, on: true }));
  return [...list, ...sites];
}

/** The one file of a multipart body (field "file"); the notch sends exactly one per request. */
export function parseMultipartFile(body: Buffer, contentType: string): { name: string; type: string; data: Buffer } | null {
  const boundary = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
  if (!boundary || !Buffer.isBuffer(body)) return null;
  const marker = Buffer.from(`--${boundary[1] ?? boundary[2]}`);
  let at = body.indexOf(marker);
  while (at >= 0) {
    const next = body.indexOf(marker, at + marker.length);
    if (next < 0) break;
    const part = body.subarray(at + marker.length, next);
    const headEnd = part.indexOf("\r\n\r\n");
    if (headEnd >= 0) {
      const head = part.subarray(0, headEnd).toString("utf8");
      if (/name="file"/i.test(head)) {
        const name = head.match(/filename="([^"]*)"/i)?.[1] || "file";
        const type = head.match(/content-type:\s*([^\r\n]+)/i)?.[1]?.trim() || "application/octet-stream";
        return { name, type, data: part.subarray(headEnd + 4, part.length - 2) };
      }
    }
    at = next;
  }
  return null;
}

type KKnowledge = {
  id: string;
  kind: "voice" | "audience" | "rule" | "learned" | "note" | "finding";
  text: string;
  origin: "kairos" | "user";
  pinned?: boolean;
  from?: string;
  mark?: Finding["mark"];
  fresh?: string;
};

/** "never joke about security" → "joke about security": the guardrail list holds what never to do. */
const ruleText = (t: string) => t.replace(/^(never|no|don't|do not|dont)\s+/i, "").replace(/\.$/, "").trim();

/**
 * The Intelligence stack: what Kairos knows about the company. Voice, audience and rules come from the card, learned
 * items from decisions, notes and rules from the startup. Removed Kairos items stay hidden; pins are kept.
 */
async function knowledgeOf(b: Brand): Promise<KKnowledge[]> {
  const hidden = new Set(b.knowledgeHidden ?? []);
  const pins = new Set(b.knowledgePins ?? []);
  const notes = b.knowledgeNotes ?? [];
  const userRules = new Set(notes.filter((n) => n.kind === "rule").map((n) => ruleText(n.text)));
  const out: KKnowledge[] = [];
  // What Keenable found comes first: it is what the canvas builds the Intelligence stack from.
  for (const f of await store().findings.find({ brandId: b.id }, { sort: "at" })) {
    out.push({ id: f.id, kind: "finding", text: f.text, origin: "kairos", from: f.from, mark: f.mark, fresh: f.fresh });
  }
  if (b.voice) out.push({ id: "voice", kind: "voice", text: b.voice, origin: "kairos" });
  if (b.audience) out.push({ id: "audience", kind: "audience", text: b.audience, origin: "kairos" });
  for (const g of b.guardrails ?? DEFAULT_GUARDRAILS) {
    if (userRules.has(g)) continue;
    out.push({ id: `rule-${Buffer.from(g).toString("base64url").slice(0, 24)}`, kind: "rule", text: g, origin: "kairos" });
  }
  const learned = await store().learnings.find({ brandId: b.id }, { sort: "at", desc: true, limit: 12 });
  for (const l of learned) if (l.from !== "seed" && l.from !== "drop") out.push({ id: l.id, kind: "learned", text: l.text, origin: "kairos" });
  const visible = out.filter((k) => !hidden.has(k.id)).map((k) => (pins.has(k.id) ? { ...k, pinned: true } : k));
  return [...visible, ...notes.map((n) => ({ id: n.id, kind: n.kind, text: n.text, origin: "user" as const, pinned: n.pinned }))];
}

const DROP_EFFECT: Record<DropKind, (name: string, detail?: string) => string> = {
  own_post: (n) => `Read your own post "${n}": drafts follow its length and voice.`,
  demo: (n) => `Your demo "${n}" becomes the second half of every short video, after the hook.`,
  brand: (n) => `Brand kit "${n}": video stills and cards use its colours and fonts.`,
  document: (n) => `Read "${n}": product facts in drafts now come from it.`,
  liked_link: (n) => `More like ${n}: its format and hook only. Never its footage, music or words.`,
  date: (n, d) => `Dates that matter: ${n}${d ? ` on ${d}` : ""}. Kairos plans around it.`,
  note: (n) => `New guardrail: never ${n.replace(/^never\s+/i, "")}.`,
};

/* ------------------------------- Routes ------------------------------- */

export function contractRouter(): Router {
  const r = Router();

  r.get("/company", async (req, res) => {
    const b = await active(req);
    res.json(b ? companyOf(b) : null);
  });

  r.post("/company/read", async (req, res) => {
    const url = normalizeWebsite(String(req.body?.url ?? ""));
    const existing = await store().brands.findOne({ website: url });
    if (existing && existing.status === "active") return void res.json(companyOf(existing));
    limit(req, "read", 8);
    const prof = await readBrief(url);
    res.json({
      url,
      name: prof.name,
      sells: prof.oneLiner,
      audience: prof.audience,
      tone: prof.voice,
      team: prof.team,
      competitors: (prof.competitors ?? []).map((c) => c.name).slice(0, 5),
      never: DEFAULT_GUARDRAILS,
    });
  });

  r.post("/company", async (req, res) => {
    const card = req.body as CompanyCard;
    if (!card?.url) throw new HttpError(400, "The company needs a website.");
    const website = normalizeWebsite(card.url);
    const isNew = !(await store().brands.findOne({ website }));
    if (isNew) {
      limit(req, "save", 4);
      if ((await store().brands.find({})).length >= Number(process.env.MAX_BRANDS || 40)) {
        throw new HttpError(503, "The demo is full for today. Open one of the ready companies instead.");
      }
    }
    const b = await saveCompanyCard(card);
    setCookies(req, res, { [WS]: b.id, [MINE]: [...new Set([...mine(req), b.id])].join(".") });
    if (isNew || !b.lastScanAt) later(scanBrand(b.id, { competitors: true }), "scan");
    res.json(companyOf(b));
  });

  r.get("/trends", async (req, res) => {
    const b = await active(req);
    if (!b) return void res.json([]);
    const list = (await store().trends.find({ brandId: b.id }, { sort: "updatedAt", desc: true, limit: 120 })).filter((t) => typeof t.score === "number");
    const keep = list.filter((t) => t.status === "proposed" || Date.now() - Date.parse(t.updatedAt) < 7 * 86_400_000).slice(0, 60);
    // Mapped in parallel; each mapping is one batched read.
    res.json((await Promise.all(keep.map(trendOf))).sort((a, z) => z.score - a.score));
  });

  r.get("/proposals/:id", async (req, res) => {
    const p = await store().proposals.get(req.params.id);
    if (!p) throw new HttpError(404, "This proposal does not exist (any more).");
    res.json(await proposalOf(p));
  });

  r.post("/proposals/:id/accept", async (req, res) => {
    const p = await acceptProposal(req.params.id, { by: "human" });
    const b = (await store().brands.get(p.brandId))!;
    // Only a real debit has a Creem transaction; with none, no charge line is shown.
    const tx = p.creditTransactions?.post;
    const charge = tx ? { provider: "creem" as const, transactionId: tx, test: config.creem.mode === "test" } : undefined;
    res.json({ proposal: await proposalOf(p, b), wallet: await walletOf(b), ...(charge ? { charge } : {}) });
  });

  r.post("/proposals/:id/reject", async (req, res) => {
    res.json(await proposalOf(await rejectProposal(req.params.id, String(req.body?.reason ?? "") || undefined)));
  });

  r.post("/proposals/:id/edit", async (req, res) => {
    const channel = req.body?.channel as Channel;
    if (!POST_CHANNELS.includes(channel)) throw new HttpError(400, "Unknown channel.");
    res.json(await proposalOf(await editDraft(req.params.id, channel, String(req.body?.text ?? ""))));
  });

  r.post("/proposals/:id/publish", async (req, res) => {
    const channel = req.body?.channel as Channel;
    if (!POST_CHANNELS.includes(channel)) throw new HttpError(400, "Unknown channel.");
    res.json(await proposalOf(await publishChannel(req.params.id, channel)));
  });

  r.post("/proposals/:id/takedown", async (req, res) => {
    res.json(await proposalOf(await takeDown(req.params.id)));
  });

  /** What already happened, oldest first: the canvas and the graph draw it before the live stream adds to it. */
  r.get("/activity", async (req, res) => {
    const b = await active(req);
    if (!b) return void res.json([]);
    const recent = await store().events.find({ brandId: b.id }, { sort: "at", desc: true, limit: 120 });
    res.json(recent.reverse().map(activityOf));
  });

  r.get("/missed", async (req, res) => {
    const b = await active(req);
    if (!b) return void res.json([]);
    const joined = Date.parse(b.createdAt);
    const trends = await store().trends.find({ brandId: b.id }, { sort: "updatedAt", desc: true, limit: 120 });
    const out = [];
    for (const t of trends) {
      const k = await trendOf(t);
      const dates = k.sources.map((s) => s.date).filter((d): d is string => Boolean(d)).sort();
      const date = dates[dates.length - 1] ?? null;
      if (!date || Date.parse(date) >= joined || joined - Date.parse(date) > 30 * 86_400_000) continue;
      out.push({ id: k.id, title: k.title, date, score: k.score, wouldPropose: k.score >= 50, reason: k.score >= 50 ? undefined : k.reason ?? "Below the bar to propose", sources: k.sources });
    }
    res.json(out.sort((a, z) => z.date.localeCompare(a.date)).slice(0, 20));
  });

  /* ---------- watch list ---------- */

  r.get("/watches", async (req, res) => {
    const b = await active(req);
    res.json(b ? await watchesOf(b) : []);
  });

  r.post("/watches/:id", async (req, res) => {
    const b = await mustActive(req);
    const on = Boolean(req.body?.on);
    const all = await watchesOf(b);
    const w = all.find((x) => x.id === req.params.id);
    if (!w) throw new HttpError(404, "That watch is gone.");
    const items = watchList(b);
    const next = items.some((x) => x.id === w.id) ? items.map((x) => (x.id === w.id ? { ...x, on } : x)) : [...items, { ...w, on }];
    const updated = (await store().brands.update(b.id, { watchItems: next, updatedAt: now() }))!;
    await emit("watch.toggle", on ? "Back on the list from the next check." : w.kind === "site" ? "Its pages no longer count towards any score." : "Not read any more.", {
      brandId: b.id, agent: "Watcher", kind: "think", action: on ? `Watching ${w.label} again` : `Stopped watching ${w.label}`,
    });
    await rescore(updated).catch(() => {});
    if (w.kind === "topic" || w.kind === "competitor") later(ensureWatches(updated), "watches");
    res.json(await watchesOf(updated));
  });

  r.post("/watches", async (req, res) => {
    const b = await mustActive(req);
    const t = String(req.body?.target ?? "").trim();
    if (!t) throw new HttpError(400, "Type a website or a search phrase.");
    const isUrl = /^https?:\/\//.test(t) || /^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(t);
    const host = isUrl ? hostOf(/^https?:\/\//.test(t) ? t : `https://${t}`) : "";
    const label = isUrl ? host : t;
    const all = await watchesOf(b);
    if (all.some((w) => w.label.toLowerCase() === label.toLowerCase())) throw new HttpError(409, "Already on your watch list.");
    const item: WatchItem = { id: `u-${newId("w").slice(2)}`, label, kind: isUrl ? "site" : "topic", target: isUrl ? host : t, on: true, addedByUser: true };
    const updated = (await store().brands.update(b.id, { watchItems: [item, ...watchList(b)], updatedAt: now() }))!;
    await emit("watch.added", "On the list now. First reading in the next check.", { brandId: b.id, agent: "Watcher", kind: "think", action: `Added ${label}` });
    if (!isUrl) later(ensureWatches(updated), "watches");
    res.json(await watchesOf(updated));
  });

  r.post("/watches/:id/pin", async (req, res) => {
    const b = await mustActive(req);
    const pinned = Boolean(req.body?.pinned);
    const w = (await watchesOf(b)).find((x) => x.id === req.params.id);
    if (!w) throw new HttpError(404, "That watch is gone.");
    const items = watchList(b);
    const next = items.some((x) => x.id === w.id) ? items.map((x) => (x.id === w.id ? { ...x, pinned } : x)) : [...items, { ...w, pinned }];
    const updated = (await store().brands.update(b.id, { watchItems: next, updatedAt: now() }))!;
    res.json(await watchesOf(updated));
  });

  /* ---------- the Intelligence stack: what Kairos knows about the company ---------- */

  r.get("/knowledge", async (req, res) => {
    const b = await active(req);
    res.json(b ? await knowledgeOf(b) : []);
  });

  r.post("/knowledge", async (req, res) => {
    const b = await mustActive(req);
    const text = String(req.body?.text ?? "").trim().slice(0, 300);
    if (!text) throw new HttpError(400, "Write a few words first.");
    const rule = /^(never|no|don't|do not|dont)\b/i.test(text);
    const note = { id: newId("kn"), kind: rule ? ("rule" as const) : ("note" as const), text, at: now() };
    const guardrails = rule ? [...(b.guardrails ?? DEFAULT_GUARDRAILS), ruleText(text)] : b.guardrails;
    const updated = (await store().brands.update(b.id, { knowledgeNotes: [...(b.knowledgeNotes ?? []), note], guardrails, updatedAt: now() }))!;
    await learn(b.id, "drop", rule ? `New guardrail: never ${ruleText(text)}.` : `Noted: ${text}`);
    await emit("pack.knowledge", rule ? `Every agent now obeys: never ${ruleText(text)}.` : `Kairos keeps this in mind: ${truncate(text, 100)}`, {
      brandId: b.id, agent: "Writer", kind: "think", action: rule ? "New rule from you" : "Took in your note",
    });
    res.json(await knowledgeOf(updated));
  });

  r.post("/knowledge/:id/remove", async (req, res) => {
    const b = await mustActive(req);
    const id = req.params.id;
    const item = (await knowledgeOf(b)).find((k) => k.id === id);
    if (!item) return void res.json(await knowledgeOf(b));
    const patch: Partial<Brand> = { updatedAt: now() };
    if (item.origin === "user") {
      patch.knowledgeNotes = (b.knowledgeNotes ?? []).filter((n) => n.id !== id);
      if (item.kind === "rule") patch.guardrails = (b.guardrails ?? []).filter((g) => g !== ruleText(item.text));
    } else {
      // Removing something Kairos added teaches it not to bring that back.
      patch.knowledgeHidden = [...new Set([...(b.knowledgeHidden ?? []), id])];
      if (item.kind === "rule") patch.guardrails = (b.guardrails ?? DEFAULT_GUARDRAILS).filter((g) => g !== item.text);
      if (item.kind === "learned") await store().learnings.remove(id);
      await learn(b.id, "reject", `You removed "${truncate(item.text, 80)}". Kairos will not bring it back.`);
    }
    res.json(await knowledgeOf((await store().brands.update(b.id, patch))!));
  });

  r.post("/knowledge/:id/pin", async (req, res) => {
    const b = await mustActive(req);
    const id = req.params.id;
    const pinned = Boolean(req.body?.pinned);
    const notes = b.knowledgeNotes ?? [];
    const updated = notes.some((n) => n.id === id)
      ? (await store().brands.update(b.id, { knowledgeNotes: notes.map((n) => (n.id === id ? { ...n, pinned } : n)), updatedAt: now() }))!
      : (await store().brands.update(b.id, {
          knowledgePins: pinned ? [...new Set([...(b.knowledgePins ?? []), id])] : (b.knowledgePins ?? []).filter((x) => x !== id),
          updatedAt: now(),
        }))!;
    res.json(await knowledgeOf(updated));
  });

  /* ---------- memory ---------- */

  r.get("/learnings", async (req, res) => {
    const b = await active(req);
    if (!b) return void res.json([]);
    const list = await store().learnings.find({ brandId: b.id }, { sort: "at", desc: true, limit: 20 });
    res.json(list.map((l) => ({ id: l.id, text: l.text, from: l.from, at: l.at, dropId: l.dropId })));
  });

  const dropsOf = async (b: Brand) =>
    (await store().drops.find({ brandId: b.id }, { sort: "at", desc: true })).map((d) => ({ id: d.id, kind: d.kind, name: d.name, detail: d.detail, changed: d.changed, at: d.at }));

  r.get("/drops", async (req, res) => {
    const b = await active(req);
    res.json(b ? await dropsOf(b) : []);
  });

  r.post("/drops", async (req, res) => {
    const b = await mustActive(req);
    const kind = req.body?.kind as DropKind;
    const name = String(req.body?.name ?? "").trim();
    if (!DROP_EFFECT[kind]) throw new HttpError(400, "Unknown kind of drop.");
    if (!name) throw new HttpError(400, "Add a file, a link or a few words first.");
    const detail = req.body?.detail ? String(req.body.detail).slice(0, 4000) : undefined;
    const drop: Drop = { id: newId("drop"), brandId: b.id, kind, name: name.slice(0, 300), detail, changed: DROP_EFFECT[kind](name, detail), at: now() };
    await store().drops.insert(drop);
    if (kind === "note") await store().brands.update(b.id, { guardrails: [...(b.guardrails ?? DEFAULT_GUARDRAILS), name.replace(/^never\s+/i, "")] });
    await learn(b.id, "drop", drop.changed, drop.id);
    await emit("pack.drop", drop.changed, { brandId: b.id, agent: "Writer", kind: "think", action: "Took in your drop" });
    res.json(await dropsOf(b));
  });

  r.post("/drops/:id/remove", async (req, res) => {
    const b = await mustActive(req);
    const drop = await store().drops.get(req.params.id);
    if (drop && drop.brandId === b.id) {
      await store().drops.remove(drop.id);
      for (const l of await store().learnings.find({ brandId: b.id, dropId: drop.id })) await store().learnings.remove(l.id);
      if (drop.kind === "note") {
        const rule = drop.name.replace(/^never\s+/i, "");
        await store().brands.update(b.id, { guardrails: (b.guardrails ?? []).filter((g) => g !== rule) });
      }
    }
    res.json(await dropsOf(b));
  });

  /* ---------- workspaces ---------- */

  const workspacesOf = async (req: Request, activeId?: string) => {
    const own = mine(req);
    const all = await store().brands.find({ status: "active" }, { sort: "createdAt" });
    const list = all.filter((b) => b.showcase || own.includes(b.id)).map((b) => ({ id: b.id, name: b.name, url: b.website }));
    return { active: activeId ?? (await active(req))?.id ?? "", list };
  };

  r.get("/workspaces", async (req, res) => void res.json(await workspacesOf(req)));

  r.post("/workspaces/select", async (req, res) => {
    const id = String(req.body?.id ?? "");
    const b = await store().brands.get(id);
    if (!b || b.status !== "active") throw new HttpError(404, "That workspace is not available.");
    setCookies(req, res, { [WS]: b.id, [MINE]: mine(req).join(".") });
    res.json(await workspacesOf(req, b.id));
  });

  /* ---------- wallet and mode ---------- */

  r.get("/wallet", async (req, res) => {
    const b = await active(req);
    res.json(b ? await walletOf(b) : { plan: "Pay per yes", credits: 0, items: [] });
  });

  // Credits and the Autopilot subscription open a Creem checkout the same way; both come back to the
  // frontend's Subscription page, which reads the wallet again.
  const paid = (sku: "pack" | "autopilot") => async (req: Request, res: Response) => {
    const b = await mustActive(req);
    const origin = String(req.header("origin") ?? req.header("referer") ?? "").replace(/^(https?:\/\/[^/]+).*$/, "$1") || process.env.FRONTEND_URL || "";
    const co = await checkout(b, sku, origin ? `${origin}/?view=subscription&checkout=done` : undefined);
    res.json({ checkoutUrl: co.url, test: config.creem.mode === "test" });
  };
  r.post("/wallet/topup", paid("pack"));
  r.post("/wallet/subscribe", paid("autopilot"));

  r.get("/mode", async (req, res) => {
    const b = await active(req);
    res.json(b ? modeOf(b) : { mode: "approve", dailyBudget: 3, channels: ["linkedin", "x"], paused: false, focus: "", videoTiming: "on_accept", rhythm: { count: 1, per: "day" }, follow: [] });
  });

  r.post("/mode", async (req, res) => {
    const b = await mustActive(req);
    const m = req.body as ReturnType<typeof modeOf>;
    const autopilot = m.mode === "autopilot";
    if (autopilot && !b.autopilot && config.agency.autopilotRequiresPlan && b.plan !== "autopilot") {
      throw new HttpError(402, "Autopilot comes with the Agency Autopilot plan.");
    }
    const channels = (m.channels ?? []).filter((c) => POST_CHANNELS.includes(c));
    const rhythm = m.rhythm
      ? { count: Math.max(1, Math.min(20, Math.round(Number(m.rhythm.count) || 1))), per: m.rhythm.per === "week" ? ("week" as const) : ("day" as const) }
      : b.rhythm;
    let watchItems = watchList(b);
    if (Array.isArray(m.follow)) {
      const follow = new Set(m.follow.filter((c) => POST_CHANNELS.includes(c)).map((c) => FOLLOW[c]));
      const followable = new Set(Object.values(FOLLOW));
      watchItems = watchItems.map((w) => (w.kind === "community" && followable.has(w.id.slice(2)) ? { ...w, on: follow.has(w.id.slice(2)) } : w));
    }
    const updated = (await store().brands.update(b.id, {
      autopilot,
      dailyBudget: Math.max(0, Math.min(100, Math.round(Number(m.dailyBudget) || 0))),
      // A pinned channel is one Kairos may never stop posting to, so Autopilot always keeps it.
      autopilotChannels: [...new Set([...channels, ...(Array.isArray(m.pinned) ? m.pinned.filter((c) => POST_CHANNELS.includes(c)) : b.pinnedChannels ?? [])])],
      paused: Boolean(m.paused),
      focus: String(m.focus ?? "").slice(0, 200),
      videoTiming: m.videoTiming === "first" ? "first" : "on_accept",
      rhythm,
      watchItems,
      pinnedChannels: Array.isArray(m.pinned) ? m.pinned.filter((c) => POST_CHANNELS.includes(c)) : b.pinnedChannels,
      updatedAt: now(),
    }))!;
    if ((m.focus ?? "") !== (b.focus ?? "")) {
      await emit("watch.focus", m.focus ? "Matching sources are read first, from this check on." : "Back to the normal order.", {
        brandId: b.id, agent: "Watcher", kind: "think", action: m.focus ? `New focus: ${truncate(m.focus, 60)}` : "Focus cleared",
      });
      if (m.focus && !updated.paused && !isScanning(b.id)) later(scanBrand(b.id, { competitors: false }), "scan");
    }
    if (Boolean(m.paused) !== Boolean(b.paused)) {
      await emit("watch.pause", m.paused ? "Nothing is watched, made or posted until you resume." : "Picking up where it stopped.", {
        brandId: b.id, agent: "Watcher", kind: m.paused ? "idle" : "think", action: m.paused ? "Paused" : "Running again",
      });
    }
    if (autopilot !== b.autopilot) {
      await emit("autopilot.mode", autopilot ? `Posts packs scoring 80 or more, up to ${updated.dailyBudget} credits a day.` : "Every pack waits for your yes.", {
        brandId: b.id, agent: "Publisher", kind: "think", action: autopilot ? "Autopilot on" : "Review mode",
      });
    }
    res.json(modeOf(updated));
  });

  /* ---------- the macOS notch (notch/README.md) ---------- */

  /** The notch sends no cookie: it follows ?brand=, then NOTCH_BRAND, then the company with the latest pack activity. */
  async function notchBrand(req: Request): Promise<Brand | null> {
    const asked = typeof req.query.brand === "string" ? req.query.brand : process.env.NOTCH_BRAND;
    if (asked) return store().brands.get(asked);
    const fromCookie = await active(req);
    if (fromCookie) return fromCookie;
    const latest = (await store().proposals.find({}, { sort: "updatedAt", desc: true, limit: 1 }))[0];
    return latest ? store().brands.get(latest.brandId) : null;
  }

  r.get("/notch/state", async (req, res) => {
    const b = await notchBrand(req);
    if (!b) return void res.json({ state: "watching" });
    const packs = await store().proposals.find({ brandId: b.id }, { sort: "updatedAt", desc: true, limit: 40 });
    const video = (p: Proposal) => p.media.find((m) => m.kind === "video");
    const image = (p: Proposal) => p.media.find((m) => m.kind === "image" && m.status === "completed")?.url;
    const ready = packs.find((p) => p.status === "ready" && video(p)?.status === "completed");
    const rendering = packs.filter((p) => ["queued", "running"].includes(video(p)?.status ?? ""));
    const today = new Date().toISOString().slice(0, 10);
    const doneToday = packs.filter((p) => video(p)?.status === "completed" && (video(p)?.updatedAt ?? "").startsWith(today)).length;
    const posted = packs.find((p) => p.status === "published" && Date.now() - Date.parse(p.updatedAt) < 15 * 60_000);
    const lastRead = (await store().events.find({ brandId: b.id, agent: "Watcher" }, { sort: "at", desc: true, limit: 5 })).find((e) => e.sourceUrl);
    const best = (await store().trends.find({ brandId: b.id, status: "proposed" })).sort((x, y) => y.score - x.score)[0];
    const label = (p: Proposal) => cap(p.origin.title || p.content.hook);
    const firstVideoChannel = (p: Proposal) => NETWORK_LABEL[(["tiktok", "instagram", "youtube", "linkedin", "x"] as Channel[]).find((c) => p.content[c]) ?? "linkedin"];
    const state = ready ? "ready" : rendering.length ? "generating" : posted ? "posted" : "watching";
    const focus = ready ?? rendering[0] ?? posted;
    res.json({
      state,
      title: focus ? label(focus) : best ? cap(best.format ? `${NETWORK_LABEL[best.format.network]} format: ${best.format.name}` : best.topic) : undefined,
      videoId: focus?.id,
      channel: focus ? firstVideoChannel(focus) : undefined,
      source: lastRead?.sourceUrl ? hostOf(lastRead.sourceUrl) : undefined,
      progress: rendering.length ? { done: doneToday, total: doneToday + rendering.length } : undefined,
      thumbnailUrl: focus ? image(focus) : undefined,
      lines: {
        company: lastRead?.sourceUrl ? `reading ${hostOf(lastRead.sourceUrl)}` : b.name,
        intelligence: best ? `trend ${best.score}` : "watching",
        generation: rendering.length ? `generating ${doneToday + 1} of ${doneToday + rendering.length}` : ready ? "ready for your yes" : undefined,
        distribution: posted ? `posted to ${firstVideoChannel(posted)}` : undefined,
      },
    });
  });

  r.post("/notch/approve", async (req, res) => {
    const id = String(req.body?.videoId ?? "");
    if (!id) throw new HttpError(400, "videoId is required.");
    const p = await acceptProposal(id, { by: "human" });
    res.json({ ok: true, status: STATUS[p.status] });
  });

  /** One file dropped on the notch: it joins the company's drops, so the next packs use it. */
  r.post("/notch/context", raw({ type: "multipart/form-data", limit: "10mb" }), async (req, res) => {
    const b = await notchBrand(req);
    if (!b) throw new HttpError(409, "No company yet.");
    const file = parseMultipartFile(req.body as Buffer, String(req.header("content-type") ?? ""));
    if (!file) throw new HttpError(400, "Send the file in a field named file.");
    const text = /^text\/|json|markdown/.test(file.type) ? file.data.toString("utf8").slice(0, 4000) : undefined;
    const drop: Drop = {
      id: newId("drop"), brandId: b.id, kind: "document", name: file.name.slice(0, 200), detail: text,
      changed: DROP_EFFECT.document(file.name), at: now(),
    };
    await store().drops.insert(drop);
    await learn(b.id, "drop", drop.changed, drop.id);
    await emit("pack.drop", drop.changed, { brandId: b.id, agent: "Writer", kind: "think", action: "Took in your drop" });
    res.json({ ok: true, name: file.name });
  });

  /* ---------- live ---------- */

  /** The demo's Replay button: the real records stay as they are; the next stream re-plays the stored day of events. */
  r.post("/replay", async (req, res) => {
    await mustActive(req);
    setCookies(req, res, { [REPLAY]: String(Date.now()) }, 120);
    res.json({ ok: true });
  });

  r.get("/live", async (req, res) => {
    const b = await active(req);
    const replayAt = Number(cookies(req)[REPLAY]);
    const replaying = Number.isFinite(replayAt) && Date.now() - replayAt < 120_000;
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
      ...(replaying ? { "Set-Cookie": cookieLine(req, REPLAY, "", 0) } : {}),
    });
    res.write("retry: 3000\n\n");
    const send = (m: unknown) => res.write(`data: ${JSON.stringify(m)}\n\n`);
    if (!b) {
      send({ type: "activity", event: { id: "idle", agent: "Watcher", kind: "idle", action: "Waiting for a company", note: "Paste a website to start.", at: now() } });
      return void res.end();
    }
    let since = now();
    // EventSource sends back the last id it saw when it reconnects; activity ids are timestamps, so it resumes there.
    const lastId = req.header("last-event-id");
    const resumeAt = lastId && !Number.isNaN(Date.parse(lastId)) ? lastId : undefined;
    const sendActivity = (ev: ActivityEvent) => res.write(`id: ${ev.at}\ndata: ${JSON.stringify({ type: "activity", event: activityOf(ev) })}\n\n`);
    const trends = (await store().trends.find({ brandId: b.id }, { sort: "updatedAt", desc: true, limit: 80 })).filter((t) => typeof t.score === "number");
    // Read in parallel, sent in order: a fresh page is complete as soon as possible.
    const [kTrends, kProps] = await Promise.all([
      Promise.all(trends.reverse().map(trendOf)),
      store().proposals.find({ brandId: b.id }, { sort: "createdAt", desc: true, limit: 40 }).then((ps) => Promise.all(ps.map((p) => proposalOf(p, b)))),
    ]);
    for (const trend of kTrends) send({ type: "trend", trend });
    for (const proposal of kProps) send({ type: "proposal", proposal });
    let closed = false;
    if (replaying) {
      // The last day of real agent steps, oldest first, at a pace a person can follow.
      const day = (await store().events.find({ brandId: b.id }, { sort: "at", desc: true, limit: 150 })).filter((e) => Date.now() - Date.parse(e.at) < 86_400_000);
      void (async () => {
        for (const ev of day.reverse()) {
          if (closed) return;
          send({ type: "activity", event: activityOf(ev) });
          await new Promise((r) => setTimeout(r, REPLAY_GAP_MS));
        }
      })();
    } else {
      const recent = (await store().events.find({ brandId: b.id }, { sort: "at", desc: true, limit: 15 })).filter((e) => !resumeAt || e.at > resumeAt);
      for (const ev of recent.reverse()) sendActivity(ev);
      since = recent.at(-1)?.at ?? resumeAt ?? since;
    }
    if (b.paused && !resumeAt) send({ type: "activity", event: { id: newId("evt"), agent: "Watcher", kind: "idle", action: "Paused", note: "Nothing is watched, made or posted until you resume.", at: now() } });

    const off = tailEvents(b.id, sendActivity, { since: replaying ? now() : since });
    // A Vercel function is cut at its max duration (D-018); ending first lets EventSource reconnect after `retry`.
    const end = process.env.VERCEL ? setTimeout(() => res.end(), LIVE_MAX_MS) : undefined;
    // Trend and pack changes are read from the store, so every process that writes them shows up here.
    const poll = setInterval(async () => {
      try {
        const cut = since;
        since = now();
        for (const t of await store().trends.find({ brandId: b.id }, { sort: "updatedAt", desc: true, limit: 40 })) {
          if (t.updatedAt > cut && typeof t.score === "number") send({ type: "trend", trend: await trendOf(t) });
        }
        for (const p of await store().proposals.find({ brandId: b.id }, { sort: "updatedAt", desc: true, limit: 20 })) {
          if (p.updatedAt > cut) send({ type: "proposal", proposal: await proposalOf(p, b) });
        }
      } catch {
        /* the next tick retries */
      }
    }, 4000);
    const ping = setInterval(() => res.write(": ping\n\n"), 15_000);
    req.on("close", () => {
      closed = true;
      off();
      clearInterval(poll);
      clearInterval(ping);
      clearTimeout(end);
    });
  });

  return r;
}

