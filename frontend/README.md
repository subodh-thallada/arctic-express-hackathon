# frontend/: the Kairos web app (Next.js)

Kairos watches a startup's market, scores what moves, and makes a pack (posts and a short video) that waits
for one yes. The frontend is three tabs on a left rail:

| Tab | Route | What it does |
|---|---|---|
| Start | `/start` (`/` opens here until a company is set up) | One box for the website URL, "Start from" examples, then the company steps: company, what we watch, how we post, the drop |
| Agents | `/agents` (with no company yet: the neutral sample company and a banner) | The five agents as a live strip with one NOW line, the watch list, the focus line, every trend as a row in four stages (Waiting for you, Watching, Posted, Declined) with the Kairos line at 80, and the pack as a panel beside the list (`/agents?p=<proposalId>`) |
| Knowledge graph | `/graph` (`?t=<trendId>` focuses one trend) | Agents, sources, trends and packs as a graph, from the same events and records |

Plan and mode opens as a drawer from the credit row at the foot of the rail (`/plan` also works, and is
where a CREEM checkout returns to). Old paths `/live`, `/intelligence`, `/company`, `/proposal/<id>` redirect.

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

The deployed app: https://kairos-agency-gamma.vercel.app (Vercel project `kairos-agency`, deployed from this folder with
`vercel deploy --prod`; it holds `NEXT_PUBLIC_API_BASE=same-origin` and `KAIROS_BACKEND_URL`, the agency on Boat).
Locally against the same agency:

```bash
NEXT_PUBLIC_API_BASE=same-origin KAIROS_BACKEND_URL=https://box-node-7d629b5b71dce8ee-8787.on.boat.dev npm --prefix frontend run dev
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
| top up | `POST /api/wallet/topup` | `{}` | `{ checkoutUrl: string, test: boolean }`; the app opens `checkoutUrl` (CREEM). Send the buyer back to `/plan?checkout=done`. |
| mode | `GET /api/mode`, `POST /api/mode` | `Mode` | `Mode` |
| watch list | `GET /api/watches`; `POST /api/watches/:id` `{ on }`; `POST /api/watches` `{ target }` | | `Watch[]` |
| learnings | `GET /api/learnings` | | `Learning[]` |
| the drop | `GET /api/drops`; `POST /api/drops` `{ kind, name, detail? }`; `POST /api/drops/:id/remove` | | `Drop[]` |
| missed | `GET /api/missed` | | `Missed[]` (the last 30 days, before the user joined) |
| past events | `GET /api/activity` | | `ActivityEvent[]`, oldest first (the graph draws what already happened) |
| workspaces | `GET /api/workspaces`; `POST /api/workspaces/select` `{ id }` | | `{ active: string, list: Workspace[] }` (return `{"active":"","list":[]}` if you have one) |
| live | `GET /api/live` (Server-Sent Events) | | one `LiveMessage` JSON per `data:` line |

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
  changes (accepted by Autopilot, published, clip ready). The Agents tab and the graph only draw what arrives.
- On connect, send the current trends and packs first, so a fresh page is complete.

### Score parts and the CREEM lines

- **Score parts.** `Trend.parts` = `{ sources, recency, movement, fit }` with maxima 40 / 30 / 20 / 10 (`PART_MAX`),
  adding up to `score`. With `parts` the row shows how the score was made; without it only the total and `why` or
  `reason`. The frontend never computes parts itself.
- **Accept.** Return `charge: { "provider": "creem", "transactionId": "…", "test": true|false }` when credits
  were debited, and put the same `transactionId` on the matching `LedgerItem`. Sample mode never sends one, so no
  invented transaction id is ever shown.
- **Top-up.** Return the CREEM checkout URL in `checkoutUrl` (with `test: true` in test mode); after payment the
  webhook credits the wallet and CREEM sends the buyer to `/plan?checkout=done`, where the balance is re-read.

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

## Checks

`scripts/gate.sh` runs the register check, the unit tests (`lib/*.test.ts`, `components/**/*.test.ts`), a
production build (into `.next-gate`, so a running dev server is untouched) and the typecheck.

## Credits

The app shell and its UI patterns are adapted from the team member's own earlier project many-minions
(its public repository), with the owner's permission: the left product rail (search with a ⌘K hint, the tabs,
the foot utility rows and the small status card), the rounded main surface, the warm grey light tokens, the
button sizes and motion values, and the Start page composition (headline, one composer box with chips on its
lower edge and a round send button, the light under it, "Start from" below). These were rewritten in this
codebase from that repository's `src/components/layout/ProductChrome.*`, `src/app/globals.css` and
`src/features/operations/Work.module.css`, and no logo, product name, commerce copy, keys or config were taken.

The five agent characters (Watcher, Verifier, Writer, Video, Publisher) are that project's four mascots, used with
the owner's permission: `frontend/components/mascot/` is adapted from its `src/components/brand/` (`minionGeometry.ts`,
`minionArt.ts`, `MinionCast.tsx`, `MinionMark.module.css`); Publisher is a recoloured, mirrored fourth character.
