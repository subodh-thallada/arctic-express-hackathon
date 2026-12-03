# Open questions

## Q-001 — What is Helsinki (event, track, product idea)?
SETTLED 2026-12-03 by D-006 (AI ad agency for startups). Kept for the ids that cite it.
Known: the repo was created empty on 2026-12-02. Event: Arctic Express main track, CREEM × Keenable (notes/HACKATHON.md).
Leading candidate (user, 2026-12-02): a game factory with no human in the loop. Keenable researches live trends, the layer builds a game, tests it, deploys it, and CREEM sells it. Analog winner: Intel Marketplace (notes/past-winners.md).
Newer candidate (user, 2026-12-03): an on-call security agent hired per incident (D-005); research in notes/tracks/security-idea-*.md. Not yet stated whether it replaces the game factory.
Still open: what the buyer pays for (unlock, license key, per play), and whether the challenge reveal at 09:00 changes the brief
Settles it: the user writes one sentence on what Helsinki is and when it is due
Who: user · Opened: 2026-12-02 · Blocks: requirements beyond R1, PLANS P1 goal

## Q-002 — Which stack (Python, TS, both)?
SETTLED 2026-12-03 by D-009 for the backend.
Known: nothing yet; the gate runs only the boundary check
Settles it: first code lands; add its test/lint/build to scripts/gate.sh
Who: team · Opened: 2026-12-02 · Blocks: nothing

## Q-003 — Remote repository?
Known: settled 2026-12-02: origin is github.com/bobocs50/arctic_prep, public so it can be shared
Settles it: user creates a GitHub repo and adds it as origin
Who: user · Opened: 2026-12-02 · Blocks: push (D-002)

## Q-004 — Which glendonC palette: light lavender glass (seorak) or saturated violet (equipped)?
Known: notes/inspo/DESIGN.md section A.1 describes both; body-explained switched to violet for its demo
Settles it: user picks one, looking at notes/inspo/body-explained-frontend 12-16
Who: user · Opened: 2026-12-02 · Blocks: colour tokens only

## Q-005 — What do credits and plans cost?
Known: backend/src/config.ts ships placeholders, overridable by env: a post package 1 credit, a rendered video 5 more, 100 credits for $29, Autopilot $99/month with 300 credits, 10 starter credits. None of these came from the team or from data
Settles it: the team writes the prices into backend/.env (CREDITS_PER_POST, CREDITS_PER_VIDEO, PACK_CREDITS, PACK_PRICE_CENTS, AUTOPILOT_PRICE_CENTS, AUTOPILOT_MONTHLY_CREDITS, STARTER_CREDITS) and restarts; the catalog re-syncs to Creem on boot
Who: team · Opened: 2026-12-03 · Blocks: nothing (defaults run)

## Q-006 — Higgsfield API key
Known: no Higgsfield key exists on the laptop. Without HF_KEY the agency writes every post and video script but marks renders "skipped" and charges no video credits
Settles it: user creates a key at https://open.higgsfield.ai and puts "id:secret" in backend/.env as HF_KEY
Who: user · Opened: 2026-12-03 · Blocks: rendered images and videos

## Q-007 — Direct posting to the networks
Known: LinkedIn and Instagram post through their own APIs (D-017) once a token is set and the brand names its account. Without UPLOAD_POST_API_KEY the agency hands over share links for X (composer opens prefilled) and the media plus caption for TikTok and YouTube. Upload-Post's free tier allows 10 uploads a month and excludes TikTok (upload-post.com/pricing, read by agent 2026-12-03)
Still open for LinkedIn and Instagram: whose accounts the demo posts to, and the tokens. LinkedIn needs an app with the "Share on LinkedIn" product (w_member_social) or Community Management (w_organization_social); Instagram needs a Meta app with instagram_content_publish (or instagram_business_content_publish) on a professional account
Settles it: user creates the LinkedIn and Meta apps, puts LINKEDIN_ACCESS_TOKEN and INSTAGRAM_ACCESS_TOKEN in backend/.env, and PATCHes the brand's linkedinAuthor and instagramUserId; for the other networks, signs up at upload-post.com and sets UPLOAD_POST_API_KEY and uploadPostUser
Who: user · Opened: 2026-12-03 · Blocks: hands-off posting (LinkedIn and Instagram: only the tokens)

## Q-008 — Does Autopilot need the subscription before the screens can sell one?
Known: product.md ("CREEM: Subscription") ties Autopilot to the plan, and the backend enforces that by default (AUTOPILOT_REQUIRES_PLAN). The Kairos screens have no subscribe step (Plan only tops up credits), so with the gate on the Autopilot switch silently snaps back. The deployment runs with AUTOPILOT_REQUIRES_PLAN=false: Autopilot still only takes packs scoring 80+, inside the daily budget and the credit balance
Settles it: the team either adds a subscribe button on Plan (POST /api/brands/:id/checkout {sku: "autopilot"} exists) and turns the gate back on, or writes that Autopilot is free and metered by credits
Who: team · Opened: 2026-12-03 · Blocks: nothing

## Q-009 — Viral LinkedIn and X posts in real time need a paid or authenticated source
Known: no public, login-free page lists viral LinkedIn or X posts hourly (research 2026-12-03: Taplio's "trending" page shows 2024 posts under today's date; X post mirrors are suspended). The radar finds them through Keenable's index, which is days fresh, not minutes; X trending topics are hourly
Settles it: the team chooses a paid route (X API, a scraping vendor) or accepts Keenable's freshness for posts
Who: team · Opened: 2026-12-03 · Blocks: minute-level freshness for LinkedIn and X posts only
