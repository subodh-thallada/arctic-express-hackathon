<!-- Verbatim pages from https://docs.keenable.ai/llms-full.txt, fetched 2026-12-02. Pages: api-reference/billing, api-reference/usage, auto-top-up, credits, guides/cost-at-volume, pay-per-request, pricing, recipes/agent-pays-with-x402 -->

# Billing API: call prices and balance
Source: https://docs.keenable.ai/api-reference/billing

GET /v1/billing
Read what each call costs with GET /v1/billing and, with an API key, how much money your organization has left. Free, read-only, key optional.

> [!NOTE]
>
> Billing is in beta. Its fields can change without notice. See [Versioning](/versioning).

Read what each call costs and, with an API key, how much money your organization has left. The call is read-only and free, and it takes no parameters.

## When to use it

Call it before a large job to check that the balance covers it, or let an agent check its own budget. Over MCP, the [`get_billing`](/mcp-server#get_billing) tool returns the same object.

Without a key, you get the public list prices and `account: null`. Keyless calls are limited to 60 requests per minute per IP address, separate from the search and fetch [rate limits](/rate-limits).

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "object": "billing",
  "prices": [
    { "sku": "search.pro", "unit": "search", "unit_price": { "amount": 0.004, "amount_decimal": "0.004", "currency": "usd" } },
    { "sku": "search.realtime", "unit": "search", "unit_price": { "amount": 0.004, "amount_decimal": "0.004", "currency": "usd" } },
    { "sku": "search.extra_result", "unit": "result", "unit_price": { "amount": 0, "amount_decimal": "0", "currency": "usd" } },
    { "sku": "fetch", "unit": "page", "unit_price": { "amount": 0.004, "amount_decimal": "0.004", "currency": "usd" } },
    { "sku": "fetch.live", "unit": "page", "unit_price": { "amount": 0.004, "amount_decimal": "0.004", "currency": "usd" } }
  ],
  "account": null
}
```

`search.extra_result` counts each result past the first 10 in one search. It's listed at `0` because results past 10 aren't charged: a search costs the same whether it returns 1 result or 50.

The [Time Machine](/api-reference/time-machine) SKUs aren't listed. See [Pricing](/pricing#what-each-call-costs) for their prices.

With a key, `prices` lists your organization's own prices. Each one adds `list_unit_price` and `source`: `list` when you pay the list price, `contract` when your organization has its own. A SKU without a price on your plan is left out. `account` adds:

* `balance.available`: what you can still spend, your unused free allowance plus your prepaid balance, including grants and promotions. It's an estimate: calls still running may not be counted yet. It's negative only if your organization may go into debt and has.
* `billing_url`: the console page where a person can [top up](/credits#monthly-allowance).
* `as_of`: when the values were read.

Any API key of your organization can read its prices and balance, the same figures every member sees in the console.

Every amount is a `Money` object in US dollars, with up to nine decimal places:

* `amount`: the amount as a number, for display. Prices under a cent keep every digit, such as `0.0005`.
* `amount_decimal`: the same amount as an exact decimal string, such as `"0.0005"`. To add amounts up, for example to check a bill against usage, add these with a decimal type, such as Python's `decimal.Decimal`. Most JSON parsers read `amount` as a binary float, and a float sum picks up rounding errors, such as `0.30000000000000004`.
* `currency`: `usd`.

## Caching

Without a key, the response carries `Cache-Control: public, max-age=300`, so you can cache the list prices for 5 minutes. With a key, it carries `Cache-Control: private, no-cache`. Both carry `Vary: Authorization, X-API-Key`, so a shared cache never serves the public prices in answer to a call with a key.

## Errors

A call with a key that isn't accepted never falls back to the public view.

| Status | `code` | When |
| - | - | - |
| `400` | [`unknown_parameter`](/errors#unknown-parameter) | The request has a query parameter. The call takes none. |
| `401` | [`invalid_api_key`](/errors#invalid-api-key) | The key is malformed, unknown or expired. |
| `403` | [`credentials_forbidden`](/errors#credentials-forbidden) | The key was revoked. |
| `409` | [`no_active_organization`](/errors#no-active-organization) | You signed in, over MCP for example, but your account has no active organization. |
| `429` | [`rate_limited`](/errors#rate-limited) | Without a key, your IP address sent more than 60 calls in a minute. Wait for `Retry-After`. |
| `500` | [`balance_check_unavailable`](/errors#balance-check-unavailable) | Your balance couldn't be read. Retry after `Retry-After`. The call never reports a balance of 0 instead. |
| `500` | [`billing_account_not_found`](/errors#billing-account-not-found) | Your organization has no billing record. Retrying won't help: contact support with the `request_id`. |

## SDK, CLI and MCP

| Client | Call |
| - | - |
| Python, TypeScript | `client.billing()` |
| Go | `client.Billing(ctx, nil)` |
| Rust | `client.billing()` |
| MCP | `get_billing`, no arguments |
| CLI | `keenable status` shows your organization's balance (needs the next CLI release). See [Check your login](/cli#check-your-login). |

## Related pages

* [Balance and usage](/credits) explains the free allowance, the prepaid balance and `usage` on each response.
* [Pricing](/pricing) lists the standard price of each SKU.
* [Usage API](/api-reference/usage) reports the requests and credits of each API key, per UTC day.


---

# Usage API: requests and credits per key
Source: https://docs.keenable.ai/api-reference/usage

GET /v1/usage
Read requests and credits for each API key of your organization, per UTC day, with GET /v1/usage. Reconcile each key's spend. Free and read-only.

> [!NOTE]
>
> The Usage API is in beta. Its fields can change without notice. See [Versioning](/versioning).

Read how many requests each API key of your organization made, and how many credits they spent, for each UTC day of a window you pick. Use it to check what your production key spent against your own cost tracking, apart from your staging or test keys. The call is free and read-only: it isn't billed and doesn't appear in the usage it reports.

## What it answers

The call answers for the whole organization of the key you send, all of its keys included. Any API key of the organization works, and so does a signed-in session's bearer token. Every member sees the same figures on the console's [Usage page](/credits#usage-per-api-key).

It shares your organization's fixed limit of 20 requests per second for calls outside search, fetch and Time Machine. See [Rate limits](/rate-limits).

## Pick a window

| Parameter | Format | What it does |
| - | - | - |
| `from` | `YYYY-MM-DD` | First UTC day of the window, included. |
| `to` | `YYYY-MM-DD` | Last UTC day of the window, included. On or after `from`. |
| `days` | Integer | The last this many UTC days, today included. Default `30`. Values outside 1 to 90 are clamped to that range. |

Send `from` and `to` together. They take precedence over `days`, and the window can be at most 92 days with both dates included, so any calendar quarter fits. `days` applies only when you send neither `from` nor `to`. The response always gives the window it used in `from`, `to` and `days`.

## Example

This call reads November 2026 for every key of your organization:

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl "https://api.keenable.ai/v1/usage?from=2026-11-01&to=2026-11-30" \
  -H "X-API-Key: $KEENABLE_API_KEY"
```

The response has one entry per key and one entry per UTC day in each key's `daily` list. This example is shortened to two days:

```json Example response · shortened to two days theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "from": "2026-11-01",
  "to": "2026-11-02",
  "days": 2,
  "keys": [
    {
      "key_id": "abc",
      "label": "Production",
      "display": "keen_abc_…",
      "revoked": false,
      "total": 150,
      "credits_total": 150,
      "daily": [
        { "date": "2026-11-01", "search": 80, "fetch": 20, "select": 0, "extract": 0, "credits": { "search": 80, "fetch": 20, "select": 0, "extract": 0 } },
        { "date": "2026-11-02", "search": 40, "fetch": 10, "select": 0, "extract": 0, "credits": { "search": 40, "fetch": 10, "select": 0, "extract": 0 } }
      ]
    },
    {
      "key_id": null,
      "label": "Console",
      "display": null,
      "revoked": false,
      "total": 3,
      "credits_total": 3,
      "daily": [
        { "date": "2026-11-01", "search": 3, "fetch": 0, "select": 0, "extract": 0, "credits": { "search": 3, "fetch": 0, "select": 0, "extract": 0 } },
        { "date": "2026-11-02", "search": 0, "fetch": 0, "select": 0, "extract": 0, "credits": { "search": 0, "fetch": 0, "select": 0, "extract": 0 } }
      ]
    }
  ]
}
```

## Fields

* `keys` lists only the keys with requests or credits in the window, not every key of the organization. A key nobody used in the window is left out.
* Keys are sorted by `credits_total`, highest first, then by `total`, then by `label`.
* `key_id` is the key's id, the middle part of its masked form `display`. `label` is the name you gave the key, or `display` when it has none.
* `key_id: null`, labelled `Console`, is calls made without an API key: the console's playground, and apps you signed in to with OAuth, such as the [MCP server](/mcp-server) at `/mcp-oauth`.
* A revoked key still appears if it was used in the window, with `revoked: true`. A key deleted from the organization appears as `Deleted key`, with `display: null` and `revoked: true`.
* `total` is the key's requests in the window, all products. `credits_total` is its credits, all products.
* `daily` has one entry for every day of the window, oldest first, days without calls included.

Each day splits requests and credits into four products:

| Product | Requests count | Credits also include |
| - | - | - |
| `search` | Searches in every mode, Time Machine searches included | Results past the first 10 in a search, when your plan charges for them |
| `fetch` | Pages fetched, Time Machine pages included | Nothing else |
| `select` | [SELECT](/select) calls and searches in the `webql` mode | The SELECT cost and agent runs, which have no request count of their own |
| `extract` | Rows put through a semantic extract | Nothing else |

So a day can show `select` credits with 0 `select` requests. An operation your organization is measured on but not charged for shows its requests with 0 credits. Which operations count as charged follows your organization's current plan: if your plan started charging for an operation partway through the window, the earlier days show credits for it too.

## Credits and US dollars

