<!-- Verbatim pages from https://docs.keenable.ai/llms-full.txt, fetched 2026-12-02. Pages: migrate, migrate/brave, migrate/exa, migrate/firecrawl, migrate/jina, migrate/linkup, migrate/parallel, migrate/perplexity, migrate/serpapi-serper, migrate/tavily -->

# Migrate to Keenable
Source: https://docs.keenable.ai/migrate

Switch from Tavily, Exa, Brave, Perplexity, SerpApi, Serper, Firecrawl, Parallel, Jina or Linkup to Keenable search and fetch, with mappings for each.

Replace another search API with Keenable by changing the request you send and the fields you read. Each provider below has its own page with endpoint, parameter and response maps, the same request on both APIs, and a prompt for your coding agent.

## What changes for every provider

| | Keenable |
| - | - |
| Base URL | `https://api.keenable.ai` |
| Auth with a key | `X-API-Key: $KEENABLE_API_KEY` on `/v1/search` and `/v1/fetch` |
| Auth without a key | No key on `/v1/search/public` and `/v1/fetch/public`. Send an `X-Keenable-Title` header with your app's name. |
| Search | `POST /v1/search` with a JSON body. Only `query` is required. |
| Page content | `POST /v1/fetch` with up to 20 `urls`. |
| Page text in search results | `results[].snippet`, in markdown. |

