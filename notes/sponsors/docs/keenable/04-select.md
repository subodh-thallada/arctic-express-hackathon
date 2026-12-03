<!-- Verbatim pages from https://docs.keenable.ai/llms-full.txt, fetched 2026-12-02. Pages: recipes/enrich-a-list-with-select, select -->

# Enrich a list with web data in one SELECT query
Source: https://docs.keenable.ai/recipes/enrich-a-list-with-select

Add web facts to every item in a list with one SELECT query: one search per item, fields extracted by an LLM, one row per item with its source count.

Add the same facts to every item in a list, such as a license and a first release year for each database, with one query instead of one script per item. [SELECT](/select) runs one search per item, extracts the fields you name from each page with an LLM, and groups the pages back into one row per item.

## Recipe prompt

Paste this into your coding agent. It works in any agent that has the Keenable SELECT MCP server connected:

```text Recipe prompt theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Read https://docs.keenable.ai/recipes/enrich-a-list-with-select.md. Then use the Keenable SELECT select tool to enrich this list: <paste your list>. Write one WEB_SEARCH query per item in the form '<item> <what I want to know>', extract each field I name with SEM_EXTRACT, group by the item taken from the query column, and keep COUNT(DISTINCT url) AS sources. Show me the table, then name any row where sources is 1 so I can check it.
```