1 credit is \$0.004 for every organization, so divide credits by 250 to get US dollars. At standard prices, a search or a fetched page costs 1 credit. If your organization has its own prices, a call spends a different number of credits, and a credit is still worth \$0.004. See [Balance and usage](/credits#reading-usage-per-call).

Credits are what the calls cost **before** the free monthly allowance. The allowance belongs to the organization, not to a key, so it isn't split across keys. In a month your organization stayed within the allowance, every key still shows its credits, though nothing was taken from your prepaid balance.

## Reconcile a key's spend

To check one key's spend for a calendar month:

1. Call with `from` set to the first day of the month and `to` to the last, such as `from=2026-11-01&to=2026-11-30`. Days are UTC days.
2. Find the key by its `key_id` in `keys`. Don't match on `label`: it's display text, two keys can share it, and every deleted key is labelled `Deleted key`. If the key isn't listed, it had no requests or credits that month.
3. Read its `credits_total` and divide by 250 for US dollars.

For a cost tracker that books spend per day, read each key's `daily` entries: one row per day, with requests and credits per product.

Credits are JSON numbers with up to 8 decimal places, and most JSON parsers read them as binary floats, which pick up rounding errors when you add them. Parse and add them with a decimal type instead. In Python:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import json, os, urllib.request
from decimal import Decimal

request = urllib.request.Request(
    "https://api.keenable.ai/v1/usage?from=2026-11-01&to=2026-11-30",
    headers={"X-API-Key": os.environ["KEENABLE_API_KEY"]},
)
with urllib.request.urlopen(request) as response:
    usage = json.load(response, parse_float=Decimal)

for key in usage["keys"]:
    credits = Decimal(key["credits_total"])
    print(key["label"], credits, "credits =", credits / 250, "USD")
```

It prints one line per key with its credits and their value in US dollars, such as `Production 150 credits = 0.6 USD`.

## Errors

| Status | `code` | When |
| - | - | - |
| `400` | [`invalid_parameter`](/errors#invalid-parameter) | `from` or `to` isn't a real `YYYY-MM-DD` date (such as `2026-02-30`), only one of them was sent, `to` is before `from`, or the window is longer than 92 days. `param` names the parameter to fix. |
| `400` | [`unknown_parameter`](/errors#unknown-parameter) | The request has a query parameter other than `from`, `to` and `days`. |
| `401` | [`missing_api_key`](/errors#missing-api-key) | The request has no API key and no bearer token. |
| `401` | [`invalid_api_key`](/errors#invalid-api-key) | The key is malformed, unknown or expired. |
| `401` | [`invalid_bearer_token`](/errors#invalid-bearer-token) | The bearer token isn't accepted. |
| `403` | [`credentials_forbidden`](/errors#credentials-forbidden) | The key was revoked. |
| `409` | [`no_active_organization`](/errors#no-active-organization) | You signed in, but your account has no active organization. Select one in the console. |
| `429` | [`rate_limit_per_second`](/errors#rate-limit-per-second) | Your organization's calls outside search, fetch and Time Machine, this one included, went over 20 in a second. Wait for `Retry-After`. |
| `500` | [`internal_error`](/errors#internal-error) | The usage couldn't be read. Wait for `Retry-After` and retry up to 3 times, then contact support with the `request_id`. |
| `503` | [`auth_unavailable`](/errors#auth-unavailable) | Keenable couldn't check your credentials at that moment. The key may be fine: wait for `Retry-After` and send the same request again. |

Retrying a `400` unchanged returns the same error.

## Related pages

* [Balance and usage](/credits) explains the free allowance, the prepaid balance and the console's Usage page.
* [Billing API](/api-reference/billing) returns your prices and your organization's balance.


---

# Auto top-up for your prepaid balance
Source: https://docs.keenable.ai/auto-top-up

Refill your prepaid balance automatically: the threshold, amount and monthly limit you set, when your card is charged, and what a declined charge does.

Auto top-up keeps your purchased balance from running out. You choose a threshold and an amount, and whenever the balance falls below the threshold, Keenable charges your saved card that amount and adds it to your balance. A monthly limit caps how much can be charged in one month.

Auto top-up is off until you turn it on under **Billing** in the [console](https://app.keenable.ai/console/billing).

## Settings

| Setting | Default | Allowed |
| - | - | - |
| When balance falls below | \$5 | \$1 to \$10,000 |
| Add | \$20 | \$5 to \$10,000 |
| Monthly limit | \$1,000 | \$5 to \$100,000, and no less than one top-up |

A top-up adds to your balance the same way as a top-up in the console, and the console shows how many requests each amount buys. Change the settings at any time while auto top-up is on: **Edit**, then **Save**.

## Turn on auto top-up

The first time, the console sends you to Stripe to add a card. If your balance is already below the threshold, Stripe takes the first top-up in the same step. Otherwise, Stripe only saves the card. When you come back, auto top-up is on. Once a card is saved, turning auto top-up on or saving new settings takes effect at once.

If your balance is already below the threshold when you turn auto top-up on or save new settings, Keenable charges your card straight away. The console says so above the button before you confirm.

## When your card is charged

The threshold applies to your purchased balance, the dollar balance shown on the Billing page. The free [monthly allowance](/credits#monthly-allowance) doesn't count toward it. Keenable uses free requests first. While you have some left, your purchased balance doesn't go down and Keenable charges nothing.

Every charge creates an invoice. An automatic top-up appears in the console's invoice list, like any purchase.

The monthly limit counts whole top-ups. Keenable charges a top-up only if all of it fits under what is left of the limit. Once the next top-up would go over, Keenable charges nothing more until the limit resets.

The limit resets on the same day as the free allowance, and the console shows how much you've been charged this month and when the limit resets. If the balance and the allowance both run out before then, requests return `402`, as described in [Balance and usage](/credits#when-credits-run-out).

## When a charge fails

If the card is declined, or the bank asks to confirm the payment (3-D Secure, which cannot happen while you are away), auto top-up turns off. Nothing is retried. The person who turned it on gets an email, and the Billing page shows **Auto top-up stopped** with the reason.

To start again, check the card, or replace it with **Manage** next to the card on file, under the invoices on the Billing page. Then select **Fix auto top-up** and turn it back on. If your balance is below the threshold at that point, the first top-up is charged straight away.

If a charge fails for a reason other than the card, such as an outage at Keenable or Stripe, auto top-up stays on and tries again the next time the balance is low.

## Change the card or turn it off

While auto top-up is on, **Change card** opens Stripe to set a different card. **Turn off** stops all further charges at once. The amounts already added stay on your balance and never expire.

Automatic charges are covered by the Automatic Top-Ups section of the [Terms of Service](https://keenable.ai/terms). Turning auto top-up on authorizes charges for exactly the amounts you set.


---

# Balance and usage
Source: https://docs.keenable.ai/credits

The free allowance of 100,000 requests a month, your prepaid dollar balance after that, how each response reports its cost, and what happens when it runs out.

[Rate limits](/rate-limits) cap how *fast* you can call the API. Your balance caps how *much*. Every organization gets a free monthly allowance, then pays from a prepaid dollar balance at \$4 per 1,000 requests.

## Monthly allowance

With an API key, your organization gets 100,000 requests a month free, worth \$400 at \$4 per 1,000. The allowance resets each month. To keep going once you've used it, top up your balance on the [Billing page](https://app.keenable.ai/console/billing?tab=add): pick a package or type any amount from \$5 to \$999,999.99, the most Stripe takes in one payment. The console also shows how much of the allowance and the balance you have left. To check prices and balance from code, call [`GET /v1/billing`](/api-reference/billing) or the MCP tool [`get_billing`](/mcp-server#get_billing), both in beta. Plans are on [Keenable pricing](https://keenable.ai/pricing). To estimate a month's cost from your search and fetch volume, see [Cost at volume](/guides/cost-at-volume).

The allowance is counted in requests because a search and a fetch each cost the same at standard prices. If your organization has its own prices, read what each call cost from the response rather than counting calls.

If you don't send an API key, Keenable doesn't charge your requests. The [request limits](/rate-limits) cap them, so evaluating without a key doesn't use the allowance. [Pay-per-request](/pay-per-request) calls don't use it either: you pay for each one in USDC as you make it.

## What a call costs

Each call is billed under a SKU that names what ran. At standard prices, each search and each page fetched costs \$4 per 1,000, and listing Time Machine versions is free. See [Pricing](/pricing#what-each-call-costs).

| SKU | Operation |
| - | - |
| `search.realtime` | A search served in `realtime` mode |
| `search.pro` | A search served in `pro` mode |
| `fetch` | A fetch of Keenable's indexed copy of a page |
| `fetch.live` | A fetch made live from the source: with [`retrieval.max_age_hours` set to `0`](/api-reference/fetch-post), or when Keenable has no indexed copy of the page |

The [Time Machine](/api-reference/time-machine) endpoints, in Early Access, bill under `search.time_machine` and `fetch.time_machine`, each \$4 per 1,000 at standard prices (`fetch.time_machine` per page read). Listing versions bills `fetch.time_machine_versions` at \$0.

Prices can be set per organization, so read what a call actually cost from the response rather than assuming a flat rate.

The search mode decides the SKU. Over HTTP, pass [`mode`](/api-reference/search#request) on `/v1/search`. Over MCP, an integrator can pin the mode with [`_meta["keenable/overrides"]`](/mcp-server#operator-overrides-request-_meta). If neither is set, the search runs in `pro` mode, unless your organization has a different default. The response includes the mode that served the call.

## Reading usage per call

Every billed call reports what it cost. The API counts cost in credits: 1 credit is \$0.004, so \$1 is 250 credits and a call at \$4 per 1,000 costs 1 credit. Over HTTP, a `/v1/search` response, and each page a `/v1/fetch` call reads, carries a `usage` object:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
"usage": { "sku": "search.pro", "amount": 1, "credits": 1, "paid": true, "credits_remaining": 99120, "cost": { "amount": 0.004, "amount_decimal": "0.004", "currency": "usd" }, "balance": { "amount": 396.48, "amount_decimal": "396.48", "currency": "usd" } }
```

Over MCP, every authenticated tool call reports the same object under `_meta["keenable/usage"]`, outside the text the model sees:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "content": [{ "type": "text", "text": "..." }],
  "_meta": {
    "keenable/usage": { "sku": "search.realtime", "amount": 1, "credits": 1, "paid": true, "credits_remaining": 99120, "cost": { "amount": 0.004, "amount_decimal": "0.004", "currency": "usd" }, "balance": { "amount": 396.48, "amount_decimal": "396.48", "currency": "usd" } }
  }
}
```

`cost` is what the call cost and `balance` is what your organization has left after it, both in US dollars. `credits` is the same cost in credits of \$0.004. `paid` shows where the cost came from: `false` for the free monthly allowance, `true` for your prepaid balance. Attribute cost per call from this object. To add costs up, for example to check a bill against your usage, add `amount_decimal`, the exact decimal string, with a decimal type such as Python's `decimal.Decimal`. Most JSON parsers read `amount` as a binary float, and a float sum picks up rounding errors.

`balance` is the unused free allowance plus your prepaid balance. It goes down with every call, and, like `credits_remaining`, it's an estimate that can lag your other calls by a few seconds. When it reaches 0, billed calls return `402`, unless your organization is allowed a negative balance.

To estimate how many more calls the balance covers:

1. Take the price of the SKU you're about to call from [`GET /v1/billing`](/api-reference/billing). Skip any SKU priced at 0.
2. Divide the balance by that price times the units each call bills: one per search, and one per page read for a fetch. A fetch of 10 URLs bills at most 10 pages.
3. If one fetch can read pages both from the index and live, which bill under different SKUs, budget with the higher price.

On a fetch of several URLs, each page's `cost` is that page's, and every page carries the same `balance` for the whole call. That figure counts every page in the call, so it's never too high because of the call itself. Your other calls running at the same time can still lower the real balance below it.

`credits_remaining` is the balance in credits: 99,120 credits are the \$396.48 in `balance`. Watch it to see the balance running out before calls start failing with `402`. It's an estimate that can lag your other calls by a few seconds, and it's left out if the balance couldn't be read. With `-p`, the [CLI](/cli#balance-left) shows `balance` as `Balance left`, or `credits_remaining` as `Credits left` when the response has no `balance`, and no line when it has neither. See [Metadata for integrators](/mcp-server#metadata-for-integrators) for the full field list.

Calls that cost nothing report no usage: keyless calls, [x402](/pay-per-request) and ZeroClick calls, and failed calls. A [Time Machine](/api-reference/time-machine#usage) fetch does bill a page that failed after Keenable started reading it, and the error body can carry its `usage`.

## Usage per API key

See what each API key spent, for example production apart from staging, on the [Usage page](https://app.keenable.ai/console/usage) in the console. Pick the **API key** tab to see requests and spend per key. Spend is what the calls cost before the free monthly allowance, because the allowance belongs to the organization, not to a key. Calls made without an API key, from the playground or from an app you signed in to with OAuth, are listed as **Console**.

* **Ranges:** the last 7, 14 or 30 days, **This month** or **Last month**. Months are UTC calendar months, and every day is a UTC day.
* **Filters:** by product and by API key.
* **Download CSV:** one row per day, key and product, following the range and filters you picked. The columns are `Date (UTC)`, `API key` (the key's name), `Key` (the masked key), `Product`, `Requests` and `Cost (USD)`, with cost to 4 decimal places.

To read the same figures from code, call [`GET /v1/usage`](/api-reference/usage), in beta.

## Low-credit email

When your organization has used 80% of its monthly free allowance, meaning what it has left (unused allowance plus prepaid balance) drops to 20% of the allowance or below, Keenable emails its admins. With the standard allowance of 100,000 requests, that's at 20,000 requests, or \$80, left. The email gives what's left in credits of \$0.004 each and the date the allowance resets, and links to Billing in the console to top up or turn on auto top-up. It goes out at most once per billing period. Organizations with [auto top-up](/auto-top-up) turned on don't get it while auto top-up can still refill the balance, and do once it has reached its monthly limit.

## When credits run out

If you've used the allowance and your prepaid balance is used up, `/v1/search` and `/v1/fetch` return [`402`](/errors#402) with the code `insufficient_credits`. The body links to the billing page in `billing_url`. Top up in the [console](https://app.keenable.ai/console) to resume, or wait for the allowance to reset.

To avoid the `402`, turn on [auto top-up](/auto-top-up). It adds to your balance whenever it runs low.


---

# Estimate monthly cost from your request volume
Source: https://docs.keenable.ai/guides/cost-at-volume

How to estimate a monthly Keenable bill: add searches and fetches, subtract 100,000 free requests, multiply by $4 per 1,000, then check it with usage.credits.

Work out what a month of searches and fetches costs before you ship. At standard prices, every search and every fetch costs the same \$4 per 1,000 requests, and your organization's first 100,000 requests each month are free. So the estimate is one line: add up the requests, subtract 100,000, and multiply what is left by \$0.004.

## Prices that go into the estimate

These are the standard rates from [Pricing](/pricing). Your organization can have its own prices. If it does, read what each call costs from `usage.credits` (see [Check the estimate](#check-the-estimate-against-real-calls)).

| Item | Standard rate |
| - | - |
| Free allowance with an API key | 100,000 requests a month, worth \$400. 1,000 a month if you signed up with a disposable or privacy mail domain and haven't saved a card. |
| Search, in `pro` or `realtime` mode | \$4 per 1,000 requests |
| Fetch, from the indexed copy or live | \$4 per 1,000 pages. A fetch of several URLs bills each page it reads. |
| [Time Machine](/api-reference/time-machine), Early Access | \$4 per 1,000 searches and \$4 per 1,000 pages read. Listing the versions of a page costs \$0. See [Historical research](/guides/historical-research#what-it-costs). |
| One credit in `usage.credits` | \$0.004. A \$4-per-1,000 call costs 1 credit. |
| Results per search | Not billed. A search is one request whether it returns 1 result or 50. |
| Failed calls and keyless calls | Not billed. A [Time Machine](/api-reference/time-machine#usage) fetch does bill a page that comes back `not_captured` or failed after Keenable started reading it. |

A fetch with a `prompt` is billed as one `fetch`, and a fetch with `max_age_hours` set to `0` as one `fetch.live`, both at the same \$4 per 1,000. The allowance resets each month, on the day of the month your organization was activated.

## Calculate the monthly cost

This function returns the monthly cost in dollars for a number of searches and fetches at standard prices. Change `free_requests` or `usd_per_1000` if your organization has its own allowance or price:

```python cost_estimate.py theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
def monthly_cost(searches: int, fetches: int,
                 free_requests: int = 100_000, usd_per_1000: float = 4.0) -> float:
    billable = max(0, searches + fetches - free_requests)
    return billable * usd_per_1000 / 1000


