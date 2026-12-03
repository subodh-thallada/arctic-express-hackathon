# frontend/: the Kairos web app (Next.js)

Kairos watches a startup's market, scores what moves, and makes a short video (with posts) that waits for one
yes. The frontend is one screen, at `/` (and the same at `/canvas`):

- With no company yet it is already the canvas: the five stacks with faint dashed rows and dotted wires, and the
  website field as the first Company row ("paste your website"), focused. Enter reads the site
  (`POST /api/company/read`) and saves the company; nothing moves away, real rows fill the faint ones left to right.
- The field stays the first Company row and stays editable: enter another site and the canvas rebuilds.
- Then the canvas: **Company**, **Intelligence**, **Monitor**, **Generation**, **Distribution** (below). Drag a
  row and the rows around it follow on a spring; select a row for its details; Backspace removes it. Pinch or
  wheel zooms, two-finger scroll or dragging the background pans, the corner control zooms and fits.

Every old path (`/start`, `/agents`, `/graph`, `/live`, `/intelligence`, `/company`, `/proposal/<id>`) redirects.

## Run it

```bash
npm --prefix frontend install
npm --prefix frontend run dev                                            # http://localhost:3000, built-in sample data
NEXT_PUBLIC_API_BASE=http://localhost:8000 npm --prefix frontend run dev # against your backend
```

| `NEXT_PUBLIC_API_BASE` | What runs |
|---|---|
| empty (default) | Sample data (`lib/sample.ts`) and a scripted live replay, kept in this browser's localStorage. "Sample data · reset" in the top bar starts it over. Three ready workspaces (CREEM, Keenable, Fieldnote) use real, dated source pages. |
| a URL | Every call goes to that backend; nothing else changes. If it does not answer, the app shows "The backend is not answering" with the reason and a Try again button, not a crash. |
| `same-origin` | The real agency in `backend/`: calls go to this app's own `/api`, which `next.config.ts` proxies to `KAIROS_BACKEND_URL` + `/k/api`, so no CORS is needed and the active workspace is a cookie per visitor. This is how the Vercel deployment runs (D-014). |

The deployed app: https://kairos-agency-gamma.vercel.app (Vercel project `kairos-agency`, Root Directory `frontend`, built
from `main` on every push; it holds `NEXT_PUBLIC_API_BASE=same-origin` and `KAIROS_BACKEND_URL`, the agency on Vercel, D-018).
Locally against the same agency:

```bash
NEXT_PUBLIC_API_BASE=same-origin KAIROS_BACKEND_URL=https://kairos-agency-api.vercel.app npm --prefix frontend run dev
```

The backend must allow the frontend origin (CORS). All calls are JSON; `GET` without a body, `POST` with one.

## The contract

`frontend/lib/api.ts` is the contract: every type the screens read, and the one `api` object every screen calls.
A non-2xx answer is shown to the user as is (its text), so send plain sentences ("Not enough credits.").

