<!-- Verbatim pages from https://docs.keenable.ai/llms-full.txt, fetched 2026-12-02. Pages: api-reference/monitors-webhook-payload, api-reference/monitors/bulk, api-reference/monitors/create, api-reference/monitors/delete, api-reference/monitors/deliveries, api-reference/monitors/get, api-reference/monitors/list, api-reference/monitors/results, api-reference/monitors/run, api-reference/monitors/runs, api-reference/monitors/stats, api-reference/monitors/trigger, api-reference/monitors/update, api-reference/monitors/versions, changelog/2026-11-mcp-monitors-tools, guides/create-a-monitor, guides/monitor-webhooks, guides/read-monitor-results, products/monitors -->

# Monitors webhook payload
Source: https://docs.keenable.ai/api-reference/monitors-webhook-payload

The body and headers of every Monitors webhook delivery: the event envelope, the ten event types, and the monitor, run, result and page objects in data.

Every Monitors webhook delivery is an HTTP `POST` with a JSON body: one event in a fixed envelope, signed with the monitor's `webhook.secret`. This page lists the headers, the envelope fields, each event type and the objects in `data`, so your handler can parse every event it subscribes to. To set up a handler and verify signatures, see [Receive monitor webhooks](/guides/monitor-webhooks).

## Headers

| Header | Value |
| - | - |
| `Content-Type` | `application/json` |
| `webhook-id` | The event's `id`, such as `evt_9f2c4e1a7b3d4c5e8f6a0b1c2d3e4f5a`. The same on every retry |
| `webhook-timestamp` | When this attempt was sent, in Unix seconds |
| `webhook-signature` | `v1,<signature>`: base64 of HMAC-SHA256 over `<webhook-id>.<webhook-timestamp>.<raw body>`, keyed with the base64-decoded part of `webhook.secret` after `whsec_`. Space-separated if there is more than one entry |