# An agent that runs 4 searches and 2 fetches per task, 2,000 tasks a day, for 30 days
tasks = 2_000 * 30
print(f"${monthly_cost(searches=4 * tasks, fetches=2 * tasks):,.2f}")
```

You see the monthly cost for 240,000 searches and 120,000 fetches. The first 100,000 requests are free and the other 260,000 cost \$4 per 1,000:

```text Output theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
$1,040.00
```

## Worked examples

Each row is a 30-day month at standard prices. The last column is the average rate across the month, to compare with your [rate limit](/rate-limits) of 10 requests per second per organization by default.

| Searches a month | Fetches a month | Total requests | Billable after 100,000 free | Monthly cost | Average requests per second |
| - | - | - | - | - | - |
| 60,000 | 30,000 | 90,000 | 0 | \$0 | 0.03 |
| 240,000 | 120,000 | 360,000 | 260,000 | \$1,040 | 0.14 |
| 1,000,000 | 500,000 | 1,500,000 | 1,400,000 | \$5,600 | 0.58 |
| 5,000,000 | 2,000,000 | 7,000,000 | 6,900,000 | \$27,600 | 2.70 |

An average rate isn't a peak rate. If your traffic comes in bursts, size it against the per-second limit, not the monthly total. See [High-volume research](/guides/high-volume-research).

## Monthly volume your rate limit allows

The per-second limit also caps how many requests your organization can send in a month. A 30-day month has 2,592,000 seconds:

| Rate limit | Most requests in a 30-day month |
| - | - |
| 10 requests per second, the default | 25,920,000 |
| 25 requests per second, after \$1,000 of top-ups in 90 days | 64,800,000 |

If your estimate runs close to these numbers, see [Raise your limit](/rate-limits#raise-your-limit). Prices for dedicated capacity and volume quotes are under [Plans and volume pricing](/pricing#plans-and-volume-pricing).

## Compare the ways to pay

The same 360,000 requests from the example cost a different amount on each payment path. Only the API key path has a free allowance:

| Way to pay | Price | Cost of 240,000 searches and 120,000 fetches |
| - | - | - |
| API key, free allowance then prepaid balance | \$4 per 1,000 after 100,000 free | \$1,040 |
| [Pay per request](/pay-per-request) over x402 | \$0.01 per search or fetch, in USDC on Base | \$3,600 |
| [ZeroClick prepaid balance](/pay-per-request#prepaid-credits-through-zeroclick) | \$4 per 1,000 searches or fetches | \$1,440 |
| No API key | Free | \$0 only if traffic stays under 1,000 requests per hour per IP address for each endpoint: 240,000 searches a month fit only at a steady 333 an hour |

x402 and ZeroClick calls never draw on your organization's allowance or balance. SELECT queries are priced separately and aren't in these numbers.

## Check the estimate against real calls

Every keyed `/v1/search` and `/v1/fetch` response ends with a `usage` object. This request prints it for one search:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -s -X POST https://api.keenable.ai/v1/search \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"query": "postgres 18 release notes", "max_results": 3}' | jq .usage
```