| Call | Method and path | Request | Response |
|---|---|---|---|
| read a site | `POST /api/company/read` | `{ "url": string }` | `Company` |
| save the company | `POST /api/company` | `Company` | `Company` |
| current company | `GET /api/company` | | `Company \| null` (null = first run, the app shows Start) |
| trends | `GET /api/trends` | | `Trend[]` |
| one pack | `GET /api/proposals/:id` | | `Proposal` |
| accept | `POST /api/proposals/:id/accept` | `{}` | `{ proposal: Proposal, wallet: Wallet, charge?: Charge }`; idempotent |
| reject | `POST /api/proposals/:id/reject` | `{ "reason": string }` | `Proposal` (costs nothing) |
| edit a draft | `POST /api/proposals/:id/edit` | `{ "channel": Channel, "text": string }` | `Proposal` |
| publish | `POST /api/proposals/:id/publish` | `{ "channel": Channel }` | `Proposal` with `published[]` (`link: null` = copy and open) |
| take down | `POST /api/proposals/:id/takedown` | `{}` | `Proposal` with status `taken_down` |
| wallet | `GET /api/wallet` | | `Wallet` |
| mode | `GET /api/mode`, `POST /api/mode` | `Mode` | `Mode` |
| watch list | `GET /api/watches`; `POST /api/watches/:id` `{ on }`; `POST /api/watches` `{ target }` | | `Watch[]` |
| learnings | `GET /api/learnings` | | `Learning[]` |
| the drop | `GET /api/drops`; `POST /api/drops` `{ kind, name, detail? }`; `POST /api/drops/:id/remove` | | `Drop[]` |
| missed | `GET /api/missed` | | `Missed[]` (the last 30 days, before the user joined) |
| past events | `GET /api/activity` | | `ActivityEvent[]`, oldest first (the graph draws what already happened) |
| workspaces | `GET /api/workspaces`; `POST /api/workspaces/select` `{ id }` | | `{ active: string, list: Workspace[] }` (return `{"active":"","list":[]}` if you have one) |
| live | `GET /api/live` (Server-Sent Events) | | one `LiveMessage` JSON per `data:` line |
| replay | `POST /api/replay` | `{}` | `{ ok: true }`; start the stored day of events again (the demo's Replay button), then keep streaming on `/api/live` |

### Examples (from the sample data)

`Company`:
```json
{"url": "https://www.creem.io", "name": "CREEM", "sells": "Merchant of record for SaaS and AI products: payments, tax, invoices, refunds and payouts, with credit wallets, usage meters and subscriptions built in.", "audience": "SaaS and AI startups that sell software online and want billing that fits usage and credits.", "tone": "Developer-direct, short sentences, plain numbers over adjectives.", "team": "Payments team based in Tallinn; raised a EUR 5M seed in September 2026.", "competitors": ["Paddle", "Lemon Squeezy", "Polar", "Stripe Managed Payments"], "never": ["Name a competitor without a source", "Use a real person's face, voice or name", "Reuse anyone's footage, music or words"]}
```

`Trend`, one that became a pack, and one Kairos declined (sources cut to one here):
```json
{"id": "c-lemon-squeezy-winddown", "title": "Lemon Squeezy winds down and its sellers have to move", "kind": "competitor", "score": 90, "parts": {"sources": 40, "recency": 20, "movement": 20, "fit": 10}, "why": "Five sites since Nov 16, and the vendor's timeline opens its move tool on Dec 2. Fits: sellers on a closing merchant of record must pick a new one by March 31.", "status": "proposed", "sources": [{"url": "https://techstartups.com/2026/11/16/stripe-shuts-down-lemon-squeezy-just-two-years-after-acquisition-giving-businesses-until-march-2027-to-migrate", "title": "Stripe shuts down Lemon Squeezy just two years after acquisition, giving businesses until March 2027 to migrate", "site": "techstartups.com", "date": "2026-11-16"}], "updatedAt": "2026-12-03T11:42:17.733Z", "proposalId": "p-c-lemon-squeezy-winddown"}
{"id": "c-stripe-managed-payments", "title": "Stripe becomes a merchant of record with Managed Payments", "kind": "competitor", "score": 40, "parts": {"sources": 20, "recency": 0, "movement": 10, "fit": 10}, "why": "Two sources, from February and August. Old news now; the live part of this story is the Lemon Squeezy wind-down.", "status": "refused", "sources": [{"url": "https://docs.stripe.com/changelog/clover/2026-02-25/managed-payments", "title": "Introduces Managed Payments, Stripe's merchant of record solution", "site": "docs.stripe.com", "date": "2026-02-25"}], "updatedAt": "2026-12-03T11:42:08.733Z", "reason": "Date is in the past"}
```

`Proposal` (draft texts cut here):
```json
{"id": "p-c-lemon-squeezy-winddown", "trendId": "c-lemon-squeezy-winddown", "title": "Lemon Squeezy winds down and its sellers have to move", "why": "Five sites since Nov 16, and the vendor's timeline opens its move tool on Dec 2. Fits: sellers on a closing merchant of record must pick a new one by March 31.", "score": 90, "sources": [{"url": "https://techstartups.com/2026/11/16/stripe-shuts-down-lemon-squeezy-just-two-years-after-acquisition-giving-businesses-until-march-2027-to-migrate", "title": "Stripe shuts down Lemon Squeezy just two years after acquisition, giving businesses until March 2027 to migrate", "site": "techstartups.com", "date": "2026-11-16"}], "drafts": {"linkedin": {"text": "Lemon Squeezy stops processing payments on March 31, 2027, and new store sign-ups are alre…"}, "x": {"text": "Lemon Squeezy stops processing payments on March 31, 2027. Moving? Check who is the legal …"}, "tiktok": {"text": "Your payment provider is closing in March. Here is the short version of what to do next.", "video": {"url": null, "state": "still", "label": "Still preview (SAMPLE). The video is made when you accept, so a no costs nothing."}}}, "priceCredits": 1, "status": "draft", "createdAt": "2026-12-03T11:42:22.935Z", "learnedFrom": "Tone from your company card: developer-direct, short sentences, plain numbers over adjectives."}
```

`Wallet`, `Mode`, `Watch`:
```json
{"plan": "Pay per yes", "credits": 3, "items": [{"id": "l-start", "kind": "topup", "title": "Starter credits (SAMPLE)", "credits": 3, "at": "2026-12-03T11:41:57.685Z"}]}
{"mode": "approve", "dailyBudget": 2, "channels": ["linkedin", "x"], "paused": false, "focus": "", "videoTiming": "on_accept"}
{"id": "paddle-changelog", "label": "Paddle developer changelog", "kind": "competitor", "target": "https://developer.paddle.com/changelog", "on": true}
```

### The live stream

`GET /api/live` sends one JSON per `data:` line, in any order; a malformed line is skipped.

```json
{"type":"activity","event":{"id":"e1","agent":"Watcher","kind":"read","action":"Reading techstartups.com","note":"Something moved: “Lemon Squeezy winds down and its sellers have to move”","sourceUrl":"https://techstartups.com/…","trendId":"c-lemon-squeezy-winddown","at":"2026-12-03T11:40:02Z"}}
{"type":"activity","event":{"id":"e2","agent":"Verifier","kind":"trigger","action":"Trend confirmed","note":"Five sites since Nov 16 …","trendId":"c-lemon-squeezy-winddown","score":90,"at":"2026-12-03T11:40:09Z"}}
{"type":"trend","trend":{ …Trend… }}
{"type":"proposal","proposal":{ …Proposal… }}
```

- `agent` is one of `Watcher`, `Verifier`, `Writer`, `Video`, `Publisher`; `kind` one of `read`, `think`, `score`,
  `refuse`, `trigger` (a trend crossed the line), `make`, `ready`, `idle`.
- Send a `trend` message whenever a score or status changes, and a `proposal` message when a pack is created or
  changes (accepted by Autopilot, published, clip ready). The canvas only draws what arrives.
- On connect, send the current trends and packs first, so a fresh page is complete.

### Score parts and the CREEM lines

- **Score parts.** `Trend.parts` = `{ sources, recency, movement, fit }` with maxima 40 / 30 / 20 / 10 (`PART_MAX`),
  adding up to `score`. With `parts` the selected trend card shows how the score was made; without it only the
  total and `why` or `reason`. The frontend never computes parts itself.
- **Accept.** Debit the credits through CREEM and return `charge: { "provider": "creem", "transactionId": "…",
  "test": true|false }`, with the same `transactionId` on the matching `LedgerItem`. The canvas re-reads the wallet,
  so the credits pill drops and the video moves to past videos. Reject costs nothing.

### Optional fields (a partial backend still renders)

| Type | Optional | Without it |
|---|---|---|
| `Company` | `never` | an empty guardrail list |
| `Trend` | `reason`, `why`, `parts`, `proposalId` | no breakdown; the row has no pack to open |
| `Source` | `date` (`null`) | "no date" |
| `Proposal` | `rejectReason`, `learnedFrom`, `autopilot`, `published` | the lines are left out |
| `Draft` | `video` (and `video.url`, `video.state`) | a text post only; a labelled placeholder for the clip |
| `Mode` | `paused`, `focus`, `videoTiming` | not paused, no focus, video on accept |
| `LedgerItem` | `proposalId`, `reason`, `transactionId` | plain rows |
| `ActivityEvent` | `sourceUrl`, `trendId`, `score` | no link, not tied to a row |

Endpoints you have not built yet: the screen that needs them shows its error state with your message; the
rest keeps working. The minimum for a demo is `company`, `trends`, `proposals/:id` (+ accept, reject),
`wallet`, `mode` and `live`.

## How the canvas reads the data

The canvas adds no new record types: it is drawn from the calls above, re-read after every live message. It
is five labelled stacks, left to right, each a loose column of rows (`components/canvas/stacks.ts` lays them out):

| Stack | Rows come from | Lit when |
|---|---|---|
| Company | `GET /api/company` (the site, its field stays editable) and `GET /api/drops` (files; a file dragged onto the canvas is `POST /api/drops` with kind `document`, for `.md` and `.txt` its first line in `detail`) | |
| Intelligence | `GET /api/knowledge` (`kind: "finding"` for what Keenable found, `from` = `"site"` or a drop id), plus one black working row for each Keenable call in progress (a `research_search` / `research_fetch` event whose `findingId` no `finding` has answered yet; the replay runs two at once). Each insight shows a mark (`mark`) and its age (`fresh`), and is cut to a label and five words by `lib/brief.ts`, the full text as its tooltip | the working row, always |
| Monitor | `GET /api/watches` where `on` (social networks left out); each row's sub-line is its last `monitor_*` event: "Monitor · fired 12:41, new post" or "Monitor · last check 12:41"; `from` = the finding id that started it | its last event is `monitor_fired` |
| Generation | ONE video: the first proposal with status `draft` (a ready one before one still generating); generating shows an indeterminate bar, ready shows Reject / Approve | |
| Distribution | `GET /api/mode` `channels`, faint until there is a video; the Past pile: proposals `accepted`, `published` or `taken_down` | posted there |

Under Intelligence and Monitor, the **Keenable, live** panel lists the last four Keenable calls (`research_search`,
`research_fetch`, `monitor_checked`, `monitor_fired`), newest on top: time, method, source mark, `result`, method.

### Keenable events

Keenable's work reaches the canvas as `activity` events with `agent: "Keenable"` on the live stream (and in
`GET /api/activity`). Fields beyond the usual ones: `method` (`Search` / `Fetch` / `Monitor`), `result` (one
short line), `findingId`, `watchId`, `from`, and `note` (for a research call: the URL or query being worked on).

