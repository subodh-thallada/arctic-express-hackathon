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
  status: "onboarding" | "active" | "paused" | "failed";
  lastScanAt?: string;
  error?: string;
  createdAt: string;
  updatedAt: string;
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
  kind: "trend" | "competitor_post";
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
  /** Competitor posts: what makes the post work, from the analyst; set once the post was judged. */
  mechanism?: string;
  /** True once a proposal was created from this signal. */
  used?: boolean;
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
  status: "emerging" | "confirmed";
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
  method: "upload_post" | "intent" | "webhook" | "manual";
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
  status: "drafting" | "ready" | "accepted" | "rejected" | "published" | "failed";
  creditsCharged?: number;
  creditTransactions?: { post?: string; video?: string };
  /** Video debit already reversed, so a repeated failure never refunds twice. */
  videoRefunded?: boolean;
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

export interface ActivityEvent {
  id: string;
  brandId?: string;
  type: string;
  message: string;
  data?: unknown;
  at: string;
}

export interface Setting {
  id: string;
  value: unknown;
}
