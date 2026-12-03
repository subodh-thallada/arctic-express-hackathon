<!-- Verbatim pages from https://docs.keenable.ai/llms-full.txt, fetched 2026-12-02. Pages: api-reference/search, best-practices, guides/choose-a-search-mode, guides/filter-by-date, guides/filter-by-domain, guides/result-size, guides/search-operators, products/search -->

# Search API reference
Source: https://docs.keenable.ai/api-reference/search

POST https://api.keenable.ai/v1/search
Search the web with POST /v1/search: ranked results with titles, URLs and snippets, filtered by site, excluded domains, publish date or index date.

Search the web and get back ranked results with titles, URLs and snippets.

The [API reference](/api-reference) covers the base URL, authentication and the limits both endpoints share.

Prefer the official SDKs (`pip install keenable`, `npm install keenable`, `cargo add keenable`, or the Go module). They read `KEENABLE_API_KEY` from the environment and return a citable `to_context()` block. For raw HTTP, use the curl tab.

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  // reads KEENABLE_API_KEY from the environment
  const client = new Keenable();
  const results = await client.search("post-training quantization LLM", {
    site: "arxiv.org",
    publishedAfter: "2026-01-01",
    maxResults: 2,
    snippetMaxLength: 200,
  });
  console.log(results.toContext());
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

# reads KEENABLE_API_KEY from the environment
client = Keenable()
results = client.search(
    "post-training quantization LLM",
    site="arxiv.org",
    published_after="2026-01-01",
    max_results=2,
    snippet_max_length=200,
)
print(results.to_context())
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

	snippetMaxLength := 200
	results, err := client.Search(context.Background(), "post-training quantization LLM",
		&keenable.SearchOptions{
			Site:             "arxiv.org",
			PublishedAfter:   "2026-01-01",
			MaxResults:       2,
			SnippetMaxLength: &snippetMaxLength,
		})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(results.ToContext(nil))
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, SearchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    // reads KEENABLE_API_KEY from the environment
    let client = Client::new()?;
    let results = client
        .search_with(
            "post-training quantization LLM",
            &SearchOptions {
                site: Some("arxiv.org".into()),
                published_after: Some("2026-01-01".into()),
                max_results: Some(2),
                snippet_max_length: Some(200),
                ..Default::default()
            },
        )
        .await?;
    println!("{}", results.to_context());
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -d '{
    "query": "post-training quantization LLM",
    "site": "arxiv.org",
    "published_after": "2026-01-01",
    "max_results": 2,
    "snippet_max_length": 200
  }'
```

```json 200 theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "query": "post-training quantization LLM",
  "mode": "pro",
  "results": [
    {
      "title": "Quantization of Large Models with Weight Outliers and Sparsity",
      "url": "https://arxiv.org/abs/2611.00286",
      "description": "",
      "snippet": "inference, it also incurs quantization error that impairs model performance. To compensate for quantization error, the present contribution decomposes the original trained weights into a",
      "published_at": "2026-10-30T00:00:00Z",
      "acquired_at": "2026-11-03T08:57:22Z"
    },
    {
      "title": "A Unified Hessian-Guided Framework for Post-Training Quantization",
      "url": "https://arxiv.org/abs/2610.40345",
      "description": "",
      "snippet": "the high computational cost of evaluating their downstream effects.\nIn this work, we derive a Hessian-guided approximation of the output change induced by joint weight and activation quantization.",
      "published_at": "2026-10-29T00:00:00Z",
      "acquired_at": "2026-10-30T06:48:50Z"
    }
  ]
}
```

## Without a key

`POST /v1/search/public` takes the same body and returns the same shape, with no API key:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST "https://api.keenable.ai/v1/search/public" \
  -H "X-Keenable-Title: My App" \
  -H "Content-Type: application/json" \
  -d '{ "query": "typescript best practices" }'
```

The public endpoint requires an `X-Keenable-Title` header with your application's name. If the header is missing, the API returns `400` with `Missing app identifier`. If you call without a key, Keenable limits requests per IP address and charges nothing. See [Authentication](/api-reference#authentication). The playground on this page calls the keyed endpoint. To try the keyless endpoint in a playground, open [Search without a key](/api-reference/search-public).

## Request

Send a JSON object with the header `Content-Type: application/json`. Only `query` is required. A parameter that isn't listed here returns `400` with `Unknown parameter(s)` and the list of supported parameters. When the name is close to a supported one, the error says which one you meant. See [400 Invalid request parameters](/errors#400-invalid-request).