| kind | When | Carries |
|---|---|---|
| `research_search` | a Keenable Search starts (one lane: your site, competitors or audience) | `method: "Search"`, `note` = the query, `findingId` = the call |
| `research_fetch` | a Keenable Fetch of one page starts | `method: "Fetch"`, `note` = the page, `sourceUrl`, `findingId` = the call |
| `finding` | that call returned; when it made an insight, the knowledge item (with `mark`, `fresh`) appears in `GET /api/knowledge` | `findingId` = the call, `method`, `result` = the count ("fieldnote.com/pricing: 3 plans"), `note` = the insight |
| `monitor_created` | a Keenable Monitor is started from a finding; the watch appears in `GET /api/watches` with `from` | `watchId`, `from` = the finding id, `method` |
| `monitor_checked` | a Monitor checked and found nothing new | `watchId`, `result` |
| `monitor_fired` | a Monitor found something new; this is what feeds a trend | `watchId`, `sourceUrl`, `result` = "New post on /releases" |

The score sits between Monitor and Generation once a trend crosses 80. Wires run from each row to what it came
from (site to findings, finding to the monitor it started, monitors to the score, the video to each channel);
the path that fired is drawn in black.

Rows can be dragged within and between stacks; where they were put is kept in `localStorage` per company.
Hover a row for its x (remove) and pin; Backspace removes the selected row. Removing something Kairos added
shows "Learned: Kairos will not bring it back". The calls behind this:

| Call | Body | Does |
|---|---|---|
| `POST /api/watches/:id/pin` | `{"pinned": true}` | Kairos may never switch the source off |
| `GET /api/knowledge` | | `[{id, kind: "voice"\|"audience"\|"rule"\|"learned"\|"note", text, origin: "kairos"\|"user", pinned?}]` |
| `POST /api/knowledge` | `{"text": "..."}` | adds a user item (a text starting with never/no/don't is a rule) |
| `POST /api/knowledge/:id/remove` | | removes it; for an item Kairos added, Kairos learns not to bring it back |
| `POST /api/knowledge/:id/pin` | `{"pinned": true}` | Kairos may never change or drop it |

When a new draft proposal appears, the canvas fires a browser event `kairos:proposal-ready` with the proposal
as `detail`. Nothing listens to it yet; it is the hook for a notification later.

## Notch

The macOS notch mirrors the open canvas through routes in this Next app (`app/api/notch/`, state in
`lib/notch.ts`, store in `lib/notch-store.ts`, memory only). Every open canvas posts what it shows once a second
(`POST /api/notch/sync`); when several tabs are open the notch follows the one that most recently started a
company and is still open, and only that one carries out the notch's commands, within a second, exactly as its
own controls would. CORS is open for `localhost` / `127.0.0.1` origins.

| Route | Body | Does |
|---|---|---|
| `GET /api/notch/state` | | `{phase, headline, subline, company{name,domain,logoUrl}, sources[{name,logoUrl}], counter, reason{eventId,event,score,threshold,angle,reasons[{text,ok}],awaiting}, video{id,thumbUrl,durationSec}, channels[{id,name,picked,perWeek,usedThisWeek,state}], mode, seq, canvasOpen}`; `phase` is `idle`, `ask_channels`, `research`, `ask_context`, `monitors`, `watching`, `decision`, `generating`, `ready` or `posted`; channel `state` is `off`, `waiting`, `next_week` or `posted`; `seq` moves only when what the notch shows changed; logo URLs are absolute, `null` when no mark is bundled |
| `POST /api/notch/start` | `{url}` | starts the canvas as if the URL was typed into the Company row |
| `POST /api/notch/channels` | `{picked:[{name, perWeek}]}` | answers "Where, and how often?" (`name` is `linkedin` or `instagram`: Kairos posts to those two only) |
| `POST /api/notch/context` | `{name, text}` or multipart `file` | adds the file as a Company row, with one insight from its first line, and answers "Add a file?" |
| `POST /api/notch/continue` | | answers "Add a file?" without a file (Skip) |
| `POST /api/notch/make` | `{eventId?}` | Make a video, on the decision waiting |
| `POST /api/notch/skip` | `{eventId?}` | Skip it; back to watching |
| `POST /api/notch/approve` | `{videoId}` | Approve on the video waiting for a yes |
| `POST /api/notch/reject` | `{videoId, reason?}` | Reject, with the reason |
| `POST /api/notch/takedown` | `{videoId}` | takes a posted video down |
| `POST /api/notch/mode` | `{mode}` | `review` or `autopilot` (`yolo` is accepted for autopilot), as the canvas switch |
| `POST /api/notch/simulate` | `{kind}` | the presenter's controls: `event`, `next`, `restart` (`minor` only ticks a Monitor's last check) |
| `POST /api/notch/sync` | `{state, canvas{id, since}}` | the canvas's report; answers `{commands}` meant for it |

