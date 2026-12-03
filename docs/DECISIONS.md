# Decisions

Settled choices. A decision without a recorded reason says so; never invent one.

## D-001 — Repo uses the glendonize harness, modelled on the bigberlin repo
Rationale: user asked for "a /glendonize harness like bigberlinhack, the one i forked"
Source: user, 2026-12-02 · Decided: 2026-12-02 · Supersedes: —

## D-002 — Yolo mode: no approval gates; commit and push to main after every green change
Rationale: user said "yolo mode!" on 2026-12-02
Source: user, 2026-12-02 · Decided: 2026-12-02 · Supersedes: —

## D-003 — Docs live in docs/ (register, plans, owned docs) and notes/ (research)
Rationale: same split as bigberlin; user asked for "/notes files or doc files"
Source: user, 2026-12-02 · Decided: 2026-12-02 · Supersedes: —

## D-004 — Helsinki's look follows glendonC's design: liquid glass, particle visuals, Figtree + IBM Plex Mono, hand-written plain CSS (no Tailwind, no UI kit)
Rationale: user said "i want to have a design like glendon basically" on 2026-12-02. Recipes and sources: notes/inspo/DESIGN.md (glass buttons and nav pill from glendonC/1321, seorak, glendonchin.com)
Rejected: not recorded
Source: user, 2026-12-02 · Decided: 2026-12-02 · Supersedes: —

## D-005 — The on-call security agent is hired per incident: no subscription, you pay only when you are attacked
Rationale: on 2026-12-03 the user said "you can hire the oncall security agent when you use them. so its not a subscription you only use it when it gets attacked". This also fits the swarm's advice that CREEM must meter the core action (notes/tracks/security-idea-swarm.md)
Rejected: monthly subscription; monthly plan with included credits
Open: how the payment happens at hire time (a checkout per incident, or prepaid credits debited per incident) and the price; see Q-001
Source: user, 2026-12-03 · Decided: 2026-12-03 · Supersedes: —

## D-006 — Helsinki is an AI ad agency for startups (settles Q-001)
It watches trends and competitors 24/7 with Keenable, makes posts and videos for the moment (Higgsfield for video), sells credits and an Autopilot plan through Creem, and posts or hands over the content for LinkedIn, X, Instagram, TikTok and YouTube. The loop follows product.md on branch fm/arctic-product-md: every proposal can be accepted or rejected, accepting debits Creem credits, rejecting costs nothing; Autopilot accepts on the startup's behalf.
Rationale: user on 2026-12-03: "an AI ad agency that basically monitors trends and in real time is able to create videos, posts ... monitors your competitors ... we automate the distribution for a startup to basically copy, make it their own, and then post"
Rejected: game factory, per-incident security agent (D-005) as the product
Source: user, 2026-12-03 · Decided: 2026-12-03 · Supersedes: —

## D-007 — Backend work lands on branch `backend`, not main
Rationale: user on 2026-12-03: "make it fully work in a new backend branch". This clashes with D-002 (push straight to main); the newer explicit instruction wins for this work
Source: user, 2026-12-03 · Decided: 2026-12-03 · Supersedes: D-002 for backend work only

## D-008 — Creem runs in a test sandbox store; the live key found on the laptop is not used
Rationale: the Creem key in ai-to-3d-verda is a live key (rejected by test-api.creem.io, accepted by api.creem.io) for a store that already sells real products. Creating products or charging there moves real money. A keyless sandbox (POST test-api.creem.io/v1/sandboxes) gave a creem_test_ store instead; its claim token is in backend/.env and must be claimed at creem.io/claim before 2026-12-10
Source: agent, 2026-12-03, from a read-only probe of both Creem hosts · Decided: 2026-12-03 · Supersedes: —

## D-009 — Backend stack: TypeScript on Node 20, Express 5, MongoDB (in-memory without MONGODB_URI), Vitest (settles Q-002)
Rationale: same stack as the working ai-to-3d-verda server whose Verda, Keenable, Creem and Boat clients were the reference; the Atlas URI was already on the laptop. Vitest runs Rollup's wasm build because Windows Application Control blocks the native binary
Source: agent, 2026-12-03 · Decided: 2026-12-03 · Supersedes: —

## D-010 — Verda Inference is the default LLM (kimi-k3-1-pro for writing, deepseek-4-1-flash-1017 for labelling), Anthropic as fallback
Rationale: user asked to use the Verda key; Verda's three models were listed live on 2026-12-03; the fallback keeps the agency running if Verda is down
Source: user + agent, 2026-12-03 · Decided: 2026-12-03 · Supersedes: —

## D-011 — Videos render only after a proposal is accepted (paid); cover images render with every draft
Rationale: a 5 s Seedance clip costs about $0.40 (Higgsfield list price $0.0804/s, read 2026-12-03) against $0.003 for a Soul v2 image, so the agency only pays for video the startup has bought. VIDEO_RENDER_ON=proposal changes it
Source: agent, 2026-12-03 · Decided: 2026-12-03 · Supersedes: —

## D-012 — All work, backend and frontend, lands on main; the `backend` branch is merged in
Rationale: user on 2026-12-03: "make it fully work and work in main and deploy to vercel using vercel cli". This reverses D-007 and returns to D-002
Source: user, 2026-12-03 · Decided: 2026-12-03 · Supersedes: D-007

