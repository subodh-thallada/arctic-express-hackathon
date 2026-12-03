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
            accept ─▶ Creem debit (idempotent) ─▶ video render (Higgsfield) ─▶ post (LinkedIn and Instagram APIs,
                                                                               Upload-Post) or share links
            reject ─▶ free                       Autopilot plan accepts on the startup's behalf
```

## Run it

```bash
cd backend
npm install
npm run dev          # http://localhost:8787, needs backend/.env
npm test             # 44 tests, no network, no keys
npm run deploy:boat  # 24/7 on a Boat VM with a public HTTPS URL
```

Without `PUBLIC_BASE_URL` the server still receives everything: it polls Keenable monitor results, drains Creem's
CLI-mode webhook queue, and polls Higgsfield jobs. With it (set automatically on Boat), all three push by webhook.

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
| `LINKEDIN_ACCESS_TOKEN` | Posts through LinkedIn's Posts API for every brand with a `linkedinAuthor` (D-017). Scope `w_member_social` for a person, `w_organization_social` for a page. `LINKEDIN_VERSION` defaults to 202611 |
| `INSTAGRAM_ACCESS_TOKEN` | Posts Reels and photos through Meta's API for every brand with an `instagramUserId` (D-017). `INSTAGRAM_GRAPH_BASE` is graph.facebook.com for a Facebook Login token, graph.instagram.com for an Instagram Login one. `META_GRAPH_VERSION` defaults to v27.0 |
| `UPLOAD_POST_API_KEY` | Posts straight to the other networks (Q-007); otherwise share links are handed over |
| `BOAT_API_KEY` | Deploy target |
| `ADMIN_TOKEN` | Bearer token for every `/api` route except webhooks, `/api/status`, `/api/store` |
| `PUBLIC_BASE_URL` | Public origin for webhooks (the deploy script sets it) |

Prices are env overrides too (Q-005): `CREDITS_PER_POST`, `CREDITS_PER_VIDEO`, `PACK_CREDITS`, `PACK_PRICE_CENTS`,
`AUTOPILOT_PRICE_CENTS`, `AUTOPILOT_MONTHLY_CREDITS`, `STARTER_CREDITS`. Tuning: `SCAN_INTERVAL_MINUTES`,
`TREND_MIN_SOURCES`, `TREND_WINDOW_HOURS`, `VIRAL_THRESHOLD`, `MAX_PROPOSALS_PER_SCAN`, `VIDEO_RENDER_ON`
(`accept` or `proposal`, D-011), `AUTOPILOT_REQUIRES_PLAN`.

### Posting to LinkedIn and Instagram (D-017)

Connect a brand by naming the account its posts appear as; the tokens stay in the environment:

```bash
curl -X PATCH $BASE/api/brands/$ID -H "Authorization: Bearer $ADMIN_TOKEN" -H "Content-Type: application/json" \
  -d '{"linkedinAuthor": "urn:li:organization:123", "instagramUserId": "17841400000000000"}'
```

On a yes, each connected channel posts by itself: at once, or as soon as the clip finishes so the post carries the
video. LinkedIn takes the clip, else the cover, else text; Instagram takes a Reel, else a photo, and is skipped
without media. A failed post emits `publish.failed` and leaves the channel to publish by hand; a channel that
already posted is never posted again. Autopilot posts only to its allowed channels, by the same route.

## The Kairos app (frontend/) and where it runs

```
browser ──▶ https://kairos-agency-gamma.vercel.app  (frontend/, Next.js on Vercel)
              /api/*  ── rewrite (next.config.ts) ──▶  Boat VM  /k/api/*  (this server, contract.ts)
```

`/k/api` serves the screen contract written in `frontend/README.md` (types in `frontend/lib/api.ts`) from the agency's own
records (D-014): company card, scored trends with their four parts, packs with drafts per channel, wallet and ledger,
mode (Review or Autopilot, daily budget, pause, focus, video timing), the watch list, learnings, the drop, what you
missed, workspaces, and `/live` (Server-Sent Events: the current trends and packs on connect, then every agent step).
The active workspace is an HttpOnly cookie per visitor; ready workspaces are brands with `showcase: true`.

Deploying the app: `cd web && vercel deploy --prod`. The project `kairos-agency` holds two variables for production
and preview: `NEXT_PUBLIC_API_BASE=same-origin` and `KAIROS_BACKEND_URL=<the Boat URL>`.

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
- **Boat**: the always-on VM and public URL.
- Free feeds: Google Trends daily RSS and Hacker News; Reddit is read through Keenable because its public JSON now
  needs OAuth.