The commands answer `202 {queued: true}`; a command that no longer applies (the video was already decided) is
dropped.

### Demo flow

Wired or not, the canvas runs this flow on the built-in store (`staged` in `lib/api.ts`), so every stop, key
and scripted line works against the deployed backend too; with `NEXT_PUBLIC_API_BASE` set, the website's real
`POST /api/company/read` starts alongside and is never waited on (8 s, errors ignored). `NEXT_PUBLIC_STAGED=0`
turns the staging off and talks to the backend alone.

The sample replay runs the demo as stops. Some move on by themselves; every stop that shows a button waits for
its click (Review). In Autopilot nothing asks and nothing waits: the decision, the video and the post run by
themselves and the notch speaks up only on `posted`.

| Stop | Moves on | Events |
|---|---|---|
| 1 website | the field, an example chip (types the domain in and starts), or `/start` | |
| 1b "Where, and how often?" | Done, after at least one channel (Review); skipped in Autopilot (all on) | `ask_opened` / `ask_resolved`, `note: "channels"` |
| 2 research | by itself, about 12 s | `research_*`, `finding` |
| 3 "Add a file?" | a drop anywhere, the file button, or Skip | `ask_opened` / `ask_resolved`, `note: "context"` |
| 4 Monitors set up | by itself | `monitor_created`, `monitor_checked` |
| 5 watching | never by itself: only the presenter's event | `monitor_checked` every 6 s |
| 6 found something | Make a video or Skip (Review); by itself (Autopilot) | `monitor_fired`, `decision_opened {event, score, reasons[], verdict, angle, auto}`, `decision_resolved` |
| 7 video | by itself | `make`, `ready` |
| 8 ready | Approve or Reject (Review); by itself (Autopilot) | |
| 9 posted | rests there, then on watching | `Publisher` `Posted on …`; a channel at its weekly limit gets `… : next week` and is left out |

