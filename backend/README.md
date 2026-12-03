# Ad agency backend

An AI ad agency for startups (D-006). It watches trends and each startup's competitors around the clock, writes the
post or video for the moment, and posts it or hands it over ready to post. Startups pay in Creem credits: a proposal
costs nothing until it is accepted.

```
paste a website ─▶ brief (Keenable Fetch + Verda) ─▶ Creem wallet + Keenable Monitors
                                                          │
  every 30 min + monitor webhooks: Keenable search per platform, Google Trends, Hacker News, competitor posts
                                                          │
          label stories (Verda) ─▶ trend rule: ≥3 independent sites (detect.ts) ─▶ fit score
          competitor posts ─▶ engagement + analyst read (virality.ts) ─▶ "may go viral"
                                                          │
                       proposal: LinkedIn, X post/thread, IG/TikTok/YT scripts, cover image (Higgsfield)
                                                          │
            accept ─▶ Creem debit (idempotent) ─▶ video render (Higgsfield) ─▶ post (Upload-Post) or share links
            reject ─▶ free                       Autopilot plan accepts on the startup's behalf
```

## Run it

```bash
cd backend
npm install
npm run dev          # http://localhost:8787, needs backend/.env
npm test             # no network, no keys
```

Without `PUBLIC_BASE_URL` the server still receives everything: it polls Keenable monitor results, drains Creem's
CLI-mode webhook queue, and polls Higgsfield jobs. With it (set on Vercel), all three push by webhook.

### On Vercel (D-018)

The agency runs as one Vercel function in the project `kairos-agency-api`, https://kairos-agency-api.vercel.app
(Root Directory `backend`). `src/scripts/build-vercel.ts` bundles `src/serverless.ts` with esbuild and writes the Build
Output API by hand: every path goes to the function, which streams, may run 300 s, and parses no body (webhook
signatures need it raw). Vercel's own Node builder cannot be used: it keeps this code's extensionless imports, which
Node's ESM loader does not resolve.

A function has no timers that outlive a request, so the scheduler is a route: `GET /api/cron/tick` with
`Authorization: Bearer $CRON_SECRET` (or the admin token). Each tick runs, once per deployment, what the server did at
boot (Creem catalog and webhook, monitors pointed at this URL, rescore), then the poll work (renders, Creem queue,
Autopilot), then scans due brands, stalest first, while it has room. `.github/workflows/tick.yml` calls it every 10
minutes; Vercel Cron calls it once a day, the most Hobby allows. Work that outlives a reply runs under `waitUntil`; the
live streams read events from Mongo as well as from this instance, end at 270 s and resume by `Last-Event-ID`; a scan
holds a lease row so two instances never scan one brand at once.

Both Vercel projects build from `main` on every push. By hand: `vercel link --repo` once at the repo root, then
`vercel deploy --prod` inside `backend/` or `frontend/`. `npm run deploy:boat` still deploys to a Boat VM, which the
agency left on 2026-12-03 (stopped, not deleted).

## Environment (`backend/.env`, never committed)

