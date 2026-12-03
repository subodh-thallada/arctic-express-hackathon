# web/: the frontend

Kairos in three places on a left rail:

- **Pipeline** (`/`): the agent strip with one NOW line, the watch list as chips, and every trend as a row in one of four
  stages (Waiting for you, Watching, Posted, Declined; `lib/stages.ts`). A pack opens as a panel beside the list
  (`/?p=<proposalId>`; `/proposal/<id>` redirects there). The vertical line on the scores is the proposing score.
- **Company** (`/company`): three steps, 1 Company (paste a site, guardrails), 2 What we watch, 3 How we post (Review or
  Autopilot with its limits, video timing). On the first run, before a company is saved, this is the whole screen.
- **Plan** (`/plan`): credits, history, top-up.

```bash
npm --prefix web install
npm --prefix web run dev        # http://localhost:3000, sample data
```

## Sample mode or the real backend

Every screen gets its data from one file, `web/lib/api.ts`. One switch decides where it comes from:

| `NEXT_PUBLIC_API_BASE` | What runs |
|---|---|
| empty (default) | Built-in sample data (`lib/sample.ts`) and a scripted live replay. State lives in this browser's localStorage; "Sample data · reset" in the top bar starts it over; that is the one sample label. Three ready workspaces (CREEM, Keenable, Fieldnote) use real, dated source pages. |
| `same-origin` | The real agency in `backend/`: calls go to this app's own `/api`, which `next.config.ts` proxies to `KAIROS_BACKEND_URL` + `/k/api`. The active workspace is a cookie per visitor. This is how the Vercel deployment runs (D-014). |
| e.g. `http://localhost:8000` | Every call goes straight to that origin (it must allow CORS, and cookies do not cross origins). |

```bash
# against the deployed agency
NEXT_PUBLIC_API_BASE=same-origin KAIROS_BACKEND_URL=https://box-node-7d629b5b71dce8ee-8787.on.boat.dev npm --prefix web run dev
# against a local backend (npm --prefix backend run dev)
NEXT_PUBLIC_API_BASE=same-origin KAIROS_BACKEND_URL=http://localhost:8787 npm --prefix web run dev
```

## What the backend must serve

JSON in, JSON out; the TypeScript types in `lib/api.ts` are the contract (`Company`, `Trend`, `Proposal`,
`Wallet`, `Mode`, `ActivityEvent`, `LiveMessage`). CORS must allow the frontend origin.

| Call | Route | Returns |
|---|---|---|
| read a site | `POST /api/company/read` `{url}` | `Company` |
| save the profile | `POST /api/company` `Company` | `Company` |
| current profile | `GET /api/company` | `Company \| null` |
| trends | `GET /api/trends` | `Trend[]` |
| one proposal | `GET /api/proposals/:id` | `Proposal` |
| accept | `POST /api/proposals/:id/accept` | `{proposal, wallet}`; idempotent; a non-2xx with a plain message (e.g. not enough credits) is shown as is |
| reject | `POST /api/proposals/:id/reject` `{reason}` | `Proposal` (costs nothing) |
| edit text | `POST /api/proposals/:id/edit` `{channel, text}` | `Proposal` |
| publish | `POST /api/proposals/:id/publish` `{channel}` | `Proposal` with `published[]` (`link` null = copy-and-open) |
| wallet | `GET /api/wallet` | `Wallet` |
| top up | `POST /api/wallet/topup` | `{checkoutUrl, test}`; the page redirects to `checkoutUrl` (CREEM). Send the buyer back to `/plan?checkout=done`. |
| mode | `GET /api/mode`, `POST /api/mode` `Mode` | `Mode` (`paused`, `focus`, `videoTiming` "on_accept" or "first") |
| take down | `POST /api/proposals/:id/takedown` | `Proposal` with status `taken_down` (Autopilot posts) |
| watch list | `GET /api/watches`, `POST /api/watches/:id` `{on}`, `POST /api/watches` `{target}` | `Watch[]` |
| learnings | `GET /api/learnings` | `Learning[]` |
| the drop | `GET /api/drops`, `POST /api/drops` `{kind,name,detail?}`, `POST /api/drops/:id/remove` | `Drop[]` |
| missed | `GET /api/missed` | `Missed[]` (the last 30 days, before the user joined) |
| workspaces | `GET /api/workspaces`, `POST /api/workspaces/select` `{id}` | `{active, list}` (may be empty) |
| live | `GET /api/live` (Server-Sent Events) | one `LiveMessage` JSON per `data:` line |

Live stream messages, in any order:

```json
{"type":"activity","event":{"id":"e1","agent":"Watcher","kind":"read","action":"Reading notion.com","note":"Something moved","sourceUrl":"https://…","trendId":"t1","at":"2026-12-03T12:00:00Z"}}
{"type":"trend","trend":{"id":"t1","title":"…","kind":"competitor","score":86,"status":"proposed","sources":[…],"proposalId":"p1","updatedAt":"…"}}
{"type":"proposal","proposal":{…}}
```

A trend may carry `parts` (sources, recency, movement, fit; max 40/30/20/10): the row then shows how the score was
made. Without `parts` it shows the total and the reason only; the screen never computes them itself.

`agent` is one of Watcher, Verifier, Writer, Video, Publisher. `kind` "trigger" marks the moment a trend
crosses the threshold. The backend owns the score and the status; the screen only draws them
(`THRESHOLD` in `api.ts` places the marks on the bar).

## Checks

`scripts/gate.sh` runs the register check, the unit tests (`lib/*.test.ts`, `components/plan/ledger.test.ts`), a production build and the typecheck.
