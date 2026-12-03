<!-- Extracted verbatim from https://docs.creem.io/llms-full.txt, fetched 2026-12-02. Pages joined in order below. -->

# Creem CLI
Source: https://docs.creem.io/code/cli

Install, configure, and use the Creem CLI to manage your business from the terminal. Browse interactively or automate your workflows.

The Creem CLI lets you manage products, customers, subscriptions, and transactions directly from the terminal. It's designed for both human developers and AI agents building automation workflows.

## Installation

**Prerequisite:** Node.js 22 or newer.

```bash brew theme={null}
brew tap armitage-labs/creem
brew install creem
```

```bash npm theme={null}
npm install -g @creem_io/cli
```

```bash npx theme={null}
npx @creem_io/cli --help
```

After installing, run `creem --version` to check your version and `creem --help` to explore commands. With npx, replace `creem` with `npx @creem_io/cli` in the examples below.

## Authentication

Run `creem login` for a masked local prompt. For automation, set `CREEM_API_KEY` using your CI secret store or shell environment, then run:

```sh theme={null}
creem whoami --json
creem products list --json
```

Environment keys take precedence over stored credentials and are never written to disk. The key determines test/live mode. `--environment test|live` must match it. Local login writes `~/.creem/config.json` with mode `0600` in a `0700` directory. `creem logout` clears stored credentials; an environment key remains active.

`creem catalog promote`, `link` and `unlink` work on the store's test and live sides together, so they take one key per side: `CREEM_LIVE_API_KEY` and `CREEM_TEST_API_KEY`, else the current key when it is that side's, else a masked prompt in a terminal. A prompted key is used for that command only, never saved, and must be the side's key: a test key entered for live stops the command. Promote waits 90 s per page unless you pass `--timeout`, because a promote page can take up to 45 s of work. See [Promote test to live](/code/cli-promote).

## Configuration

Inspect your saved settings or choose a default output format:

```sh theme={null}
creem config show
creem config set output_format json
creem config set output_format table
```

Configuration output redacts the stored API key. Use `creem login` to change credentials; switching between test and live requires a matching API key. Pass `--json` or `--output table|json|ndjson` to override the saved output format for a command.

## Interactive browsing

Run a resource command without a subcommand to browse your store:

```sh theme={null}
creem products
creem customers
creem subscriptions
creem transactions
```

