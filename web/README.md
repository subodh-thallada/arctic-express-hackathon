# web/: the frontend

Four screens: Start (`/`), Live (`/live`), Proposal (`/proposal/[id]`, `latest` = newest draft), Plan and mode (`/plan`).

```bash
npm --prefix web install
npm --prefix web run dev        # http://localhost:3000, sample data
```

## Sample mode or the real backend

Every screen gets its data from one file, `web/lib/api.ts`. One switch decides where it comes from:

| `NEXT_PUBLIC_API_BASE` | What runs |
|---|---|
| empty (default) | Built-in sample data (`lib/sample.ts`) and a scripted live replay. State lives in this browser's localStorage; "Sample data · reset" in the nav starts it over. Labelled SAMPLE / REPLAY / TEST on screen. |
| e.g. `http://localhost:8000` | Every call goes to the backend below. Nothing else changes. |

```bash
NEXT_PUBLIC_API_BASE=http://localhost:8000 npm --prefix web run dev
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
| mode | `GET /api/mode`, `POST /api/mode` `Mode` | `Mode` |
| live | `GET /api/live` (Server-Sent Events) | one `LiveMessage` JSON per `data:` line |

Live stream messages, in any order:

```json
{"type":"activity","event":{"id":"e1","agent":"Watcher","kind":"read","action":"Reading notion.com","note":"Something moved","sourceUrl":"https://…","trendId":"t1","at":"2026-12-03T12:00:00Z"}}
{"type":"trend","trend":{"id":"t1","title":"…","kind":"competitor","score":86,"status":"proposed","sources":[…],"proposalId":"p1","updatedAt":"…"}}
{"type":"proposal","proposal":{…}}
```

`agent` is one of Watcher, Verifier, Writer, Video, Publisher. `kind` "trigger" marks the moment a trend
crosses the threshold. The backend owns the score and the status; the screen only draws them
(`THRESHOLD` in `api.ts` places the marks on the bar).

## Checks

`scripts/gate.sh` runs typecheck, the unit tests (`lib/score.test.ts`) and a production build.
