export type Platform = "linkedin" | "x" | "instagram" | "tiktok" | "youtube" | "reddit" | "hackernews" | "producthunt" | "news" | "web";

export const POST_CHANNELS = ["linkedin", "x", "instagram", "tiktok", "youtube"] as const;
export type Channel = (typeof POST_CHANNELS)[number];

export interface Competitor {
  name: string;
  website?: string;
  /** Profile handles or URLs per network, when known. */
  handles?: Partial<Record<Channel, string>>;
}

export interface Brand {
  id: string;
  name: string;
  website: string;
  oneLiner: string;
  audience: string;
  voice: string;
  keywords: string[];
  /** Plain-language topics the agency watches for this brand. */
  trendQueries: string[];
  competitors: Competitor[];
  channels: Channel[];
  /** Auto-accept and publish proposals without a human (paid plan only). */
  autopilot: boolean;
  plan: "free" | "autopilot";
  contactEmail?: string;
  creemCustomerId?: string;
  creemCreditAccountId?: string;
  creemSubscriptionId?: string;
  /** Where approved content is pushed (Zapier / Make / n8n hook), optional. */
  publishWebhookUrl?: string;
  /** Upload-Post profile ("user") whose connected accounts receive the posts. */
  uploadPostUser?: string;
  /** Who LinkedIn posts appear as: urn:li:person:… or urn:li:organization:…. Set, it posts through LinkedIn's API. */
  linkedinAuthor?: string;
  /** The Instagram professional account id that Reels and photos post to through Meta's API. */
  instagramUserId?: string;
  status: "onboarding" | "active" | "paused" | "failed";
  /** Who works there, in a few words (the company card's "team"). */
  team?: string;
  /** The "never" list: every agent obeys it in both modes. */
  guardrails?: string[];
  /** What the watchers look at first this week, in plain words. */
  focus?: string;
  /** "Pause everything": no watching, no drafts, no posts. */
  paused?: boolean;
  /** Most credits Autopilot may spend in one day. */
  dailyBudget?: number;
  /** Channels Autopilot may post to. */
  autopilotChannels?: Channel[];
  /** Render the video after the yes (default) or before proposing. */
  videoTiming?: "on_accept" | "first";
  /** Channels Kairos may never stop posting to. */
  pinnedChannels?: Channel[];
  /** What the startup told Kairos by hand on the Intelligence stack. */
  knowledgeNotes?: { id: string; kind: "rule" | "note"; text: string; pinned?: boolean; at: string }[];
  /** Kairos-made knowledge the startup pinned, or removed (Kairos does not bring a removed one back). */
  knowledgePins?: string[];
  knowledgeHidden?: string[];
  /** How often to post: Autopilot keeps to it, and an evergreen piece is written when nothing moves for that long. */
  rhythm?: { count: number; per: "day" | "week" };
  /** The watch list the startup can switch on and off. */
  watchItems?: WatchItem[];
  /** Listed as a ready workspace for every visitor. */
  showcase?: boolean;
  lastScanAt?: string;
  error?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WatchItem {
  id: string;
  label: string;
  kind: "competitor" | "topic" | "community" | "site";
  /** A URL, a host, a search phrase, or a community key. */
  target: string;
  on: boolean;
  addedByUser?: boolean;
  /** Kairos may never switch it off. */
  pinned?: boolean;
  /** The finding that made Kairos start watching it. */
  from?: string;
}

export interface Engagement {
  likes?: number;
  comments?: number;
  shares?: number;
  views?: number;
  score?: number;
}

export interface Signal {
  id: string;
  brandId: string;
  /** viral_post: a high-engagement post on a network, read for its format (LinkedIn, X, TikTok, Reels, Shorts). */
  kind: "trend" | "competitor_post" | "viral_post";
  /** What produced it: keenable_search, keenable_monitor, hackernews, reddit, google_trends, ... */
  source: string;
  platform: Platform;
  url: string;
  host: string;
  title: string;
  snippet: string;
  publishedAt?: string;
  observedAt: string;
  query?: string;
  competitor?: string;
  engagement?: Engagement;
  /** Topic label assigned by clustering; signals with the same label are one story. */
  topic?: string;
  viralScore?: number;
  /** Viral posts: the reusable structure the format analyst read from it. */
  format?: PostFormat;
  /** Competitor posts: what makes the post work, from the analyst; set once the post was judged. */
  mechanism?: string;
  /** True once a proposal was created from this signal. */
  used?: boolean;
}

/** A post format worth copying: its structure and hook, never its words (product.md "Content rules"). */
export interface PostFormat {
  network: Channel;
  name: string;
  /** The structure, line by line, in abstract terms ("Line 1: a contrarian claim in under 8 words"). */
  skeleton: string[];
  hook: string;
  why: string;
}

export interface Trend {
  id: string;
  brandId: string;
  topic: string;
  summary: string;
  signalIds: string[];
  hosts: string[];
  platforms: Platform[];
  firstSeen: string;
  lastSeen: string;
  /** Independent hosts per day over the window. */
  velocity: number;
  /** Where it comes from on the Kairos screen. */
  kind: "competitor" | "community" | "topic";
  status: "watching" | "proposed" | "refused";
  score: number;
  parts: { sources: number; recency: number; movement: number; fit: number };
  /** Why it was declined, in plain words. */
  reason?: string;
  /** Set when the trend is a post format several viral posts share. */
  format?: PostFormat;
  /** Our readings of it over time: movement is measured between them. */
  readings?: { at: string; hosts: number; engagement: number }[];
  fitScore?: number;
  fitReason?: string;
  proposalId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReelShot {
  seconds: number;
  visual: string;
  voiceover: string;
  onScreenText: string;
}

export interface ContentPackage {
  angle: string;
  hook: string;
  linkedin?: { text: string };
  x?: { post: string; thread: string[]; article?: { title: string; body: string } };
  instagram?: { caption: string; hashtags: string[]; reel: ReelShot[] };
  tiktok?: { caption: string; hashtags: string[]; script: ReelShot[] };
  youtube?: { title: string; description: string; shortScript: ReelShot[] };
  video: { prompt: string; durationSeconds: number; aspectRatio: "9:16" | "16:9" | "1:1" };
  imagePrompt: string;
}

export interface MediaJob {
  provider: "higgsfield" | "none";
  kind: "video" | "image";
  jobId?: string;
  status: "not_started" | "queued" | "running" | "completed" | "failed" | "skipped";
  prompt: string;
  model?: string;
  url?: string;
  error?: string;
  moderationId?: string;
  moderation?: "allow" | "deny" | "flag";
  updatedAt: string;
}

export interface Evidence {
  title: string;
  url: string;
  host: string;
  publishedAt?: string;
  note?: string;
}

export interface Publication {
  channel: Channel;
  method: "linkedin_api" | "instagram_api" | "upload_post" | "intent" | "webhook" | "manual";
  status: "ready" | "posted" | "failed";
  url?: string;
  error?: string;
  at: string;
}

export interface Proposal {
  id: string;
  brandId: string;
  origin: { type: "trend" | "competitor_post" | "manual"; refId?: string; url?: string; title: string };
  content: ContentPackage;
  evidence: Evidence[];
  media: MediaJob[];
  status: "drafting" | "ready" | "accepted" | "rejected" | "published" | "failed" | "taken_down";
  /** Trend score when the pack was made. */
  score?: number;
  /** Credits a yes costs, fixed when the pack is made so the card and the charge agree. */
  priceCredits?: number;
  /** Text the startup rewrote before accepting, per channel. */
  edits?: Partial<Record<Channel, string>>;
  rejectReason?: string;
  /** One line: which past decision shaped this pack. */
  learnedFrom?: string;
  acceptedBy?: "human" | "autopilot";
  /** Channels the startup published to by hand (link null = copy and open). */
  published?: { channel: Channel; link: string | null }[];
  creditsCharged?: number;
  creditTransactions?: { post?: string; video?: string };
  /** Video debit already reversed, so a repeated failure never refunds twice. */
  videoRefunded?: boolean;
  /** Distribute as soon as the video is ready (admin API and Autopilot accepts). */
  publishWhenReady?: boolean;
  /** Channels that post by API once the clip finishes, so the post carries the video and not just the text. */
  postWhenReady?: Channel[];
  publications: Publication[];
  error?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Watch {
  id: string;
  brandId: string;
  kind: "trend" | "competitor";
  query: string;
  competitor?: string;
  keenableMonitorId?: string;
  webhookSecret?: string;
  lastResultId?: string;
  status: "active" | "deleted";
  createdAt: string;
}

export type AgentName = "Watcher" | "Verifier" | "Writer" | "Video" | "Publisher" | "Keenable";
/** Keenable's own steps on the canvas (frontend/README.md "Keenable events"). */
export type KeenableKind = "research_search" | "research_fetch" | "finding" | "monitor_created" | "monitor_checked" | "monitor_fired";
export type ActivityKind = "read" | "think" | "score" | "refuse" | "trigger" | "make" | "ready" | "idle" | KeenableKind;

export interface ActivityEvent {
  id: string;
  brandId?: string;
  type: string;
  message: string;
  data?: unknown;
  /** How the Kairos agent strip shows it. */
  agent?: AgentName;
  kind?: ActivityKind;
  action?: string;
  sourceUrl?: string;
  trendId?: string;
  score?: number;
  method?: "Search" | "Fetch" | "Monitor";
  /** One short line: "creem.io/pricing: 3 plans", "New post on /releases". */
  result?: string;
  findingId?: string;
  watchId?: string;
  from?: string;
  at: string;
}

/** One thing Keenable found while researching the company: an insight on the Intelligence stack. */
export interface Finding {
  id: string;
  brandId: string;
  /** Which research lane found it. */
  lane: "site" | "competitors" | "audience";
  text: string;
  mark: "notion" | "reddit" | "hackernews" | "globe" | "file";
  /** How old what it says is: "today", "2d". */
  fresh: string;
  from: string;
  at: string;
}

/** What the agency took from a decision, a drop or the company card; fed into every new pack. */
export interface Learning {
  id: string;
  brandId: string;
  text: string;
  from: "accept" | "reject" | "edit" | "drop" | "seed";
  dropId?: string;
  at: string;
}

export type DropKind = "own_post" | "demo" | "brand" | "document" | "liked_link" | "date" | "note";

/** Something the startup handed over by hand so the next packs get better. */
export interface Drop {
  id: string;
  brandId: string;
  kind: DropKind;
  name: string;
  detail?: string;
  changed: string;
  at: string;
}

/** One line of the credit history the Plan screen shows (signed: top-ups positive, accepts negative). */
export interface LedgerItem {
  id: string;
  brandId: string;
  kind: "accepted" | "rejected" | "topup" | "refund";
  title: string;
  credits: number;
  proposalId?: string;
  reason?: string;
  /** The Creem transaction behind a debit or a top-up. */
  transactionId?: string;
  at: string;
}

export interface Setting {
  id: string;
  value: unknown;
}