The answer to 1b is a Company row ("3 channels · 1-3x a week") wired into Intelligence; clicking it asks again.
Below the threshold nothing shows: the Monitor only ticks its last check.

"Trending in your market", the panel above Intelligence and Monitor, lists the three trends the Monitors watch,
hottest first: source mark, the trend in plain words (`Watch.trend`), one grey evidence line (`Watch.evidence`),
one heat bar (`Watch.heat`, 0-100) against a tick at 80 where Kairos makes a video, and one word: Heating up,
Warm, Cooling, or Hot · video once it crosses. It is a faint outline until the Monitors are set up; each check
moves a heat a point or two; on the presenter's event the hottest climbs past the tick to the decision's score
(`lib/heat.ts`). The sample's heats (62 / 41 / 18) and evidence lines are the team's SAMPLE stand-ins.

Presenter controls: the quiet corner button (top right) or keys — Space or → next step, E something happens,
R restart. Step mode (`?step=1`, or the menu) holds every stop that would move by itself until Next step.

```sh
curl -s localhost:3100/api/notch/state
curl -s -XPOST localhost:3100/api/notch/start -H 'content-type: application/json' -d '{"url":"creem.io"}'
curl -s -XPOST localhost:3100/api/notch/approve -H 'content-type: application/json' -d '{"videoId":"p-c-lemon-squeezy-winddown"}'
```

### Sample stand-ins

The sample replay (no `NEXT_PUBLIC_API_BASE`) is a scripted demo. Fieldnote and fieldnote.com there are
invented for the demo, as are its findings and its Keenable calls; the Fieldnote and creem.io research rows are
the team's demo copy (display-content.md in the team's notes), the creem.io voice file a stand-in; any other site
runs the same replay with rows read off its domain only (what Keenable did, no claims about the company) and no
trend fires for it; the Notion notetaker trend's score is set to
84 at the team's request (its four parts still add up), every other score comes from `lib/score.ts`. None of it
is read from the web.

## Colours

Every colour is a variable in `styles/theme.css` (field, glow tints, glass fill and rim, ink, muted, accent,
ink on the accent, the live highlight, shadows). Swap that one file and the whole canvas follows; nothing
else holds a colour, except the white caption on a video picture.

## Checks

`scripts/gate.sh` runs the register check, the unit tests (`lib/*.test.ts`, `components/**/*.test.ts`), a
production build (into `.next-gate`, so a running dev server is untouched) and the typecheck.

## Credits

- The look follows the team's own design mocks (round 6) and the reference images in `notes/inspo/kairos-refs/`.
- The UI kit in `kit/` and the tokens in `styles/` are copied from the team's own Big Berlin Hack project
  (body-explained, `web/src/kit/` and `web/src/styles/`); only imports were adapted.
- The drag spring, the dot field and its wake (`components/canvas/motion/`: `webMotion.ts`, `useWebMotion.ts`,
  `DotField.client.tsx` and their tests) are copied from the many-minions project (`src/features/graph/`),
  with the owner's permission; `web.ts` stands in for its types, and a moved row keeps its offset.
- Brand marks in `public/brand/` (Notion, Reddit, Hacker News, YouTube, X, Instagram from Simple Icons; the
  LinkedIn path from Simple Icons, drawn in LinkedIn blue; Higgsfield and Keenable from their own sites' icons;
  CREEM from creem.io), unaltered. The trademarks belong to their owners; they mark the services Kairos uses
  or posts to.
- Icons: [Lucide](https://lucide.dev) (`lucide-react`, ISC licence).
- Fonts: Figtree and IBM Plex Mono, self-hosted through Fontsource (both SIL Open Font License).
