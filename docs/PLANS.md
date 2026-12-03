# Plans

Work that runs over more than one session. A step's state changes in the same commit as the work.

## Active

### P1 — Helsinki
Goal: the AI ad agency of D-006, backend on branch `backend` (D-007).
Done when: R2-R5 run end to end against the live APIs, deployed 24/7 (on Vercel since D-018).
Steps:
- [x] Harness installed (D-001)
- [x] Settle Q-001 (D-006)
- [x] Backend: Keenable, Verda, Creem, Higgsfield, Boat clients; scan, detect, create, bill, publish; HTTP API; 24/7 scheduler
- [ ] Higgsfield key (Q-006), prices (Q-005), Upload-Post (Q-007)
- [x] Deploy to Boat with a public URL: sandbox bx_xysedbe9, https://box-node-7d629b5b71dce8ee-8787.on.boat.dev (`npm run deploy:boat`)
- [x] Live run: cal.com onboarded, 2 scans, 5 proposals, accept debited 1 Creem credit, reject free, remix of a competitor post
- [ ] Claim the Creem sandbox before 2026-12-10 (D-008); complete one test checkout to see credits.granted arrive
- [x] Kairos app (web/) wired to the agency through /k/api and deployed with the Vercel CLI: https://kairos-agency-gamma.vercel.app (D-014). Ready workspaces: Cal.com, Creem, Keenable
- [x] Everything on Vercel from main (D-018): agency at https://kairos-agency-api.vercel.app, app at https://kairos-agency-gamma.vercel.app; a cron tick every 10 minutes (GitHub Actions) and once a day (Vercel Cron); Boat VM bx_xysedbe9 stopped
- [ ] Team: settle Q-008 (Autopilot and the subscription)
- [ ] Research (waits for the other session to finish): repos that fit the sponsors and the likely tracks, YC startups that built the same thing, and past winners on https://hallofhackss.com/; one note per topic in notes/, facts VERIFIED or ASSERTED. Needs the sponsor list (Q-001)
- [ ] 2026-12-03: add teammates to the SCP relay (arctichack org) and start talking over it (notes/TEAM_RELAY.md 1)
Log:
- 2026-12-02: harness installed, yolo mode (D-002)
- 2026-12-03: paid step: a 6-agent workflow stress-tested the agent-security idea. About 347k subagent tokens, 83 s. Output in notes/tracks/security-idea-swarm.md
- 2026-12-03 10:39: harness, docs and notes copied from the Helsinki prep repo into subodh-thallada/arctic-express-hackathon; first push to main started

- 2026-12-03: paid steps, backend build: one research subagent (~186k tokens). Keenable, Verda, Boat and Creem were probed with read calls; Keenable searches stay inside the free 100k/month. Creem sandbox is free. No Higgsfield spend (no key)
- 2026-12-03: paid step: Boat VM bx_xysedbe9 (default size, $0.036/h per docs.boat.dev pricing, about $26/month if left running) hosts the agency 24/7. Live scans for cal.com: roughly 60 Keenable requests per scan (free tier) and about 10 Verda calls per scan (cost not reported by the API)

- 2026-12-03: paid steps, frontend wiring: Creem and Keenable onboarded as live workspaces (two site reads, two first scans: about 230 Keenable requests and about 20 Verda calls, inside the free tiers; Verda cost not reported). Vercel project kairos-agency on the hobby plan. No Higgsfield spend

- 2026-12-03: paid steps, viral-video hunt for Creem (one-off script on the agency's modules, results kept out of the database): about 200 Keenable searches and about 900 page fetches on YouTube, TikTok and Instagram, inside the free tier; about 13 Verda calls to plan queries and judge videos (cost not reported). No Higgsfield spend

- 2026-12-03: paid steps, video engine and radar: Higgsfield one Soul v2 image ($0.004) and one Wan 3.0 480p 4 s clip (about $0.15); two PixVerse attempts and one Seedance-free test failed and are refunded per Higgsfield docs. One research subagent (~184k tokens) on trend sites. RapidAPI: two metadata lookups

- 2026-12-03 ~14:15 UTC: end-to-end run for creem.io through the deployed canvas (headless Playwright, 1440x900): site read, 5 Keenable research calls, monitors, trends at 83 and 80, one Wan 3.0 clip, Approve through the notch route on localhost:3100 (pack accepted, 6 test credits). Video spend today: 8 Wan 3.0 480p 4 s clips (about $1.20; 3 rendered by hand, 4 by the act-now rule, 1 for this run). Deployment runs VIDEO_DAILY_CAP=7 and AUTO_VIDEO_SCORE=80

- 2026-12-03 ~14:35 UTC: paid steps, move to Vercel (D-018): two Vercel Hobby projects (no charge). The first tick by hand re-pointed 12 Keenable monitors and the Creem webhook at Vercel and scanned Creem in 186 s: about 60 Keenable requests (free tier), about 10 Verda calls (cost not reported), 3 Soul v2 cover images (about $0.012); 3 clips were refused by the daily cap, so no video spend. Boat VM bx_xysedbe9 stopped at 14:34 UTC, so its $0.036/h stops (the disk is kept at least 14 days, notes/sponsors/boat.md). Scan durations read from the stored events: 10 scans, median 42 s, at most 237 s

- 2026-12-03 ~10:05-10:26 EET: paid steps, pitch video (video/, Remotion): one live creem.io run on the deployed canvas recorded headless (site read, crawl shown as 812 pages and 17 searches on Keenable, inside the free tier; Verda calls not reported). Voice from Microsoft Edge TTS (free), music made in numpy. No Higgsfield spend: no trend crossed the video line during the recording

## Completed
