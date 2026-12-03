/**
 * Every setting comes from the environment and is read on use, so tests can change process.env between cases.
 * Prices and thresholds are defaults the team can override; their final values are still open (Q-005).
 * Creem uses the test sandbox key unless CREEM_API_KEY is switched on purpose (D-008).
 */

function str(name: string, fallback = ""): string {
  const v = process.env[name];
  return v === undefined || v === "" ? fallback : v.trim();
}

function num(name: string, fallback: number): number {
  const v = Number(process.env[name]);
  return Number.isFinite(v) && process.env[name] !== "" ? v : fallback;
}

function bool(name: string, fallback: boolean): boolean {
  const v = process.env[name];
  if (v === undefined || v === "") return fallback;
  return /^(1|true|yes|on)$/i.test(v);
}

export const config = {
  get port() {
    return num("PORT", 8787);
  },
  /** Public HTTPS origin of this server (Boat host URL in production). Without it, webhooks fall back to polling. */
  get publicBaseUrl() {
    return str("PUBLIC_BASE_URL").replace(/\/+$/, "");
  },
  get appName() {
    return str("APP_NAME", "Arctic Ad Agency");
  },
  /** Bearer token that guards the admin routes; empty means open (local dev). */
  get adminToken() {
    return str("ADMIN_TOKEN");
  },

  llm: {
    get provider(): "verda" | "anthropic" {
      const p = str("LLM_PROVIDER");
      if (p === "anthropic" || p === "verda") return p;
      return str("VERDA_API_KEY") ? "verda" : "anthropic";
    },
    get verdaKey() {
      return str("VERDA_API_KEY");
    },
    get verdaBaseUrl() {
      return str("VERDA_BASE_URL", "https://inference.verda.com/v1").replace(/\/+$/, "");
    },
    get verdaHeavy() {
      return str("VERDA_MODEL_HEAVY", "kimi-k3-1-pro");
    },
    get verdaFast() {
      return str("VERDA_MODEL_FAST", "deepseek-4-1-flash-1017");
    },
    get anthropicKey() {
      return str("ANTHROPIC_API_KEY");
    },
    get anthropicHeavy() {
      return str("ANTHROPIC_MODEL_HEAVY", "claude-opus-5-5");
    },
    get anthropicFast() {
      return str("ANTHROPIC_MODEL_FAST", "claude-sonnet-5-5");
    },
    get timeoutMs() {
      return num("LLM_TIMEOUT_MS", 240_000);
    },
    get concurrency() {
      return num("LLM_CONCURRENCY", 4);
    },
  },

  keenable: {
    get apiKey() {
      return str("KEENABLE_API_KEY");
    },
    get baseUrl() {
      return str("KEENABLE_BASE_URL", "https://api.keenable.ai").replace(/\/+$/, "");
    },
    /** Monitors run at most every 10 minutes (Keenable rule); we default to hourly to stay well inside the free 100. */
    get monitorInterval() {
      return str("KEENABLE_MONITOR_INTERVAL", "1h");
    },
  },

  creem: {
    get apiKey() {
      return str("CREEM_API_KEY");
    },
    get mode(): "test" | "live" | null {
      const k = str("CREEM_API_KEY");
      if (!k) return null;
      return k.startsWith("creem_test_") ? "test" : "live";
    },
    get baseUrl() {
      const override = str("CREEM_BASE_URL");
      if (override) return override.replace(/\/+$/, "");
      return this.mode === "live" ? "https://api.creem.io" : "https://test-api.creem.io";
    },
    get webhookSecret() {
      return str("CREEM_WEBHOOK_SECRET");
    },
    get currency() {
      return str("CREEM_CURRENCY", "USD").toUpperCase() as "USD" | "EUR";
    },
    /** Name of the credit account (bucket) that packs grant into and accepts debit from. */
    get bucket() {
      return str("CREEM_CREDIT_BUCKET", "ad_credits");
    },
    get starterCredits() {
      return num("STARTER_CREDITS", 10);
    },
  },

  pricing: {
    /** Credits debited when a proposal is accepted (Q-005). */
    get postCredits() {
      return num("CREDITS_PER_POST", 1);
    },
    get videoCredits() {
      return num("CREDITS_PER_VIDEO", 5);
    },
    get packCredits() {
      return num("PACK_CREDITS", 100);
    },
    get packPriceCents() {
      return num("PACK_PRICE_CENTS", 2900);
    },
    get autopilotPriceCents() {
      return num("AUTOPILOT_PRICE_CENTS", 9900);
    },
    get autopilotMonthlyCredits() {
      return num("AUTOPILOT_MONTHLY_CREDITS", 300);
    },
  },

  video: {
    /** "id:secret" from open.higgsfield.ai; HF_KEY or HF_API_KEY + HF_API_SECRET, the names Higgsfield's SDKs read. */
    get higgsfieldCredentials() {
      const combined = str("HF_KEY") || str("HIGGSFIELD_KEY");
      if (combined) return combined;
      const id = str("HF_API_KEY") || str("HIGGSFIELD_API_KEY");
      const secret = str("HF_API_SECRET") || str("HIGGSFIELD_API_SECRET");
      return id && secret ? `${id}:${secret}` : "";
    },
    get higgsfieldBaseUrl() {
      return str("HIGGSFIELD_BASE_URL", "https://api.higgsfield.ai").replace(/\/+$/, "");
    },
    /**
     * PixVerse v6 is the cheapest 9:16 text-to-video on Higgsfield: $0.045/s at 720p without audio, so a 4 s demo clip is
     * about $0.18 (POST /estimate, 2026-12-03). Seedance 2.0 at 720p is $0.17/s.
     */
    get higgsfieldVideoModel() {
      return str("HIGGSFIELD_VIDEO_MODEL", "pixverse/v6/text-to-video");
    },
    /** Hard ceiling on clips started per UTC day across all brands, so a busy scan can never run up the bill. */
    get dailyVideoCap() {
      return num("VIDEO_DAILY_CAP", 6);
    },
    /** Packs scoring this or more render their clip as soon as they are made ("act now" in product.md). */
    get autoVideoScore() {
      return num("AUTO_VIDEO_SCORE", 80);
    },
    get higgsfieldImageModel() {
      return str("HIGGSFIELD_IMAGE_MODEL", "higgsfield-ai/soul/v2/standard");
    },
    get higgsfieldWebhookSecret() {
      return str("HIGGSFIELD_WEBHOOK_SECRET");
    },
    get videoSeconds() {
      return num("VIDEO_SECONDS", 4);
    },
    get videoResolution() {
      return str("VIDEO_RESOLUTION", "720p");
    },
    /** "accept": render after the customer pays for the proposal; "proposal": render every draft (costs more). */
    get renderOn(): "accept" | "proposal" {
      return str("VIDEO_RENDER_ON", "accept") === "proposal" ? "proposal" : "accept";
    },
  },

  publish: {
    /** Upload-Post: one key posts to LinkedIn, X, Instagram, TikTok and YouTube for a connected profile. */
    get uploadPostKey() {
      return str("UPLOAD_POST_API_KEY");
    },
    get uploadPostBaseUrl() {
      return str("UPLOAD_POST_BASE_URL", "https://api.upload-post.com").replace(/\/+$/, "");
    },
    /** Wait between status checks while LinkedIn or Instagram processes an uploaded clip. */
    get pollMs() {
      return num("PUBLISH_POLL_MS", 5000);
    },
    /** Status checks before a clip that never finishes processing counts as a failed post. */
    get pollTries() {
      return num("PUBLISH_POLL_TRIES", 36);
    },
  },

  /** LinkedIn's own Posts API. One token posts for every brand whose author (member or page) it is allowed to post as. */
  linkedin: {
    get accessToken() {
      return str("LINKEDIN_ACCESS_TOKEN");
    },
    /** LinkedIn retires a version about a year after release, so it is a setting, not a constant. */
    get version() {
      return str("LINKEDIN_VERSION", "202611");
    },
    get baseUrl() {
      return str("LINKEDIN_API_BASE", "https://api.linkedin.com").replace(/\/+$/, "");
    },
  },

  /** Meta's Instagram content publishing API. One token posts for every Instagram account it was granted. */
  instagram: {
    get accessToken() {
      return str("INSTAGRAM_ACCESS_TOKEN");
    },
    /** graph.facebook.com for a token from Facebook Login; graph.instagram.com for one from Instagram Login. */
    get graphBase() {
      return str("INSTAGRAM_GRAPH_BASE", "https://graph.facebook.com").replace(/\/+$/, "");
    },
    get version() {
      return str("META_GRAPH_VERSION", "v27.0");
    },
  },

  radar: {
    get rapidApiKey() {
      return str("RAPIDAPI_KEY");
    },
    /** The TikTok API the key is subscribed to (checked 2026-12-03): one post's public stats by URL. */
    get rapidTikTokHost() {
      return str("RAPIDAPI_TIKTOK_HOST", "tiktok-video-downloader-api.p.rapidapi.com");
    },
    /** TikTok posts looked up per scan; each lookup is one RapidAPI request. */
    get tiktokLookupsPerScan() {
      return num("TIKTOK_LOOKUPS_PER_SCAN", 6);
    },
  },

  boat: {
    get apiKey() {
      return str("BOAT_API_KEY");
    },
    get baseUrl() {
      return str("BOAT_API_BASE", "https://boat.dev/api/v1").replace(/\/+$/, "");
    },
  },

  mongo: {
    get uri() {
      return str("MONGODB_URI");
    },
    get db() {
      return str("MONGODB_DB", "adagency");
    },
    /** Collection name prefix, for a database user scoped to a shared database. */
    get prefix() {
      return str("MONGODB_PREFIX");
    },
  },

  agency: {
    /** Minutes between full scans of every brand. */
    get scanIntervalMinutes() {
      return num("SCAN_INTERVAL_MINUTES", 30);
    },
    /** Seconds between polls of async work (video jobs, Creem CLI webhook queue, monitor results). */
    get pollSeconds() {
      return num("POLL_SECONDS", 20);
    },
    get schedulerEnabled() {
      return bool("SCHEDULER_ENABLED", true);
    },
    /** A trend is confirmed when this many independent hosts report it inside the window. */
    get minIndependentSources() {
      return num("TREND_MIN_SOURCES", 3);
    },
    get trendWindowHours() {
      return num("TREND_WINDOW_HOURS", 96);
    },
    get viralThreshold() {
      return num("VIRAL_THRESHOLD", 0.55);
    },
    get maxProposalsPerScan() {
      return num("MAX_PROPOSALS_PER_SCAN", 3);
    },
    /** Autopilot (accept and post with no human) is what the Creem subscription sells; false opens it for demos. */
    get autopilotRequiresPlan() {
      return bool("AUTOPILOT_REQUIRES_PLAN", true);
    },
  },
};

export type Config = typeof config;