Search records, open details, and manage subscriptions from the terminal. See the [interactive guide](/ai/for-humans/cli#interactive-browsing) for navigation and examples.

## Local webhooks

`creem listen` delivers your store's webhooks to a local URL with no tunnel and no deploy. It creates a temporary endpoint in `cli` delivery mode, forwards every event with the exact body and `creem-signature` header a real delivery carries, reports the status your server returned, and deletes the endpoint when you stop it.

```sh theme={null}
creem listen --forward-to http://localhost:3000/api/webhooks
creem listen --forward-to http://localhost:3000/api/webhooks --events checkout.completed,subscription.paid
```

The signing secret is printed at startup so you can verify signatures exactly as in production. Trigger events with test checkouts, or use **Send test event** on the endpoint in the dashboard. Failed forwards are recorded in the dashboard event log with the local status; nothing is retried, so replay from the dashboard once your handler is fixed.

Pending events are available for 24 hours. Disabled endpoints return no pending events. Dashboard replays queue a fresh event only for the selected CLI endpoint.

The first acknowledgment of an event is final; repeated acknowledgments return the stored result. With `--json`, an event record's `status_code` describes this listener's local HTTP response, while `success` and the final `failed` count reflect the stored acknowledgment. These can differ when multiple listeners share an endpoint. Use separate CLI endpoints for independent listeners.

For direct polling, `creem webhooks pending <id> --limit <count>` accepts an integer from 1 to 100 (default 50).

* Listening in live mode requires `--live`.
* `--webhook <id>` reuses a CLI-mode endpoint you manage yourself (it is never deleted); `--once` drains what is pending and exits.
* `--json` prints one NDJSON record per event for scripts and agents.

## Promote test to live

`creem catalog promote` copies your test catalog (meters and products) into live, pairing items by key. `creem catalog link` and `creem catalog unlink` pair and unpair a test and a live item by hand. See [Promote test to live](/code/cli-promote).

## Command reference

Use `--help` on any command to see its accepted flags. `credits`, `cust`, `subs`, and `txn` are aliases. IDs are positional where shown. Authentication, configuration, [`migrate lemon-squeezy`](/getting-started/migrate/lemon-squeezy#with-the-creem-cli), [`migrate polar`](/getting-started/migrate/polar) and [`migrate stripe`](/getting-started/migrate/stripe) are also available.

| Command | Inputs |
| - | - |
| `creem products list` | `--page`, `--limit`, `--status`, `--external-id`, `--all` |
| `creem products create` | `--idempotency-key`, `--if-none-match`, `--if-match`, `--dry-run`, `--name`, `--description`, `--price`, `--currency`, `--billing-type`, `--billing-period`, `--recurring-interval`, `--recurring-interval-count`, `--tax-mode`, `--tax-category`, `--pay-what-you-want`, `--suggested-price`, `--success-url`, `--custom-field`, `--abandoned-cart-recovery`, `--image-url`, `--external-id`, `--metadata`, `--data` |
| `creem products get` | `<id>` |
| `creem products update` | `<id>`, `--if-match`, `--dry-run`, `--name`, `--description`, `--success-url`, `--price`, `--currency`, `--billing-type`, `--billing-period`, `--recurring-interval`, `--recurring-interval-count`, `--tax-mode`, `--pay-what-you-want`, `--suggested-price`, `--image-url`, `--external-id`, `--metadata`, `--data`, `--yes` |
| `creem products archive` | `<id>`, `--if-match`, `--yes` |
| `creem products prices` | `<id>` |
| `creem product-groups list` | `--limit`, `--starting-after`, `--ending-before`, `--external-id`, `--all` |
| `creem product-groups get` | `<id>` |
| `creem customers list` | `--page`, `--limit`, `--all` |
| `creem customers orders` | `<id>`, `--page`, `--limit`, `--all` |
| `creem customers subscriptions` | `<id>`, `--page`, `--limit`, `--all` |
| `creem customers licenses` | `<id>`, `--page`, `--limit`, `--all` |
| `creem customers get` | `[id]`, `--email` |
| `creem customers create` | `--email`, `--name`, `--metadata`, `--external-id`, `--data` |
| `creem customers update` | `<id>`, `--name`, `--metadata`, `--external-id`, `--data`, `--yes` |
| `creem customers billing` | `<id>`, `--data` |
| `creem subscriptions get` | `<id>` |
| `creem subscriptions list` | `--page`, `--limit`, `--product-id`, `--price-id`, `--status`, `--customer-id`, `--all` |
| `creem subscriptions cancel` | `<id>`, `--mode`, `--on-execute`, `--data`, `--yes` |
| `creem subscriptions update` | `<id>`, `--item`, `--update-behavior`, `--data`, `--yes` |
| `creem subscriptions upgrade` | `<id>`, `--product`, `--update-behavior`, `--data`, `--yes` |
| `creem subscriptions pause` | `<id>`, `--yes` |
| `creem subscriptions resume` | `<id>` |
| `creem checkouts get` | `<id>` |
| `creem checkouts create` | `--request-id`, `--product`, `--units`, `--custom-price`, `--discount`, `--affiliate-code`, `--customer`, `--custom-field`, `--success-url`, `--metadata`, `--customer-email`, `--data` |
| `creem licenses activate` | `--key`, `--instance-name`, `--data` |
| `creem licenses deactivate` | `--key`, `--instance-id`, `--data`, `--yes` |
| `creem licenses validate` | `--key`, `--instance-id`, `--data` |
| `creem licenses instances` | `<id>`, `--page`, `--limit`, `--all` |
| `creem discounts list` | `--page`, `--limit`, `--product`, `--status`, `--type`, `--created-after`, `--created-before`, `--all` |
| `creem discounts get` | `[id]`, `--code` |
| `creem discounts create` | `--idempotency-key`, `--if-none-match`, `--dry-run`, `--name`, `--code`, `--type`, `--amount`, `--currency`, `--percentage`, `--expires`, `--max-redemptions`, `--duration`, `--duration-months`, `--products`, `--data` |
| `creem discounts update` | `<id>`, `--dry-run`, `--name`, `--type`, `--amount`, `--currency`, `--percentage`, `--expires`, `--max-redemptions`, `--duration`, `--duration-months`, `--products`, `--data`, `--yes` |
| `creem discounts delete` | `<id>`, `--yes` |
| `creem transactions get` | `<id>` |
| `creem transactions list` | `--customer`, `--order`, `--product`, `--page`, `--limit`, `--status`, `--created-after`, `--created-before`, `--all` |
| `creem stats summary` | `--start-date`, `--end-date`, `--interval`, `--currency` |
| `creem moderation screen` | `--prompt`, `--external-id`, `--data` |
| `creem transactions refund` | `<id>`, `--data`, `--yes` |
| `creem customer-credits create` | `--name`, `--customer`, `--unit-label`, `--initial-balance`, `--data` |
| `creem customer-credits list` | `--limit`, `--customer`, `--starting-after`, `--ending-before`, `--all` |
| `creem customer-credits get` | `<id>` |
| `creem customer-credits balance` | `<id>`, `--at` |
| `creem customer-credits entries` | `<id>`, `--limit`, `--starting-after`, `--ending-before`, `--all` |
| `creem customer-credits freeze` | `<id>`, `--yes` |
| `creem customer-credits unfreeze` | `<id>` |
| `creem customer-credits credit` | `<id>`, `--amount`, `--reference`, `--idempotency-key`, `--data` |
| `creem customer-credits debit` | `<id>`, `--amount`, `--reference`, `--idempotency-key`, `--moderation-id`, `--data`, `--yes` |
| `creem customer-credits reverse` | `<id>`, `--transaction`, `--data`, `--yes` |
| `creem customer-credits close` | `<id>`, `--yes` |
| `creem customer-credits transactions create` | `--reference`, `--idempotency-key`, `--entry`, `--moderation-id`, `--data`, `--yes` |
| `creem customer-credits transactions get` | `<id>` |
| `creem customer-credits transactions reverse` | `<id>`, `--yes` |
| `creem customer-credits transactions list` | `--reference` |
| `creem affiliates invites create` | `--email`, `--name`, `--program`, `--data` |
| `creem affiliates invites list` | `--page`, `--limit`, `--all` |
| `creem affiliates list` | `--page`, `--limit`, `--all` |
| `creem affiliates get` | `<id>` |
| `creem affiliates commissions` | `<id>`, `--status`, `--page`, `--limit`, `--all` |
| `creem splits create` | `--description`, `--type`, `--type-reference`, `--recipient`, `--data` |
| `creem splits list` | `--page`, `--limit`, `--all` |
| `creem splits get` | `<id>` |
| `creem splits delete` | `<id>`, `--yes` |
| `creem events ingest` | `--events`, `--data` |
| `creem events preview` | `--events`, `--data` |
| `creem events list` | `--meter`, `--customer`, `--reference`, `--limit`, `--starting-after`, `--all` |
| `creem meters create` | `--idempotency-key`, `--if-none-match`, `--if-match`, `--dry-run`, `--name`, `--event-name`, `--aggregation`, `--aggregation-property`, `--filter`, `--unit-label`, `--external-id`, `--data` |
| `creem meters list` | `--limit`, `--starting-after`, `--ending-before`, `--include-archived`, `--external-id`, `--all` |
| `creem meters preview` | `--event-name`, `--aggregation`, `--aggregation-property`, `--filter`, `--unit-label`, `--data` |
| `creem meters get` | `<id>` |
| `creem meters update` | `<id>`, `--if-match`, `--dry-run`, `--name`, `--aggregation`, `--aggregation-property`, `--filter`, `--external-id`, `--data`, `--yes` |
| `creem meters preview-stored` | `<id>` |
| `creem meters consumed` | `<id>`, `--customer`, `--at` |
| `creem meters archive` | `<id>`, `--if-match`, `--yes` |
| `creem meters unarchive` | `<id>`, `--if-match` |
| `creem webhooks list` | `--page`, `--limit`, `--all` |
| `creem webhooks create` | `--url`, `--name`, `--event`, `--delivery-mode`, `--data` |
| `creem webhooks get` | `<id>` |
| `creem webhooks update` | `<id>`, `--url`, `--name`, `--status`, `--event`, `--data` |
| `creem webhooks delete` | `<id>`, `--yes` |
| `creem webhooks secret` | `<id>` |
| `creem webhooks pending` | `<id>`, `--limit` |
| `creem webhooks ack` | `<id>`, `--event-id`, `--status-code`, `--response-body`, `--data` |
| `creem files create-upload` | `--purpose`, `--filename`, `--content-type`, `--size`, `--sha256`, `--data` |
| `creem files confirm-upload` | `<id>` |
| `creem product-groups create` | `--if-none-match`, `--dry-run`, `--name`, `--description`, `--external-id`, `--upgrades-enabled`, `--upgrade-behavior`, `--upsells-enabled`, `--is-active`, `--data` |
| `creem product-groups update` | `<id>`, `--dry-run`, `--name`, `--description`, `--external-id`, `--upgrades-enabled`, `--upgrade-behavior`, `--upsells-enabled`, `--is-active`, `--data`, `--yes` |
| `creem product-groups delete` | `<id>`, `--yes` |
| `creem product-groups add-product` | `<id>`, `--data` |
| `creem product-groups remove-product` | `<id>`, `--product-id`, `--yes` |
| `creem catalog validate` | `--data` |
| `creem catalog promote` | `--dry-run`, `--force`, `--select`, `--create`, `--data`, `--yes` |
| `creem catalog revision` | |

## Request bodies

Every operation with a body supports `--data` with camelCase field names. Choose body flags or `--data`; mixing them is rejected. Path IDs and header/query flags remain available with `--data`.

```sh theme={null}
creem checkouts create --product prod_123 --units 2 --customer-email person@example.com --json
creem products create --data @product.json --idempotency-key import-1 --json
cat customer.json | creem customers update cust_123 --data - --yes --json
creem webhooks create --url https://example.com/webhooks/creem --event checkout.completed --json
```

Repeat `--metadata key=value` for string metadata (last duplicate wins). Use `--data` for numeric or nested metadata. Repeat `--custom-field`, `--item`, or `--recipient` with JSON objects, and `--image-url` with ordered URLs. Credit amounts are strings and retain full precision. Free products accept `--price 0`. Custom billing accepts `--billing-period custom` with both recurring interval flags. Use `customFields` instead of the deprecated `customField`.

## Pagination and automation

Global flags work before or after commands: `--json`, `--output table|json|ndjson`, `--no-color`, `--timeout <ms>`, `--environment`, and `--yes`. The default timeout is 30000 ms. Numbered lists accept `--page` and `--limit`; credit lists use `--starting-after` or `--ending-before`. `--all` traverses from the supplied page/cursor. NDJSON streams one item per line without buffering the entire collection.

```sh theme={null}
creem subscriptions list --all --json
creem credits entries acc_123 --limit 100 --all --output ndjson
```

Single-page JSON returns the result without transport fields. `--all --json` aggregates results and recomputes totals. The legacy subscription `--status` filter traverses every page, rejects `--page`/`--limit`, and labels the output with `filter.scope: "client"` and a recomputed `totalRecords`.

## Errors and safety

Result data goes to stdout. JSON errors go to stderr as `{ "error": { "type", "message", "status", "traceId", "details", "cause", "suggestion", "retryAfter" } }`. Exit codes are 0 success, 1 unexpected, 2 usage/validation, 3 auth/config, 4 API response, and 5 network/timeout. A late NDJSON failure can leave earlier records on stdout; always check the exit code.

Destructive operations require a TEST/LIVE confirmation in a terminal or `--yes` in noninteractive/JSON/NDJSON mode. This includes updates, upgrades, refunds, immediate/default cancellation, pause, archive/delete, license deactivation, credit freeze/debit/reverse/close, and posting or reversing credit transactions. Scheduled cancellation does not prompt. No writes are automatically retried; check ambiguous outcomes before retrying manually. Human output masks license keys; successful JSON retains the full response.

## Upgrading existing scripts

`subscriptions list` now lists subscriptions directly instead of deriving them from transactions; the old transaction-derived `note` field is removed. `discounts list` now supports search filters and pagination. Scripts invoking destructive actions must supply `--yes`.

See the [agent workflow](/ai/for-agents/cli) or [interactive guide](/ai/for-humans/cli) for your preferred interface.

---

# Promote test to live
Source: https://docs.creem.io/code/cli-promote

Copy your test catalog (meters and products) into live with the Creem CLI, and pair test and live items by key.

Build your catalog in test mode, then copy it into live with `creem catalog promote`. Promote pairs each test item with the live item that has the same `external_id` (its key), writes the live item to match test, and creates a live item for a keyed test item that has no live match yet. Run it again whenever you change something in test; items that already match are `unchanged`.

Promote covers meters and products. Product groups and discounts come later.

## Keys

Promote uses the store's **live** API key. Pairing writes the key on both sides, so it also needs the store's **test** key. The CLI takes them from:

| Environment | Variable | Otherwise |
| - | - | - |
| Live | `CREEM_LIVE_API_KEY` | `CREEM_API_KEY` or the `creem login` key, when it is live |
| Test | `CREEM_TEST_API_KEY` | `CREEM_API_KEY` or the `creem login` key, when it is test |

In a terminal, a missing key is asked for with a masked prompt and used for that command only; it is never saved. The entered key must be that side's: a test key entered for live (or the other way round), or an empty answer, stops the command with exit code 3. Without a terminal, the command stops with exit code 3 and names the variable.

## Preview

```sh theme={null}
creem catalog promote --dry-run
creem catalog promote --dry-run --select products=all
creem catalog promote --dry-run --select products=prod_123,prod_456 --select meters=all
```

The dry run runs every write in live and rolls it back, so nothing changes. It lists every item with its result:

| Result | Meaning |
| - | - |
| `created` | No live item has the key yet; promote creates one with it. |
| `updated` | The live item is written to match test; the changes are listed. |
| `unchanged` | Live already matches test. |
| `needs_key` | The test item has no key (or a product's features can't be paired). It is never written until it has one. |
| `conflict` | A guard refuses the write, or live has `metadata` keys test doesn't (`live_metadata_not_in_test`). |
| `failed` | The write fails; its error is shown. |
| `blocked` | A product waits for a meter that has no key or isn't promoted. |
| `not_written` | Promote could write it but this run didn't; `error.code` says why (for example `promote_check_failed`). |

Without `--select`, promote takes everything. `--select` takes `meters=` or `products=`, each `all` or a list of **test** ids.

## Promote in a terminal

```sh theme={null}
creem catalog promote
```

The command runs the dry run first and asks about every item that needs a decision:

* **`needs_key`**: pick one of the live items with the same name, or none. The CLI proposes a key (the live item's key when it has one, else the test item's id), asks you to confirm it, and writes it on both sides as `creem catalog link` does. With "none", the key goes on the test item only and promote creates the live item.
* **Feature keys**: when a product's features can't be paired on their own, pick the live feature for each, the same way.
* **`possible_rename`**: a keyed test item has no live match, but live has items with its name, usually because its key was renamed in test. Create a new live item, or re-pair: the test item's key is written on the live item you pick.
* **`live_metadata_not_in_test`**: promote never clears a `metadata` key only live has. The CLI offers to copy those keys into the test product, then promote brings them along.

Each question names the key every item has now, so re-keying an item that is already paired shows before it happens. After each of these writes, the dry run runs again before the next question, so a live item you just paired is no longer offered for another one. A pairing that fails (for example `409` `external_id_taken`) wrote nothing: it is reported, and the CLI goes on with the next item. When a write may have gone through (it timed out or answered a `5xx`, or live was written and test wasn't), the CLI says which side may have the key, runs the dry run again, and asks about that item again so you can finish the pair. A `401` or `403` stops the command with exit code 3.

Then the CLI asks before the real run. If the dry run refused some items, confirming writes the others and leaves those out; afterwards the CLI names any item the run refused that the preview hadn't. When every item is `unchanged`, it says so and skips the real run.

## Promote in scripts

```sh theme={null}
creem catalog promote --yes --json
creem catalog promote --yes --force --json
```

`--yes` runs the dry run, then the real run. It confirms the real run, never a key: `needs_key` items stay `needs_key`. A `possible_rename` stops the command before the real run; pair the item with `creem catalog link`, or pass `--create <test id>` to create it anyway.

Before its first write, the real run checks every write. When the check refuses one, nothing is written: the refused items are `conflict` or `failed`, and every other write is `not_written`. Add `--force` to write the others.

The command follows `next_cursor` until the run is complete and prints its `run_id`. Each page waits up to 90 s unless you pass `--timeout`, because a page can take up to 45 s of work on Creem's side. If a page after the first fails, the command prints what the run got so far (with `--json`, `run` carries it with the failed page's `cursor`) and exits 4 (3 for a `401` or `403`; a `429` keeps its `Retry-After`): promote again, and items already written answer `unchanged`. If the real run's first page times out or answers a `5xx`, there is no `run_id` yet but the page may have written: run `creem catalog promote --dry-run` to see what live has now. With `--json`, stdout carries `{ "preview": …, "run": … }`, each with `runId`, `dryRun`, `summary`, `items` and, for the real run, `validation`. The exit code is 4 when an item ends `failed`, `conflict`, `blocked` or `needs_key`, or `not_written` for a reason another run fixes: `changed_since_check` means the item changed between the check and its write, so promote again (items already written then answer `unchanged`). An archived test item that live doesn't have (`archived_not_in_live`) doesn't count. A dry run uses the same rule.

## Pair items by hand

```sh theme={null}
creem catalog link --kind product --test prod_t1 --live prod_l7 --key pro-monthly
creem catalog link --kind meter --test mtr_t1 --live mtr_l1 --key api-calls
creem catalog link --kind product --test prod_t2 --key team
creem catalog link --kind feature --product prod_t1 --test feat_t1 --live feat_l1
creem catalog unlink --kind product --live prod_l7
```

`link` gives a test item and a live item the same key. Without `--key`, it proposes one (for an item, the live item's key, else the test item's id; for a feature, the test feature's key, else the live feature's, else the test feature's id) and asks; outside a terminal `--key` is required, and `--yes` never confirms a key. It first checks the key on both sides, so a key either side already uses (`409` `external_id_taken`) stops it before anything is written. Then it writes live, then test. If the test write fails, the output says "Live written"; run the same `link` again to finish the pair. Its live write is then `unchanged`.

Without `--live`, the key goes on the test item only, and promote creates the live item. A feature key is written through each side's product, re-sending the product's other features of that type, because a feature left out of its type's set is removed.

`unlink` clears the live item's key after confirmation. The test item is then no longer paired: the next promote plans a new live item and lists the old one as a candidate. Changing a key renames the pair the same way.

---

# Creem CLI
Source: https://docs.creem.io/ai/for-agents/cli

Manage your entire Creem business from the terminal. Perfect for AI agents and automation workflows.

The Creem CLI lets you manage products, customers, subscriptions, and transactions directly from the terminal. It's designed for both human developers and AI agents building automation workflows.

## Setup

Provide `CREEM_API_KEY` through your environment or secret store. The CLI infers test/live mode without persisting the key. Use Node.js 22 or newer for npm, or see the [installation guide](/code/cli#installation) for Homebrew and npx.

```sh theme={null}
npm install -g @creem_io/cli
creem products list --json
creem subscriptions list --all --json
creem credits entries acc_123 --all --output ndjson
```

## Input contract

Use `creem <resource> <command> --help` to discover inputs. The [command reference](/code/cli#command-reference) lists available commands and flags. Every body operation accepts camelCase JSON inline, from `@file.json`, or from stdin with `--data -`. Do not combine body flags with `--data`. Non-body flags, path IDs, and `--yes` remain allowed.

```sh theme={null}
creem checkouts create --data '{"productId":"prod_123","customer":{"email":"person@example.com"},"metadata":{"visits":42}}' --json
creem credits credit acc_123 --amount '9007199254740993' --reference event-123 --idempotency-key event-123 --json
creem transactions refund tran_123 --yes --json
```

Credit amounts stay strings. Writes are attempted once; the CLI never retries automatically. If a write fails ambiguously, inspect its outcome before manually retrying with the same supported idempotency key. Product creation supports the idempotency header; credit/debit idempotency keys are body fields.

## Output and errors

Use `--json` for a single result or aggregated collection, and `--all --output ndjson` to stream list items. Standard output contains results; structured errors go to standard error. NDJSON may contain successful earlier pages before a later failure. Check the process exit code before accepting a completed export.

| Exit | Meaning |
| - | - |
| 0 | Success |
| 1 | Unexpected failure |
| 2 | Invalid CLI usage or request input |
| 3 | Auth/config failure |
| 4 | API or response-validation failure |
| 5 | Network/timeout failure |

Without credentials, `creem products list --json` produces no stdout and exits 3 with this stderr:

```json theme={null}
{
  "error": {
    "type": "auth",
    "message": "Not authenticated.",
    "status": null,
    "traceId": null,
    "details": null,
    "cause": null,
    "suggestion": "Set CREEM_API_KEY or run creem login.",
    "retryAfter": null
  }
}
```

## Local webhooks

`creem listen --forward-to <url> --json` streams the store's webhooks to a local server as NDJSON records (`listening`, `event`, `stopped`) and cleans up its temporary endpoint on exit. Use `--once` to drain pending events in a single run. See the [CLI reference](/code/cli#local-webhooks).

## Confirmation

Use `--yes` for destructive commands in automation. Human prompts are disabled for JSON/NDJSON and non-TTY execution. The [reference](/code/cli#errors-and-safety) lists the policy. Existing aliases remain valid. For existing scripts, see the [upgrade notes](/code/cli#upgrading-existing-scripts). Subscription `--status` filters all pages and labels its client-side result.

---

# Creem CLI
Source: https://docs.creem.io/ai/for-humans/cli

Browse and manage your Creem store directly from the terminal with an interactive TUI.

The Creem CLI gives you full control of your store without leaving the terminal. Browse products, customers, subscriptions, and transactions through an interactive interface, or run quick commands for day-to-day operations.

## Installation

**Prerequisite:** Node.js 22 or newer.

```bash brew theme={null}
brew tap armitage-labs/creem
brew install creem
```

```bash npm theme={null}
npm install -g @creem_io/cli
```

```bash npx theme={null}
npx @creem_io/cli --help
```

After installing, run `creem --help` to explore commands. With npx, replace `creem` with `npx @creem_io/cli` in the examples below.

## Login

Run `creem login` and enter your API key in the masked prompt, then verify your session:

```sh theme={null}
creem login
creem whoami
```

The CLI detects test or live mode from your API key. Start with a test key while getting familiar with the CLI; log in with your live key when you're ready to manage real payments.

## Interactive browsing

Open products, customers, subscriptions, or transactions without a subcommand:

```sh theme={null}
creem products
creem customers
creem subscriptions
creem transactions
```

Use arrows or `j`/`k` to move, Enter for details, `/` to search, `:` to open the command bar, and `q` to quit. The command bar supports customer billing links and subscription cancellation, pause, and resume. Destructive actions require confirmation. The TUI displays your test/live environment.

### Browsing transactions

Open `creem transactions` to browse amounts, types, and timestamps:

![](https://mintcdn.com/creem/AyO8MlU1wRswI8si/images/cli/transactions.png?fit=max\&auto=format\&n=AyO8MlU1wRswI8si\&q=85\&s=68277054bbc3596256fa30e47a4c3c1f)

Interactive transaction browser.

Press Enter on a row to see the transaction details:

![](https://mintcdn.com/creem/AyO8MlU1wRswI8si/images/cli/transaction_details.png?fit=max\&auto=format\&n=AyO8MlU1wRswI8si\&q=85\&s=0fd8ee84bcbc51c3777c87a6625248af)

Transaction details, including the linked order, subscription, and customer.

### Managing subscriptions

Open `creem subscriptions`, select a subscription, and use the command bar to cancel, pause, or resume it:

![](https://mintcdn.com/creem/AyO8MlU1wRswI8si/images/cli/subscriptions.png?fit=max\&auto=format\&n=AyO8MlU1wRswI8si\&q=85\&s=055c4379b082cbba4529934990f862f4)

Subscription details with actions available from the command bar.

## Scriptable commands

Create checkout links, issue refunds, manage customer credits and licenses, invite affiliates, and set up revenue splits with terminal commands. Use the shared [command reference](/code/cli#command-reference) and append `--help` to discover flags.

```sh theme={null}
creem products create --name Free --description 'Free download' --price 0 --currency USD --billing-type onetime
creem checkouts create --product prod_123 --customer-email person@example.com
creem affiliates list
creem splits list
creem stats summary --currency USD
```

For complex bodies, use `--data @request.json` with camelCase fields. Use `--json` for machine-readable results or `--all --output ndjson` to export every list item. See [request bodies and pagination](/code/cli#request-bodies).

## Environments and errors

The API key determines test/live mode. `CREEM_API_KEY` takes precedence over local login and is not saved. A conflicting `--environment` fails before an API call. Local credentials use a protected configuration file; `creem logout` removes the stored key.

Errors explain the problem, a repair step, and the trace ID when provided by the API. Interactive destructive actions show TEST or LIVE before confirmation; scripts and JSON output require `--yes`. Check write outcomes before retrying, because the CLI never retries writes automatically.

See the [CLI reference](/code/cli) for authentication, configuration, pagination, and guidance on upgrading existing scripts.

---

