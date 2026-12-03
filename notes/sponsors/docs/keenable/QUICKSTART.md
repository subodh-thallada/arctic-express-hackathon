# Keenable quickstart (offline)

Every snippet below is copied from the Keenable docs (fetched 2026-12-02); the page is cited above each one. Nothing here is written by us except these headings and the "Not in the docs" note.

Key facts, quoted from the docs:
- Search and fetch work without an API key; Monitors need one (docs.keenable.ai/sdks/typescript, "Authenticate"). Keyless calls hit `/v1/search/public` and `/v1/fetch/public`, need an `X-Keenable-Title` header naming your app, and are limited per IP (docs.keenable.ai/api-reference/fetch-public).
- With a key: header `X-API-Key`, env var `KEENABLE_API_KEY`, base URL `https://api.keenable.ai` (docs.keenable.ai/llms.txt).
- SELECT is a separate MCP server at `https://select.keenable.ai/mcp`; its tool `select` takes `query` (one read-only `SELECT` in DuckDB dialect) and `show_preview` (docs.keenable.ai/select, "The tools").

## Search: TypeScript (SDK)
Source: https://docs.keenable.ai/sdks/typescript#search — `npm install keenable` (Node 18+)

```typescript
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const results = await client.search("fastest inference providers 2026", { maxResults: 3 });
  console.log(results.toContext());
}

main();
```

## Search: Python (SDK)
Source: https://docs.keenable.ai/sdks/python#search — `pip install keenable`

```python
from keenable import Keenable

client = Keenable()  # keyless: no API key needed to try it
results = client.search("fastest inference providers 2026", max_results=3)
print(results.to_context())
```

## Search then fetch: Python (SDK)
Source: https://docs.keenable.ai/llms.txt ("Search, then read a page")

```python
from keenable import Keenable

client = Keenable()  # reads KEENABLE_API_KEY from the environment
results = client.search("grid-scale battery storage", max_results=5, snippet_max_length=300)
if not results.results:
    raise SystemExit("No results")
for r in results:
    print(r.title, r.url, r.snippet)

# Fetch the top 3 in one call: each page comes back with content, or with error if it can't be read.
# With a prompt, content is the answer written from the page. Without one, it is the page as markdown.
pages = client.fetch([r.url for r in results.results[:3]], prompt="Summarize this page in 2-3 sentences.").results
page = next((p for p in pages if not p.error), None)
print(f"{page.url}: {page.content}" if page else f"No page could be read: {pages[0].error.code}")
```

## Search then fetch: raw HTTP
Source: https://docs.keenable.ai/llms.txt

```bash
url=$(curl -s -X POST https://api.keenable.ai/v1/search -H "X-API-Key: $KEENABLE_API_KEY" -H "Content-Type: application/json" \
  -d '{"query": "grid-scale battery storage", "max_results": 5, "snippet_max_length": 300}' | jq -r '.results[0].url // empty')
# The search response: {"query": "...", "mode": "pro", "results": [{"title": "...", "url": "https://...", "snippet": "...", "published_at": "2026-10-30T00:00:00Z"}]}

if [ -z "$url" ]; then echo "No results"; exit 1; fi

curl -s -X POST https://api.keenable.ai/v1/fetch -H "X-API-Key: $KEENABLE_API_KEY" -H "Content-Type: application/json" \
  -d "$(jq -n --arg url "$url" '{urls: [$url], content: {prompt: "Summarize this page in 2-3 sentences."}}')"
# The fetch response: {"results": [{"url": "https://...", "title": "...", "content": "...", "truncated": false, "total_chars": 184}]}
```

## SELECT: TypeScript (MCP SDK against select.keenable.ai/mcp)
Source: https://docs.keenable.ai/recipes/enrich-a-list-with-select#code — `npm install @modelcontextprotocol/sdk`

```typescript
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

## SELECT: no-account x402 path (curl)
Source: https://docs.keenable.ai/recipes/enrich-a-list-with-select#code — first call returns a `402` offer; pay it per https://docs.keenable.ai/pay-per-request#select-over-x402 (see 10-pricing-credits-billing.md).

```bash
curl -i -X POST "https://api.keenable.ai/v1/x402/select" \
  -H "Content-Type: application/json" \
  -d @- <<'JSON'
{ "query": "SELECT item, MODE(license) AS license, MODE(first_release) AS first_release, COUNT(DISTINCT url) AS sources FROM (SELECT regexp_extract(query, '^(.*) database', 1) AS item, url, SEM_EXTRACT(content, 'name of the software license the project is released under') AS license, SEM_EXTRACT(content, 'year of the first public release, number only') AS first_release FROM WEB_SEARCH('PostgreSQL database license and first release year', 'SQLite database license and first release year', 'DuckDB database license and first release year')) GROUP BY item ORDER BY item" }
JSON
```

## SELECT: Claude Code
Source: https://docs.keenable.ai/select#claude-code

```bash
claude mcp add keenable-select \
  --transport http https://select.keenable.ai/mcp \
  --scope user \
  --header "X-API-Key: keen_<your_key>"
```

## Not in the docs
- No Python SELECT example exists in the docs (only TypeScript via the MCP SDK and curl via x402). We did not write one. A Python caller would need the MCP Python SDK; its exact calls are not documented here.
- The Keenable Python/TS SDKs (v0.5.0) do not expose SELECT or Time Machine per their SDK pages; Time Machine is HTTP-only (`/v1/time-machine/*`, Early Access, see 05-time-machine.md).
- Full SQL function reference (SEM_EXTRACT, SEM_EXTRACT_ALL, SEM_MATCH, SEM_NORM, SEM_SCORE, WEB_SEARCH, WEB_FETCH): 04-select.md, "Function reference".