## D-013 — Trends are scored and decided by product.md's confidence score, replacing the three-sources rule
Independent sources up to 40, recency up to 30, movement between our own readings up to 20, fit up to 10 (backend/src/agency/score.ts). Under 50 declined with the reason shown, 50 and over proposed, 80 and over "act now" and the only packs Autopilot takes. Competitor posts are scored the same way as their own stories.
Rationale: product.md (v9, "The confidence score") is the team's spec and the Kairos screens draw this score; the earlier rule (3+ independent hosts, fit 0.6) was the agent's own starting point
Source: team (product.md v9), 2026-12-03 · Decided: 2026-12-03 · Supersedes: the trend rule described in R2

## D-014 — The Kairos frontend (frontend/, first built as web/) runs on Vercel and talks to the agency through a same-origin proxy
frontend/ (Philipp's app) is unchanged apart from a `same-origin` setting: Vercel proxies /api/* to the Boat backend's /k/api/*, which serves the contract in frontend/README.md from the agency's own records. The active workspace is an HttpOnly cookie per visitor; the backend's token-guarded /api stays the admin API. Ready workspaces are brands marked showcase.
Rationale: user on 2026-12-03 asked for the frontend "fully working" and deployed with the Vercel CLI; a teammate had already built the app against a written contract, so wiring it beats a second frontend. Vercel cannot host the 24/7 scheduler, so the backend stays on Boat
Source: user + agent, 2026-12-03 · Decided: 2026-12-03 · Supersedes: —

## D-015 — Clips render on Higgsfield's Wan 3.0 at 480p, 4 seconds, at most 6 a day; "act now" packs render at once
Wan 3.0 text-to-video at 480p costs $0.0375 per second (POST /estimate, 2026-12-03), so a clip is about $0.15. A pack whose trend scores 80 or more renders its clip as soon as it is made; others render on the yes. VIDEO_DAILY_CAP stops at 6 clips per UTC day across all companies.
Rationale: user on 2026-12-03: "we dont need that many videos, dont spend too much. dont need too long of videos, just quick demo". PixVerse v6 (cheaper on paper) failed twice with "Generation failed" on this account the same day; Wan 3.0 completed a 4 s clip in 90 s
Source: user + agent, 2026-12-03 · Decided: 2026-12-03 · Supersedes: D-011 in part (videos for act-now packs no longer wait for the yes)

## D-016 — The trend radar reads public trend pages directly and viral posts through Keenable; TikTok numbers come from RapidAPI, footage never does
X trending topics (getdaytrends.com, hourly), Bluesky trending topics (public API), TikTok sounds (tokchart.com), YouTube trending (kworb.net), and the weekly Reels and TikTok format pages (SocialPilot, Later, read through Keenable Fetch). Viral LinkedIn, X, TikTok, Reels and Shorts posts come from Keenable search per network; a format analyst names each post's reusable structure and posts sharing a format become one trend. trends24.in is not read (its robots.txt bars AI crawlers) and linkedin.com is never fetched directly (its robots.txt disallows all crawlers).
Rationale: user on 2026-12-03 asked for viral LinkedIn and X formats, "not just instagram reel videos", and for sites "that monitor social media trends in real time". The user also offered a RapidAPI key "downloading tiktok videos if needed": this clashes with product.md "Content rules" (no one's footage is downloaded or reused), so the key is used only for a post's public stats and caption. Downloading needs an explicit override of product.md
Source: user + agent, 2026-12-03 · Decided: 2026-12-03 · Supersedes: —

## D-017 — The notch takes no input and opens only for a yes; the website, the channels and files are given on the website
The notch's website field, sample chips, channel picker, file drop and Review | Yolo toggle are removed. It opens by itself for a decision or a ready video in Review, and for a post (which folds again after 6 s); every other moment stays folded. Where the website is asking something, the notch says so in one line with Open.
Rationale: user on 2026-12-03: "the input only thorugh the website and the ntoch only for aceptiong tsutff", after "only comes if you need somthieng, doenst need to show everyihnt". This reverses the notch part of the presenter-stops flow (website, channels and file asked in the notch)
Source: user, 2026-12-03 · Decided: 2026-12-03 · Supersedes: —

## D-018 — The agency backend runs on Vercel too, as one function driven by a cron tick; the Boat VM is stopped
backend/ deploys as the Vercel project kairos-agency-api (https://kairos-agency-api.vercel.app, Root Directory backend): src/scripts/build-vercel.ts bundles src/serverless.ts into the Build Output API. The scan and poll timers become GET /api/cron/tick (CRON_SECRET), called every 10 minutes by .github/workflows/tick.yml and once a day by Vercel Cron; each tick runs the poll work, then scans due brands while it has room. Work after a reply runs under waitUntil; the live streams read events from Mongo as well as from their own instance, end at 270 s and resume by Last-Event-ID; a scan holds a lease row in Mongo. Both Vercel projects build from main on every push; the frontend's proxy points at the new backend.
Rationale: user on 2026-12-03: "use vercel cli to deploy everything and make it work online. make main branch fully work for frontend and backend". This reverses D-014's "the backend stays on Boat"; the newer explicit instruction wins. The Hobby plan allows 300 s per function and one cron run a day: scans measured 42 s median and 237 s at most, so one brand per tick fits, and the 30-minute rhythm comes from a free GitHub Actions schedule (the repo is public)
Source: user + agent, 2026-12-03 · Decided: 2026-12-03 · Supersedes: D-014 in part (where the backend runs)