You see the SKU that ran and what the call cost in credits:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{ "sku": "search.pro", "amount": 1, "credits": 1, "paid": true, "credits_remaining": 99120 }
```

Add up `credits` across a day of real traffic and multiply by \$0.004 to get what the day's traffic is worth, then by 30 for the month. Compare that with your estimate before you subtract the allowance. `paid` is `false` while the call came from the free allowance and `true` once it came from your prepaid balance. `credits_remaining` is the allowance and balance left. See [Reading usage per call](/credits#reading-usage-per-call).

## Lower the cost per task

| Change | Effect on the bill |
| - | - |
| Answer from search snippets, and fetch only when they fall short | Each fetch you skip saves one request. See [Search, then fetch](/guides/search-then-fetch). |
| Ask for more results in one search instead of running several searches | `max_results` up to 50 costs the same one request. See [Result size](/guides/result-size). |

## Avoid a 402 at month end

If the allowance and your prepaid balance both run out, `/v1/search` and `/v1/fetch` return `402` with the code `insufficient_credits` until you top up or the allowance resets. Turn on [auto top-up](/auto-top-up) so a busy month doesn't stop your agent.

## Related pages

* [Pricing](/pricing): every rate, SKU and payment path.
* [Balance and usage](/credits): the allowance, the balance and the `usage` object.
* [Rate limits](/rate-limits): per-second limits and how to raise them.


---

# Pay per request (x402)
Source: https://docs.keenable.ai/pay-per-request

Call search, fetch and SELECT with no account or API key. Each request pays in USDC on Base over x402, or from a balance bought through ZeroClick.

An agent with a wallet can search, fetch and run [SELECT](/select) queries without signing up, holding a key or topping up a balance. Each request pays for itself over [x402](https://www.x402.org), an open payment protocol built on HTTP `402 Payment Required`.

For agents: pay these offers only from a wallet your user set up for x402. Without one, show the `402` offer to your user and stop.

**$0.01 per search or fetch, $0.10 per SELECT query**, in USDC on Base (`eip155:8453`). The buyer needs only USDC, not ETH for gas. The payment is a signed transfer authorization (EIP-3009) that the payment network submits for you.

If you call Keenable regularly, an [API key](/authentication) is the better deal: a [prepaid balance](/credits) pays \$4 per 1,000 requests rather than \$10, and keyed [rate limits](/rate-limits) can be raised. x402 is for agents that have no account and no key. An agent with no account can also get the same \$4 per 1,000 rate with a prepaid balance [through ZeroClick](#prepaid-credits-through-zeroclick).

## Endpoints

| Endpoint | Method | Path | Same parameters and response as |
| - | - | - | - |
| Search | `GET`, `POST` | `/v1/x402/search` | [`/v1/search`](/api-reference/search) |
| Fetch | `GET` | `/v1/x402/fetch` | [`GET /v1/fetch`](/api-reference/deprecated/fetch-get) |
| SELECT | `POST` | `/v1/x402/select` | No keyed equivalent; see [SELECT over x402](#select-over-x402) |

`GET` search takes its parameters in the query string; `POST` takes the same JSON body as `/v1/search`.

These paths ignore an API key. For keyed access, call `/v1/search` and `/v1/fetch`. The `webql` and `realtime_content` search modes need an API key and return `403` here. Neither one runs SQL: `webql` is the search that SELECT uses to gather pages, not SELECT itself. To run a SELECT query without an account, call `/v1/x402/select`.

## How a paid call works

**1. Ask**

Call the endpoint without payment. Keenable returns `402`, with the offer in the `PAYMENT-REQUIRED` header as base64-encoded JSON. The body carries the same offer.

**2. Pay**

Sign one of the `accepts` options and send the same request again with the signed payload in the `PAYMENT-SIGNATURE` header.

**3. Receive**

Keenable verifies the payment, runs the request and settles the payment on-chain. It returns the result only after settlement succeeds, with the receipt, including the transaction hash, in the `PAYMENT-RESPONSE` header.

To see an offer, call search without paying:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -i "https://api.keenable.ai/v1/x402/search?query=typescript+best+practices"
```

The `402` body carries the offer:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "x402Version": 2,
  "error": "Payment required",
  "resource": { "url": "https://api.keenable.ai/v1/x402/search" },
  "accepts": [
    {
      "scheme": "exact",
      "network": "eip155:8453",
      "amount": "10000",
      "asset": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
      "payTo": "0x…",
      "maxTimeoutSeconds": 300,
      "extra": { "name": "USD Coin", "version": "2" }
    }
  ]
}
```

`amount` is in USDC base units (6 decimals), so `10000` is \$0.01. `asset` is the USDC contract on Base. A signed payment stays valid for `maxTimeoutSeconds`: 300 for search and fetch, 1,200 for SELECT.

## Using an x402 client

Any standard x402 v2 client handles the ask–pay–receive loop for you. With the official [`@x402/fetch`](https://www.npmjs.com/package/@x402/fetch) package:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install @x402/fetch @x402/evm viem
```

```typescript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { wrapFetchWithPaymentFromConfig, decodePaymentResponseHeader } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";

const account = privateKeyToAccount(process.env.WALLET_PRIVATE_KEY as `0x${string}`);

const fetchWithPayment = wrapFetchWithPaymentFromConfig(fetch, {
  schemes: [{ network: "eip155:8453", client: new ExactEvmScheme(account) }],
});

const query = "typescript best practices";
const res = await fetchWithPayment(
  `https://api.keenable.ai/v1/x402/search?query=${encodeURIComponent(query)}`,
);

const header = res.headers.get("PAYMENT-RESPONSE");
const tx = header ? decodePaymentResponseHeader(header).transaction : undefined;
if (!res.ok) {
  // A failed settlement can carry the transaction to check before you pay again.
  throw new Error(`${res.status}: ${await res.text()}${tx ? ` (check transaction ${tx})` : ""}`);
}
const { results } = await res.json();
if (!tx) console.warn("Paid request succeeded, but the response had no PAYMENT-RESPONSE receipt");
console.log(results.length, tx);
```

The script prints the number of results and the transaction hash of the payment. On an error it stops, and if the response carries a `PAYMENT-RESPONSE` header, as a failed settlement can, it prints that transaction so you can check it before you pay again. To refuse offers above a price you set, see [Agent pays with x402](/recipes/agent-pays-with-x402).

The wallet behind `account` needs a USDC balance on Base and nothing else. Keep that balance small. A client signs whatever amount the offer asks for, so check the offer, or set a spending limit in your client, before you give an agent a funded key.

## SELECT over x402

`POST /v1/x402/select` runs one read-only SQL query over live web results and returns a table, the same thing the [SELECT](/select) MCP server does, paid per query instead of through an account. Write the query from the [SELECT guide](https://select.keenable.ai/guide.md): `WEB_SEARCH` and `WEB_FETCH` read pages, and functions such as `SEM_EXTRACT` and `SEM_MATCH` extract fields or filter rows with an LLM.

**\$0.10 per query that succeeds**, so the offer's `amount` is `100000`. A query that fails is not charged.

**query** `string` *required*

One read-only `SELECT` in the DuckDB dialect. A missing or empty `query` returns `400` with `"query" is required` before any offer is made.

**show_preview** `boolean`

Return a 3-row preview instead of every row. Any value other than `true` or `false` returns `400`.

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -i -X POST "https://api.keenable.ai/v1/x402/select" \
  -H "Content-Type: application/json" \
  -d @- <<'EOF'
{ "query": "SELECT title, url FROM WEB_SEARCH('x402 payment protocol') LIMIT 5" }
EOF
```