A delivery can carry other headers. Verify it with these three, as [Verify the signature](/guides/monitor-webhooks#verify-the-signature) shows.

## Envelope

Every event has the same five top-level fields:

| Field | Type | What it holds |
| - | - | - |
| `id` | string | The event's ID, `evt_` and 32 hex characters. Equal to `webhook-id`. Drop repeats by it |
| `type` | string | One of the [event types](#event-types) |
| `created_at` | string | When the event was created, ISO 8601 in UTC with milliseconds, such as `2026-11-19T09:00:03.512Z`. It stays the same across retries |
| `data` | object | `monitor_id` plus one object that depends on `type` |
| `metadata` | object or `null` | The `metadata` you set on the monitor, or `null` if it has none |

## Event types

A monitor sends only the types its `webhook.events` lists. If `webhook.events` is empty or missing, a search monitor sends every type in this table except `monitor.page.changed`. A page monitor sends `monitor.created`, `monitor.updated`, `monitor.deleted`, `monitor.disabled`, `monitor.run.failed` and `monitor.page.changed`, and sends `monitor.run.created` and `monitor.run.completed` only when `webhook.events` lists them.

| `type` | `data` holds | Sent when |
| - | - | - |
| `monitor.created` | `monitor_id`, `monitor` | You created the monitor |
| `monitor.updated` | `monitor_id`, `monitor` | You changed the monitor |
| `monitor.deleted` | `monitor_id`, `monitor` | You deleted the monitor |
| `monitor.run.created` | `monitor_id`, `run` | A scheduled or triggered run started |
| `monitor.run.completed` | `monitor_id`, `run` | A run finished. A run with no new results still sends it, with `results: []` |
| `monitor.run.failed` | `monitor_id`, `run` | A run failed. `run.error.message` says why |
| `monitor.disabled` | `monitor_id`, `monitor`, `reason` | Keenable disabled the monitor. `reason` is a sentence, such as `no webhook delivery succeeded for 3 days` |
| `monitor.result.found` | `monitor_id`, `result` | The monitor accepted a new page, minutes after Keenable crawled it |
| `monitor.result.changed` | `monitor_id`, `result` with `change` | A page you already got changed in substance |
| `monitor.page.changed` | `monitor_id`, `run`, `page` | A page monitor's run found a change worth telling. `run.changes` and `page` describe it |

## Objects in data

### monitor

`monitor` is the monitor as [Get a monitor](/api-reference/monitors/get) returns it, with its state after the change. It never carries `webhook.secret`.

### run

`run` is a run as [Get a run](/api-reference/monitors/run) returns it:

| Field | What it holds |
| - | - |
| `id`, `monitor_id` | The run's ID and its monitor's ID |
| `object` | Always `monitor_run` |
| `status` | `queued`, `running`, `completed`, `failed` or `cancelled` |
| `results` | A list of [result](#result) objects when `status` is `completed`, `[]` if the run found nothing new, otherwise `null` |
| `output` | `{structured, text, grounding, fresh, error}` if the monitor has an `output_schema`, otherwise `null`. A search run that found no results has none. See [Structured outputs](/products/monitors#structured-outputs) |
| `error` | `{"code": "run_failed", "message": "..."}` on a failed run, otherwise `null` |
| `created_at`, `started_at`, `ended_at` | When the run was created, started and ended, or `null` |
| `changes` | On a page monitor's run, what the check of the page found: `changed`, `notified`, `baseline`, `version`, `source`, `summary`, `items` and `diff`. See [Changes and versions](/products/monitors#changes-and-versions). `null` on a search monitor's run |

### result

`result` in `monitor.result.found` and `monitor.result.changed` has the fields of a result from [List results](/api-reference/monitors/results), except `id` and `same_story`:

| Field | What it holds |
| - | - |
| `url`, `title` | The page's URL and title |
| `published_at`, `published_at_source` | When the page was published, and where that date comes from: `declared`, `url`, `x` or `text` |
| `acquired_at` | When Keenable crawled this version of the page |
| `matched_at` | When the monitor accepted the page |
| `summary` | One line on what the page reports |
| `importance` | How much the page matters for the monitor's topic, from 1 to 5. A monitor accepts no page under 3 |
| `kind` | A label for the kind of page, such as `news` or `new_item` |
| `source_type` | `original` or `rewrite` |
| `text` | The page's first 6,000 characters. Present only if the monitor sets `search.content.text` |
| `change` | Present only in `monitor.result.changed`. See [change](#change) |
| `author`, `image` | Always `null` in webhook events |

### change

`change` says how a page differs from the version the monitor stored before:

| Field | What it holds |
| - | - |
| `previous_at` | When the earlier version was stored |
| `previous_title` | The earlier version's title |
| `previous_sent` | Whether the earlier version was sent to you |
| `ratio` | How much of the text is new, from 0 to 1 |
| `added`, `removed` | The sentences added and removed |

### page

`page` in `monitor.page.changed` is the watched page as this run read it:

| Field | What it holds |
| - | - |
| `url` | The page's URL |
| `name` | The monitor's `name`, or `null` |
| `title` | The page's title, or `null` |
| `version` | The page's version number after this run |
| `source` | Where the text came from: `live` or `stream` |
| `summary`, `items` | What changed, in one sentence and as a list. The same as `run.changes.summary` and `run.changes.items` |
| `change` | The same as `run.changes.diff`: `previous_at`, `ratio`, `added` and `removed` |

## Example bodies

A `monitor.result.found` event, formatted here for reading. Keenable sends the body as compact JSON, so verify the bytes you received, not a reformatted copy:

```json monitor.result.found theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "id": "evt_9f2c4e1a7b3d4c5e8f6a0b1c2d3e4f5a",
  "type": "monitor.result.found",
  "created_at": "2026-11-19T09:00:03.512Z",
  "data": {
    "monitor_id": "mon_3kq9z2c8f1a04b7d9e6f5a21",
    "result": {
      "url": "https://example.com/news/example-70b",
      "title": "Example Labs releases a 70B open-weights model",
      "author": null,
      "published_at": "2026-11-19T08:41:00.000Z",
      "acquired_at": "2026-11-19T08:52:17.000Z",
      "image": null,
      "matched_at": "2026-11-19T08:59:58.000Z",
      "published_at_source": "declared",
      "summary": "Example Labs released a 70B model with open weights under a permissive licence.",
      "importance": 4,
      "kind": "news",
      "source_type": "original"
    }
  },
  "metadata": { "team": "research" }
}
```

A `monitor.run.completed` event for a run that found nothing new:

```json monitor.run.completed theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "id": "evt_0b7d2e94c1f84a6b9d3e5f7a8c1b2d4e",
  "type": "monitor.run.completed",
  "created_at": "2026-11-19T08:00:41.207Z",
  "data": {
    "monitor_id": "mon_3kq9z2c8f1a04b7d9e6f5a21",
    "run": {
      "id": "mrun_5c1e8a2f9d7b4e3a6f0c2d81",
      "object": "monitor_run",
      "monitor_id": "mon_3kq9z2c8f1a04b7d9e6f5a21",
      "status": "completed",
      "results": [],
      "changes": null,
      "output": null,
      "error": null,
      "created_at": "2026-11-19T08:00:00.004Z",
      "started_at": "2026-11-19T08:00:00.120Z",
      "ended_at": "2026-11-19T08:00:41.198Z"
    }
  },
  "metadata": null
}
```

Values in these examples are illustrative. Field names and types match what the API sends.

## Types for your handler

If your SDK version doesn't have typed webhook events yet, these TypeScript types describe the envelope and the objects above. Use them after you verify the signature:

```typescript keenable-webhook.ts theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export type MonitorEventType =
  | "monitor.created" | "monitor.updated" | "monitor.deleted"
  | "monitor.run.created" | "monitor.run.completed" | "monitor.run.failed"
  | "monitor.disabled" | "monitor.result.found" | "monitor.result.changed"
  | "monitor.page.changed";

export interface MonitorResultChange {
  previous_at: string | null;
  previous_title: string | null;
  previous_sent: boolean | null;
  ratio: number | null;
  added: string[] | null;
  removed: string[] | null;
}

export interface MonitorResult {
  url: string;
  title: string | null;
  author: null;
  published_at: string | null;
  published_at_source: string | null;
  acquired_at: string | null;
  matched_at: string | null;
  image: null;
  summary: string | null;
  importance: number | null;
  kind: string | null;
  source_type: string | null;
  text?: string;
  change?: MonitorResultChange;
}

export interface MonitorPageDiff {
  previous_at: string | null;
  ratio: number | null;
  added: string[];
  removed: string[];
}

export interface MonitorPageChanges {
  changed: boolean;
  notified: boolean;
  baseline: boolean;
  version: number | null;
  source: "live" | "stream" | null;
  summary: string | null;
  items: string[];
  diff: MonitorPageDiff | null;
}

export interface MonitorPage {
  url: string;
  name: string | null;
  title: string | null;
  version: number | null;
  source: "live" | "stream" | null;
  summary: string | null;
  items: string[];
  change: MonitorPageDiff | null;
}

export interface MonitorRun {
  id: string;
  object: "monitor_run";
  monitor_id: string;
  status: "queued" | "running" | "completed" | "failed" | "cancelled";
  results: MonitorResult[] | null;
  output: {
    structured: unknown;
    text: string | null;
    grounding: unknown[];
    fresh: boolean;
    error: { code: "output_failed" | "output_invalid"; message: string } | null;
  } | null;
  error: { code: string; message: string } | null;
  created_at: string | null;
  started_at: string | null;
  ended_at: string | null;
  changes: MonitorPageChanges | null;
}

export interface MonitorWebhookEvent {
  id: string;
  type: MonitorEventType;
  created_at: string;
  data: {
    monitor_id: string;
    monitor?: Record<string, unknown>;
    run?: MonitorRun;
    result?: MonitorResult;
    page?: MonitorPage;
    reason?: string;
  };
  metadata: Record<string, string> | null;
}
```

Switch on `type` to read the right field of `data`. For example, `event.type === "monitor.result.found"` means `event.data.result` is set. SDK 0.2.0 and later return these events typed from `verify_webhook` (`verifyWebhook` in TypeScript, `VerifyWebhook` in Go).

## Related pages

* [Receive monitor webhooks](/guides/monitor-webhooks): subscribe, verify, test locally and debug deliveries.
* [List deliveries](/api-reference/monitors/deliveries): each event's attempts and last error.
* [Monitors](/products/monitors#webhook-events): retries, statuses and limits.


---

# Monitors API: bulk actions
Source: https://docs.keenable.ai/api-reference/monitors/bulk

POST /v1/monitors/bulk
Pause, resume or delete many monitors at once with POST /v1/monitors/bulk, chosen by ID or by filter, with a dry run by default.

Pause, resume or delete many monitors at once, chosen by `ids`, by `filter`, or both. `dry_run` defaults to `true`, so the first call only lists what would change. Send `"dry_run": false` to apply the action. A `resume` that would go past your organization's [active monitor limit](/products/monitors#limits) returns `403` with `monitor_limit_reached`, even on a dry run, and resumes nothing.

## Pause monitors by tag

`filter` takes `status`, `name` (part of a name) and `metadata`, as in [List monitors](/api-reference/monitors/list). This request lists the active monitors tagged `team=research` that a pause would affect:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST "https://api.keenable.ai/v1/monitors/bulk" \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "action": "pause", "filter": { "status": "active", "metadata": { "team": "research" } } }'
```

The response has `"dry_run": true`, the matching `ids` and their number in `affected`. Nothing changes yet. Check the list, then send the same body with `"dry_run": false`.

| Field | What it tells you |
| - | - |
| `affected` | Monitors the action applied to, or would apply to, including those already in that state |
| `ids` | Those monitors' IDs |
| `has_more` | `true` if more monitors matched than `limit`, so the action left some out |
| `not_found` | IDs you sent that aren't your organization's monitors |

Deleting can't be undone, and it removes each monitor's results. Resuming counts toward your organization's active monitors. See [Limits](/products/monitors#limits).

## SDK, CLI and MCP

| Client | Call |
| - | - |
| Python | `client.monitors.bulk("pause", filter={...}, dry_run=False)` |
| TypeScript | `client.monitors.bulk("pause", { filter, dryRun: false })` |
| Go | `client.Monitors.Bulk(ctx, "pause", params)` |
| Rust | `client.monitors().bulk("pause", &params)` |
| CLI | No command. Use the API or an SDK. |
| MCP | No tool. Use the API or an SDK. |

The SDK methods need SDK 0.2.0 or later. Like the API, each SDK makes a dry run unless you turn it off. See [SDKs → Monitors](/sdks#monitors).

## Related operations

* [Update a monitor](/api-reference/monitors/update) pauses or resumes one monitor.
* [Delete a monitor](/api-reference/monitors/delete) deletes one monitor.
* [Count monitors](/api-reference/monitors/stats) shows how many monitors have each status.


---

# Monitors API: create a monitor
Source: https://docs.keenable.ai/api-reference/monitors/create

POST /v1/monitors
Create a monitor with POST /v1/monitors: a topic or a page to watch, an optional schedule and webhook. The response carries the webhook signing secret.

Start watching the web for new pages about a topic with `search`, or one page for changes with `"type": "page"` and `page`. A page monitor's baseline run starts in the background after the `201`. Store `webhook.secret` from the response. Only this response and an [update](/api-reference/monitors/update) that adds a first webhook carry it. Send an `Idempotency-Key` header so a retried create doesn't make a second monitor. See [Monitors](/products/monitors) for page monitors, schedules, structured outputs, events and signatures.

## When to use it

Create one monitor per topic. Every key in your organization sees the same monitors, so first [list your monitors](/api-reference/monitors/list) with `name` and reuse one on the same topic. Write `search.query` as a topic in plain words, not keywords. [Write a good query](/products/monitors#write-a-good-query) has examples.

A new monitor starts empty and doesn't backfill: it matches only pages crawled after you create it. For pages already published, use [Search](/products/search). A create counts toward your organization's active monitors. See [Limits](/products/monitors#limits).

The same `Idempotency-Key` with the same body within 24 hours returns the monitor the first call created. The same key with another body returns `409` with `idempotency_conflict`.

## SDK, CLI and MCP

| Client | Call |
| - | - |
| Python, TypeScript | `client.monitors.create(...)` |
| Go | `client.Monitors.Create(ctx, params)` |
| Rust | `client.monitors().create(&params)` |
| CLI | `keenable monitors create "<topic>"`, with `--every`, `--cron`, `--webhook`, `--idempotency-key` |
| MCP | `create_monitor`, with `query`, `name`, `webhookUrl`, `includeDomains` and `excludeDomains` |

The SDK methods need SDK 0.2.0 or later. Each SDK sends an `Idempotency-Key` on every create, yours or a new one, so it can retry the call safely. See [SDKs → Monitors](/sdks#monitors), [CLI → Monitors](/cli#monitors) and [Monitors tools](/mcp-server#monitors-tools).

## Related operations

* [Update a monitor](/api-reference/monitors/update) changes the query, schedule or webhook later.
* [Run a monitor now](/api-reference/monitors/trigger) starts a run without waiting for the schedule.
* [List results](/api-reference/monitors/results) reads every result the monitor accepted.

For a step-by-step guide, see [Create a monitor](/guides/create-a-monitor).


---

# Monitors API: delete a monitor
Source: https://docs.keenable.ai/api-reference/monitors/delete

DELETE /v1/monitors/{id}
Delete a monitor and all its results with DELETE /v1/monitors/{id}. This can't be undone; pause a monitor to stop it for a while.

Delete a monitor and all its results, or a page monitor and all its versions. The response is the monitor as it was. A deleted monitor can't be restored, so to stop one for a while, [pause it](/api-reference/monitors/update) instead.

## When to use it

Delete a monitor when you no longer need its topic or its results. Its results go with it, so [read its results](/api-reference/monitors/results) first if you want to keep them. If the webhook lists `monitor.deleted`, your endpoint gets that event.

If the API returns `409` with `request_rejected`, the monitor can't be deleted on its own. `message` says why.

## SDK, CLI and MCP

| Client | Call |
| - | - |
| Python, TypeScript | `client.monitors.delete(monitor_id)` |
| Go | `client.Monitors.Delete(ctx, monitorID, nil)` |
| Rust | `client.monitors().delete(monitor_id)` |
| CLI | `keenable monitors delete <id>`. It asks first; without a terminal, pass `--yes`. |
| MCP | `delete_monitor`, with `id` |

The SDK methods need SDK 0.2.0 or later. See [SDKs → Monitors](/sdks#monitors), [CLI → Monitors](/cli#monitors) and [Monitors tools](/mcp-server#monitors-tools).

## Related operations

* [Bulk actions](/api-reference/monitors/bulk) deletes many monitors at once, with a dry run first.
* [List monitors](/api-reference/monitors/list) finds the `id` of the monitor to delete.
* [Statuses](/products/monitors#statuses) compares pausing and deleting.


---

# Monitors API: list deliveries
Source: https://docs.keenable.ai/api-reference/monitors/deliveries

GET /v1/monitors/{id}/deliveries
List a monitor's webhook deliveries of the last 7 days with GET /v1/monitors/{id}/deliveries: attempts, the last error and the next retry.

List the monitor's webhook events of the last 7 days, with the number of attempts, the last error and when the next attempt is due. Check it when your webhook seems quiet.

## Read a delivery

Each delivery's `id` is the event ID, the same value as the `webhook-id` header your endpoint got. Read its state from two fields:

| `delivered_at` | `next_attempt_at` | What it means |
| - | - | - |
| Set | `null` | Your endpoint accepted the event. |
| `null` | Set | Every attempt so far failed. `last_error` says why, and Keenable tries again at `next_attempt_at`. |
| `null` | `null` | Keenable stopped retrying the event. |

A `last_error` from your own handler, such as a signature check that fails, usually means it verifies with the wrong secret or a parsed body. See [Verify a webhook](/products/monitors#verify-a-webhook) and [Retries](/products/monitors#retries). If no delivery succeeds for long enough, Keenable disables the monitor. See [Statuses](/products/monitors#statuses).

No delivery at all can mean the webhook's `events` don't list the event you expect. Check them with [Get a monitor](/api-reference/monitors/get) and add events with [Update a monitor](/api-reference/monitors/update).

## SDK, CLI and MCP

| Client | Call |
| - | - |
| Python, TypeScript | `client.monitors.deliveries(monitor_id, ...)` |
| Go | `client.Monitors.Deliveries(ctx, monitorID, params)` |
| Rust | `client.monitors().deliveries(monitor_id, &params)` |
| CLI | `keenable monitors deliveries <id>`, with `--limit` and `--cursor` |
| MCP | No tool. Use the API, an SDK or the CLI. |

The SDK methods need SDK 0.2.0 or later. See [SDKs → Monitors](/sdks#monitors).

## Related operations

* [Webhook events](/products/monitors#webhook-events) lists each event `type` and its body.
* [List results](/api-reference/monitors/results) reads the results directly while you fix the webhook.

[Debug failed deliveries](/guides/monitor-webhooks#debug-failed-deliveries) explains each `last_error`, and [Webhook payload](/api-reference/monitors-webhook-payload) describes what each event carries.


---

# Monitors API: get a monitor
Source: https://docs.keenable.ai/api-reference/monitors/get

GET /v1/monitors/{id}
Get one monitor with GET /v1/monitors/{id}: its query or page, status, schedule, webhook and next three run times.

Get one monitor. `upcoming_runs` lists its next three run times in UTC. A search monitor has `search` and `page: null`, and a page monitor has `page` and `search: null`.

## When to use it

Check a monitor's `status` after a `monitor.disabled` event, or confirm that an [update](/api-reference/monitors/update) took effect. `next_run_at` and `upcoming_runs` show when the schedule runs next. Both are empty when the monitor has no schedule or isn't active. To find an `id`, [list your monitors](/api-reference/monitors/list).

The response never carries `webhook.secret`. Your webhook handler needs the one from the create response to [verify deliveries](/products/monitors#verify-a-webhook).

## SDK, CLI and MCP

| Client | Call |
| - | - |
| Python, TypeScript | `client.monitors.get(monitor_id)` |
| Go | `client.Monitors.Get(ctx, monitorID, nil)` |
| Rust | `client.monitors().get(monitor_id)` |
| CLI | `keenable monitors get <id>` |
| MCP | No tool. `list_monitors` returns each monitor's id, name, status and query. |

The SDK methods need SDK 0.2.0 or later. See [SDKs → Monitors](/sdks#monitors).

## Related operations

* [Update a monitor](/api-reference/monitors/update) changes it, or pauses and resumes it.
* [List runs](/api-reference/monitors/runs) shows what its runs returned.
* [Statuses](/products/monitors#statuses) explains each `status` and how it changes.


---

# Monitors API: list monitors
Source: https://docs.keenable.ai/api-reference/monitors/list

GET /v1/monitors
List your organization's monitors with GET /v1/monitors, newest first, filtered by status, name or metadata, with cursor pagination.

List your organization's monitors, newest first. Every list in the Monitors API has the same shape: `data`, `has_more` and `next_cursor`. To get the next page, pass `next_cursor` as `cursor`.

## When to use it

Call it before you [create a monitor](/api-reference/monitors/create), to find one on the same topic by `name`. Filter by `status` to find paused or disabled monitors, or by your own tags with `metadata[key]=value`. This request lists the active monitors tagged `team=research`:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -G "https://api.keenable.ai/v1/monitors" \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  --data-urlencode "status=active" \
  --data-urlencode "metadata[team]=research"
```

You get a page of monitors in `data`. If `has_more` is `true`, repeat the request with `cursor` set to `next_cursor`. To count monitors without paging, use [Count monitors](/api-reference/monitors/stats).

## SDK, CLI and MCP

| Client | Call |
| - | - |
| Python | `client.monitors.list(...)`, or `list_all(...)` to iterate over every page |
| TypeScript | `client.monitors.list(...)`, or `listAll(...)` |
| Go | `client.Monitors.List(ctx, params)`, or `ListAll` |
| Rust | `client.monitors().list(&params)`, or `list_all` |
| CLI | `keenable monitors list`, with `--status`, `--name`, `--limit`, `--cursor` |
| MCP | `list_monitors`, with `status` (`active` or `paused`) and `name` |

The SDK methods need SDK 0.2.0 or later. See [SDKs → Monitors](/sdks#monitors) and [Monitors tools](/mcp-server#monitors-tools).

## Related operations

* [Get a monitor](/api-reference/monitors/get) returns one monitor by `id`.
* [Bulk actions](/api-reference/monitors/bulk) pauses, resumes or deletes the monitors that match the same kind of filter.
* [Count monitors](/api-reference/monitors/stats) counts them by status and schedule.


---

# Monitors API: list results
Source: https://docs.keenable.ai/api-reference/monitors/results

GET /v1/monitors/{id}/results
List a monitor's results with GET /v1/monitors/{id}/results: every result it accepted, newest first, one per story, filtered by importance.

List the monitor's results, every page it accepted, newest first, whether or not a run or webhook delivered it. To read a monitor without a webhook or schedule, poll this endpoint and stop at the first `id` you've already seen. A page monitor has no results here: its history is in [List versions](/api-reference/monitors/versions).

## When to use it

Use it when you have no public endpoint for a webhook and no schedule, or to look back over results a run or webhook already gave you. Pass `min_importance=4` to keep only the results not to be missed. This request returns them:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -G "https://api.keenable.ai/v1/monitors/mon_123/results" \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  --data-urlencode "min_importance=4"
```

Replace `mon_123` with your monitor's `id`. You get the results in `data`, newest first. Each one has a `summary`, an `importance` from 1 to 5, and `same_story`, the number of pages on the same story that were left out. Store the first `id` and stop at it on the next poll. An empty `data` on a new monitor is expected: it matches only pages crawled after it was created.

## SDK, CLI and MCP

| Client | Call |
| - | - |
| Python | `client.monitors.results(monitor_id, min_importance=4)` |
| TypeScript | `client.monitors.results(monitorId, { minImportance: 4 })` |
| Go | `client.Monitors.Results(ctx, monitorID, params)` |
| Rust | `client.monitors().results(monitor_id, &params)` |
| CLI | `keenable monitors results <id>`, with `--min-importance`, `--limit`, `--cursor` |
| MCP | `get_monitor_results`. It returns the results a reader hasn't seen yet. With `includeSeen` and a `monitorId`, it returns that monitor's results newest first, read or not. |

The SDK methods need SDK 0.2.0 or later. See [SDKs → Monitors](/sdks#monitors), [CLI → Monitors](/cli#monitors) and [Monitors tools](/mcp-server#monitors-tools).

## Related operations

* [List runs](/api-reference/monitors/runs) shows the same results grouped by the run that returned them.
* [Read the results](/products/monitors#read-the-results) compares webhooks, runs and polling.
* [Create a monitor](/api-reference/monitors/create) with `search.content.text` to add each page's text.
* [List versions](/api-reference/monitors/versions) reads the history of a page monitor, which has no results here.

[Read monitor results](/guides/read-monitor-results) shows the polling loop.


---

# Monitors API: get a run
Source: https://docs.keenable.ai/api-reference/monitors/run

GET /v1/monitors/{id}/runs/{run_id}
Get one monitor run with GET /v1/monitors/{id}/runs/{run_id}: its status, the results or page changes it found, and the error if it failed.

Get one run. `results` is `null` until the run completes, then holds the new pages, or `[]` when nothing was new. A page monitor's completed run has `results: []` and describes the page in [`changes`](/products/monitors#changes-and-versions).

## When to use it

Poll it after you [run a monitor now](/api-reference/monitors/trigger): the trigger response carries the run's `id`. Stop when `status` is `completed` or `failed`. If your monitor has a webhook, the `monitor.run.completed` and `monitor.run.failed` events tell you the same without polling.

| `status` | What it means | `results` |
| - | - | - |
| `queued` | The run is waiting to start. | `null` |
| `running` | The run is collecting pages. | `null` |
| `completed` | The run ended. | The new pages, most important first, or `[]` |
| `failed` | The run ended with an error. `error` says why. | Its pages come with the next run that succeeds. |

`cancelled` is reserved and not used yet. With an `output_schema` on the monitor, a completed run that found pages also carries `output`.

## SDK, CLI and MCP

| Client | Call |
| - | - |
| Python, TypeScript | `client.monitors.run(monitor_id, run_id)` |
| Go | `client.Monitors.Run(ctx, monitorID, runID, nil)` |
| Rust | `client.monitors().run(monitor_id, run_id)` |
| CLI | `keenable monitors run <id> <run_id>` |
| MCP | No tool. Use the API, an SDK or the CLI. |

The SDK methods need SDK 0.2.0 or later. See [SDKs → Monitors](/sdks#monitors).

## Related operations

* [List runs](/api-reference/monitors/runs) lists every run, newest first.
* [List results](/api-reference/monitors/results) reads every result, whichever run returned it.
* [Webhook events](/products/monitors#webhook-events) describes `monitor.run.completed` and `monitor.run.failed`.


---

# Monitors API: list runs
Source: https://docs.keenable.ai/api-reference/monitors/runs

GET /v1/monitors/{id}/runs
List a monitor's runs with GET /v1/monitors/{id}/runs, newest first, each with the pages or page changes it found. Use it to find failed runs.

List a monitor's runs, newest first. Each completed run carries the pages it returned in `results`, or for a page monitor what it found on the page in `changes`.

## When to use it

Read the run history to catch up on digests you missed, or to find failed runs: a failed run has `status` `failed` and says why in `error`. Its pages aren't lost. They come with the next run that succeeds. Pages and pagination work as in [List monitors](/api-reference/monitors/list): pass `next_cursor` as `cursor` for the next page.

A run returns at most `search.max_results` pages. For every page the monitor accepted, including those past that cap, use [List results](/api-reference/monitors/results).

## SDK, CLI and MCP

| Client | Call |
| - | - |
| Python, TypeScript | `client.monitors.runs(monitor_id, ...)` |
| Go | `client.Monitors.Runs(ctx, monitorID, params)` |
| Rust | `client.monitors().runs(monitor_id, &params)` |
| CLI | `keenable monitors runs <id>`, with `--limit` and `--cursor` |
| MCP | No tool. `get_monitor_results` reads results, not runs. |

The SDK methods need SDK 0.2.0 or later. See [SDKs → Monitors](/sdks#monitors) and [CLI → Monitors](/cli#monitors).

## Related operations

* [Get a run](/api-reference/monitors/run) reads one run by `run_id`.
* [Run a monitor now](/api-reference/monitors/trigger) starts a run outside the schedule.
* [What a run returns](/products/monitors#what-a-run-returns) explains which pages a run includes.

See [Read the results of a run](/guides/read-monitor-results#read-the-results-of-a-run).


---

# Monitors API: count monitors
Source: https://docs.keenable.ai/api-reference/monitors/stats

GET /v1/monitors/stats
Count your organization's monitors by status and schedule type with GET /v1/monitors/stats, to see how many are active without paging the list.

Count your organization's monitors by status and by kind of schedule, without paging through the list. `manual` counts monitors without a schedule.

## When to use it

Use it on a dashboard, or before you create many monitors, to see how many are active. Your organization's active monitors count toward a limit. See [Limits](/products/monitors#limits). A response looks like this:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "total": 12,
  "by_status": { "active": 9, "paused": 2, "disabled": 0, "completed": 1 },
  "by_schedule": { "cron": 5, "interval": 3, "once": 1, "manual": 3 }
}
```

A non-zero `disabled` count means Keenable stopped some monitors. Find them with [List monitors](/api-reference/monitors/list) and `status=disabled`.

## SDK, CLI and MCP

| Client | Call |
| - | - |
| Python, TypeScript | `client.monitors.stats()` |
| Go | `client.Monitors.Stats(ctx, nil)` |
| Rust | `client.monitors().stats()` |
| CLI | `keenable monitors stats` |
| MCP | No tool. Use the API, an SDK or the CLI. |

The SDK methods need SDK 0.2.0 or later. See [SDKs → Monitors](/sdks#monitors) and [CLI → Monitors](/cli#monitors).

## Related operations

* [List monitors](/api-reference/monitors/list) lists the monitors behind each count.
* [Bulk actions](/api-reference/monitors/bulk) pauses or deletes monitors by status.


---

# Monitors API: run a monitor now
Source: https://docs.keenable.ai/api-reference/monitors/trigger

POST /v1/monitors/{id}/trigger
Start a monitor run outside its schedule with POST /v1/monitors/{id}/trigger. The run returns queued; read it a few seconds later.

Start a run outside the schedule. The response is the run with `status` `queued`. Read it a few seconds later with [Get a run](/api-reference/monitors/run), or wait for the `monitor.run.completed` event. A triggered run doesn't move the scheduled runs. While a run of the monitor is in progress, it returns `409` with `run_in_progress`: trigger it again when that run ends.

## When to use it

Trigger a run to get a digest from a monitor that has no schedule, or to see what a monitor found without waiting for its next scheduled run. The run returns the results found since the previous run that no earlier run returned. [What a run returns](/products/monitors#what-a-run-returns) has the details.

It works in every status except `disabled`. A paused or completed monitor answers with the results it found before it stopped. A disabled monitor returns `409` with `request_rejected`: [set `status` to `active`](/api-reference/monitors/update) first.

## SDK, CLI and MCP

| Client | Call |
| - | - |
| Python, TypeScript | `client.monitors.trigger(monitor_id)` |
| Go | `client.Monitors.Trigger(ctx, monitorID, nil)` |
| Rust | `client.monitors().trigger(monitor_id)` |
| CLI | `keenable monitors trigger <id>`, then `keenable monitors run <id> <run_id>` |
| MCP | No tool. Use the API, an SDK or the CLI. |

The SDK methods need SDK 0.2.0 or later. The SDKs don't retry a trigger after a `5xx`, so check [List runs](/api-reference/monitors/runs) before you send it again. See [SDKs → Monitors](/sdks#monitors).

## Related operations

* [Get a run](/api-reference/monitors/run) reads the run once it completes.
* [List runs](/api-reference/monitors/runs) shows every run, newest first.
* [Update a monitor](/api-reference/monitors/update) adds a schedule so runs happen on their own.


---

# Monitors API: update a monitor
Source: https://docs.keenable.ai/api-reference/monitors/update

PATCH /v1/monitors/{id}
Change a monitor with PATCH /v1/monitors/{id}: send only what changes, or set status to paused or active to pause or resume it.

Change a monitor. Send only the fields that change: `search`, `page` and `webhook` are merged into the stored ones, so `{"search": {"max_results": 5}}` keeps the query. A new `page.url` deletes the page monitor's versions and starts a new baseline run. `type` can't be changed. To pause a monitor, send `{"status": "paused"}`. To resume it, or to turn a disabled monitor back on, send `{"status": "active"}`. Resuming doesn't start a catch-up run: the monitor runs at the next time its schedule gives. A resume past your organization's [active monitor limit](/products/monitors#limits) returns `403` with `monitor_limit_reached`. A page monitor disabled with `data_policy` can't be resumed while your organization has zero data retention: the update returns `400` with `monitor_option_not_supported`.

## Common changes

| Goal | Body |
| - | - |
| Pause the monitor | `{"status": "paused"}` |
| Resume it, or turn a disabled monitor back on | `{"status": "active"}` |
| Return fewer pages per run, keep the query | `{"search": {"max_results": 5}}` |
| Run every 6 hours | `{"schedule": {"type": "interval", "value": "6h"}}` |
| Run only when triggered | `{"schedule": null}` |

`schedule` replaces the stored schedule instead of merging into it. A new `once` schedule makes a completed monitor active again. Resuming a monitor counts toward your organization's active monitors. See [Limits](/products/monitors#limits). [Schedules](/products/monitors#schedules) lists the schedule rules and [Webhook events](/products/monitors#webhook-events) lists the event names.

When the request adds a webhook to a monitor that had none, the response carries `webhook.secret`, once, as the create response does. Store it: before this change, such an update returned no secret, so the webhook couldn't be verified. An update that only changes the `url` or `events` of an existing webhook, and every `GET`, never shows the secret.

## SDK, CLI and MCP

| Client | Call |
| - | - |
| Python, TypeScript | `client.monitors.update(monitor_id, ...)`, `pause(monitor_id)`, `resume(monitor_id)` |
| Go | `client.Monitors.Update(ctx, monitorID, params)`, `Pause`, `Resume` |
| Rust | `client.monitors().update(monitor_id, &params)`, `pause`, `resume` |
| CLI | `keenable monitors update <id>` with the flags that change, plus `--no-schedule` and `--no-webhook`; `keenable monitors pause <id>` and `resume <id>` |
| MCP | No tool. Use the API, an SDK or the CLI. |

The SDK methods need SDK 0.2.0 or later. `pause` and `resume` send `status` for you. See [SDKs → Monitors](/sdks#monitors) and [CLI → Monitors](/cli#monitors).

## Related operations

* [Get a monitor](/api-reference/monitors/get) shows the stored values before you change them.
* [Bulk actions](/api-reference/monitors/bulk) pauses or resumes many monitors in one request.
* [Delete a monitor](/api-reference/monitors/delete) removes a monitor for good.


---

# Monitors API: list versions
Source: https://docs.keenable.ai/api-reference/monitors/versions

GET /v1/monitors/{id}/versions
List a page monitor's versions with GET /v1/monitors/{id}/versions, newest first, each with its source, whether it was notified and its diff.

List the versions of the page a [page monitor](/products/monitors#create-a-page-monitor) watches, newest first. A run stores a version each time the page's text changed, and version 1 is the baseline. Each version says whether `monitor.page.changed` was sent for it, with the `summary` and `items` of a change that was judged, and its `diff` against the version before it from the same `source`, whether or not you were notified about either. A run's `changes.diff` can differ: for a larger change it goes back to the last version you were notified about. The list covers the monitor's last 500 versions. A search monitor has no versions and returns an empty list.


---

# Four Monitors tools over MCP
Source: https://docs.keenable.ai/changelog/2026-11-mcp-monitors-tools

Released 18 November 2026: the MCP server lists four Monitors tools, and get_monitor_results replaces whats_new and monitor_pages.

Released 18 November 2026. With an API key or a Keenable sign-in, the [MCP server](/mcp-server#monitors-tools) lists four Monitors tools: `create_monitor`, `list_monitors`, `get_monitor_results` and `delete_monitor`. One tool, `get_monitor_results`, now reads both new and earlier results, so your agent picks from four Monitors tools instead of nine.

If a scheduled task or a prompt names `whats_new` or `monitor_pages`, change it to `get_monitor_results`. The old names still run, so nothing breaks while you switch.

## What changed

| Before 18 November | From 18 November | What to do |
| - | - | - |
| `whats_new` | `get_monitor_results` | Rename the tool. The arguments are the same: `monitorId`, `minImportance`, `limit`, `reader` and `peek`. |
| `monitor_pages` with `id` | `get_monitor_results` with `monitorId` and `includeSeen: true` | Rename the tool, rename `id` to `monitorId` and add `includeSeen: true`. A page holds up to 50 results instead of 100. |
| `get_monitor`, `update_monitor`, `trigger_monitor`, `get_run` | Not listed | Use the [Monitors API](/api-reference/monitors/create), an [SDK](/sdks) or the [CLI](/cli#monitors) to read, pause, change or run a monitor. |
| `create_monitor`, `list_monitors`, `delete_monitor` | Unchanged | Nothing. |

`tools/list` no longer names the six old tools. A client that calls one of them by name, for example from a cached tool list, still gets an answer as before.

`get_monitor_results` keeps the reader's place from `whats_new`. A scheduled task that switches tools doesn't get the same results twice, and it doesn't skip any.

## Call get_monitor_results directly

The MCP server answers a single `POST` with no session, so you can test a tool call with curl. This request asks for the results of one monitor that this reader hasn't been given yet, rated 4 or higher:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl https://api.keenable.ai/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": {
      "name": "get_monitor_results",
      "arguments": { "monitorId": "mon_3kq9z2c8f1a04b7d9e6f5a21", "minImportance": 4, "peek": true }
    }
  }'
```

Replace the `monitorId` with one from `list_monitors`, or leave it out to read every monitor. `peek: true` leaves the results unread, so a test call doesn't use up results your scheduled task should get. You get a JSON-RPC response. Its `result.structuredContent` holds the tool's answer, and `result.content[0].text` holds the same answer as a string.

The shape of the answer depends on whether you send `includeSeen`:

| Call | Answer fields | Next page |
| - | - | - |
| Without `includeSeen` | `results`, oldest first, plus `count`, `hasMore` and `monitors` | If `hasMore` is `true`, call the tool again. |
| With `includeSeen: true` and `monitorId` | `results`, newest first, plus `nextCursor` | Pass `nextCursor` as `cursor`. |

`whats_new` returned its list under `pages`, and `monitor_pages` returned it under `data`. If your code reads the tool's answer, read `results` instead.

## Update a scheduled task

If a scheduled task in Claude or ChatGPT names the old tool, edit its prompt to name the new one:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Every hour: call get_monitor_results on Keenable. If it returns results, tell me about them
in a few lines, the most important first, with links. If it returns none, say nothing.
```

The next run calls `get_monitor_results` and continues from where `whats_new` stopped.

## Related

* [Monitors tools](/mcp-server#monitors-tools): every argument of the four tools.
* [Monitors](/products/monitors): webhooks, schedules and limits.
* [Changelog](/changelog): every change, newest first.


---

# Create a web monitor with a schedule and sources
Source: https://docs.keenable.ai/guides/create-a-monitor

How to create a Keenable monitor: write the topic, limit it to the sites you trust, set a cron schedule, tag it with metadata and retry safely.

Create a monitor that watches the web for one topic and hands you the new pages on a schedule you pick. You describe the topic once, limit it to the sources you trust, and get a digest of new results at each run. For what a monitor is and every way to read it, see [Monitors](/products/monitors).

You need an [API key](/api-keys). Monitors has no keyless tier. An agent that signed in with AgentID creates its own key. Otherwise a person approves one login: have the agent run `keenable login` and show you the link and code, then approve it in the console. See [Get a key from an agent or the CLI](/api-keys#get-a-key-from-an-agent-or-the-cli). After that, the agent uses the saved key without you.

## Request fields

A create request is a JSON body sent to `POST /v1/monitors`. Only `search.query` is required:

| Field | What it sets | Rules |
| - | - | - |
| `search.query` | The topic, in plain words | 1 to 2,000 characters |
| `search.max_results` | How many results a run returns at most | 1 to 100, default 10 |
| `search.include_domains` | Keep only pages from these hosts | A list of hosts, such as `["euractiv.com"]` |
| `search.exclude_domains` | Drop pages from these hosts | A list of hosts |
| `search.content.text` | Add each result's page text, its first 6,000 characters | `true` or `false` |
| `name` | A label for you and your team | Up to 200 characters |
| `schedule` | When runs happen: `cron`, `interval` or `once` | Runs at least 10 minutes apart. See [Schedules](/products/monitors#schedules) |
| `webhook` | Where events go, and which events | A public HTTPS URL. The create response carries the signing secret. See [Receive monitor webhooks](/guides/monitor-webhooks) |
| `metadata` | Your own string tags, sent back in every webhook event | At most 50 keys |
| `output_schema` | A JSON Schema for a summary of each run | See [Structured outputs](/products/monitors#structured-outputs) |
| `Idempotency-Key` header | Makes a retried create return the first monitor | Kept for 24 hours |

## Create a scheduled monitor

This sample creates a monitor for EU AI Act enforcement news from two sites. It runs at 9:00 Paris time on weekdays, returns up to 20 results per run, and carries a `team` tag. It prints the monitor's ID, its status and its next three run times:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  // reads KEENABLE_API_KEY from the environment
  const client = new Keenable();
  const monitor = await client.monitors.create({
    name: "EU AI Act enforcement",
    search: {
      query: "EU AI Act enforcement actions and fines",
      maxResults: 20,
      includeDomains: ["euractiv.com", "reuters.com"],
    },
    schedule: { type: "cron", value: "0 9 * * 1-5", timezone: "Europe/Paris" },
    metadata: { team: "policy" },
    idempotencyKey: "eu-ai-act-enforcement-v1",
  });
  console.log(monitor.id, monitor.status);
  for (const runAt of monitor.upcomingRuns) {
    console.log(runAt);
  }
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

# reads KEENABLE_API_KEY from the environment
client = Keenable()
monitor = client.monitors.create(
    name="EU AI Act enforcement",
    search={
        "query": "EU AI Act enforcement actions and fines",
        "max_results": 20,
        "include_domains": ["euractiv.com", "reuters.com"],
    },
    schedule={"type": "cron", "value": "0 9 * * 1-5", "timezone": "Europe/Paris"},
    metadata={"team": "policy"},
    idempotency_key="eu-ai-act-enforcement-v1",
)
print(monitor.id, monitor.status)
for run_at in monitor.upcoming_runs:
    print(run_at)
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"fmt"
	"log"

	"github.com/keenableai/keenable-sdk/go"
)

func main() {
	// reads KEENABLE_API_KEY from the environment
	client, err := keenable.New(nil)
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	monitor, err := client.Monitors.Create(context.Background(), &keenable.MonitorCreateParams{
		Name: "EU AI Act enforcement",
		Search: keenable.MonitorSearchParams{
			Query:          "EU AI Act enforcement actions and fines",
			MaxResults:     20,
			IncludeDomains: []string{"euractiv.com", "reuters.com"},
		},
		Schedule:       &keenable.MonitorScheduleParams{Type: "cron", Value: "0 9 * * 1-5", Timezone: "Europe/Paris"},
		Metadata:       map[string]string{"team": "policy"},
		IdempotencyKey: "eu-ai-act-enforcement-v1",
	})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(monitor.ID, monitor.Status)
	for _, runAt := range monitor.UpcomingRuns {
		fmt.Println(runAt)
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use std::collections::HashMap;

use keenable::{Client, MonitorCreateParams, MonitorScheduleParams, MonitorSearchParams};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    // reads KEENABLE_API_KEY from the environment
    let client = Client::new()?;
    let monitor = client
        .monitors()
        .create(&MonitorCreateParams {
            name: Some("EU AI Act enforcement".into()),
            search: MonitorSearchParams {
                query: "EU AI Act enforcement actions and fines".into(),
                max_results: Some(20),
                include_domains: Some(vec!["euractiv.com".into(), "reuters.com".into()]),
                ..Default::default()
            },
            schedule: Some(MonitorScheduleParams {
                schedule_type: "cron".into(),
                value: Some("0 9 * * 1-5".into()),
                timezone: Some("Europe/Paris".into()),
            }),
            metadata: Some(HashMap::from([("team".to_string(), "policy".to_string())])),
            idempotency_key: Some("eu-ai-act-enforcement-v1".into()),
            ..Default::default()
        })
        .await?;
    println!("{} {}", monitor.id, monitor.status);
    for run_at in &monitor.upcoming_runs {
        println!("{run_at}");
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/monitors \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: eu-ai-act-enforcement-v1" \
  -d '{
    "name": "EU AI Act enforcement",
    "search": {
      "query": "EU AI Act enforcement actions and fines",
      "max_results": 20,
      "include_domains": ["euractiv.com", "reuters.com"]
    },
    "schedule": {"type": "cron", "value": "0 9 * * 1-5", "timezone": "Europe/Paris"},
    "metadata": {"team": "policy"}
  }'
```

The SDK tabs need SDK 0.2.0 or later, the first version with Monitors. If your package manager doesn't offer 0.2.0 yet, use the curl tab.

You see the ID, `active` and three run times in UTC. 9:00 in Paris is 08:00 UTC in winter:

```text Example output theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
mon_3kq9z2c8f1a04b7d9e6f5a21 active
2026-11-20T08:00:00.000Z
2026-11-23T08:00:00.000Z
2026-11-24T08:00:00.000Z
```

The create call takes a few seconds. The monitor starts empty and matches only pages crawled after you create it. Each run returns the results found since the previous run. To read them, see [Read monitor results](/guides/read-monitor-results).

## Check that a new monitor works

A new monitor has no results for minutes to hours, so an empty list doesn't mean it is broken. To confirm the setup right away:

1. Check that the create response has `status: "active"` and a list of `upcoming_runs`. If the schedule was refused, the API returns `400` instead.
2. [Trigger a run](/api-reference/monitors/trigger) and read it with [Get a run](/api-reference/monitors/run). A run that found nothing new still completes, with no results.
3. If the monitor has a webhook, send it a signed sample event. See [Test your handler locally](/guides/monitor-webhooks#test-your-handler-locally).

Then come back for results after the monitor has had time to match new pages.

## Reuse a monitor before you create one

Every API key in your organization sees the same monitors. Before you create a monitor, list the ones whose name contains your topic. This request returns active monitors with `AI Act` in their name:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -G https://api.keenable.ai/v1/monitors \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  --data-urlencode "name=AI Act" \
  --data-urlencode "status=active"
```

You get `{"data": [...], "has_more": false, "next_cursor": null}`. If `data` holds a monitor on your topic, use its `id` instead of creating another. To find monitors by tag, pass `metadata[team]=policy` instead of `name`. See [List monitors](/api-reference/monitors/list).

## Retry a create safely

A create can time out after the monitor was made. Send the same `Idempotency-Key` header when you retry, so the retry returns the first monitor instead of creating a second one:

| You send | Within 24 hours of the first call, you get |
| - | - |
| The same key and the same body | `201` with the monitor the first call created, its `webhook.secret` and the header `Idempotent-Replayed: true` |
| The same key and a different body | `409` with `idempotency_conflict` |
| A new key, or no key | A new monitor |

Pick one key per monitor you mean to create, such as `eu-ai-act-enforcement-v1`. The SDKs send the key from `idempotency_key` (`idempotencyKey` in TypeScript, `IdempotencyKey` in Go).

## Change a monitor after you create it

Send only the fields that change to [Update a monitor](/api-reference/monitors/update). The API merges `search` and `webhook` into the stored values. This request moves the run to 7:00 Paris time and keeps the query and sites:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X PATCH https://api.keenable.ai/v1/monitors/mon_3kq9z2c8f1a04b7d9e6f5a21 \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"schedule": {"type": "cron", "value": "0 7 * * 1-5", "timezone": "Europe/Paris"}}'
```

The response is the monitor with new `upcoming_runs`. To stop runs without losing results, send `{"status": "paused"}`. `{"schedule": null}` removes the schedule, and the monitor then runs only when you [trigger a run](/api-reference/monitors/trigger).

## Common mistakes

| Wrong | Right | Why |
| - | - | - |
| `"query": "AI Act AND (fine OR penalty)"` | `"query": "EU AI Act enforcement actions and fines"` | The monitor reads the query as a topic, not as search operators. See [Write a good query](/products/monitors#write-a-good-query). |
| `"value": "*/5 * * * *"` | `"value": "*/10 * * * *"` or slower | The API returns `400` with `a cron schedule may run at most once every 10 minutes`. |
| `{"type": "interval", "value": "6h", "timezone": "Europe/Paris"}` | `{"type": "interval", "value": "6h"}` | The API returns `400` with `schedule.timezone applies only to a cron schedule`. |
| `"url": "http://localhost:3000/hook"` | A public `https://` URL | The API returns `400` with `webhook.url must be a public HTTPS address`. |
| `"search": {"query": "...", "published_after": "7d"}` | Leave the field out | A monitor accepts only new pages already. Any search field other than `query`, `max_results`, `include_domains`, `exclude_domains` and `content.text` returns `400` with `monitor_option_not_supported`. |
| Creating the monitor, then reading `webhook.secret` later | Store `webhook.secret` from the create response | Only the create response carries the secret, or an update that adds a webhook to a monitor that had none. |

## API reference

* [Create a monitor](/api-reference/monitors/create): every field and status code.
* [Get a monitor](/api-reference/monitors/get): check `upcoming_runs` and the stored schedule.
* [Read monitor results](/guides/read-monitor-results): poll results, read runs or let your agent read them.
* [Receive monitor webhooks](/guides/monitor-webhooks): get each new page at your endpoint.


---

# Receive and verify monitor webhooks
Source: https://docs.keenable.ai/guides/monitor-webhooks

Get each new monitor result at your endpoint: subscribe to monitor.result.found, verify the Standard Webhooks signature, test locally, debug failed deliveries.

Get each page a monitor accepts at your own endpoint, minutes after Keenable crawls it, with no polling loop. Subscribe the monitor to `monitor.result.found`, check the signature on every delivery, and answer with a `2xx` status. For the body and headers of each event type, see [Webhook payload](/api-reference/monitors-webhook-payload).

You need an [API key](/api-keys), a monitor, and an HTTPS endpoint that the public internet can reach. To create a monitor, see [Create a monitor](/guides/create-a-monitor).

## Subscribe to new results

A monitor with a webhook sends `monitor.result.found` for each new result unless `webhook.events` leaves it out. Set the webhook in the create request. The create response carries the signing secret, `webhook.secret`. This request creates a monitor that sends only new results, changed results and the disabled notice to your endpoint:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/monitors \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: open-weights-llm-releases" \
  -d '{
    "name": "Open-weights LLM releases",
    "search": {"query": "new open-weights LLM releases"},
    "webhook": {
      "url": "https://hooks.example.com/keenable",
      "events": ["monitor.result.found", "monitor.result.changed", "monitor.disabled"]
    }
  }'
```

The response is the new monitor with `webhook.url`, `webhook.events` and `webhook.secret`. Store the secret now, for example as `KEENABLE_WEBHOOK_SECRET` in your secret manager. Once `webhook.events` is set, the monitor sends only the types it lists. If you leave `webhook.events` out, the monitor sends every event type, results included.

To change `webhook.url` or `webhook.events` later, send them to [Update a monitor](/api-reference/monitors/update). The secret stays the same. If you add a webhook to a monitor that had none, the update response carries `webhook.secret` once. Store it then: no later response returns it.

## Verify the signature

Every delivery is an HTTP `POST` signed under the [Standard Webhooks](https://www.standardwebhooks.com) scheme. The signature is HMAC-SHA256 over `<webhook-id>.<webhook-timestamp>.<raw body>`, keyed with the base64-decoded part of `webhook.secret` after `whsec_`. Check it on the raw request body, before you parse the JSON.

These handlers listen on port 8080, refuse a body over 1 MB, reject a delivery whose signature doesn't match or whose timestamp is more than 5 minutes from now, and print the event's `id` and `type`. The size cap and read timeouts stop an unsigned sender from tying up memory or connections before the signature check. The TypeScript and Python handlers use only the standard library. The Go handler uses `VerifyWebhook` from the SDK:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { createHmac, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";

const secret = process.env.KEENABLE_WEBHOOK_SECRET ?? "";
if (!secret.startsWith("whsec_")) throw new Error("Set KEENABLE_WEBHOOK_SECRET to the monitor's webhook.secret");
const key = Buffer.from(secret.slice("whsec_".length), "base64");

function verify(body: Buffer, id: string, timestamp: string, signatures: string): boolean {
  if (!/^\d+$/.test(timestamp) || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  const expected = createHmac("sha256", key).update(`${id}.${timestamp}.`).update(body).digest();
  return signatures.split(" ").some((entry) => {
    const [version, signature = ""] = entry.split(",");
    const given = Buffer.from(signature, "base64");
    return version === "v1" && given.length === expected.length && timingSafeEqual(given, expected);
  });
}

const MAX_BODY = 1_000_000;

const server = createServer((req, res) => {
  const chunks: Buffer[] = [];
  let size = 0;
  req.on("data", (chunk: Buffer) => {
    size += chunk.length;
    if (size > MAX_BODY) {
      res.writeHead(413).end();
      req.destroy();
      return;
    }
    chunks.push(chunk);
  });
  req.on("end", () => {
    if (size > MAX_BODY) return;
    const body = Buffer.concat(chunks);
    const header = (name: string) => String(req.headers[name] ?? "");
    if (!verify(body, header("webhook-id"), header("webhook-timestamp"), header("webhook-signature"))) {
      res.writeHead(400).end();
      return;
    }
    const event = JSON.parse(body.toString("utf8"));
    console.log(event.id, event.type);
    res.writeHead(204).end();
  });
});
server.requestTimeout = 10_000;
server.headersTimeout = 5_000;
server.listen(8080);
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import base64
import hashlib
import hmac
import json
import os
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

MAX_BODY = 1_000_000

SECRET = os.environ.get("KEENABLE_WEBHOOK_SECRET", "")
if not SECRET.startswith("whsec_"):
    raise SystemExit("Set KEENABLE_WEBHOOK_SECRET to the monitor's webhook.secret")
KEY = base64.b64decode(SECRET.removeprefix("whsec_"))


def verify(body: bytes, msg_id: str, timestamp: str, signatures: str) -> bool:
    if not timestamp.isdigit() or abs(time.time() - int(timestamp)) > 300:
        return False
    mac = hmac.new(KEY, f"{msg_id}.{timestamp}.".encode() + body, hashlib.sha256)
    expected = base64.b64encode(mac.digest()).decode()
    for entry in signatures.split():
        version, _, signature = entry.partition(",")
        if version == "v1" and hmac.compare_digest(signature, expected):
            return True
    return False


class Handler(BaseHTTPRequestHandler):
    timeout = 10

    def do_POST(self):
        raw = self.headers.get("Content-Length", "")
        if not (raw.isascii() and raw.isdigit()) or int(raw) > MAX_BODY:
            self.send_response(413 if raw.isascii() and raw.isdigit() else 411)
            self.end_headers()
            return
        body = self.rfile.read(int(raw))
        if not verify(
            body,
            self.headers.get("webhook-id", ""),
            self.headers.get("webhook-timestamp", ""),
            self.headers.get("webhook-signature", ""),
        ):
            self.send_response(400)
            self.end_headers()
            return
        event = json.loads(body)
        print(event["id"], event["type"], flush=True)
        self.send_response(204)
        self.end_headers()


ThreadingHTTPServer(("", 8080), Handler).serve_forever()
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/keenableai/keenable-sdk/go"
)

func main() {
	secret := os.Getenv("KEENABLE_WEBHOOK_SECRET")
	if secret == "" {
		log.Fatal("set KEENABLE_WEBHOOK_SECRET to the monitor's webhook.secret")
	}
	http.HandleFunc("/keenable", func(w http.ResponseWriter, r *http.Request) {
		body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 1_000_000))
		if err != nil {
			http.Error(w, "", http.StatusBadRequest)
			return
		}
		event, err := keenable.VerifyWebhook(body, r.Header, secret, nil)
		var refused *keenable.WebhookVerificationError
		if errors.As(err, &refused) {
			http.Error(w, "", http.StatusBadRequest)
			return
		} else if err != nil {
			http.Error(w, "", http.StatusInternalServerError)
			return
		}
		fmt.Println(event.ID, event.Type)
		w.WriteHeader(http.StatusNoContent)
	})
	server := &http.Server{Addr: ":8080", ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 10 * time.Second}
	log.Fatal(server.ListenAndServe())
}
```

When a page arrives, your handler prints a line such as `evt_9f2c4e1a7b3d4c5e8f6a0b1c2d3e4f5a monitor.result.found` and answers `204`. A forged delivery, or one whose timestamp is more than 5 minutes off, gets `400`.

## Drop repeated events

These handlers only verify and print. A retry of an event you already handled passes the signature check too, because an event keeps its `id` across retries. Record the `id` and do the event's work in one transaction: if the work fails, the record rolls back too, so the retry runs it again. Skip an event whose `id` is already recorded, and still answer `2xx` so Keenable stops retrying. In Python with SQLite, when the work writes to the same database:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import sqlite3


def handle_once(event: dict, work) -> None:
    """Runs work(db, event) at most once per event id. Raises if work fails, so nothing is recorded."""
    db = sqlite3.connect("events.db", timeout=30)
    try:
        with db:
            db.execute("CREATE TABLE IF NOT EXISTS seen (id TEXT PRIMARY KEY)")
            if db.execute("INSERT OR IGNORE INTO seen (id) VALUES (?)", (event["id"],)).rowcount == 0:
                return
            work(db, event)
    finally:
        db.close()
```

Call `handle_once(event, work)` after the signature check and answer `204`. Each call opens its own connection, so concurrent deliveries on the threaded handler never share a transaction. If it raises, answer `500`: the transaction rolls back and Keenable delivers the event again. For work outside the database, such as a call to another API, store the event as pending in the same insert, answer `204`, and have a worker mark it done after the call succeeds. The Go handler needs Go SDK 0.2.0 or later.

SDK 0.2.0 adds `verify_webhook` to the Python and Rust SDKs and `verifyWebhook` to the TypeScript SDK. They do the same checks and return a typed event. See [Verify a webhook](/products/monitors#verify-a-webhook) for a handler in each language. Any Standard Webhooks library also verifies these deliveries with the monitor's `webhook.secret`.

## Test your handler locally

You don't need a real event to test your handler. This script signs a sample `monitor.result.found` delivery with your secret, the same way Keenable does, and sends it to `localhost:8080`:

```python send_test_event.py theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import base64
import hashlib
import hmac
import json
import os
import time
import urllib.request

key = base64.b64decode(os.environ["KEENABLE_WEBHOOK_SECRET"].removeprefix("whsec_"))
event = {
    "id": "evt_test_0001",
    "type": "monitor.result.found",
    "created_at": "2026-11-19T09:00:00.000Z",
    "data": {
        "monitor_id": "mon_3kq9z2c8f1a04b7d9e6f5a21",
        "result": {"url": "https://example.com/news/example", "title": "Example headline", "importance": 4},
    },
    "metadata": {"team": "policy"},
}
body = json.dumps(event, separators=(",", ":")).encode()
msg_id, timestamp = event["id"], str(int(time.time()))
mac = hmac.new(key, f"{msg_id}.{timestamp}.".encode() + body, hashlib.sha256)
request = urllib.request.Request(
    "http://localhost:8080/keenable",
    data=body,
    method="POST",
    headers={
        "Content-Type": "application/json",
        "webhook-id": msg_id,
        "webhook-timestamp": timestamp,
        "webhook-signature": "v1," + base64.b64encode(mac.digest()).decode(),
    },
)
with urllib.request.urlopen(request) as response:
    print(response.status)
```

Start your handler, then run the script with the same `KEENABLE_WEBHOOK_SECRET`. The script prints `204` and your handler prints `evt_test_0001 monitor.result.found`. To test without a real secret, set both to a generated one:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export KEENABLE_WEBHOOK_SECRET="whsec_$(python3 -c 'import base64, os; print(base64.b64encode(os.urandom(24)).decode())')"
```

## Answer fast and drop repeats

Keenable delivers events under these rules. Build your handler around them:

| Rule | Value | What your handler does |
| - | - | - |
| Success | Any `2xx` status within 15 seconds | Verify, store the event, answer, then do slow work, such as calling a model, in the background. |
| Redirects | Not followed. A `3xx` counts as a failure | Point `webhook.url` at the final address. |
| Retries | Backoff from 30 seconds, doubling up to 6 hours, up to 12 attempts | Expect the same event more than once. |
| Not retried | A `4xx` other than `408` or `429` | Return `4xx` only for a delivery you never want again, such as a bad signature. Return a `5xx` for a temporary fault. |
| Event `id` | The same on every retry, and equal to the `webhook-id` header | Drop an event whose `id` you've already stored. |
| Order | Events of one monitor arrive in order. A failed event holds back that monitor's later events until it succeeds or runs out of attempts | Don't reorder events of one monitor. |
| Disabling | If no delivery succeeds for 3 days, Keenable disables the monitor and sends `monitor.disabled` | Fix the endpoint, then send `{"status": "active"}` with [Update a monitor](/api-reference/monitors/update). |

## Debug failed deliveries

[List deliveries](/api-reference/monitors/deliveries) shows each event of the last 7 days with its attempts, its last error and when the next attempt is due. This request lists the latest 10:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -G https://api.keenable.ai/v1/monitors/mon_3kq9z2c8f1a04b7d9e6f5a21/deliveries \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  --data-urlencode "limit=10"
```

Each entry carries `type`, `attempts`, `delivered_at`, `last_error` and `next_attempt_at`. With the [CLI](/cli), `keenable monitors deliveries mon_3kq9z2c8f1a04b7d9e6f5a21 -p` prints the same list. Read `last_error` against this table:

| `last_error` | Why | What to do |
| - | - | - |
| `HTTP 400` or another `4xx` | Your handler refused the delivery. If the code isn't `408` or `429`, Keenable doesn't retry it | Check that your handler verifies the raw body with the `webhook.secret` from the create response, or from the update that added the webhook. |
| `HTTP 301`, `HTTP 302`, `HTTP 307` or `HTTP 308` | Your URL redirects, and Keenable doesn't follow redirects | Set `webhook.url` to the final address. |
| `HTTP 500` or another `5xx` | Your handler failed | Fix the handler. Keenable retries the event with backoff. |
| A timeout or connection error | Your endpoint didn't answer within 15 seconds, or isn't reachable | Answer before you do slow work. Check that the host is public. |
| `bad url: ...` | Keenable can't send to the stored address | Set a valid public HTTPS URL with [Update a monitor](/api-reference/monitors/update). |

If `data` is empty, the monitor hasn't sent anything. Check that `webhook.events` is empty or lists `monitor.result.found`, and that new results exist with [Read monitor results](/guides/read-monitor-results).

## Related pages

* [Webhook payload](/api-reference/monitors-webhook-payload): the headers, the envelope and the `data` of every event type.
* [Create a monitor](/guides/create-a-monitor): set the webhook in the create request.
* [Monitors](/products/monitors#webhook-events): which events a monitor sends by default.


---

# Read monitor results by polling, runs or MCP
Source: https://docs.keenable.ai/guides/read-monitor-results

How to read the pages a Keenable monitor found: poll new results since your last read, read each run's digest, or let your agent read them over MCP.

Get the pages a monitor found since you last looked, without a webhook. Poll the monitor's results and stop at the last one you've seen, read the digest each scheduled run returns, or let your agent read new results over MCP. To get each page pushed to your endpoint instead, see [Receive monitor webhooks](/guides/monitor-webhooks).

You need an [API key](/api-keys) and a monitor's `id`. To make one, see [Create a monitor](/guides/create-a-monitor).

## Choose how to read

| Way | Endpoint or tool | What it returns | Use it if |
| - | - | - | - |
| Poll results | [List results](/api-reference/monitors/results), `GET /v1/monitors/{id}/results` | Every result the monitor accepted, newest first, from its last 500 | Your code runs on its own timer, such as a cron job |
| Read runs | [List runs](/api-reference/monitors/runs), `GET /v1/monitors/{id}/runs` | Each run with the results found since the previous run, most important first | The monitor has a `schedule` and you want a digest |
| Ask your agent | [`get_monitor_results`](/mcp-server#monitors-tools) on the MCP server | Results this reader hasn't been given yet, across all monitors, each once | An agent reads the news for you |

## Poll for new results

Polling needs one piece of state: the `id` of the newest result you've already read. Results come newest first, so each poll reads until it reaches that `id`. This sample keeps the `id` in `last_seen.txt`, reads only results with importance 4 or higher, and prints the new ones oldest first:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { Keenable, type MonitorResult } from "keenable";

const MONITOR_ID = "mon_3kq9z2c8f1a04b7d9e6f5a21";
const STATE = "last_seen.txt";

async function main() {
  // reads KEENABLE_API_KEY from the environment
  const client = new Keenable();
  const lastSeen = existsSync(STATE) ? readFileSync(STATE, "utf8").trim() : null;

  const fresh: MonitorResult[] = [];
  let cursor: string | undefined;
  while (true) {
    const page = await client.monitors.results(MONITOR_ID, { minImportance: 4, limit: 50, cursor });
    const at = page.data.findIndex((result) => result.id === lastSeen);
    fresh.push(...(at === -1 ? page.data : page.data.slice(0, at)));
    // the first poll reads one page; later polls page back to the last seen result
    if (at !== -1 || lastSeen === null || !page.nextCursor) break;
    cursor = page.nextCursor;
  }

  for (const result of [...fresh].reverse()) {
    console.log(result.importance, result.title, result.url);
  }
  if (fresh.length > 0) writeFileSync(STATE, fresh[0].id ?? "");
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from pathlib import Path

from keenable import Keenable

MONITOR_ID = "mon_3kq9z2c8f1a04b7d9e6f5a21"
STATE = Path("last_seen.txt")

# reads KEENABLE_API_KEY from the environment
client = Keenable()
last_seen = STATE.read_text().strip() if STATE.exists() else None

new, cursor = [], None
while True:
    page = client.monitors.results(MONITOR_ID, min_importance=4, limit=50, cursor=cursor)
    seen = False
    for result in page.data:
        if result.id == last_seen:
            seen = True
            break
        new.append(result)
    # the first poll reads one page; later polls page back to the last seen result
    if seen or last_seen is None or not page.next_cursor:
        break
    cursor = page.next_cursor

for result in reversed(new):
    print(result.importance, result.title, result.url)
if new:
    STATE.write_text(new[0].id or "")
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"errors"
	"fmt"
	"io/fs"
	"log"
	"os"
	"strings"

	"github.com/keenableai/keenable-sdk/go"
)

const (
	monitorID = "mon_3kq9z2c8f1a04b7d9e6f5a21"
	state     = "last_seen.txt"
)

func main() {
	// reads KEENABLE_API_KEY from the environment
	client, err := keenable.New(nil)
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	lastSeen := ""
	if saved, err := os.ReadFile(state); err == nil {
		lastSeen = strings.TrimSpace(string(saved))
	} else if !errors.Is(err, fs.ErrNotExist) {
		log.Fatal(err)
	}

	var fresh []keenable.MonitorResult
	cursor := ""
	for {
		page, err := client.Monitors.Results(context.Background(), monitorID,
			&keenable.MonitorResultsParams{MinImportance: 4, Limit: 50, Cursor: cursor})
		if err != nil {
			log.Fatal(err)
		}
		seen := false
		for _, result := range page.Data {
			if result.ID != nil && *result.ID == lastSeen {
				seen = true
				break
			}
			fresh = append(fresh, result)
		}
		// the first poll reads one page; later polls page back to the last seen result
		if seen || lastSeen == "" || page.NextCursor == "" {
			break
		}
		cursor = page.NextCursor
	}

	for i := len(fresh) - 1; i >= 0; i-- {
		result := fresh[i]
		importance, title := 0, ""
		if result.Importance != nil {
			importance = *result.Importance
		}
		if result.Title != nil {
			title = *result.Title
		}
		fmt.Println(importance, title, result.URL)
	}
	if len(fresh) > 0 && fresh[0].ID != nil {
		if err := os.WriteFile(state, []byte(*fresh[0].ID), 0o644); err != nil {
			log.Fatal(err)
		}
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, MonitorResultsParams};

const MONITOR_ID: &str = "mon_3kq9z2c8f1a04b7d9e6f5a21";
const STATE: &str = "last_seen.txt";

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    // reads KEENABLE_API_KEY from the environment
    let client = Client::new()?;
    let last_seen = std::fs::read_to_string(STATE).ok().map(|s| s.trim().to_string());

    let mut fresh = Vec::new();
    let mut cursor = None;
    loop {
        let params = MonitorResultsParams { min_importance: Some(4), limit: Some(50), cursor };
        let page = client.monitors().results(MONITOR_ID, &params).await?;
        let mut seen = false;
        for result in page.data {
            if result.id.is_some() && result.id == last_seen {
                seen = true;
                break;
            }
            fresh.push(result);
        }
        // the first poll reads one page; later polls page back to the last seen result
        if seen || last_seen.is_none() || page.next_cursor.is_none() {
            break;
        }
        cursor = page.next_cursor;
    }

    for result in fresh.iter().rev() {
        let importance = result.importance.unwrap_or_default();
        let title = result.title.as_deref().unwrap_or_default();
        println!("{importance} {title} {}", result.url);
    }
    if let Some(id) = fresh.first().and_then(|result| result.id.as_deref()) {
        std::fs::write(STATE, id)?;
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -G https://api.keenable.ai/v1/monitors/mon_3kq9z2c8f1a04b7d9e6f5a21/results \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  --data-urlencode "min_importance=4" \
  --data-urlencode "limit=50"
```

The SDK tabs need SDK 0.2.0 or later, the first version with Monitors. If your package manager doesn't offer 0.2.0 yet, use the curl tab, which reads one page of 50.

The first poll prints up to 50 results and saves the newest `id`. Each later poll prints only what arrived since, one line per result:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
4 Commission opens first AI Act investigation into a model provider https://example.com/news/ai-act-investigation
5 Regulator fines company under the AI Act https://example.org/2026/11/ai-act-fine
```

If nothing new arrived, the poll prints nothing and leaves `last_seen.txt` as it was.

## Page through results

Every list in the Monitors API returns `data`, `has_more` and `next_cursor`. To get the next page, pass `next_cursor` as `cursor`. The last `id` on a page is its `next_cursor`. These parameters apply to [List results](/api-reference/monitors/results):

| Parameter | Effect | Values |
| - | - | - |
| `limit` | Results per page | 1 to 100, default 50 |
| `cursor` | Start after this result | The previous page's `next_cursor` |
| `min_importance` | Keep results rated at least this important | 1 to 5. A monitor accepts no page under 3, so `4` and `5` are the useful values |

Use the same `min_importance` on every poll. A saved `id` from an unfiltered poll may not appear in a filtered one, and the poll then reads back through all 500 results.

## Read the results of a run

If the monitor has a schedule, each run holds the results found since the previous run. This request returns the latest run:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -G https://api.keenable.ai/v1/monitors/mon_3kq9z2c8f1a04b7d9e6f5a21/runs \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  --data-urlencode "limit=1"
```

You get one run in `data`. Its `status` is `queued`, `running`, `completed`, `failed` or `cancelled`. Its `results` is a list when the run completed, `[]` if it found nothing new, and `null` before it completes. A run returns at most the monitor's `search.max_results`, and the results past that limit stay in [List results](/api-reference/monitors/results).

To get a digest now instead of at the next scheduled time, call [Run a monitor now](/api-reference/monitors/trigger). It returns a run with `status` `queued`. Read it a few seconds later with [Get a run](/api-reference/monitors/run).

## Read results from the CLI

With the [CLI](/cli) installed and `keenable login` done, this command prints a monitor's important results in a readable view:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable monitors results mon_3kq9z2c8f1a04b7d9e6f5a21 --min-importance 4 -p
```

If there are more results, the CLI ends with a hint such as `More: add --cursor <id>`.

## Common mistakes

| Wrong | Right | Why |
| - | - | - |
| Sorting or deduplicating on `published_at` | Use `matched_at`, or the result's `id` | `published_at` is when the page was published, and it can be `null`. `matched_at` is when the monitor accepted the page. |
| Reading every page of results on each poll | Stop at the `id` you saved last time | Results come newest first, so everything after that `id` is already read. |
| Expecting results from before the monitor existed | Use [Search](/products/search) with `published_after` | A monitor matches only pages crawled after it was created, and it doesn't backfill. |
| Polling runs on a monitor with no schedule | Poll [List results](/api-reference/monitors/results), or add a `schedule` | Without a schedule, a monitor runs only when you trigger it. |
| Expecting more than the last 500 results | Poll often enough to stay inside the window | [List results](/api-reference/monitors/results) covers a monitor's last 500 results. |

## API reference

* [List results](/api-reference/monitors/results): every parameter and result field.
* [List runs](/api-reference/monitors/runs) and [Get a run](/api-reference/monitors/run): a run's `results`, `output` and `error`.
* [Result fields](/products/monitors#read-the-results): `summary`, `importance`, `same_story` and the rest.
* [Webhook payload](/api-reference/monitors-webhook-payload): the same result fields, pushed to your endpoint.


---

# Monitors: new web pages about any topic
Source: https://docs.keenable.ai/products/monitors

Get new pages about a topic as Keenable crawls them, or the changes to one page, by webhook, MCP or schedule. Free for now. Quickstart, page monitors, limits.

A monitor watches the web and tells you only what's new, so you don't have to run the same search again. There are two kinds, set with `type`:

| `type` | What it watches | What you get |
| - | - | - |
| `search`, the default | A topic in plain words. Keenable checks every page it crawls against the monitor and keeps the pages that report something new about the topic. | New pages about the topic |
| `page` | One public page, such as a competitor's pricing page, a changelog or a policy. Keenable reads the page on the monitor's schedule and compares it with the last version. | What changed on the page, when the change is worth telling |

A search monitor keeps only the first page of each story. Each page a search monitor keeps is one of its results.

Monitors needs an [API key](/api-keys). It has no keyless tier. If you don't send a key, the API returns `401` with `missing_api_key`, and the SDKs raise their authentication error before sending the request.

## Choose how to get results

A monitor gives you its results in four ways, and one monitor can use several of them.

| Way | What you get | Pick it if | Set it up with |
| - | - | - | - |
| Your agent | The results your agent hasn't seen yet, each one once | An agent reads the news for you, in chat or on a scheduled task | [`get_monitor_results`](/mcp-server#monitors-tools) on the MCP server |
| Instant webhook events | Each new result, minutes after it's crawled | Your code acts on each result as it arrives | A `webhook`. It sends `monitor.result.found` unless `webhook.events` leaves it out |
| Runs | The results found since the previous run | You want a digest, such as every weekday at 9:00 | A [`schedule`](#schedules), or [Run a monitor now](/api-reference/monitors/trigger) |
| Polling | Every result, newest first | You have no public endpoint and no schedule | [List results](/api-reference/monitors/results) |

A page monitor uses the same ways except the agent tools: each change worth telling arrives as a `monitor.page.changed` event, sent by default, each run describes one check of the page in its `changes`, and [List versions](/api-reference/monitors/versions) returns the page's history for polling.

For an app, use a webhook with `monitor.result.found`. It's the fastest of the four, and it needs no polling loop.

## Try a monitor

With the [CLI](/cli) installed and `keenable login` done, this command creates a monitor that runs once a day:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable monitors create "new open-weights LLM releases" --every 1d
```

The CLI prints the new monitor with its `id`. Later, read its results, keeping only the important ones:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable monitors results mon_123 --min-importance 4 -p
```

Replace `mon_123` with your monitor's `id`. Until the first results arrive, the command prints `No results yet. A new monitor only sees pages crawled after it was created.` See [CLI → Monitors](/cli#monitors) for every subcommand.

In an MCP client such as Claude Code or Cursor, connected with an API key, ask your agent: "Create a Keenable monitor for new open-weights LLM releases." Your agent creates it with the `create_monitor` tool and can read the results later with `get_monitor_results`. See [Monitors tools](/mcp-server#monitors-tools). To test `get_monitor_results` with curl, see [Call get_monitor_results directly](/changelog/2026-11-mcp-monitors-tools#call-get_monitor_results-directly).

## Create a monitor

This sample creates a search monitor for new open-weights model releases, with a webhook that gets each new result as a `monitor.result.found` event. It prints the monitor's ID, its status and the webhook's signing secret:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  // reads KEENABLE_API_KEY from the environment
  const client = new Keenable();
  const monitor = await client.monitors.create({
    name: "Open-weights LLM releases",
    search: { query: "new open-weights LLM releases" },
    webhook: {
      url: "https://hooks.example.com/keenable",
      events: ["monitor.result.found", "monitor.disabled"],
    },
  });
  console.log(monitor.id, monitor.status);
  console.log(monitor.webhook?.secret); // shown once: store it
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

# reads KEENABLE_API_KEY from the environment
client = Keenable()
monitor = client.monitors.create(
    name="Open-weights LLM releases",
    search={"query": "new open-weights LLM releases"},
    webhook={
        "url": "https://hooks.example.com/keenable",
        "events": ["monitor.result.found", "monitor.disabled"],
    },
)
print(monitor.id, monitor.status)
print(monitor.webhook.secret)  # shown once: store it
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"fmt"
	"log"

	"github.com/keenableai/keenable-sdk/go"
)

func main() {
	// reads KEENABLE_API_KEY from the environment
	client, err := keenable.New(nil)
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	monitor, err := client.Monitors.Create(context.Background(), &keenable.MonitorCreateParams{
		Name:   "Open-weights LLM releases",
		Search: keenable.MonitorSearchParams{Query: "new open-weights LLM releases"},
		Webhook: &keenable.MonitorWebhookParams{
			URL:    "https://hooks.example.com/keenable",
			Events: []string{"monitor.result.found", "monitor.disabled"},
		},
	})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(monitor.ID, monitor.Status)
	if monitor.Webhook != nil && monitor.Webhook.Secret != nil {
		fmt.Println(*monitor.Webhook.Secret) // shown once: store it
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, MonitorCreateParams, MonitorSearchParams, MonitorWebhookParams};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    // reads KEENABLE_API_KEY from the environment
    let client = Client::new()?;
    let monitor = client
        .monitors()
        .create(&MonitorCreateParams {
            name: Some("Open-weights LLM releases".into()),
            search: MonitorSearchParams::new("new open-weights LLM releases"),
            webhook: Some(MonitorWebhookParams {
                url: Some("https://hooks.example.com/keenable".into()),
                events: Some(vec!["monitor.result.found".into(), "monitor.disabled".into()]),
            }),
            ..Default::default()
        })
        .await?;
    println!("{} {}", monitor.id, monitor.status);
    if let Some(webhook) = monitor.webhook {
        println!("{}", webhook.secret.unwrap_or_default()); // shown once: store it
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/monitors \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: open-weights-llm-releases" \
  -d '{
    "name": "Open-weights LLM releases",
    "search": {"query": "new open-weights LLM releases"},
    "webhook": {
      "url": "https://hooks.example.com/keenable",
      "events": ["monitor.result.found", "monitor.disabled"]
    }
  }'
```

You see the new monitor's ID, `active` and the secret:

```text Example output theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
mon_3kq9z2c8f1a04b7d9e6f5a21 active
whsec_example
```

> [!WARNING]
>
> Only two responses carry `webhook.secret`: the create response, and the response to an [update](/api-reference/monitors/update) that adds a webhook to a monitor that had none. Store it where your webhook handler can read it before you do anything else.

Creating a monitor takes a few seconds. The monitor starts empty. It matches only pages crawled after you create it, so the first results arrive minutes to hours later, depending on how often the topic is written about. A monitor doesn't backfill older pages. Use [Search](/products/search) for what's already published.

For a monitor with a schedule, chosen sources and metadata, see [Create a monitor](/guides/create-a-monitor).

The `Idempotency-Key` header makes a retried create safe. Within 24 hours, the same key with the same body returns the monitor the first call created instead of creating a second one. The same key with a different body returns `409` with `idempotency_conflict`.

## Write a good query

The query decides which pages the monitor keeps. Write it as a topic in plain words, the way you'd describe it to a colleague:

| Instead of | Write |
| - | - |
| `LLM AND (weights OR open-source) -rumor` | `new open-weights LLM releases` |
| `pricing` | `pricing change or new plan announcement` |
| `AI news` | One monitor per interest, such as `EU AI Act enforcement` and `Series A rounds in robotics` |

A narrow topic gives fewer, more precise results. Split a broad interest into several monitors.

If you know the sources, name them. `search.include_domains` keeps only pages from the hosts you list, such as `["blog.rust-lang.org"]`. `search.exclude_domains` drops the hosts you don't want.

Every key in your organization sees the same monitors, so reuse one before you create another. Call [List monitors](/api-reference/monitors/list) with `name` to find a monitor on the same topic. A name is free text that its creator chose, so a monitor on your topic can have another name. Also compare each listed monitor's `search.query` with yours before you create a new one.

## Read the results

This sample lists a monitor's results, newest first, and prints each result's importance, title and URL. The operation is called results everywhere: [List results](/api-reference/monitors/results) in the API reference, `GET /v1/monitors/{id}/results` as the URL, `monitors.results` in the SDKs and `keenable monitors results` in the CLI. Over MCP, `get_monitor_results` is different: it returns the results this reader hasn't been given yet, across all monitors. The SDK samples need SDK 0.2.0 or newer:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  // reads KEENABLE_API_KEY from the environment
  const client = new Keenable();
  const results = await client.monitors.results("mon_3kq9z2c8f1a04b7d9e6f5a21", { limit: 10 });
  for (const result of results.data) {
    console.log(result.importance, result.title, result.url);
  }
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

# reads KEENABLE_API_KEY from the environment
client = Keenable()
results = client.monitors.results("mon_3kq9z2c8f1a04b7d9e6f5a21", limit=10)
for result in results.data:
    print(result.importance, result.title, result.url)
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"fmt"
	"log"

	"github.com/keenableai/keenable-sdk/go"
)

func main() {
	// reads KEENABLE_API_KEY from the environment
	client, err := keenable.New(nil)
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	results, err := client.Monitors.Results(context.Background(), "mon_3kq9z2c8f1a04b7d9e6f5a21", &keenable.MonitorResultsParams{Limit: 10})
	if err != nil {
		log.Fatal(err)
	}
	for _, result := range results.Data {
		importance, title := 0, ""
		if result.Importance != nil {
			importance = *result.Importance
		}
		if result.Title != nil {
			title = *result.Title
		}
		fmt.Println(importance, title, result.URL)
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, MonitorResultsParams};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    // reads KEENABLE_API_KEY from the environment
    let client = Client::new()?;
    let results = client
        .monitors()
        .results(
            "mon_3kq9z2c8f1a04b7d9e6f5a21",
            &MonitorResultsParams { limit: Some(10), ..Default::default() },
        )
        .await?;
    for result in results.data {
        let importance = result.importance.unwrap_or_default();
        let title = result.title.unwrap_or_default();
        println!("{importance} {title} {}", result.url);
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -G https://api.keenable.ai/v1/monitors/mon_3kq9z2c8f1a04b7d9e6f5a21/results \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  --data-urlencode "limit=10"
```

You see one line per result:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
4 Example Labs releases a 70B open-weights model https://example.com/news/example-70b
3 Example-7B weights now on the hub https://example.org/models/example-7b
```

Each result carries the fields of a search result plus what the monitor knows about the page:

| Field | What it holds |
| - | - |
| `summary` | One line on what the page reports. |
| `importance` | How much the page matters for this monitor's topic, from 1 to 5. A monitor doesn't accept pages under 3. Pass `min_importance=4` to keep only the results a reader wouldn't want to miss. |
| `matched_at` | When the monitor accepted the page. Sort and deduplicate on it, not on `published_at`. |
| `published_at`, `published_at_source` | When the page was published, and where that date comes from: `declared`, `url`, `x` or `text`. Keenable checks the page's declared date against its URL and when the crawler first found the page. `published_at` is `null` only in rare cases, such as a changed page that declares no date. |
| `same_story` | How many other pages reported the same story and were left out. A monitor reports each story once, with the first page that carries it. |
| `id` | An opaque ID for this match. The last `id` on a page of results is its `next_cursor`. |

[List results](/api-reference/monitors/results) covers the monitor's last 500 results. To read a monitor without a webhook or schedule, poll it and stop at the first `id` you've already seen. [Read monitor results](/guides/read-monitor-results) has a polling loop in every SDK. The API reference lists every field.

A monitor accepts a page only if the page is new: published about a day or less before Keenable crawled it. If Keenable can't establish a page's publish date, the monitor doesn't accept it. The monitor also drops listings, evergreen explainers, filler and pages that only mention the topic.

## Create a page monitor

A page monitor reads one page on a schedule and tells you when it changes in a way worth knowing. This sample watches a pricing page every hour and sends each change worth telling to a webhook as a `monitor.page.changed` event. It prints the monitor's ID, its type, its status and the webhook's signing secret:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  // reads KEENABLE_API_KEY from the environment
  const client = new Keenable();
  const monitor = await client.monitors.create({
    type: "page",
    page: {
      url: "https://example.com/pricing",
      watchFor: "price changes and new or removed plans",
      sensitivity: "meaningful",
    },
    schedule: { type: "interval", value: "1h" },
    webhook: { url: "https://hooks.example.com/keenable" },
  });
  console.log(monitor.id, monitor.type, monitor.status);
  console.log(monitor.webhook?.secret); // only the create response carries it
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

# reads KEENABLE_API_KEY from the environment
client = Keenable()
monitor = client.monitors.create(
    type="page",
    page={
        "url": "https://example.com/pricing",
        "watch_for": "price changes and new or removed plans",
        "sensitivity": "meaningful",
    },
    schedule={"type": "interval", "value": "1h"},
    webhook={"url": "https://hooks.example.com/keenable"},
)
print(monitor.id, monitor.type, monitor.status)
print(monitor.webhook.secret)  # only the create response carries it
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"fmt"
	"log"

	"github.com/keenableai/keenable-sdk/go"
)

func main() {
	// reads KEENABLE_API_KEY from the environment
	client, err := keenable.New(nil)
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	monitor, err := client.Monitors.Create(context.Background(), &keenable.MonitorCreateParams{
		Type: "page",
		Page: &keenable.MonitorPageTarget{
			URL:         "https://example.com/pricing",
			WatchFor:    "price changes and new or removed plans",
			Sensitivity: "meaningful",
		},
		Schedule: &keenable.MonitorScheduleParams{Type: "interval", Value: "1h"},
		Webhook:  &keenable.MonitorWebhookParams{URL: "https://hooks.example.com/keenable"},
	})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(monitor.ID, monitor.Type, monitor.Status)
	if monitor.Webhook != nil && monitor.Webhook.Secret != nil {
		fmt.Println(*monitor.Webhook.Secret) // only the create response carries it
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, MonitorCreateParams, MonitorPageTarget, MonitorScheduleParams, MonitorWebhookParams};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    // reads KEENABLE_API_KEY from the environment
    let client = Client::new()?;
    let monitor = client
        .monitors()
        .create(&MonitorCreateParams {
            monitor_type: Some("page".into()),
            page: Some(MonitorPageTarget {
                url: "https://example.com/pricing".into(),
                watch_for: Some("price changes and new or removed plans".into()),
                sensitivity: Some("meaningful".into()),
            }),
            schedule: Some(MonitorScheduleParams {
                schedule_type: "interval".into(),
                value: Some("1h".into()),
                timezone: None,
            }),
            webhook: Some(MonitorWebhookParams {
                url: Some("https://hooks.example.com/keenable".into()),
                events: None,
            }),
            ..Default::default()
        })
        .await?;
    println!("{} {} {}", monitor.id, monitor.monitor_type, monitor.status);
    if let Some(webhook) = monitor.webhook {
        println!("{}", webhook.secret.unwrap_or_default()); // only the create response carries it
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/monitors \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: example-pricing-page" \
  -d '{
    "type": "page",
    "page": {
      "url": "https://example.com/pricing",
      "watch_for": "price changes and new or removed plans",
      "sensitivity": "meaningful"
    },
    "schedule": {"type": "interval", "value": "1h"},
    "webhook": {"url": "https://hooks.example.com/keenable"}
  }'
```

You see the new monitor's ID, `page`, `active` and the secret:

```text Example output theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
mon_7d9e6f5a213kq9z2c8f1a04b page active
whsec_example
```

Page monitors are being rolled out. Until they reach your organization, a create with `"type": "page"` returns `400` with `monitor_option_not_supported`.

The `page` object takes three fields:

| Field | Required | What it does |
| - | - | - |
| `url` | Yes | The page to watch, up to 2,048 characters. It must be a public `http` or `https` address. |
| `watch_for` | No | What matters on the page, in plain words, up to 1,000 characters. Without it, every meaningful change counts. |
| `sensitivity` | No | `meaningful`, the default, has a model judge each change against `watch_for` and tell you only the ones worth knowing. `any` tells you every change that isn't cosmetic. Under either value, cosmetic edits such as timestamps, counters and menus never count. |

A page monitor takes `page` and no `search`. A search monitor takes `search` and no `page`. Sending `page` without `"type": "page"`, or both objects, returns `400` with `invalid_request`. A page monitor without a `schedule` checks its page every hour.

`page.url` must point at a public host. A URL with `localhost`, a private, loopback or link-local address, an internal name, a user name or password, or a host name that resolves to a private address returns `400` with `invalid_request`. Keenable checks the host again before every check of the page, so a run fails if the name later resolves to a private address.

Organizations with zero data retention can't create page monitors yet, because Keenable keeps the text of each version for 30 days. The create returns `400` with `monitor_option_not_supported`. If your organization turns on zero data retention later, the next run of each page monitor deletes its versions, reads nothing and disables the monitor with `data_policy`. Keenable learns of the change at your organization's next API call.

### Changes and versions

The create returns `201` at once. The first run, the baseline, starts in the background a few seconds later. It records the page as version 1 and tells you nothing. Each later run reads the page again and compares it with the last version. If the text changed, the run stores a new version. If the change is worth telling, the run sets `changes.notified` to `true` and the monitor sends `monitor.page.changed`.

A completed page run carries `changes`:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "changed": true,
  "notified": true,
  "baseline": false,
  "version": 7,
  "source": "live",
  "summary": "The Pro plan went from $20 to $25 a month.",
  "items": ["Pro plan: $25 a month, was $20"],
  "diff": {
    "previous_at": "2026-11-18T09:00:12Z",
    "ratio": 0.04,
    "added": ["$25"],
    "removed": ["$20"]
  }
}
```

| Field | What it holds |
| - | - |
| `changed` | `true` when the page's text differs from the last version from the same `source`. A baseline isn't a change. |
| `notified` | `true` when the change is worth telling and `monitor.page.changed` was sent. |
| `baseline` | `true` when this run recorded a version to compare later runs with, as on the first run. |
| `version` | The page's latest version number after this run. |
| `source` | Where the text came from: `live`, fetched from the site for this run, or `stream`, Keenable's crawler's fresh copy. |
| `summary`, `items` | What changed, in one sentence and as a list of new entries, facts or figures, when the change was judged. `summary` is `null` otherwise. |
| `diff` | The words `added` and `removed`, the share of the text that is new (`ratio`, 0 to 1), and when the version compared with was read (`previous_at`). For a larger change, the comparison is with the last version from the same `source` you were notified about, or the first version from that source before any notification, so the diff covers everything since you last heard. For a small, cosmetic change, it's with the previous version from the same source. `null` on a baseline run and when nothing changed. |

The `monitor.page.changed` event carries this run, with its `changes`, and `page`: the page's `url`, `title`, `version`, `source`, `summary`, `items` and the same diff as `change`. See [Webhook payload](/api-reference/monitors-webhook-payload#page).

[List versions](/api-reference/monitors/versions) returns the page's last 500 versions, newest first, each with its `summary`, `items` and its `diff` against the version before it from the same `source`, whether or not you were notified about either. That diff can differ from the run's `diff`, which goes back to the version you last heard about. Changing `page.url` with [Update a monitor](/api-reference/monitors/update) deletes the history and starts a new baseline run. If a run is reading the old URL, the update waits up to 30 seconds for it, then returns `409` with `run_in_progress`. Deleting the monitor deletes its versions.

A page monitor has no results: [List results](/api-reference/monitors/results) returns an empty list for it, and its runs return `results: []`.

## Verify a webhook

Every webhook delivery is a `POST` with a JSON body, signed with the monitor's `webhook.secret` under the [Standard Webhooks](https://www.standardwebhooks.com) scheme. Check the signature on the raw request body before you parse it. These handlers verify a delivery with the SDK and print the event type. To verify without the SDK, follow the steps after the handlers:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { verifyWebhook, WebhookVerificationError } from "keenable";

const secret = process.env.KEENABLE_WEBHOOK_SECRET ?? "";
if (!secret) throw new Error("Set KEENABLE_WEBHOOK_SECRET to the monitor's webhook.secret");

export async function POST(request: Request): Promise<Response> {
  const body = await request.text();
  try {
    const event = await verifyWebhook(body, request.headers, secret);
    console.log(event.type);
    return new Response(null, { status: 204 });
  } catch (err) {
    if (err instanceof WebhookVerificationError) return new Response(null, { status: 400 });
    throw err;
  }
}
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import os

from flask import Flask, request
from keenable import WebhookVerificationError, verify_webhook

SECRET = os.environ.get("KEENABLE_WEBHOOK_SECRET", "")
if not SECRET:
    raise SystemExit("Set KEENABLE_WEBHOOK_SECRET to the monitor's webhook.secret")

app = Flask(__name__)

@app.post("/keenable")
def keenable_webhook():
    try:
        event = verify_webhook(request.get_data(), request.headers, SECRET)
    except WebhookVerificationError:
        return "", 400
    print(event.type)
    return "", 204
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"

	"github.com/keenableai/keenable-sdk/go"
)

func main() {
	secret, ok := os.LookupEnv("KEENABLE_WEBHOOK_SECRET")
	if !ok || secret == "" {
		log.Fatal("set KEENABLE_WEBHOOK_SECRET to the monitor's webhook.secret")
	}
	http.HandleFunc("/keenable", func(w http.ResponseWriter, r *http.Request) {
		body, err := io.ReadAll(r.Body)
		if err != nil {
			http.Error(w, "", http.StatusBadRequest)
			return
		}
		event, err := keenable.VerifyWebhook(body, r.Header, secret, nil)
		var refused *keenable.WebhookVerificationError
		if errors.As(err, &refused) {
			http.Error(w, "", http.StatusBadRequest)
			return
		} else if err != nil {
			http.Error(w, "", http.StatusInternalServerError)
			return
		}
		fmt.Println(event.Type)
		w.WriteHeader(http.StatusNoContent)
	})
	log.Fatal(http.ListenAndServe(":8080", nil))
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use std::sync::Arc;

use axum::{
    body::Bytes,
    extract::State,
    http::{HeaderMap, StatusCode},
    routing::post,
    Router,
};

async fn keenable_webhook(
    State(secret): State<Arc<str>>,
    headers: HeaderMap,
    body: Bytes,
) -> StatusCode {
    match keenable::verify_webhook(&body, &headers, &secret) {
        Ok(event) => {
            println!("{}", event.event_type);
            StatusCode::NO_CONTENT
        }
        Err(keenable::Error::WebhookVerification(_)) => StatusCode::BAD_REQUEST,
        Err(_) => StatusCode::INTERNAL_SERVER_ERROR,
    }
}

#[tokio::main]
async fn main() {
    let secret = std::env::var("KEENABLE_WEBHOOK_SECRET")
        .ok()
        .filter(|s| !s.is_empty())
        .expect("set KEENABLE_WEBHOOK_SECRET to the monitor's webhook.secret");
    let app = Router::new()
        .route("/keenable", post(keenable_webhook))
        .with_state(Arc::<str>::from(secret));
    let listener = tokio::net::TcpListener::bind("0.0.0.0:8080").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
```

When a page arrives, your handler prints `monitor.result.found`. A delivery with a wrong signature, or a timestamp more than 5 minutes from now, gets `400`. Each handler stops at startup if `KEENABLE_WEBHOOK_SECRET` is missing or empty, because an empty secret fails every check.

To test a handler locally and debug failed deliveries, see [Receive monitor webhooks](/guides/monitor-webhooks).

To verify without the SDK:

1. Read three headers: `webhook-id`, `webhook-timestamp` (Unix seconds) and `webhook-signature`.
2. Take the part of the secret after `whsec_` and base64-decode it. That's the key.
3. Compute HMAC-SHA256 over `<webhook-id>.<webhook-timestamp>.<raw body>` and base64-encode the result.
4. Compare it, in constant time, with each space-separated `v1,<signature>` entry in `webhook-signature`.
5. Accept the delivery if any entry matches and the timestamp is within 5 minutes of now.

For a complete handler that forwards each page to Slack, see [News monitor to Slack](/recipes/news-monitor-to-slack).

### Retries

Answer with any `2xx` status within 15 seconds. If a delivery fails, Keenable retries it with backoff, starting at 30 seconds and doubling up to 6 hours, for up to 12 attempts over about 15 hours. A `4xx` other than `408` or `429` isn't retried.

An event keeps its `id`, which is also the `webhook-id` header, across retries, so drop repeats by `id`. Events of one monitor arrive in order. [List deliveries](/api-reference/monitors/deliveries) shows each event's attempts and last error.

## Webhook events

Every event has the same envelope:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "id": "evt_9f2c4e1a7b3d4c5e8f6a0b1c2d3e4f5a",
  "type": "monitor.result.found",
  "created_at": "2026-11-17T10:42:03.000Z",
  "data": { "monitor_id": "mon_3kq9z2c8f1a04b7d9e6f5a21", "result": { "url": "https://example.com/news/example-70b", "...": "..." } },
  "metadata": { "team": "research" }
}
```

`metadata` is the `metadata` you set on the monitor. [Webhook payload](/api-reference/monitors-webhook-payload) lists every field of every event type. `data` holds the monitor's ID and one more object, depending on the type:

| Type | `data` holds | Sent when |
| - | - | - |
| `monitor.created`, `monitor.updated`, `monitor.deleted` | `monitor` | The monitor was created, changed or deleted. A `once` monitor also sends `monitor.updated` when its run makes it `completed`. |
| `monitor.run.created` | `run` | A scheduled or triggered run started. |
| `monitor.run.completed` | `run` | A run finished. A search run with no new results still sends it, with `results: []`. |
| `monitor.run.failed` | `run` | A run failed. `run.error` says why. |
| `monitor.disabled` | `monitor`, `reason` | Keenable [disabled](#statuses) the monitor. |
| `monitor.result.found` | `result` | Search monitors: a new page was accepted, minutes after it was crawled. |
| `monitor.result.changed` | `result`, with `change` | Search monitors: a result you already got changed in substance. |
| `monitor.page.changed` | `run`, `page` | Page monitors: a run found a change worth telling. `run.changes` and `page` describe it. |

If `webhook.events` is left out, a monitor sends these types:

* A search monitor sends `monitor.created`, `monitor.updated`, `monitor.deleted`, `monitor.run.created`, `monitor.run.completed`, `monitor.run.failed`, `monitor.disabled`, `monitor.result.found` and `monitor.result.changed`.
* A page monitor sends `monitor.created`, `monitor.updated`, `monitor.deleted`, `monitor.disabled`, `monitor.run.failed` and `monitor.page.changed`. It sends `monitor.run.created` and `monitor.run.completed` only when `webhook.events` lists them.

When `webhook.events` is set, the monitor sends only the types listed. In `monitor.result.found` events, `author` and `image` are always `null`.

## Schedules

A schedule makes a monitor run at set times. A search run returns the results found since the previous run. A page run checks the page once. A schedule is an object with `type`, `value` and, for cron only, `timezone`. [Competitor watch](/recipes/competitor-watch) uses a weekday cron schedule:

| `type` | `value` | Example | Rules |
| - | - | - | - |
| `cron` | A five-field cron expression | `{"type": "cron", "value": "*/15 9-17 * * 1-5", "timezone": "Europe/Paris"}` runs every 15 minutes from 9:00 to 17:45 Paris time on weekdays | Runs at least 10 minutes apart, so `*/10 * * * *` is the most often. `timezone` is an IANA name and defaults to `UTC`. Names such as `mon-fri` and `jan` work. |
| `interval` | A number and a unit: `m`, `h`, `d` or `w` | `{"type": "interval", "value": "10m"}` | From 10 minutes to 90 days, counted from when you set the schedule. |
| `once` | An ISO 8601 timestamp or a delay | `{"type": "once", "value": "2026-12-01T12:00:00Z"}` or `{"type": "once", "value": "2h"}` | Up to a year ahead. Leave `value` out to run now. After the run, the monitor's status becomes `completed` and it sends `monitor.updated`. |

Check `upcoming_runs` in the response: it lists the next three run times, in UTC. A schedule that breaks a rule returns `400` with `invalid_request`, and `message` names the rule, for example `a cron schedule may run at most once every 10 minutes` or `an interval is between 10m and 90d`. A `timezone` on an `interval` or `once` schedule returns `400` too.

Runs keep to the schedule. A run that starts late, a run you start with [Run a monitor now](/api-reference/monitors/trigger), and an update that doesn't change the schedule don't move the runs after it. A search monitor without a schedule runs only when you trigger a run. A page monitor created without one checks its page every hour. To change the schedule, send a new one with [Update a monitor](/api-reference/monitors/update). `"schedule": null` removes it.

### Pause and resume

To pause a monitor, send `{"status": "paused"}` with [Update a monitor](/api-reference/monitors/update). To resume it, send `{"status": "active"}`. A paused monitor doesn't run, and a paused search monitor matches no new pages.

Resuming doesn't start a catch-up run. The monitor's next run is the first time its schedule gives after you resume it, and the runs it missed while paused aren't made up. A `once` monitor whose time passed while it was paused still runs once after you resume it.

### What a run returns

A search run returns the results found since the previous run that no earlier run returned, most important first, at most `search.max_results` (10 by default, up to 100). A later run doesn't return results past `max_results`, but [List results](/api-reference/monitors/results) has all of them. A failed run returns nothing, and its results come with the next run that succeeds.

A page run returns `results: []` and fills `changes`. See [Changes and versions](#changes-and-versions).

## Structured outputs

With `output_schema`, a run also returns `output`: what the monitor found, in the shape you describe.

* A search run that finds results summarizes them in your schema.
* A page run reads the fields from the page. It reads them on the baseline run, on every run that finds a change, and on the first run after you change `output_schema`. Other runs repeat the last reading with `fresh: false`.

This schema asks a page monitor on a pricing page for each plan's name and monthly price:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
"output_schema": {
  "type": "object",
  "properties": {
    "plans": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "name": { "type": "string" },
          "price_usd_month": { "type": "number", "nullable": true, "description": "null when the page lists no price" }
        },
        "required": ["name", "price_usd_month"]
      }
    }
  },
  "required": ["plans"]
}
```

A run's `output` has five fields:

| Field | What it holds |
| - | - |
| `structured` | The output in your schema. `null` when `error` is set. |
| `text` | The output as text, when the schema is `{"type": "text"}`. `null` otherwise. |
| `grounding` | Each field filled, with the pages that support it. |
| `fresh` | `false` when a page run repeats the last reading because the page didn't change. `true` otherwise. |
| `error` | `null`, or why there is no output, as `{"code", "message"}`. `output_failed` means the output couldn't be made. `output_invalid` means the answer didn't match your schema. |

A run with an `output.error` still completes and returns its pages or `changes`. `output` is `null` when the monitor has no `output_schema`, and on a search run that found no pages.

`output_schema` takes a subset of JSON Schema:

| Allowed | Notes |
| - | - |
| `type` | One of `object`, `array`, `string`, `number`, `integer` or `boolean`. For a field that can be `null`, add `"nullable": true` instead of a list of types. |
| `{"type": "text"}` | The special case for plain-text output: the whole schema is `{"type": "text"}`, with an optional `description`, and the run returns `output.text` instead of a structure. `text` isn't allowed inside another schema. |
| `properties`, `required` | On an `object`. `properties` lists at least one property, and `required` names only listed properties. |
| `items` | Required on an `array`. |
| `enum` | A non-empty list of strings, on a `string`. |
| `anyOf`, `nullable`, `description` | `anyOf` takes a list of schemas and can't be combined with `type`. |

Any other keyword is refused, including `$ref`, `oneOf`, `allOf`, `additionalProperties`, `format` and bounds such as `minimum`. A schema is at most 16 KB as compact JSON, 6 levels deep and 100 properties in all. A schema outside these rules returns `400` with `invalid_request`, and `message` names the part, for example `output_schema.properties.plans.items.properties.name.$ref: $ref is not supported; write the schema out in place`.

## Statuses

| Status | Meaning | How it changes |
| - | - | - |
| `active` | The monitor runs on its schedule. A search monitor also matches new pages. | You set it. |
| `paused` | The monitor doesn't run on its schedule, and a search monitor matches nothing. | You set it with `{"status": "paused"}`, and resume with `{"status": "active"}`. |
| `completed` | A `once` monitor after its run. | A new `once` schedule makes it active again. |
| `disabled` | Keenable stopped the monitor. `disabled_reason` says why. | Fix the cause, then send `{"status": "active"}`. One disabled with `data_policy` can be resumed only once your organization no longer has zero data retention. |

`disabled_reason` is `null` unless the status is `disabled`. On a disabled monitor, it's `{"code", "message"}`, with one of these codes:

| `code` | Why Keenable disabled the monitor |
| - | - |
| `runs_failed` | 10 runs failed in a row. |
| `webhook_unreachable` | No webhook delivery succeeded for 3 days. |
| `data_policy` | A page monitor of an organization that turned on zero data retention. Its versions are deleted, and it can't be resumed while the policy holds. |

When Keenable disables a monitor, it sends `monitor.disabled` with the reason. A paused or completed monitor still answers a triggered run, and a search monitor returns the results it found before it stopped. A disabled one returns `409`. To stop a monitor for a while, pause it. [Deleting](/api-reference/monitors/delete) removes the monitor, its results and its versions for good.

## Troubleshooting

| What you see | Why | What to do |
| - | - | - |
| No results right after you create a monitor | A monitor matches only pages crawled after it was created. | Wait. The first results arrive minutes to hours later. Use [Search](/products/search) for what's already published. |
| A monitor stays quiet for days | Nothing new was published on the topic, or the query is too narrow. | Check the query against [Write a good query](#write-a-good-query). Search for the topic with `published_after` to see whether anything new exists. |
| Too many results, or results off the topic | The query is too broad. | Split it into narrower monitors, or pass `min_importance=4` when you read results. |
| Your webhook gets nothing | Deliveries fail, or `webhook.events` lists types without `monitor.result.found`. | Check [List deliveries](/api-reference/monitors/deliveries) for the last error. Add `monitor.result.found` to `webhook.events`, or send `"events": []` to go back to every event type, with [Update a monitor](/api-reference/monitors/update). |
| Every delivery gets `400` from your handler | The handler checks the signature with the wrong secret, or on a parsed body. | Use the `webhook.secret` from the create response, and verify the raw body. |
| The monitor's status is `disabled` | Keenable stopped it, for example after 10 failed runs in a row or 3 days without a successful delivery. | Read `disabled_reason`, or the `reason` in the `monitor.disabled` event, fix the cause, then send `{"status": "active"}`. See [Statuses](#statuses). |

## Limits

Monitors is free for now: requests and runs cost nothing.

| Limit | Value |
| - | - |
| Active monitors | 100 per organization. Paused, completed and disabled monitors don't count. Search and page monitors count together. The 101st create, or resuming a monitor at the limit, including a bulk `resume`, returns `403` with `monitor_limit_reached`. |
| Requests | 120 Monitors API requests per minute per organization, of which at most 10 may create monitors. Over the limit, the API returns `429` with `rate_limited`. |
| Schedule | Runs at least 10 minutes apart. An interval is at most 90 days, and a `once` run at most a year ahead. |
| Results | [List results](/api-reference/monitors/results) covers a search monitor's last 500 results. A result's page text, with `search.content.text`, is its first 6,000 characters and is kept for 3 days. |
| Versions | [List versions](/api-reference/monitors/versions) covers a page monitor's last 500 versions. The text of each version is kept for 30 days. |
| Output schema | At most 16 KB, 6 levels deep and 100 properties. |
| Deliveries | [List deliveries](/api-reference/monitors/deliveries) covers the last 7 days. |
| Metadata | At most 50 keys, all string values. |

Every key in an organization sees the same monitors and shares the request limits, including keys your agents use. If Monitors is turned off for your organization, every call returns `403` with `monitors_not_enabled`. See [Errors](/errors#monitors-not-enabled).

## Not supported yet

A field the API doesn't have, or doesn't offer yet, returns `400` with `monitor_option_not_supported` and the field's name in `message`. The API never ignores a field. Among them:

* `agent_run_id`, for monitors that rerun an agent.
* `backfill`, for pages from before the monitor existed.
* `memory_scope`.
* Search fields other than `query`, `max_results`, `include_domains`, `exclude_domains` and `content.text`.

A search monitor's runs have `changes: null`.

## Next steps

* [News monitor to Slack](/recipes/news-monitor-to-slack): post each `monitor.result.found` page to a Slack channel.
* [Competitor watch](/recipes/competitor-watch): a weekday digest of a competitor's own sites, with `output_schema`.
* [Monitors API reference](/api-reference/monitors/create): every endpoint, field and status code.
* [Monitor guides](/guides/create-a-monitor): create a monitor, [read its results](/guides/read-monitor-results) and [receive its webhooks](/guides/monitor-webhooks).
* [MCP server](/mcp-server#monitors-tools): create and read search monitors from Claude, ChatGPT and other MCP clients.
* [SDKs](/sdks): install the Python, TypeScript, Go or Rust client.
* [Errors](/errors): what each code means and how to fix it.

## Related pages

> [card] [Production checklist](/production)
>
> Ship Keenable search and fetch to production: keys, rate limits, retries with backoff, stopping on 402, timeouts, request IDs in logs and monitoring.

> [card] [Get a monitor](/api-reference/monitors/get)
>
> Get one monitor with GET /v1/monitors/\{id}: its query or page, status, schedule, webhook and next three run times.

> [card] [List runs](/api-reference/monitors/runs)
>
> List a monitor's runs with GET /v1/monitors/\{id}/runs, newest first, each with the pages or page changes it found. Use it to find failed runs.

> [card] [Count monitors](/api-reference/monitors/stats)
>
> Count your organization's monitors by status and schedule type with GET /v1/monitors/stats, to see how many are active without paging the list.
