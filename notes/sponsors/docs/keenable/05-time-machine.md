<!-- Verbatim pages from https://docs.keenable.ai/llms-full.txt, fetched 2026-12-02. Pages: api-reference/time-machine, guides/historical-research -->

# Time Machine: search the web as of a past date
Source: https://docs.keenable.ai/api-reference/time-machine

Search and read the web as Keenable captured it at a past moment, given by as_of. Nothing published later can appear. Early Access.

> [!WARNING]
>
> The Time Machine API is in Early Access and can change before general availability.

Time Machine is its own API, separate from [search](/api-reference/search) and [fetch](/api-reference/fetch-post). It searches and reads the web as Keenable captured it at a past moment, given by `as_of`. Every result is a copy of the page captured at or before `as_of`, so nothing published or edited later can appear. Use it to backtest agents and forecasts, to research what was known on a given date, or to build training datasets that can't see the future. For a walkthrough, see [Research the web as of a past date](/guides/historical-research).

| Endpoint | What it does |
| - | - |
| `POST https://api.keenable.ai/v1/time-machine/search` | Searches the web as of `as_of` |
| `POST https://api.keenable.ai/v1/time-machine/fetch` | Reads up to 10 pages as they were at `as_of` |
| `POST https://api.keenable.ai/v1/time-machine/versions` | Lists the times at which Keenable captured one page, in a range of capture times |