A list of domains to search and an exact-match flag become operators in the `query` string: `site:a.com OR site:b.com` and `"exact phrase"`. See [Search operators](/api-reference/search#search-operators).

A parameter Keenable doesn't list returns `400` with `Unknown parameter(s)`, so remove the other provider's parameters instead of sending them along. When the other provider's name maps to a Keenable parameter, such as `count` or `limit` for `max_results`, the error's `did_you_mean` field names the parameter to use. See [Search](/api-reference/search#request) and [Fetch](/api-reference/fetch-post#request) for every parameter, and [Authentication](/api-reference#authentication) for keys.

## Providers at a glance

Each row counts the provider's parameters on its page by how they map: exact, closest (a similar job with a different format or behavior), or none.

| Provider | Their endpoints | Keenable endpoints | Parameters: exact | Closest | None | Checked on |
| - | - | - | - | - | - | - |
| [Brave Search API](/migrate/brave) | `GET /res/v1/web/search` | `POST /v1/search` | 2 | 3 | 8 | 2026-11-19 |
| [Exa](/migrate/exa) | `POST /search`, `POST /contents` | `POST /v1/search`, `POST /v1/fetch` | 6 | 12 | 10 | 2026-11-19 |
| [Firecrawl](/migrate/firecrawl) | `POST /v2/scrape`, `POST /v2/search` | `POST /v1/fetch`, `POST /v1/search` | 3 | 6 | 12 | 2026-11-19 |
| [Jina](/migrate/jina) | `GET r.jina.ai/{url}`, `GET s.jina.ai/{q}` | `POST /v1/fetch`, `POST /v1/search` | 1 | 5 | 18 | 2026-11-19 |
| [Linkup](/migrate/linkup) | `POST /v1/search` | `POST /v1/search` | 5 | 2 | 4 | 2026-11-19 |
| [Parallel](/migrate/parallel) | `POST /v1/search`, `POST /v1/extract` | `POST /v1/search`, `POST /v1/fetch` | 5 | 7 | 6 | 2026-11-19 |
| [Perplexity Search API](/migrate/perplexity) | `POST /search` | `POST /v1/search` | 2 | 5 | 3 | 2026-11-19 |
| [SerpApi and Serper](/migrate/serpapi-serper) | `GET /search` (SerpApi), `POST /search` (Serper) | `POST /v1/search` | 2 | 2 | 8 | 2026-11-19 |
| [Tavily](/migrate/tavily) | `POST /search`, `POST /extract` | `POST /v1/search`, `POST /v1/fetch` | 6 | 8 | 16 | 2026-11-19 |

## Tavily

Tavily Search maps to `POST /v1/search` and Tavily Extract to `POST /v1/fetch`. Keenable returns sources and has no generated `answer` field. See [Migrate from Tavily](/migrate/tavily).

## Exa

Exa `/search` maps to `POST /v1/search` and `/contents` to `POST /v1/fetch`. Field names change from camelCase to snake_case, and every search result carries a `snippet` without a `contents` object. See [Migrate from Exa](/migrate/exa).

## Brave Search API

Brave web search, a `GET` with query parameters, maps to `POST /v1/search` with a JSON body. Results sit in a top-level `results` array instead of `web.results`. See [Migrate from the Brave Search API](/migrate/brave).

## Perplexity

The Perplexity Search API's `POST /search` maps to `POST /v1/search`. Dates change from `MM/DD/YYYY` to `YYYY-MM-DD`. See [Migrate from the Perplexity Search API](/migrate/perplexity).

## SerpApi and Serper

Google search through SerpApi or Serper maps to `POST /v1/search`. Read `results[].url` where you read `link`. See [Migrate from SerpApi or Serper](/migrate/serpapi-serper).

## Firecrawl

Firecrawl `/scrape` maps to `POST /v1/fetch` and `/search` to `POST /v1/search`. Fetch returns the page as markdown in `content`. See [Migrate from Firecrawl](/migrate/firecrawl).

## Parallel

Parallel Search maps to `POST /v1/search` and Extract to `POST /v1/fetch`. Settings under `advanced_settings` become top-level parameters. See [Migrate from Parallel](/migrate/parallel).

## Jina Reader

Jina Reader's `r.jina.ai` maps to `POST /v1/fetch` and its search on `s.jina.ai` to `POST /v1/search`. Options sent as `X-` headers become body fields, and the response is JSON with no `data` wrapper. See [Migrate from Jina Reader](/migrate/jina).

## Linkup

Linkup `/v1/search` maps to `POST /v1/search`. `depth` becomes `mode`, and `outputType` goes away because Keenable always returns a `results` list. See [Migrate from Linkup](/migrate/linkup).

## Bing Search API

Microsoft retired the Bing Search APIs on 11 August 2025, according to its [retirement notice](https://learn.microsoft.com/en-us/lifecycle/announcements/bing-search-api-retirement). To move code that called Bing web search, send the search text as `query` to `POST /v1/search` and read `results[].title`, `results[].url` and `results[].snippet`. Start from [Search](/products/search).

## Verify the migration

Run one search without a key:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST "https://api.keenable.ai/v1/search/public" \
  -H "X-Keenable-Title: My App" \
  -H "Content-Type: application/json" \
  -d '{ "query": "typescript best practices", "max_results": 2 }'
```

Check three things in the response:

1. The status is `200`.
2. `results` has at most two entries, because `max_results` is an upper bound. Each entry has a `title` and a `url`.
3. Most entries have a `snippet`. This is the text your code now reads. It is optional in the response, so handle an entry without one.

Then add your key: change the path to `/v1/search` and send `X-API-Key`. The response gains a `usage` object. See [API keys](/api-keys).

To compare your old provider and Keenable on your own queries before you switch, follow [Evaluate search APIs](/guides/evaluate-search-apis). For public numbers, see [Benchmarks](/benchmarks).


---

# Migrate from the Brave Search API to Keenable
Source: https://docs.keenable.ai/migrate/brave

Move a Brave Search API integration to Keenable: map web search query parameters to a POST /v1/search body and web.results to results.

Replace Brave web search calls with Keenable's `POST /v1/search`. This page maps each Brave query parameter and response field to Keenable, and shows the same request on both APIs.

## Migrate with your coding agent

Paste this prompt into your coding agent. Your agent reads this page as markdown and rewrites your calls.

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Migrate this project from the Brave Search API to Keenable. Read https://docs.keenable.ai/migrate/brave.md for the endpoint, parameter and response maps. Replace every call with the Keenable SDK call or REST request it maps to, remove the parameters marked None, and read KEENABLE_API_KEY from the environment. Then run one request and show me the result. If a call fails, stop and show me the error.
```

Your agent finishes by running one Keenable request and showing you the result. The prompt works with Claude Code, Cursor, Codex and any other agent that can read a URL.

## What changes

| | Brave Search API | Keenable |
| - | - | - |
| Search request | `GET https://api.search.brave.com/res/v1/web/search` with query parameters | `POST https://api.keenable.ai/v1/search` with a JSON body. Only `query` is required. |
| Auth header | `X-Subscription-Token: <YOUR_API_KEY>` | `X-API-Key: $KEENABLE_API_KEY`, or no key on `/v1/search/public` |
| Result shape | Results nested under `web.results`, beside other blocks such as `news` and `videos` | One flat `results` array at the top level |

## Endpoint map

| Brave Search API | Keenable | Match | Notes |
| - | - | - | - |
| `GET /res/v1/web/search` | `POST /v1/search` | Closest | A JSON body instead of query parameters. |

## Parameter map

A parameter Keenable doesn't list returns `400` with `Unknown parameter(s)`, so remove Brave Search API parameters instead of sending them along. "Closest" means the Keenable parameter does a similar job with a different format or behavior, described in the notes.

| Brave Search API parameter | Keenable | Match | Notes |
| - | - | - | - |
| `q` | `query` | Exact | Quoted phrases, `site:` and `-` work as operators in Keenable too. |
| `count` | `max_results` | Exact | Keenable takes `1` to `50`. |
| `freshness` | `published_after` | Closest | `1d` for `pd`, `1w` for `pw`, `1mo` (30 days) for `pm`, `1y` for `py`. For a custom range, also send `published_before`. |
| `safesearch` | `moderation` | Closest | `moderate` and `strict` carry over. For `off`, leave `moderation` out. Brave defaults to `moderate`; Keenable doesn't moderate unless you send it. |
| `extra_snippets` | `snippet_max_length` | Closest | Sets how much page text each `snippet` carries, from `180` to `10000` characters. |
| `offset` | None | None | Ask for up to 50 results in one request. |
| `country` | None | None | Remove it, along with `search_lang`, `ui_lang` and `units`. |
| `spellcheck` | None | None | Remove it. |
| `text_decorations` | None | None | Remove it. `snippet` is markdown. |
| `result_filter` | None | None | Keenable returns web pages only. |
| `goggles` | None | None | Use `site:` operators and `exclude_domains` to shape results. |
| `summary` | None | None | Remove it, along with `enable_rich_callback`. |
| `operators` | None | None | Keenable always reads operators in `query`. |

## Response map

| Brave Search API field | Keenable | Match | Notes |
| - | - | - | - |
| `web.results` | `results` | Closest | At the top level, not under `web`. |
| `web.results[].title` | `results[].title` | Exact | |
| `web.results[].url` | `results[].url` | Exact | |
| `web.results[].description` | `results[].snippet` | Closest | Keenable's own `description` field is deprecated and always empty. |
| `web.results[].extra_snippets` | `results[].snippet` | Closest | One markdown string. Raise `snippet_max_length` for more text. |
| `web.results[].page_age` | `results[].published_at` | Closest | The publish date only, as an ISO 8601 timestamp in UTC. |
| `query.original` | `query` | Exact | |
| `query.more_results_available` | None | None | Ask for up to 50 results in one request. |
| `news` | None | None | Remove code that reads `videos`, `discussions`, `faq`, `infobox` and `locations` too. |
| `summarizer` | None | None | Pass the snippets to your own model. |

## Before and after

This search asks both APIs for 10 pages from the past week. The Keenable request runs without a key.

```bash Brave (before) theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl "https://api.search.brave.com/res/v1/web/search?q=machine+learning+tutorials&count=10&freshness=pw" \
  -H "X-Subscription-Token: $BRAVE_API_KEY"
```

```bash Keenable (after) theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "machine learning tutorials",
    "max_results": 10,
    "published_after": "1w"
  }'
```

The Keenable response has `query`, `mode` and up to 10 `results`. Each result has a `title` and a `url`, and usually a `snippet` and a `published_at`. Read page text from `snippet`, at the top level of each result.

## No equivalent in Keenable

These Brave Search API features have no Keenable counterpart. Remove them from the request, or handle them in your own code as described.

* `offset`: Keenable has no pagination. Ask for up to 50 results in one request with `max_results`.
* `result_filter`: Keenable returns web pages only, with no news, video, FAQ or location blocks.
* `country`: Keenable has no country, language or unit targeting.
* `goggles`: Keenable has no custom reranking. Use `site:` operators and `exclude_domains`.
* `summary`: Keenable returns sources, not a summary. Pass the snippets to your own model.

Mapping checked on 2026-11-19 against [api-dashboard.search.brave.com/documentation/services/web-search](https://api-dashboard.search.brave.com/documentation/services/web-search), [api-dashboard.search.brave.com/api-reference/web/search/get](https://api-dashboard.search.brave.com/api-reference/web/search/get).

## Use an SDK

This program sends the same search as the Keenable tab above with the official SDK. It runs without a key and prints the title and URL of each result.

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const results = await client.search("machine learning tutorials", {
    maxResults: 10,
    publishedAfter: "1w",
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
    "machine learning tutorials",
    max_results=10,
    published_after="1w",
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

	results, err := client.Search(context.Background(), "machine learning tutorials",
		&keenable.SearchOptions{
			MaxResults:     10,
			PublishedAfter: "1w",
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
            "machine learning tutorials",
            &SearchOptions {
                max_results: Some(10),
                published_after: Some("1w".into()),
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
    "query": "machine learning tutorials",
    "max_results": 10,
    "published_after": "1w"
  }'
```

You see up to 10 titles and URLs, each from a page published in the past week. Install the SDK for your language from [SDKs](/sdks).

## Verify the migration

Check each item before you remove the old client:

1. Run the Keenable request from [Before and after](#before-and-after). The status is `200`.
2. `results` has at most as many entries as `max_results`. Each entry has a `title` and a `url`.
3. Your code reads `results` at the top level, not `web.results`.
4. Your code reads `results[].snippet` where it read `description`, and handles a result that has no `snippet`.
5. Your requests send no parameter from a None row. A leftover one returns `400` with `unknown_parameter`.
6. Change the path to `/v1/search` or `/v1/fetch` and send `X-API-Key`. The response gains a `usage` object. See [API keys](/api-keys).

## Common questions

> [accordion] Trying Keenable without a key
>
> Send the request to `/v1/search/public` or `/v1/fetch/public` with an `X-Keenable-Title` header and no key. Without a key, each endpoint allows 1,000 requests per hour and 10 per second per IP address. See [Rate limits](/rate-limits).

> [accordion] Paging through results
>
> Keenable has no `offset`. Ask for up to 50 results in one request with `max_results`.

> [accordion] Parameters sent under Brave names
>
> A parameter Keenable doesn't know returns `400` with code `unknown_parameter`. When the name is close to a Keenable one, `did_you_mean` names it: `q` maps to `query`, `count` to `max_results` and `safesearch` to `moderation`. See [Errors](/errors#400-invalid-request).

> [accordion] Cost of each call
>
> Each search mode and each kind of fetch is billed as its own SKU, and a call made with a key returns what it cost in `usage`. See [Pricing](/pricing) and [Balance and usage](/credits).

## Related

* [Migrate to Keenable](/migrate): every provider Keenable has a mapping for.
* [Search API reference](/api-reference/search): every search parameter and response field.
* [Fetch API reference](/api-reference/fetch-post): every fetch parameter and response field.


---

# Migrate from Exa to Keenable
Source: https://docs.keenable.ai/migrate/exa

Move an Exa integration to Keenable: map /search and /contents to /v1/search and /v1/fetch, with camelCase to snake_case names and before and after code.

Replace Exa `/search` and `/contents` calls with Keenable's `POST /v1/search` and `POST /v1/fetch`. This page maps each Exa endpoint, parameter and response field to Keenable, and shows the same request on both APIs.

## Migrate with your coding agent

Paste this prompt into your coding agent. Your agent reads this page as markdown and rewrites your calls.

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Migrate this project from Exa to Keenable. Read https://docs.keenable.ai/migrate/exa.md for the endpoint, parameter and response maps. Replace every call with the Keenable SDK call or REST request it maps to, remove the parameters marked None, and read KEENABLE_API_KEY from the environment. Then run one request and show me the result. If a call fails, stop and show me the error.
```

Your agent finishes by running one Keenable request and showing you the result. The prompt works with Claude Code, Cursor, Codex and any other agent that can read a URL.

## What changes

| | Exa | Keenable |
| - | - | - |
| Search request | `POST https://api.exa.ai/search` with a JSON body | `POST https://api.keenable.ai/v1/search` with a JSON body. Only `query` is required. |
| Auth header | `x-api-key`, or `Authorization: Bearer` | `X-API-Key: $KEENABLE_API_KEY`, or no key on `/v1/search/public` and `/v1/fetch/public` |
| Field names | camelCase, such as `numResults` | snake_case, such as `max_results` |

## Endpoint map

| Exa | Keenable | Match | Notes |
| - | - | - | - |
| `POST /search` | `POST /v1/search` | Exact | |
| `POST /contents` | `POST /v1/fetch` | Closest | Up to 20 URLs per call. The response has one entry in `results` for each URL, in the order you sent them. |

## Parameter map

A parameter Keenable doesn't list returns `400` with `Unknown parameter(s)`, so remove Exa parameters instead of sending them along. "Closest" means the Keenable parameter does a similar job with a different format or behavior, described in the notes.

### `POST /v1/search`

| Exa parameter | Keenable | Match | Notes |
| - | - | - | - |
| `query` | `query` | Exact | |
| `numResults` | `max_results` | Exact | Keenable takes `1` to `50`. |
| `type` | `mode` | Closest | `pro` for deeper retrieval, `realtime` for the fastest response. |
| `startPublishedDate` | `published_after` | Exact | Takes a date, an ISO 8601 timestamp or a relative delta such as `7d`. |
| `endPublishedDate` | `published_before` | Exact | |
| `startCrawlDate` | `acquired_after` | Closest | Filters by when Keenable indexed the page. |
| `endCrawlDate` | `acquired_before` | Closest | Filters by when Keenable indexed the page. |
| `includeDomains` | `site` | Closest | `site` takes one site, and a path narrows further. For several, put `site:a.com OR site:b.com` in `query`. |
| `excludeDomains` | `exclude_domains` | Exact | A list of host names. Each also covers its subdomains. |
| `includeText` | `query` | Closest | Put the phrase in double quotes in `query`. |
| `excludeText` | `query` | Closest | Put `-"phrase"` in `query`. |
| `contents` | `snippet_max_length` | Closest | Not needed for page text: every result carries a `snippet`. `snippet_max_length` caps it. |
| `objective` | `objective` | Closest | Keenable ranks results by `query` and `objective` together. |
| `moderation` | `moderation` | Closest | `moderate` or `strict` instead of `true`. Leave it out instead of `false`. |
| `category` | None | None | Describe the kind of page in `query` instead. |
| `userLocation` | None | None | Remove it. |
| `additionalQueries` | None | None | Send one search per query. |
| `outputSchema` | None | None | Pass the snippets to your own model with your schema. Remove `systemPrompt` too. |
| `stream` | None | None | Keenable returns the whole response at once. |
| `userIdentifier` | None | None | Remove it, along with `compliance`. |

### `POST /v1/fetch`

| Exa parameter | Keenable | Match | Notes |
| - | - | - | - |
| `urls` | `urls` | Exact | Up to 20 URLs per call. `ids` from a search are URLs too. |
| `text` | `content.max_chars` | Closest | Not needed for the text: `content` always holds the page as markdown. `content.max_chars` caps it. |
| `summary` | `content.prompt` | Closest | `content` then holds only what the prompt asks for. The same goes for `highlights`. |
| `maxAgeHours` | `retrieval.max_age_hours` | Closest | `"max_age_hours": 0` in `retrieval` reads the page from the source now. A number above 0 accepts a stored copy that young. |
| `subpages` | None | None | Put each subpage URL in `urls`. Remove `subpageTarget` too. |
| `snapshotAsOf` | None | None | Remove it. |
| `livecrawlTimeout` | None | None | Set a timeout in your HTTP client or SDK instead. |
| `extras` | None | None | Remove it. |

## Response map

### `POST /v1/search`

| Exa field | Keenable | Match | Notes |
| - | - | - | - |
| `results` | `results` | Exact | |
| `results[].title` | `results[].title` | Exact | |
| `results[].url` | `results[].url` | Exact | |
| `results[].id` | `results[].url` | Closest | Keenable results have no separate ID. Use the URL. |
| `results[].publishedDate` | `results[].published_at` | Exact | An ISO 8601 timestamp in UTC. Left out when unknown. |
| `results[].highlights` | `results[].snippet` | Closest | One markdown string, not a list. `text` maps here too. |
| `results[].image` | None | None | Remove it, along with `favicon`. |
| `costDollars` | `usage.credits` | Closest | Credits, on calls made with a key. See [Balance and usage](/credits). |
| `requestId` | The `X-Request-Id` response header | Closest | |
| `warnings` | `warning` | Closest | One string, present only when the query wasn't run as a plain search. |
| `output` | None | None | Pass the snippets to your own model. |
| `searchTime` | None | None | Time the request in your own code. |

### `POST /v1/fetch`

| Exa field | Keenable | Match | Notes |
| - | - | - | - |
| `results` | `results` | Closest | Each entry of `results` is a page: `url`, `title`, `content`. |
| `statuses` | None | None | A page that fails has `error` in its `results` entry, and the call still returns `200`. See [Errors](/api-reference/fetch-post#errors). |
| `costDollars` | `results[].usage.credits` | Closest | Credits, on calls made with a key. |
| `requestId` | The `X-Request-Id` response header | Closest | |

## Before and after

This search asks both APIs for 5 pages published since 1 January 2026, with a short excerpt from each. The Keenable request runs without a key.

```bash Exa (before) theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.exa.ai/search \
  -H "x-api-key: $EXA_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "recent techniques for improving retrieval in RAG systems",
    "numResults": 5,
    "startPublishedDate": "2026-01-01T00:00:00.000Z",
    "contents": { "highlights": true }
  }'
```

```bash Keenable (after) theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "recent techniques for improving retrieval in RAG systems",
    "max_results": 5,
    "published_after": "2026-01-01T00:00:00.000Z",
    "snippet_max_length": 1000
  }'
```

The Keenable response has `query`, `mode` and up to 5 `results`. Each result has a `title`, a `url` and usually a `snippet` of at most 1,000 characters. There is no `contents` object: the `snippet` comes back on every search.

## No equivalent in Keenable

These Exa features have no Keenable counterpart. Remove them from the request, or handle them in your own code as described.

* `outputSchema`: Keenable returns sources, not synthesized output. Pass the snippets to your own model with your schema.
* `category`: Keenable has no result categories. Describe the kind of page you want in `query`.
* `additionalQueries`: Send one search per query and merge the results.
* `subpages`: Fetch takes one URL. Put each subpage URL in `urls`.
* `userLocation`: Keenable has no location targeting.

Mapping checked on 2026-11-19 against [exa.ai/docs/search/quickstart](https://exa.ai/docs/search/quickstart), [exa.ai/docs/reference/search](https://exa.ai/docs/reference/search), [exa.ai/docs/reference/get-contents](https://exa.ai/docs/reference/get-contents), [exa.ai/docs/search](https://exa.ai/docs/search).

## Use an SDK

This program sends the same search as the Keenable tab above with the official SDK. It runs without a key and prints the title, URL and snippet of each result.

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const results = await client.search("recent techniques for improving retrieval in RAG systems", {
    maxResults: 5,
    publishedAfter: "2026-01-01T00:00:00.000Z",
    snippetMaxLength: 1000,
  });
  for (const result of results.results) {
    console.log(result.title);
    console.log(result.url);
    console.log(result.snippet);
  }
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # keyless: no API key needed to try it
results = client.search(
    "recent techniques for improving retrieval in RAG systems",
    max_results=5,
    published_after="2026-01-01T00:00:00.000Z",
    snippet_max_length=1000,
)
for result in results:
    print(result.title)
    print(result.url)
    print(result.snippet)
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

	snippetMaxLength := 1000

	results, err := client.Search(context.Background(), "recent techniques for improving retrieval in RAG systems",
		&keenable.SearchOptions{
			MaxResults:       5,
			PublishedAfter:   "2026-01-01T00:00:00.000Z",
			SnippetMaxLength: &snippetMaxLength,
		})
	if err != nil {
		log.Fatal(err)
	}
	for _, result := range results.Results {
		fmt.Println(result.Title)
		fmt.Println(result.URL)
		fmt.Println(result.Snippet)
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
            "recent techniques for improving retrieval in RAG systems",
            &SearchOptions {
                max_results: Some(5),
                published_after: Some("2026-01-01T00:00:00.000Z".into()),
                snippet_max_length: Some(1000),
                ..Default::default()
            },
        )
        .await?;
    for result in &results {
        println!("{}", result.title);
        println!("{}", result.url);
        println!("{}", result.snippet);
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "recent techniques for improving retrieval in RAG systems",
    "max_results": 5,
    "published_after": "2026-01-01T00:00:00.000Z",
    "snippet_max_length": 1000
  }'
```

You see up to 5 results published since 1 January 2026, each with a snippet of at most 1,000 characters. Install the SDK for your language from [SDKs](/sdks).

## Verify the migration

Check each item before you remove the old client:

1. Run the Keenable request from [Before and after](#before-and-after). The status is `200`.
2. `results` has at most as many entries as `max_results`. Each entry has a `title` and a `url`.
3. Your code reads `results[].snippet` where it read `highlights` or `text`, and handles a result that has no `snippet`.
4. Your code reads snake_case names: `published_at`, not `publishedDate`.
5. Your requests send no parameter from a None row. A leftover one returns `400` with `unknown_parameter`.
6. Change the path to `/v1/search` or `/v1/fetch` and send `X-API-Key`. The response gains a `usage` object. See [API keys](/api-keys).

## Common questions

> [accordion] Trying Keenable without a key
>
> Send the request to `/v1/search/public` or `/v1/fetch/public` with an `X-Keenable-Title` header and no key. Without a key, each endpoint allows 1,000 requests per hour and 10 per second per IP address. See [Rate limits](/rate-limits).

> [accordion] Page text without a contents object
>
> Every Keenable search result carries a `snippet` of page text, so there is no `contents` object to send. Set `snippet_max_length` to cap it. For the whole page, call `POST /v1/fetch` with the result's `url` in `urls`.

> [accordion] Parameters sent under Exa names
>
> A parameter Keenable doesn't know returns `400` with code `unknown_parameter`. When the name is close to a Keenable one, `did_you_mean` names it: `numResults` maps to `max_results`, `startPublishedDate` to `published_after` and `includeDomains` to `site`. See [Errors](/errors#400-invalid-request).

> [accordion] Cost of each call
>
> Each search mode and each kind of fetch is billed as its own SKU, and a call made with a key returns what it cost in `usage`. See [Pricing](/pricing) and [Balance and usage](/credits).

## Related

* [Migrate to Keenable](/migrate): every provider Keenable has a mapping for.
* [Search API reference](/api-reference/search): every search parameter and response field.
* [Fetch API reference](/api-reference/fetch-post): every fetch parameter and response field.


---

# Migrate from Firecrawl to Keenable
Source: https://docs.keenable.ai/migrate/firecrawl

Move a Firecrawl integration to Keenable: map /scrape to POST /v1/fetch and /search to POST /v1/search, field by field, with before and after code.

Replace Firecrawl `/scrape` calls with Keenable's `POST /v1/fetch` and `/search` calls with `POST /v1/search`. This page maps each endpoint, parameter and response field to Keenable, and shows the same request on both APIs.

## Migrate with your coding agent

Paste this prompt into your coding agent. Your agent reads this page as markdown and rewrites your calls.

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Migrate this project from Firecrawl to Keenable. Read https://docs.keenable.ai/migrate/firecrawl.md for the endpoint, parameter and response maps. Replace every call with the Keenable SDK call or REST request it maps to, remove the parameters marked None, and read KEENABLE_API_KEY from the environment. Then run one request and show me the result. If a call fails, stop and show me the error.
```

Your agent finishes by running one Keenable request and showing you the result. The prompt works with Claude Code, Cursor, Codex and any other agent that can read a URL.

## What changes

| | Firecrawl | Keenable |
| - | - | - |
| Page content | `POST https://api.firecrawl.dev/v2/scrape` with a JSON body | `POST https://api.keenable.ai/v1/fetch` with a JSON body |
| Search | `POST /v2/search` with a JSON body | `POST /v1/search` with a JSON body. Only `query` is required. |
| Auth header | `Authorization: Bearer <token>` | `X-API-Key: $KEENABLE_API_KEY`, or no key on `/v1/search/public` and `/v1/fetch/public` |

## Endpoint map

| Firecrawl | Keenable | Match | Notes |
| - | - | - | - |
| `POST /v2/scrape` | `POST /v1/fetch` | Closest | A JSON body, with the URL in `urls`. The page comes back as markdown in `results[0].content`. |
| `POST /v2/search` | `POST /v1/search` | Exact | |

## Parameter map

A parameter Keenable doesn't list returns `400` with `Unknown parameter(s)`, so remove Firecrawl parameters instead of sending them along. "Closest" means the Keenable parameter does a similar job with a different format or behavior, described in the notes.

### `POST /v1/fetch`

| Firecrawl parameter | Keenable | Match | Notes |
| - | - | - | - |
| `url` | `urls` | Closest | Send it as the one entry of the `urls` array. |
| `formats` | None | None | Not needed for markdown: `content` is always markdown. `html`, `rawHtml`, `screenshot` and `links` have no equivalent. |
| `formats: summary` | `content.prompt` | Closest | `content` then holds only what the prompt asks for. The same goes for the `json` and `question` formats. |
| `onlyMainContent` | None | None | Not needed. `content` is the page's main text. |
| `maxAge` | `retrieval.max_age_hours` | Closest | `"max_age_hours": 0` in `retrieval` reads the page from the source now, like `maxAge: 0`. `maxAge` is in milliseconds and `max_age_hours` in hours: divide by 3,600,000, up to `720`. Firecrawl's default of 2 days is `48`. Without it, Keenable returns its indexed copy when it has a usable one. |
| `timeout` | None | None | Set a timeout in your HTTP client or SDK instead. |
| `actions` | None | None | Remove it, along with `waitFor`, `mobile` and `headers`. |
| `location` | None | None | Remove it, along with `proxy`. |
| `parsers` | None | None | Remove it. |

### `POST /v1/search`

| Firecrawl parameter | Keenable | Match | Notes |
| - | - | - | - |
| `query` | `query` | Exact | Quoted phrases, `site:` and `-` work as operators in Keenable too. `inurl:`, `intitle:` and `filetype:` are plain words. |
| `limit` | `max_results` | Exact | Keenable takes `1` to `50`. |
| `includeDomains` | `site` | Closest | `site` takes one site. For several, put `site:a.com OR site:b.com` in `query`. |
| `excludeDomains` | `exclude_domains` | Exact | A list of host names. Each also covers its subdomains. |
| `tbs` | `published_after` | Closest | `qdr:h` becomes `1h`, `qdr:d` `1d`, `qdr:w` `1w`, `qdr:m` `1mo`, `qdr:y` `1y`. For a `cdr` range, send `published_after` and `published_before` as `YYYY-MM-DD`. |
| `safe` | `moderation` | Closest | `moderate` or `strict` instead of `true`. Leave it out instead of `false`. |
| `scrapeOptions` | None | None | Remove it. Each result's `snippet` already holds page text, capped by `snippet_max_length` (`180` to `10000`). For the full page, call `POST /v1/fetch` with its `url` in `urls`. |
| `sources` | None | None | Keenable searches web pages only. |
| `categories` | None | None | Describe the kind of page in `query`, or use `site:` operators. |
| `location` | None | None | Remove it, along with `country`. |
| `timeout` | None | None | Set a timeout in your HTTP client or SDK instead. |
| `ignoreInvalidURLs` | None | None | Remove it, along with `highlights`. |

## Response map

### `POST /v1/fetch`

| Firecrawl field | Keenable | Match | Notes |
| - | - | - | - |
| `data.markdown` | `results[].content` | Exact | In `results[0]`, not under `data`. Capped by `content.max_chars`. |
| `data.metadata.title` | `results[].title` | Exact | Left out when unknown. |
| `data.metadata.sourceURL` | `results[].url` | Closest | The page's final URL after redirects, which can differ from the `url` you sent. |
| `data.metadata.statusCode` | None | None | A page Keenable can't read has `error` in its `results` entry. See [Errors](/api-reference/fetch-post#errors). |
| `data.metadata.description` | None | None | Keenable's `description` field is deprecated and always empty. |
| `data.html` | None | None | Keenable returns markdown only. |
| `success` | None | None | A page that fails has `error` in its `results` entry, and the call returns `200`. |

### `POST /v1/search`

| Firecrawl field | Keenable | Match | Notes |
| - | - | - | - |
| `data.web` | `results` | Closest | At the top level, not under `data`. |
| `data.web[].url` | `results[].url` | Exact | |
| `data.web[].title` | `results[].title` | Exact | |
| `data.web[].description` | `results[].snippet` | Closest | Markdown text from the page, capped by `snippet_max_length`. |
| `creditsUsed` | `usage.credits` | Closest | On calls made with a key. |
| `id` | The `X-Request-Id` response header | Closest | |
| `warning` | `warning` | Closest | Present only when the query wasn't run as a plain search. |

## Before and after

This request asks both APIs for one page as markdown. The Keenable request runs without a key and caps the content at 2,000 characters.

```bash Firecrawl (before) theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.firecrawl.dev/v2/scrape \
  -H "Authorization: Bearer $FIRECRAWL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://www.rfc-editor.org/rfc/rfc9110",
    "formats": ["markdown"]
  }'
```

```bash Keenable (after) theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/fetch/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "urls": ["https://www.rfc-editor.org/rfc/rfc9110"],
    "content": {"max_chars": 2000}
  }'
```

The Keenable response has one entry in `results`, a page object with `url`, `title` and `content`. `content` is the page's main text as markdown, at most 2,000 characters, and `truncated` is `true` when the page was longer.

## No equivalent in Keenable

These Firecrawl features have no Keenable counterpart. Remove them from the request, or handle them in your own code as described.

* `formats`: Fetch returns markdown only, with no HTML, screenshot, links or branding formats.
* `actions`: Fetch doesn't click, scroll, type or wait on a page.
* `location`: Neither endpoint takes a location, country or proxy choice.
* `sources`: Search returns web pages only, with no image or news sources.
* `categories`: Search has no categories. Describe the kind of page in `query`, or use `site:` operators.

Mapping checked on 2026-11-19 against [docs.firecrawl.dev/api-reference/endpoint/scrape](https://docs.firecrawl.dev/api-reference/endpoint/scrape), [docs.firecrawl.dev/api-reference/endpoint/search](https://docs.firecrawl.dev/api-reference/endpoint/search).

## Use an SDK

This program sends the same fetch as the Keenable tab above with the official SDK. It runs with or without an API key: without one, the SDKs' `fetch` calls the keyless `POST /v1/fetch/public`. It prints the page's title and content.

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // reads KEENABLE_API_KEY from the environment
  const [page] = (await client.fetch(["https://www.rfc-editor.org/rfc/rfc9110"], { maxChars: 2000 })).results;
  console.log(page.title);
  console.log(page.content);
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # reads KEENABLE_API_KEY from the environment
page = client.fetch(["https://www.rfc-editor.org/rfc/rfc9110"], max_chars=2000).results[0]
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
	client, err := keenable.New(nil) // reads KEENABLE_API_KEY from the environment
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	resp, err := client.FetchWithOptions(context.Background(), []string{"https://www.rfc-editor.org/rfc/rfc9110"},
		&keenable.FetchOptions{MaxChars: 2000})
	if err != nil {
		log.Fatal(err)
	}
	page := resp.Results[0]
	fmt.Println(page.Title)
	fmt.Println(page.Content)
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, FetchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // reads KEENABLE_API_KEY from the environment
    let response = client
        .fetch_with(
            ["https://www.rfc-editor.org/rfc/rfc9110"],
            &FetchOptions {
                max_chars: Some(2000),
                ..Default::default()
            },
        )
        .await?;
    let page = &response.results[0];
    println!("{}", page.title);
    println!("{}", page.content);
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/fetch/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "urls": ["https://www.rfc-editor.org/rfc/rfc9110"],
    "content": {"max_chars": 2000}
  }'
```

You see the title of RFC 9110 and up to 2,000 characters of its text as markdown. Install the SDK for your language from [SDKs](/sdks).

## Verify the migration

Check each item before you remove the old client:

1. Run the Keenable request from [Before and after](#before-and-after). The status is `200`.
2. The body has a `results` list with one entry per URL. A page that was read has `url`, `title` and `content`, and `content` is markdown of at most 2,000 characters.
3. Your code reads `results[0].content` and `results[0].title`, not `data.markdown` and `data.metadata.title`.
4. Your code checks each `results` entry for `error`, instead of checking `success`. A page that couldn't be read comes back with `error` while the call still returns `200`. An error status means the whole call failed.
5. Your requests send no parameter from a None row. A leftover one returns `400` with `unknown_parameter`.
6. Change the path to `/v1/search` or `/v1/fetch` and send `X-API-Key`. The search response, and each fetched page in `results`, gains a `usage` object. See [API keys](/api-keys).

## Common questions

> [accordion] Trying Keenable without a key
>
> Send the request to `/v1/search/public` or `/v1/fetch/public` with an `X-Keenable-Title` header and no key. Without a key, each endpoint allows 1,000 requests per hour and 10 per second per IP address. See [Rate limits](/rate-limits).

> [accordion] Crawling a whole site
>
> Keenable has no crawl endpoint. Fetch takes up to 20 URLs per call, so list each page you need in `urls`. To find pages on one site, search with `site`.

> [accordion] Formats other than markdown
>
> Fetch returns markdown only. For a summary or structured fields, set `prompt`, and `content` holds only what the prompt asks for. See [Fetch](/products/fetch).

> [accordion] Cost of each call
>
> Each search mode and each kind of fetch is billed as its own SKU, and a call made with a key returns what it cost in `usage`. See [Pricing](/pricing) and [Balance and usage](/credits).

## Related

* [Migrate to Keenable](/migrate): every provider Keenable has a mapping for.
* [Search API reference](/api-reference/search): every search parameter and response field.
* [Fetch API reference](/api-reference/fetch-post): every fetch parameter and response field.


---

# Migrate from Jina Reader to Keenable
Source: https://docs.keenable.ai/migrate/jina

Move a Jina Reader integration to Keenable: map r.jina.ai to POST /v1/fetch and s.jina.ai to POST /v1/search, header by header, with before and after code.

Replace Jina Reader calls to `r.jina.ai` with Keenable's `POST /v1/fetch` and search calls to `s.jina.ai` with `POST /v1/search`. This page maps each endpoint, header, parameter and response field to Keenable, and shows the same request on both APIs.

## Migrate with your coding agent

Paste this prompt into your coding agent. Your agent reads this page as markdown and rewrites your calls.

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Migrate this project from Jina Reader to Keenable. Read https://docs.keenable.ai/migrate/jina.md for the endpoint, parameter and response maps. Replace every r.jina.ai and s.jina.ai call with the Keenable SDK call or REST request it maps to, remove the headers and parameters marked None, and read KEENABLE_API_KEY from the environment. Then run one request and show me the result. If a call fails, stop and show me the error.
```

Your agent finishes by running one Keenable request and showing you the result. The prompt works with Claude Code, Cursor, Codex and any other agent that can read a URL.

## What changes

| | Jina | Keenable |
| - | - | - |
| Page content | `GET https://r.jina.ai/<url>`, with the target URL in the path | `POST https://api.keenable.ai/v1/fetch` with the target URL in `urls` |
| Search | `GET https://s.jina.ai/<query>` or `POST https://s.jina.ai/search` | `POST /v1/search` with a JSON body. Only `query` is required. |
| Options | Request headers such as `X-Respond-With`, or camelCase fields such as `respondWith` in a JSON body | JSON body fields on fetch and search |
| Auth header | `Authorization: Bearer <key>`. Reading works without a key at a lower rate limit. Search needs a key. | `X-API-Key: $KEENABLE_API_KEY`, or no key on `/v1/search/public` and `/v1/fetch/public` |
| Response format | Plain text by default. JSON with `Accept: application/json`. | Always JSON |

## Endpoint map

| Jina | Keenable | Match | Notes |
| - | - | - | - |
| `GET r.jina.ai/{url}` | `POST /v1/fetch` | Closest | The target URL moves from the path to the `urls` array in a JSON body. `POST https://r.jina.ai/` with `url` in the body maps here too. |
| `GET s.jina.ai/{q}` | `POST /v1/search` | Closest | Results carry a `snippet`, not the full text of each page. `POST https://s.jina.ai/search` maps here too. |

## Parameter map

A parameter Keenable doesn't list returns `400` with `Unknown parameter(s)`, so remove Jina parameters instead of sending them along. "Closest" means the Keenable parameter does a similar job with a different format or behavior, described in the notes.

### `POST /v1/fetch`

| Jina parameter | Keenable | Match | Notes |
| - | - | - | - |
| `url` | `urls` | Closest | Send it as the one entry of the `urls` array. |
| `X-No-Cache` | `retrieval.max_age_hours` | Closest | `"max_age_hours": 0` in `retrieval` reads the page from the source now, like `X-No-Cache` or `X-Cache-Tolerance: 0`. Without it, Keenable returns its indexed copy when it has a usable one. |
| `X-Max-Tokens` | `content.max_chars` | Closest | `content.max_chars` caps `content` in characters, not tokens. `truncated` is `true` when the page was longer. |
| `X-Target-Selector` | None | None | Fetch takes no CSS selectors. To get one part of a page, describe it in `content.prompt`: a model reads the page and returns what you asked for, which can be reworded. |
| `X-Respond-With` | None | None | Not needed for markdown: `content` is always markdown. `html`, `text`, `screenshot` and `pageshot` have no equivalent. |
| `Accept` | None | None | Not needed. The response is always JSON. |
| `X-Remove-Selector` | None | None | Remove it, along with `X-Wait-For-Selector`. |
| `X-Engine` | None | None | Remove it, along with `X-Respond-Timing`. |
| `X-Timeout` | None | None | Set a timeout in your HTTP client or SDK instead. |
| `X-Token-Budget` | None | None | Cap the length of `content` with `content.max_chars` instead. |
| `X-Retain-Images` | None | None | Remove it, along with `X-Retain-Links`, `X-Retain-Media`, `X-With-Generated-Alt`, `X-With-Images-Summary` and `X-With-Links-Summary`. |
| `X-Proxy` | None | None | Remove it, along with `X-Proxy-Url` and `X-Locale`. |
| `X-Set-Cookie` | None | None | Remove it. |
| `X-Markdown-Chunking` | None | None | Split `content` in your own code. |
| `X-Preset` | None | None | Remove it. |

### `POST /v1/search`

| Jina parameter | Keenable | Match | Notes |
| - | - | - | - |
| `q` | `query` | Exact | Quoted phrases, `site:` and `-` work as operators in Keenable too. |
| `num` | `max_results` | Closest | Jina takes `0` to `20` and defaults to `10`. Keenable takes `1` to `50`, defaults to `10` and returns `400` for `0`, so skip the call where you sent `num=0`. `count` maps here too. |
| `site` | `site` | Closest | `site` takes one site. For several, put `site:a.com OR site:b.com` in `query`. The `X-Site` header maps here too. |
| `X-Respond-With` | None | None | Not needed. Every result carries a `snippet`, so `no-content` is the Keenable default. For a full page, call `POST /v1/fetch` with its `url` in `urls`. |
| `filetype` | None | None | Remove it, along with `ext`, `intitle` and `loc`. In Keenable, `filetype:` and `intitle:` in `query` are plain words. |
| `type` | None | None | Keenable searches web pages only, with no `images` or `news` type. |
| `gl` | None | None | Remove it, along with `hl` and `location`. |
| `page` | None | None | Remove it. In Jina it picks a page of an uploaded file such as a PDF, and Keenable search takes no file uploads. |
| `provider` | None | None | Remove it, along with `fallback` and `nfpr`. |

## Response map

### `POST /v1/fetch`

| Jina field | Keenable | Match | Notes |
| - | - | - | - |
| `data.content` | `results[].content` | Exact | Markdown, in `results[0]`, not under `data`. Capped by `content.max_chars`. |
| `data.title` | `results[].title` | Exact | Left out when unknown. |
| `data.url` | `results[].url` | Closest | The page's final URL after redirects, which can differ from the `url` you sent. |
| `data.description` | None | None | Keenable's `description` field is deprecated and always empty. |
| `code` | None | None | A page that fails has `error` in its `results` entry, and the call returns `200`. See [Errors](/api-reference/fetch-post#errors). `status` goes too. |

### `POST /v1/search`

| Jina field | Keenable | Match | Notes |
| - | - | - | - |
| `data` | `results` | Closest | A top-level list of pages, best match first. |
| `data[].title` | `results[].title` | Exact | |
| `data[].url` | `results[].url` | Exact | |
| `data[].description` | `results[].snippet` | Closest | Markdown text from the page, capped by `snippet_max_length`. |
| `data[].content` | None | None | Call `POST /v1/fetch` with the result's `url` in `urls`. |
| `data[].date` | `results[].published_at` | Closest | An ISO 8601 timestamp in UTC, not display text such as `Oct 9, 2025`. Left out when unknown. |
| `data[].usage` | `usage` | Closest | One object per call, on calls made with a key: `sku`, `amount`, `credits`, `paid`. Not a token count. |

## Before and after

This request asks both APIs for one page as markdown in JSON, read from the source now rather than from a cache. The Keenable request runs without a key, sets `max_age_hours` to `0` where Jina uses `X-No-Cache`, and caps the content at 2,000 characters.

```bash Jina Reader (before) theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl https://r.jina.ai/https://www.rfc-editor.org/rfc/rfc9309 \
  -H "Authorization: Bearer $JINA_API_KEY" \
  -H "Accept: application/json" \
  -H "X-No-Cache: true"
```

```bash Keenable (after) theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/fetch/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "urls": ["https://www.rfc-editor.org/rfc/rfc9309"],
    "content": {"max_chars": 2000},
    "retrieval": {"max_age_hours": 0}
  }'
```

The Keenable response has one entry in `results`, a page object with `url`, `title` and `content`, not under `data`. `content` is the page's main text as markdown, at most 2,000 characters, and `truncated` is `true` when the page was longer.

## No equivalent in Keenable

These Jina features have no Keenable counterpart. Remove them from the request, or handle them in your own code as described.

* `X-Respond-With`: Fetch returns markdown only, with no HTML, plain text or screenshot formats.
* `X-Target-Selector`: Fetch takes no CSS selectors. Describe the part you need in `prompt` instead: a model reads the page, so the answer can be reworded.
* `X-Engine`: Fetch has no engine, wait or timing choice.
* `type`: Search returns web pages only, with no image or news results.
* `gl`: Search has no country, language or location targeting.
* `page`: Search takes no uploaded files, so there is no page of a file to pick.

Mapping checked on 2026-11-19 against [github.com/jina-ai/reader/blob/main/README.md](https://github.com/jina-ai/reader/blob/main/README.md), [docs.jina.ai/api.md](https://docs.jina.ai/api.md), [s.jina.ai/openapi.json](https://s.jina.ai/openapi.json), [www.elastic.co/search-labs/tutorials/jina-tutorial/jina-reader](https://www.elastic.co/search-labs/tutorials/jina-tutorial/jina-reader).

## Use an SDK

This program sends the same fetch as the Keenable tab above with the official SDK. It runs with or without an API key: without one, the SDKs' `fetch` calls the keyless `POST /v1/fetch/public`. It prints the page's title and content.

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // reads KEENABLE_API_KEY from the environment
  const [page] = (
    await client.fetch(["https://www.rfc-editor.org/rfc/rfc9309"], {
      maxChars: 2000,
      maxAgeHours: 0, // read the page live from its source
    })
  ).results;
  console.log(page.title);
  console.log(page.content);
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # reads KEENABLE_API_KEY from the environment
page = client.fetch(
    ["https://www.rfc-editor.org/rfc/rfc9309"],
    max_chars=2000,
    max_age_hours=0,  # read the page live from its source
).results[0]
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
	client, err := keenable.New(nil) // reads KEENABLE_API_KEY from the environment
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	live := 0.0 // read the page live from its source
	resp, err := client.FetchWithOptions(context.Background(), []string{"https://www.rfc-editor.org/rfc/rfc9309"},
		&keenable.FetchOptions{MaxChars: 2000, MaxAgeHours: &live})
	if err != nil {
		log.Fatal(err)
	}
	page := resp.Results[0]
	fmt.Println(page.Title)
	fmt.Println(page.Content)
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, FetchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // reads KEENABLE_API_KEY from the environment
    let response = client
        .fetch_with(
            ["https://www.rfc-editor.org/rfc/rfc9309"],
            &FetchOptions {
                max_chars: Some(2000),
                max_age_hours: Some(0.0), // read the page live from its source
                ..Default::default()
            },
        )
        .await?;
    let page = &response.results[0];
    println!("{}", page.title);
    println!("{}", page.content);
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/fetch/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "urls": ["https://www.rfc-editor.org/rfc/rfc9309"],
    "content": {"max_chars": 2000},
    "retrieval": {"max_age_hours": 0}
  }'
```

You see the title of RFC 9309 and up to 2,000 characters of its text as markdown. Install the SDK for your language from [SDKs](/sdks).

## Verify the migration

Check each item before you remove the old client:

1. Run the Keenable request from [Before and after](#before-and-after). The status is `200`.
2. The body has a `results` list with one entry per URL. A page that was read has `url`, `title` and `content`, and `content` is markdown of at most 2,000 characters.
3. Your code reads `results[0].content` and `results[0].title`, not `data.content` and `data.title`.
4. Code that read `data[].content` from a search now calls `POST /v1/fetch` with the results it needs in full.
5. Your requests send no parameter from a None row. A leftover one returns `400` with `unknown_parameter`. Remove leftover Jina `X-` headers too.
6. Change the path to `/v1/search` or `/v1/fetch` and send `X-API-Key`. The search response, and each fetched page in `results`, gains a `usage` object. See [API keys](/api-keys).

## Common questions

> [accordion] Trying Keenable without a key
>
> Send the request to `/v1/search/public` or `/v1/fetch/public` with an `X-Keenable-Title` header and no key. Search works without a key too. Without a key, each endpoint allows 1,000 requests per hour and 10 per second per IP address. See [Rate limits](/rate-limits).

> [accordion] Full page text in search results
>
> Keenable search returns a `snippet` for each result, not the whole page. Raise `snippet_max_length`, up to `10000`, for more text per result, or call `POST /v1/fetch` with the `url` of each result you need in full, in `urls`. See [Search](/products/search).

> [accordion] One part of a page
>
> Fetch takes no CSS selector. Set `prompt` to describe the part you need, such as "the pricing table", and `content` holds only that part. See [Fetch](/products/fetch).

> [accordion] Cost of each call
>
> Each search mode and each kind of fetch is billed as its own SKU, and a call made with a key returns what it cost in `usage`. See [Pricing](/pricing) and [Balance and usage](/credits).

## Related

* [Migrate to Keenable](/migrate): every provider Keenable has a mapping for.
* [Migrate from Firecrawl](/migrate/firecrawl): another page-to-markdown API mapped to fetch.
* [Fetch API reference](/api-reference/fetch-post): every fetch parameter and response field.
* [Search API reference](/api-reference/search): every search parameter and response field.


---

# Migrate from Linkup to Keenable
Source: https://docs.keenable.ai/migrate/linkup

Move a Linkup integration to Keenable: map /v1/search, depth and outputType to POST /v1/search, field by field, with before and after code.

Replace Linkup `/v1/search` calls with Keenable's `POST /v1/search`. This page maps `depth`, `outputType` and the other Linkup parameters and response fields to Keenable, lists what has no equivalent, and shows the same request on both APIs.

## Migrate with your coding agent

Paste this prompt into your coding agent. Your agent reads this page as markdown and rewrites your calls.

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Migrate this project from Linkup to Keenable. Read https://docs.keenable.ai/migrate/linkup.md for the endpoint, parameter and response maps. Replace every call with the Keenable SDK call or REST request it maps to, remove the parameters marked None, and read KEENABLE_API_KEY from the environment. Then run one request and show me the result. If a call fails, stop and show me the error.
```

Your agent finishes by running one Keenable request and showing you the result. The prompt works with Claude Code, Cursor, Codex and any other agent that can read a URL.

## What changes

| | Linkup | Keenable |
| - | - | - |
| Search request | `POST https://api.linkup.so/v1/search` with a JSON body. `q`, `depth` and `outputType` are required. | `POST https://api.keenable.ai/v1/search` with a JSON body. Only `query` is required. |
| Auth header | `Authorization: Bearer <token>` | `X-API-Key: $KEENABLE_API_KEY`, or no key on `/v1/search/public` |
| Field names | camelCase, such as `maxResults` | snake_case, such as `max_results` |
| Output | Search results, a sourced answer or structured output, picked with `outputType`. Structured output with `includeSources` comes back as `data` and `sources`. | Search results only: a `results` list |

## Endpoint map

| Linkup | Keenable | Match | Notes |
| - | - | - | - |
| `POST /v1/search` | `POST /v1/search` | Closest | Maps `outputType: searchResults`. A sourced answer or structured output has no equivalent. |

## Parameter map

A parameter Keenable doesn't list returns `400` with `Unknown parameter(s)`, so remove Linkup parameters instead of sending them along. "Closest" means the Keenable parameter does a similar job with a different format or behavior, described in the notes.

| Linkup parameter | Keenable | Match | Notes |
| - | - | - | - |
| `q` | `query` | Exact | Quoted phrases, `site:` and `-` work as operators in Keenable too. |
| `depth` | `mode` | Closest | `flash` is closest to `realtime`, the fastest mode. `fast`, `standard` and `deep` are closest to `pro`, the default. |
| `maxResults` | `max_results` | Exact | Keenable takes `1` to `50` and defaults to `10`. |
| `includeDomains` | `site` | Closest | `site` takes one site, and a path narrows further. For several, put `site:a.com OR site:b.com` in `query`. |
| `excludeDomains` | `exclude_domains` | Exact | A list of host names. Each also covers its subdomains. |
| `fromDate` | `published_after` | Exact | Same `YYYY-MM-DD` format. Also takes a relative delta such as `7d`. |
| `toDate` | `published_before` | Exact | Same `YYYY-MM-DD` format. |
| `outputType` | None | None | Not needed. Keenable always returns a `results` list, like `searchResults`. |
| `structuredOutputSchema` | None | None | Pass the snippets to your own model with your schema. Remove `includeSources` too. |
| `includeInlineCitations` | None | None | Remove it. Cite each result's `url` from your own model's answer. |
| `includeImages` | None | None | Remove it. |

## Response map

| Linkup field | Keenable | Match | Notes |
| - | - | - | - |
| `results` | `results` | Exact | Best match first. |
| `results[].name` | `results[].title` | Exact | |
| `results[].url` | `results[].url` | Exact | |
| `results[].content` | `results[].snippet` | Closest | Markdown text from the page, capped by `snippet_max_length`. Optional, so handle a result without one. |
| `results[].favicon` | None | None | Remove code that reads it. |
| `results[].type` | None | None | Every Keenable result is a web page, so there is no `text` or `image` type. |
| `answer` | None | None | Pass the snippets to your own model. |
| `sources` | `results` | Closest | With `sourcedAnswer`, or `structured` with `includeSources`, read `results` instead. `sources[].snippet` maps to `results[].snippet`. |

## Before and after

This search asks both APIs for 5 pages published since 1 January 2025. The Keenable request runs without a key.

```bash Linkup (before) theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.linkup.so/v1/search \
  -H "Authorization: Bearer $LINKUP_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "q": "Microsoft fiscal year 2025 revenue",
    "depth": "fast",
    "outputType": "searchResults",
    "maxResults": 5,
    "fromDate": "2025-01-01"
  }'
```

```bash Keenable (after) theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "Microsoft fiscal year 2025 revenue",
    "max_results": 5,
    "published_after": "2025-01-01"
  }'
```

The Keenable response has `query`, `mode` and up to 5 `results`. Each result has a `title` and a `url`, and usually a `snippet` and a `published_at`. Read `title` where you read `name`, and `snippet` where you read `content`.

## No equivalent in Keenable

These Linkup features have no Keenable counterpart. Remove them from the request, or handle them in your own code as described.

* `outputType: sourcedAnswer`: Keenable returns sources, not a generated answer. Pass the `snippet` text to your own model and cite each `url`.
* `outputType: structured`: Keenable returns no structured output, with or without `includeSources`. Pass the snippets to your own model with your JSON schema, and read sources from `results`.
* `includeImages`: Search returns web pages only, with no image results.

Mapping checked on 2026-11-19 against [docs.linkup.so/pages/documentation/endpoints/search/reference.md](https://docs.linkup.so/pages/documentation/endpoints/search/reference.md).

## Use an SDK

This program sends the same search as the Keenable tab above with the official SDK. It runs without a key and prints the title and URL of each result.

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const results = await client.search("Microsoft fiscal year 2025 revenue", {
    maxResults: 5,
    publishedAfter: "2025-01-01",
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
    "Microsoft fiscal year 2025 revenue",
    max_results=5,
    published_after="2025-01-01",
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

	results, err := client.Search(context.Background(), "Microsoft fiscal year 2025 revenue",
		&keenable.SearchOptions{
			MaxResults:     5,
			PublishedAfter: "2025-01-01",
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
            "Microsoft fiscal year 2025 revenue",
            &SearchOptions {
                max_results: Some(5),
                published_after: Some("2025-01-01".into()),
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
    "query": "Microsoft fiscal year 2025 revenue",
    "max_results": 5,
    "published_after": "2025-01-01"
  }'
```

You see up to 5 titles and URLs, each from a page published since 1 January 2025. Install the SDK for your language from [SDKs](/sdks).

## Verify the migration

Check each item before you remove the old client:

1. Run the Keenable request from [Before and after](#before-and-after). The status is `200`.
2. `results` has at most as many entries as `max_results`. Each entry has a `title` and a `url`.
3. Your code reads `results[].title` where it read `name`, and `results[].snippet` where it read `content`, and handles a result that has no `snippet`.
4. Calls that used `sourcedAnswer` or `structured` now pass the snippets to your own model.
5. Your requests send no parameter from a None row. A leftover one returns `400` with `unknown_parameter`.
6. Change the path to `/v1/search` and send `X-API-Key`. The response gains a `usage` object. See [API keys](/api-keys).

## Common questions

> [accordion] Trying Keenable without a key
>
> Send the request to `/v1/search/public` with an `X-Keenable-Title` header and no key. Without a key, the endpoint allows 1,000 requests per hour and 10 per second per IP address. See [Rate limits](/rate-limits).

> [accordion] Choosing a mode for each depth
>
> Leave `mode` out to get `pro`, the default, for calls that used `fast`, `standard` or `deep`. Set `mode` to `realtime` for calls that used `flash`. Each mode is billed as its own SKU. See [Search](/products/search).

> [accordion] Sourced answers
>
> Keenable returns sources and has no `answer` field. Pass each result's `snippet` to your own model and ask it to answer with citations to the `url` values.

> [accordion] Full page text
>
> Each result's `snippet` holds page text, capped by `snippet_max_length`, up to `10000` characters. For the whole page, call `POST /v1/fetch` with the result's `url` in `urls`. See [Fetch](/products/fetch).

> [accordion] Cost of each call
>
> Each search mode and each kind of fetch is billed as its own SKU, and a call made with a key returns what it cost in `usage`. See [Pricing](/pricing) and [Balance and usage](/credits).

## Related

* [Migrate to Keenable](/migrate): every provider Keenable has a mapping for.
* [Migrate from Tavily](/migrate/tavily): another search API with a generated answer, mapped to search.
* [Search API reference](/api-reference/search): every search parameter and response field.


---

# Migrate from Parallel to Keenable
Source: https://docs.keenable.ai/migrate/parallel

Move a Parallel Search or Extract integration to Keenable: map search_queries, advanced_settings and excerpts to /v1/search and /v1/fetch.

Replace Parallel Search and Extract calls with Keenable's `POST /v1/search` and `POST /v1/fetch`. This page maps each endpoint, parameter and response field to Keenable, and shows the same request on both APIs.

## Migrate with your coding agent

Paste this prompt into your coding agent. Your agent reads this page as markdown and rewrites your calls.

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Migrate this project from Parallel to Keenable. Read https://docs.keenable.ai/migrate/parallel.md for the endpoint, parameter and response maps. Replace every call with the Keenable SDK call or REST request it maps to, remove the parameters marked None, and read KEENABLE_API_KEY from the environment. Then run one request and show me the result. If a call fails, stop and show me the error.
```

Your agent finishes by running one Keenable request and showing you the result. The prompt works with Claude Code, Cursor, Codex and any other agent that can read a URL.

## What changes

| | Parallel | Keenable |
| - | - | - |
| Search request | `POST https://api.parallel.ai/v1/search` with a JSON body | `POST https://api.keenable.ai/v1/search` with a JSON body. Only `query` is required. |
| Page content | `POST https://api.parallel.ai/v1/extract` with up to 20 `urls` | `POST https://api.keenable.ai/v1/fetch` with up to 20 `urls` |
| Auth header | `x-api-key: $PARALLEL_API_KEY` | `X-API-Key: $KEENABLE_API_KEY`, or no key on `/v1/search/public` and `/v1/fetch/public` |
| Settings | Nested under `advanced_settings` | Top-level parameters |

## Endpoint map

| Parallel | Keenable | Match | Notes |
| - | - | - | - |
| `POST /v1/search` | `POST /v1/search` | Exact | |
| `POST /v1/extract` | `POST /v1/fetch` | Closest | Up to 20 URLs per call. The response has one entry in `results` for each URL, in the order you sent them. |

## Parameter map

A parameter Keenable doesn't list returns `400` with `Unknown parameter(s)`, so remove Parallel parameters instead of sending them along. "Closest" means the Keenable parameter does a similar job with a different format or behavior, described in the notes.

### `POST /v1/search`

| Parallel parameter | Keenable | Match | Notes |
| - | - | - | - |
| `search_queries` | `query` | Closest | One query per request, written in plain language. Send one search per query to run several. |
| `objective` | `objective` | Closest | Keenable ranks results by `query` and `objective` together. |
| `mode` | `mode` | Closest | `realtime` for the fastest response, `pro` (the default) for deeper retrieval. |
| `session_id` | `session_id` | Exact | Send your own ID in the `X-Keenable-Session-Id` header instead. Keenable keeps the first 128 characters. Groups related requests. |
| `advanced_settings.max_results` | `max_results` | Exact | Keenable takes `1` to `50`. |
| `advanced_settings.source_policy.include_domains` | `site` | Closest | `site` takes one site, and a path narrows further. For several, put `site:a.com OR site:b.com` in `query`. |
| `advanced_settings.source_policy.exclude_domains` | `exclude_domains` | Exact | Host names, or a suffix such as `.gov`. Paths aren't accepted. |
| `advanced_settings.source_policy.after_date` | `published_after` | Exact | Same `YYYY-MM-DD` format. Also takes a relative delta such as `7d`. |
| `advanced_settings.excerpt_settings` | `snippet_max_length` | Closest | Caps the characters in each `snippet`, from `180` to `10000`, like `max_chars_per_result`. |
| `max_chars_total` | None | None | Cap each result with `snippet_max_length` instead. |
| `client_model` | None | None | Remove it. |
| `advanced_settings.location` | None | None | Remove it. |

### `POST /v1/fetch`

| Parallel parameter | Keenable | Match | Notes |
| - | - | - | - |
| `urls` | `urls` | Exact | Send the URLs in `urls`, up to 20 per call. |
| `objective` | `content.prompt` | Closest | `content` then holds only what the prompt asks for, for every page. At most 2,000 characters. |
| `max_chars_total` | `content.max_chars` | Closest | Caps the length of `content` for each page. |
| `advanced_settings.full_content` | None | None | Not needed. Without `content.prompt`, `content` is the full page. |
| `search_queries` | None | None | Put what you're looking for in `content.prompt`. |
| `session_id` | None | None | Send your own ID in the `X-Keenable-Session-Id` header instead. Keenable keeps the first 128 characters. |

## Response map

### `POST /v1/search`

| Parallel field | Keenable | Match | Notes |
| - | - | - | - |
| `results` | `results` | Exact | |
| `results[].url` | `results[].url` | Exact | |
| `results[].title` | `results[].title` | Exact | |
| `results[].publish_date` | `results[].published_at` | Closest | An ISO 8601 timestamp in UTC. Left out when unknown. |
| `results[].excerpts` | `results[].snippet` | Closest | One markdown string, not a list. |
| `search_id` | The `X-Request-Id` response header | Closest | |
| `warnings` | `warning` | Closest | One string, present only when the query wasn't run as a plain search. |
| `usage` | `usage` | Closest | One object on calls made with a key: `sku`, `amount`, `credits`, `paid`. |
| `session_id` | None | None | Keenable doesn't echo it. Keep the value you sent. |

### `POST /v1/fetch`

| Parallel field | Keenable | Match | Notes |
| - | - | - | - |
| `results[].full_content` | `results[].content` | Exact | Markdown, in each entry of `results`. |
| `results[].excerpts` | `results[].content` | Closest | With `content.prompt`, `content` holds only the extraction. |
| `results[].title` | `results[].title` | Exact | Left out when unknown. |
| `results[].publish_date` | `results[].published_at` | Closest | An ISO 8601 timestamp in UTC. |
| `errors` | None | None | A page that fails has `error` in its `results` entry, and the call still returns `200`. See [Errors](/api-reference/fetch-post#errors). |
| `extract_id` | The `X-Request-Id` response header | Closest | |

## Before and after

This search asks both APIs for 5 pages about one goal and leaves one site out. The Keenable request runs without a key and sends the goal as `objective`.

```bash Parallel (before) theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.parallel.ai/v1/search \
  -H "x-api-key: $PARALLEL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "search_queries": ["solid state battery developments"],
    "objective": "Find 2026 announcements of solid state battery production lines.",
    "advanced_settings": {
      "max_results": 5,
      "source_policy": { "exclude_domains": ["reddit.com"] }
    }
  }'
```

```bash Keenable (after) theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "solid state battery developments",
    "objective": "Find 2026 announcements of solid state battery production lines.",
    "exclude_domains": [
      "reddit.com"
    ],
    "max_results": 5
  }'
```

The Keenable response has `query`, `mode` and up to 5 `results`, none from reddit.com. Each result has a `title`, a `url` and usually a `snippet`. Keenable ranks by `query` and `objective` together, but retrieval reads only `query`, so put the words that matter there.

## No equivalent in Keenable

These Parallel features have no Keenable counterpart. Remove them from the request, or handle them in your own code as described.

* `search_queries`: Keenable takes one query per search. Send one request per query and merge the results.
* `max_chars_total`: Search has no total budget across results. Cap each result with `snippet_max_length`.
* `advanced_settings.location`: Keenable has no location targeting.
* `client_model`: Keenable doesn't tune results to the calling model.

Mapping checked on 2026-11-19 against [docs.parallel.ai/search/migrate-to-parallel](https://docs.parallel.ai/search/migrate-to-parallel), [docs.parallel.ai/extract/extract-quickstart](https://docs.parallel.ai/extract/extract-quickstart), [docs.parallel.ai/search/advanced-search-settings](https://docs.parallel.ai/search/advanced-search-settings), [docs.parallel.ai/api-reference/search/search](https://docs.parallel.ai/api-reference/search/search), [docs.parallel.ai/api-reference/extract/extract](https://docs.parallel.ai/api-reference/extract/extract), [docs.parallel.ai/resources/source-policy](https://docs.parallel.ai/resources/source-policy).

## Use an SDK

This program sends the same search as the Keenable tab above with the official SDK. It runs without a key and prints the title and URL of each result.

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const results = await client.search("solid state battery developments", {
    objective: "Find 2026 announcements of solid state battery production lines.",
    excludeDomains: ["reddit.com"],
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
    "solid state battery developments",
    objective="Find 2026 announcements of solid state battery production lines.",
    exclude_domains=["reddit.com"],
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

	results, err := client.Search(context.Background(), "solid state battery developments",
		&keenable.SearchOptions{
			Objective:      "Find 2026 announcements of solid state battery production lines.",
			ExcludeDomains: []string{"reddit.com"},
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
            "solid state battery developments",
            &SearchOptions {
                objective: Some("Find 2026 announcements of solid state battery production lines.".into()),
                exclude_domains: Some(vec!["reddit.com".into()]),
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
    "query": "solid state battery developments",
    "objective": "Find 2026 announcements of solid state battery production lines.",
    "exclude_domains": [
      "reddit.com"
    ],
    "max_results": 5
  }'
```

You see up to 5 titles and URLs, none from reddit.com. Install the SDK for your language from [SDKs](/sdks).

## Verify the migration

Check each item before you remove the old client:

1. Run the Keenable request from [Before and after](#before-and-after). The status is `200`.
2. `results` has at most as many entries as `max_results`. Each entry has a `title` and a `url`.
3. Your code sends one `query` string per search, not a `search_queries` list.
4. Settings that sat under `advanced_settings` are top-level parameters: `max_results`, `exclude_domains`, `published_after`.
5. Your requests send no parameter from a None row. A leftover one returns `400` with `unknown_parameter`.
6. Change the path to `/v1/search` or `/v1/fetch` and send `X-API-Key`. The response gains a `usage` object. See [API keys](/api-keys).

## Common questions

> [accordion] Trying Keenable without a key
>
> Send the request to `/v1/search/public` or `/v1/fetch/public` with an `X-Keenable-Title` header and no key. Without a key, each endpoint allows 1,000 requests per hour and 10 per second per IP address. See [Rate limits](/rate-limits).

> [accordion] The objective parameter
>
> Keenable ranks results by `query` and `objective` together. It doesn't change the price. Retrieval reads only `query`, so put the words that matter there. See [Search](/api-reference/search#request).

> [accordion] Several queries in one call
>
> Keenable takes one `query` per search. Send one request per query, in parallel if you like, and merge the results by `url`.

> [accordion] Cost of each call
>
> Each search mode and each kind of fetch is billed as its own SKU, and a call made with a key returns what it cost in `usage`. See [Pricing](/pricing) and [Balance and usage](/credits).

## Related

* [Migrate to Keenable](/migrate): every provider Keenable has a mapping for.
* [Search API reference](/api-reference/search): every search parameter and response field.
* [Fetch API reference](/api-reference/fetch-post): every fetch parameter and response field.


---

# Migrate from the Perplexity Search API to Keenable
Source: https://docs.keenable.ai/migrate/perplexity

Move a Perplexity Search API integration to Keenable: map POST /search filters, dates and result fields to POST /v1/search, with before and after code.

Replace Perplexity Search API calls with Keenable's `POST /v1/search`. This page maps each parameter and response field of Perplexity's `POST /search` to Keenable, and shows the same request on both APIs. It doesn't cover the Sonar chat completions API.

## Migrate with your coding agent

Paste this prompt into your coding agent. Your agent reads this page as markdown and rewrites your calls.

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Migrate this project from Perplexity to Keenable. Read https://docs.keenable.ai/migrate/perplexity.md for the endpoint, parameter and response maps. Replace every call with the Keenable SDK call or REST request it maps to, remove the parameters marked None, and read KEENABLE_API_KEY from the environment. Then run one request and show me the result. If a call fails, stop and show me the error.
```

Your agent finishes by running one Keenable request and showing you the result. The prompt works with Claude Code, Cursor, Codex and any other agent that can read a URL.

## What changes

| | Perplexity Search API | Keenable |
| - | - | - |
| Search request | `POST https://api.perplexity.ai/search` with a JSON body | `POST https://api.keenable.ai/v1/search` with a JSON body. Only `query` is required. |
| Auth header | `Authorization: Bearer <token>` | `X-API-Key: $KEENABLE_API_KEY`, or no key on `/v1/search/public` |
| Date format | `MM/DD/YYYY` | `YYYY-MM-DD`, an ISO 8601 timestamp, or a relative delta such as `7d` |

## Endpoint map

| Perplexity Search API | Keenable | Match | Notes |
| - | - | - | - |
| `POST /search` | `POST /v1/search` | Exact | This page maps the Search API, not the Sonar chat completions API. |

## Parameter map

A parameter Keenable doesn't list returns `400` with `Unknown parameter(s)`, so remove Perplexity Search API parameters instead of sending them along. "Closest" means the Keenable parameter does a similar job with a different format or behavior, described in the notes.

| Perplexity Search API parameter | Keenable | Match | Notes |
| - | - | - | - |
| `query` | `query` | Exact | |
| `max_results` | `max_results` | Exact | Perplexity takes `1` to `20`, or up to `50` only with `search_type: people`. Keenable takes `1` to `50`. Both default to `10`. |
| `search_type` | `mode` | Closest | `fast` is closest to `realtime`, and `web` (the default) to `pro`, which is also Keenable's default. `people` has no equivalent. |
| `search_domain_filter` | `site` | Closest | `site` takes one site. For several, put `site:a.com OR site:b.com` in `query`. To leave sites out, use `exclude_domains`. |
| `search_recency_filter` | `published_after` | Closest | `1h` for `hour`, `1d` for `day`, `1w` for `week`, `1mo` for `month`, `1y` for `year`. |
| `search_after_date_filter` | `published_after` | Closest | Rewrite `MM/DD/YYYY` as `YYYY-MM-DD`. |
| `search_before_date_filter` | `published_before` | Closest | Rewrite `MM/DD/YYYY` as `YYYY-MM-DD`. |
| `last_updated_after_filter` | None | None | Keenable filters by publish date (`published_after`) or index date (`acquired_after`), not last-updated date. Remove `last_updated_before_filter` too. |
| `country` | None | None | Remove it. |
| `search_language_filter` | None | None | Remove it. |

## Response map

| Perplexity Search API field | Keenable | Match | Notes |
| - | - | - | - |
| `results` | `results` | Exact | |
| `results[].title` | `results[].title` | Exact | |
| `results[].url` | `results[].url` | Exact | |
| `results[].snippet` | `results[].snippet` | Exact | Markdown, capped by `snippet_max_length`. |
| `results[].date` | `results[].published_at` | Closest | An ISO 8601 timestamp in UTC, not a bare date. Left out when unknown. |
| `results[].last_updated` | `results[].acquired_at` | Closest | When Keenable indexed the page, which isn't the page's own last-updated date. |
| `id` | The `X-Request-Id` response header | Closest | |

## Before and after

This search asks both APIs for 5 pages published in the past week. The Keenable request runs without a key.

```bash Perplexity (before) theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.perplexity.ai/search \
  -H "Authorization: Bearer $PERPLEXITY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "solid state battery research",
    "max_results": 5,
    "search_recency_filter": "week"
  }'
```

```bash Keenable (after) theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "solid state battery research",
    "max_results": 5,
    "published_after": "1w"
  }'
```

The Keenable response has `query`, `mode` and up to 5 `results`. Each result has a `title` and a `url`, and usually a `snippet`, a `published_at` and an `acquired_at`.

## No equivalent in Keenable

These Perplexity Search API features have no Keenable counterpart. Remove them from the request, or handle them in your own code as described.

* `last_updated_after_filter`: Keenable has no last-updated filter. Use `published_after` for the publish date or `acquired_after` for when Keenable indexed the page.
* `search_type: people`: Keenable has no people search. Search the web with a query that names the person.
* `country`: Keenable has no country targeting.
* `search_language_filter`: Keenable has no language filter.

Mapping checked on 2026-11-19 against [docs.perplexity.ai/api-reference/search-post](https://docs.perplexity.ai/api-reference/search-post).

## Use an SDK

This program sends the same search as the Keenable tab above with the official SDK. It runs without a key and prints the title, URL and publish date of each result.

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const results = await client.search("solid state battery research", {
    maxResults: 5,
    publishedAfter: "1w",
  });
  for (const result of results.results) {
    console.log(result.title);
    console.log(result.url);
    console.log(result.publishedAt ?? "no publish date");
  }
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # keyless: no API key needed to try it
results = client.search(
    "solid state battery research",
    max_results=5,
    published_after="1w",
)
for result in results:
    print(result.title)
    print(result.url)
    print(result.published_at or "no publish date")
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

	results, err := client.Search(context.Background(), "solid state battery research",
		&keenable.SearchOptions{
			MaxResults:     5,
			PublishedAfter: "1w",
		})
	if err != nil {
		log.Fatal(err)
	}
	for _, result := range results.Results {
		fmt.Println(result.Title)
		fmt.Println(result.URL)
		if result.PublishedAt != nil {
			fmt.Println(*result.PublishedAt)
		} else {
			fmt.Println("no publish date")
		}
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
            "solid state battery research",
            &SearchOptions {
                max_results: Some(5),
                published_after: Some("1w".into()),
                ..Default::default()
            },
        )
        .await?;
    for result in &results {
        println!("{}", result.title);
        println!("{}", result.url);
        println!("{}", result.published_at.as_deref().unwrap_or("no publish date"));
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "solid state battery research",
    "max_results": 5,
    "published_after": "1w"
  }'
```

You see up to 5 results, each published in the past week, with its publish date as an ISO 8601 timestamp. Install the SDK for your language from [SDKs](/sdks).

## Verify the migration

Check each item before you remove the old client:

1. Run the Keenable request from [Before and after](#before-and-after). The status is `200`.
2. `results` has at most as many entries as `max_results`. Each entry has a `title` and a `url`.
3. Your code reads `published_at` as an ISO 8601 timestamp where it read `date`.
4. Every date you send is `YYYY-MM-DD` or a relative delta such as `1w`, not `MM/DD/YYYY`.
5. Your requests send no parameter from a None row. A leftover one returns `400` with `unknown_parameter`.
6. Change the path to `/v1/search` or `/v1/fetch` and send `X-API-Key`. The response gains a `usage` object. See [API keys](/api-keys).

## Common questions

> [accordion] Trying Keenable without a key
>
> Send the request to `/v1/search/public` or `/v1/fetch/public` with an `X-Keenable-Title` header and no key. Without a key, each endpoint allows 1,000 requests per hour and 10 per second per IP address. See [Rate limits](/rate-limits).

> [accordion] Sonar and chat completions
>
> This page maps the Search API only. Keenable returns ranked pages with snippets, not a generated answer. To answer a question, pass the snippets to your own model.

> [accordion] Date filters
>
> Keenable filters by publish date with `published_after` and `published_before`, and by index date with `acquired_after` and `acquired_before`. It has no last-updated filter. See [Date and time filters](/api-reference/search#date-and-time-filters).

> [accordion] Cost of each call
>
> Each search mode and each kind of fetch is billed as its own SKU, and a call made with a key returns what it cost in `usage`. See [Pricing](/pricing) and [Balance and usage](/credits).

## Related

* [Migrate to Keenable](/migrate): every provider Keenable has a mapping for.
* [Search API reference](/api-reference/search): every search parameter and response field.
* [Fetch API reference](/api-reference/fetch-post): every fetch parameter and response field.


---

# Migrate from SerpApi or Serper to Keenable
Source: https://docs.keenable.ai/migrate/serpapi-serper

Move a SerpApi or Serper Google search integration to Keenable: map q, tbs and organic results to POST /v1/search, with before and after code.

Replace SerpApi or Serper Google search calls with Keenable's `POST /v1/search`. This page maps the request parameters and organic result fields of both to Keenable, and shows the same request on both APIs.

## Migrate with your coding agent

Paste this prompt into your coding agent. Your agent reads this page as markdown and rewrites your calls.

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Migrate this project from SerpApi or Serper to Keenable. Read https://docs.keenable.ai/migrate/serpapi-serper.md for the endpoint, parameter and response maps. Replace every call with the Keenable SDK call or REST request it maps to, remove the parameters marked None, and read KEENABLE_API_KEY from the environment. Then run one request and show me the result. If a call fails, stop and show me the error.
```

Your agent finishes by running one Keenable request and showing you the result. The prompt works with Claude Code, Cursor, Codex and any other agent that can read a URL.

## What changes

| | SerpApi and Serper | Keenable |
| - | - | - |
| SerpApi request | `GET https://serpapi.com/search?engine=google&q=...&api_key=...` | `POST https://api.keenable.ai/v1/search` with a JSON body. Only `query` is required. |
| Serper request | `POST https://google.serper.dev/search` with a JSON body and an `X-API-KEY` header | `POST https://api.keenable.ai/v1/search` with a JSON body |
| Auth | SerpApi: `api_key` query parameter. Serper: `X-API-KEY` header. | `X-API-Key: $KEENABLE_API_KEY` header, or no key on `/v1/search/public` |

## Endpoint map

| SerpApi and Serper | Keenable | Match | Notes |
| - | - | - | - |
| `GET /search` (SerpApi) | `POST /v1/search` | Closest | A JSON body instead of query parameters. `engine` is not needed. |
| `POST /search` (Serper) | `POST /v1/search` | Exact | |

## Parameter map

A parameter Keenable doesn't list returns `400` with `Unknown parameter(s)`, so remove SerpApi and Serper parameters instead of sending them along. "Closest" means the Keenable parameter does a similar job with a different format or behavior, described in the notes.

| SerpApi and Serper parameter | Keenable | Match | Notes |
| - | - | - | - |
| `q` | `query` | Exact | Keenable reads quoted phrases, `site:`, `OR`, `-` and parentheses. Other Google operators, such as `inurl:` and `intitle:`, are plain words. |
| `num` | `max_results` | Exact | Keenable takes `1` to `50`. SerpApi stopped supporting `num` on Google in September 2025, but older code may still send it. |
| `tbs` | `published_after` | Closest | These are Google's `tbs` values. `qdr:h` becomes `1h`, `qdr:d` `1d`, `qdr:w` `1w`, `qdr:m` `1mo`, `qdr:y` `1y`. |
| `safe` (SerpApi) | `moderation` | Closest | `moderate` or `strict` for `active`. For `off`, leave `moderation` out. |
| `start` (SerpApi) | None | None | Ask for up to 50 results in one request. Serper's `page` is the same. |
| `location` | None | None | Remove it, along with `uule`, `lat` and `lon`. |
| `gl` | None | None | Remove it, along with `hl`, `cr`, `lr` and `google_domain`. |
| `tbm` (SerpApi) | None | None | Keenable searches web pages only. |
| `device` (SerpApi) | None | None | Remove it. |
| `no_cache` (SerpApi) | None | None | Remove it, along with `async`. |
| `nfpr` (SerpApi) | None | None | Remove it, along with `filter` and Serper's `autocorrect`. |
| `output` (SerpApi) | None | None | Not needed. The response is always JSON. |

## Response map

| SerpApi and Serper field | Keenable | Match | Notes |
| - | - | - | - |
| `organic_results` | `results` | Closest | Serper calls it `organic`. |
| `organic_results[].title` | `results[].title` | Exact | |
| `organic_results[].link` | `results[].url` | Exact | |
| `organic_results[].snippet` | `results[].snippet` | Closest | Markdown text from the page, often longer. `snippet_max_length` caps it. |
| `organic_results[].date` | `results[].published_at` | Closest | An ISO 8601 timestamp in UTC, not display text. |
| `organic_results[].position` | None | None | Use the index in `results`: best match first. |
| `organic_results[].displayed_link` | None | None | Build display text from `url`. `favicon`, `thumbnail` and `sitelinks` have no equivalent either. |
| `search_metadata.id` | The `X-Request-Id` response header | Closest | |

## Before and after

This search asks both APIs for pages on github.com from the past month. The Keenable request runs without a key and sends the site as its own parameter.

```bash SerpApi (before) theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -G https://serpapi.com/search \
  --data-urlencode "engine=google" \
  --data-urlencode "q=rust async runtime site:github.com" \
  --data-urlencode "tbs=qdr:m" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

```bash Keenable (after) theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "rust async runtime",
    "site": "github.com",
    "published_after": "1mo",
    "max_results": 10
  }'
```

The Keenable response has `query`, `mode` and up to 10 `results`, all on github.com. Each result has a `title`, a `url` and usually a `snippet`. Read `url` where you read `link` before.

## No equivalent in Keenable

These SerpApi and Serper features have no Keenable counterpart. Remove them from the request, or handle them in your own code as described.

* `start`: Keenable has no pagination. Ask for up to 50 results in one request with `max_results`.
* `location`: Keenable has no location, country or language targeting.
* `tbm`: Keenable returns web pages only, with no image, news or shopping verticals.
* `organic_results[].position`: Results come best match first, so the position is the array index.

Mapping checked on 2026-11-19 against [serpapi.com/search-api](https://serpapi.com/search-api), [serper.dev/playground](https://serper.dev/playground), [docs.firecrawl.dev/api-reference/endpoint/search](https://docs.firecrawl.dev/api-reference/endpoint/search).

## Use an SDK

This program sends the same search as the Keenable tab above with the official SDK. It runs without a key and prints the title and URL of each result.

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const results = await client.search("rust async runtime", {
    site: "github.com",
    publishedAfter: "1mo",
    maxResults: 10,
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
    "rust async runtime",
    site="github.com",
    published_after="1mo",
    max_results=10,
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

	results, err := client.Search(context.Background(), "rust async runtime",
		&keenable.SearchOptions{
			Site:           "github.com",
			PublishedAfter: "1mo",
			MaxResults:     10,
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
            "rust async runtime",
            &SearchOptions {
                site: Some("github.com".into()),
                published_after: Some("1mo".into()),
                max_results: Some(10),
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
    "query": "rust async runtime",
    "site": "github.com",
    "published_after": "1mo",
    "max_results": 10
  }'
```

You see up to 10 titles and URLs, all on github.com and published in the past month. Install the SDK for your language from [SDKs](/sdks).

## Verify the migration

Check each item before you remove the old client:

1. Run the Keenable request from [Before and after](#before-and-after). The status is `200`.
2. `results` has at most as many entries as `max_results`. Each entry has a `title` and a `url`.
3. Your code reads `results[].url` where it read `link`, and `results[].snippet` where it read `snippet`.
4. Your code takes a result's position from its index in `results`.
5. Your requests send no parameter from a None row. A leftover one returns `400` with `unknown_parameter`.
6. Change the path to `/v1/search` or `/v1/fetch` and send `X-API-Key`. The response gains a `usage` object. See [API keys](/api-keys).

## Common questions

> [accordion] Trying Keenable without a key
>
> Send the request to `/v1/search/public` or `/v1/fetch/public` with an `X-Keenable-Title` header and no key. Without a key, each endpoint allows 1,000 requests per hour and 10 per second per IP address. See [Rate limits](/rate-limits).

> [accordion] More than 50 results
>
> One request returns at most 50 results, and Keenable has no `start` or `page` parameter. Narrow the query with `site:` operators or date filters instead.

> [accordion] Google operators
>
> Keenable reads quoted phrases, `site:`, `OR`, `-` and parentheses in `query`. Other Google operators, such as `inurl:` and `intitle:`, are read as plain words. See [Search operators](/api-reference/search#search-operators).

> [accordion] Cost of each call
>
> Each search mode and each kind of fetch is billed as its own SKU, and a call made with a key returns what it cost in `usage`. See [Pricing](/pricing) and [Balance and usage](/credits).

## Related

* [Migrate to Keenable](/migrate): every provider Keenable has a mapping for.
* [Search API reference](/api-reference/search): every search parameter and response field.
* [Fetch API reference](/api-reference/fetch-post): every fetch parameter and response field.


---

# Migrate from Tavily to Keenable
Source: https://docs.keenable.ai/migrate/tavily

Move a Tavily integration to Keenable: map Search and Extract to /v1/search and /v1/fetch, parameter by parameter, with before and after code.

Replace Tavily Search and Extract calls with Keenable's `POST /v1/search` and `POST /v1/fetch`. This page maps each Tavily endpoint, parameter and response field to Keenable, and shows the same request on both APIs.

## Migrate with your coding agent

Paste this prompt into your coding agent. Your agent reads this page as markdown and rewrites your calls.

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Migrate this project from Tavily to Keenable. Read https://docs.keenable.ai/migrate/tavily.md for the endpoint, parameter and response maps. Replace every call with the Keenable SDK call or REST request it maps to, remove the parameters marked None, and read KEENABLE_API_KEY from the environment. Then run one request and show me the result. If a call fails, stop and show me the error.
```

Your agent finishes by running one Keenable request and showing you the result. The prompt works with Claude Code, Cursor, Codex and any other agent that can read a URL.

## What changes

| | Tavily | Keenable |
| - | - | - |
| Search request | `POST /search` with a JSON body | `POST /v1/search` with a JSON body. Only `query` is required. |
| Auth header | `Authorization: Bearer tvly-YOUR_API_KEY` | `X-API-Key: $KEENABLE_API_KEY`, or no key on `/v1/search/public` and `/v1/fetch/public` |
| Page content | `POST /extract` with up to 20 `urls` | `POST /v1/fetch` with up to 20 `urls` |

## Endpoint map

| Tavily | Keenable | Match | Notes |
| - | - | - | - |
| `POST /search` | `POST /v1/search` | Exact | |
| `POST /extract` | `POST /v1/fetch` | Closest | Up to 20 URLs per call. The response has one entry in `results` for each URL, in the order you sent them. |

## Parameter map

A parameter Keenable doesn't list returns `400` with `Unknown parameter(s)`, so remove Tavily parameters instead of sending them along. "Closest" means the Keenable parameter does a similar job with a different format or behavior, described in the notes.

### `POST /v1/search`

| Tavily parameter | Keenable | Match | Notes |
| - | - | - | - |
| `query` | `query` | Exact | |
| `max_results` | `max_results` | Exact | Keenable takes `1` to `50`. |
| `search_depth` | `mode` | Closest | `pro` for deeper retrieval, `realtime` for the fastest response. |
| `chunks_per_source` | `snippet_max_length` | Closest | Caps the characters in each `snippet`, from `180` to `10000`. |
| `time_range` | `published_after` | Closest | Use a relative delta: `1d` for `day`, `1w` for `week`, `1mo` for `month`, `1y` for `year`. |
| `start_date` | `published_after` | Exact | Same `YYYY-MM-DD` format. |
| `end_date` | `published_before` | Exact | Same `YYYY-MM-DD` format. |
| `include_domains` | `site` | Closest | `site` takes one site. For several, put `site:a.com OR site:b.com` in `query`. |
| `exclude_domains` | `exclude_domains` | Exact | A list of host names. Each also covers its subdomains. |
| `exact_match` | `query` | Closest | Put the phrase in double quotes in `query`. |
| `safe_search` | `moderation` | Closest | `moderate` or `strict` instead of `true`. Leaving it out, the default, means no moderation. |
| `include_published_date` | None | None | Not needed. `published_at` is returned when Keenable knows it. |
| `filter_by_published_date` | None | None | Not needed. `published_after` leaves out pages with no known publish date. |
| `include_raw_content` | None | None | Call `POST /v1/fetch` with the URLs you want in full. |
| `include_usage` | None | None | Not needed. `usage` is returned on calls made with a key. |
| `include_answer` | None | None | Pass the snippets to your own model. |
| `topic` | None | None | Describe the kind of page in `query` instead. |
| `country` | None | None | Remove it. |
| `language` | None | None | Remove it, along with `filter_by_language`. |
| `include_domains_mode` | None | None | `site` and `site:` always restrict. |
| `include_images` | None | None | Remove it, along with `include_image_descriptions` and `include_favicon`. |
| `auto_parameters` | None | None | Remove it. |

### `POST /v1/fetch`

| Tavily parameter | Keenable | Match | Notes |
| - | - | - | - |
| `urls` | `urls` | Exact | Send the URLs in `urls`, up to 20 per call. |
| `query` | `content.prompt` | Closest | `content` then holds only what the prompt asks for. |
| `format` | None | None | Not needed. `content` is always markdown. |
| `chunks_per_source` | `content.max_chars` | Closest | `content.max_chars` caps the length of `content`. |
| `extract_depth` | None | None | Remove it. |
| `timeout` | None | None | Set a timeout in your HTTP client or SDK instead. |
| `include_published_date` | None | None | Not needed. `published_at` is returned when Keenable knows it. |
| `include_images` | None | None | Remove it, along with `include_favicon`. |

## Response map

### `POST /v1/search`

| Tavily field | Keenable | Match | Notes |
| - | - | - | - |
| `query` | `query` | Exact | |
| `results` | `results` | Exact | |
| `results[].title` | `results[].title` | Exact | |
| `results[].url` | `results[].url` | Exact | |
| `results[].content` | `results[].snippet` | Closest | Markdown text from the page, capped by `snippet_max_length`. |
| `results[].published_date` | `results[].published_at` | Closest | An ISO 8601 timestamp in UTC. Left out when unknown. |
| `results[].raw_content` | None | None | Call `POST /v1/fetch` with the result's `url` in `urls`. |
| `results[].score` | None | None | Results come best match first. |
| `usage` | `usage` | Closest | On calls made with a key. Holds `sku`, `amount`, `credits` and `paid`. |
| `request_id` | The `X-Request-Id` response header | Closest | |
| `answer` | None | None | Pass the snippets to your own model. |
| `images` | None | None | Remove code that reads it. |
| `response_time` | None | None | Time the request in your own code. |

### `POST /v1/fetch`

| Tavily field | Keenable | Match | Notes |
| - | - | - | - |
| `results` | `results` | Closest | Each entry of `results` is a page: `url`, `title`, `content`. |
| `failed_results` | None | None | A page that fails has `error` in its `results` entry, and the call still returns `200`. See [Errors](/api-reference/fetch-post#errors). |
| `usage` | `results[].usage` | Closest | On calls made with a key. |
| `request_id` | The `X-Request-Id` response header | Closest | |
| `response_time` | None | None | Time the request in your own code. |

## Before and after

This search asks both APIs for 3 results published in the past year. The Keenable request runs without a key.

```bash Tavily (before) theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.tavily.com/search \
  -H "Authorization: Bearer $TAVILY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "typescript best practices",
    "max_results": 3,
    "time_range": "year"
  }'
```

```bash Keenable (after) theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "typescript best practices",
    "max_results": 3,
    "published_after": "1y"
  }'
```

The Keenable response has `query`, `mode` and up to 3 `results`. Each result has a `title` and a `url`, and usually a `snippet` and a `published_at`. Tavily's date filters use the publish date or the last-updated date. Keenable's `published_after` uses the publish date only.

## No equivalent in Keenable

These Tavily features have no Keenable counterpart. Remove them from the request, or handle them in your own code as described.

* `include_answer`: Keenable returns sources, not a generated answer. Pass the `snippet` text to your own model.
* `topic`: Keenable has no news or finance topic. Describe the kind of page you want in `query`.
* `country`: Keenable has no country or language targeting.
* `include_images`: Search and fetch return no image lists.
* `auto_parameters`: Set each Keenable parameter yourself.

Mapping checked on 2026-11-19 against [docs.tavily.com/documentation/api-reference/endpoint/search](https://docs.tavily.com/documentation/api-reference/endpoint/search), [docs.tavily.com/documentation/api-reference/endpoint/extract](https://docs.tavily.com/documentation/api-reference/endpoint/extract).

## Use an SDK

This program sends the same search as the Keenable tab above with the official SDK. It runs without a key and prints the title and URL of each result.

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const results = await client.search("typescript best practices", {
    maxResults: 3,
    publishedAfter: "1y",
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
    "typescript best practices",
    max_results=3,
    published_after="1y",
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

	results, err := client.Search(context.Background(), "typescript best practices",
		&keenable.SearchOptions{
			MaxResults:     3,
			PublishedAfter: "1y",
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
            "typescript best practices",
            &SearchOptions {
                max_results: Some(3),
                published_after: Some("1y".into()),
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
    "query": "typescript best practices",
    "max_results": 3,
    "published_after": "1y"
  }'
```

You see up to 3 titles and URLs, each from a page published in the past year. Install the SDK for your language from [SDKs](/sdks).

## Verify the migration

Check each item before you remove the old client:

1. Run the Keenable request from [Before and after](#before-and-after). The status is `200`.
2. `results` has at most as many entries as `max_results`. Each entry has a `title` and a `url`.
3. Your code reads `results[].snippet` where it read `results[].content`, and handles a result that has no `snippet`.
4. Calls that used `include_raw_content` now call `POST /v1/fetch` with the URLs they need in full.
5. Your requests send no parameter from a None row. A leftover one returns `400` with `unknown_parameter`.
6. Change the path to `/v1/search` or `/v1/fetch` and send `X-API-Key`. The response gains a `usage` object. See [API keys](/api-keys).

## Common questions

> [accordion] Trying Keenable without a key
>
> Send the request to `/v1/search/public` or `/v1/fetch/public` with an `X-Keenable-Title` header and no key. Without a key, each endpoint allows 1,000 requests per hour and 10 per second per IP address. See [Rate limits](/rate-limits).

> [accordion] Generated answers
>
> Keenable returns sources and has no `answer` field. Pass each result's `snippet` to your own model and ask it to answer with citations to the `url` values.

> [accordion] Parameters sent under Tavily names
>
> A parameter Keenable doesn't know returns `400` with code `unknown_parameter`. When the name is close to a Keenable one, `did_you_mean` names it: `start_date` maps to `published_after`, `include_domains` to `site` and `search_depth` to `mode`. See [Errors](/errors#400-invalid-request).

> [accordion] Cost of each call
>
> Each search mode and each kind of fetch is billed as its own SKU, and a call made with a key returns what it cost in `usage`. See [Pricing](/pricing) and [Balance and usage](/credits).

## Related

* [Migrate to Keenable](/migrate): every provider Keenable has a mapping for.
* [Search API reference](/api-reference/search): every search parameter and response field.
* [Fetch API reference](/api-reference/fetch-post): every fetch parameter and response field.
