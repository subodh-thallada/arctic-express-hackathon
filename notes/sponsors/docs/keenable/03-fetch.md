<!-- Verbatim pages from https://docs.keenable.ai/llms-full.txt, fetched 2026-12-02. Pages: api-reference/deprecated/fetch-get, api-reference/fetch-post, guides/fetch-with-prompt, guides/live-fetch, guides/long-pages, guides/search-then-fetch, products/fetch -->

# Fetch (GET, deprecated) API reference
Source: https://docs.keenable.ai/api-reference/deprecated/fetch-get

GET https://api.keenable.ai/v1/fetch
Deprecated. Fetch one page with GET /v1/fetch. It works until 1 March 2027. New code uses POST /v1/fetch, which reads up to 20 pages per call.

> [!WARNING]
>
> `GET /v1/fetch` and `GET /v1/fetch/public` are deprecated. They keep working until 1 March 2027, and then Keenable removes them. Move to [`POST /v1/fetch`](/api-reference/fetch-post), or `POST /v1/fetch/public` without a key. [Move from GET to POST](/api-reference/fetch-post#move-from-get-to-post) maps each parameter.

This page documents the deprecated `GET /v1/fetch`, for code that already calls it. It reads one web page as clean markdown, or only the part a prompt asks for.

Every response from `GET /v1/fetch` and `GET /v1/fetch/public`, errors included, already carries these headers:

```http theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Deprecation: true
Sunset: Mon, 01 Mar 2027 00:00:00 GMT
Link: <https://docs.keenable.ai/api-reference/fetch-post>; rel="successor-version"
```

See [Versioning and deprecation](/versioning#deprecated-now).

The [API reference](/api-reference) covers the base URL, authentication and the limits both endpoints share.

The official SDKs already call `POST /v1/fetch`. Prefer them (`pip install keenable`, `npm install keenable`, `cargo add keenable`, or the Go module). They read `KEENABLE_API_KEY` from the environment. For raw HTTP, use the curl tab.

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -G https://api.keenable.ai/v1/fetch \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  --data-urlencode "url=https://arxiv.org/abs/2611.00286"
```

```json 200 theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "url": "https://arxiv.org/abs/2611.00286",
  "title": "Quantization of Large Models with Weight Outliers and Sparsity",
  "content": "# Quantization of Large Models with Weight Outliers and Sparsity\n\nComputer Science > Machine Learning\n\n[Submitted on 30 Oct 2026]\n\n**Authors:** Leonidas Tsigkounakis, Abraham Jaeger Mountain, Yilang Zhang, Georgios B. Giannakis\n\n## Abstract\n\nPost-training quantization (PTQ) reduces the memory burden of large model deployment by casting the high precision trained weights to fewer bits. While this promotes memory-efficient inference, it also incurs quantization error that impairs model performance. To compensate for quantization error, the present contribution decomposes the original trained weights into a quantized matrix, a low-rank component, and a sparse matrix that accounts for outlier rows in the weights. Due to analytical intractability and the discrete structure of the decomposition, a simulated annealing search is employed to explore candidate decompositions while avoiding poor local minima. Numerical tests demonstrate the effectiveness of this approach across a broad suite of large language models, including Llama 3.2 1B, Llama 3.2 3B, Llama 3.1 8B, and Qwen2.5 7B, evaluated on natural language generation benchmarks using 4-bit NF4 and FP4 quantizers. The novel method can markedly outperform direct quantization while incurring minimal memory overhead.\n\n- **Comments** Accepted at the NeurIPS 2026 Workshop on On-Device Intelligence: Foundation Models under Real-World Constraints\n- **Subjects** Machine Learning (cs.LG)\n- **Cite as** arXiv:2611.00286 [cs.LG]\n  (or arXiv:2611.00286v1 [cs.LG] for this version)\n  https://doi.org/10.48550/arXiv.2611.00286\n\n## Submission history\n\nFrom: Leonidas Tsigkounakis [view email]  \n[v1] Fri, 30 Oct 2026 19:09:01 UTC (2,827 KB)",
  "truncated": false,
  "total_chars": 1694,
  "description": "",
  "author": "Leonidas Tsigkounakis, Abraham Jaeger Mountain, Yilang Zhang, Georgios B. Giannakis",
  "published_at": "2026-10-30T00:00:00Z"
}
```

## Without a key

`GET /v1/fetch/public` takes the same query parameters and returns the same shape, with no API key:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -G "https://api.keenable.ai/v1/fetch/public" \
  -H "X-Keenable-Title: My App" \
  --data-urlencode "url=https://arxiv.org/abs/2611.00286"
```

The public endpoint requires an `X-Keenable-Title` header with your application's name. If the header is missing, the API returns `400` with `Missing app identifier`. If you call without a key, Keenable limits requests per IP address and charges nothing. See [Authentication](/api-reference#authentication). The playground on this page calls the keyed endpoint.

`GET /v1/fetch/public` is deprecated too. Move keyless calls to `POST /v1/fetch/public`, the keyless twin of `POST /v1/fetch`, with up to 10 URLs per call. See [Fetch (POST) → Without a key](/api-reference/fetch-post#without-a-key).

## Request

Pass everything as query parameters. Only `url` is required. A parameter that isn't listed here returns `400` with `Unknown parameter(s)` and the list of supported parameters. When the name is close to a supported one, such as `maxchars`, the error says which one you meant. See [400 Invalid request parameters](/errors#400-invalid-request).

**url** `string` *required*

The page to read, as an absolute `http` or `https` URL. URL-encode it when it carries its own query string (`curl --data-urlencode` does this for you).

If `url` is missing, the API returns `400` with `"url" is required`. If the value isn't a URL, the message is `Could not parse the provided URL`. A URL without a scheme, such as `example.com`, returns the same message, so start it with `https://` or `http://`. If no page exists at the URL, the API returns `404`.

**max_chars** `integer` (default: 50000)

Hard cap on the characters of `content`. Longer content is cut to fit and ends with `...` (left out when `max_chars` is 3 or less), so `content` is never longer than the number you set. The response then has `truncated` set to `true`, and `total_chars` gives the length of the full page.

Any value that isn't a positive integer returns `400` with `"max_chars": must be a positive integer`. See [Read long pages](/guides/long-pages).

**live** `boolean` (default: false)

Fetch the page from the source now instead of returning Keenable's indexed copy. Without it, Keenable returns its indexed copy if it has one and fetches the page otherwise. Use `live` when you need the current version of a page that changes often.

Any value other than `true` or `false` returns `400` with `"live": must be true or false`. See [Live fetch](/guides/live-fetch).

**prompt** `string`

An instruction for extracting part of the page, at most 2000 characters. When set, a model reads the page and `content` holds only its answer instead of the whole page. On the [TypeScript handbook's Everyday Types page](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html), the prompt above returns `string`, `number`, `boolean`, `bigint`, `symbol`, `null` and `undefined`, one per line.

A prompt longer than 2000 characters returns `400` with `"prompt": must be 2000 characters or less`. See [Fetch with a prompt](/guides/fetch-with-prompt).

**session_id** `string`

Your own ID for grouping related requests, up to 128 characters. You can send it as the `X-Keenable-Session-Id` header instead. If you send both, the header wins.

## Response

A `200` returns the page as markdown. Fields marked **required** are always present; the others are left out when Keenable doesn't know them.

**url** `string` *required*

The page's final address after redirects. It can differ from the `url` you sent: `http://typescriptlang.org/docs/...` comes back as `https://www.typescriptlang.org/docs/...`. Cite this one.

**content** `string` *required*

The page's main text as markdown, with navigation and boilerplate stripped. Headings, lists, links, tables and code blocks are kept. Capped by `max_chars`. With `prompt`, it holds the extraction instead of the page.

**truncated** `boolean`

`true` when the page was longer than `max_chars` and `content` was cut. Cut content ends with `...`, except when `max_chars` is 3 or less.

**total_chars** `integer`

The length of the full page content in characters, before `max_chars` was applied. Equal to the length of `content` when `truncated` is `false`.

**title** `string`

The page title, for example `Quantization of Large Models with Weight Outliers and Sparsity`.

**author** `string`

The author or authors as the page names them, for example `Leonidas Tsigkounakis, Abraham Jaeger Mountain, Yilang Zhang, Georgios B. Giannakis`. Left out when the page names no author.

**published_at** `string`

When the page was published, as an ISO 8601 timestamp in UTC such as `2026-10-30T00:00:00Z`, the same format as on search results. Left out when the publish date is unknown. Earlier versions of the API sent it as Unix seconds (`1793318400`), so code that also reads stored older responses should accept both.

**description** `string` *deprecated*

Always an empty string; read `content`. Kept so older clients don't break; see [Versioning and deprecation](/versioning).

**usage** `object`

What the call was billed. Present on successful calls made with a key. The public endpoint leaves it out. A fetch that Keenable had to make live, because it had no indexed copy, is billed as `fetch.live` even without `live=true`. See [Balance and usage](/credits).

**properties**

**sku** `string` *required*

The billed operation: `search.pro`, `search.realtime`, `fetch` or `fetch.live`.

**amount** `integer` *required*

How many units of the SKU were billed.

**credits** `number` *required*

What the call cost, in credits. One credit is \$0.004.

**paid** `boolean` *required*

`true` if the call drew on your prepaid balance, `false` if it came from the free allowance.

**credits_remaining** `number`

Credits your organization has left after the call: the unused part of the free allowance for the current billing period plus your prepaid balance, in credits of \$0.004. It's negative if your organization is allowed a negative balance and is in debt. It's an estimate that can lag your other calls by a few seconds. Left out if the balance couldn't be read.

**cost** `object`

What the call cost, a [`Money`](/api-reference/billing) object in US dollars. On a page of a [batch fetch](/api-reference/fetch-post), that page's cost. Present with `balance`.

**balance** `object`

What your organization has left after the call, a [`Money`](/api-reference/billing) object in US dollars. The unused free allowance plus your prepaid balance, an estimate that can lag your other calls by a few seconds. See [reading usage per call](/credits#reading-usage-per-call). Left out if the balance couldn't be read.

## Errors

Every error has the same JSON shape, with a short `error` and a `message` that says what to change:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{ "error": "Not found", "message": "The page does not exist at this URL. Check that the URL is correct." }
```

| Status | When | Fix |
| - | - | - |
| [`400`](/errors#400-invalid-request) | A parameter is missing or invalid. `message` names it. | Correct the parameter. Don't retry unchanged. |
| [`401`](/errors#401-missing-key) | No key was sent: `Missing authentication`, code `missing_api_key`. | Send your key in `X-API-Key` or `Authorization: Bearer`. |
| [`401`](/errors#401-invalid-key) | The key is [malformed](/errors#401-malformed-key) or unknown: `Authentication failed`, code `invalid_api_key`. `message` says which. | Copy the full key from the [console](https://app.keenable.ai/console/api-keys), or create a new one. |
| [`402`](/errors#402) | The account is out of funds. | Top up in the console. Don't retry. |
| [`403`](/errors#403) | The key is revoked (`Forbidden`), the target site blocked the fetch (`Upstream forbidden`), or the URL points to a private or internal address. | For the key, use another key. For the site or address, try a different URL. |
| [`404`](/errors#404) | There is no page at this URL. | Check the URL. |
| [`422`](/errors#422) | The page exists but its content couldn't be extracted, for example behind a login or paywall. | Skip the URL. Don't retry the same call. |
| [`429`](/errors#429) | Your rate limit was exceeded, or the target site rate-limited the fetch. | Wait for `Retry-After`, then retry. |
| [`5xx`](/errors#5xx) | Keenable had a server error (`500`), couldn't reach the page (`502`), couldn't check your key (`503`, with `Retry-After`), or the page timed out (`504`). | Retry up to 3 times with backoff, honouring `Retry-After`. |

The body also has a stable `code`, a `fix` and `retryable`. Branch on `code`. Every status and code, with its exact message and fix, is on [Errors](/errors#error-codes).


---

# Fetch (POST) API reference
Source: https://docs.keenable.ai/api-reference/fetch-post

POST https://api.keenable.ai/v1/fetch
Read up to 20 web pages in one call with POST /v1/fetch: markdown, an answer to a prompt, typed JSON, links and images for each URL.

Read up to 20 pages in one call and get one result for each URL, in the order you sent them. Each result is the page as markdown, or what you asked for instead: an answer to a prompt, a JSON object that matches your schema, the page's links and its images.

The [API reference](/api-reference) covers the base URL, authentication and the limits every endpoint shares. The SDKs call this endpoint from `fetch`. See [SDK methods](/sdks#methods).

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  // reads KEENABLE_API_KEY from the environment
  const client = new Keenable();
  const response = await client.fetch(
    [
      "https://www.postgresql.org/support/versioning/",
      "https://nodejs.org/en/about/previous-releases",
    ],
    {
      prompt: "List the supported major versions and when each one stops getting updates, one per line.",
      maxAgeHours: 24, // a stored copy younger than a day, or a live read
    },
  );
  // results[i] is for urls[i]
  for (const page of response.results) {
    if (page.error) {
      console.log("failed:", page.url, page.error.code);
      continue;
    }
    console.log(page.title, page.url);
    console.log(page.content);
  }
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

# reads KEENABLE_API_KEY from the environment
client = Keenable()
response = client.fetch(
    [
        "https://www.postgresql.org/support/versioning/",
        "https://nodejs.org/en/about/previous-releases",
    ],
    prompt="List the supported major versions and when each one stops getting updates, one per line.",
    max_age_hours=24,  # a stored copy younger than a day, or a live read
)
# results[i] is for urls[i]
for page in response.results:
    if page.error:
        print("failed:", page.url, page.error.code)
        continue
    print(page.title, page.url)
    print(page.content)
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

	maxAge := 24.0 // a stored copy younger than a day, or a live read
	resp, err := client.FetchWithOptions(context.Background(),
		[]string{
			"https://www.postgresql.org/support/versioning/",
			"https://nodejs.org/en/about/previous-releases",
		},
		&keenable.FetchOptions{
			Prompt:      "List the supported major versions and when each one stops getting updates, one per line.",
			MaxAgeHours: &maxAge,
		})
	if err != nil {
		log.Fatal(err)
	}
	// Results[i] is for urls[i]
	for _, page := range resp.Results {
		if page.Error != nil {
			fmt.Println("failed:", page.URL, page.Error.Code)
			continue
		}
		fmt.Println(page.Title, page.URL)
		fmt.Println(page.Content)
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, FetchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // reads KEENABLE_API_KEY from the environment
    let opts = FetchOptions {
        prompt: Some(
            "List the supported major versions and when each one stops getting updates, one per line."
                .into(),
        ),
        max_age_hours: Some(24.0), // a stored copy younger than a day, or a live read
        ..Default::default()
    };
    let response = client
        .fetch_with(
            [
                "https://www.postgresql.org/support/versioning/",
                "https://nodejs.org/en/about/previous-releases",
            ],
            &opts,
        )
        .await?;
    // results[i] is for urls[i]
    for page in &response.results {
        if let Some(error) = &page.error {
            println!("failed: {} {}", page.url, error.code.as_deref().unwrap_or_default());
            continue;
        }
        println!("{} {}", page.title, page.url);
        println!("{}", page.content);
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl https://api.keenable.ai/v1/fetch \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "urls": [
      "https://www.postgresql.org/support/versioning/",
      "https://nodejs.org/en/about/previous-releases"
    ],
    "content": {
      "prompt": "List the supported major versions and when each one stops getting updates, one per line."
    },
    "retrieval": {"max_age_hours": 24}
  }'
```

```json 200 theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "results": [
    {
      "url": "https://www.postgresql.org/support/versioning/",
      "title": "PostgreSQL: Versioning Policy",
      "content": "19: November 19, 2031\n18: November 14, 2030\n17: November 8, 2029\n16: November 9, 2028\n15: November 11, 2027\n14: November 12, 2026\n13: November 13, 2025\n12: November 21, 2024\n11: November 9, 2023\n10: November 10, 2022\n9.6: November 11, 2021\n9.5: February 11, 2021\n9.4: February 13, 2020\n9.3: November 8, 2018\n9.2: November 9, 2017\n9.1: October 27, 2016\n9.0: October 8, 2015\n8.4: July 24, 2014\n8.3: February 7, 2013\n8.2: December 5, 2011\n8.1: November 8, 2010\n8.0: October 1, 2010\n7.4: October 1, 2010\n7.3: November 27, 2007\n7.2: February 4, 2007\n7.1: April 13, 2006\n7.0: May 8, 2005\n6.5: June 9, 2004\n6.4: October 30, 2003\n6.3: March 1, 2003",
      "description": "",
      "image": null,
      "favicon": "https://www.postgresql.org/favicon.ico",
      "truncated": false,
      "total_chars": 640,
      "stale": false
    },
    {
      "url": "https://nodejs.org/en/about/previous-releases",
      "title": "Node.js — Node.js Releases",
      "content": "The provided page content does not specify future stop dates or end-of-life dates for the currently supported major versions (v26, v24, v22, and v27); it only provides their \"Last updated\" dates and current statuses (LTS or Alpha).",
      "description": "",
      "author": "@nodejs",
      "published_at": "2026-10-29T00:00:00Z",
      "image": "https://nodejs.org/en/next-data/og/announcement/Node.js%20%E2%80%94%20Node.js%20Releases",
      "favicon": "https://nodejs.org/favicon.ico",
      "truncated": false,
      "total_chars": 231,
      "stale": false
    }
  ]
}
```

## How a call works

* Keenable reads the pages in parallel. `results` has one entry per URL you sent, in the same order: `results[i]` is for `urls[i]`.
* Each entry is either a page or `{"url": ..., "error": {...}}`, where `url` is the URL as you sent it and `error` says why that page failed. A page that fails doesn't fail the call, and the call returns `200`.
* Keenable checks every URL before it reads any page. A URL listed twice in one call, or one that isn't a valid `http` or `https` URL or runs over 8,192 characters, fails the whole call with `400` and `param` set to `urls[i]`. A URL that points to a private or internal address fails the whole call with `403` and `private_url_not_allowed`. Nothing is read or billed. A repeated URL is refused so that no page is read and billed twice in one call.
* The whole call fails, with no `results`, when the request itself can't run: an invalid body or URL, a missing or wrong API key, a balance that can't cover the call or the rate limit. It also fails when every URL fails with the same `400`, `401`, `402` or `403` error, such as a `content.schema` that Keenable can't use. The call then returns that error. See [Errors](#errors).
* A call counts as one request toward your organization's [rate limit](/rate-limits), however many URLs it has.
* Each page read is billed at the fetch price, so a call that reads 20 pages costs 20 times one page. A page that fails isn't billed in the cases listed under What isn't billed on [Pricing](/pricing). Before any page is read, your free allowance and balance must cover every URL in the call. If they don't, the call returns `402` with `insufficient_credits` and reads nothing.

## What each page returns

`content` sets what each page carries. Every field in it is optional.

| Send in `content` | Each page in `results` |
| - | - |
| Nothing | `content` holds the page as markdown, up to 50,000 characters. |
| `{"max_chars": 20000}` | `content` is cut to 20,000 characters, and `truncated` is `true` when the page was longer. |
| `{"prompt": "..."}` | A model reads the page, and `content` holds only its answer to the prompt. |
| `{"schema": {...}}` | `content` keeps the page, and `structured` holds a JSON object that matches your schema. |
| `{"links": 50}` | `links` holds up to 50 of the page's links, each as `{url, text}`. |
| `{"images": 10}` | `images` holds up to 10 of the page's images, each as `{url, alt}`. |

Every page also carries `image`, its main image, and `favicon`, the site's icon. You don't need to ask for them. Either is `null` when the page has none.

The default of 50,000 characters per page is for the HTTP API. Other ways of calling fetch differ when you don't set a cap:

| Called from | Cap when you don't set one | Option |
| - | - | - |
| HTTP (`POST /v1/fetch`, `POST /v1/fetch/public`) | 50,000 characters per page | `content.max_chars` |
| SDKs and [CLI](/cli) | 50,000 characters per page, the HTTP default: they send a cap only when you set one | `max_chars` (Python, Rust), `maxChars` (TypeScript), `MaxChars` (Go), `--max-chars` (CLI) |
| [MCP server](/mcp-server) `fetch_page_content` | 20,000 characters split evenly across the pages: 20,000 for one URL, 1,000 each for 20 | `max_chars`, per page |

Characters are counted as Unicode code points. Every cap is 1 or more, with no upper limit.

Write `prompt` as an instruction or a question about the page, such as `List the pricing tiers with their monthly prices`.

`schema` takes a [JSON Schema](https://json-schema.org/) whose root has `"type": "object"`. If the page is read but the answer can't be made, the page still comes back with `answer_error` in place of `structured`. `answer_error.code` is one of `summary_input_too_long`, `summary_no_content`, `summary_truncated`, `summary_schema_mismatch` and `summary_failed`.

## Where pages come from

`retrieval` and its `max_age_hours` are optional. Leave both out to get Keenable's indexed copy of a page, whatever its age, when that copy can be used. Keenable reads the page live from its source instead in these cases:

* It has no indexed copy of the page.
* The indexed copy is an error page, a bot wall or empty.
* The page changes often, such as a price, score, status or news front page.

`retrieval.max_age_hours` sets where each page is read from:

| Send in `retrieval` | What each page is read from |
| - | - |
| Nothing | The indexed copy when it can be used, otherwise a live read. |
| `{"max_age_hours": 24}` | The indexed copy if it's younger than 24 hours. An older copy is read again live. |
| `{"max_age_hours": 0}` | A live read. |
| `{"max_age_hours": -1}` | The latest indexed copy, whatever its age. Keenable never reads the page live. |

`max_age_hours` accepts exactly these values:

* Left out: the indexed copy when it can be used, otherwise a live read.
* `-1`: the indexed copy only.
* A number of hours from `0` to `720` (30 days), both included. It's a number, so fractions work: `0.5` is 30 minutes and `0.25` is 15 minutes.

Any other value returns `400` with `invalid_parameter`. That includes a number between `-1` and `0`, such as `-0.5`, any other negative number, and anything over `720`.

Send `-1` when your agent must never touch the live web, such as during [reinforcement learning training](/guides/rl-training). `-1` works with `content.prompt`, `content.schema`, `content.links` and `content.images`. Keenable runs them over its indexed copy and doesn't contact the page's site. A page with no indexed copy fails in its entry with `404` and [`not_stored`](/errors#not-stored), and the other pages still come back.

This request reads one page with `-1` and a prompt. It prints the answer, or the error code if the page failed:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  // reads KEENABLE_API_KEY from the environment
  const client = new Keenable();
  const { results } = await client.fetch(["https://www.postgresql.org/support/versioning/"], {
    prompt: "List the supported major versions, one per line.",
    maxAgeHours: -1, // the indexed copy only, never the live page
  });
  const page = results[0];
  if (page.error) {
    console.log("failed:", page.url, page.error.code); // not_stored: no indexed copy
    return;
  }
  console.log(page.title);
  console.log(page.content);
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

# reads KEENABLE_API_KEY from the environment
client = Keenable()
page = client.fetch(
    ["https://www.postgresql.org/support/versioning/"],
    prompt="List the supported major versions, one per line.",
    max_age_hours=-1,  # the indexed copy only, never the live page
).results[0]
if page.error:
    print("failed:", page.url, page.error.code)  # not_stored: no indexed copy
else:
    print(page.title)
    print(page.content)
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

	storedOnly := -1.0 // the indexed copy only, never the live page
	resp, err := client.FetchWithOptions(context.Background(),
		[]string{"https://www.postgresql.org/support/versioning/"},
		&keenable.FetchOptions{
			Prompt:      "List the supported major versions, one per line.",
			MaxAgeHours: &storedOnly,
		})
	if err != nil {
		log.Fatal(err)
	}
	page := resp.Results[0]
	if page.Error != nil {
		fmt.Println("failed:", page.URL, page.Error.Code) // not_stored: no indexed copy
		return
	}
	fmt.Println(page.Title)
	fmt.Println(page.Content)
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, FetchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // reads KEENABLE_API_KEY from the environment
    let opts = FetchOptions {
        prompt: Some("List the supported major versions, one per line.".into()),
        max_age_hours: Some(-1.0), // the indexed copy only, never the live page
        ..Default::default()
    };
    let response = client
        .fetch_with(["https://www.postgresql.org/support/versioning/"], &opts)
        .await?;
    let page = &response.results[0];
    if let Some(error) = &page.error {
        // not_stored: no indexed copy
        println!("failed: {} {}", page.url, error.code.as_deref().unwrap_or_default());
        return Ok(());
    }
    println!("{}", page.title);
    println!("{}", page.content);
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl https://api.keenable.ai/v1/fetch \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "urls": ["https://www.postgresql.org/support/versioning/"],
    "content": {"prompt": "List the supported major versions, one per line."},
    "retrieval": {"max_age_hours": -1}
  }'
```

You see the page title and the answer read from the indexed copy. If Keenable has no indexed copy of the page, you see `failed:`, the URL and `not_stored`.

Without `-1`, two calls for the same URL can return different versions of the page. A page that changes often is read live on each call, and Keenable updates its indexed copy when it reads the page again. On a call with an API key, each page's `usage.sku` says which one you got: `fetch` for the indexed copy, `fetch.live` for a live read.

When you send `max_age_hours`, including `0` and `-1`, each page has `stale`. It's `true` when the page you got is an older indexed copy, returned because a fresh read failed. Otherwise it's `false`.

## Billing

* Each page that comes back without an error is billed as one fetch at the [standard fetch prices](/pricing#what-each-call-costs): `fetch` for Keenable's indexed copy, `fetch.live` for a live read.
* A page that fails is not billed in the cases listed under [What isn't billed](/pricing).
* `prompt`, `schema`, `links` and `images` don't change the price.
* Each page carries its own `usage` object. See [Balance and usage](/credits).

## Without a key

`POST /v1/fetch/public` takes the same body and returns the same shape, with no API key and up to 10 URLs per call:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST "https://api.keenable.ai/v1/fetch/public" \
  -H "X-Keenable-Title: My App" \
  -H "Content-Type: application/json" \
  -d '{ "urls": ["https://www.postgresql.org/support/versioning/"] }'
```

You get `{"results": [...]}` with one entry for each URL, the page or its error, as on the keyed endpoint.

* The public endpoint requires your application's name, in the `X-Keenable-Title` header or the `keenable_title` query parameter. Without either, the API returns `400` with `Missing app identifier`.
* `urls` takes 1 to 10 URLs. More than 10 returns `400` with `invalid_parameter` on `urls`, and no page is read.
* Each URL counts as one request toward the keyless per-second and hourly limits. If the call's URLs don't fit in what's left, the API returns `429` and reads no page.
* Keyless calls are free, and their pages carry no `usage`. Keenable limits them per IP address. `GET` and `POST` on `/v1/fetch/public` share one limit.
* Some sites can't be read without a key. For those, `results[0].error` has the code `public_domain_requires_api_key`.

On `POST /v1/fetch`, a call without a key returns `401` with `missing_api_key`. Send the key in `X-API-Key` or as `Authorization: Bearer`. See [Authentication](/api-reference#authentication). The playground on this page calls the keyed endpoint. To try the keyless endpoint in a playground, open [Fetch without a key](/api-reference/fetch-public).

## Limits

| Limit | Value |
| - | - |
| URLs per call | 1 to 20 |
| Each URL | up to 8,192 characters, sent once per call |
| How a call counts against the rate limit | 1 request, however many URLs |
| `content.max_chars` | 1 or more, default 50,000 |
| `content.prompt` | up to 2,000 characters |
| `content.schema` | up to 20,000 characters as compact JSON |
| `content.links` | 1 to 1,000 |
| `content.images` | 0 to 25 |
| `retrieval.max_age_hours` | `-1`, or 0 to 720 with fractions allowed |

## Request

Send a JSON object with `Content-Type: application/json`. Only `urls` is required. A field that isn't listed here, at the top level or inside `content` or `retrieval`, returns `400` with `unknown_parameter`, and the message lists the supported fields. To group the calls of one agent task, send the `X-Keenable-Session-Id` header.

**urls** `string[]` *required*

The pages to read: 1 to 20 absolute `http` or `https` URLs, each up to 8,192 characters and each listed once. Send `urls` even for one page. If `urls` is missing, the API returns `400` with `missing_parameter`. If it isn't an array of 1 to 20 non-empty strings, the API returns `400` with `invalid_parameter`. If one URL is listed twice, isn't a valid URL or is too long, the API returns `400` with `invalid_parameter` and `param` set to that entry, such as `urls[2]`, and reads no page. If one points to a private or internal address, the API returns `403` with `private_url_not_allowed` and `param` set to that entry, and reads no page.

**content** `object`

What each page carries. See [What each page returns](#what-each-page-returns).

**properties**

**max_chars** `integer` (default: 50000)

The most characters of `content` per page, 1 or more. Longer content is cut to fit and ends with `...`, and the page then has `truncated` set to `true`.

**prompt** `string`

What you want from each page, up to 2,000 characters. A model reads each page, and its `content` holds only the answer. An empty prompt returns `400` with `invalid_parameter`.

**schema** `object`

A JSON Schema whose root has `"type": "object"`. Each page gets `structured`, an object that matches it, or `answer_error`. A schema that isn't an object with that root, is over 20,000 characters as compact JSON or has a `$ref` outside itself returns `400` with `invalid_parameter` on `content.schema`.

**links** `integer`

The most links to return per page, 1 to 1,000. Leave it out for none.

**images** `integer`

The most images to return per page, 0 to 25. Leave it out, or send `0`, for none.

**retrieval** `object`

Optional. Where each page is read from. Leave it out to get Keenable's indexed copy when it can be used. See [Where pages come from](#where-pages-come-from).

**properties**

**max_age_hours** `number`

Optional. Use Keenable's indexed copy only if it's younger than this many hours, 0 to 720. `0` always reads the page live. `-1` reads only the indexed copy, of any age, and never the live page. A page with no indexed copy then fails with `not_stored`. Fractions work. Leave it out for a usable indexed copy of any age.

## Response

A `200` returns `{"results": [...]}`, with one entry per URL in `urls`, in the same order.

**results** `object[]` *required*

Each entry is a page, or an error for that URL.

**a page: properties**

**url** `string` *required*

The page's final address after redirects. It can differ from the URL you sent. Cite this one.

**content** `string` *required*

The page's main text as markdown, capped by `max_chars`. With `prompt`, the model's answer instead.

**truncated** `boolean`

`true` when `content` was cut to `max_chars`.

**total_chars** `integer`

The length of the full content in characters, before `max_chars` was applied.

**title** `string`

The page title. Left out when the page has none.

**author** `string`

The author as the page names them. Left out when the page names none.

**published_at** `string`

When the page was published, as an ISO 8601 timestamp in UTC. Left out when it's unknown.

**image** `string | null` *required*

The page's main image, or `null`. Always present: you don't need to ask for it.

**favicon** `string | null` *required*

The site's icon, or `null`. Always present: you don't need to ask for it.

**images** `object[]`

`{url, alt}` for each image, when you sent `content.images`. `alt` is `null` when the page gives none.

**links** `object[]`

`{url, text}` for each link, when you sent `content.links`. `text` is `null` when the link has none.

**structured** `object`

The answer that matches `content.schema`.

**answer_error** `object`

`{code, message}` when you sent `content.schema` and the answer couldn't be made.

**stale** `boolean`

Present when you sent `retrieval.max_age_hours`. `true` when the page is an indexed copy older than you asked for. See [Where pages come from](#where-pages-come-from).

**description** `string` *deprecated*

Always an empty string; read `content`.

**usage** `object`

What this page was billed, with `sku`, `amount`, `credits`, `paid`, `credits_remaining`, and the `cost` and `balance` in US dollars. See [Balance and usage](/credits#reading-usage-per-call).

**an error: properties**

**url** `string` *required*

The URL as you sent it.

**error** `object` *required*

Why the page failed: `status`, the HTTP status of that page's error, plus the fields of an error response, such as `error`, `message`, `code`, `type`, `fix` and `retryable`. A retryable error has `retry_after_seconds`. Branch on `code`. Every code is on [Errors](/errors#error-codes).

### A full page

This call reads one page as markdown, with no prompt, capped at 700 characters:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST "https://api.keenable.ai/v1/fetch/public" \
  -H "X-Keenable-Title: My App" \
  -H "Content-Type: application/json" \
  -d '{ "urls": ["https://www.postgresql.org/support/versioning/"], "content": { "max_chars": 700 } }'
```

You get the page's main text as markdown, with links kept. The page is longer than the cap, so `content` ends with `...`, `truncated` is `true` and `total_chars` gives the full length:

```json Example response · content changes with the page theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "results": [
    {
      "url": "https://www.postgresql.org/support/versioning/",
      "title": "PostgreSQL: Versioning Policy",
      "content": "# Versioning Policy\n\n The PostgreSQL Global Development Group releases a new major version containing new features about once a year. Each major version receives bug fixes and, if need be, [security](https://postgresql.org/support/security/) fixes that are released at least once every three months in what we call a \"minor release.\" For more information on the minor release schedule, you can view the [minor release roadmap](https://postgresql.org/developer/roadmap/).\n\n If the release team determines that a critical bug or security fix is too important to wait until the regularly scheduled minor release, it may make a release available outside of the minor release roadmap.\n\n The PostgreSQL ...",
      "description": "",
      "image": null,
      "favicon": "https://www.postgresql.org/favicon.ico",
      "truncated": true,
      "total_chars": 4623
    }
  ]
}
```

`author` and `published_at` appear when the page names them. `stale` appears only when you send `retrieval.max_age_hours`. With an API key on `POST /v1/fetch`, each page also carries `usage`, as in the next example. The `...` counts toward `max_chars`.

### A page and a failed URL

This response shows the shape of a call with two URLs: one page, with its text left out, and one URL that failed:

```json Example response · shape only theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "results": [
    {
      "url": "https://www.postgresql.org/support/versioning/",
      "title": "...",
      "content": "...",
      "truncated": false,
      "total_chars": 0,
      "description": "",
      "image": null,
      "favicon": null,
      "stale": false,
      "usage": { "sku": "fetch", "amount": 1, "credits": 1, "paid": false }
    },
    {
      "url": "https://example.com/missing-page",
      "error": {
        "status": 404,
        "error": "Not found",
        "message": "The page does not exist at this URL. Check that the URL is correct.",
        "code": "page_not_found",
        "type": "target_error",
        "retryable": false
      }
    }
  ]
}
```

## Errors

A page that can't be read doesn't fail the call. The call returns `200`, and that URL's entry in `results` is `{"url": ..., "error": {...}}`, with the page's status in `error.status`. Branch on `error.code`:

| `error.status` | `error.code` | What happened | Retry? |
| - | - | - | - |
| `403` | [`target_blocked`](/errors#target-blocked) | The site refused Keenable's fetcher, for example with a bot check or an access rule. Your key is not the cause. | No. Fetch another source. |
| `404` | [`page_not_found`](/errors#page-not-found) | The site says the page doesn't exist. | No. Check the URL. |
| `404` | [`not_stored`](/errors#not-stored) | You sent `max_age_hours: -1` and Keenable has no indexed copy. | No. Send `0` to read it live. |
| `422` | [`target_paywalled`](/errors#target-paywalled) | The page needs a login or a subscription, so there is no content to return. | No. Fetch another source. |
| `422` | [`content_not_extracted`](/errors#content-not-extracted) | The page was reached but has no readable text. | No. Fetch another source. |
| `422` | [`target_wrong_page`](/errors#target-wrong-page) | The site served a different page, such as a redirect to its home page. | No. Check the URL. |
| `422` | [`target_http_error`](/errors#target-http-error) | The site answered with an error status. | No. Check the URL. |
| `400` | [`invalid_parameter`](/errors#invalid-parameter) | The page is too long to run `content.prompt` over, or `content.schema` isn't a schema Keenable can use. `param` names the field. A URL that isn't valid fails the whole call instead, before any page is read. | No. Fetch without the prompt, or fix the schema. |
| `400` | [`zdr_prompt_unsupported`](/errors#zdr-prompt-unsupported) | Your organization runs under zero data retention, which doesn't allow `content.prompt`. | No. Fetch without the prompt. |
| `429` | [`fetch_rate_limited`](/errors#fetch-rate-limited), [`target_rate_limited`](/errors#target-rate-limited) | Keenable's fetcher, or the site, rate-limited the read. This is not your own limit. | Yes, after `retry_after_seconds`. |
| `429` | [`public_domain_requires_api_key`](/errors#public-domain-requires-api-key) | On `/v1/fetch/public` only: the site can't be read without a key. | No. Send the call to `/v1/fetch` with an API key. |
| `502` | [`target_unreachable`](/errors#target-unreachable) | A connection, DNS or TLS failure, or a server error on the site. | Yes, up to 3 times. |
| `504` | [`target_timeout`](/errors#target-timeout) | The page took too long to respond. | Yes, up to 3 times. |
| `500` | [`fetcher_unavailable`](/errors#fetcher-unavailable) | Keenable's fetcher failed. The URL is not the cause. | Yes, after `retry_after_seconds`. |
| `500` | [`fetch_mode_unavailable`](/errors#fetch-mode-unavailable) | The way Keenable reads this page is turned off for now on its side. | Yes, after `retry_after_seconds`. |

These are the common codes. Every code, with its exact message and fix, is on [Errors](/errors#error-codes). When every URL in the call fails with the same `400`, `401`, `402` or `403` and the same code, the call returns that error instead of `200`. So a one-URL call to a site that blocks Keenable returns `403` `target_blocked`, while a one-URL call that times out returns `200` with the `504` in `results[0].error`.

These statuses fail the whole call, with no `results`. Every error has the same shape as on the other endpoints, with `error`, `message`, `code`, `fix` and `retryable`.

| Status | When | Fix |
| - | - | - |
| `400` | The body isn't a JSON object, a field is unknown (`unknown_parameter`), `urls` is missing (`missing_parameter`) or a value is out of range (`invalid_parameter`). Also when a URL is listed twice, is invalid or is over 8,192 characters (`param` is `urls[i]`). On `/v1/fetch/public`, also when `X-Keenable-Title` is missing (`missing_app_title`) or `urls` has more than 10 URLs. | Correct the field named in `param` and `message`. Don't retry unchanged. |
| `401` | No API key (`missing_api_key`), or the key isn't valid (`invalid_api_key`). | Send a valid key in `X-API-Key`. |
| `402` | Your allowance and balance can't cover every URL in the call (`insufficient_credits`). | Top up in the console, or send fewer URLs. |
| `403` | The key is revoked, a URL points to a private or internal address (`private_url_not_allowed`, `param` is `urls[i]`), or every URL failed with the same `403`. | Read `message`. For a revoked key, use another key. For a private address, remove that URL or replace it with a public one. |
| `429` | The call would go over your organization's requests per second (`rate_limit_per_second`). On `/v1/fetch/public`, your IP address went over the keyless limit. | Wait for `Retry-After`, then retry. |
| `500` | Keenable had a server error (`internal_error`), or couldn't read your balance (`balance_check_unavailable`, with `Retry-After`). Also `billing_account_not_found`, when your organization has no billing record, which a retry doesn't fix. | If `retryable` is `true`, wait for `Retry-After` and retry up to 3 times, then report the `request_id`. If it's `false`, report the `request_id` without retrying. |
| `503` | Keenable couldn't verify your key at the moment (`auth_unavailable`, with `Retry-After`). | Wait for `Retry-After`, then retry. |

## Move from GET to POST

`GET /v1/fetch` is [deprecated](/api-reference/deprecated/fetch-get) and stops working on 1 March 2027. Each `GET` parameter maps to the `POST` body like this:

| `GET /v1/fetch` | `POST /v1/fetch` |
| - | - |
| `url=...` | `"urls": ["..."]`, up to 20 |
| `max_chars` | `content.max_chars` |
| `prompt` | `content.prompt` |
| `live=true` | `"retrieval": {"max_age_hours": 0}` |
| `session_id=...` | The `X-Keenable-Session-Id` header |
| The page as the response body | The page as `results[0]` |
| An error status for the call | `results[i].error` for that URL, and the call returns `200` |
| Keyless on `GET /v1/fetch/public` | Keyless on `POST /v1/fetch/public`, up to 10 URLs per call |


---

# Extract part of a web page with a fetch prompt
Source: https://docs.keenable.ai/guides/fetch-with-prompt

How to pass a prompt to fetch so content holds only the facts you asked for, write prompts that return parseable output, and handle the 2,000-character limit.

Get only the facts you need from a page, in the shape your code expects. Add `prompt` to a fetch: a model reads the page, and `content` holds its answer instead of the page's markdown.

## Parameters

| Parameter | In | Type | Default | Limits | What it does |
| - | - | - | - | - | - |
| `urls` | Body, `/v1/fetch` | array of strings | Required | At most 20 entries | The pages to read: 1 to 20 absolute `http` or `https` URLs, each up to 8,192 characters and each listed once. A call counts as one request toward your organization's rate limit, however many URLs it has. |
| `content.prompt` | Body, `/v1/fetch` | string | None | At most 2,000 characters | Extraction instruction for every page: an LLM reads each page and `content` is only its output. |
| `content.max_chars` | Body, `/v1/fetch` | integer | `50000` | At least 1 | Maximum characters of content per page, counted in Unicode code points. There is no maximum. |

## Extract a table from a page

This sample fetches the PostgreSQL versioning policy page and asks for each supported version with its release dates, one line each. The curl and SDK tabs run with no API key. Without a key, the SDKs' `fetch` calls [`POST /v1/fetch/public`](/api-reference/fetch-post#without-a-key), which takes up to 10 URLs:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // reads KEENABLE_API_KEY from the environment
  const { results } = await client.fetch(["https://www.postgresql.org/support/versioning/"], {
    prompt:
      "List every supported major version with its first release date and " +
      "final release date, one line each as: version | first release | final release",
    maxChars: 1000,
  });
  console.log(results[0].content);
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # reads KEENABLE_API_KEY from the environment
page = client.fetch(
    ["https://www.postgresql.org/support/versioning/"],
    prompt=(
        "List every supported major version with its first release date and "
        "final release date, one line each as: version | first release | final release"
    ),
    max_chars=1000,
).results[0]
print(page.content)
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
	client, err := keenable.New(nil) // reads KEENABLE_API_KEY from the environment
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	resp, err := client.FetchWithOptions(context.Background(), []string{"https://www.postgresql.org/support/versioning/"},
		&keenable.FetchOptions{
			Prompt: "List every supported major version with its first release date and " +
				"final release date, one line each as: version | first release | final release",
			MaxChars: 1000,
		})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(resp.Results[0].Content)
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, FetchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // reads KEENABLE_API_KEY from the environment
    let response = client
        .fetch_with(
            ["https://www.postgresql.org/support/versioning/"],
            &FetchOptions {
                prompt: Some(
                    "List every supported major version with its first release date and \
                     final release date, one line each as: version | first release | final release"
                        .into(),
                ),
                max_chars: Some(1000),
                ..Default::default()
            },
        )
        .await?;
    println!("{}", response.results[0].content);
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/fetch/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "urls": ["https://www.postgresql.org/support/versioning/"],
    "content": {
      "prompt": "List every supported major version with its first release date and final release date, one line each as: version | first release | final release",
      "max_chars": 1000
    }
  }'
```

You see one line per supported version, in the format the prompt asked for. This run was made on 19 November 2026:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
18 | September 25, 2025 | November 14, 2030
17 | September 26, 2024 | November 8, 2029
16 | September 14, 2023 | November 9, 2028
15 | October 13, 2022 | November 11, 2027
14 | September 30, 2021 | November 12, 2026
```

The page's entry in `results` keeps its `url` and `title`, so you can cite the source. `total_chars` is the length of the answer, not of the page:

```json Response · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "results": [
    {
      "url": "https://www.postgresql.org/support/versioning/",
      "title": "PostgreSQL: Versioning Policy",
      "content": "18 | September 25, 2025 | November 14, 2030\n17 | September 26, 2024 | November 8, 2029\n16 | September 14, 2023 | November 9, 2028\n15 | October 13, 2022 | November 11, 2027\n14 | September 30, 2021 | November 12, 2026",
      "description": "",
      "truncated": false,
      "total_chars": 215
    }
  ]
}
```

## Write the prompt

Write the prompt as an instruction about this one page. Name the facts you want and the format to return them in, so your code can parse the answer without another model call.

| Goal | Prompt |
| - | - |
| One fact | `Which version is the current LTS? Answer with the version number only.` |
| A list | `List the modules this page says were removed from the standard library, as a comma-separated list.` |
| A table | `List every supported major version with its first release date and final release date, one line each as: version \| first release \| final release` |
| A short answer | `What happens to the other tasks when one task in a TaskGroup raises? Answer in two sentences.` |
| A check with a fallback | `Which components are not operational right now? Reply with the component names and their status, or All systems operational.` |

`content` is the model's answer, so check it before you act on it. If the page doesn't hold the answer, the model says so in `content`, and the response is still `200`. Give it a fixed reply for that case, as the last row does, so your code can test for it.

## Prompt or whole page

| Use `prompt` when | Fetch without `prompt` when |
| - | - |
| You need a few facts from a long page | You need exact wording, such as a quotation or a config block |
| You want the answer in a fixed format | You want to keep the page's headings, links and code blocks |
| Your agent's context is short | You will ask several different questions about the same page |

A prompt doesn't change what the call costs. A fetch is billed as `fetch`, or as `fetch.live` when it was read from the source, with or without a prompt. See [Pricing](/pricing#what-each-call-costs).

## Common mistakes

| Wrong | Right | Why |
| - | - | - |
| A prompt over 2,000 characters | Keep the instruction short and about this page | The API returns `400` with `"prompt": must be 2000 characters or less`. |
| `Summarize this page` when you need two numbers | Name the two numbers and the format | A summary can leave out the facts your code needs. |
| Trust `content` without a check | Ask for a fixed reply when the page lacks the answer, then test for it | The model answers from the page. If the page doesn't hold the fact, `content` says so instead. |
| A prompt on a very long page that fails | Fetch without `prompt`, or use a more specific URL | If the page is too long to run a prompt over, the API returns `400` with `The page is too long to run a prompt over`. See [Read long pages](/guides/long-pages). |
| A prompt sent as a query parameter | Send it as `content.prompt` in the JSON body | `POST /v1/fetch` reads its options from the body, and a query parameter is ignored or refused. |

## In the SDKs, CLI and MCP

The SDKs' `fetch` calls [`POST /v1/fetch`](/api-reference/fetch-post), where the prompt is `content.prompt`: `prompt=` in Python, `fetch(urls, { prompt })` in TypeScript, `FetchOptions.Prompt` in Go and `FetchOptions.prompt` in Rust. See [SDK methods](/sdks#methods). The CLI takes `--prompt` (see [CLI](/cli)). Over MCP, `fetch_page_content` takes `prompt` and applies it to every page in the call (see [MCP server](/mcp-server#available-tools)).

## API reference

* [Fetch request](/api-reference/fetch-post#request): `content.prompt`, `content.max_chars` and `retrieval.max_age_hours` in full.
* [Search, then fetch](/guides/search-then-fetch): decide when a fetch is worth it.
* [Fetch the current version of a page](/guides/live-fetch): combine `prompt` with `max_age_hours` set to `0`.


---

# Fetch the current version of a web page
Source: https://docs.keenable.ai/guides/live-fetch

How to set max_age_hours to 0 so fetch reads a page from its source, not the indexed copy, when that's worth it, and how a live read is billed as fetch.live.

Read a page as it is right now, not as Keenable last indexed it. Set `retrieval.max_age_hours` to `0` and fetch reads the page from its source on this call. Use it for pages that change between visits: status pages, price lists, dashboards, schedules.

## Parameters

| Parameter | In | Type | Default | Limits | What it does |
| - | - | - | - | - | - |
| `urls` | Body, `/v1/fetch` | array of strings | Required | At most 20 entries | The pages to read: 1 to 20 absolute `http` or `https` URLs, each up to 8,192 characters and each listed once. A call counts as one request toward your organization's rate limit, however many URLs it has. |
| `retrieval.max_age_hours` | Body, `/v1/fetch` | number | None | `-1`, or 0 to 720 | How old Keenable's stored copy may be, in hours, fractions allowed: exactly -1, or a number from 0 to 720. An older copy is read again from the source. 0 reads every page live. -1 reads only the stored copy, of any age, and never the live page: a page with no stored copy fails. |

## Fetch a status page live

This sample reads the GitHub status page from its source and uses a `prompt` to return only the components that aren't operational. The curl and SDK tabs run with no API key. Without a key, the SDKs' `fetch` calls [`POST /v1/fetch/public`](/api-reference/fetch-post#without-a-key), which takes up to 10 URLs:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // reads KEENABLE_API_KEY from the environment
  const { results } = await client.fetch(["https://www.githubstatus.com/"], {
    maxAgeHours: 0, // read the page from the source now, not the indexed copy
    prompt:
      "Which components are not operational right now? Reply with the " +
      "component names and their status, or All systems operational.",
  });
  const page = results[0];
  console.log(`${page.title}: ${page.content}`);
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # reads KEENABLE_API_KEY from the environment
page = client.fetch(
    ["https://www.githubstatus.com/"],
    max_age_hours=0,  # read the page from the source now, not the indexed copy
    prompt=(
        "Which components are not operational right now? Reply with the "
        "component names and their status, or All systems operational."
    ),
).results[0]
print(f"{page.title}: {page.content}")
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
	client, err := keenable.New(nil) // reads KEENABLE_API_KEY from the environment
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	live := 0.0 // read the page from the source now, not the indexed copy
	resp, err := client.FetchWithOptions(context.Background(), []string{"https://www.githubstatus.com/"},
		&keenable.FetchOptions{
			MaxAgeHours: &live,
			Prompt: "Which components are not operational right now? Reply with the " +
				"component names and their status, or All systems operational.",
		})
	if err != nil {
		log.Fatal(err)
	}
	page := resp.Results[0]
	fmt.Printf("%s: %s\n", page.Title, page.Content)
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, FetchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // reads KEENABLE_API_KEY from the environment
    let response = client
        .fetch_with(
            ["https://www.githubstatus.com/"],
            &FetchOptions {
                max_age_hours: Some(0.0), // read the page from the source now, not the indexed copy
                prompt: Some(
                    "Which components are not operational right now? Reply with the \
                     component names and their status, or All systems operational."
                        .into(),
                ),
                ..Default::default()
            },
        )
        .await?;
    let page = &response.results[0];
    println!("{}: {}", page.title, page.content);
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/fetch/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "urls": ["https://www.githubstatus.com/"],
    "content": {
      "prompt": "Which components are not operational right now? Reply with the component names and their status, or All systems operational."
    },
    "retrieval": {"max_age_hours": 0}
  }'
```

You see the page title and the answer. This run was made on 19 November 2026:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
GitHub Status: All systems operational
```

The keyless response has the same shape as any fetch, with one entry in `results`. Nothing in it says whether the page was read live:

```json Response · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "results": [
    {
      "url": "https://www.githubstatus.com/",
      "title": "GitHub Status",
      "content": "All systems operational",
      "description": "",
      "image": null,
      "favicon": "https://www.githubstatus.com/favicon.ico",
      "truncated": false,
      "total_chars": 23,
      "stale": false
    }
  ]
}
```

## Indexed copy or live read

| Request | What fetch reads | Billed as |
| - | - | - |
| No `max_age_hours`, Keenable has a usable indexed copy | The indexed copy | `fetch` |
| No `max_age_hours`, no usable indexed copy | The page from its source | `fetch.live` |
| `max_age_hours` of `24` | The indexed copy if it is younger than 24 hours, else the page from its source | `fetch` or `fetch.live` |
| `max_age_hours` of `0` | The page from its source | `fetch.live` |

Live fetch reads a page as it is now. To read a page as it was on a past date, use Time Machine. See [Historical research](/guides/historical-research).

Leave `max_age_hours` out for most pages. Documentation, articles and papers rarely change between the time Keenable indexed them and your call. A search result's `acquired_at` says when Keenable indexed that page, so you can compare it with how often the page changes.

## Find and read fresh information

For a question whose answer changes, such as the latest release, a price or an outage, combine search and fetch so you read a fresh copy only of the page that holds the answer:

1. Search the site that publishes the answer, with `site`, and add `published_after` when only recent pages count. See [Filter by date](/guides/filter-by-date).
2. Check the result's `acquired_at`: when Keenable indexed that page.
3. Fetch the page with `max_age_hours` set to the oldest copy you can accept. Fetch reads the indexed copy if it is younger than that, and reads the page from its source otherwise. Use `0` only for pages that change by the minute, such as a status page.
4. Add a `prompt` that asks for the value you need.
5. Check the page's `stale` flag. It's `true` when fetch couldn't read the page from its source and returned an older indexed copy instead. Don't present that copy's value as current: say that it couldn't be checked, or try again later.
6. Keep the URL with the answer, so the reader can check it. See [Ground answers with citations](/guides/ground-answers-with-citations).

This sample finds the Python downloads page on python.org, prints when Keenable indexed it, and reads it from the source if that copy is more than 24 hours old. If no page matches, or the page comes back `stale`, it says so instead of printing an answer. It runs with no API key:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // reads KEENABLE_API_KEY from the environment

  // 1. Find the page that holds the answer, on the site that publishes it
  const search = await client.search("download page for the latest Python release", {
    site: "python.org",
    maxResults: 1,
  });
  const result = search.results[0];
  if (!result) {
    console.log("No page on python.org matched the search");
    process.exitCode = 1;
    return;
  }
  console.log(`Indexed copy of ${result.url} from ${result.acquiredAt}`);

  // 2. Read it, from the source if the indexed copy is more than 24 hours old,
  //    and 3. extract only the value you need
  const { results } = await client.fetch([result.url], {
    maxAgeHours: 24,
    prompt: "What is the newest stable Python release on this page, and its release date? Answer in one line.",
    maxChars: 200,
  });
  const page = results[0];

  // 4. Keep the URL with the answer, and don't present an older copy as current
  if (page.error) {
    console.log(`${result.url} failed: ${page.error.code}`);
  } else if (page.stale) {
    console.log(`${page.url}: no copy younger than 24 hours could be read, so the newest release is unverified`);
  } else {
    console.log(`${page.content} (${page.url})`);
  }
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # reads KEENABLE_API_KEY from the environment

# 1. Find the page that holds the answer, on the site that publishes it
search = client.search("download page for the latest Python release", site="python.org", max_results=1)
if not search.results:
    raise SystemExit("No page on python.org matched the search")
result = search.results[0]
print(f"Indexed copy of {result.url} from {result.acquired_at}")

# 2. Read it, from the source if the indexed copy is more than 24 hours old,
#    and 3. extract only the value you need
page = client.fetch(
    [result.url],
    max_age_hours=24,
    prompt="What is the newest stable Python release on this page, and its release date? Answer in one line.",
    max_chars=200,
).results[0]

# 4. Keep the URL with the answer, and don't present an older copy as current
if page.error:
    print(f"{result.url} failed: {page.error.code}")
elif page.stale:
    print(f"{page.url}: no copy younger than 24 hours could be read, so the newest release is unverified")
else:
    print(f"{page.content} ({page.url})")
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
	ctx := context.Background()
	client, err := keenable.New(nil) // reads KEENABLE_API_KEY from the environment
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	// 1. Find the page that holds the answer, on the site that publishes it
	search, err := client.Search(ctx, "download page for the latest Python release",
		&keenable.SearchOptions{Site: "python.org", MaxResults: 1})
	if err != nil {
		log.Fatal(err)
	}
	if len(search.Results) == 0 {
		log.Fatal("No page on python.org matched the search")
	}
	result := search.Results[0]
	acquired := "an unknown date"
	if result.AcquiredAt != nil {
		acquired = *result.AcquiredAt
	}
	fmt.Printf("Indexed copy of %s from %s\n", result.URL, acquired)

	// 2. Read it, from the source if the indexed copy is more than 24 hours old,
	//    and 3. extract only the value you need
	maxAge := 24.0
	resp, err := client.FetchWithOptions(ctx, []string{result.URL}, &keenable.FetchOptions{
		MaxAgeHours: &maxAge,
		Prompt:      "What is the newest stable Python release on this page, and its release date? Answer in one line.",
		MaxChars:    200,
	})
	if err != nil {
		log.Fatal(err)
	}
	page := resp.Results[0]

	// 4. Keep the URL with the answer, and don't present an older copy as current
	if page.Error != nil {
		fmt.Printf("%s failed: %s\n", result.URL, page.Error.Code)
		return
	}
	if page.Stale != nil && *page.Stale {
		fmt.Printf("%s: no copy younger than 24 hours could be read, so the newest release is unverified\n", page.URL)
		return
	}
	fmt.Printf("%s (%s)\n", page.Content, page.URL)
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, FetchOptions, SearchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // reads KEENABLE_API_KEY from the environment

    // 1. Find the page that holds the answer, on the site that publishes it
    let search_opts = SearchOptions {
        site: Some("python.org".into()),
        max_results: Some(1),
        ..Default::default()
    };
    let search = client
        .search_with("download page for the latest Python release", &search_opts)
        .await?;
    let Some(result) = search.results.first() else {
        eprintln!("No page on python.org matched the search");
        std::process::exit(1);
    };
    println!(
        "Indexed copy of {} from {}",
        result.url,
        result.acquired_at.as_deref().unwrap_or("an unknown date")
    );

    // 2. Read it, from the source if the indexed copy is more than 24 hours old,
    //    and 3. extract only the value you need
    let fetch_opts = FetchOptions {
        max_age_hours: Some(24.0),
        prompt: Some(
            "What is the newest stable Python release on this page, and its release date? \
             Answer in one line."
                .into(),
        ),
        max_chars: Some(200),
        ..Default::default()
    };
    let pages = client
        .fetch_with([result.url.as_str()], &fetch_opts)
        .await?;
    let page = &pages.results[0];

    // 4. Keep the URL with the answer, and don't present an older copy as current
    match &page.error {
        Some(error) => println!(
            "{} failed: {}",
            result.url,
            error.code.as_deref().unwrap_or_default()
        ),
        None if page.stale == Some(true) => println!(
            "{}: no copy younger than 24 hours could be read, so the newest release is unverified",
            page.url
        ),
        None => println!("{} ({})", page.content, page.url),
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# The sample runs in a subshell, so its exit cleanup never touches your shell.
(
# Each answer goes to a private temporary folder, removed on exit.
tmp=$(mktemp -d) || exit 1
trap 'rm -rf "$tmp"' EXIT

# POST a JSON body to a keyless endpoint and save the answer in $3.
# On a network or HTTP error, print the error's code and message (and how long to wait
# on a 429) and stop.
post() {
  rm -f "$3"
  if ! curl -sS --fail-with-body -X POST "https://api.keenable.ai$1" \
    -H "Content-Type: application/json" \
    -H "X-Keenable-Title: My App" \
    -d "$2" -o "$3"; then
    if [ -s "$3" ]; then
      jq -r '"\(.code // .error): \(.message)" + (if .retry_after_seconds then " Retry after \(.retry_after_seconds)s." else "" end)' "$3" >&2 \
        || cat "$3" >&2
    fi
    exit 1
  fi
}

# 1. Find the page that holds the answer, on the site that publishes it
post /v1/search/public \
  '{"query": "download page for the latest Python release", "site": "python.org", "max_results": 1}' \
  "$tmp/search.json"
if [ "$(jq '.results | length' "$tmp/search.json")" -eq 0 ]; then
  echo "No page on python.org matched the search" >&2
  exit 1
fi
jq -r '.results[0] | "Indexed copy of \(.url) from \(.acquired_at)"' "$tmp/search.json"

# 2. Read it, from the source if the indexed copy is more than 24 hours old,
#    3. extract only the value you need, and 4. keep the URL with the answer.
#    A page with "stale": true is an older copy: don't present it as current.
post /v1/fetch/public "$(jq '{
    urls: [.results[0].url],
    content: {
      prompt: "What is the newest stable Python release on this page, and its release date? Answer in one line.",
      max_chars: 200
    },
    retrieval: {max_age_hours: 24}
  }' "$tmp/search.json")" "$tmp/page.json"
jq -r '.results[0] |
  if .error then "\(.url) failed: \(.error.code)"
  elif .stale then "\(.url): no copy younger than 24 hours could be read, so the newest release is unverified"
  else "\(.content) (\(.url))" end' "$tmp/page.json"
)
```

You see when the indexed copy was made, then the answer with the URL fetch read:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Indexed copy of https://python.org/downloads/source from 2026-11-27T11:53:03Z
Python 3.15.2 - Oct. 25, 2026 (https://www.python.org/downloads/source/)
```

With an API key, the page's `usage.sku` tells you which copy you got: `fetch` for the indexed copy, `fetch.live` when fetch read the page from its source.

## See which one you paid for

With an API key, a successful response carries `usage`. Its `sku` is `fetch` for the indexed copy and `fetch.live` for a live read, whether you set `max_age_hours` to `0` or Keenable had no indexed copy. The keyless endpoint leaves `usage` out. See [Balance and usage](/credits) and [Pricing](/pricing#what-each-call-costs).

## Common mistakes

| Wrong | Right | Why |
| - | - | - |
| `max_age_hours` of `0` on every fetch | `max_age_hours` of `0` only for pages that change often | Every live read is billed as `fetch.live`, and the indexed copy answers most questions. |
| `"max_age_hours": "0"` as a string, a negative number other than `-1`, or a number over 720 | `"max_age_hours": 0` as a number from 0 to 720, or `-1` for the indexed copy only | The API returns `400` with `invalid_parameter`. |
| Fetch the whole live page to check one value | Add a `prompt` that asks for that value | A status page's markdown runs to thousands of characters. The answer above is 23. |
| Retry a `403` from the target site with `max_age_hours` set to `0` | Try a different URL | `403` with `Upstream forbidden` means the site blocked the fetch. A live read reaches the same site. See [Errors](/errors#403). |

## In the SDKs, CLI and MCP

The SDKs' `fetch` calls [`POST /v1/fetch`](/api-reference/fetch-post), where a live read is `max_age_hours` set to `0`: `max_age_hours=0` in Python, `fetch(urls, { maxAgeHours: 0 })` in TypeScript, `FetchOptions.MaxAgeHours` in Go and `FetchOptions.max_age_hours` in Rust. See [SDK methods](/sdks#methods). The CLI takes `--max-age-hours 0` (see [CLI](/cli#fetch)). Over MCP, `fetch_page_content` takes `max_age_hours: 0` (see [MCP server](/mcp-server#available-tools)).

## API reference

* [Fetch request](/api-reference/fetch-post#request): `retrieval.max_age_hours` and the other fetch fields.
* [Fetch](/products/fetch#cost): what each fetch costs.
* [Extract part of a page with a prompt](/guides/fetch-with-prompt): write the prompt for a live read.


---

# Read long web pages without filling your context
Source: https://docs.keenable.ai/guides/long-pages

How to cap fetch output with max_chars, read truncated and total_chars to see what was cut, and switch to a prompt when a page runs past 50,000 characters.

Keep a long page from taking over your agent's context. Cap `content` with `max_chars`, read `truncated` and `total_chars` to see how much was left out, and ask a `prompt` for the part you need when the page is longer than your budget.

## Parameters

| Parameter | In | Type | Default | Limits | What it does |
| - | - | - | - | - | - |
| `content.max_chars` | Body, `/v1/fetch` | integer | `50000` | At least 1 | Maximum characters of content per page, counted in Unicode code points. There is no maximum. |
| `content.prompt` | Body, `/v1/fetch` | string | None | At most 2,000 characters | Extraction instruction for every page: an LLM reads each page and `content` is only its output. |

Without `max_chars`, a fetch returns up to 50,000 characters of `content`. Over MCP, `fetch_page_content` returns up to 20,000 unless you set `max_chars`.

## Cap a page, then extract

This sample reads the first 2,000 characters of the Python 3.13 release notes, prints whether the page was cut and how long it is, and then asks a prompt for one list from the whole page. The curl and SDK tabs run with no API key. Without a key, the SDKs' `fetch` calls [`POST /v1/fetch/public`](/api-reference/fetch-post#without-a-key), which takes up to 10 URLs:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

const URL = "https://docs.python.org/3/whatsnew/3.13.html";

async function main() {
  const client = new Keenable(); // reads KEENABLE_API_KEY from the environment

  // 1. Read the start of the page, capped at 2,000 characters
  const [page] = (await client.fetch([URL], { maxChars: 2000 })).results;
  console.log(`truncated: ${page.truncated}, total_chars: ${page.totalChars}`);

  // 2. The page is longer than the cap: ask for only the part you need
  if (page.truncated) {
    const [part] = (
      await client.fetch([URL], {
        prompt: "List the PEP 594 modules this page says were removed from the standard library, as a comma-separated list.",
      })
    ).results;
    console.log(part.content);
  }
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

URL = "https://docs.python.org/3/whatsnew/3.13.html"
client = Keenable()  # reads KEENABLE_API_KEY from the environment

# 1. Read the start of the page, capped at 2,000 characters
page = client.fetch([URL], max_chars=2000).results[0]
print(f"truncated: {page.truncated}, total_chars: {page.total_chars}")

# 2. The page is longer than the cap: ask for only the part you need
if page.truncated:
    part = client.fetch(
        [URL],
        prompt="List the PEP 594 modules this page says were removed from the standard library, as a comma-separated list.",
    ).results[0]
    print(part.content)
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"fmt"
	"log"

	"github.com/keenableai/keenable-sdk/go"
)

const url = "https://docs.python.org/3/whatsnew/3.13.html"

func main() {
	ctx := context.Background()
	client, err := keenable.New(nil) // reads KEENABLE_API_KEY from the environment
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	// 1. Read the start of the page, capped at 2,000 characters
	resp, err := client.FetchWithOptions(ctx, []string{url}, &keenable.FetchOptions{MaxChars: 2000})
	if err != nil {
		log.Fatal(err)
	}
	page := resp.Results[0]
	truncated := page.Truncated != nil && *page.Truncated
	if page.TotalChars != nil {
		fmt.Printf("truncated: %t, total_chars: %d\n", truncated, *page.TotalChars)
	}

	// 2. The page is longer than the cap: ask for only the part you need
	if truncated {
		part, err := client.FetchWithOptions(ctx, []string{url}, &keenable.FetchOptions{
			Prompt: "List the PEP 594 modules this page says were removed from the standard library, as a comma-separated list.",
		})
		if err != nil {
			log.Fatal(err)
		}
		fmt.Println(part.Results[0].Content)
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, FetchOptions};

const URL: &str = "https://docs.python.org/3/whatsnew/3.13.html";

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // reads KEENABLE_API_KEY from the environment

    // 1. Read the start of the page, capped at 2,000 characters
    let response = client
        .fetch_with([URL], &FetchOptions { max_chars: Some(2000), ..Default::default() })
        .await?;
    let page = &response.results[0];
    let truncated = page.truncated.unwrap_or(false);
    println!("truncated: {}, total_chars: {}", truncated, page.total_chars.unwrap_or(0));

    // 2. The page is longer than the cap: ask for only the part you need
    if truncated {
        let part = client
            .fetch_with(
                [URL],
                &FetchOptions {
                    prompt: Some(
                        "List the PEP 594 modules this page says were removed from the standard library, as a comma-separated list."
                            .into(),
                    ),
                    ..Default::default()
                },
            )
            .await?;
        println!("{}", part.results[0].content);
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# 1. Read the start of the page, capped at 2,000 characters
curl -X POST https://api.keenable.ai/v1/fetch/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "urls": ["https://docs.python.org/3/whatsnew/3.13.html"],
    "content": {"max_chars": 2000}
  }'

# 2. If the page has "truncated": true, ask for only the part you need
curl -X POST https://api.keenable.ai/v1/fetch/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "urls": ["https://docs.python.org/3/whatsnew/3.13.html"],
    "content": {
      "prompt": "List the PEP 594 modules this page says were removed from the standard library, as a comma-separated list."
    }
  }'
```

You see that the page is 191,381 characters long, so the first call kept about 1% of it. The second call returns only the list of PEP 594 removals. This run was made on 19 November 2026, and the Python output is shown:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
truncated: True, total_chars: 191381
aifc, audioop, cgi, cgitb, chunk, crypt, imghdr, mailcap, msilib, nis, nntplib, ossaudiodev, pipes, sndhdr, spwd, sunau, telnetlib, uu, xdrlib
```

## Read what was cut

These fields of each page in `results` tell your code whether it has the whole page:

| Field | Value when the page fits | Value when the page was cut |
| - | - | - |
| `truncated` | `false` | `true` |
| `total_chars` | The length of `content` | The length of the full page, before the cut |
| `content` | The whole page | The start of the page, ending with `...`, never longer than `max_chars` |

Lengths count Unicode code points, not bytes or tokens. With a `prompt`, all three describe the model's answer instead of the page.

## Choose a strategy

| Situation | What to send |
| - | - |
| You need the opening of the page, such as a summary or an abstract | `max_chars` set to your budget |
| You need a few facts from anywhere in the page | `prompt` that names them |
| You need exact text from the middle or the end | A more specific URL, such as the page's own subpage, or a larger `max_chars` |
| You don't know yet | A small `max_chars` first, then decide from `total_chars` |

Fetch always cuts from the end: `max_chars` keeps the start of the page, and there is no parameter to start reading later in the page. To reach text near the end of a long page, use a `prompt` or a URL closer to that text.

## Common mistakes

| Wrong | Right | Why |
| - | - | - |
| Treat `content` as the whole page | Check `truncated` first | A page longer than `max_chars` is cut, and the default cap is 50,000 characters. |
| `content.max_chars` of `0` or `-1` | A positive integer | The API returns `400` with `invalid_parameter`. |
| Raise `max_chars` until the whole page fits | Ask a `prompt` for the part you need | A 191,381-character page fills most of an agent's context. The list of PEP 594 removals it needed was 142 characters. |
| A `prompt` on a page that fails as too long | Fetch without `prompt`, or use a more specific URL | If the page is too long to run a prompt over, the API returns `400` with `The page is too long to run a prompt over`. |
| Count `max_chars` in tokens | Count characters | `max_chars` caps Unicode code points. A token is often several characters. |

## In the SDKs, CLI and MCP

Every SDK returns `truncated` and `total_chars` on the page it fetches: `page.truncated` and `page.total_chars` in Python and Rust, `page.truncated` and `page.totalChars` in TypeScript, `Truncated` and `TotalChars` in Go. The CLI takes `--max-chars` and prints both fields (see [CLI](/cli)). Over MCP, `fetch_page_content` adds a line such as `Truncated: showing the first 2000 of 191381 characters` when it cuts a page (see [MCP server](/mcp-server#available-tools)).

## API reference

* [Fetch response](/api-reference/fetch-post#response): `content`, `truncated` and `total_chars`.
* [Extract part of a page with a prompt](/guides/fetch-with-prompt): write a prompt that returns parseable output.
* [Search, then fetch](/guides/search-then-fetch): answer from snippets before you fetch at all.


---

# Search the web, then fetch the pages you need
Source: https://docs.keenable.ai/guides/search-then-fetch

How to answer from search snippets first, fetch a page only when a snippet falls short, ask fetch for only the part you need, and when to read a page live.

Give your agent the facts it needs with the fewest characters in its context. Search with short snippets first. Answer from the snippets when they hold the answer, and fetch a page only when they don't, asking fetch for only the part you need.

## Parameters

| Parameter | In | Type | Default | Limits | What it does |
| - | - | - | - | - | - |
| `query` | Body, `/v1/search` | string | Required | None | What to search for, in plain language. |
| `max_results` | Body, `/v1/search` | integer | `10` | 1 to 50 | Maximum number of results to return. When omitted, a default count (10) is used. |
| `snippet_max_length` | Body, `/v1/search` | integer | None | 180 to 10,000 | Maximum length, in characters, of the snippet returned per result. When omitted, the search backend picks the length; when `query` is a URL, the snippet defaults to the first 4,000 characters of the page. |
| `urls` | Body, `/v1/fetch` | array of strings | Required | At most 20 entries | The pages to read: 1 to 20 absolute `http` or `https` URLs, each up to 8,192 characters and each listed once. A call counts as one request toward your organization's rate limit, however many URLs it has. |
| `content.max_chars` | Body, `/v1/fetch` | integer | `50000` | At least 1 | Maximum characters of content per page, counted in Unicode code points. |
| `retrieval.max_age_hours` | Body, `/v1/fetch` | number | None | `-1`, or 0 to 720 | How old Keenable's stored copy may be, in hours, fractions allowed: exactly -1, or a number from 0 to 720. An older copy is read again from the source. 0 reads every page live. |
| `content.prompt` | Body, `/v1/fetch` | string | None | At most 2,000 characters | Extraction instruction for every page: an LLM reads each page and `content` is only its output. |

## Search, then fetch the top result

This sample searches with 300-character snippets, takes the top result, and fetches only the answer to a question about that page. The curl and SDK tabs run with no API key. Without a key, the SDKs' `fetch` calls [`POST /v1/fetch/public`](/api-reference/fetch-post#without-a-key), which takes up to 10 URLs:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // reads KEENABLE_API_KEY from the environment

  // 1. Search with short snippets, enough to pick a page
  const results = await client.search("official Python documentation for asyncio TaskGroup", {
    maxResults: 3,
    snippetMaxLength: 300,
  });
  const top = results.results[0];
  if (!top) {
    console.log("No results");
    return;
  }
  console.log(`Top result: ${top.title} (${top.url})`);

  // 2. Fetch only that page, and only the part you need
  const { results: pages } = await client.fetch([top.url], {
    prompt: "What happens to the other tasks when one task in a TaskGroup raises? Answer in two sentences.",
    maxChars: 600,
  });
  const page = pages[0];
  if (page.error) {
    // The page couldn't be read, for example it is behind a paywall. Fetch another result instead.
    console.log(`Could not read ${top.url}: ${page.error.code}: ${page.error.message}`);
    return;
  }
  console.log(page.content);
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # reads KEENABLE_API_KEY from the environment

# 1. Search with short snippets, enough to pick a page
results = client.search(
    "official Python documentation for asyncio TaskGroup",
    max_results=3,
    snippet_max_length=300,
)
if not results.results:
    raise SystemExit("No results")
top = results.results[0]
print(f"Top result: {top.title} ({top.url})")

# 2. Fetch only that page, and only the part you need
page = client.fetch(
    [top.url],
    prompt="What happens to the other tasks when one task in a TaskGroup raises? Answer in two sentences.",
    max_chars=600,
).results[0]
if page.error:
    # The page couldn't be read, for example it is behind a paywall. Fetch another result instead.
    raise SystemExit(f"Could not read {top.url}: {page.error.code}: {page.error.message}")
print(page.content)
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
	ctx := context.Background()
	client, err := keenable.New(nil) // reads KEENABLE_API_KEY from the environment
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	// 1. Search with short snippets, enough to pick a page
	snippetCap := 300
	results, err := client.Search(ctx, "official Python documentation for asyncio TaskGroup",
		&keenable.SearchOptions{MaxResults: 3, SnippetMaxLength: &snippetCap})
	if err != nil {
		log.Fatal(err)
	}
	if len(results.Results) == 0 {
		log.Fatal("no results")
	}
	top := results.Results[0]
	fmt.Printf("Top result: %s (%s)\n", top.Title, top.URL)

	// 2. Fetch only that page, and only the part you need
	resp, err := client.FetchWithOptions(ctx, []string{top.URL}, &keenable.FetchOptions{
		Prompt:   "What happens to the other tasks when one task in a TaskGroup raises? Answer in two sentences.",
		MaxChars: 600,
	})
	if err != nil {
		log.Fatal(err)
	}
	page := resp.Results[0]
	if page.Error != nil {
		// The page couldn't be read, for example it is behind a paywall. Fetch another result instead.
		log.Fatalf("could not read %s: %s: %s", top.URL, page.Error.Code, page.Error.Message)
	}
	fmt.Println(page.Content)
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, FetchOptions, SearchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // reads KEENABLE_API_KEY from the environment

    // 1. Search with short snippets, enough to pick a page
    let results = client
        .search_with(
            "official Python documentation for asyncio TaskGroup",
            &SearchOptions {
                max_results: Some(3),
                snippet_max_length: Some(300),
                ..Default::default()
            },
        )
        .await?;
    let Some(top) = results.results.first() else {
        println!("No results");
        return Ok(());
    };
    println!("Top result: {} ({})", top.title, top.url);

    // 2. Fetch only that page, and only the part you need
    let response = client
        .fetch_with(
            [&top.url],
            &FetchOptions {
                prompt: Some(
                    "What happens to the other tasks when one task in a TaskGroup raises? Answer in two sentences."
                        .into(),
                ),
                max_chars: Some(600),
                ..Default::default()
            },
        )
        .await?;
    let page = &response.results[0];
    if let Some(error) = &page.error {
        // The page couldn't be read, for example it is behind a paywall. Fetch another result instead.
        println!(
            "Could not read {}: {}: {}",
            top.url,
            error.code.as_deref().unwrap_or(&error.error),
            error.message.as_deref().unwrap_or_default()
        );
        return Ok(());
    }
    println!("{}", page.content);
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# 1. Search with short snippets, enough to pick a page, and take the top result
url=$(curl -s -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "official Python documentation for asyncio TaskGroup",
    "max_results": 3,
    "snippet_max_length": 300
  }' | jq -r '.results[0].url // empty')

if [ -z "$url" ]; then
  echo "No results"
else
  echo "Top result: $url"
  # 2. Fetch only that page, and only the part you need
  curl -s -X POST https://api.keenable.ai/v1/fetch/public \
    -H "Content-Type: application/json" \
    -H "X-Keenable-Title: My App" \
    -d "$(jq -n --arg url "$url" '{
      urls: [$url],
      content: {
        prompt: "What happens to the other tasks when one task in a TaskGroup raises? Answer in two sentences.",
        max_chars: 600
      }
    }')"
fi
```

You see the page the search picked, then a two-sentence answer from that page instead of the whole page:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Top result: Coroutines and Tasks (https://docs.python.org/3.11/library/asyncio-task.html?highlight=asyncio%20sleep)
The remaining tasks in the group are cancelled. No further tasks can then be added to the group.
```

The curl tab takes the top result URL with `jq`. The page's entry in `results` holds the extraction in `content`. This is an example fetch response:

```json Response · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "results": [
    {
      "url": "https://docs.python.org/3/library/asyncio-task.html",
      "title": "Coroutines and tasks",
      "content": "When one task in a TaskGroup raises an exception (other than `asyncio.CancelledError`), the remaining tasks in the group are cancelled. No further tasks can then be added to the group.",
      "description": "",
      "truncated": false,
      "total_chars": 184
    }
  ]
}
```

## Decide when to fetch

Each search result's `snippet` is page text chosen for the query, so it often holds the answer. Fetch when one of these is true:

| Situation | What to send |
| - | - |
| The snippets hold the answer | Nothing more. Answer and cite the result URLs. |
| A snippet is close but cut off | Fetch that URL with a `prompt` that asks for the missing part. |
| You need exact wording, such as a quotation or a config block | Fetch that URL without a `prompt`, and set `max_chars` to what your context can hold. |
| The user names a URL | Fetch it directly. You don't need a search first. |
| The page changes often, such as a status page or a price list | Fetch with `max_age_hours` set to `0`. |

## Fetch the current version of a page

By default, fetch returns Keenable's indexed copy of the page if it has a usable one, and fetches the page from the source otherwise. Set `retrieval.max_age_hours` to `0` when the indexed copy may be out of date for your task. Compare the search result's `acquired_at`, when Keenable indexed the page, with how often the page changes.

A call that fetched from the source is billed as `fetch.live`, whether you set `max_age_hours` to `0` or Keenable had no indexed copy. Read `usage.sku` in a keyed page's entry in `results` to see which one you paid for. See [Fetch](/products/fetch#cost) and [Live fetch](/guides/live-fetch).

## Common mistakes

| Wrong | Right | Why |
| - | - | - |
| Fetch every search result | Read the snippets, then fetch only the pages they don't answer | Each fetch adds a full page to the context and is billed on its own. |
| Fetch a long page with no limit | Add a `prompt`, or set `max_chars` | Without them, `content` can hold up to 50,000 characters. |
| `max_age_hours` of `0` on every fetch | `max_age_hours` of `0` only for pages that change often | Every live call is billed as `fetch.live`. The indexed copy answers most questions. |
| Read the result's `description` | Read `snippet` on a search result and `content` on a fetch | `description` is deprecated and always empty. See [Versioning](/versioning). |
| A URL with its own query string, sent in the wrong place | Send it as an entry of `urls` in a JSON body | A JSON string needs no URL-encoding, and `&` stays part of the URL. |

When `content` is cut at `max_chars`, `truncated` is `true` and `total_chars` holds the full length. Fetch again with a larger `max_chars`, or with a `prompt`, if you need the rest. See [Read long pages](/guides/long-pages) and [Fetch with a prompt](/guides/fetch-with-prompt).

## In the SDKs, CLI and MCP

The SDKs' `fetch` calls [`POST /v1/fetch`](/api-reference/fetch-post) and takes `max_chars`, `prompt` and `max_age_hours` (`0` for a live read): keyword arguments in Python, `fetch(urls, { maxChars, prompt, maxAgeHours })` in TypeScript, `FetchWithOptions` with `FetchOptions` in Go, and `fetch_with` with `FetchOptions` in Rust. See [SDK methods](/sdks#methods). Over MCP, `fetch_page_content` takes `max_chars`, `prompt` and `max_age_hours` and returns at most 20,000 characters in total, split across the pages, unless you set `max_chars` (see [MCP server](/mcp-server#available-tools)).

## API reference

* [Fetch API reference](/api-reference/fetch-post): every fetch parameter and response field.
* [Search API reference](/api-reference/search): `max_results`, `snippet_max_length` and the result fields.
* [Ground answers with citations](/guides/ground-answers-with-citations): turn the snippets you keep into a cited prompt.


---

# Fetch API: any URL as clean markdown
Source: https://docs.keenable.ai/products/fetch

Turn any URL into clean markdown your model can read, or get only the part a prompt asks for. Try it with no API key. Code, cost per call and gotchas.

Fetch gives your agent any web page as clean markdown, with navigation and boilerplate stripped. Add a `prompt` to get back only the part you need.

## Fetch a page

This sample fetches one page and prints its title and the first 300 characters of its content. The SDK tabs run with or without an API key. The SDKs' `fetch` takes a list of URLs and calls [`POST /v1/fetch`](/api-reference/fetch-post), or [`POST /v1/fetch/public`](/api-reference/fetch-post#without-a-key) without a key:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // reads KEENABLE_API_KEY from the environment
  const response = await client.fetch(["https://keenable.ai"]);
  const page = response.results[0]; // results[i] is for urls[i]
  if (page.error) {
    console.log("failed:", page.error.code, page.error.message);
    return;
  }
  console.log(page.title);
  console.log(page.content.slice(0, 300));
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # reads KEENABLE_API_KEY from the environment
response = client.fetch(["https://keenable.ai"])
page = response.results[0]  # results[i] is for urls[i]
if page.error:
    print("failed:", page.error.code, page.error.message)
else:
    print(page.title)
    print(page.content[:300])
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
	client, err := keenable.New(nil) // reads KEENABLE_API_KEY from the environment
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	resp, err := client.Fetch(context.Background(), []string{"https://keenable.ai"})
	if err != nil {
		log.Fatal(err)
	}
	page := resp.Results[0] // Results[i] is for urls[i]
	if page.Error != nil {
		log.Fatal("failed: ", page.Error.Code, " ", page.Error.Message)
	}
	fmt.Println(page.Title)

	content := []rune(page.Content)
	if len(content) > 300 {
		content = content[:300]
	}
	fmt.Println(string(content))
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::Client;

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // reads KEENABLE_API_KEY from the environment
    let response = client.fetch(["https://keenable.ai"]).await?;
    let page = &response.results[0]; // results[i] is for urls[i]
    if let Some(error) = &page.error {
        println!(
            "failed: {} {}",
            error.code.as_deref().unwrap_or_default(),
            error.message.as_deref().unwrap_or_default()
        );
        return Ok(());
    }
    println!("{}", page.title);

    let content: String = page.content.chars().take(300).collect();
    println!("{}", content);
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl https://api.keenable.ai/v1/fetch \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"urls": ["https://keenable.ai"]}'
```

You see the page title, then the start of the page as markdown:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Keenable.ai — Independent Web Search API for AI
[Keenable raises $26M from Accel and Conviction. Techcrunch](https://techcrunch.com/2026/08/25/accel-backed-keenable-is-indexing-the-web-for-ai-agents/)

[Pricing](https://keenable.ai/pricing)

[About](https://keenable.ai/about)
…
```

## Cost

Each fetch is billed by where the page came from. Keyless calls are free. [Rate limits](/rate-limits) cap them.

| Request | What you get | SKU |
| - | - | - |
| Default | Keenable's indexed copy of the page | `fetch` |
| `max_age_hours` of `0`, or a page with no indexed copy | The page fetched live from the source | `fetch.live` |

A fetch costs \$4 per 1,000 at standard prices, and your organization can have its own. Read what a page cost from the `usage` object in its entry in `results`. See [Balance and usage](/credits#what-a-call-costs) for the allowance and how usage is reported.

## Key parameters

You call [`POST /v1/fetch`](/api-reference/fetch-post) with a JSON body.

| Field | What it does | Example |
| - | - | - |
| `urls` | The pages to fetch, 1 to 20 URLs. Required. Without a key, 1 to 10. | `["https://keenable.ai"]` |
| `content.max_chars` | Maximum characters of content per page. If a page is longer, `content` is cut at this length. Defaults to 50000 over HTTP, in the SDKs and in the CLI. The MCP tool `fetch_page_content` defaults to 20,000 split across the pages. | `10000` |
| `retrieval.max_age_hours` | How old the indexed copy may be, in hours. `0` fetches the page live from the source. Use it when you need the current version of a page that changes often. | `0` |
| `content.prompt` | An extraction instruction of at most 2000 characters. An LLM reads each page and `content` holds only its answer. A page too long to run a prompt over fails with an error. | `"List all pricing tiers with their monthly prices"` |

To cap the content, send `content.max_chars`. This request returns at most 2,000 characters of the page as markdown. The SDKs name it `max_chars` in Python and Rust, and `maxChars` in TypeScript:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST "https://api.keenable.ai/v1/fetch/public" \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: Keenable docs" \
  -d '{"urls": ["https://en.wikipedia.org/wiki/Web_scraping"], "content": {"max_chars": 2000}}' \
  | jq -r '.results[0].content'
```

When the page is longer, its entry in `results` has `truncated` set to `true`, and `total_chars` holds the full length.

This request fetches a page live and returns only the answer to a prompt. The SDKs' `fetch` takes `prompt` too, and `max_age_hours=0` for a live read. See [SDK methods](/sdks#methods).

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST "https://api.keenable.ai/v1/fetch/public" \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: Keenable docs" \
  -d '{
    "urls": ["https://example.com"],
    "content": {"prompt": "Summarize this page in one sentence"},
    "retrieval": {"max_age_hours": 0}
  }'
```

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
const r = await fetch("https://api.keenable.ai/v1/fetch/public", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-Keenable-Title": "Keenable docs",
  },
  body: JSON.stringify({
    urls: ["https://example.com"],
    content: { prompt: "Summarize this page in one sentence" },
    retrieval: { max_age_hours: 0 },
  }),
});
const { results } = await r.json();
console.log(results[0].content);
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import requests

r = requests.post(
    "https://api.keenable.ai/v1/fetch/public",
    headers={"X-Keenable-Title": "Keenable docs"},
    json={
        "urls": ["https://example.com"],
        "content": {"prompt": "Summarize this page in one sentence"},
        "retrieval": {"max_age_hours": 0},
    },
)
print(r.json()["results"][0]["content"])
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
)

func main() {
	body, err := json.Marshal(map[string]any{
		"urls":      []string{"https://example.com"},
		"content":   map[string]any{"prompt": "Summarize this page in one sentence"},
		"retrieval": map[string]any{"max_age_hours": 0},
	})
	if err != nil {
		log.Fatal(err)
	}

	req, err := http.NewRequest("POST", "https://api.keenable.ai/v1/fetch/public", bytes.NewReader(body))
	if err != nil {
		log.Fatal(err)
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-Keenable-Title", "Keenable docs")

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		log.Fatal(err)
	}
	defer resp.Body.Close()

	var out struct {
		Results []struct {
			Content string `json:"content"`
		} `json:"results"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&out); err != nil {
		log.Fatal(err)
	}
	fmt.Println(out.Results[0].Content)
}
```

`content` holds one sentence instead of the full page:

```json Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "results": [
    {
      "url": "https://example.com/",
      "title": "Example Domain",
      "content": "This domain is designated strictly for use in documentation examples without requiring permission, and should not be used as a service for testing or monitoring purposes."
    }
  ]
}
```

## Gotchas

> [!WARNING]
>
> By default, Fetch returns Keenable's indexed copy of the page. If Keenable has no indexed copy, it fetches the page live from the source and bills the call as `fetch.live`, even without `max_age_hours`. Read `usage.sku` in the page's entry in `results` to see which SKU a call was billed as.

## Next steps

* [Fetch (POST) API reference](/api-reference/fetch-post): every request field and response field, up to 20 pages in one call, with a prompt, a JSON Schema, links and images.
* [Fetch (GET, deprecated)](/api-reference/deprecated/fetch-get): the deprecated `GET /v1/fetch`, for existing callers.
* [Search](/products/search): find the pages to fetch.
* [Search, then fetch](/guides/search-then-fetch): decide when a snippet is enough and when to fetch.
* [Fact-check with citations](/recipes/fact-check-with-citations) and [Docs lookup for coding agents](/guides/docs-lookup-for-coding-agents): a recipe and a guide that fetch with a `prompt`.
* [SDKs](/sdks): install the Python, TypeScript, Go or Rust client.
* [Tool calling](/tool-calling): give an LLM search and fetch as tools.
* [Keenable crawlers](/crawlers): the user agents Keenable sends, and how a site owner verifies them.
* [Errors](/errors): what each status code means and how to fix it.
* Moving from another page-content API: see the mappings for [Firecrawl](/migrate/firecrawl), [Tavily](/migrate/tavily), [Exa](/migrate/exa), [Parallel](/migrate/parallel) and [Jina Reader](/migrate/jina).

## Related pages

> [card] [Production checklist](/production)
>
> Ship Keenable search and fetch to production: keys, rate limits, retries with backoff, stopping on 402, timeouts, request IDs in logs and monitoring.

> [card] [cognee](/integrations/cognee)
>
> Give cognee clean Markdown pages: Keenable is the web-fetch backend behind cognee's URL ingestion and scheduled scraper.

> [card] [Fetch with a prompt](/guides/fetch-with-prompt)
>
> How to pass a prompt to fetch so content holds only the facts you asked for, write prompts that return parseable output, and handle the 2,000-character limit.

> [card] [Live fetch](/guides/live-fetch)
>
> How to set max_age_hours to 0 so fetch reads a page from its source, not the indexed copy, when that's worth it, and how a live read is billed as fetch.live.