All three take a JSON body and only `POST`. Other methods return `405`. The old `/v1/time_machine/*` paths are deprecated. See [Versioning](/versioning#deprecated-now).

## Access

* Send your API key in the `X-API-Key` header.
* Time Machine must be turned on for your organization. If it isn't, every call returns `403` with `Feature not enabled`. To turn it on, email [support@keenable.ai](mailto:support@keenable.ai) with the `request_id` from that response, or ask your Keenable contact.
* Search and fetch bill under their own SKUs: `search.time_machine` at \$4 per 1,000 searches and `fetch.time_machine` at \$4 per 1,000 pages read. Listing versions bills `fetch.time_machine_versions` at \$0, and reading a version is a fetch. See [Pricing](/pricing#what-each-call-costs). If your organization has no balance left, search and fetch return `402` with `Insufficient credits`.
* Time Machine requests count toward your organization's [per-second limit](/rate-limits), together with searches and fetches, and have a [limit of their own](/rate-limits#limits-for-each-kind-of-request) inside it: 20 requests per second by default. Top-ups don't raise the Time Machine limit.
* Most responses carry an `X-Request-Id` header. Include its value when you [report a problem](/errors#report-a-problem).

### Usage

A Time Machine response reports what the call was billed in one `usage` object, in US dollars. This is Keenable's standard usage object: Time Machine reports it first, and other paid endpoints will move to it. [`/v1/search`](/api-reference/search) and [`/v1/fetch`](/api-reference/fetch-post) still report their own [`usage`](/credits#reading-usage-per-call). This example is a fetch that read two pages at the standard price of \$4 per 1,000 pages:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
"usage": {
  "items": [
    { "sku": "fetch.time_machine", "quantity": 2, "price": { "amount": 0.004, "amount_decimal": "0.004", "currency": "usd" } }
  ],
  "total": { "amount": 0.008, "amount_decimal": "0.008", "currency": "usd" }
}
```

* `items` lists what the call used. Each item has `sku`, `quantity` (searches, results past the first 10, pages read or versions listed) and `price`, the price of one unit. Units of one SKU billed at different prices are separate items.
* `quantity` times `price` is the item's share of `total`.
* `total` is what the whole call cost.
* Each amount is a [`Money` object](/api-reference/billing): `amount` is a number for display, `amount_decimal` the same amount as an exact string to add up.
* There is one `usage` per call, at the top level of the response.
* A fetch that billed no page carries no `usage`. Listing versions reports a `$0` item.
* Fetch bills each page Keenable looked up in its store, a `not_captured` page included, and each page that failed after Keenable started reading it. A page refused before the lookup, such as a URL on a private network, isn't billed. If every page fails that way with the same `400`, the call answers with that `400`, and its body carries the `usage` of the billed pages.

## Quick start

Set your API key in the environment, then run the examples below.

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export KEENABLE_API_KEY=...   # your API key
```

**Search**: what was known about the WeWork IPO on 1 September 2019, a month before it was withdrawn.

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -s -X POST "https://api.keenable.ai/v1/time-machine/search" \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"query": "WeWork IPO", "as_of": "2019-09-01T00:00:00Z", "max_results": 3, "snippet_max_length": 200}'
```

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "query": "WeWork IPO",
  "as_of": "2019-09-01T00:00:00Z",
  "results": [
    {
      "title": "WeWork reveals massive $900 million loss in filing to go public",
      "url": "https://cnbc.com/2019/08/14/wework-releases-s-1-filing-for-ipo.html",
      "snippet": "rental company lined up to join a flurry of tech companies going public in 2019. WeWork, which rebranded to the We Company, is widely expected to go public as soon as next month. It was recently",
      "published_at": "2019-08-14T11:16:08Z",
      "acquired_at": "2019-08-25T03:19:43Z"
    },
    {
      "title": "WeWork reveals IPO filing",
      "url": "https://techcrunch.com/2019/08/14/wework-reveals-ipo-filing",
      "snippet": "WeWork, now known as The We Company, released its IPO prospectus Wednesday morning months after filing confidentially to go public. The company indicated plans to raise $1 billion in what is likely a",
      "published_at": "2019-08-14T11:24:51Z",
      "acquired_at": "2019-08-26T10:24:19Z"
    }
  ]
}
```

*(The response contains 3 results and a `usage` object; only 2 results are shown here.)*

**Search with filters**: the same call limited to one domain and a publication window.

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -s -X POST "https://api.keenable.ai/v1/time-machine/search" \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"query": "Uber IPO", "as_of": "2019-06-01T00:00:00Z", "include_domains": ["techcrunch.com"],
       "published_after": "2019-04-01T00:00:00Z", "max_results": 3, "snippet_max_length": 200}'
```

The response has the same shape as the search above.

**Fetch**: one page as it was on 1 September 2019.

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -s -X POST "https://api.keenable.ai/v1/time-machine/fetch" \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"urls": ["https://www.businessinsider.com/wework-ipo-we-company-history-founder-story-timeline-adam-neumann-2019-8"],
       "as_of": "2019-09-01T00:00:00Z", "content": {"max_chars": 300}}'
```

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "as_of": "2019-09-01T00:00:00Z",
  "results": [
    {
      "url": "https://businessinsider.com/wework-ipo-we-company-history-founder-story-timeline-adam-neumann-2019-8",
      "status": "ok",
      "acquired_at": "2019-08-23T12:47:36Z",
      "published_at": "2019-08-14T00:00:00Z",
      "title": "WeWork history, from Manhattan building to $47 billion valuation, IPO",
      "content": " WeWork’s $47 billion parent company, The We Company,  publicly filed its IPO paperwork on Wednesday. WeWork started as one office space in the SoHo neighborhood of New York City. Now it has nearly 800 locations open or coming soon in 124 cities around the world. The We Company is composed of WeW...",
      "truncated": true,
      "total_chars": 1132
    }
  ]
}
```

*(The `usage` object is left out here.)*

Other `as_of` values return other copies of the same URL:

| `as_of` | Result |
| - | - |
| `2019-06-01T00:00:00Z` | `status: "not_captured"`: no copy had been captured yet |
| `2019-09-01T00:00:00Z` | The copy captured on 2019-08-23, shown above |
| `2019-11-01T00:00:00Z` | The copy captured on 2019-09-20, titled *"WeWork history, from single Manhattan building to global company, IPO"* |
| `2026-10-01T00:00:00Z` | The copy captured on 2026-09-16, titled *"WeWork history, from single Manhattan building to pushing out its CEO"* |

## Time format

Every time Time Machine takes (`as_of`, `from`, `to`, `published_after`, `published_before`) is an RFC 3339 timestamp with a time zone, such as `2019-09-01T00:00:00Z` or `2019-09-01T08:00:00-04:00`. Every time it returns is UTC to the second, such as `2019-09-01T00:00:00Z`.

* Any UTC offset works, from `-12:00` to `+14:00`, including `+05:30` and `+05:45`. Keenable converts the time to UTC before it searches, so `2019-09-01T05:30:00+05:30` and `2019-09-01T00:00:00Z` give the same result.
* A time without an offset, such as `2019-09-01T00:00:00`, or a time zone name, such as `Europe/Tallinn`, returns `400`. So does a date without a time, a relative offset such as `30d`, or a Unix epoch. The message names the field and quotes the value you sent.
* Times must fall between `1970-01-01T00:00:00Z` and now. A time in the future returns `400`.
* Leaving `as_of` out means now: you get the latest copy Keenable has.
* Keenable doesn't have copies of every page for every period. When there is no copy, you get an empty result or a `not_captured` status, not an error.

## Search

`POST /v1/time-machine/search`, with a JSON body.

### Request

**query** `string` *required*

What to search for, in words. A URL returns `400`; to read a URL, use [fetch](#fetch).

**as_of** `string`

The moment to search the web as of. Defaults to now. See [Time format](#time-format).

**include_domains** `string[]`

Only results from this domain, such as `["techcrunch.com"]`. Takes one domain for now; more return `400`.

**published_after** `string`

Only pages published after this moment. See [Time format](#time-format).

**published_before** `string`

Only pages published before this moment.

**max_results** `integer` (default: 10)

How many results to return, from `1` to `50`.

**snippet_max_length** `integer`

Maximum snippet length in characters, 180–10,000. Without it, snippets are typically 500–3,500 characters.

**session_id** `string`

Your own ID for grouping related requests. You can send it as the `X-Keenable-Session-Id` header instead.

Any other field returns `400` with the list of supported fields. Date operators inside `query`, such as `published_after:`, return `400`: send them as fields.

### Response

**query** `string`

Your query.

**as_of** `string`

The `as_of` used, in UTC.

**results** `array`

Results, most relevant first. Empty when Keenable has no matching copy from then.

**result**

**title** `string`

The page's title, from the captured copy.

**url** `string`

The page's URL, normalized (for example, without `www.`).

**snippet** `string`

A relevant passage from the captured copy.

**published_at** `string`

The page's publication date, in UTC. Absent when unknown.

**acquired_at** `string`

When Keenable captured this copy of the page, in UTC. Always at or before `as_of`.

**warning** `string`

Present only when the API adjusted your query. For example, a query made only of `site:` operators is searched with the site's name as the search term.

**usage** `object`

What this call was billed: one `search.time_machine` item and, when `max_results` is above 10, a `search.extra_result` item at \$0. Its `quantity` is `max_results` minus 10, the number you asked for, however many results come back. See [Usage](#usage).

## Fetch

`POST /v1/time-machine/fetch`, with a JSON body. Reads each page as Keenable stored it at or before `as_of`. It never fetches the live page.

### Request

**urls** `string[]` *required*

The pages to read: 1 to 10 absolute `http://` or `https://` URLs. `www.` and non-`www.` forms return the same page, but `http://` and `https://` are different URLs. Send each URL once; a repeat returns `400`.