`GET /v1/search` and `GET /v1/search/public` take the same parameters in the query string and return the same response. A long `exclude_domains` list needs `POST`. See [GET requests](#get-requests).

**query** `string` *required*

What to search for. The index is semantic, so describe the page you want in plain language (`blog post comparing React and Vue performance`) rather than stacking keywords.

The query also takes operators: a quoted phrase for exact wording, `site:` for one or more sites, and `-` to leave out a word, a phrase or a site. See [Search operators](#search-operators).

If `query` is missing, empty or only whitespace, the API returns `400` with `"query" is required` and code `missing_parameter`. If it isn't a string, the message is `"query": must be a string`, code `invalid_parameter`. A `GET` request that repeats `query` gets `"query": must be one string, but a list was sent; send it only once`.

A query that is too long returns `400` with code `invalid_parameter` and `param` set to `query`. Its `message` is the search engine's own text and contains `query is too long`. Match on `code` and `param`, not on the text. A query of only operators also returns `400`; see [Search operators](#search-operators).

**mode** `string` (default: pro)

How hard to search. Each mode is billed as its own SKU. See [Balance and usage](/credits#what-a-call-costs).

* `pro`: deeper retrieval and the best ranking. Billed as `search.pro`.
* `realtime`: the fastest response, for latency-sensitive agent loops. Billed as `search.realtime`.

Any other value returns `400` with `"mode": is not a supported search mode; use "pro" or "realtime"`.

Without `mode`, the search runs in `pro`, unless Keenable set a different default mode for your organization. Calls without a key always default to `pro`. The SDKs leave `mode` out when you don't set one, so the same default applies. Earlier SDK releases send `pro` instead.

**site** `string`

Return results from one site only. Subdomains are included (`python.org` also matches `docs.python.org`), a leading `www.` is ignored, and a path narrows further (`github.com/microsoft`).

To search several sites in one request, put `site:` operators in `query` instead. See [Search operators](#search-operators). To leave sites out, use `exclude_domains`.

A value that isn't a string returns `400` with `"site": must be a string`. An empty string or `null` counts as not sent. If the search engine can't use the value, the API returns `400` with code `invalid_parameter`, `param` set to `site`, and a `message` in the form `Invalid site value "<value>": <reason>`. Without a key, some sites need an API key: a search with one of them in `site` returns `429` with code [`public_domain_requires_api_key`](/errors#public-domain-requires-api-key), and retrying without a key returns `429` again.

**exclude_domains** `array of strings`

Never return results from these hosts. Each entry is a host name such as `pinterest.com`, and it also excludes every subdomain. To exclude a whole public suffix, write it with a leading dot: `.gov`. Up to 1,000 distinct entries. An empty array or `null` is the same as leaving it out. Results from excluded hosts are dropped, so fewer than `max_results` can come back.

An entry Keenable can't read as a host, such as a path (`un.org/press`) or a wildcard on a host (`*.un.org`), returns `400` with `invalid_filter`. See [Exclude domains](#exclude-domains) for the clean-up rules, the limits and the error.

**published_after** `string`

Keep pages published at or after this point. This is the filter for recent results. If you set it, the results leave out pages with no known publish date. Takes a date, a timestamp or a relative delta such as `7d`; see [Date and time filters](#date-and-time-filters).

A value that isn't a string returns `400` with `"published_after": must be a string`. An empty string or `null` counts as not sent. If the search engine can't read the value, the API returns `400` with code `invalid_parameter` and a `message` in the form `Invalid published_after value "<value>": <reason>`, or `Invalid published_after: <reason>` when the search engine names no value. The reason says what is wrong. The same rules apply to `published_before`, `acquired_after` and `acquired_before`. See [Filter errors](#filter-errors).

**published_before** `string`

Keep pages published at or before this point. Same formats as `published_after`; combine the two for a window.

**acquired_after** `string`

Keep pages Keenable indexed at or after this point, whatever their publish date. Use it to find pages that are new to the index. Same formats as `published_after`.

**acquired_before** `string`

Keep pages Keenable indexed at or before this point. Same formats as `published_after`.

**query_time** `string`

Search the index as it stood at this moment: pages acquired after it are excluded. It sets no lower bound, so it isn't a recency filter. Use `published_after` for recent results.

Takes a timestamp, a date (a date resolves to `00:00:00` UTC, not to the end of the day), a Unix epoch as a string, or a relative delta such as `7d`, which means 7 days before the request time. Relative deltas in the other filters still count back from the request time. See [Point-in-time search](/mcp-server#point-in-time-search).

Keenable checks `query_time` itself and accepts exactly these forms:

* A relative delta `<N><unit>`, with `N` a whole number from 1 and no leading zero, and `unit` one of `min`, `h`, `d`, `w`, `mo` (30 days) or `y` (365 days).
* A date `YYYY-MM-DD`, optionally followed by `T` or a space and a time `HH:MM`, `HH:MM:SS` or `HH:MM:SS.sss`, then optionally `Z` or an offset such as `+02:00` or `+0200`. Without an offset, the time is UTC. The date must exist: `2026-02-30` is rejected.
* A Unix epoch of digits only: up to 10 digits are seconds, more are milliseconds.
* `now` in any case, or an empty string, which is the same as leaving `query_time` out.

Anything else, such as `30m` or `last week`, returns `400` with code `invalid_parameter` and `"query_time": expected an ISO 8601 datetime (e.g. "2026-09-20T00:00:00Z"), a YYYY-MM-DD date, a Unix epoch, or a relative offset such as "7d"`. A value that isn't a string returns `"query_time": must be a string`.

**max_results** `integer` (default: 10)

How many results to return, from `1` to `50`. Fewer come back if fewer pages match. A value outside that range returns `400` with `"max_results": must be an integer between 1 and 50`.

**snippet_max_length** `integer`

Cap on the characters of page text in each result's `snippet`, from `180` to `10000`. Without it, snippets often run to several thousand characters, so set it if you only need enough text to rank or cite. When `query` is a URL and Keenable fetches that page instead of searching (no `exclude_domains`), the snippet defaults to 4,000 characters. See [Size search results](/guides/result-size). A value outside that range returns `400` with `"snippet_max_length": must be an integer between 180 and 10000`.

**disable_cards** `boolean` (default: false)

Set to `true` to leave cards out of the results. A card is a result Keenable writes itself for queries such as prices, exchange rates or facts about a company, served at a URL like `https://cards.keenable.ai/w/<id>`. A card URL works for one day. With `disable_cards`, ordinary web pages take the place of cards, so you still get the same number of results.

**moderation** `string`

Remove unsafe results. One of `moderate` or `strict`. Results that a safety model judges unsafe at that level are removed, and `strict` removes more than `moderate`. Removed results are not replaced, so a query can return fewer than `max_results` results, or none. Leave it out, or send `null` or an empty string, for no moderation. An empty string counts as not sent.

Moderation works only with `mode` set to `pro` (the default) or `realtime`. In any other mode, the request returns `400` with code `invalid_parameter`. The same happens when `query` is a URL that is fetched as is (a URL query with a non-empty `exclude_domains` list is searched and can be filtered), and on Time Machine search. Any other value, including `off`, returns `400` with `"moderation": is not a supported moderation level; use "moderate" or "strict", or leave it out for no moderation`. A request that asks for moderation never comes back unfiltered: it is filtered or it fails.

`moderation` replaces `safety_mode`. If you send both, the request returns `400` with `"moderation": replaces "safety_mode"; send only "moderation"`. An empty `moderation` counts as not sent, so next to `safety_mode` it is ignored and `safety_mode` applies.

**safety_mode** `string` *deprecated* (default: off)

Deprecated: use `moderation`. `safety_mode` stops working on 1 March 2027. Until then it works as before: `moderate` and `strict` filter like `moderation`, and `off` or leaving it out returns unfiltered results. Any other value, including `null` and an empty string, returns `400` with code `invalid_parameter`. From 1 March 2027, any request that sends `safety_mode`, whatever its value, returns `400` with code `invalid_parameter` and `"safety_mode": was removed on 2027-03-01; send "moderation" instead ("moderate" or "strict", or leave it out for no moderation)`.

A request that sends `safety_mode`, even `off`, gets a [deprecation warning](#deprecation-warnings) in the response. To migrate, replace `"safety_mode": "moderate"` with `"moderation": "moderate"`, and `"safety_mode": "strict"` with `"moderation": "strict"`. For `"safety_mode": "off"`, leave `moderation` out.

**objective** `string`

What this search is for, in one to three plain sentences: what the query leaves out (who, where, when, which sources count) and what earlier searches found. Don't restate the question or include personal or confidential details. Use it for multi-step or ambiguous searches; omit it for simple lookups. At most 1,000 Unicode code points after trimming; an empty string counts as not sent.

In an ordinary search, Keenable ranks results by `query` and `objective` together, and logs `objective` (except for zero-data-retention organizations). A URL query without `exclude_domains` is fetched as is, so there is nothing to rank. Retrieval reads only `query`, so put the words that matter there. It doesn't change the price. A value over 1,000 code points after trimming returns `400` with `invalid_parameter`. A `GET` request takes it as a query parameter.

**session_id** `string`

Your own ID for grouping related requests, up to 128 characters. You can send it as the `X-Keenable-Session-Id` header instead. If you send both, the header wins.

## Response

A `200` returns the search and its ranked results. Fields marked **required** are always present; the others are left out when Keenable doesn't know them.

**query** `string` *required*

The query you sent, unchanged.

**mode** `string` *required*

The mode that served the request: `pro` or `realtime`. No response header names the mode. Read it here, or, on a call with a key, from `usage.sku` (`search.pro` or `search.realtime`). Calls without a key have no `usage`, so `mode` is the only place.

**results** `array of objects` *required*

The matching pages, best match first, at most `max_results` of them. Search is semantic and returns the closest pages it has even for an unusual query, so judge relevance from `title` and `snippet` rather than expecting an empty list.

**result fields**

**title** `string` *required*

The page title, for example `Quantization of Large Models with Weight Outliers and Sparsity`. Some pages, such as bare PDFs, have no title of their own. Their `title` is built from the URL's host and path, for example `example.com/files/report.pdf`.

**url** `string` *required*

The page's address. Cite it, or pass it to [Fetch](/api-reference/fetch-post) for the full page. A URL starting `https://cards.keenable.ai/w/` is a card (see `disable_cards`) and stops working after one day.

**snippet** `string`

Text from the page, chosen for the query, in markdown. It can start or end mid-sentence. Its length is capped by `snippet_max_length`.

**published_at** `string`

When the page was published, as an ISO 8601 timestamp in UTC such as `2026-10-30T00:00:00Z`. Left out when the publish date is unknown. Fetch returns `published_at` in the same format.

**acquired_at** `string`

When Keenable indexed the page, as an ISO 8601 timestamp in UTC such as `2026-11-03T08:57:22Z`. Use it to judge how fresh the `snippet` is.

**description** `string` *deprecated*

Always an empty string; read `snippet`. Kept so older clients don't break; see [Versioning and deprecation](/versioning).

**warning** `string`

Present if the request wasn't answered as a plain search. If `query` was a URL, Keenable fetched that page instead. A single `site:` term with a path, such as `site:example.com/docs`, counts as a URL. With `exclude_domains` set, Keenable searches a URL query like any other query, so the list applies to it. If `query` had only `site:` operators, Keenable searched for the site name.

**warnings** `array of objects`

Present if the request used something deprecated. The request was still served. Each entry names what to change. See [Deprecation warnings](#deprecation-warnings).

**warning fields**

**code** `string` *required*

The kind of warning. `deprecated_parameter` means the request sent a parameter that stops working on a set date.

**path** `string` *required*

A JSON pointer to the request parameter the warning is about, such as `/safety_mode`.

**message** `string` *required*

What to change and by when, such as `safety_mode is deprecated and stops working on 2027-03-01. Use moderation.`

**usage** `object`

What the call was billed. Present on successful calls made with a key. The public endpoint leaves it out. See [Balance and usage](/credits).

**properties**

**sku** `string` *required*

The billed operation: `search.pro`, `search.realtime`, `fetch` or `fetch.live`. When `query` was a URL and Keenable fetched that page instead of searching, the call is billed as a fetch, `fetch` or `fetch.live`, and `mode` still shows the search mode. With `exclude_domains` set, a URL query is searched and billed at the search mode's SKU.

**amount** `integer` *required*

How many units of the SKU were billed.

**credits** `number` *required*

What the call cost, in credits. One credit is \$0.004.

**paid** `boolean` *required*

`true` if the call drew on your prepaid balance, `false` if it came from the free allowance.

**credits_remaining** `number`

Credits your organization has left after the call: the unused part of the free allowance for the current billing period plus your prepaid balance, in credits of \$0.004. It's negative if your organization is allowed a negative balance and is in debt. It's an estimate that can lag your other calls by a few seconds. Left out if the balance couldn't be read.

**cost** `object`

What the call cost, a [`Money`](/api-reference/billing) object in US dollars. Present with `balance`.

**balance** `object`

What your organization has left after the call, a [`Money`](/api-reference/billing) object in US dollars. The unused free allowance plus your prepaid balance, an estimate that can lag your other calls by a few seconds. See [reading usage per call](/credits#reading-usage-per-call). Left out if the balance couldn't be read.

## Deprecation warnings

A search that sends a deprecated parameter still runs, and the response tells you what to change. Today the only deprecated parameter is `safety_mode`. This request sends it:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -i -X POST "https://api.keenable.ai/v1/search/public" \
  -H "X-Keenable-Title: My App" \
  -H "Content-Type: application/json" \
  -d '{ "query": "best beginner snowboard tricks", "safety_mode": "moderate" }'
```

The `200` response has two extra headers:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Deprecation: @1795392000
Sunset: Mon, 01 Mar 2027 00:00:00 GMT
```

`Deprecation` is the date the parameter was deprecated, 23 November 2026, as an [RFC 9745](https://www.rfc-editor.org/rfc/rfc9745) structured date. `Sunset` is the date it stops working, as an [RFC 8594](https://www.rfc-editor.org/rfc/rfc8594) HTTP date. The body has the usual results and a `warnings` list. This excerpt shows the list:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "warnings": [
    {
      "code": "deprecated_parameter",
      "path": "/safety_mode",
      "message": "safety_mode is deprecated and stops working on 2027-03-01. Use moderation."
    }
  ]
}
```

To clear the warning, send `moderation` instead of `safety_mode`. Log `warnings` in your client, so you see a deprecation before the parameter stops working. See [Versioning and deprecation](/versioning).

## Errors

Every error has the same JSON shape, with a short `error` and a `message` that says what to change:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{ "error": "Invalid parameter", "message": "\"max_results\": must be an integer between 1 and 50" }
```

| Status | When | Fix |
| - | - | - |
| [`400`](/errors#400-invalid-request) | A parameter is missing or invalid. `message` names it and the allowed values. | Correct the parameter. Don't retry unchanged. |
| [`400`](#exclude-domains) | An `exclude_domains` entry or list was rejected: `error` is `invalid_filter`, code `invalid_parameter`. `value` and `reason` say which entry and why. | Fix or remove the entry. Don't retry unchanged. |
| [`401`](/errors#401-missing-key) | No key was sent: `Missing authentication`, code `missing_api_key`. | Send your key in `X-API-Key` or `Authorization: Bearer`. |
| [`401`](/errors#401-invalid-key) | The key is [malformed](/errors#401-malformed-key) or unknown: `Authentication failed`, code `invalid_api_key`. `message` says which. | Copy the full key from the [console](https://app.keenable.ai/console/api-keys), or create a new one. |
| [`402`](/errors#402) | The account is out of funds. | Top up in the console. Don't retry. |
| [`403`](/errors#403) | The key is revoked. If `query` was a URL, the target site may have blocked the fetch. | Use another key, or try a different URL. |
| [`422`](/errors#422) | The search backend answered with an unexpected status: `message` is `Search failed` with that status, code `search_failed_upstream`. Nothing was charged. | Wait for `Retry-After` and retry, at most 2 more times (the SDKs do this by default). If it keeps failing, report the `request_id`. |
| [`422`](/errors#target-error) | `query` was a URL and the page couldn't be read, such as a paywall or a page with no text: `type` is `target_error`, with a code such as `target_paywalled`, and `retryable` is `false`. | Don't retry the same URL. Fetch another source. |
| [`429`](/errors#429) | Your rate limit was exceeded, or search is temporarily rate-limited. | Wait for `Retry-After`, then retry. |
| [`5xx`](/errors#5xx) | Keenable had a server error (`500`), couldn't check your key (`503`, with `Retry-After`), or search is overloaded (`529`, with `Retry-After`). If `query` was a URL, the fetch errors (`404`, `502`, `504`) can also come back. | Retry up to 3 times with backoff, honouring `Retry-After`. |

The body also has a stable `code`, a `fix` and `retryable`. Branch on `code`. Every status and code, with its exact message and fix, is on [Errors](/errors#error-codes).

## Date and time filters

`acquired_after`, `acquired_before`, `published_after`, and `published_before` each accept **one** of the following formats:

* **Date** in RFC 3339 `full-date` form (`YYYY-MM-DD`): covers that whole day in UTC. On an `_after` bound it resolves to `00:00:00` on that date; on a `_before` bound it resolves to `23:59:59.999` on that date, so pages from the named day are kept at either end. Pass a timestamp instead to cut at an exact instant.
* **Timestamp** in ISO 8601 form (`YYYY-MM-DDTHH:MM:SS[.sss][±HH:MM]`). If you leave out the timezone offset, Keenable reads the timestamp as UTC.
* **Relative delta** (`<number><unit>`, such as `7d` or `30min`): resolves to the request time minus the delta, truncated to minute precision, even when `query_time` is set. Supported units: `min` (minutes), `h` (hours), `d` (days), `w` (weeks), `mo` (30 days), `y` (365 days).

Example values:

| Value | Resolves to |
| - | - |
| `2026-01-15` on `acquired_after` / `published_after` | `2026-01-15T00:00:00Z` |
| `2026-01-15` on `acquired_before` / `published_before` | `2026-01-15T23:59:59.999Z` |
| `2026-01-15T10:30:00` | `2026-01-15T10:30:00Z` (no offset → UTC) |
| `2026-01-15T10:30:00Z` | `2026-01-15T10:30:00Z` |
| `2026-01-15T10:30:00.500-05:00` | `2026-01-15T15:30:00.500Z` |
| `7d` | 7 days before request time, truncated to the minute |
| `30min` | 30 minutes before request time, truncated to the minute |

You can mix relative deltas and absolute values across the two bounds of a window. Both of these bodies are valid:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "query": "...",
  "published_after": "1y",
  "published_before": "6mo"
}
```

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "query": "...",
  "acquired_after": "2024-01-01",
  "acquired_before": "30d"
}
```

For example, at request time `2026-05-18T14:23:45Z`, `acquired_after: "2h"` resolves to `2026-05-18T12:23:00Z`. The results drop a page acquired at `12:22:59Z` and keep one acquired at `12:23:00Z`.

Mind the difference between a date and a timestamp on a `_before` bound: `acquired_before: "2026-05-01"` keeps a page acquired at `2026-05-01T14:31:13Z`, while `acquired_before: "2026-05-01T00:00:00Z"` drops it. Use the date form to mean "up to and including that day", and the timestamp form to cut at midnight.

### Filter errors

Keenable checks each filter in two places. It checks the type first, and the search engine then reads the value. Every error is `400` with code [`invalid_parameter`](/errors#invalid-parameter):

| Filter | Checked by Keenable | Rejected by the search engine |
| - | - | - |
| `site` | `"site": must be a string` | `Invalid site value "<value>": <reason>`, `param` is `site` |
| `published_after`, `published_before`, `acquired_after`, `acquired_before` | `"<name>": must be a string` | `Invalid <name> value "<value>": <reason>`, or `Invalid <name>: <reason>` with no value. A `published_after` later than `published_before` can come back as `Invalid published: <reason>`, with `param` set to `published`. |
| A date operator in `query`, such as `published_after:` | None | `Invalid <operator> value "<value>": <reason>`, `param` is `query` |
| `query_time` | Every format rule, with the message under `query_time` in [Request](#request) | None |

For an error from the search engine, `error` is `Bad request`, `message` names the filter, the value you sent and the reason, and `fix` repeats the reason. The reason comes from the search engine, so match on `code`, not on the reason's wording. `param` is usually the filter, but can be `query` or `published`. An empty string or `null` in any of these filters counts as not sent.

This is the shape of the body. The value and reason are placeholders:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "error": "Bad request",
  "message": "Invalid published_after value \"<value>\": <reason>",
  "type": "invalid_request_error",
  "code": "invalid_parameter",
  "fix": "Correct the \"published_after\" parameter (invalid published_after value \"<value>\": <reason>) and retry.",
  "docs_url": "https://docs.keenable.ai/errors#invalid-parameter",
  "retryable": false,
  "param": "published_after"
}
```

## Exclude domains

`exclude_domains` keeps results from the hosts you list out of a search. Use `site` to search one site, and `exclude_domains` to leave sites out of an open search.

This sample searches without `pinterest.com` and `quora.com`, and prints the top 5 results:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const results = await client.search("how to repot a monstera without damaging the roots", {
    excludeDomains: ["pinterest.com", "quora.com"],
    maxResults: 5,
  });
  for (const result of results.results) {
    console.log(result.title);
    console.log(result.url);
  }
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # keyless: no API key needed to try it
results = client.search(
    "how to repot a monstera without damaging the roots",
    exclude_domains=["pinterest.com", "quora.com"],
    max_results=5,
)
for result in results:
    print(result.title)
    print(result.url)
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
	client, err := keenable.New(nil) // keyless: no API key needed to try it
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	results, err := client.Search(context.Background(), "how to repot a monstera without damaging the roots",
		&keenable.SearchOptions{
			ExcludeDomains: []string{"pinterest.com", "quora.com"},
			MaxResults:     5,
		})
	if err != nil {
		log.Fatal(err)
	}
	for _, result := range results.Results {
		fmt.Println(result.Title)
		fmt.Println(result.URL)
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, SearchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // keyless: no API key needed to try it
    let results = client
        .search_with(
            "how to repot a monstera without damaging the roots",
            &SearchOptions {
                exclude_domains: Some(vec!["pinterest.com".into(), "quora.com".into()]),
                max_results: Some(5),
                ..Default::default()
            },
        )
        .await?;
    for result in &results {
        println!("{}", result.title);
        println!("{}", result.url);
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "how to repot a monstera without damaging the roots",
    "exclude_domains": ["pinterest.com", "quora.com"],
    "max_results": 5
  }'
```

You see 5 titles and URLs, none on `pinterest.com`, `quora.com` or their subdomains.

### What an entry matches

Each entry is a host. It excludes that host and every subdomain: `yahoo.com` also excludes `finance.yahoo.com`, and `blogs.un.org` excludes only `blogs.un.org` and its subdomains, not `un.org`. Hosting domains on the private part of the [Public Suffix List](https://publicsuffix.org/), such as `github.io` and `blogspot.com`, are accepted as hosts.

To exclude every host under a public suffix, write the suffix with a leading dot. `.gov` excludes `nasa.gov`, `www.irs.gov` and every other host that ends in `.gov`. `*.gov` means the same. The suffix must be on the [Public Suffix List](https://publicsuffix.org/): `.co.uk` works, `.example` doesn't. A suffix covers only the hosts under it. `.gov` doesn't exclude `gov.uk`, which sits under `.uk`, so write `.gov.uk` for that. A bare `gov` or `com` is rejected, so a mistyped host can't exclude a whole top-level domain.

Keenable cleans up these slips and uses the host that is left:

* whitespace around the entry and upper case
* an `http://` or `https://` scheme
* a port, a trailing `/`, a trailing dot, and a `?query` or `#fragment` with no path
* a leading `www.`, unless the rest is a public suffix: `www.github.io` stays as it is
* an internationalized name, which becomes punycode: `bücher.de` becomes `xn--bcher-kva.de`
* duplicates, after the clean-up

So `https://WWW.UN.org/` becomes `un.org`.

Keenable rejects these entries with `400` `invalid_filter`:

| Entry | Example | Use instead |
| - | - | - |
| A path | `un.org/press` | The host, `un.org` |
| A wildcard on a host, or a dotted name that isn't a public suffix | `*.un.org`, `.un.org`, `.example` | The host, which covers its subdomains, or a suffix such as `.gov` |
| A scheme other than `http` or `https` | `ftp://un.org`, `site:un.org` | The host |
| User info | `user@un.org` | The host |
| An IP address | `127.0.0.1`, `[::1]` | A domain name |
| An empty entry | `""` | Remove it |
| An invalid host name | `un .org`, `a..b.org` | A host such as `example.com` |
| A bare public suffix, or a name that isn't a registrable domain | `com`, `co.uk`, `localhost` | A domain such as `example.com`, or a suffix with a leading dot such as `.gov` |

### Limits

| Limit | Value |
| - | - |
| Distinct entries (hosts and suffixes), after clean-up | 1,000 |
| Entries as sent, before clean-up | 2,000 |
| Length of one entry | 2,048 bytes |

A list over any limit returns `400` `invalid_filter`. A suffix such as `.gov` counts as one entry, the same as a host, so one entry can cover thousands of sites. Duplicates and entries that clean up to the same host count once, so a list of 2,000 entries is valid when it has at most 1,000 different ones.

### GET requests

`GET /v1/search` reads `exclude_domains` from the query string. Repeat the parameter, separate the entries with commas, or both:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
?query=monstera+repotting&exclude_domains=pinterest.com&exclude_domains=quora.com
?query=monstera+repotting&exclude_domains=pinterest.com,quora.com
```

The URL length caps a GET at roughly a few hundred hosts. A longer URL is refused before it reaches the API, with an HTTP error (typically `431`) and no JSON body. Send a long list as a JSON array in a `POST` body.

The API reads only the first 1,000 query parameters. If `exclude_domains` comes after them, the request returns `400` with the code `invalid_request` instead of searching without it.

A GET value that can't be read as a list returns `400` with `"exclude_domains": must be a list of domains, given as a repeated or comma-separated parameter`.

### Rejected entries

A rejected entry or list returns `400`. `error` is `invalid_filter`, the `code` is [`invalid_parameter`](/errors#invalid-parameter), and three fields say what to fix:

| Field | What it holds |
| - | - |
| `field` | `exclude_domains`. `param` holds the same name. |
| `value` | The entry as you sent it. For the size limits, it describes the list instead: `"2500 entries"` past 2,000 entries, `"more than 1000 distinct hosts"` past 1,000 hosts, or an over-long entry's first 64 characters followed by `...`. |
| `reason` | Why Keenable rejected it and what to send instead. |

This request sends a path:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "error": "invalid_filter",
  "message": "Invalid exclude_domains value \"un.org/press\": paths are not supported; give only the host, such as example.com",
  "field": "exclude_domains",
  "value": "un.org/press",
  "reason": "paths are not supported; give only the host, such as example.com",
  "type": "invalid_request_error",
  "code": "invalid_parameter",
  "param": "exclude_domains",
  "fix": "Fix \"exclude_domains\" and retry: paths are not supported; give only the host, such as example.com.",
  "docs_url": "https://docs.keenable.ai/errors#invalid-parameter",
  "retryable": false
}
```

Keenable checks the two size limits on the list as sent before the search runs. Their `reason` is `at most 2000 entries are allowed as sent` and `an entry may be at most 2048 bytes`. The 1,000 distinct hosts are counted after clean-up.

A value that isn't an array of strings returns `400` with `"exclude_domains": must be an array of strings` instead.

### With other filters

`exclude_domains` applies on top of every other filter. Combined with `site`, it removes hosts inside that site: `site: "un.org"` with `exclude_domains: ["blogs.un.org"]` returns pages from `un.org` and its subdomains except `blogs.un.org`. If `exclude_domains` covers the whole `site`, no results come back.

## Search operators

Operators in `query` turn part of a search into a hard filter: an exact phrase, a set of sites, or something to leave out. The rest of the query stays a plain-language description that Keenable ranks by meaning. Operators work in both modes and on the keyless path. For worked queries and the mistakes that return `400`, see the [Search operators guide](/guides/search-operators).

| Operator | What it does | Example `query` |
| - | - | - |
| `"..."` | Keeps only pages that contain the exact phrase. Use it for error strings, names and quotations. | `undici "other side closed"` |
| `site:` | Keeps only pages on that site. Subdomains are included, and a path narrows further. | `rust async runtime site:github.com/tokio-rs` |
| `OR` | Alternates the two terms next to it. Between `site:` terms it searches several sites in one request. Between quoted phrases it keeps pages that contain either one. | `keyboard reviews site:wired.com OR site:theverge.com` |
| `-` | Leaves out pages that match the term attached to it: a site or a quoted phrase. `NOT` before the term does the same. For a list of sites, use [`exclude_domains`](#exclude-domains). | `python 3.14 release notes -site:python.org` |
| `( )` | Groups an `OR` and its terms into one unit inside a longer query. | `keyboard ("hall effect" OR "magnetic switch") review` |

A word with no operator is never a hard filter, and `OR` between two plain words doesn't make them one: both stay descriptions that Keenable ranks by. To require exact wording, put it in quotes.

This request finds pages that contain the exact error string and leaves out one site:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const results = await client.search('undici "other side closed" -site:github.com', {
    maxResults: 3,
  });
  for (const result of results.results) {
    console.log(result.title);
    console.log(result.url);
  }
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # keyless: no API key needed to try it
results = client.search(
    'undici "other side closed" -site:github.com',
    max_results=3,
)
for result in results:
    print(result.title)
    print(result.url)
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
	client, err := keenable.New(nil) // keyless: no API key needed to try it
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	results, err := client.Search(context.Background(), `undici "other side closed" -site:github.com`,
		&keenable.SearchOptions{
			MaxResults: 3,
		})
	if err != nil {
		log.Fatal(err)
	}
	for _, result := range results.Results {
		fmt.Println(result.Title)
		fmt.Println(result.URL)
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, SearchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // keyless: no API key needed to try it
    let results = client
        .search_with(
            r#"undici "other side closed" -site:github.com"#,
            &SearchOptions {
                max_results: Some(3),
                ..Default::default()
            },
        )
        .await?;
    for result in &results {
        println!("{}", result.title);
        println!("{}", result.url);
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "undici \"other side closed\" -site:github.com",
    "max_results": 3
  }'
```

You see up to 3 titles and URLs. Each page contains `other side closed`, and none is on `github.com`.

Rules that change the results:

* **Write `OR` and `NOT` in capitals.** In lower case they're ordinary words.
* **`OR` binds only the terms next to it.** `keyboard reviews site:wired.com OR site:theverge.com` searches both sites for `keyboard reviews`.
* **Attach `-` to its term**, with no space after it: `-site:reddit.com`, `-"sponsored post"`.
* **Two `site:` terms with no `OR` between them still mean either site.** A page is on one site, so Keenable never requires both.
* **Put every site filter in one place.** Use the `site` parameter for one site, or `site:` operators in `query` for several sites and exclusions. Don't combine the `site` parameter with `-site:` in the query. To leave hosts out of one site, send `exclude_domains` with `site`.
* **A query that doesn't parse never fails.** An unbalanced quote or parenthesis, a dangling `OR` or `NOT`, or a `-` on its own is read as plain words, and the search still runs.
* **A query of only operators returns `400`.** A query of only `site:` operators is the exception: Keenable searches for the site names and adds a `warning`. See the [Search operators guide](/guides/search-operators).
* **A single `site:` term with a path is fetched.** `site:example.com/docs`, with no other words, counts as a URL, so Keenable fetches that page unless you send `exclude_domains`. A bare `site:example.com` is searched.

A query with no search terms left after its operators returns `400` with code `invalid_parameter` and `param` set to `query`:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Bad request: query must contain search terms, not only operators. Operators such as site: and published_after:, negated terms, and boolean operators narrow a search but cannot be searched on their own.
```

A query of only `site:` operators is searched for the name of each site instead, and the response has this `warning`:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
The query had no search terms, only site: operators, which cannot be searched on their own. The name of each site in the query was used as the search term instead; add your own terms to search within the site.
```

A query that trips a traffic rule, such as one with too many operators, returns `400` with code [`query_rejected`](/errors#query-rejected) and `param` set to `query`. Its `message` is the search engine's text.


---

# Search best practices
Source: https://docs.keenable.ai/best-practices

Get relevant search results at a low context cost: describe the page you want, search in parallel, filter by site and date, and fetch only what you need.

These practices get your agent relevant pages in as few characters of context as possible. Each section stands alone. The samples run with no API key (see [Keyless access](/guides/keyless-access)). For one task at a time, see the [Guides](/guides).

## Describe the page you want

Write the query as a description of the page that would answer the question. Search is semantic, so describe the page in plain language instead of stacking keywords.

| Instead of | Write |
| - | - |
| `React vs Vue` | `blog post comparing React and Vue performance` |
| `postgres replication slot full` | `postmortem of an outage caused by a full Postgres replication slot` |
| `node release` | `release notes for a new Node.js version` |

Name the kind of page you want: documentation, postmortem, release notes, comparison.

## Split a broad question into parallel searches

Run one narrow search per aspect of a broad question instead of one wide query. Cap how many run at once so you stay under your [rate limit](/rate-limits), 10 requests per second by default.

This sample runs three searches, at most two at a time, and prints one citable block per query:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

const client = new Keenable();
const queries = [
  "official Postgres documentation on logical replication slots",
  "postmortem of an outage caused by a full Postgres replication slot",
  "guide to monitoring Postgres replication lag with pg_stat_replication",
];

async function main() {
  const blocks: string[] = new Array(queries.length);
  let next = 0;
  async function worker() {
    while (next < queries.length) {
      const i = next++;
      const results = await client.search(queries[i], { maxResults: 3, snippetMaxLength: 500 });
      blocks[i] = results.toContext();
    }
  }
  await Promise.all([worker(), worker()]); // at most 2 searches in flight
  blocks.forEach((block, i) => console.log(`## ${queries[i]}\n${block}\n`));
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import asyncio

from keenable import AsyncKeenable

QUERIES = [
    "official Postgres documentation on logical replication slots",
    "postmortem of an outage caused by a full Postgres replication slot",
    "guide to monitoring Postgres replication lag with pg_stat_replication",
]


async def main():
    limit = asyncio.Semaphore(2)  # at most 2 searches in flight

    async with AsyncKeenable() as client:

        async def search(query):
            async with limit:
                results = await client.search(query, max_results=3, snippet_max_length=500)
                return results.to_context()

        blocks = await asyncio.gather(*(search(q) for q in QUERIES))

    for query, block in zip(QUERIES, blocks):
        print(f"## {query}\n{block}\n")


asyncio.run(main())
```

You see three blocks of three sources each, about 5,400 characters in total:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
## official Postgres documentation on logical replication slots
[1] 47.2. Logical Decoding Concepts (https://postgresql.org/docs/current/logicaldecoding-explanation.html)
In the context of logical replication, a slot represents a stream of changes that can be replayed to a client…

[2] 53.20. pg_replication_slots (https://postgresql.org/docs/current/view-pg-replication-slots.html)
…

## postmortem of an outage caused by a full Postgres replication slot
[1] Our Postgres Survived 14 TB. The Replica Nobody Watched Took Us Down. (https://medium.com/beyond-localhost/6be8c52a3fb1?sk=637721028350a012c7b0cc34dd707f21) - published 2026-05-04T14:01:02Z
…
```

## Narrow with filters, not extra words

Use `site` to restrict results to one site and `published_after` to get recent pages. A filter removes every page that doesn't match it. If you set `published_after`, the results also leave out pages with no known publish date.

This sample keeps pages on `nodejs.org` published in the last 30 days:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable();
  const results = await client.search("release notes for a new Node.js version", {
    site: "nodejs.org",
    publishedAfter: "30d",
    maxResults: 3,
  });
  for (const r of results) console.log(r.publishedAt?.slice(0, 10), r.title, r.url);
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()
results = client.search(
    "release notes for a new Node.js version",
    site="nodejs.org",
    published_after="30d",
    max_results=3,
)
for r in results:
    print((r.published_at or "")[:10], r.title, r.url)
```

You see a publish date, a title and a URL per result, all on `nodejs.org`:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
2026-11-05 Node.js — Blog https://nodejs.org/en/blog
2026-10-29 Node.js — Run JavaScript Everywhere https://nodejs.org/en/download/archive/v27.0.0-alpha.0.0.0
2026-10-29 Node.js — Node.js Releases https://nodejs.org/en/about/previous-releases
```

To search several sites at once, leave a site out or require an exact phrase, put operators in the query: `site:wired.com OR site:theverge.com`, `-site:reddit.com`, `"other side closed"`. [Search operators](/api-reference/search#search-operators) lists them all.

[Filter by date](/guides/filter-by-date) and [Filter by domain](/guides/filter-by-domain) cover both filters in depth.

For recent results, use `published_after`, not `query_time`. `query_time` sets only an upper bound: `"7d"` searches the index as it stood 7 days ago and excludes everything newer. See [Date and time filters](/api-reference/search#date-and-time-filters) for every accepted format.

## Choose the mode

Leave `mode` out unless response time matters more than depth. Without it, your organization's default mode applies, which is `pro` unless Keenable set another. See [Choose a search mode](/guides/choose-a-search-mode) to time both on your own queries.

| Mode | Use it for |
| - | - |
| `pro` (default) | Deeper retrieval and higher-quality results. |
| `realtime` | The fastest response, for latency-sensitive tasks. |

Each mode is billed as its own SKU, at \$4 per 1,000 at standard prices. See [Balance and usage](/credits#what-a-call-costs).

In the SDKs, pass `mode="realtime"` in Python, `{ mode: "realtime" }` in TypeScript, `Mode: "realtime"` in Go or `mode: Some("realtime".into())` in Rust. This request calls the HTTP API with `realtime`:

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{"query": "current weather warnings for Lisbon", "mode": "realtime", "max_results": 3, "snippet_max_length": 200}'
```

The response's `mode` field names the mode that served the request:

```json Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "query": "current weather warnings for Lisbon",
  "mode": "realtime",
  "results": [
    {
      "title": "Lisboa, Lisboa, Portugal Weather Advisories - Warnings & Watches | AccuWeather",
      "url": "https://accuweather.com/en/pt/lisbon/1-274087_1_al/weather-warnings/1-274087_1_al",
      "description": "",
      "snippet": "or advisories are issued by official government meteorological authorities. Current conditions in Lisbon: Mostly cloudy, 73°, RealFeel® 80°. See the [full forecast for",
      "acquired_at": "2026-07-23T09:41:20Z"
    }
  ]
}
```

## Control context size

Set the size of a search response in the request, then set the size of the prompt block when you render it. If you set neither, you get 10 results whose snippets often run to several thousand characters each.

| Setting | Where | What it caps |
| - | - | - |
| `max_results` | Search request | Results returned, 1 to 50. Defaults to 10. |
| `snippet_max_length` | Search request | Characters of text per result, 180 to 10000. |
| `max_chars` | `to_context()` | Characters in the whole block. Defaults to 12000. |
| `max_results` | `to_context()` | Results considered, from the top. |
| `include_dates` | `to_context()` | Set to `false` to drop the publish date from each header. |

`to_context()` adds whole results in rank order and stops before the result that would pass `max_chars`. Call `cited()` with the same limits to get the results that the block kept.

This sample asks for 5 short results and renders them into a block of at most 1,200 characters:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable();
  const results = await client.search("how HTTP/3 connection migration works", {
    maxResults: 5,
    snippetMaxLength: 400,
  });
  const block = results.toContext({ maxChars: 1200, includeDates: false });
  const cited = results.cited({ maxChars: 1200, includeDates: false });
  console.log(`${results.length} results, ${cited.length} in the block, ${block.length} characters`);
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()
results = client.search(
    "how HTTP/3 connection migration works",
    max_results=5,
    snippet_max_length=400,
)
block = results.to_context(max_chars=1200, include_dates=False)
cited = results.cited(max_chars=1200, include_dates=False)
print(f"{len(results)} results, {len(cited)} in the block, {len(block)} characters")
```

You see that the block kept 3 of the 5 results:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
5 results, 3 in the block, 1138 characters
```

See [Result size](/guides/result-size) for `disable_cards` and sizes per job, [Context size](/sdks#context-size) for the option names in each language, and [Ground answers with citations](/guides/ground-answers-with-citations) to turn the block into a cited prompt.

## Read snippets first, then fetch

Answer from the search snippets when you can. Each `snippet` is page text chosen for the query, so it often holds the answer. Fetch a page only if its snippet falls short, you need exact wording, or the user names a URL.

When you fetch, ask for the part you need. `content.prompt` makes a model read the page and return only its answer in `content`. `content.max_chars` caps the characters of `content`, which defaults to 50000. The SDKs take both on `fetch` (see [SDK methods](/sdks#methods)). Over HTTP:

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/fetch/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "urls": ["https://www.postgresql.org/docs/current/logicaldecoding-explanation.html"],
    "content": {
      "prompt": "What happens to WAL when a replication slot'"'"'s consumer stops? Answer in two sentences.",
      "max_chars": 600
    }
  }'
```

`content` holds two sentences instead of the whole page:

```json Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "results": [
    {
      "url": "https://www.postgresql.org/docs/current/logicaldecoding-explanation.html",
      "title": "47.2. Logical Decoding Concepts",
      "content": "The replication slot will prevent the removal of required WAL even when there is no connection using it. This consumes storage because the required WAL cannot be removed as long as it is required by the replication slot.",
      "description": ""
    }
  ]
}
```

See [Fetch](/products/fetch#key-parameters) for `retrieval.max_age_hours` and what each fetch costs, and [Search, then fetch](/guides/search-then-fetch) for when to set it.

## Group an agent run with a session ID

Send the same session ID on every search and fetch in one agent run, so Keenable can group the run's requests. Name your app on every request too, so Keenable attributes the traffic to your product.

| What | HTTP | SDK |
| - | - | - |
| Session ID, up to 128 characters | `X-Keenable-Session-Id` header, or `session_id` in the search body | `session_id` (Python, Rust), `sessionId` (TypeScript), `SessionID` (Go), from SDK 0.5.0. With an earlier release, send the header through the client's default headers ([how](/guides/high-volume-research#group-a-run-with-a-session-id)) |
| App name | `X-Keenable-Title` header | `client_source` (Python), `clientSource` (TypeScript) |

If you send both the header and the `session_id` parameter, the header wins. The keyless `/public` endpoints require `X-Keenable-Title`. The SDKs send `Keenable SDK` unless you set the client source.

This request tags one search with an app name and a session ID:

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: Acme research agent" \
  -H "X-Keenable-Session-Id: run-2026-11-09-0042" \
  -d '{"query": "official Postgres documentation on logical replication slots", "max_results": 1, "snippet_max_length": 180}'
```

You see an ordinary search response.

Over MCP, pass `session_id` as a tool argument. See [MCP](/mcp-server#available-tools).

## Handle 429 and 402

On `429` with `"retryable": true`, wait for the time in the `Retry-After` header, then retry the same request. The SDKs do this for you, except when `Retry-After` is over 60 seconds: then they raise the error, and you decide whether to wait. A `429` with `"retryable": false` fails the same way on every retry. For [`public_domain_requires_api_key`](/errors#public-domain-requires-api-key), send the call with an API key instead. Over raw HTTP, or with the SDK's retries off, cap the attempts and back off exponentially with jitter when there is no `Retry-After`. [Retry in your own code](/errors#retry-in-your-own-code) has a loop for each language. For many calls in parallel, see [High-volume research](/guides/high-volume-research). See [429 Rate limit exceeded](/errors#429) and [Rate limits](/rate-limits).

On `402`, stop: your organization has used its allowance and prepaid balance, and every retry returns `402` until someone tops up. See [402 Out of funds](/errors#402).

## Next steps

* [Recipes](/recipes): complete apps built on these practices, such as a [research loop](/recipes/research-loop), [RAG with fresh web results](/recipes/rag-with-fresh-web-results) and [fact-checking with citations](/recipes/fact-check-with-citations).
* [Search](/products/search) and [Fetch](/products/fetch): cost and key parameters.
* [Search API reference](/api-reference/search) and [Fetch API reference](/api-reference/fetch-post): every parameter and response field.
* [SDKs](/sdks): configuration, methods and error classes.

## Related pages

> [card] [Production checklist](/production)
>
> Ship Keenable search and fetch to production: keys, rate limits, retries with backoff, stopping on 402, timeouts, request IDs in logs and monitoring.

> [card] [Search operators](/guides/search-operators)
>
> How to put quoted phrases, site:, OR, - and parentheses in a query, when to use them instead of the site and exclude_domains parameters, and the 400 fix.

> [card] [Evaluate search APIs](/guides/evaluate-search-apis)
>
> Compare web search APIs fairly: build a gold set, run the same queries with equal settings, judge results blind and avoid the pitfalls that skew scores.

> [card] [Glossary](/glossary)
>
> Definitions of the terms you meet when you build on Keenable, from snippet, card and acquired_at to x402, MCP, monitor runs and webhook signatures.


---

# Choose a search mode: pro or realtime
Source: https://docs.keenable.ai/guides/choose-a-search-mode

How to pick pro for deeper retrieval or realtime for the fastest response, set the mode in each client, and check which mode served a call.

Pick the search mode that fits your agent's time budget. Leave `mode` at `pro` for deeper retrieval, and switch to `realtime` when response time matters more than depth, such as in a voice agent that searches while the user waits.

## Parameters

| Parameter | In | Type | Default | Limits | What it does |
| - | - | - | - | - | - |
| `mode` | Body, `/v1/search` | string | `pro`, or a default Keenable set for your organization | One of `pro`, `realtime` | Search mode. "pro" returns higher-quality results and is slower. "realtime" is the fastest mode, for latency-sensitive calls. |

## Compare the two modes

| | `pro` | `realtime` |
| - | - | - |
| What you get | Deeper retrieval | The fastest response |
| Quality and speed | Higher-quality results, and slower than `realtime` | The fastest mode |
| Use it for | Research, multi-step agents, answers you cite | Voice agents, chat turns with a tight latency budget |
| Billed as | `search.pro` | `search.realtime` |
| Works without an API key | Yes | Yes, over HTTP and the SDKs |
| Filters, operators, `moderation`, `disable_cards` | Yes | Yes |

Both SKUs cost the same at standard prices, \$4 per 1,000 searches. Both modes take the same parameters and return the same response shape, so switching modes needs no other change to your code. See [Pricing](/pricing).

Keenable publishes no latency figures for either mode. The time a search takes depends on the query and on your network, so time both modes from where your agent runs.

## Time both modes on your own queries

This sample runs the same query in each mode and prints the mode that served the call, the number of results and the time it took. It runs with no API key:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const query = "current weather warnings for Lisbon";

  for (const mode of ["pro", "realtime"] as const) {
    const start = performance.now();
    const results = await client.search(query, { mode, maxResults: 3, snippetMaxLength: 200 });
    const elapsedMs = performance.now() - start;
    console.log(`${results.mode}: ${results.length} results in ${elapsedMs.toFixed(0)} ms`);
  }
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import time

from keenable import Keenable

client = Keenable()  # keyless: no API key needed to try it
query = "current weather warnings for Lisbon"

for mode in ("pro", "realtime"):
    start = time.perf_counter()
    results = client.search(query, mode=mode, max_results=3, snippet_max_length=200)
    elapsed_ms = (time.perf_counter() - start) * 1000
    print(f"{results.mode}: {len(results)} results in {elapsed_ms:.0f} ms")
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"fmt"
	"log"
	"time"

	"github.com/keenableai/keenable-sdk/go"
)

func main() {
	client, err := keenable.New(nil) // keyless: no API key needed to try it
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	query := "current weather warnings for Lisbon"
	snippetCap := 200
	for _, mode := range []string{"pro", "realtime"} {
		start := time.Now()
		results, err := client.Search(context.Background(), query,
			&keenable.SearchOptions{Mode: mode, MaxResults: 3, SnippetMaxLength: &snippetCap})
		if err != nil {
			log.Fatal(err)
		}
		served := mode
		if results.Mode != nil {
			served = *results.Mode
		}
		fmt.Printf("%s: %d results in %d ms\n", served, len(results.Results), time.Since(start).Milliseconds())
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use std::time::Instant;

use keenable::{Client, SearchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // keyless: no API key needed to try it
    let query = "current weather warnings for Lisbon";

    for mode in ["pro", "realtime"] {
        let start = Instant::now();
        let results = client
            .search_with(
                query,
                &SearchOptions {
                    mode: Some(mode.into()),
                    max_results: Some(3),
                    snippet_max_length: Some(200),
                    ..Default::default()
                },
            )
            .await?;
        let served = results.mode.as_deref().unwrap_or(mode);
        println!(
            "{}: {} results in {} ms",
            served,
            results.results.len(),
            start.elapsed().as_millis()
        );
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
for mode in pro realtime; do
  curl -s -w '\n%{time_total}' \
    -X POST https://api.keenable.ai/v1/search/public \
    -H "Content-Type: application/json" \
    -H "X-Keenable-Title: My App" \
    -d "{\"query\": \"current weather warnings for Lisbon\", \"mode\": \"$mode\", \"max_results\": 3, \"snippet_max_length\": 200}" |
    jq -rn --arg asked "$mode" 'input as $r | input as $secs |
      if $r.results then "\($r.mode): \($r.results | length) results in \($secs * 1000 | round) ms"
      else "\($asked) failed: \($r.error // $r)" end'
done
```

You see one line per mode:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pro: 3 results in <n> ms
realtime: 3 results in <n> ms
```

Times depend on the query and on the network between your code and the API, so measure from where your agent runs. The response's `mode` field names the mode that served the call. No response header names it. On a call with an API key, `usage.sku` also shows it: `search.pro` or `search.realtime`. The curl sample reads it with `jq` and prints the API's error message when a call fails. This is the body of the same curl request with `mode` set to `realtime`, `max_results` to 1 and `snippet_max_length` to 180:

```json Response · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "query": "current weather warnings for Lisbon",
  "mode": "realtime",
  "results": [
    {
      "title": "Lisbon, Lisboa, Portugal Weather Advisories - Warnings & Watches | AccuWeather",
      "url": "https://accuweather.com/en/pt/lisbon/274087/weather-warnings/274087",
      "description": "",
      "snippet": "The following official weather warnings and advisories are currently in effect for Lisbon, issued by Portuguese Institute for the Sea and the Atmosphere. AccuWeather aggregates",
      "acquired_at": "2026-11-18T15:31:02Z"
    }
  ]
}
```

## Know which mode applies

If you leave `mode` out, the mode that applies depends on the client:

| Client | Mode when you leave it out |
| - | - |
| HTTP API | Your organization's default mode. That is `pro` unless Keenable set a different default for your organization, which you can't change yourself. Calls without a key get `pro`. |
| Python, TypeScript, Go and Rust SDKs | Your organization's default mode, as over HTTP: the SDK leaves `mode` out. This needs SDK 0.5.0 or later. Earlier releases send `pro`. |
| CLI | `default_search_mode` from `keenable config`, then your organization's mode, then `pro`. A `forced_search_mode` in `keenable config` overrides both `--mode` and `default_search_mode`. |
| MCP server | A `forced_search_mode` query parameter on the server URL, or a `mode` in [`_meta["keenable/overrides"]`](/mcp-server#operator-overrides-request-_meta), wins over the model. Otherwise the mode the model passes to `search_web_pages`. If the model leaves it out, the `default_search_mode` query parameter on the server URL, then your organization's default mode, then `pro`. On `/mcp-public`, the tool doesn't offer `mode`. |

Set the mode in each language's style: `mode="realtime"` in Python, `{ mode: "realtime" }` in TypeScript, `Mode: "realtime"` in Go, `mode: Some("realtime".into())` in Rust and `--mode realtime` in the CLI.

## Voice agents

A voice agent searches while the user waits for a spoken answer, so use `realtime`. In Pipecat, `KeenableWebSearch` uses `realtime` by default when you pass an API key. See [Pipecat](/integrations/pipecat#pick-a-search-mode).

## Common mistakes

| Wrong | Right | Why |
| - | - | - |
| `"mode": "fast"` | `"mode": "realtime"` | The API returns `400` with `"mode": is not a supported search mode; use "pro" or "realtime"`. |
| `"mode": "Realtime"` | `"mode": "realtime"` | Modes are lower case. The API returns `400` and asks whether you meant `realtime`. |
| Leave `mode` out of an HTTP call and expect `pro` | Send `"mode": "pro"` | Without it, your organization's default mode applies. |
| Expect a `mode` argument on `/mcp-public` | Use `https://api.keenable.ai/mcp` with an API key | `/mcp-public` doesn't list `mode`. See [MCP server](/mcp-server#keyless-endpoint-for-listings-and-presets). |

## API reference

* [Search request](/api-reference/search#request): `mode` and every other parameter.
* [Balance and usage](/credits#what-a-call-costs): how `search.pro` and `search.realtime` are reported.
* [Search, then fetch](/guides/search-then-fetch): keep each turn small once you've picked a mode.


---

# Filter web search results by date
Source: https://docs.keenable.ai/guides/filter-by-date

How to keep search results inside a date window with published_after and published_before, relative offsets such as 7d, and the acquired filters.

Keep your agent's search results inside a date window, so it cites pages from the period the question is about. Set `published_after` for recent pages, add `published_before` to close the window, and use `acquired_after` when you want pages that are new to the index whatever their publish date.

## Parameters

| Parameter | In | Type | Default | Limits | What it does |
| - | - | - | - | - | - |
| `published_after` | Body, `/v1/search` | string | None | None | Keep pages published at or after this point, a lower bound on publish time. Use this, not `query_time`, to get recent results. Pages with no known publish date are left out. |
| `published_before` | Body, `/v1/search` | string | None | None | Keep pages published at or before this point. A bare `YYYY-MM-DD` includes that whole day; pass a timestamp to cut at an exact instant. |
| `acquired_after` | Body, `/v1/search` | string | None | None | Filter: pages acquired after this date (YYYY-MM-DD, ISO 8601, or relative like "7d") |
| `acquired_before` | Body, `/v1/search` | string | None | None | Keep pages Keenable indexed at or before this point. A bare `YYYY-MM-DD` includes that whole day; pass a timestamp to cut at an exact instant. |
| `query_time` | Body, `/v1/search` | string | None | None | Leave empty for a normal search. An upper time bound for a point-in-time search: the web as it stood at this moment, with every page newer than it excluded. |

Every date filter takes a date, an ISO 8601 timestamp or a relative offset. See [Choose a value](#choose-a-value).

## Search a date window

This sample keeps pages published between 365 and 90 days before the request, and prints the publish date, title and URL of each of the top 5 results. It runs with no API key:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const results = await client.search("Kubernetes release announcement", {
    publishedAfter: "1y", // published in the last 365 days...
    publishedBefore: "3mo", // ...but not in the last 90 days
    maxResults: 5,
  });
  for (const result of results) {
    console.log(result.publishedAt?.slice(0, 10), result.title, result.url);
  }
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # keyless: no API key needed to try it
results = client.search(
    "Kubernetes release announcement",
    published_after="1y",  # published in the last 365 days...
    published_before="3mo",  # ...but not in the last 90 days
    max_results=5,
)
for result in results:
    print(result.published_at[:10], result.title, result.url)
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
	client, err := keenable.New(nil) // keyless: no API key needed to try it
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	results, err := client.Search(context.Background(), "Kubernetes release announcement",
		&keenable.SearchOptions{
			PublishedAfter:  "1y",  // published in the last 365 days...
			PublishedBefore: "3mo", // ...but not in the last 90 days
			MaxResults:      5,
		})
	if err != nil {
		log.Fatal(err)
	}
	for _, result := range results.Results {
		date := ""
		if result.PublishedAt != nil {
			date = (*result.PublishedAt)[:10]
		}
		fmt.Println(date, result.Title, result.URL)
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, SearchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // keyless: no API key needed to try it
    let results = client
        .search_with(
            "Kubernetes release announcement",
            &SearchOptions {
                published_after: Some("1y".into()),   // published in the last 365 days...
                published_before: Some("3mo".into()), // ...but not in the last 90 days
                max_results: Some(5),
                ..Default::default()
            },
        )
        .await?;
    for result in &results {
        let date = result.published_at.as_deref().unwrap_or("").get(..10).unwrap_or("");
        println!("{} {} {}", date, result.title, result.url);
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "Kubernetes release announcement",
    "published_after": "1y",
    "published_before": "3mo",
    "max_results": 5
  }'
```

You see 5 results, each published inside the window. This run was made on 19 November 2026:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
2025-12-31 Kubernetes 1.35 Released with In-Place Pod Resize and AI-Optimized Scheduling https://infoq.com/news/2025/12/kubernetes-1-35
2025-12-17 Kubernetes v1.35: Timbernetes (The World Tree Release) https://kubernetes.io/blog/2025/12/17/kubernetes-v1-35-release
2026-05-14 Kubernetes v1.36 Released: Security Defaults Tighten as AI Workload Support Matures https://infoq.com/news/2026/05/kubernetes-1-36-released
2026-05-28 Kubernetes v1.36 is now available on OCI Kubernetes Engine (OKE) https://blogs.oracle.com/cloud-infrastructure/kubernetes-v1-36-is-now-available-on-oke
2026-07-31 Kubernetes v1.37 Sneak Peek https://kubernetes.io/blog/2026/07/31/kubernetes-v1-37-sneak-peek
```

Results come in rank order, not date order. Sort them by `published_at` if your agent needs a timeline.

## Read the dates in the response

Each result carries `published_at` and `acquired_at` as ISO 8601 timestamps in UTC, so your code can check the window or show the date next to a citation. This excerpt is from the curl request above, with `max_results` set to 2 and `snippet_max_length` to 180:

```json Response excerpt · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "query": "Kubernetes release announcement",
  "mode": "pro",
  "results": [
    {
      "title": "Kubernetes 1.35 Released with In-Place Pod Resize and AI-Optimized Scheduling",
      "url": "https://infoq.com/news/2025/12/kubernetes-1-35",
      "description": "",
      "snippet": "on mutability and the optimization of high-performance AI/ML workloads.\nA key feature in version 1.35 is the general availability of [In-Place Pod",
      "published_at": "2025-12-31T10:00:00Z",
      "acquired_at": "2026-11-14T12:42:35Z"
    }
  ]
}
```

`published_at` is when the page was published. `acquired_at` is when Keenable indexed it.

## Choose a value

Each date filter takes one value in one of three formats. You can mix formats across the two ends of a window.

| Value | On an `_after` filter | On a `_before` filter |
| - | - | - |
| `2026-01-15` | From `2026-01-15T00:00:00Z` | Through `2026-01-15T23:59:59.999Z`, the whole day |
| `2026-01-15T10:30:00Z` | From that instant | Up to that instant |
| `2026-01-15T10:30:00` | Read as UTC, because it has no offset | Read as UTC, because it has no offset |
| `7d` | From 7 days before the request time | Up to 7 days before the request time |

A relative offset is `<number><unit>`, counted back from the request time and truncated to the minute. The units are `min` (minutes), `h` (hours), `d` (days), `w` (weeks), `mo` (30 days) and `y` (365 days).

## Publish date or index date

Use the `published_` filters when the question is about when something was written: news, release notes, papers. If you set `published_after`, the results leave out pages with no known publish date.

Use the `acquired_` filters when the question is about what is new to the index, or when the pages you want often have no publish date, such as documentation and product pages. This body returns pages Keenable indexed in the last 24 hours:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "query": "security advisory for the OpenSSL library",
  "acquired_after": "24h"
}
```

## Common mistakes

| Wrong | Right | Why |
| - | - | - |
| `"query_time": "7d"` to get recent pages | `"published_after": "7d"` | `query_time` sets only an upper bound. It searches the index as it stood 7 days ago and leaves out everything newer. |
| `"published_after": "last week"` | `"published_after": "7d"` | The API returns `400` with `Invalid published_after value "last week": value must not contain whitespace`. |
| `"published_after": "30m"` for 30 minutes | `"published_after": "30min"` | `m` isn't a unit, so the API returns `400`. Minutes are `min` and months are `mo`. |
| `"published_before": "2026-05-01T00:00:00Z"` to include 1 May | `"published_before": "2026-05-01"` | The date form covers the whole day. The timestamp cuts at midnight and drops pages from that day. |
| `published_after` for docs pages that rarely state a date | `acquired_after` | `published_after` leaves out every page with no known publish date. |

## In the SDKs, CLI and MCP

The filters keep their names in every client: `published_after` in Python and Rust, `publishedAfter` in TypeScript, `PublishedAfter` in Go. The CLI takes `--published-after`, `--published-before`, `--acquired-after` and `--acquired-before` (see [CLI](/cli)). Over MCP, `search_web_pages` takes the same four arguments (see [MCP server](/mcp-server#available-tools)).

## API reference

* [Date and time filters](/api-reference/search#date-and-time-filters): every format, with resolved examples.
* [Search request](/api-reference/search#request): `published_after`, `acquired_after` and `query_time` in full.
* [Filter by domain](/guides/filter-by-domain): combine a date window with a site.


---

# Filter web search results by domain
Source: https://docs.keenable.ai/guides/filter-by-domain

How to search one site with site, leave hosts out with exclude_domains, and combine both, with the entry rules and the 400 invalid_filter fix.

Point your agent at the sources you trust and keep the rest out. Use `site` to search one site, `exclude_domains` to leave hosts out of an open search, and both together to search a site without some of its subdomains.

## Parameters

| Parameter | In | Type | Default | Limits | What it does |
| - | - | - | - | - | - |
| `site` | Body, `/v1/search` | string | None | None | Return results from one site only. Subdomains are included, and a path narrows further (`github.com/microsoft`). |
| `exclude_domains` | Body, `/v1/search` | array of strings | None | At most 2,000 entries | Never return results from these hosts. An empty array or null is the same as leaving it out. Each entry is a host name, which covers the host and every subdomain: "yahoo.com" also matches finance.yahoo.com. Results from every source are filtered, so fewer than max_results may come back. |

## Search one site without one of its subdomains

This sample searches `python.org` and every subdomain except the forum at `discuss.python.org`, and prints the top 5 results. It runs with no API key:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
// Needs keenable 0.2.0 or later on npm.
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const results = await client.search("asyncio TaskGroup exception handling", {
    site: "python.org", // python.org and its subdomains...
    excludeDomains: ["discuss.python.org"], // ...except the forum
    maxResults: 5,
  });
  for (const result of results) {
    console.log(result.title);
    console.log(result.url);
  }
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # keyless: no API key needed to try it
results = client.search(
    "asyncio TaskGroup exception handling",
    site="python.org",  # python.org and its subdomains...
    exclude_domains=["discuss.python.org"],  # ...except the forum
    max_results=5,
)
for result in results:
    print(result.title)
    print(result.url)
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
	client, err := keenable.New(nil) // keyless: no API key needed to try it
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	results, err := client.Search(context.Background(), "asyncio TaskGroup exception handling",
		&keenable.SearchOptions{
			Site:           "python.org",                   // python.org and its subdomains...
			ExcludeDomains: []string{"discuss.python.org"}, // ...except the forum
			MaxResults:     5,
		})
	if err != nil {
		log.Fatal(err)
	}
	for _, result := range results.Results {
		fmt.Println(result.Title)
		fmt.Println(result.URL)
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, SearchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // keyless: no API key needed to try it
    let results = client
        .search_with(
            "asyncio TaskGroup exception handling",
            &SearchOptions {
                site: Some("python.org".into()), // python.org and its subdomains...
                exclude_domains: Some(vec!["discuss.python.org".into()]), // ...except the forum
                max_results: Some(5),
                ..Default::default()
            },
        )
        .await?;
    for result in &results {
        println!("{}", result.title);
        println!("{}", result.url);
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "asyncio TaskGroup exception handling",
    "site": "python.org",
    "exclude_domains": ["discuss.python.org"],
    "max_results": 5
  }'
```

You see results from `docs.python.org`, `peps.python.org` and `bugs.python.org`, none from `discuss.python.org`:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Issue 46752: Introduce task groups to asyncio and change task cancellation semantics
https://bugs.python.org/issue46752
Coroutines and tasks
https://docs.python.org/3.13/library/asyncio-task.html
PEP 654 – Exception Groups and except* | peps.python.org
https://peps.python.org/pep-0654
Futures
https://docs.python.org/3/library/asyncio-future.html
Exceptions
https://docs.python.org/3/library/asyncio-exceptions.html
```

The response is an ordinary search response. This excerpt is from the curl request above, with `max_results` set to 2 and `snippet_max_length` to 180:

```json Response excerpt · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "query": "asyncio TaskGroup exception handling",
  "mode": "pro",
  "results": [
    {
      "title": "Issue 46752: Introduce task groups to asyncio and change task cancellation semantics",
      "url": "https://bugs.python.org/issue46752",
      "description": "",
      "snippet": "subtasks can keep spawning more subtasks while __aexit__ is running; __aexit__ exits once the last subtask is done. I made this change after consulting some Trio folks, who knew",
      "acquired_at": "2026-11-07T05:01:49Z"
    }
  ]
}
```

Excluded results are dropped, not replaced, so fewer than `max_results` can come back. If `exclude_domains` covers the whole `site`, the response has no results.

## Write an entry

Each `exclude_domains` entry is a host. A host covers itself and every subdomain: `yahoo.com` also excludes `finance.yahoo.com`, while `blogs.un.org` excludes only `blogs.un.org` and its subdomains. Hosting domains such as `github.io` and `blogspot.com` count as hosts.

Keenable cleans up these slips and uses the host that is left: spaces around the entry, upper case, an `http://` or `https://` scheme, a leading `www.`, a port, a trailing `/` or dot, and a query string or fragment. So `https://WWW.UN.org/` becomes `un.org`.

| Limit | Value |
| - | - |
| Distinct hosts, after clean-up | 1,000 |
| Entries as sent | 2,000 |
| Length of one entry | 2,048 bytes |

## Search several sites

The `site` parameter takes one site. To search several, put `site:` operators in `query` and join them with `OR`:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "query": "mechanical keyboard reviews site:wired.com OR site:theverge.com"
}
```

Keep every site filter in one place. Use the `site` parameter, or `site:` operators in the query, not both. See [Search operators](/api-reference/search#search-operators), and the [Search operators guide](/guides/search-operators) for grouping several sites with other terms.

## Common mistakes

| Wrong | Right | Why |
| - | - | - |
| `"exclude_domains": ["un.org/press"]` | `"exclude_domains": ["un.org"]` | An entry is a host. A path returns `400` with `invalid_filter`. |
| `"exclude_domains": ["*.python.org"]` | `"exclude_domains": ["python.org"]` | A host already covers its subdomains. A wildcard on a host returns `400` with `invalid_filter`. |
| `"exclude_domains": "pinterest.com"` | `"exclude_domains": ["pinterest.com"]` | Over HTTP the value is an array. A string returns `400` with `"exclude_domains": must be an array of strings`. |
| `"site": "python.org"` with `-site:discuss.python.org` in `query` | `"site": "python.org"` with `"exclude_domains": ["discuss.python.org"]` | Don't mix the `site` parameter with `site:` operators. Use `exclude_domains` to remove hosts inside a site. |
| A long `exclude_domains` list on `GET /v1/search` | The same list in a `POST` body | The URL length caps a GET at a few hundred hosts. A longer URL fails before it reaches the API. |

A rejected entry returns `400` with `error` set to `invalid_filter`. The `value` field holds the entry as you sent it and `reason` says what to change. See [Rejected entries](/api-reference/search#rejected-entries).

## In the SDKs, CLI and MCP

The SDKs take `exclude_domains` in Python and Rust, `excludeDomains` in TypeScript (from `keenable` 0.2.0) and `ExcludeDomains` in Go. The CLI takes `--site` and `--exclude-domain`, which you repeat or give a comma list (see [CLI](/cli)). Over MCP, `search_web_pages` takes `site` and `exclude_domains` (see [MCP server](/mcp-server#available-tools)).

## API reference

* [Exclude domains](/api-reference/search#exclude-domains): what an entry matches, clean-up, limits and GET requests.
* [Search request](/api-reference/search#request): `site` and `exclude_domains` in full.
* [Filter by date](/guides/filter-by-date): add a date window to a site search.


---

# Control the size of web search results
Source: https://docs.keenable.ai/guides/result-size

How to set max_results (1 to 50) and snippet_max_length (180 to 10,000) so search results fit your context, and when to send disable_cards for web pages only.

Decide how much text a search puts in your agent's context before you send it. `max_results` sets how many results come back, `snippet_max_length` caps the page text in each one, and `disable_cards` keeps every result an ordinary web page.

## Parameters

| Parameter | In | Type | Default | Limits | What it does |
| - | - | - | - | - | - |
| `max_results` | Body, `/v1/search` | integer | `10` | 1 to 50 | Maximum number of results to return. When omitted, a default count (10) is used. |
| `snippet_max_length` | Body, `/v1/search` | integer | None | 180 to 10,000 | Maximum length, in characters, of the snippet returned per result. When omitted, the search backend picks the length; when `query` is a URL, the snippet defaults to the first 4,000 characters of the page. |
| `disable_cards` | Body, `/v1/search` | boolean | `false` | None | Set to `true` to leave cards (results at `https://cards.keenable.ai/w/<id>` that Keenable writes for queries such as prices or company facts) out of the results; ordinary web pages take their place. |

A search costs the same whether it returns 1 result or 50. See [Pricing](/pricing#what-each-call-costs).

## Search with a fixed size and no cards

This sample asks for 3 results with snippets of at most 180 characters and no cards, then prints each URL with the length of its snippet. It runs with no API key:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
// Needs keenable 0.2.0 or later on npm for disableCards.
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const results = await client.search("bitcoin price in USD", {
    maxResults: 3, // at most 3 results
    snippetMaxLength: 180, // at most 180 characters of page text each
    disableCards: true, // web pages only, no cards.keenable.ai results
  });
  for (const result of results) {
    console.log([...result.snippet].length, result.url);
  }
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # keyless: no API key needed to try it
results = client.search(
    "bitcoin price in USD",
    max_results=3,  # at most 3 results
    snippet_max_length=180,  # at most 180 characters of page text each
    disable_cards=True,  # web pages only, no cards.keenable.ai results
)
for result in results:
    print(len(result.snippet), result.url)
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"fmt"
	"log"
	"unicode/utf8"

	"github.com/keenableai/keenable-sdk/go"
)

func main() {
	client, err := keenable.New(nil) // keyless: no API key needed to try it
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	snippetCap := 180 // at most 180 characters of page text each
	results, err := client.Search(context.Background(), "bitcoin price in USD", &keenable.SearchOptions{
		MaxResults:       3, // at most 3 results
		SnippetMaxLength: &snippetCap,
		DisableCards:     true, // web pages only, no cards.keenable.ai results
	})
	if err != nil {
		log.Fatal(err)
	}
	for _, result := range results.Results {
		fmt.Println(utf8.RuneCountInString(result.Snippet), result.URL)
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, SearchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // keyless: no API key needed to try it
    let results = client
        .search_with(
            "bitcoin price in USD",
            &SearchOptions {
                max_results: Some(3),          // at most 3 results
                snippet_max_length: Some(180), // at most 180 characters of page text each
                disable_cards: true,           // web pages only, no cards.keenable.ai results
                ..Default::default()
            },
        )
        .await?;
    for result in &results {
        println!("{} {}", result.snippet.chars().count(), result.url);
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "bitcoin price in USD",
    "max_results": 3,
    "snippet_max_length": 180,
    "disable_cards": true
  }'
```

You see 3 web pages, each snippet at most 180 characters long. This run was made on 19 November 2026:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
174 https://coingecko.com/en/coins/bitcoin
93 https://finance.yahoo.com/quote/BTC-USD/history
153 https://coinbase.com/converter/wld
```

## Cards and disable_cards

For queries such as prices, exchange rates or facts about a company, Keenable can write a result itself: a card. A card's `url` starts with `https://cards.keenable.ai/w/` and works for one day. This result is from the same request without `disable_cards`:

```json Response excerpt · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "title": "Bitcoin (BTC) to USD conversion rate: Exchange rate from Bitcoin (BTC) to United States Dollar (USD).",
  "url": "https://cards.keenable.ai/w/01a1f3cb-38ae-7292-83cb-e632038c78ce",
  "description": "",
  "snippet": "\nExchange rate from Bitcoin (BTC) to United States Dollar (USD). The current rate is $63,716 per BTC. The rate fell 0.8865% (569.894 USD) over the past day, from Nov 18, 2026",
  "published_at": "2026-11-19T12:32:24Z",
  "acquired_at": "2026-11-19T12:32:24Z"
}
```

With `disable_cards: true`, an ordinary web page takes the card's place, so you still get the same number of results. Send it when your code stores URLs, cites them after a day, or must cite the original publisher.

## Pick the sizes

Start from the job, then tune with what your agent's context can hold:

| Job | `max_results` | `snippet_max_length` |
| - | - | - |
| Pick one page to fetch | 3 to 5 | 180 to 300 |
| Answer from snippets with citations | 5 to 10 | 500 to 1,000 |
| Survey a topic broadly | 20 to 50 | 180 to 300 |
| Read one source in depth without a fetch | 1 to 3 | 2,000 to 10,000 |

If you leave `snippet_max_length` out, snippets can run to several thousand characters each, and 10 results come back. Set both on every search an agent makes.

## Common mistakes

| Wrong | Right | Why |
| - | - | - |
| `"snippet_max_length": 100` | A value from 180 to 10000 | The API returns `400` with `"snippet_max_length": must be an integer between 180 and 10000`. |
| `"max_results": 100` | A value from 1 to 50, or several narrower searches | The API returns `400` with `"max_results": must be an integer between 1 and 50`. |
| Expect exactly `max_results` results | Handle fewer | Fewer come back when fewer pages match, or when `exclude_domains` drops some. |
| Cite a card URL in a stored report | Send `disable_cards: true`, or cite within a day | A card URL stops working after one day. |

## In the SDKs, CLI and MCP

| Parameter | Python | TypeScript | Go | Rust | CLI |
| - | - | - | - | - | - |
| `max_results` | `max_results` | `maxResults` | `MaxResults` | `max_results` | `--max-results` |
| `snippet_max_length` | `snippet_max_length` | `snippetMaxLength` | `SnippetMaxLength` | `snippet_max_length` | `--snippet-max-length` |
| `disable_cards` | `disable_cards` | `disableCards`, from `keenable` 0.2.0 | `DisableCards` | `disable_cards` | Not available |

Over MCP, `search_web_pages` takes all three (see [MCP server](/mcp-server#available-tools)). To size the prompt block you build from the results, see [Control context size](/best-practices#control-context-size).

## API reference

* [Search request](/api-reference/search#request): `max_results`, `snippet_max_length` and `disable_cards` in full.
* [Search, then fetch](/guides/search-then-fetch): read snippets first and fetch only what they miss.
* [Ground answers with citations](/guides/ground-answers-with-citations): turn the results into a cited prompt.


---

# Search operators: phrases, sites and exclusions
Source: https://docs.keenable.ai/guides/search-operators

How to put quoted phrases, site:, OR, - and parentheses in a query, when to use them instead of the site and exclude_domains parameters, and the 400 fix.

Turn part of a query into a hard filter. Quote an exact error string, search several sites in one request, or leave a site or a phrase out, while the rest of the query stays a plain-language description that Keenable ranks by meaning.

## Parameters

| Parameter | In | Type | Default | Limits | What it does |
| - | - | - | - | - | - |
| `query` | Body, `/v1/search` | string | Required | None | What to search for, in plain language. Required and not blank. |
| `site` | Body, `/v1/search` | string | None | None | Return results from one site only. Subdomains are included, and a path narrows further (`github.com/microsoft`). |
| `exclude_domains` | Body, `/v1/search` | array of strings | None | At most 2,000 entries | Never return results from these hosts. An empty array or null is the same as leaving it out. |

The operators go inside `query`. [Search operators](/api-reference/search#search-operators) in the API reference lists each one with its exact rules.

## Search two sites for an exact error string

This sample searches GitHub and Stack Overflow in one request for pages that contain the exact phrase `other side closed`, and prints the host and URL of each result. It runs with no API key:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const results = await client.search(
    'connection pool timeout "other side closed" site:github.com OR site:stackoverflow.com',
    { maxResults: 5, snippetMaxLength: 180 },
  );
  for (const result of results) {
    console.log(new URL(result.url).hostname, result.url);
  }
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from urllib.parse import urlsplit

from keenable import Keenable

client = Keenable()  # keyless: no API key needed to try it
results = client.search(
    'connection pool timeout "other side closed" site:github.com OR site:stackoverflow.com',
    max_results=5,
    snippet_max_length=180,
)
for result in results:
    print(urlsplit(result.url).hostname, result.url)
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"fmt"
	"log"
	"net/url"

	"github.com/keenableai/keenable-sdk/go"
)

func main() {
	client, err := keenable.New(nil) // keyless: no API key needed to try it
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	snippetCap := 180
	results, err := client.Search(context.Background(),
		`connection pool timeout "other side closed" site:github.com OR site:stackoverflow.com`,
		&keenable.SearchOptions{MaxResults: 5, SnippetMaxLength: &snippetCap})
	if err != nil {
		log.Fatal(err)
	}
	for _, result := range results.Results {
		host := ""
		if u, err := url.Parse(result.URL); err == nil {
			host = u.Hostname()
		}
		fmt.Println(host, result.URL)
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, SearchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // keyless: no API key needed to try it
    let results = client
        .search_with(
            r#"connection pool timeout "other side closed" site:github.com OR site:stackoverflow.com"#,
            &SearchOptions {
                max_results: Some(5),
                snippet_max_length: Some(180),
                ..Default::default()
            },
        )
        .await?;
    for result in &results {
        let host = result.url.split('/').nth(2).unwrap_or_default();
        println!("{} {}", host, result.url);
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "connection pool timeout \"other side closed\" site:github.com OR site:stackoverflow.com",
    "max_results": 5,
    "snippet_max_length": 180
  }'
```

You see 5 results, each on `github.com` or `stackoverflow.com`. This run was made on 19 November 2026:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
github.com https://github.com/github/copilot-cli/issues/3257
github.com https://github.com/nodejs/undici/issues/1415
stackoverflow.com https://stackoverflow.com/questions/76931498/typeerror-terminated-cause-socketerror-other-side-closed-in-fetch-nodejs?answertab=scoredesc
stackoverflow.com https://stackoverflow.com/questions/61076334/errors-shown-by-k6-when-reaching-a-bigger-number-of-virtual-users?rq=3
github.com https://github.com/openclaw/openclaw/issues/71784
```

`OR` binds only the two `site:` terms next to it, so `connection pool timeout` and the quoted phrase apply to both sites.

## Build a query

Start from a plain-language description, then add one operator per hard rule:

| You want | Add to the query | Example `query` |
| - | - | - |
| Pages with the exact wording | The words in quotes | `undici "other side closed"` |
| Pages on any of several sites | `site:` terms joined by `OR` | `keyboard reviews site:wired.com OR site:theverge.com` |
| Pages under one path of a site | `site:` with the path | `async runtime site:github.com/tokio-rs` |
| No pages from one site | `-site:` | `python 3.14 release notes -site:python.org` |
| No pages with a phrase | `-` before the quoted phrase | `postgres hosting comparison -"sponsored post"` |
| Either of two phrases inside a longer query | The alternatives in parentheses | `keyboard ("hall effect" OR "magnetic switch") review` |

A word with no operator is never a hard filter. To require a word, quote it.

## Operator or parameter

Some filters exist both as an operator and as a request parameter. Keep each kind of filter in one place:

| Filter | Use | Instead of |
| - | - | - |
| One site | The `site` parameter | `site:` in the query |
| Several sites | `site:a.com OR site:b.com` in the query | Several requests |
| Leave out one site | `-site:` in the query, or `exclude_domains` | Dropping results in your own code |
| Leave out a list of sites | The `exclude_domains` parameter, up to 1,000 distinct hosts | A long chain of `-site:` terms |
| Leave hosts out of one site | `site` with `exclude_domains` | `site` with `-site:` in the query |
| A date window | `published_after` and the other [date filters](/guides/filter-by-date) | Dates in the query text |

See [Filter by domain](/guides/filter-by-domain) for the `site` and `exclude_domains` parameters in depth.

## Common mistakes

| Wrong | Right | Why |
| - | - | - |
| `"query": "-site:reddit.com"` | Add search terms: `keyboard reviews -site:reddit.com` | A query of only operators returns `400` with `query must contain search terms, not only operators`. |
| `"query": "site:python.org"` | `release notes site:python.org` | A query of only `site:` terms searches for the site name and adds a `warning` to the response. |
| `site:wired.com or site:theverge.com` | `site:wired.com OR site:theverge.com` | `OR` and `NOT` work only in capitals. In lower case they're ordinary words. |
| `- site:reddit.com` | `-site:reddit.com` | A `-` with a space after it is read as a word, not an operator. |
| `"site": "python.org"` with `-site:docs.python.org` in the query | `"site": "python.org"` with `"exclude_domains": ["docs.python.org"]` | Put every site filter in one place. To leave hosts out of one site, send `exclude_domains` with `site`. |
| `react OR vue performance` to require one of two words | `("react" OR "vue") performance` | `OR` between plain words doesn't make them hard filters. Both stay descriptions that Keenable ranks by. |

A query that doesn't parse never fails. An unbalanced quote or parenthesis, or a dangling `OR`, is read as plain words, and the search still runs.

## In the SDKs, CLI and MCP

Operators are part of the query string, so every client takes them unchanged: the first argument of `search` in each SDK, the query argument of `keenable search` in the [CLI](/cli), and `query` in the MCP tool `search_web_pages` (see [MCP server](/mcp-server#available-tools)).

## API reference

* [Search operators](/api-reference/search#search-operators): every operator and its rules.
* [Search request](/api-reference/search#request): `query`, `site` and `exclude_domains` in full.
* [Write the query](/best-practices#describe-the-page-you-want): describe the page you want before you add operators.


---

# Web search API for AI agents
Source: https://docs.keenable.ai/products/search

Give your agent ranked web pages with excerpts ready to cite. Try it with no API key. Code, cost per mode, filters by site, date and domain, and gotchas.

Search gives your agent ranked web pages, each with an excerpt of its text, ready for a model to cite. You can try it with no account or API key: see [Keyless access](/guides/keyless-access).

## Run a search

This sample runs one search with no account or API key and prints the top 3 results as a numbered block you can paste into a prompt:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const results = await client.search("fastest inference providers 2026", { maxResults: 3 });
  console.log(results.toContext());
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # keyless: no API key needed to try it
results = client.search("fastest inference providers 2026", max_results=3)
print(results.to_context())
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
	client, err := keenable.New(nil) // keyless: no API key needed to try it
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	results, err := client.Search(context.Background(), "fastest inference providers 2026",
		&keenable.SearchOptions{MaxResults: 3})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(results.ToContext(nil))
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, SearchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // keyless: no API key needed to try it
    let results = client
        .search_with(
            "fastest inference providers 2026",
            &SearchOptions {
                max_results: Some(3),
                ..Default::default()
            },
        )
        .await?;
    println!("{}", results.to_context());
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{"query": "fastest inference providers 2026", "max_results": 3}'
```

You see one `[n] Title (url)` header per result, followed by an excerpt of the page:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
[1] Hugging Face Inference Providers · Supported Models (https://huggingface.co/inference)
…

[2] Fastest LLM Inference Provider 2026: TTFT, tok/s, p99 (https://openbenchmarks.com/inference/fastest-inference-provider) - published 2026-09-03T00:00:00Z
Baseten recorded the lowest end-to-end p99 latency at 3.23 seconds on this run, with a median of 331 ms…

[3] Best LLM Inference Providers Compared for 2026 - SiliconFlow (https://siliconflow.com/articles/the-best-inference-provider-for-llms)
…
```

The SDK tabs print this block with `to_context()`. The curl tab prints the raw JSON instead: a `results` array whose items have `title`, `url` and `snippet`, in ranked order, most relevant first.

Without an API key, call the `/public` paths and send an `X-Keenable-Title` header that names your app. Without it, the API returns `400` with `missing_app_title`. This command runs a keyless search and prints each result's title and URL:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -s -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: my-app" \
  -d '{"query": "fastest inference providers 2026", "max_results": 3}' \
  | jq -r '.results[] | "\(.title)\t\(.url)"'
```

Your agent cites each source by its number. Map the number back to its URL to show the link. [Ground answers with citations](/guides/ground-answers-with-citations) shows the whole loop.

## Cost

Each search is billed by the mode that served it. Keyless calls are free. [Rate limits](/rate-limits) cap them.

| Mode | What you get | SKU |
| - | - | - |
| `pro` (default) | Deeper retrieval | `search.pro` |
| `realtime` | The fastest results | `search.realtime` |

A search costs \$4 per 1,000 at standard prices, and your organization can have its own. Read what a call cost from the `usage` object in the response. See [Balance and usage](/credits#what-a-call-costs) for the allowance and how usage is reported.

## Key parameters

This sample limits results to one site and to pages published since 1 January 2026, and returns 5 results:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const results = await client.search("post-training quantization results", {
    site: "arxiv.org",
    publishedAfter: "2026-01-01",
    maxResults: 5,
  });
  for (const result of results.results) {
    console.log(result.title);
    console.log(result.url);
  }
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # keyless: no API key needed to try it
results = client.search(
    "post-training quantization results",
    site="arxiv.org",
    published_after="2026-01-01",
    max_results=5,
)
for result in results:
    print(result.title)
    print(result.url)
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
	client, err := keenable.New(nil) // keyless: no API key needed to try it
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	results, err := client.Search(context.Background(), "post-training quantization results",
		&keenable.SearchOptions{
			Site:           "arxiv.org",
			PublishedAfter: "2026-01-01",
			MaxResults:     5,
		})
	if err != nil {
		log.Fatal(err)
	}
	for _, result := range results.Results {
		fmt.Println(result.Title)
		fmt.Println(result.URL)
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, SearchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // keyless: no API key needed to try it
    let results = client
        .search_with(
            "post-training quantization results",
            &SearchOptions {
                site: Some("arxiv.org".into()),
                published_after: Some("2026-01-01".into()),
                max_results: Some(5),
                ..Default::default()
            },
        )
        .await?;
    for result in &results {
        println!("{}", result.title);
        println!("{}", result.url);
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "post-training quantization results",
    "site": "arxiv.org",
    "published_after": "2026-01-01",
    "max_results": 5
  }'
```

You see 5 titles and URLs, all on `arxiv.org`.

| Parameter | What it does | Example |
| - | - | - |
| `query` | The search query. Required. | `"post-training quantization results"` |
| `site` | Restricts results to one site. | `"arxiv.org"` |
| `exclude_domains` | Leaves these hosts and their subdomains out of the results. A suffix with a leading dot, such as `.gov`, leaves out every host under it. Up to 1,000 entries. | `["pinterest.com", "quora.com"]` |
| `published_after` / `published_before` | Keeps pages published at or after / at or before this point in time. Accepts a date, an ISO 8601 timestamp or a relative delta such as `7d`. | `"2026-01-01"` |
| `acquired_after` / `acquired_before` | Keeps pages Keenable acquired at or after / at or before this point in time. Same formats as above. | `"30d"` |
| `max_results` | Maximum number of results, 1 to 50. Defaults to 10. | `5` |
| `mode` | `pro` for deeper retrieval, `realtime` for the fastest results. Picks the SKU. | `"realtime"` |
| `snippet_max_length` | Maximum length of each result's `snippet`, 180 to 10000 characters. | `500` |
| `disable_cards` | Set to `true` to replace cards (results Keenable writes for prices, exchange rates or company facts) with ordinary web pages. Defaults to `false`. | `true` |
| `moderation` | `moderate` or `strict`. Results judged unsafe at that level are removed and not replaced, so fewer can come back. Works only with `mode` `pro` or `realtime`. Leave it out for no moderation. | `"moderate"` |

`exclude_domains` takes host names, and public suffixes with a leading dot such as `.gov`. A path or a wildcard on a host, such as `*.un.org`, returns `400`. See [Exclude domains](/api-reference/search#exclude-domains) for the rules.

`moderation` in any mode other than `pro` or `realtime` returns `400`. It replaces `safety_mode`, which is deprecated and stops working on 1 March 2027. See [Moderation replaces safety_mode](/changelog/2026-11-moderation) for a sample request, the migration and every error it returns.

The query itself takes operators: `"exact phrase"`, `site:a.com OR site:b.com` for several sites, and `-site:a.com` or `-"phrase"` to leave pages out. See [Search operators](/api-reference/search#search-operators).

A date on a `_before` bound covers the whole day in UTC. See [Date and time filters](/api-reference/search#date-and-time-filters) for every accepted format.

For step-by-step examples, see [Filter by date](/guides/filter-by-date), [Filter by domain](/guides/filter-by-domain) and [Choose a search mode](/guides/choose-a-search-mode).

Every SDK accepts `pro` or `realtime` for `mode`. To send `disable_cards` from an SDK, pass `disable_cards=True` in Python, `disableCards: true` in TypeScript, `DisableCards: true` in Go or `disable_cards: true` in Rust. See [SDKs](/sdks#methods).

## Gotchas

Read each result's text from `snippet`. The `description` field is deprecated and always empty. See [Versioning and deprecation](/versioning).

## Next steps

* [Best practices](/best-practices): write better queries and keep results small.
* [Guides](/guides): filter by date or domain, search then fetch, and cite sources.
* [Search API reference](/api-reference/search): every request parameter and response field.
* [Fetch](/products/fetch): read the full text of a page you found.
* [Benchmarks](/benchmarks): speed on Artificial Analysis and the open NEEDLE data, with [Evaluate search APIs](/guides/evaluate-search-apis) for a comparison on your own queries.
* [RAG with fresh web results](/recipes/rag-with-fresh-web-results) and [Research loop](/recipes/research-loop): recipes built on search.
* [Monitors](/products/monitors): get new pages about a topic without running the same search again.
* [SDKs](/sdks): install the Python, TypeScript, Go or Rust client.
* [Tool calling](/tool-calling): give an LLM search and fetch as tools.
* [Migrate to Keenable](/migrate): map Tavily, Exa and Brave Search API parameters to Keenable.
* [Errors](/errors): what each status code means and how to fix it.
* Moving from another search API: see the mappings for [Tavily](/migrate/tavily), [Exa](/migrate/exa), [Brave](/migrate/brave), [Perplexity](/migrate/perplexity), [SerpApi and Serper](/migrate/serpapi-serper), [Firecrawl](/migrate/firecrawl), [Parallel](/migrate/parallel), [Jina](/migrate/jina) and [Linkup](/migrate/linkup), or start from [Migrate to Keenable](/migrate).

## Related pages

> [card] [Production checklist](/production)
>
> Ship Keenable search and fetch to production: keys, rate limits, retries with backoff, stopping on 402, timeouts, request IDs in logs and monitoring.

> [card] [Pipecat](/integrations/pipecat)
>
> KeenableWebSearch gives Pipecat voice agents web search and page fetch as function-call tools, tuned for spoken conversation. In Pipecat 1.8.0 and later.

> [card] [Result size](/guides/result-size)
>
> How to set max_results (1 to 50) and snippet_max_length (180 to 10,000) so search results fit your context, and when to send disable_cards for web pages only.