To connect the server, see [SELECT → Connect](/select#connect).

## What you build

The query has two layers. The inner `SELECT` makes one row per page. The outer one groups those rows into one row per item:

| Part | In the query | What it does |
| - | - | - |
| One search per item | `WEB_SEARCH('PostgreSQL database license and first release year', …)` | Runs every search and merges the pages into one row per URL |
| Item key | `regexp_extract(query, '^(.*) database', 1)` | Reads the item's name back from the `query` column, the search that found the page |
| Fields | `SEM_EXTRACT(content, 'name of the software license …')` | One value per page, or `NULL` if the page doesn't state it |
| One row per item | `GROUP BY item` with `MODE(...)` | Keeps the value most pages agree on |
| Confidence | `COUNT(DISTINCT url) AS sources` | How many pages the row is built from |

This is the query the sample sends:

```sql theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
SELECT
  item,
  MODE(license) AS license,
  MODE(first_release) AS first_release,
  COUNT(DISTINCT url) AS sources
FROM (
  SELECT
    regexp_extract(query, '^(.*) database', 1) AS item,
    url,
    SEM_EXTRACT(content, 'name of the software license the project is released under') AS license,
    SEM_EXTRACT(content, 'year of the first public release, number only') AS first_release
  FROM WEB_SEARCH(
    'PostgreSQL database license and first release year',
    'SQLite database license and first release year',
    'DuckDB database license and first release year'
  )
)
GROUP BY item
ORDER BY item
```

A query must read `FROM` a `WEB_SEARCH(...)` call, a `WEB_FETCH(...)` call or a result set ID, so the list goes into the searches themselves. If the list came from an earlier query, read its result set ID and run `WEB_SEARCH(item || ' license and first release year')` for each row instead. See [Recipes in the function reference](/select#recipes).

## When it runs

On demand, once per list. The query takes seconds to minutes, because it runs real searches, fetches pages and calls an LLM for each page. Every call stores its table as a result set for 30 days, so follow-up questions about the same rows run without new searches.

## Code

Your agent runs the query for you over MCP. To run it from your own code, the TypeScript tab calls the `select` tool on `https://select.keenable.ai/mcp` with your API key, through the official MCP TypeScript SDK. The curl tab sends the same query to the pay-per-request path, which needs no account:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
// npm install @modelcontextprotocol/sdk
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const items = ["PostgreSQL", "SQLite", "DuckDB"];

// One search per item; the query column tells you which item a page came from.
// Doubling each ' keeps an item like "Hadoop's" inside its SQL string.
const sql = (s: string) => `'${s.replaceAll("'", "''")}'`;
const searches = items.map((item) => sql(`${item} database license and first release year`)).join(",\n    ");
const query = `
SELECT
  item,
  MODE(license) AS license,
  MODE(first_release) AS first_release,
  COUNT(DISTINCT url) AS sources
FROM (
  SELECT
    regexp_extract(query, '^(.*) database', 1) AS item,
    url,
    SEM_EXTRACT(content, 'name of the software license the project is released under') AS license,
    SEM_EXTRACT(content, 'year of the first public release, number only') AS first_release
  FROM WEB_SEARCH(
    ${searches}
  )
)
GROUP BY item
ORDER BY item`;

async function main() {
  const transport = new StreamableHTTPClientTransport(new URL("https://select.keenable.ai/mcp"), {
    requestInit: { headers: { "X-API-Key": process.env.KEENABLE_API_KEY ?? "" } },
  });
  const client = new Client({ name: "enrich-a-list", version: "1.0.0" });
  await client.connect(transport);

  // A query takes seconds to minutes: raise the request timeout from its default
  const result = await client.callTool({ name: "select", arguments: { query } }, undefined, { timeout: 600_000 });
  for (const part of result.content as Array<{ type: string; text?: string }>) {
    if (part.type === "text") console.log(part.text);
  }
  await client.close();
}

main();
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# No account: send the same query to the x402 path. The first call returns the 402 offer.
curl -i -X POST "https://api.keenable.ai/v1/x402/select" \
  -H "Content-Type: application/json" \
  -d @- <<'JSON'
{ "query": "SELECT item, MODE(license) AS license, MODE(first_release) AS first_release, COUNT(DISTINCT url) AS sources FROM (SELECT regexp_extract(query, '^(.*) database', 1) AS item, url, SEM_EXTRACT(content, 'name of the software license the project is released under') AS license, SEM_EXTRACT(content, 'year of the first public release, number only') AS first_release FROM WEB_SEARCH('PostgreSQL database license and first release year', 'SQLite database license and first release year', 'DuckDB database license and first release year')) GROUP BY item ORDER BY item" }
JSON
```

The TypeScript sample builds the `WEB_SEARCH` list from the `items` array and prints the tool's text output. The curl call returns the `402` offer: pay it as in [SELECT over x402](/pay-per-request#select-over-x402), and the paid retry returns the table.

## Example output

The result is a table with one row per item and four columns: `item`, `license`, `first_release` and `sources`. A run returns rows like these. This table is illustrative: values and `sources` counts change with what the searches find on the day.

| item | license | first_release | sources |
| - | - | - | - |
| DuckDB | MIT License | 2019 | 4 |
| PostgreSQL | PostgreSQL License | 1996 | 6 |
| SQLite | Public domain | 2000 | 5 |
| A table larger than about 50,000 characters comes back as a few sample rows, and the full table stays available through the result set ID. Over x402, the JSON response carries `result_set_id`, `total_rows`, `columns` and either `rows` or `preview`. |

## Production notes

| Situation | What happens | What to do |
| - | - | - |
| `401` | No credential reached the server, or it's invalid. | Check the `X-API-Key` header and the key. |
| `429` | Too many queries are running at once, on your account or across the service. | Retry shortly. Run lists one query at a time. |
| A query that can't run, over x402 | `400` for an invalid query, `429` for too many running queries, `502` with `select_failed` when the service couldn't run it. None of them is charged. | Read the error, fix the query, and check `retryable` on a `502`. |
| A value with `sources` of 1 | Only one page stated it. | Check that page. Extraction doesn't fact-check its sources. |
| Two item searches find the same page | `WEB_SEARCH` keeps one row per URL with one `query` value, so the page counts toward only one item. | Expect a lower `sources` on items that share pages, such as a comparison article. |
| A client gives up on a slow call | The query is cancelled. | Raise your client's request timeout, as the TypeScript sample does. |
| A query selects the whole `content` column | The server rejects it. | Extract fields from `content`, or take a bounded part such as `substr(content, 1, 10000)`. |

Over x402, a query costs \$0.10 when it succeeds. See [Pay per request](/pay-per-request#select-over-x402).

## Next steps

* [SELECT](/select): connect a client, every function and result sets.
* [Agent pays with x402](/recipes/agent-pays-with-x402): pay per request from a wallet, with a price cap.
* [SELECT guide](https://select.keenable.ai/guide.md): the full dialect guide your agent reads.
* [Recipes](/recipes): every recipe on one page.


---

# SELECT: SQL over live web search results
Source: https://docs.keenable.ai/select

Ask a question in plain language and get a table back. Your agent writes one read-only SQL SELECT over live search results, and the SELECT MCP server runs it.

Ask your agent a question in plain language and get back a table built from live web search results. The agent writes one read-only `SELECT` in the DuckDB dialect, following the guide that ships with the tool. The server runs the searches, fetches the pages, extracts the fields the query asks for with an LLM, removes duplicates and returns a table.

One tool call covers many pages and returns structured rows. Your agent doesn't have to read results one at a time and assemble them by hand.

SELECT is a separate MCP server from the [Keenable MCP server](/mcp-server), with its own URL. Adding it doesn't change the `search_web_pages` and `fetch_page_content` server, and you can run both side by side:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
https://select.keenable.ai/mcp
```

The server also answers on `https://webql.keenable.ai/mcp`, its first address. Neither
address redirects to the other, because a redirect ends an MCP session. A client set up on
the old address keeps working. Set up new clients with `select.keenable.ai`.

Any Keenable account can connect. It's the same account you use for the console and API keys. If you don't have one, sign up at [app.keenable.ai/signup](https://app.keenable.ai/signup). The account also gives you the SELECT playground at [app.keenable.ai/select/start](https://app.keenable.ai/select/start).

## Connect

You can connect with a browser sign-in or with an API key in a header. Which one you can use
depends on the client:

> [card] [Claude Code](#claude-code)
>
> Browser sign-in, or your own key in a header

> [card] [Claude](#claude-desktop-claude-ai-and-mobile)
>
> Desktop, claude.ai and mobile, from the connector directory

> [card] [ChatGPT](#chatgpt)
>
> From the Plugins Directory, or by URL in developer mode

> [card] [Codex](#codex-cursor-and-other-clients)
>
> Also Cursor and any client that takes a URL and a header

### One click

Cursor and VS Code add the server from a link, without a key. The client asks you to sign in
to Keenable the first time you use the server.

[Add to Cursor](cursor://anysphere.cursor-deeplink/mcp/install?name=keenable-select\&config=eyJ1cmwiOiJodHRwczovL3NlbGVjdC5rZWVuYWJsZS5haS9tY3AifQ==)

[Add to VS Code](vscode:mcp/install?%7B%22name%22%3A%22keenable-select%22%2C%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fselect.keenable.ai%2Fmcp%22%7D)

[Add to VS Code Insiders](vscode-insiders:mcp/install?%7B%22name%22%3A%22keenable-select%22%2C%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fselect.keenable.ai%2Fmcp%22%7D)

### Claude Code

Sign in through the browser, with no key to paste:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
claude mcp add keenable-select \
  --transport http https://select.keenable.ai/mcp \
  --scope user
```

Then run `/mcp` in a session, pick **keenable-select**, and choose **Authenticate**. Your browser opens a Keenable sign-in; approve it and the tools appear.

To use an API key instead, add the header and skip the sign-in. Create the key in the [console](https://app.keenable.ai/console):

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
claude mcp add keenable-select \
  --transport http https://select.keenable.ai/mcp \
  --scope user \
  --header "X-API-Key: keen_<your_key>"
```

`--scope user` makes the server available in every project. Without it the entry is written for the current directory only.

### Claude Desktop, claude.ai and mobile

**Keenable SELECT** is listed in Claude's connector directory, next to the Keenable search
connector. The connector signs you in and doesn't take a key. If you need a specific API key
applied, use Claude Code or another client that sends headers.

**1. Add the connector**

Open **Customize → Connectors**, click **+**, and search for **Keenable SELECT**. There is nothing to paste.

If it isn't listed in your account yet, add it by URL instead: **Customize → Connectors → + Add → Add custom connector**. Under **Authentication** choose **Sign in now**, and under **OAuth client** choose **Register automatically**. Name it **Keenable SELECT** so you can tell it apart from the Keenable search connector, which is a separate server with different tools. Use this URL:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
https://select.keenable.ai/mcp
```

**2. Connect**

Click **Connect**. Your browser opens a Keenable sign-in; approve it and the tools appear.

**3. Enable it in a chat**

Click **+** in the lower left of the message box, hover **Connectors**, and toggle it on for the conversation.

### ChatGPT

**Keenable SELECT** is a published plugin in OpenAI's Plugins Directory, the catalog ChatGPT
shares with Codex. It is a second listing next to the [Keenable search plugin](/integrations/chatgpt),
because the two are different servers with different tools.

**1. Install the plugin**

Open the [listing](https://chatgpt.com/plugins/plugin_asdk_app_6a91a85bf4a08191af8367df88e7f0c8), or find **Keenable SELECT** in the directory, and install it. There is no config file, no developer mode, and no URL to paste.

**2. Sign in**

The plugin signs in to your Keenable account through OAuth. Click through the sign-in prompt the first time you use it. Each SELECT query that succeeds costs \$0.10, charged to the organization of the account you connect. A failed query costs nothing.

**3. Use it in a chat**

Pick the plugin from the composer's tools menu before you ask your question. A query can take seconds to minutes; see [What to expect](#what-to-expect).

> [accordion] By URL, in developer mode
>
> If the plugin isn't in the directory for your account yet, add the server by URL.
>
> 1. **Settings → Connectors → Advanced settings → Developer mode**. Without it, ChatGPT offers no way to add a server by URL.
> 2. **Settings → Connectors → Create**, paste `https://select.keenable.ai/mcp`, and choose **OAuth** as the authentication. Sign in when the browser opens; there is no client ID or secret to fill in.

> [!NOTE]
>
> Deep research in ChatGPT accepts only connectors that expose `search` and `fetch` tools. This server exposes `select` instead, so use it as an ordinary plugin, and the [Keenable search plugin](/integrations/chatgpt) for deep research.

### Codex, Cursor and other clients

Codex can also install **Keenable SELECT** from the Plugins Directory it shares with ChatGPT, with an OAuth sign-in. To use your own API key instead, add the server to `config.toml` as shown below.

Any client that takes a remote MCP URL and a header works. Create a key in the [console](https://app.keenable.ai/console) first.

For Codex, add this to `~/.codex/config.toml`:

```toml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
[mcp_servers.keenable-select]
url = "https://select.keenable.ai/mcp"
http_headers = { "X-API-Key" = "keen_<your_key>" }
```

For Cursor, Devin Desktop (formerly Windsurf) and similar clients, use this shape:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "mcpServers": {
    "keenable-select": {
      "url": "https://select.keenable.ai/mcp",
      "headers": {
        "X-API-Key": "keen_<your_key>"
      }
    }
  }
}
```

If your client offers only an `Authorization` header field, send `Bearer keen_<your_key>` in it instead.

### Over HTTP, without an account

An agent with no Keenable account can run a SELECT query over plain HTTP and pay for it per query: \$0.10 in USDC on Base with x402 at `POST https://api.keenable.ai/v1/x402/select`, or from a prepaid balance through ZeroClick. If a query fails, you aren't charged. The request body, response fields and payment flow are on [Pay per request](/pay-per-request#select-over-x402).

With an account, use the MCP server above: SELECT has no REST endpoint that takes an API key.

## The tools

The main tool is `select`. Your agent fills in its parameters. They're listed here so you can read a transcript and see what ran.

**query** `string` *required*

A single read-only `SELECT` in DuckDB dialect. Web pages enter the query through the `WEB_SEARCH(...)` and `WEB_FETCH(...)` table functions; the `SEM_*` functions extract, filter, rank and normalise values with an LLM.

**show_preview** `boolean`

Return a small sample of rows instead of the full table. Defaults to `false`.

You don't need to learn this dialect or teach it to your agent. The `select` tool's description is its full usage guide, with the syntax, the semantic functions and worked examples. Your agent reads it as soon as you enable the connector. To debug a query or steer your agent, see the [function reference](#function-reference).

Two more tools publish what a query found as a web page: `generate_html_report` builds a document from a brief plus the result sets you name and returns its link, and `revoke_html_report` takes that link back down.

When a `select` call returns rows, the result can end with one extra line of text after the table. It names the result set and tells the agent it can call `generate_html_report` to get a link to share. The link is unlisted by default, and `revoke_html_report` turns it off. The line never changes the table or the result set. Organizations on zero data retention never get it.

You ask *"which electric cars sold in Europe come up most often, and what are their range and starting price?"*, and the agent turns that into a query like this:

```sql theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
SELECT SEM_NORM(model, 'merge trim levels and battery variants into one model') AS model,
       COUNT(DISTINCT url) AS sources,
       MODE(range_km) AS range_km,
       MODE(price_eur) AS price_eur
FROM (
  SELECT url, UNNEST(
    SEM_EXTRACT_ALL(
      content,
      'an electric car model sold in Europe',
      model := 'brand and model name, e.g. "Renault 5 E-Tech"',
      range_km := 'WLTP range in km, number only',
      price_eur := 'starting price in EUR, number only'
    ),
    recursive := true
  )
  FROM WEB_SEARCH(
    'best electric cars Europe 2026 WLTP range price',
    'affordable EV Europe comparison starting price',
    'new electric car launches Europe 2026',
    'EV buyers guide range price Germany',
    'site:reddit.com which EV should I buy Europe',
    'electric car WLTP range comparison table',
    'cheapest electric cars Europe list'
  )
)
GROUP BY SEM_NORM(model, 'merge trim levels and battery variants into one model')
ORDER BY sources DESC
LIMIT 15
```

That is one tool call. It ran seven searches, merged 1,400 results into 1,125 unique pages, extracted three fields from each and grouped them, and came back with this (first 8 of 15 rows):

| model | sources | range_km | price_eur |
| - | - | - | - |
| Tesla Model Y | 119 | 455 | 39990 |
| Tesla Model 3 | 118 | 580 | 44990 |
| Renault 5 E-Tech | 113 | 400 | 25000 |
| Dacia Spring | 91 | 225 | 16900 |
| Citroen e-C3 | 81 | 320 | 23300 |
| BMW iX3 | 78 | 805 | 70900 |
| Leapmotor T03 | 77 | 265 | 18900 |
| Volkswagen ID.3 | 65 | 420 | 35000 |

This is a real run. The figures are whatever the pages said: the server reports its sources but doesn't check them. See [What to expect](#what-to-expect).

The guide tells the agent to search with different phrasings, not variations of one. The server merges the returned pages and removes duplicate URLs before the rest of the query runs. The rows arrive in a compact tabular encoding instead of JSON, so a table this size takes up little of your agent's context.

## Result sets

Every call stores its output and returns a **result set id**, such as `ra84968f0532` for the query above. A later query reads the stored rows when it puts that id in `FROM`, so a follow-up question needs no new searches.

Ask *"now only the ones under €30,000, longest range first"* and the agent queries the stored table instead of going back to the web:

```sql theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
SELECT model, range_km, price_eur
FROM ra84968f0532
WHERE TRY_CAST(price_eur AS INTEGER) < 30000
ORDER BY TRY_CAST(range_km AS INTEGER) DESC
```

| model | range_km | price_eur |
| - | - | - |
| Renault 5 E-Tech | 400 | 25000 |
| Citroen e-C3 | 320 | 23300 |
| Leapmotor T03 | 265 | 18900 |
| Dacia Spring | 225 | 16900 |
| BYD Dolphin Surf | 220 | 18990 |

This query returned in seconds, because it searched and fetched no pages. The server also stores the searched pages as their own result set. Your agent can ask a different question of the same 1,125 pages without paying to search and fetch them again.

Result sets are kept for **30 days**.

## Function reference

Use this table to read a query your agent wrote, or to tell the agent which function to use. Two table functions bring pages into a query, and five semantic functions work on each row:

| Function | What it does |
| - | - |
| `WEB_SEARCH('q1', 'q2', ..., published_after := '1d')` | Runs every query and merges the results into one row per unique URL. Columns: `url`, `title`, `content`, `snippet`, `published_at`, `query`. |
| `WEB_FETCH('https://example.com/page', ...)` | Fetches the URLs you name, one row per page. Columns: `url`, `title`, `content`, `published_at`. |
| `SEM_EXTRACT(column, 'field description')` | Extracts one value per row with an LLM, or `NULL` if the text doesn't state it. Named arguments such as `price := 'price in USD'` return one object per row. |
| `SEM_EXTRACT_ALL(column, 'what one value is')` | Takes the same arguments as `SEM_EXTRACT` and returns every match as a list. Wrap it in `UNNEST` to get one row per match. |
| `SEM_MATCH(column, 'predicate')` | Returns true or false per row from an LLM. Use it in `WHERE`. |
| `SEM_SCORE(column, 'query')` | Scores how relevant each row is to the query. Use it in `ORDER BY`. |
| `SEM_NORM(column, 'guidance')` | Returns one key for values that mean the same thing, such as `Google LLC` and `GOOGL`. Use it in `GROUP BY`. The guidance is optional. |

`published_after` and `published_before` take an offset such as `2h`, `1d`, `2w` or `1mo`, or a date such as `2026-07-01`. A date filter drops pages that have no publish date. On `SEM_EXTRACT` and `SEM_EXTRACT_ALL`, `evidence := true` adds the verbatim quotes that each value came from.

The rest of the syntax is DuckDB SQL. Every query reads `FROM` a `WEB_SEARCH(...)` call, a `WEB_FETCH(...)` call or a result set id. A query can't return the full `content` column: extract from it, or take a bounded part such as `substr(content, 1, 10000)`. The full guide your agent reads is at [select.keenable.ai/guide.md](https://select.keenable.ai/guide.md).

### Recipes

This query counts how many pages mention each restaurant:

```sql theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
SELECT SEM_EXTRACT(content, 'restaurant name') AS restaurant,
       ANY_VALUE(SEM_EXTRACT(content, 'street address')) AS address,
       COUNT(*) AS mentions
FROM WEB_SEARCH('michelin three star restaurants 2026 list',
                'site:guide.michelin.com three stars',
                'best restaurants world ranking chefs')
WHERE regexp_matches(content, '(?i)michelin|three.star')
  AND restaurant IS NOT NULL
GROUP BY restaurant
ORDER BY mentions DESC
```

You get one row per restaurant with an address and the number of pages that name it, most-mentioned first.

This query enriches a stored result set. `WEB_SEARCH` takes a column as its argument, so it runs one search for each `jacket` in the result set `ra1b2c3d4e5f`:

```sql theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
SELECT jacket, price, price_evidence, url
FROM (
  SELECT jacket, url,
    SEM_EXTRACT(content, 'current retail price in USD, number only; NULL unless stated in USD',
      evidence := true) AS price
  FROM (
    SELECT jacket, UNNEST(WEB_SEARCH(jacket || ' current price'), recursive := true)
    FROM ra1b2c3d4e5f
  )
)
WHERE price IS NOT NULL
ORDER BY jacket, price
```

You get one row per page that states a price, with the quote the price came from in `price_evidence` and the page's URL.

To add the same fields to every item of a list you already have, see [Enrich a list with SELECT](/recipes/enrich-a-list-with-select).

## What to expect

* A query takes seconds to minutes, because it runs real searches, fetches pages and calls an LLM for each row. A long wait doesn't mean the call is stuck.
* If a table is larger than about 50,000 characters, the response contains only a few sample rows, with long strings clipped. The full table stays available through the result set id.
* A report takes minutes to build, and a client that gives up on a slow tool call cancels it. To make the report finish before the client stops waiting, build it from aggregated result sets, not from a raw table of hundreds of rows.
* Extraction doesn't fact-check its sources. A single page can be outdated or describe the wrong edition, so cross-check precise numbers across independent pages.

## Errors

* `401`: no credential reached the server, or the credential is invalid. Check the header name and the key.
* `403`: this deployment runs an allowlist and your account isn't on it. Production doesn't run an allowlist, so you shouldn't see this. If you do, email [support@keenable.ai](mailto:support@keenable.ai) with the address you signed in with. Signing in again doesn't clear it.
* `429`: too many queries are running at once, across the cluster or on your account. Retry shortly.
* `503`: the server couldn't check your credential. Retry shortly.

## Related pages

> [card] [Production checklist](/production)
>
> Ship Keenable search and fetch to production: keys, rate limits, retries with backoff, stopping on 402, timeouts, request IDs in logs and monitoring.

> [card] [Time Machine](/api-reference/time-machine)
>
> Search and read the web as Keenable captured it at a past moment, given by as_of. Nothing published later can appear. Early Access.

> [card] [Monitors](/products/monitors)
>
> Get new pages about a topic as Keenable crawls them, or the changes to one page, by webhook, MCP or schedule. Free for now. Quickstart, page monitors, limits.

> [card] [Pricing](/pricing)
>
> Search and fetch are free without a key. With a key, you get 100,000 free requests a month, then pay \$4 per 1,000. What each call costs and what isn't billed.