**as_of** `string`

The moment to read the pages as of. Defaults to now, which returns the latest stored copy. See [Time format](#time-format).

**content** `object`

**properties**

**max_chars** `integer` (default: 50000)

Maximum text length per page. Longer text is cut to fit and ends with `...`, and the page has `truncated` set to `true`.

**session_id** `string`

Your own ID for grouping related requests. You can send it as the `X-Keenable-Session-Id` header instead.

### Response

The call returns `200` whenever it ran, with one result per URL, in the order you sent them. A URL that couldn't be read gets a `status` and an `error` instead of failing the call.

**as_of** `string`

The `as_of` used, in UTC.

**results** `array`

One entry per URL.

**result**

**url** `string`

The page's URL, normalized.

**status** `string`

* `ok`: the page was read.
* `not_captured`: Keenable has no copy captured at or before `as_of`. A normal result, not an error.
* `no_content`: the stored copy has no usable text, such as a bot check, a login wall or a paywall. `error.code` says which.
* `failed`: the read failed. Check `error.retryable`.

**acquired_at** `string`

With `ok`: when Keenable captured this copy of the page, in UTC. At or before `as_of`.

**published_at** `string`

With `ok`: the page's publication date in this copy, in UTC. Absent when unknown.

**title** `string`

With `ok`: the page's title in this copy. Absent when unknown.

**author** `string`

With `ok`: the page's author in this copy. Absent when unknown.

**content** `string`

With `ok`: the page's text in this copy.

**truncated** `boolean`

With `ok`: `true` when the text was longer than `content.max_chars` and was cut.

**total_chars** `integer`

With `ok`: the length of the full text in characters.

**error** `object`

When `status` isn't `ok`: `code` (such as `version_not_found` or `target_paywalled`), `message`, `fix`, `retryable` and, when retryable, `retry_after_seconds`. Branch on `code`.

**usage** `object`

What the whole call was billed, as one `fetch.time_machine` item with a `quantity` of the pages billed: pages read, and pages that failed after Keenable started reading them. Pages that weren't billed add nothing, and no result in `results` has a `usage` of its own. See [Usage](#usage).

## Versions

`POST /v1/time-machine/versions`, with a JSON body, lists the times at which Keenable captured one page. To see how the page changed, list its versions, then read the ones you need with [fetch](#fetch). The list carries no text, so it stays short however often Keenable captured the page.

### List versions

This call lists the newest version of each month of 2019 for one page:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -s -X POST "https://api.keenable.ai/v1/time-machine/versions" \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.wework.com/", "from": "2019-01-01T00:00:00Z", "to": "2019-12-31T23:59:59Z",
       "collapse": "month", "limit": 2}'
```

You get one page of versions. The response has this shape. The values are illustrative, and the `usage` object is left out:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "url": "https://www.wework.com/",
  "versions": [
    { "acquired_at": "2019-12-28T06:14:09Z" },
    { "acquired_at": "2019-11-30T21:40:52Z" }
  ],
  "has_more": true,
  "next_cursor": "<next_cursor>"
}
```

If `has_more` is `true`, send the same body again with `cursor` set to `next_cursor` to get the next, older page.

#### Request

**url** `string` *required*

The page to list versions of: an `http://` or `https://` URL of at most 8,192 characters. Leading and trailing whitespace is trimmed. `http://` and `https://` are different URLs. A URL Keenable won't read, such as one on a private network, gets a `403` (`private_url_not_allowed`), as fetch does.

**from** `string`

The earliest capture time to list, inclusive. Defaults to `1970-01-01T00:00:00Z`, the earliest value accepted. How far back copies go depends on the page. See [Time format](#time-format).

**to** `string`

The latest capture time to list, inclusive. Defaults to now. A time before `from`, or in the future, returns `400`.

**collapse** `string` (default: none)

Keeps only the newest version in each UTC period: `hour`, `day`, `week` (an ISO week, starting Monday), `month` or `year`. `none` lists every version.

**limit** `integer` (default: 100)

Versions per page, an integer from `1` to `1000`.

**cursor** `string`

The `next_cursor` of the previous page. Send `url`, `from`, `to` and `collapse` unchanged: a cursor sent with a different value for any of them, or a value that isn't a `next_cursor`, returns `400`.

**session_id** `string`

Your own ID for grouping related requests. You can send it as the `X-Keenable-Session-Id` header instead.

Any other field returns `400` with the list of supported fields.

#### Response

If Keenable never captured the page, or captured no copy in the range, you get `200` with an empty `versions` list. That's a normal result, not an error.

**url** `string`

The page, as you sent it.

**versions** `array`

Versions, newest first.

**version**

**acquired_at** `string`

When Keenable captured this version, in UTC. To read the version, pass this value as `as_of` to [fetch](#read-a-version).

**has_more** `boolean`

`true` if the range holds older versions than this page.

**next_cursor** `string | null`

Pass it as `cursor` to get the next, older page. `null` on the last page.

**usage** `object`

One `fetch.time_machine_versions` item with a `quantity` of the versions returned. Listing versions costs \$0, so its `price` and the `total` are `{"amount": 0, "amount_decimal": "0", "currency": "usd"}`. See [Usage](#usage).

### Read a version

To read a version's text, call [fetch](#fetch) with the page's URL and `as_of` set to that version's `acquired_at`. Fetch returns the newest copy captured at or before `as_of`. The list and fetch count the same versions, so you get exactly the version the list named.

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -s -X POST "https://api.keenable.ai/v1/time-machine/fetch" \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"urls": ["https://www.wework.com/"], "as_of": "2019-12-28T06:14:09Z", "content": {"max_chars": 500}}'
```

Check the result's `status`. When it is `ok`, the result has the version's text in `content` and an `acquired_at` equal to the `as_of` you sent. A stored copy with no usable text comes back as `no_content`, with no `content`. The read is billed as any Time Machine fetch, under `fetch.time_machine`.

## Errors

Errors use the [error body](/errors#error-body) shared by all endpoints. `error` is a short title, `code` is a stable machine-readable code, and `fix` says what to do next. Branch on `code`, not on the text of `error` or `message`. A call that returns an error is not billed and carries no `usage`, with one exception. A fetch whose pages were billed before every page failed with the same `400` answers with that `400`, and its body carries the [`usage`](#usage) of the billed pages. A page that fetch couldn't read is a result with a `status`, not an error response.

| Status | `error` | When |
| - | - | - |
| 400 | `Missing required parameter` | `query`, `urls` or `url` is missing. |
| 400 | `Invalid parameter` | A time isn't an RFC 3339 timestamp with a time zone, or is out of range; a value is out of range; `include_domains` has more than one domain; `query` contains a date operator; `cursor` isn't a `next_cursor` the API returned, or was sent with a different `url`, `from`, `to` or `collapse`; or, for versions, `url` isn't a page URL Time Machine can list versions of. `param` names the parameter. |
| 400 | `Bad request` | An unknown field, a URL as a search query, or a body that isn't a JSON object. Fetch: Keenable couldn't process any of the URLs after it started reading them (`invalid_parameter`, `param` is `url`); this one is billed and carries `usage`. |
| 400 | A `zdr_*` code | Fetch: your organization's zero data retention policy refused every page after Keenable started reading them. This one is billed and carries `usage`. |
| 401 | `Missing authentication` or `Authentication failed` | The API key is missing or invalid. |
| 402 | `Insufficient credits` | Your organization has no balance left. |
| 403 | `Feature not enabled` | Time Machine is not enabled for your organization. |
| 403 | `Upstream forbidden` | Versions: Keenable won't list versions of this URL (`target_blocked`). Retrying won't help. |
| 403 | `Forbidden` | Fetch or versions: the URL points to a private or non-routable address (`private_url_not_allowed`). |
| 405 | `Method not allowed` | A method other than `POST`. The `Allow` header lists the methods the endpoint takes. |
| 429 | `Rate limit exceeded` | Your organization went over its Time Machine limit, 20 requests per second by default, or over its organization limit, which Time Machine shares with search and fetch (`rate_limit_per_second`). The message names the limit. Retry after the `Retry-After` header. |
| 429 | `Rate limit exceeded` | Versions: listing page versions is briefly rate-limited on Keenable's side (`fetch_rate_limited`). Retry after the `Retry-After` header. |
| 503 | `Service unavailable` | Versions: Keenable couldn't list stored page versions (`time_machine_versions_unavailable`). Retry after the `Retry-After` header. |
| 5xx | Varies | A transient failure. Retry with backoff. |


---

# Research the web as of a past date with Time Machine
Source: https://docs.keenable.ai/guides/historical-research

Search the web as of a past date, list the versions Keenable captured of a page, and read one, with Time Machine and curl. What it costs. Early Access.

Find out what the web said on a past date, and how a page changed over time. Time Machine searches and reads the copies of pages that Keenable captured at or before the moment you give in `as_of`, so nothing published or edited later can appear. Use it to research what was known before an event, to backtest an agent or a forecast, or to cite a page as it stood when a decision was made.

> [!NOTE]
>
> No SDK, CLI command or MCP tool calls Time Machine yet. Every example on this page uses curl against `POST /v1/time-machine/*`. Call the same endpoints from your language's HTTP client.

## Before you start

* **An API key.** Time Machine has no keyless endpoint. Send the key in the `X-API-Key` header. See [API keys](/api-keys).
* **Early Access turned on for your organization.** Time Machine is off by default. Until it is on, every call returns `403` with `Feature not enabled` and the code [`time_machine_not_enabled`](/errors#time-machine-not-enabled). To turn it on, email [support@keenable.ai](mailto:support@keenable.ai) with the `request_id` from that response, or ask your Keenable contact. Early Access endpoints can change before general availability. See [Versioning](/versioning).

Set your key in the environment before you run the examples:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export KEENABLE_API_KEY=...   # your API key
```

## What it costs

| Call | SKU | Standard price |
| - | - | - |
| Search as of a date | `search.time_machine` | \$4 per 1,000 searches |
| Read pages as of a date | `fetch.time_machine` | \$4 per 1,000 pages |
| List the versions of a page | `fetch.time_machine_versions` | \$0 |

A fetch bills each page Keenable looked up in its store, including a page that comes back `not_captured` and a page that failed after Keenable started reading it. A page refused before the lookup, such as a URL on a private network, isn't billed. Reading a version is an ordinary Time Machine fetch. A response that billed something reports what it cost in `usage.total`, in US dollars. A fetch that billed no page, such as one whose only URL was refused before the lookup, has no `usage` object, so check for `usage` before you read it. Listing versions reports a `$0` item, so its `usage.total.amount` is `0`. Your organization can have its own prices. See [Pricing](/pricing#what-each-call-costs) and [Usage](/api-reference/time-machine#usage).

Time Machine requests count toward your organization's per-second limit, together with searches and fetches, and have a limit of their own inside it: 20 per second by default. See [Rate limits](/rate-limits#limits-for-each-kind-of-request).

## Search as of a date

Send a query and an `as_of` time. Every result is a copy captured at or before `as_of`. This search asks what was known about the WeWork IPO on 1 September 2019, a month before the IPO was withdrawn:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -s -X POST "https://api.keenable.ai/v1/time-machine/search" \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"query": "WeWork IPO", "as_of": "2019-09-01T00:00:00Z", "max_results": 3, "snippet_max_length": 200}' \
  | jq -r '.results[] | "\(.acquired_at) \(.url)"'
```

You see when Keenable captured each copy, then its URL. Every `acquired_at` is before `as_of`:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
2019-08-25T03:19:43Z https://cnbc.com/2019/08/14/wework-releases-s-1-filing-for-ipo.html
2019-08-26T10:24:19Z https://techcrunch.com/2019/08/14/wework-reveals-ipo-filing
```

`as_of` is an RFC 3339 timestamp with a time zone, such as `2019-09-01T00:00:00Z`. A date without a time, a relative offset such as `30d` or a time in the future returns `400`. See [Time format](/api-reference/time-machine#time-format).

### Narrow the search

Time Machine search takes its own filters:

| Field | What it does |
| - | - |
| `include_domains` | Only results from this domain, such as `["techcrunch.com"]`. One domain for now. |
| `published_after`, `published_before` | Only pages published in this window, as RFC 3339 timestamps. |
| `max_results` | `1` to `50` results. Defaults to `10`. |
| `snippet_max_length` | 180 to 10,000 characters per snippet. |

The search filters from `/v1/search` don't apply here. `site`, `exclude_domains`, `query_time`, `mode` and `moderation` return `400` with a hint. See [Time Machine search](/api-reference/time-machine#search).

## List the versions of a page

To see how one page changed, list the times Keenable captured it. The list carries no text, and listing versions costs \$0. This call lists the newest version in each month of 2019, two per page:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -s -X POST "https://api.keenable.ai/v1/time-machine/versions" \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.wework.com/", "from": "2019-01-01T00:00:00Z", "to": "2019-12-31T23:59:59Z",
       "collapse": "month", "limit": 2}'
```

You get the versions newest first, with a cursor for older ones. The values are illustrative, and the `usage` object is left out:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "url": "https://www.wework.com/",
  "versions": [
    { "acquired_at": "2019-12-28T06:14:09Z" },
    { "acquired_at": "2019-11-30T21:40:52Z" }
  ],
  "has_more": true,
  "next_cursor": "<next_cursor>"
}
```

* `collapse` keeps the newest version in each `hour`, `day`, `week`, `month` or `year`. `none`, the default, lists every version.
* If `has_more` is `true`, send the same body with `cursor` set to `next_cursor` to get the next, older page.
* A page Keenable never captured, or captured no copy of in the range, returns `200` with an empty `versions` list.

## Read a version

To read a version, fetch the page with `as_of` set to that version's `acquired_at`. Fetch returns the newest copy captured at or before `as_of`, which is the version the list named:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -s -X POST "https://api.keenable.ai/v1/time-machine/fetch" \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"urls": ["https://www.wework.com/"], "as_of": "2019-12-28T06:14:09Z", "content": {"max_chars": 500}}' \
  | jq '.results[0] | {status, acquired_at, title, truncated}'
```

Check each result's `status` before you use it:

| `status` | What it means | What to do |
| - | - | - |
| `ok` | The copy has text in `content`, and `acquired_at` says when Keenable captured it. | Use it. |
| `not_captured` | Keenable has no copy of this URL from at or before `as_of`. | For a backtest or any fixed cutoff, keep `as_of`: skip the page or find another source captured by then, because a later copy can hold what happened after the cutoff. If your question allows a later date, try a later `as_of`, or list the versions to see which dates exist. |
| `no_content` | The stored copy has no usable text, such as a bot check, a login wall or a paywall. `error.code` says which. | Pick another version or another page. |
| `failed` | The read failed. | Retry if `error.retryable` is `true`. |

Fetch takes 1 to 10 URLs and an optional `content.max_chars`, and never reads the live page. The fields that `/v1/fetch` takes for a prompt, a schema, links, images and `retrieval` return `400`. See [Time Machine fetch](/api-reference/time-machine#fetch).

## Compare a page across dates

To track how a page changed, read it at several `as_of` times and compare the copies. Each `as_of` returns the copy that was current then:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# Runs in a subshell, so exit stops the loop, not your shell. Answers go to a temporary folder.
(
  tmp=$(mktemp -d) || exit 1
  trap 'rm -rf "$tmp"' EXIT
  url="https://www.businessinsider.com/wework-ipo-we-company-history-founder-story-timeline-adam-neumann-2019-8"
  for as_of in 2019-06-01T00:00:00Z 2019-09-01T00:00:00Z 2019-11-01T00:00:00Z; do
    http_status=$(curl -sS -o "$tmp/page.json" -w '%{http_code}' -X POST "https://api.keenable.ai/v1/time-machine/fetch" \
      -H "X-API-Key: $KEENABLE_API_KEY" \
      -H "Content-Type: application/json" \
      -d "$(jq -n --arg url "$url" --arg as_of "$as_of" '{urls: [$url], as_of: $as_of, content: {max_chars: 300}}')") || exit 1
    if [ "$http_status" != 200 ]; then
      # An API error, such as 403 time_machine_not_enabled: print it and stop.
      echo "$as_of: HTTP $http_status $(jq -r '"\(.code // .error): \(.message)"' "$tmp/page.json" 2>/dev/null)" >&2
      exit 1
    fi
    jq -er --arg as_of "$as_of" '.results[0] | select(.status) | "\($as_of): \(.status) \(.acquired_at // "") \(.title // "")"' \
      "$tmp/page.json" || { echo "$as_of: no result in the response" >&2; exit 1; }
  done
)
```

You see one line per date: `not_captured` before Keenable first captured the page, then the copy that was current on each date, with its capture time and title. Each line is a billed page, the `not_captured` one included. See [Fetch](/api-reference/time-machine#fetch) for this page's copies on each date.

## Cite a page as it was

A claim taken from a past copy is true of that copy, not of the page today. Cite the URL with the copy's `acquired_at`, such as "techcrunch.com/2019/08/14/wework-reveals-ipo-filing, as captured on 2019-08-26". Readers who open the URL see today's version, which can differ. See [Ground answers with citations](/guides/ground-answers-with-citations).

## Common mistakes

| Wrong | Right | Why |
| - | - | - |
| `"as_of": "2019-09-01"` or `"as_of": "2019-09-01T00:00:00"` | `"as_of": "2019-09-01T00:00:00Z"` | Time Machine takes only RFC 3339 timestamps with a time zone. The others return `400`. |
| `query_time` on `/v1/search` to get past copies of pages | `as_of` on `/v1/time-machine/search` | `query_time` is a filter on ordinary search, billed as a search. Over MCP, `query_time` on `search_web_pages` is ordinary search too. Only `/v1/time-machine/*` returns captured copies. |
| `site` or `exclude_domains` on Time Machine search | `include_domains` with one domain | Time Machine search returns `400` for the `/v1/search` filters. |
| Treat `not_captured` as an error and retry | Skip the page or use another source. Try a later `as_of` only if your cutoff can move. | Keenable doesn't have a copy of every page for every period. Retrying returns the same result, and bills the page again. |
| Call the old `/v1/time_machine/search` and `/v1/time_machine/fetch` | `POST /v1/time-machine/search` and `/fetch` | The old paths are deprecated and return `410` from 1 March 2027. See [Versioning](/versioning#deprecated-now). |

## API reference

* [Time Machine](/api-reference/time-machine): every request field, response field and error.
* [Pricing](/pricing#what-each-call-costs): the Time Machine SKUs next to search and fetch.
* [Research loop](/recipes/research-loop): the same search, filter, read and cite steps on today's web.