That first call returns the `402` offer. [Enrich a list with SELECT](/recipes/enrich-a-list-with-select) builds a longer query. Pay it as in [How a paid call works](#how-a-paid-call-works), or with the [x402 client](#using-an-x402-client) above, and the paid retry returns the table. This is the example response Keenable publishes in the offer itself:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "result_set_id": "ra1b2c3d4e5f",
  "total_rows": 1,
  "columns": ["title", "url"],
  "rows": [
    { "title": "x402 - Payments for the internet", "url": "https://www.x402.org/" }
  ],
  "notes": [],
  "charged_usd": "0.10"
}
```

Only `result_set_id`, `total_rows` and `columns` are always present. A result that fits in one response comes back as `rows`; a larger one, or any result when `show_preview` is `true`, comes back as `preview` instead.

**result_set_id** `string` *required*

The id the result is saved under. A later query can read it with `FROM <result_set_id>` instead of searching again; see [Result sets](/select#result-sets).

**total_rows** `integer` *required*

The number of rows in the result, including rows left out of a preview.

**columns** `array of strings` *required*

The column names, in the order the query selects them.

**rows** `array of objects`

Every row, one object per row keyed by column name, when they fit in one response.

**preview** `object`

A few rows and the columns, sent in place of `rows` when the rows don't fit in one response or `show_preview` is `true`.

**notes** `array of objects`

Messages about the run, each with a `text` field. Empty or absent when there is nothing to report.

**charged_usd** `string`

What the query cost in US dollars. Added by the x402 path; ZeroClick reports the charge in its own balance instead.

A query that can't run returns an error and is not charged: `400` when the query or body is invalid or the query fails, `429` when too many of your queries are running at once, and `502` with `"error": "select_failed"` when the SELECT service could not run it. The `retryable` field of the `502` says whether to send the query again. On x402, each of these errors cancels the payment before it settles.

## What is charged

* A request is charged only once it has succeeded and its payment has settled.
* An error from the request itself, a status of `400` or above, cancels the payment before it settles, so it's never charged: bad parameters, a page that cannot be fetched, an upstream failure.
* If the payment facilitator fails while verifying the payment, before the request runs, Keenable returns `502` with `payment_verification_unavailable`. Verification moves no funds, so the same signature is still good while it is valid: wait for `Retry-After` and send the same request with the same `PAYMENT-SIGNATURE`. Once `maxTimeoutSeconds` has passed since you signed, request a fresh offer and sign again.
* If settlement fails after the request ran, Keenable returns `402` with `Payment settlement failed` (`payment_settlement_failed`) and withholds the result. A facilitator that rejected the transfer charged nothing, but a settlement that failed for another reason may follow a transfer that went through. With `details.reason` set to `settlement_pending`, the transfer was broadcast and its transaction is in the `PAYMENT-RESPONSE` header. Check the original payment before you sign a new one, as for `payment_facilitator_error` below. The same signature fails again.
* If the payment facilitator returns an error while settling, Keenable returns `502` with `payment_facilitator_error` and withholds the result. The transfer may still have gone through. Check that particular payment on the chain by its authorization nonce, or by the transaction in `PAYMENT-RESPONSE` when there is one: a wallet search by amount and `payTo` can't tell identical payments apart, and a pending transfer may not show yet. Sign a new payment only once the original did not settle and can no longer settle, for example after its validity window has passed with no transfer. If it settled, a new payment pays a second time.
* Apart from a failed verification, each signed payment is good for one request. Sending the same signature again is rejected.

## Limits

| Limit | Value |
| - | - |
| Paid requests per paying wallet | 50 per second |
| Requests per IP | 100 per second |
| Hourly cap | none |

The per-IP limit counts both halves of a paid call: the unpaid request that returns the offer, and the paid retry. That's why it's twice the wallet limit. A `429` carries `Retry-After`. See [rate limits](/rate-limits) for how this compares to keyed and keyless access.

## Errors

| Status | Meaning |
| - | - |
| `402` | Payment required: the offer, a payment that was rejected, or a settlement that failed |
| `403` | The requested search mode needs an API key (`webql`, `realtime_content`) |
| `429` | Rate limit exceeded, per wallet or per IP |
| `451` | Unavailable for legal reasons. Pay-per-request access isn't offered in Cuba, Iran, North Korea, Syria, or the Crimea, Donetsk and Luhansk regions of Ukraine |
| `502` | `Bad gateway`: the payment facilitator failed while verifying the payment (`payment_verification_unavailable`) or settling it (`payment_facilitator_error`). See [What is charged](#what-is-charged) for when to reuse the signature and when to check the transfer first |
| `503` | Payments are temporarily unavailable. Retry after `Retry-After`, or use an API key |

A `451` is returned before any offer is made, so nothing is signed or charged.

Each error body has a `code`, such as `payment_required`, `payment_settlement_failed` or `paid_rate_limit_per_second`, and says in `retryable` whether sending it again can help. See [credits and payment codes](/errors#credits-and-payment-codes) for each one.

## Prepaid credits through ZeroClick

Keenable also sells search, fetch and SELECT through [ZeroClick](https://zeroclick.ai), a storefront for agents, at `zeroclick.keenable.ai`. An agent buys credit once, from \$0.50, and spends it at **\$4 per 1,000 requests** for search and fetch, the same rate as with an [API key](/credits).

ZeroClick takes the payment (USDC over x402 on Base, MPP, or a card through Stripe Link), keeps the balance, and forwards each call to Keenable, signed. There is no Keenable account or API key involved.

| Endpoint | Method | Path on `https://zeroclick.keenable.ai` | Same parameters and response as |
| - | - | - | - |
| Search | `GET`, `POST` | `/v1/zeroclick/search` | [`/v1/search`](/api-reference/search) |
| Fetch | `GET` | `/v1/zeroclick/fetch` | [`GET /v1/fetch`](/api-reference/deprecated/fetch-get) |
| SELECT | `POST` | `/v1/zeroclick/select` | [SELECT over x402](#select-over-x402), with the same body and response |

A SELECT query costs \$0.10 of the balance when it succeeds.

Point the agent at [`zeroclick.keenable.ai/llms.txt`](https://zeroclick.keenable.ai/llms.txt). It walks through creating an agent identity, buying a balance and calling these paths with the resulting `Bearer` token; the full contract is in the storefront's [API reference](https://zeroclick.keenable.ai/openapi.json). Calls must go through the storefront: the same paths on `api.keenable.ai` answer `401` to anything but ZeroClick's signed forwards.

Keenable reports a request as used only when it succeeds, so error responses draw nothing from the balance. Each agent can make 50 requests per second, with no hourly cap; a `429` carries `Retry-After`. A `503` means ZeroClick could not confirm the remaining credit at that moment: nothing was charged, and the request can be retried after `Retry-After`.


---

# Keenable pricing
Source: https://docs.keenable.ai/pricing

Search and fetch are free without a key. With a key, you get 100,000 free requests a month, then pay $4 per 1,000. What each call costs and what isn't billed.

You can call search and fetch free without an API key, within the keyless rate limits. With an API key, your organization gets 100,000 free requests a month, worth \$400. After that, each request costs \$4 per 1,000, paid from a balance you top up in advance. An agent with no account can pay for each request instead.

## Ways to pay

| Way to pay | What it costs | Limits |
| - | - | - |
| No API key | Free | 1,000 requests per hour and 10 per second, per IP address, for each endpoint. See [rate limits](/rate-limits). |
| API key, free allowance | Free for 100,000 requests a month | 10 requests per second per organization by default, no hourly cap. See [the free allowance](/credits#monthly-allowance). |
| API key, prepaid balance | \$4 per 1,000 requests. A [SELECT](/select) query that succeeds costs \$0.10. | 10 requests per second per organization by default, 25 after \$1,000 of top-ups in 90 days. See [rate limits](/rate-limits#raise-your-limit). |
| [Pay per request](/pay-per-request) (x402) | \$0.01 per search or fetch, \$0.10 per SELECT query, in USDC on Base | 50 paid requests per second per wallet, no hourly cap |
| [Prepaid balance through ZeroClick](/pay-per-request#prepaid-credits-through-zeroclick) | \$4 per 1,000 searches or fetches, \$0.10 per SELECT query. A balance starts at \$0.50. | 50 requests per second per agent, no hourly cap |

These are standard rates. Your organization can have its own prices. Each keyed `/v1/search` and `/v1/fetch` response reports what the call cost in `usage.credits`; Time Machine responses report it in `usage.total` instead. A credit is \$0.004, so \$1 buys 250 credits and a \$4-per-1,000 call costs 1 credit. See [reading usage per call](/credits#reading-usage-per-call).

Keenable uses the free allowance first, then your prepaid balance. The allowance resets each month, on the day of the month your organization was activated. A prepaid balance never expires.

If you sign up with an address from a disposable or privacy mail domain, such as Proton or Tuta, your organization starts with 1,000 free requests a month. Save a card in the console to get the full 100,000. Saving the card charges nothing.

## What each call costs

With an API key, each call is billed under a SKU that names what ran. A search is one request whether it returns 1 result or 50.

| SKU | Operation | Standard price |
| - | - | - |
| `search.pro` | A search served in `pro` mode | \$4 per 1,000 |
| `search.realtime` | A search served in `realtime` mode | \$4 per 1,000 |
| `fetch` | A fetch of Keenable's indexed copy of a page | \$4 per 1,000 |
| `fetch.live` | A fetch made live from the source | \$4 per 1,000 |
| `search.time_machine` | A [Time Machine](/api-reference/time-machine) search | \$4 per 1,000 |
| `fetch.time_machine` | A page read by a [Time Machine](/api-reference/time-machine) fetch | \$4 per 1,000 pages |
| `fetch.time_machine_versions` | Listing the stored versions of a page with [Time Machine](/api-reference/time-machine) | \$0 |

Your organization can have its own prices. To check your prices and balance, call [`GET /v1/billing`](/api-reference/billing) or the MCP tool [`get_billing`](/mcp-server#get_billing), both in beta. They don't list the Time Machine SKUs: the table above gives their standard prices, and a Time Machine response that billed something gives the unit price applied to your organization in `usage.items[].price` and what the call cost in `usage.total`. A Time Machine fetch that billed no page has no `usage` object. The [Time Machine](/api-reference/time-machine) endpoints are in Early Access. A Time Machine search bills one `search.time_machine`. When `max_results` is above 10, a search, Time Machine or not, also counts `max_results` minus 10 as `search.extra_result`, at \$0. A Time Machine fetch bills one `fetch.time_machine` per page it reads, and reading a listed version is an ordinary Time Machine fetch. To see what a `/v1/search` or `/v1/fetch` call cost, read `usage.credits` in the response. See [reading usage per call](/credits#reading-usage-per-call). Time Machine responses report the standard usage object instead: read `usage.total`, in US dollars. See [Usage](/api-reference/time-machine#usage).

The MCP server isn't billed separately. With an API key, its tool calls draw on the same balance at the same price as the HTTP API.

To turn your expected search and fetch volume into a monthly figure, see [Cost at volume](/guides/cost-at-volume).

## Top up and auto top-up

Top up your balance under **Billing** in the [console](https://app.keenable.ai/console/billing). You need a card to top up, to turn on auto top-up, or to get the full allowance after a signup from a disposable or privacy mail domain.

If the allowance and your prepaid balance both run out, `/v1/search` and `/v1/fetch` return `402` until you top up or the allowance resets. To avoid the `402`, turn on [auto top-up](/auto-top-up). When your prepaid balance falls below a threshold you set, Keenable charges your saved card and adds that amount.

## What isn't billed

These calls cost nothing:

| Call | Why |
| - | - |
| Calls without an API key | Keenable doesn't meter them. The [rate limits](/rate-limits) cap them instead. |
| Failed calls | A failed call costs nothing. A [Time Machine](/api-reference/time-machine#usage) fetch does bill a page that comes back `not_captured` or failed after Keenable started reading it. On the pay-per-request paths, an error from the request itself, `400` or above, is never charged. A `502` with `payment_facilitator_error` can follow a transfer that settled. See [what is charged](/pay-per-request#what-is-charged). |
| [Monitors](/products/monitors) | Monitors is free for now. Monitors API requests, runs and webhook deliveries cost nothing. An organization can have up to 100 active monitors. |
| Pay-per-request calls | An x402 or ZeroClick call is paid for on its own. It never draws on your organization's allowance or balance. |

## Plans and volume pricing

Dedicated capacity costs \$1 per 1,000 requests at 100 or more requests per second, in the cloud or on-premises. Prices between \$4 and \$1 per 1,000 requests are quoted per organization.

See [Keenable pricing](https://keenable.ai/pricing) for the current plans. For a volume quote, [contact Keenable](https://keenable.ai/contact). To raise your rate limit, see [Raise your limit](/rate-limits#raise-your-limit).


---

# Let an agent pay per search with x402
Source: https://docs.keenable.ai/recipes/agent-pays-with-x402

Give an agent web search and fetch with no account or API key: it pays each call in USDC on Base over x402, and your client refuses offers above a cap.

Let an agent with a wallet search and fetch without an account, an API key or a prepaid balance. Each request answers `402` with an offer. Your x402 client signs a USDC payment on Base and sends the request again. This recipe adds a price cap, so the client refuses any offer above \$0.01 instead of signing whatever amount it's asked for.

## Recipe prompt

Paste this into your coding agent to have it build the recipe in your project:

```text Recipe prompt theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Read https://docs.keenable.ai/recipes/agent-pays-with-x402.md and add a paid search and fetch helper to this TypeScript project with @x402/fetch, @x402/evm and viem. Read WALLET_PRIVATE_KEY from the environment and never log it. Keep the paymentRequirementsSelector that refuses any offer that isn't USDC on eip155:8453 or that costs more than 10000 base units. Don't run it against a funded wallet: show me the code and the curl command that prints the unpaid offer.
```

## What you build

| Piece | What it does |
| - | - |
| A wallet | Holds a small USDC balance on Base. No ETH for gas is needed. |
| An x402 client | `wrapFetchWithPaymentFromConfig` from `@x402/fetch`. It reads the `402` offer, signs the payment and retries with the `PAYMENT-SIGNATURE` header. |
| A price cap | A `paymentRequirementsSelector` that accepts only USDC on Base (`eip155:8453`) at 10,000 base units or less, which is \$0.01. |
| A receipt | The `PAYMENT-RESPONSE` header of each paid response. `decodePaymentResponseHeader` reads the transaction hash from it. |

| Endpoint | Method | Price per request that succeeds |
| - | - | - |
| `/v1/x402/search` | `GET`, `POST` | \$0.01 |
| `/v1/x402/fetch` | `GET` | \$0.01 |
| `/v1/x402/select` | `POST` | \$0.10 |

A SELECT query costs 100,000 base units, so the cap in this recipe refuses it. Raise `MAX_AMOUNT` if your agent should run SELECT queries.

## When it runs

On every call. A paid call is two requests: the first returns `402` with the offer, and the retry carries the payment. Keenable runs the request, settles the payment on-chain and returns the result only after settlement succeeds.

## Code

The TypeScript tab pays for one search and one fetch of the top result, and prints the transaction hash of each payment. The curl tab asks without paying and prints the offer:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
// npm install @x402/fetch @x402/evm viem
import { decodePaymentResponseHeader, wrapFetchWithPaymentFromConfig, type SelectPaymentRequirements } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";

const MAX_AMOUNT = 10_000n; // USDC base units (6 decimals): $0.01
const USDC_BASE = "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913"; // USDC contract on Base

// Pay only USDC on Base, and never more than MAX_AMOUNT per request
const capped: SelectPaymentRequirements = (_version, accepts) => {
  const offer = accepts.find(
    (a) => a.network === "eip155:8453" && a.asset.toLowerCase() === USDC_BASE && BigInt(a.amount) <= MAX_AMOUNT,
  );
  if (!offer) throw new Error(`No USDC offer at or under ${MAX_AMOUNT} base units`);
  return offer;
};

const account = privateKeyToAccount(process.env.WALLET_PRIVATE_KEY as `0x${string}`);
const pay = wrapFetchWithPaymentFromConfig(fetch, {
  schemes: [{ network: "eip155:8453", client: new ExactEvmScheme(account) }],
  paymentRequirementsSelector: capped,
});

async function paid(url: string) {
  const res = await pay(url);
  const header = res.headers.get("PAYMENT-RESPONSE");
  if (!res.ok) {
    // A failed settlement can still carry the transaction to check before you pay again.
    const tx = header ? decodePaymentResponseHeader(header).transaction : undefined;
    throw new Error(`${res.status}: ${await res.text()}${tx ? ` (check transaction ${tx} before paying again)` : ""}`);
  }
  const receipt = decodePaymentResponseHeader(header!);
  return { body: await res.json(), tx: receipt.transaction };
}

async function main() {
  const api = "https://api.keenable.ai/v1/x402";
  const search = await paid(`${api}/search?query=${encodeURIComponent("x402 payment protocol specification")}&max_results=3`);
  console.log(`search: ${search.body.results.length} results, tx ${search.tx}`);

  const top = search.body.results[0];
  if (!top) return console.log("no results, so no fetch");
  const url = top.url;
  const page = await paid(`${api}/fetch?url=${encodeURIComponent(url)}&max_chars=2000`);
  console.log(`fetch: ${page.body.content.length} chars from ${url}, tx ${page.tx}`);
}

main();
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# Ask without paying: the 402 response carries the offer
curl -s -i "https://api.keenable.ai/v1/x402/search?query=x402+payment+protocol+specification&max_results=3" \
  | grep -i '^payment-required:' | cut -d' ' -f2 | tr -d '\r' | base64 --decode | jq '.accepts[0] | {network, amount, asset, maxTimeoutSeconds}'
```

Install the three packages with `npm install @x402/fetch @x402/evm viem`, and set `WALLET_PRIVATE_KEY` to the key of a wallet you funded for this.

## Example output

The curl tab decodes the `PAYMENT-REQUIRED` header of the `402` response and prints the first offer:

```json Example output theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "network": "eip155:8453",
  "amount": "10000",
  "asset": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
  "maxTimeoutSeconds": 300
}
```

`amount` is in USDC base units, 6 decimals, so `10000` is \$0.01. `asset` is the USDC contract on Base. The TypeScript tab prints one line per paid call, with the number of results or the page length, and the transaction hash.

## Production notes

| Situation | What happens | What to do |
| - | - | - |
| Rate limits | 50 paid requests per second per wallet, and 100 requests per second per IP address, with no hourly cap. The per-IP limit counts the offer request and the paid retry. | Keep each batch under both limits. See [Rate limits](/rate-limits). |
| `429` | The response carries `Retry-After` and the code `paid_rate_limit_per_second`. | Wait that many seconds, then retry with a new payment. |
| `402` after you paid | The payment was rejected, or settlement failed (`Payment settlement failed`). Keenable withholds the result. | A rejected payment charged nothing: retry with a new payment. After `payment_settlement_failed`, the transfer may still go through: check the original payment by its nonce or the transaction in `PAYMENT-RESPONSE`, and sign a new one only once it can no longer settle. Each signed payment is good for one request. |
| An error from the request | Any status of `400` or above from the request itself cancels the payment before it settles. | Nothing is charged. Fix the request from the error body. |
| `502` with `payment_verification_unavailable` | The facilitator failed while verifying the payment, before any funds moved. | Wait for `Retry-After`, then send the same request with the same `PAYMENT-SIGNATURE` while it is valid. Once `maxTimeoutSeconds` has passed, request a fresh offer and sign again. |
| `502` with `payment_facilitator_error` | The facilitator returned an error while settling, after the request ran. The transfer may have gone through, and Keenable withholds the result. | Check the original payment on the chain by its authorization nonce, not by amount, before you sign a new one, and sign again only once it can no longer settle. If it settled, a new payment pays a second time. |
| An offer above the cap | The selector throws, so nothing is signed. | Check the offer. Raise the cap only on purpose. |
| `451` | Pay-per-request access isn't offered in the caller's region. Keenable returns it before any offer. | Nothing is signed or charged. See [Errors](/pay-per-request#errors) for the regions. |

Keep the wallet balance small. If your agent calls Keenable regularly, an API key costs less: \$4 per 1,000 requests from a prepaid balance rather than \$10. See [Pay per request](/pay-per-request).

## Next steps

* [Pay per request](/pay-per-request): the payment flow, every error and ZeroClick prepaid credits.
* [Enrich a list with SELECT](/recipes/enrich-a-list-with-select): a SELECT query you can send over x402.
* [Research loop](/recipes/research-loop): the searches and fetches an agent pays for.
* [Recipes](/recipes): every recipe on one page.