| Variable | What it unlocks |
|---|---|
| `VERDA_API_KEY` | The writer and analyst (kimi-k3-1-pro, deepseek-4-1-flash-1017) (D-010) |
| `ANTHROPIC_API_KEY` | Fallback LLM when Verda fails |
| `KEENABLE_API_KEY` | Search, Fetch and Monitors; without it only keyless search runs and there are no monitors |
| `CREEM_API_KEY` | Billing; a `creem_test_` key uses test-api.creem.io (D-008) |
| `CREEM_CLAIM_TOKEN` | Claim the sandbox store at creem.io/claim before `CREEM_SANDBOX_EXPIRES_AT` |
| `MONGODB_URI`, `MONGODB_DB`, `MONGODB_PREFIX` | Persistence; without a URI the store is in memory |
| `HF_KEY` | Higgsfield `id:secret`; renders cover images and videos (Q-006) |
| `HIGGSFIELD_WEBHOOK_SECRET` | Verifies Higgsfield webhooks once revealed in their console |
| `UPLOAD_POST_API_KEY` | Posts straight to the networks (Q-007); otherwise share links are handed over |
| `BOAT_API_KEY` | Deploy target |
| `ADMIN_TOKEN` | Bearer token for every `/api` route except webhooks, `/api/status`, `/api/store` |
| `PUBLIC_BASE_URL` | Public origin for webhooks (https://kairos-agency-api.vercel.app on Vercel) |
| `CRON_SECRET` | Bearer token for `/api/cron/tick`; Vercel Cron sends it, and the GitHub workflow reads it from the repo's secrets |

Prices are env overrides too (Q-005): `CREDITS_PER_POST`, `CREDITS_PER_VIDEO`, `PACK_CREDITS`, `PACK_PRICE_CENTS`,
`AUTOPILOT_PRICE_CENTS`, `AUTOPILOT_MONTHLY_CREDITS`, `STARTER_CREDITS`. Tuning: `SCAN_INTERVAL_MINUTES`,
`TREND_MIN_SOURCES`, `TREND_WINDOW_HOURS`, `VIRAL_THRESHOLD`, `MAX_PROPOSALS_PER_SCAN`, `VIDEO_RENDER_ON`
(`accept` or `proposal`, D-011), `AUTOPILOT_REQUIRES_PLAN`.

## The Kairos app (frontend/) and where it runs

```
browser ──▶ https://kairos-agency-gamma.vercel.app  (frontend/, Next.js on Vercel)
              /api/*  ── rewrite (next.config.ts) ──▶  https://kairos-agency-api.vercel.app  /k/api/*  (this server, contract.ts)
```

`/k/api` serves the screen contract written in `frontend/README.md` (types in `frontend/lib/api.ts`) from the agency's own
records (D-014): company card, scored trends with their four parts, packs with drafts per channel, wallet and ledger,
mode (Review or Autopilot, daily budget, pause, focus, video timing), the watch list, learnings, the drop, what you
missed, workspaces, and `/live` (Server-Sent Events: the current trends and packs on connect, then every agent step).
The active workspace is an HttpOnly cookie per visitor; ready workspaces are brands with `showcase: true`.

The project `kairos-agency` (Root Directory `frontend`) builds from `main` on every push and holds two variables for
production and preview: `NEXT_PUBLIC_API_BASE=same-origin` and `KAIROS_BACKEND_URL=https://kairos-agency-api.vercel.app`.

The score is product.md's (D-013, `src/agency/score.ts`): independent sources 40, recency 30, movement between our
readings 20, fit 10. Under 50 declined with the reason, 50+ proposed once the fit is judged, 80+ "act now" and the only
packs Autopilot takes, inside the daily budget.

## Admin API

Send `Authorization: Bearer $ADMIN_TOKEN` (or `?token=` on the event stream).

| Method and path | Does |
|---|---|
| `GET /api/status` | Which integrations are live, scheduler state, prices |
| `GET /api/store` | The Creem catalog (credit pack, Autopilot plan) |
| `GET /api/events?brandId=` | Activity feed; with `Accept: text/event-stream` it streams live |
| `POST /api/brands` `{website, contactEmail?, channels?, competitors?}` | Onboard: read site, write brief, open wallet, start monitors, first scan |
| `GET /api/brands`, `GET /api/brands/:id` | Brands (the single brand includes its credit balance) |
| `PATCH /api/brands/:id` | Edit brief, channels, competitors, `autopilot`, `uploadPostUser`, `publishWebhookUrl` |
| `POST /api/brands/:id/scan` | Scan now (otherwise every 30 min) |
| `GET /api/brands/:id/trends` | Stories with sources, platforms, status, fit |
| `GET /api/brands/:id/competitor-posts` | Competitor posts ranked by virality, with what makes each work |
| `GET /api/brands/:id/signals?kind=` | Raw readings |
| `GET /api/brands/:id/watches` | Keenable monitors |
| `GET /api/brands/:id/proposals?status=` | Proposals |
| `POST /api/brands/:id/remix` `{url}` or `{title, text}` | Make the brand's own version of any post or moment |
| `GET /api/brands/:id/credits` | Creem balance |
| `POST /api/brands/:id/checkout` `{sku: "pack" \| "autopilot"}` | Creem checkout URL |
| `GET /api/proposals/:id` | One proposal |
| `POST /api/proposals/:id/accept` `{withVideo?}` | Debit credits, render, publish; 402 with a checkout link when short |
| `POST /api/proposals/:id/reject` | Free |
| `POST /api/proposals/:id/publish` | Re-run distribution |
| `POST /api/proposals/:id/render` `{kind}` | Render the image (any time) or the video (after accept) |
| `POST /api/webhooks/{creem,keenable,higgsfield}` | Signed webhooks |

## Where each tool sits

- **Keenable**: Fetch reads the startup's site and competitor posts; Search finds dated pages per platform
  (`site:linkedin.com/posts`, `x.com`, `instagram.com`, `tiktok.com`, `youtube.com`) and culture-wide trend pages;
  Monitors push new pages on each brand's topics and competitors by signed webhook.
- **Creem**: the store sells a credit pack and the Autopilot plan, both granting credits into the customer's
  `ad_credits` account; accept debits it (`<proposal>:post`, `<proposal>:video` idempotency keys); a failed video is
  reversed; video prompts pass the moderation API first; webhooks drive plan state.
- **Verda**: every model call (brief, story labels, fit, virality, content).
- **Higgsfield**: Soul v2 cover images, Seedance 2.0 videos (9:16 by default).
- **Vercel**: hosts the agency and its cron (D-018); Boat hosted it before.
- Free feeds: Google Trends daily RSS and Hacker News; Reddit is read through Keenable because its public JSON now
  needs OAuth.
