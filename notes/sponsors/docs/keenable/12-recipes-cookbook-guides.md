<!-- Verbatim pages from https://docs.keenable.ai/llms-full.txt, fetched 2026-12-02. Pages: cookbook, guides/build-a-mastra-agent, guides/docs-lookup-for-coding-agents, guides/evaluate-search-apis, guides/ground-answers-with-citations, guides/high-volume-research, guides/index, guides/rl-training, recipes/competitor-watch, recipes/fact-check-with-citations, recipes/index, recipes/news-monitor-to-slack, recipes/rag-with-fresh-web-results, recipes/research-loop -->

# Keenable cookbook: web search recipes and guides
Source: https://docs.keenable.ai/cookbook

Recipes and guides for building on Keenable. Search by topic, filter by product, and open a runnable example for search, fetch, monitors and SELECT.

Runnable examples for building on Keenable. A recipe builds one complete app, from the first call to the production notes. A guide solves one task, such as filtering by date or capping page size. Every entry has code in several languages and a real response. Most run with no API key.

| Entry | Type | What you get | Products |
| - | - | - | - |
| [RAG with fresh web results](/recipes/rag-with-fresh-web-results) | Recipe | Retrieve pages published in the last 30 days, render them as numbered sources and prompt your model to answer with citations. Runs with no API key. | Search |
| [Research loop](/recipes/research-loop) | Recipe | Research a question in five steps: search broadly, filter to authoritative sources, fetch the best pages, extract the passage with a prompt, and cite each URL. | Search, Fetch |
| [Fact-check with citations](/recipes/fact-check-with-citations) | Recipe | Check a claim against the pages that discuss it: search, then fetch each page with a prompt that returns a verdict and the quoted sentence, per URL. | Search, Fetch |
| [News monitor to Slack](/recipes/news-monitor-to-slack) | Recipe | Post each new page a Keenable monitor finds to Slack: verify the monitor.result.found webhook, then forward the title, link and summary to an incoming webhook. | Monitors |
| [Competitor watch](/recipes/competitor-watch) | Recipe | Watch a competitor's own domains with a Keenable monitor and get a weekday 9:00 digest of new pages, summarized in your own JSON Schema. | Monitors |
| [Enrich a list with SELECT](/recipes/enrich-a-list-with-select) | Recipe | Add web facts to every item in a list with one SELECT query: one search per item, fields extracted by an LLM, one row per item with its source count. | SELECT |
| [Agent pays with x402](/recipes/agent-pays-with-x402) | Recipe | Give an agent web search and fetch with no account or API key: it pays each call in USDC on Base over x402, and your client refuses offers above a cap. | Search, Fetch, Pay per request |
| [Search, then fetch](/guides/search-then-fetch) | Guide | How to answer from search snippets first, fetch a page only when a snippet falls short, ask fetch for only the part you need, and when to read a page live. | Search, Fetch |
| [Ground answers with citations](/guides/ground-answers-with-citations) | Guide | How to turn search results into a numbered source block with to_context(), ask the model to cite \[n], and map citations back to URLs with cited(). | Search |
| [Docs lookup for coding agents](/guides/docs-lookup-for-coding-agents) | Guide | How to give a coding agent current library docs and changelogs: connect the MCP server, add an AGENTS.md rule, search one docs site, fetch with a prompt. | Search, Fetch |
| [Mastra research agent](/guides/build-a-mastra-agent) | Guide | Build a Mastra agent that searches the web and reads pages: keyless first, then typed tools with filters, then Keenable's remote MCP server. | Search, Fetch |
| [Filter by date](/guides/filter-by-date) | Guide | How to keep search results inside a date window with published_after and published_before, relative offsets such as 7d, and the acquired filters. | Search |
| [Filter by domain](/guides/filter-by-domain) | Guide | How to search one site with site, leave hosts out with exclude_domains, and combine both, with the entry rules and the 400 invalid_filter fix. | Search |
| [Search operators](/guides/search-operators) | Guide | How to put quoted phrases, site:, OR, - and parentheses in a query, when to use them instead of the site and exclude_domains parameters, and the 400 fix. | Search |
| [Choose a search mode](/guides/choose-a-search-mode) | Guide | How to pick pro for deeper retrieval or realtime for the fastest response, set the mode in each client, and check which mode served a call. | Search |
| [Result size](/guides/result-size) | Guide | How to set max_results (1 to 50) and snippet_max_length (180 to 10,000) so search results fit your context, and when to send disable_cards for web pages only. | Search |
| [Fetch with a prompt](/guides/fetch-with-prompt) | Guide | How to pass a prompt to fetch so content holds only the facts you asked for, write prompts that return parseable output, and handle the 2,000-character limit. | Fetch |
| [Live fetch](/guides/live-fetch) | Guide | How to set max_age_hours to 0 so fetch reads a page from its source, not the indexed copy, when that's worth it, and how a live read is billed as fetch.live. | Fetch |
| [Long pages](/guides/long-pages) | Guide | How to cap fetch output with max_chars, read truncated and total_chars to see what was cut, and switch to a prompt when a page runs past 50,000 characters. | Fetch |
| [Create a monitor](/guides/create-a-monitor) | Guide | How to create a Keenable monitor: write the topic, limit it to the sites you trust, set a cron schedule, tag it with metadata and retry safely. | Monitors |
| [Read monitor results](/guides/read-monitor-results) | Guide | How to read the pages a Keenable monitor found: poll new results since your last read, read each run's digest, or let your agent read them over MCP. | Monitors |
| [Monitor webhooks](/guides/monitor-webhooks) | Guide | Get each new monitor result at your endpoint: subscribe to monitor.result.found, verify the Standard Webhooks signature, test locally, debug failed deliveries. | Monitors |
| [Keyless access](/guides/keyless-access) | Guide | How to call search and fetch with no API key: the /public paths, the X-Keenable-Title header, /mcp-public, and the 1,000 per hour keyless limit per IP. | Search, Fetch |
| [High-volume research](/guides/high-volume-research) | Guide | How to run many searches and fetches in parallel: cap calls in flight, retry a 429 after Retry-After, group a run with a session ID, and raise your limit. | Search, Fetch |
| [Cost at volume](/guides/cost-at-volume) | Guide | How to estimate a monthly Keenable bill: add searches and fetches, subtract 100,000 free requests, multiply by \$4 per 1,000, then check it with usage.credits. | Search, Fetch |
| [Evaluate search APIs](/guides/evaluate-search-apis) | Guide | Compare web search APIs fairly: build a gold set, run the same queries with equal settings, judge results blind and avoid the pitfalls that skew scores. | Search |
| [RL training runs](/guides/rl-training) | Guide | Give an RL environment web search and fetch that never reach a live site: stored copies only, an organization-wide setting, and a fixed snapshot. | Search, Fetch |
| [Historical research](/guides/historical-research) | Guide | Search the web as of a past date, list the versions Keenable captured of a page, and read one, with Time Machine and curl. What it costs. Early Access. | Search, Fetch |

## Build with your coding agent

Every recipe starts with a **Recipe prompt** that points your coding agent at the Markdown version of the page, so the agent reads the same steps and limits you do. Paste it into Claude Code, Cursor, Codex or any agent that can read a URL. The [recipes overview](/recipes) explains which recipes need an API key.

## Related pages

* [Recipes](/recipes): the complete apps, with when each one runs.
* [All guides](/guides): how-to guides for search and fetch, with the parameters each covers.
* [Best practices](/best-practices): query writing, parallel searches and context size.


---

# Build a Mastra agent with web search
Source: https://docs.keenable.ai/guides/build-a-mastra-agent

Build a Mastra agent that searches the web and reads pages: keyless first, then typed tools with filters, then Keenable's remote MCP server.

Build a TypeScript research agent with [Mastra](https://mastra.ai) that searches the web, reads the pages it cites, and answers with links. You start without an API key, add typed tools and filters, and then connect the same agent to Keenable's remote MCP server instead of a package.

## Before you start

You need Node 20 or later, a Mastra project, and a key for the model the agent runs on. The examples use `openai/gpt-5` through Mastra's model router, which reads `OPENAI_API_KEY`. Any tool-calling model works.

Keenable needs no key. Without one, calls share the keyless limit for your IP address. See [Keyless access](/guides/keyless-access).

## Step 1: give the agent web search, keyless

Install the tools package:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install @keenable/mastra
```

`createKeenableTools()` returns `keenableSearch` and `keenableFetch`. Pass them to the agent:

```typescript src/mastra/agents/research-agent.ts theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Agent } from "@mastra/core/agent";
import { createKeenableTools } from "@keenable/mastra";

export const researchAgent = new Agent({
  id: "research-agent",
  name: "Research Agent",
  instructions:
    "Answer with sources. Search the web with keenable-search, read the pages you cite with keenable-fetch, and give the link for each claim.",
  model: "openai/gpt-5",
  tools: createKeenableTools(),
});
```

Ask it something that needs the web. Give it room for several tool calls with `maxSteps`: with Mastra's default, an agent that searches and then reads a few pages can run out of steps before it answers, and `result.text` comes back empty.

```typescript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
const result = await researchAgent.generate(
  "Which Rust releases were announced on blog.rust-lang.org since October 1, 2026? Give each version with its date and link.",
  { maxSteps: 10 },
);
console.log(result.text);
```

The agent sets the filters itself. Its first search sent `site: "blog.rust-lang.org"` and `publishedAfter: "2026-10-01"`; it then fetched each release post and answered:

```text Output theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
- Rust 1.99.0 — 2026-10-01 — https://blog.rust-lang.org/2026/10/01/Rust-1.99.0/
- Rust 1.99.1 — 2026-10-15 — https://blog.rust-lang.org/2026/10/15/Rust-1.99.1/
- Rust 1.100.0 — 2026-11-12 — https://blog.rust-lang.org/2026/11/12/Rust-1.100.0/
- Rust 1.100.1 — 2026-11-27 — https://blog.rust-lang.org/2026/11/27/Rust-1.100.1/
```

## Step 2: use the typed tools and filters

Each tool is a Mastra tool with Zod schemas, so you can also call it from your own code, and Mastra checks the input and the output against the schemas. Create one tool at a time when you want different settings per tool:

```typescript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { createKeenableSearchTool } from "@keenable/mastra";

const search = createKeenableSearchTool({ maxResults: 5 });

const { results } = await search.execute!(
  {
    query: "mastra agent framework release",
    excludeDomains: ["github.com"],
    publishedAfter: "60d",
    maxResults: 3,
  },
  {} as any,
);
for (const r of results) console.log(r.publishedAt, r.title, r.url);
```

The search tool takes these filters. The agent sees the same names and descriptions, and picks them per call:

| Input | What it does |
| - | - |
| `site` | Keep results from one domain, such as `blog.rust-lang.org`. |
| `excludeDomains` | Leave out hosts and their subdomains, such as `["pinterest.com"]`. See [Filter by domain](/guides/filter-by-domain). |
| `publishedAfter`, `publishedBefore` | Bounds on the publish date: a date, an ISO 8601 timestamp or an offset such as `7d`. `publishedAfter` is how to get recent results. See [Filter by date](/guides/filter-by-date). |
| `acquiredAfter`, `acquiredBefore` | Bounds on the date Keenable indexed the page. |
| `queryTime` | Search the index as it stood at a moment in the past: pages indexed after it are left out. It's an upper bound, not a recency filter. |
| `objective` | What the search is for, up to 1,000 characters. It helps ranking on multi-step or ambiguous questions. |
| `maxResults` | 1 to 50 results, 10 by default. |

Each result has `title`, `url`, `description` (page text, cut to 500 characters by default), `publishedAt` and `acquiredAt`. The fetch tool takes a `url` and returns the page as markdown in `content`, with `title`, `description`, `author`, `publishedAt`, `image` and `favicon` when the page has them.

`queryTime` suits evaluations and backtests: an agent that answers "what was known on 1 June" gets only pages Keenable had indexed by then.

## Step 3: connect Keenable's remote MCP server

Instead of the package, an agent can take its tools from Keenable's hosted [MCP server](/mcp-server) through `@mastra/mcp`. Use this when you already manage tools through MCP, or want the MCP tool set, which adds a fetch `prompt` and `max_chars`:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install @mastra/mcp
```

```typescript src/mastra/agents/mcp-research-agent.ts theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Agent } from "@mastra/core/agent";
import { MCPClient } from "@mastra/mcp";

const mcp = new MCPClient({
  servers: {
    keenable: { url: new URL("https://api.keenable.ai/mcp") },
  },
});

export const mcpResearchAgent = new Agent({
  id: "mcp-research-agent",
  name: "MCP Research Agent",
  instructions: "Answer with sources. Search the web, then read the pages you cite.",
  model: "openai/gpt-5",
  tools: await mcp.listTools(),
});
```

`listTools()` prefixes each tool with the server name: `keenable_search_web_pages`, `keenable_fetch_page_content` and `keenable_get_billing`. Asked for the latest stable Rust release, this agent searched with `published_after`, read five pages from the Rust blog in one fetch call, and answered with Rust 1.100.1, 27 November 2026, and the link.

## Add an API key

A key lifts the keyless hourly cap. Create one under [API keys](https://app.keenable.ai/console/api-keys) in the console.

For the package, set `KEENABLE_API_KEY` in the environment, or pass it to a factory:

```typescript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
const tools = createKeenableTools({ apiKey: process.env.KEENABLE_API_KEY });
```

For the MCP server, send it in the `X-API-Key` header:

```typescript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
const mcp = new MCPClient({
  servers: {
    keenable: {
      url: new URL("https://api.keenable.ai/mcp"),
      requestInit: { headers: { "X-API-Key": process.env.KEENABLE_API_KEY! } },
    },
  },
});
```

See [rate limits](/rate-limits) and [pricing](/pricing) for what a key changes.

## Next steps

* [Mastra integration](/integrations/mastra): install and the minimal setup.
* [Search then fetch](/guides/search-then-fetch): when an agent should read a page instead of answering from snippets.
* [MCP server](/mcp-server): every MCP tool and parameter.


---

# Look up current library docs from a coding agent
Source: https://docs.keenable.ai/guides/docs-lookup-for-coding-agents

How to give a coding agent current library docs and changelogs: connect the MCP server, add an AGENTS.md rule, search one docs site, fetch with a prompt.

Give your coding agent the docs for the library version you run, instead of what it remembers from training. Connect the Keenable MCP server, add a rule that tells the agent to check the library's own docs before it writes code, and the agent searches one docs site with `site`, then reads only the part of the page it needs with a fetch `prompt`.

## What to send for each lookup

Each docs task maps to one tool call and one or two parameters:

| Task | Tool | What to send |
| - | - | - |
| Find the docs page for a function or setting | `search_web_pages` | `site` set to the docs host and version path, such as `docs.pydantic.dev/latest` |
| Read a signature, a config key or an example | `fetch_page_content` | `prompt` naming the function or key, and `max_chars` to cap the answer |
| Find what changed in a release | `search_web_pages` | `site` set to the repository, such as `github.com/pydantic/pydantic`, and `published_after` such as `180d` |
| Search for an exact error message | `search_web_pages` | The error string in double quotes inside `query`. See [Search operators](/guides/search-operators). |
| Read a page that changed today | `fetch_page_content` | `max_age_hours: 0`. See [Live fetch](/guides/live-fetch). |

The `site` value covers subdomains, and a path narrows it further, so `github.com/pydantic/pydantic` searches one repository. See [Search request](/api-reference/search#request) for the full `site` rules and [Filter by domain](/guides/filter-by-domain) for leaving hosts out.

## Connect the MCP server

The [Keenable CLI](/cli) adds the server to every coding agent it finds among Claude Code, Cursor, Devin Desktop, Codex and OpenCode:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable configure-mcp --all
```

To add it to Claude Code by hand, run this command. It needs no API key:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
claude mcp add --transport http --scope user keenable https://api.keenable.ai/mcp
```

Without a key, the agent's calls share the keyless limit of 1,000 requests per hour per IP address. Add `--header "X-API-Key: keen_<your_key>"` at the end of the command to lift the hourly cap. [MCP server](/mcp-server#installation) has the config for Codex, Cursor and other clients.

## Tell the agent to check the docs

An agent that has the tools still answers from memory unless you tell it when to look. Add this block to `AGENTS.md` at the root of your repository. Codex and Cursor read `AGENTS.md`, and Codex also reads `~/.codex/AGENTS.md` for every project:

```markdown AGENTS.md theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
## Library docs

- Before you write or change code that calls a third-party library, check its current docs with Keenable. Don't rely on memory for signatures, config keys or defaults.
- Find the page with `search_web_pages`. Set `site` to the library's docs host, with the version path if the docs have one, for example `docs.pydantic.dev/latest`.
- Read the page with `fetch_page_content`. Pass a `prompt` that names the function or setting you need, so you get that part instead of the whole page.
- For upgrades and breaking changes, search the repository with `site` set to `github.com/<org>/<repo>` and `published_after` set to `180d`.
- Put the URL of the docs page you used in your reply or the commit message.
```

Claude Code, from v2.1.277, reads `AGENTS.md` only when the repository has no `CLAUDE.md`. If it has one, add a line with `@AGENTS.md` to `CLAUDE.md` so Claude Code imports the block, or paste the block into `CLAUDE.md`. For every project on your machine, put the block in `~/.claude/CLAUDE.md`.

If your agent also has a built-in web search, turn it off so the rule isn't split between two tools. See [Claude](/integrations/claude#turn-off-the-built-in-search), [Codex](/integrations/codex) and [Cursor](/integrations/cursor).

## Search one docs site, then read the answer

The agent makes the same two calls as this sample. The sample searches the current Pydantic docs, takes the top result, and fetches only the example it needs. The curl and SDK tabs run with no API key. Without a key, the SDKs' `fetch` calls [`POST /v1/fetch/public`](/api-reference/fetch-post#without-a-key), which takes up to 10 URLs:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // reads KEENABLE_API_KEY from the environment

  // 1. Search only the current docs of one library
  const results = await client.search("how to validate one field against another with a model validator", {
    site: "docs.pydantic.dev/latest", // the /latest path skips old versioned docs
    maxResults: 3,
  });
  const top = results.results[0];
  console.log(`Top result: ${top.title} (${top.url})`);

  // 2. Read only the part of that page you need
  const { results: pages } = await client.fetch([top.url], {
    prompt:
      "Show how a model validator with mode='after' checks one field against another. Answer with one short code block and one sentence.",
    maxChars: 800,
  });
  console.log(pages[0].content);
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # reads KEENABLE_API_KEY from the environment

# 1. Search only the current docs of one library
results = client.search(
    "how to validate one field against another with a model validator",
    site="docs.pydantic.dev/latest",  # the /latest path skips old versioned docs
    max_results=3,
)
top = results[0]
print(f"Top result: {top.title} ({top.url})")

# 2. Read only the part of that page you need
page = client.fetch(
    [top.url],
    prompt="Show how a model validator with mode='after' checks one field against another. Answer with one short code block and one sentence.",
    max_chars=800,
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
	ctx := context.Background()
	client, err := keenable.New(nil) // reads KEENABLE_API_KEY from the environment
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	// 1. Search only the current docs of one library
	results, err := client.Search(ctx, "how to validate one field against another with a model validator",
		&keenable.SearchOptions{
			Site:       "docs.pydantic.dev/latest", // the /latest path skips old versioned docs
			MaxResults: 3,
		})
	if err != nil {
		log.Fatal(err)
	}
	if len(results.Results) == 0 {
		log.Fatal("no results")
	}
	top := results.Results[0]
	fmt.Printf("Top result: %s (%s)\n", top.Title, top.URL)

	// 2. Read only the part of that page you need
	resp, err := client.FetchWithOptions(ctx, []string{top.URL}, &keenable.FetchOptions{
		Prompt:   "Show how a model validator with mode='after' checks one field against another. Answer with one short code block and one sentence.",
		MaxChars: 800,
	})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(resp.Results[0].Content)
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, FetchOptions, SearchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // reads KEENABLE_API_KEY from the environment

    // 1. Search only the current docs of one library
    let results = client
        .search_with(
            "how to validate one field against another with a model validator",
            &SearchOptions {
                site: Some("docs.pydantic.dev/latest".into()), // the /latest path skips old versioned docs
                max_results: Some(3),
                ..Default::default()
            },
        )
        .await?;
    let top = &results.results[0];
    println!("Top result: {} ({})", top.title, top.url);

    // 2. Read only the part of that page you need
    let response = client
        .fetch_with(
            [&top.url],
            &FetchOptions {
                prompt: Some(
                    "Show how a model validator with mode='after' checks one field against another. Answer with one short code block and one sentence."
                        .into(),
                ),
                max_chars: Some(800),
                ..Default::default()
            },
        )
        .await?;
    println!("{}", response.results[0].content);
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# 1. Search only the current docs of one library
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "how to validate one field against another with a model validator",
    "site": "docs.pydantic.dev/latest",
    "max_results": 3
  }'

# 2. Fetch the URL you picked, and only the part you need
curl -X POST https://api.keenable.ai/v1/fetch/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "urls": ["https://docs.pydantic.dev/latest/examples/custom_validators"],
    "content": {
      "prompt": "Show how a model validator with mode='"'"'after'"'"' checks one field against another. Answer with one short code block and one sentence.",
      "max_chars": 800
    }
  }'
```

You see the page the search picked, then the code example and one sentence from that page. This run was made on 19 November 2026 with the Python sample:

````text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Top result: Custom Validators (https://docs.pydantic.dev/latest/examples/custom_validators)
```python
class Organization(BaseModel):
    forbidden_passwords: list[str]
    users: list[User]

    @model_validator(mode='after')
    def validate_user_passwords(self) -> Self:
        for user in self.users:
            current_pw = user.password
            if current_pw in self.forbidden_passwords:
                raise ValueError(
                    f'Password {current_pw} is forbidden. Please choose another password for user {user.username}.'
                )
        return self
```

A model validator with `mode='after'` can check fields against one another by iterating through the model's attributes (such as checking `user.password` against `self.forbidden_passwords`) after standard validation has completed.
````

The prompt returns under 800 characters, the `max_chars` cap, instead of the whole page. That keeps the agent's context free for your code. See [Fetch with a prompt](/guides/fetch-with-prompt) for prompts that return parseable output.

## Pin the docs version

Many docs sites keep a copy for every release. If `site` names only the host, old versions can rank first. On 19 November 2026, a search for `model_validator` with `site` set to `docs.pydantic.dev` returned only pages under version paths such as `/2.8/` in its top 3. With `docs.pydantic.dev/latest`, every result came from the current docs.

| Docs layout | `site` value |
| - | - |
| A `latest` or `stable` path for the current release | The host and that path, such as `docs.pydantic.dev/latest` |
| A path per version | The host and the version you run, read from your lockfile |
| One copy, no version paths | The host alone |
| Release notes on GitHub | `github.com/<org>/<repo>` with `published_after` |

## Common mistakes

| Wrong | Right | Why |
| - | - | - |
| `site` set to the docs host when the site keeps old versions | The host plus the version path | Old versioned pages can rank above the current one. |
| Fetch the whole docs page into context | Fetch with a `prompt` and `max_chars` | A reference page can run to tens of thousands of characters. See [Long pages](/guides/long-pages). |
| A rule that says only "use Keenable for the web" | A rule that says when to check docs and which `site` to use | The agent decides that it knows a library and skips the lookup. |
| The rule in `AGENTS.md` while the repository also has a `CLAUDE.md` | Import it with `@AGENTS.md` in `CLAUDE.md` | Claude Code reads `CLAUDE.md` instead of `AGENTS.md` when both exist. |
| `published_after` on a docs site search | `published_after` on a repository or blog search | `published_after` leaves out every page with no known publish date, and docs pages often have none. See [Filter by date](/guides/filter-by-date#publish-date-or-index-date). |

## Verify

Start a new session in your repository and ask the agent to change code that uses a library, such as "Add a model validator that checks `end` is after `start`." The agent should call `search_web_pages` with `site` set to the docs host before it edits the file, and name the docs URL in its reply.

## API reference

* [MCP server tools](/mcp-server#available-tools): every `search_web_pages` and `fetch_page_content` argument.
* [Search request](/api-reference/search#request): `site` and `published_after` over HTTP.
* [Agent skill](/agent-skill): search from a shell script when the agent has no MCP client.


---

# Evaluate search APIs on your own queries
Source: https://docs.keenable.ai/guides/evaluate-search-apis

Compare web search APIs fairly: build a gold set, run the same queries with equal settings, judge results blind and avoid the pitfalls that skew scores.

Find out which search API fits your agent by running your own queries through each provider with the same settings. You build a gold set, run a harness that records every result, judge the results blind and compare the scores.

For public numbers, see [Benchmarks](/benchmarks). Its NEEDLE section follows the same rules as this guide. If you will train with live reads turned off, evaluate that way too: see [RL training runs](/guides/rl-training#evaluate-in-the-mode-you-train-in).

## Build a gold set

Take queries from your agent's logs, in the words your agent sends. A query you write by hand for the test tells you less about your agent than one it sent last week.

Each line of `gold.jsonl` is one query:

```json gold.jsonl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{"id": "q1", "query": "asyncio TaskGroup reference in the Python standard library docs", "gold_urls": ["https://docs.python.org/3/library/asyncio-task.html", "https://docs.python.org/3.12/library/asyncio-task.html"]}
{"id": "q2", "query": "RFC that defines HTTP semantics and status codes", "gold_urls": ["https://www.rfc-editor.org/rfc/rfc9110", "https://httpwg.org/specs/rfc9110.html"]}
{"id": "q3", "query": "latest news on EU AI Act enforcement", "published_after": "7d"}
```

| Field | Required | What it holds |
| - | - | - |
| `id` | Yes | A stable id, so you can join results from different runs and providers |
| `query` | Yes | The query text, sent unchanged to every provider |
| `gold_urls` | No | Every URL that answers the query. Queries with gold URLs are scored without a judge. |
| `published_after` | No | A recency bound for news queries, such as `7d`. Send the same bound to every provider. |

Mix two kinds of query. A known-item query has an answer page, so you list it in `gold_urls` and score recall with no judge. An open query, such as news, has many good answers, so an LLM judge rates the results.

## Run the harness

This harness sends every query in `gold.jsonl` to Keenable with fixed settings and writes each result to `keenable.results.jsonl`. Install the SDK with `pip install keenable` or `npm install keenable`, then run `python eval_keenable.py gold.jsonl` or `npx tsx eval-keenable.ts gold.jsonl`:

```typescript eval-keenable.ts theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { Keenable, KeenableRateLimitError } from "keenable";

const K = 10; // the same max_results for every provider
const SNIPPET_CHARS = 2000; // the same text budget per result for every provider

interface GoldItem {
  id: string;
  query: string;
  gold_urls?: string[];
  published_after?: string;
}

interface Row {
  id: string;
  query: string;
  latency_ms: number;
  results: { rank: number; url: string; title: string; snippet: string; published_at: string | null }[];
  first_hit?: number | null;
}

const client = new Keenable(); // reads KEENABLE_API_KEY; without it, keyless limits apply

function normalize(url: string): string {
  let out = url.split("#")[0].replace(/\/+$/, "").toLowerCase();
  for (const prefix of ["https://", "http://", "www."]) {
    if (out.startsWith(prefix)) out = out.slice(prefix.length);
  }
  return out;
}

async function run(item: GoldItem): Promise<Row> {
  const start = performance.now();
  const response = await client.search(item.query, {
    maxResults: K,
    snippetMaxLength: SNIPPET_CHARS,
    publishedAfter: item.published_after,
  });
  const latency_ms = Math.round(performance.now() - start);
  const results = response.results.map((r, i) => ({
    rank: i + 1,
    url: r.url,
    title: r.title,
    snippet: r.snippet,
    published_at: r.publishedAt ?? null,
  }));
  const row: Row = { id: item.id, query: item.query, latency_ms, results };
  if (item.gold_urls?.length) {
    const gold = new Set(item.gold_urls.map(normalize));
    row.first_hit = results.find((r) => gold.has(normalize(r.url)))?.rank ?? null;
  }
  return row;
}

async function main() {
  const goldSet: GoldItem[] = readFileSync(process.argv[2], "utf8")
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => JSON.parse(line));
  await client.search(goldSet[0].query, { maxResults: 1 }); // warm-up, not timed

  const rows: Row[] = [];
  let dropped = 0;
  writeFileSync("keenable.results.jsonl", "");
  for (const item of goldSet) {
    try {
      const row = await run(item);
      rows.push(row);
      appendFileSync("keenable.results.jsonl", JSON.stringify(row) + "\n"); // saved as it goes
    } catch (err) {
      if (!(err instanceof KeenableRateLimitError)) throw err;
      dropped++; // a 429 is not a miss: leave the query out of the scores
    }
  }
  if (dropped) console.log(`dropped ${dropped} rate-limited queries`);

  const ranks = rows.filter((r) => r.first_hit !== undefined).map((r) => r.first_hit ?? null);
  if (ranks.length) {
    const recall5 = ranks.filter((r) => r !== null && r <= 5).length / ranks.length;
    const mrr = ranks.reduce<number>((sum, r) => sum + (r ? 1 / r : 0), 0) / ranks.length;
    console.log(`recall@5 ${recall5.toFixed(2)}`);
    console.log(`MRR@${K} ${mrr.toFixed(2)}`);
  }
  const latencies = rows.map((r) => r.latency_ms).sort((a, b) => a - b);
  const mid = Math.floor(latencies.length / 2);
  const p50 = latencies.length % 2 ? latencies[mid] : (latencies[mid - 1] + latencies[mid]) / 2;
  console.log(`latency p50 ${p50} ms over ${latencies.length} searches`);
}

main();
```

```python eval_keenable.py theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import json
import statistics
import sys
import time

from keenable import Keenable, KeenableRateLimitError

K = 10  # the same max_results for every provider
SNIPPET_CHARS = 2000  # the same text budget per result for every provider

client = Keenable()  # reads KEENABLE_API_KEY; without it, keyless limits apply


def normalize(url):
    url = url.split("#")[0].rstrip("/").lower()
    for prefix in ("https://", "http://", "www."):
        url = url.removeprefix(prefix)
    return url


def run(item):
    start = time.perf_counter()
    response = client.search(
        item["query"],
        max_results=K,
        snippet_max_length=SNIPPET_CHARS,
        published_after=item.get("published_after"),
    )
    latency_ms = round((time.perf_counter() - start) * 1000)
    results = [
        {"rank": i + 1, "url": r.url, "title": r.title, "snippet": r.snippet, "published_at": r.published_at}
        for i, r in enumerate(response.results)
    ]
    return latency_ms, results


def first_hit(results, gold_urls):
    gold = {normalize(u) for u in gold_urls}
    return next((r["rank"] for r in results if normalize(r["url"]) in gold), None)


with open(sys.argv[1]) as f:
    gold_set = [json.loads(line) for line in f if line.strip()]
client.search(gold_set[0]["query"], max_results=1)  # warm-up, not timed

latencies, ranks, dropped = [], [], 0
with open("keenable.results.jsonl", "w") as out:
    for item in gold_set:
        try:
            latency_ms, results = run(item)
        except KeenableRateLimitError:
            dropped += 1  # a 429 is not a miss: leave the query out of the scores
            continue
        latencies.append(latency_ms)
        row = {"id": item["id"], "query": item["query"], "latency_ms": latency_ms, "results": results}
        if item.get("gold_urls"):
            row["first_hit"] = first_hit(results, item["gold_urls"])
            ranks.append(row["first_hit"])
        out.write(json.dumps(row) + "\n")  # saved as it goes
        out.flush()

if dropped:
    print(f"dropped {dropped} rate-limited queries")

if ranks:
    print(f"recall@5 {sum(1 for r in ranks if r and r <= 5) / len(ranks):.2f}")
    print(f"MRR@{K} {sum(1 / r for r in ranks if r) / len(ranks):.2f}")
print(f"latency p50 {statistics.median(latencies)} ms over {len(latencies)} searches")
```

You see recall\@5 and MRR\@10 over the queries that have `gold_urls`, then the median latency:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
recall@5 0.50
MRR@10 0.50
latency p50 247 ms over 3 searches
```

Both harnesses work with the published SDKs and run without an API key. Write the same `run` function for each provider you compare. Keep `K`, the text budget and the query text the same, and write each provider's results to its own file.

These settings keep the comparison fair:

| Setting | Keenable parameter | Keep it equal because |
| - | - | - |
| Results per query | `max_results`, 1 to 50, default 10 | A provider that returns more results gets more chances at a hit |
| Text per result | `snippet_max_length`, 180 to 10,000 characters | A judge rates a long snippet higher than a short one with the same page behind it |
| Recency | `published_after` | A news query without a bound returns older pages from every provider |
| Mode | `mode`: `pro` (default) or `realtime` | The modes trade depth for speed. Score each mode as its own entry. |
| Cards | `disable_cards: true` | Cards are results Keenable writes for prices, exchange rates or company facts. Turn them off to compare web pages only. |

In Python, pass `mode="realtime"` or `disable_cards=True`. In TypeScript, pass `mode: "realtime"` or `disableCards: true`; both need TypeScript SDK 0.1.5 or later, so check `npm view keenable version` first. See [Search](/products/search#key-parameters) for every parameter.

## Judge the results

Open queries need a judge. Give an LLM one result at a time with this prompt, and fill the placeholders from the results file. When `published_at` is null, write `unknown`:

```text Judge prompt theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
You rate one web search result for one query. Today is {today}.

Query: {query}
Result title: {title}
Result URL: {url}
Published: {published_at}
Result text: {snippet}

Rate how well this result meets the need behind the query, using only the
title, URL and text above. Do not guess what the full page says.

4: fully meets the need; a user would stop here
3: highly useful; answers most of the need
2: somewhat useful; related but incomplete or partly outdated
1: barely related
0: unrelated, spam, broken or outdated for a time-sensitive query

Reply with JSON only: {"rating": <0-4>, "reason": "<one sentence>"}
```

Map each rating to a gain and score nDCG\@5 for each provider:

| Rating | Gain |
| - | - |
| 4 | 1.0 |
| 3 | 0.667 |
| 2 | 0.117 |
| 1 or 0 | 0 |

These are the same gains as NEEDLE, the open benchmark we run. NEEDLE also penalizes redundant results, so its nDCG can come out lower; see `src/needle/shared/metrics.py`. For the ideal ranking, pool every provider's results for the query, keep each URL once with its best rating and sort by rating. A provider that returns the best results the whole field found then scores 1.

* Remove provider names from what the judge sees, and shuffle the order of providers.
* Judge each distinct URL, title and snippet once per query, and reuse that rating when another provider returns the same result.
* Use the same judge model and prompt for every provider.
* Read a sample of judgements yourself before you trust the totals.

## Common pitfalls

| Pitfall | What goes wrong | Fix |
| - | - | - |
| Unequal `max_results` | Default result counts differ between providers, and the one returning more wins on recall | Set the same count on every provider. Keenable's default is 10. |
| No recency bound on news | Without a bound, news queries return older coverage and the judge marks it outdated | Send `published_after`, such as `7d`, on time-sensitive queries. It also leaves out pages with no known publish date. |
| `query_time` used for recency | `query_time` searches the web as it stood at that moment. It sets no lower bound, so newer pages are excluded and older ones stay. | Use `published_after` for recency |
| Reworded queries | Tuning the wording for one provider measures your rewrite, not the provider | Send the same query text to every provider. Keenable takes operators such as `site:` in `query`, so translate them only where a provider needs a parameter instead. |
| Keyless rate limits | Keenable allows 1,000 keyless requests per hour per IP address, and a large gold set reaches that cap. Further calls return `429` with `public_rate_limit_hourly`. | Send an [API key](/api-keys): your organization gets 10 requests per second and no hourly cap. See [Rate limits](/rate-limits). |
| Rate-limit errors scored as misses | A `429` from your own account counts as a zero for the provider, though the search never ran | Retry after `Retry-After`, or drop the query from that provider's mean and report how many you dropped, as the harness does. Score timeouts and server errors as zero. |
| Unequal text budget | A provider that returns more text per result gives the judge more evidence | Cap every provider's snippet at the same length before judging |
| Timing the first call | The first request pays for connection setup | Send a warm-up call first, as the harness does, and keep one request in flight per provider |
| One gold URL per query | The same page lives at several URLs, such as a versioned docs path, and a correct result counts as a miss | List every URL that answers the query in `gold_urls` |
| Reading `description` | On Keenable, `description` is deprecated and always empty | Read page text from `snippet`. See [Versioning](/versioning). |

## Next steps

* [Benchmarks](/benchmarks): Keenable's speed on Artificial Analysis and the open NEEDLE data.
* [Search API reference](/api-reference/search): every request parameter and response field.
* [Migrate to Keenable](/migrate): map another provider's parameters to Keenable's.
* [Errors](/errors): what each status code means and how to fix it.


---

# Ground model answers with cited web sources
Source: https://docs.keenable.ai/guides/ground-answers-with-citations

How to turn search results into a numbered source block with to_context(), ask the model to cite [n], and map citations back to URLs with cited().

Give your model numbered sources and get back an answer whose every claim points to a URL. The SDKs render search results as a numbered block with `to_context()`, and `cited()` returns the same results in the same order, so `[2]` in the answer always maps to the second source the model saw.

## Parameters

The search request sets how much text each result carries:

| Parameter | In | Type | Default | Limits | What it does |
| - | - | - | - | - | - |
| `query` | Body, `/v1/search` | string | Required | None | What to search for, in plain language. |
| `max_results` | Body, `/v1/search` | integer | `10` | 1 to 50 | Maximum number of results to return. When omitted, a default count (10) is used. |
| `snippet_max_length` | Body, `/v1/search` | integer | None | 180 to 10,000 | Maximum length, in characters, of the snippet returned per result. When omitted, the search backend picks the length; when `query` is a URL, the snippet defaults to the first 4,000 characters of the page. |

`to_context()` and `cited()` take the same options, which shape the rendered block:

| Option | Python | TypeScript | Go (`keenable.ContextOptions`) | Rust (`keenable::ContextOptions`) | Default |
| - | - | - | - | - | - |
| Characters for the whole block | `max_chars` | `maxChars` | `MaxChars` | `max_chars` | 12,000 |
| Characters for each result | `max_snippet_chars` | `maxSnippetChars` | `MaxSnippetChars` | `max_snippet_chars` | 2,000 |
| Results to consider, from the top | `max_results` | `maxResults` | `MaxResults` | `max_results` | All |
| Publish date in each header | `include_dates` | `includeDates` | `IncludeDates` | `include_dates` | Shown |

In Rust, pass the options to `to_context_with` and `cited_with`. In TypeScript, `maxSnippetChars` needs `keenable` 0.2.0 or later.

## Build a cited prompt

This sample searches, renders the results as a block of at most 3,000 characters, wraps it in a prompt that asks for numbered citations, and prints the matching source list. Send the prompt to any model. It runs with no API key:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const question = "What changed in the HTTP QUERY method draft?";
  const results = await client.search(question, { maxResults: 5, snippetMaxLength: 500 });

  // A numbered block of sources, at most 3,000 characters
  const context = results.toContext({ maxChars: 3000 });
  const prompt =
    "Answer the question using only the sources below. " +
    "Cite each claim with its source number, such as [1].\n\n" +
    `Sources:\n${context}\n\nQuestion: ${question}`;
  console.log(prompt);

  // The same sources, in citation order, to show under the answer
  console.log("\nSources:");
  results.cited({ maxChars: 3000 }).forEach((result, i) => {
    console.log(`[${i + 1}] ${result.url}`);
  });
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # keyless: no API key needed to try it
question = "What changed in the HTTP QUERY method draft?"
results = client.search(question, max_results=5, snippet_max_length=500)

# A numbered block of sources, at most 3,000 characters
context = results.to_context(max_chars=3000)
prompt = (
    "Answer the question using only the sources below. "
    "Cite each claim with its source number, such as [1].\n\n"
    f"Sources:\n{context}\n\nQuestion: {question}"
)
print(prompt)

# The same sources, in citation order, to show under the answer
print("\nSources:")
for number, result in enumerate(results.cited(max_chars=3000), start=1):
    print(f"[{number}] {result.url}")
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

	question := "What changed in the HTTP QUERY method draft?"
	snippetCap := 500
	results, err := client.Search(context.Background(), question,
		&keenable.SearchOptions{MaxResults: 5, SnippetMaxLength: &snippetCap})
	if err != nil {
		log.Fatal(err)
	}

	// A numbered block of sources, at most 3,000 characters
	opts := &keenable.ContextOptions{MaxChars: 3000}
	prompt := "Answer the question using only the sources below. " +
		"Cite each claim with its source number, such as [1].\n\n" +
		"Sources:\n" + results.ToContext(opts) + "\n\nQuestion: " + question
	fmt.Println(prompt)

	// The same sources, in citation order, to show under the answer
	fmt.Println("\nSources:")
	for i, result := range results.Cited(opts) {
		fmt.Printf("[%d] %s\n", i+1, result.URL)
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, ContextOptions, SearchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // keyless: no API key needed to try it
    let question = "What changed in the HTTP QUERY method draft?";
    let results = client
        .search_with(
            question,
            &SearchOptions {
                max_results: Some(5),
                snippet_max_length: Some(500),
                ..Default::default()
            },
        )
        .await?;

    // A numbered block of sources, at most 3,000 characters
    let opts = ContextOptions {
        max_chars: 3000,
        ..Default::default()
    };
    let prompt = format!(
        "Answer the question using only the sources below. \
         Cite each claim with its source number, such as [1].\n\n\
         Sources:\n{}\n\nQuestion: {}",
        results.to_context_with(&opts),
        question
    );
    println!("{}", prompt);

    // The same sources, in citation order, to show under the answer
    println!("\nSources:");
    for (i, result) in results.cited_with(&opts).iter().enumerate() {
        println!("[{}] {}", i + 1, result.url);
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# Number the results yourself: the SDKs' to_context() does this for you
curl -s -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "What changed in the HTTP QUERY method draft?",
    "max_results": 5,
    "snippet_max_length": 500
  }' | jq -r '.results | to_entries[] | "[\(.key + 1)] \(.value.title) (\(.value.url))\n\(.value.snippet)\n"'
```

You see the prompt with one `[n] Title (url)` header per source, then the source list in the same order:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Answer the question using only the sources below. Cite each claim with its source number, such as [1].

Sources:
[1] The HTTP QUERY Method (https://ietf.org/archive/id/draft-ietf-httpbis-safe-method-w-body-11.html)
The changes in this draft are summarized in Appendix B.11.¶ QUERY requests are both safe and idempotent with regard to the resource identified by the request URI. …

[2] draft-ietf-httpbis-safe-method-w-body-13 (https://datatracker.ietf.org/doc/html/draft-ietf-httpbis-safe-method-w-body-13) - published 2025-11-14T00:00:00Z
This specification defines the QUERY method for HTTP. …

…

Question: What changed in the HTTP QUERY method draft?

Sources:
[1] https://ietf.org/archive/id/draft-ietf-httpbis-safe-method-w-body-11.html
[2] https://datatracker.ietf.org/doc/html/draft-ietf-httpbis-safe-method-w-body-13
[3] https://datatracker.ietf.org/doc/html/draft-ietf-httpbis-safe-method-w-body-12
[4] https://ietf.org/archive/id/draft-ietf-httpbis-safe-method-w-body-02.txt
[5] https://ietf.org/archive/id/draft-ietf-httpbis-safe-method-w-body-10.txt
```

The curl tab numbers the raw results with `jq`, because HTTP returns the results as JSON with no block.

## How the block is built

`to_context()` cleans each result's text first: it drops images, resolves relative links and flattens tables. It cuts each result's text at a word boundary near the per-result limit and ends it with "…". Then it adds whole results in rank order and stops before the first result that would take the block past the character limit, so the block never ends in the middle of a source. The first result is always kept, even if it is longer than the limit on its own.

A header shows `- published <timestamp>` when the page has a known publish date. The limits apply to the rendered block only: each result's `snippet` keeps its full text.

## Keep the model to its sources

Numbered sources don't stop a model from adding facts of its own. Three rules in the prompt, and one check in your code, keep every claim in the answer traceable to a page.

### Tell the model to say when the sources don't answer

If the sources don't answer the question, a model asked to answer anyway fills the gap from memory. Give it an explicit way out:

```text Prompt rules theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Answer the question using only the sources below.
Cite each claim with its source number, such as [1].
If the sources don't answer the question, say so and stop. Don't answer from memory.
If the sources answer only part of it, answer that part and say what is missing.
```

When the model says the sources don't answer, search again with a different query, or tell the user. Don't retry the same prompt: the same sources give the same gap.

### Cite each claim and drop the uncited ones

Ask for a citation on every sentence that states a fact, not one list at the end. Then check the answer before you show it:

* Split the answer into sentences and find the `[n]` markers in each.
* Drop a marker whose number isn't one of the sources you sent, such as `[7]` when you sent 5.
* Then drop a sentence that states a fact and has no marker left, or send it back to the model and ask for a source. Check markers first: a sentence whose only marker was `[7]` has no source.
* For a claim that carries a number, a date or a name, check it against the page it cites: look up each `[n]` in the source list you sent, and fetch that URL with a prompt that asks whether the page supports the claim. The [fact-check recipe](/recipes/fact-check-with-citations) has a verdict prompt you can reuse. Skip its search step: it checks the claim against the pages a new search finds, not against the page the answer cites.

### Cite the original publisher

Aggregators, news roundups and syndicated copies repeat a source, sometimes with errors or without the date. Cite the page that published the fact first:

* Search the publisher's own site with `site`, such as a standards body, the vendor's documentation or a government agency. See [Filter by domain](/guides/filter-by-domain).
* Leave out sites that only repeat others with `exclude_domains`.
* If a result is a copy, open it and look for the credit or link to the original, then search that site for the original page.

The [research loop recipe](/recipes/research-loop) runs these steps in order, from a broad search to a cited answer. To cite a page as it stood on a past date, cite the copy's capture time with its URL. See [Historical research](/guides/historical-research#cite-a-page-as-it-was).

## Cite a fetched page

A fetched page has its own `to_context()`, which renders it in the same `[1] Title (url)` shape and cuts the content at the character limit. Use it when you [fetch a page after a search](/guides/search-then-fetch) and want the model to cite it the same way.

## Common mistakes

| Wrong | Right | Why |
| - | - | - |
| Number the sources from the full `results` list | Number them from `cited()` with the same options as `to_context()` | `to_context()` can leave results out to fit the limit. The full list then numbers sources the model never saw. |
| Call `cited()` with no options after `to_context(max_chars=3000)` | Pass the same options to both | Different limits keep different results, and the numbers stop matching. |
| Put a fetched page's block after a search block | Renumber the fetched page, or render it on its own | A fetched page's block always starts at `[1]`, which collides with the first search result. |
| Paste raw snippets with no limit into the prompt | Set `snippet_max_length` on the search, or `max_chars` on `to_context()` | Without them, each snippet can run to several thousand characters. |
| Ask the model to cite URLs it copies from the text | Ask it to cite `[n]` and map the numbers back yourself | A model can mistype a URL. A number maps to the exact URL you sent. |
| Ask for an answer with no way out | Tell the model to say when the sources don't answer | Without that rule, the model fills the gap from memory, with no source to cite. |
| Show the answer as the model wrote it | Drop sentences without a valid `[n]` first | An uncited sentence can't be checked, and a number outside your list maps to no URL. |

## API reference

* [SDK context size](/sdks#context-size): `to_context()` options in every language.
* [Search response](/api-reference/search#response): `title`, `url`, `snippet` and `published_at` on each result.
* [Best practices](/best-practices#control-context-size): set result and block size together.


---

# Run high-volume web research within rate limits
Source: https://docs.keenable.ai/guides/high-volume-research

How to run many searches and fetches in parallel: cap calls in flight, retry a 429 after Retry-After, group a run with a session ID, and raise your limit.

Run hundreds of searches and fetches for one research task without losing calls to `429`. Cap how many calls are in flight, let the SDK wait out `Retry-After`, and tag every call of the run with one session ID.

## Know your limit

With an API key, searches and fetches count against the same limit. Without one, each endpoint has its own:

| How you call | Rate limit |
| - | - |
| With an API key | 10 requests per second per organization by default, no hourly cap. All keys in the organization share it. |
| With an API key, after \$1,000 of top-ups in 90 days | 25 requests per second per organization |
| Without a key | 1,000 requests per hour and 10 per second per IP address, for each endpoint |

A keyless research run of more than 1,000 calls an hour hits the hourly cap. Use an [API key](/api-keys) for volume. [Rate limits](/rate-limits) lists every tier, including pay per request.

## Parameters

| Parameter | In | Type | Default | Limits | What it does |
| - | - | - | - | - | - |
| `X-Keenable-Session-Id` | Header, `/v1/search` | string | None | At most 128 characters | Your own ID for grouping related requests. Where the operation also takes `session_id`, the header wins if you send both. Values over 128 characters are truncated. |
| `session_id` | Body, `/v1/search` | string | None | At most 128 characters | Your own ID for grouping related requests. |
| `X-Keenable-Session-Id` | Header, `/v1/fetch` | string | None | At most 128 characters | Your own ID for grouping related requests. |

## Run many searches with a cap

This sample runs 8 searches with at most 5 in flight, sends one session ID on every call, and reports any query that still hit a limit after the SDK's retries. It runs with no API key. For the same cap with an API key, see [Search with an API key, several at once](/sdks#search-with-an-api-key-several-at-once):

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
// Needs keenable 0.3.0 or later on npm.
import { randomUUID } from "node:crypto";
import { Keenable, KeenableRateLimitError } from "keenable";

const QUERIES = [
  "official Postgres documentation on logical replication slots",
  "postmortem of an outage caused by a full Postgres replication slot",
  "guide to monitoring Postgres replication lag with pg_stat_replication",
  "release notes for the latest PostgreSQL major version",
  "comparison of Postgres logical replication and physical streaming replication",
  "blog post on upgrading Postgres with logical replication and near-zero downtime",
  "Postgres documentation on the max_slot_wal_keep_size setting",
  "troubleshooting guide for Postgres replication slot WAL growth",
];
const IN_FLIGHT = 5; // at most 5 calls in flight at once

async function main() {
  const sessionId = `research-run-${randomUUID()}`; // a new ID for each run
  const client = new Keenable({
    // One ID for every call in this run. The SDK retries a 429 after Retry-After.
    defaultHeaders: { "X-Keenable-Session-Id": sessionId },
    maxRetries: 3,
  });

  const lines: string[] = new Array(QUERIES.length);
  let next = 0;
  async function worker() {
    while (next < QUERIES.length) {
      const i = next++;
      try {
        const results = await client.search(QUERIES[i], { maxResults: 3, snippetMaxLength: 300 });
        lines[i] = `${results.length} results, top: ${results.results[0]?.url ?? "-"}`;
      } catch (err) {
        if (!(err instanceof KeenableRateLimitError)) throw err;
        // Still limited after the retries, or Retry-After was over 60 s
        lines[i] = `skipped: ${err.code}, retry after ${err.retryAfterSeconds} s`;
      }
    }
  }
  await Promise.all(Array.from({ length: IN_FLIGHT }, worker));

  QUERIES.forEach((query, i) => console.log(`${query.slice(0, 48).padEnd(48)}  ${lines[i]}`));
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import asyncio
import uuid

from keenable import AsyncKeenable, KeenableRateLimitError

QUERIES = [
    "official Postgres documentation on logical replication slots",
    "postmortem of an outage caused by a full Postgres replication slot",
    "guide to monitoring Postgres replication lag with pg_stat_replication",
    "release notes for the latest PostgreSQL major version",
    "comparison of Postgres logical replication and physical streaming replication",
    "blog post on upgrading Postgres with logical replication and near-zero downtime",
    "Postgres documentation on the max_slot_wal_keep_size setting",
    "troubleshooting guide for Postgres replication slot WAL growth",
]
IN_FLIGHT = 5  # at most 5 calls in flight at once


async def main():
    limit = asyncio.Semaphore(IN_FLIGHT)
    session_id = f"research-run-{uuid.uuid4()}"  # a new ID for each run
    async with AsyncKeenable(
        # One ID for every call in this run. The SDK retries a 429 after Retry-After.
        default_headers={"X-Keenable-Session-Id": session_id},
        max_retries=3,
    ) as client:

        async def search(query):
            async with limit:
                try:
                    results = await client.search(query, max_results=3, snippet_max_length=300)
                except KeenableRateLimitError as err:
                    # Still limited after the retries, or Retry-After was over 60 s
                    return f"skipped: {err.code}, retry after {err.retry_after_seconds} s"
                return f"{len(results)} results, top: {results[0].url if results else '-'}"

        lines = await asyncio.gather(*(search(q) for q in QUERIES))

    for query, line in zip(QUERIES, lines):
        print(f"{query[:48]:<48}  {line}")


asyncio.run(main())
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"sync"
	"time"

	"github.com/keenableai/keenable-sdk/go"
)

var queries = []string{
	"official Postgres documentation on logical replication slots",
	"postmortem of an outage caused by a full Postgres replication slot",
	"guide to monitoring Postgres replication lag with pg_stat_replication",
	"release notes for the latest PostgreSQL major version",
	"comparison of Postgres logical replication and physical streaming replication",
	"blog post on upgrading Postgres with logical replication and near-zero downtime",
	"Postgres documentation on the max_slot_wal_keep_size setting",
	"troubleshooting guide for Postgres replication slot WAL growth",
}

const inFlight = 5 // at most 5 calls in flight at once

func main() {
	retries := 3
	sessionID := fmt.Sprintf("research-run-%d", time.Now().UnixNano()) // a new ID for each run
	client, err := keenable.New(&keenable.Options{
		// One ID for every call in this run. The SDK retries a 429 after Retry-After.
		Headers:    map[string]string{"X-Keenable-Session-Id": sessionID},
		MaxRetries: &retries,
	})
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	lines := make([]string, len(queries))
	slots := make(chan struct{}, inFlight)
	var wg sync.WaitGroup
	snippetCap := 300
	for i, query := range queries {
		wg.Add(1)
		go func(i int, query string) {
			defer wg.Done()
			slots <- struct{}{}
			defer func() { <-slots }()

			results, err := client.Search(context.Background(), query,
				&keenable.SearchOptions{MaxResults: 3, SnippetMaxLength: &snippetCap})
			var limited *keenable.RateLimitError
			switch {
			case errors.As(err, &limited):
				// Still limited after the retries, or Retry-After was over 60 s
				lines[i] = fmt.Sprintf("skipped: %s, retry after %s", limited.APICode, limited.RetryAfter)
			case err != nil:
				lines[i] = "error: " + err.Error()
			case len(results.Results) == 0:
				lines[i] = "0 results"
			default:
				lines[i] = fmt.Sprintf("%d results, top: %s", len(results.Results), results.Results[0].URL)
			}
		}(i, query)
	}
	wg.Wait()

	for i, query := range queries {
		if len(query) > 48 {
			query = query[:48]
		}
		fmt.Printf("%-48s  %s\n", query, lines[i])
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use std::collections::HashMap;
use std::time::{SystemTime, UNIX_EPOCH};

use keenable::{Client, Error, Options, SearchOptions, SearchResponse};
use tokio::task::JoinSet;

static QUERIES: [&str; 8] = [
    "official Postgres documentation on logical replication slots",
    "postmortem of an outage caused by a full Postgres replication slot",
    "guide to monitoring Postgres replication lag with pg_stat_replication",
    "release notes for the latest PostgreSQL major version",
    "comparison of Postgres logical replication and physical streaming replication",
    "blog post on upgrading Postgres with logical replication and near-zero downtime",
    "Postgres documentation on the max_slot_wal_keep_size setting",
    "troubleshooting guide for Postgres replication slot WAL growth",
];
const IN_FLIGHT: usize = 5; // at most 5 calls in flight at once

fn summary(outcome: Result<SearchResponse, Error>) -> Result<String, Error> {
    Ok(match outcome {
        Ok(results) => match results.results.first() {
            Some(top) => format!("{} results, top: {}", results.results.len(), top.url),
            None => "0 results".into(),
        },
        // Still limited after the retries, or Retry-After was over 60 s
        Err(Error::RateLimit(e)) => format!("skipped: {:?}, retry after {:?}", e.code, e.retry_after),
        Err(e) => return Err(e),
    })
}

#[tokio::main]
async fn main() -> Result<(), Error> {
    // A new ID for each run
    let nanos = SystemTime::now().duration_since(UNIX_EPOCH).expect("clock before 1970").as_nanos();
    let session_id = format!("research-run-{nanos}");
    // One ID for every call in this run. The SDK retries a 429 after Retry-After.
    let client = Client::with_options(Options {
        headers: HashMap::from([("X-Keenable-Session-Id".into(), session_id)]),
        max_retries: Some(3),
        ..Default::default()
    })?;

    let mut lines = vec![String::new(); QUERIES.len()];
    let mut set = JoinSet::new();
    for (i, query) in QUERIES.iter().enumerate() {
        // A slot frees up when a search finishes, so at most IN_FLIGHT run at once.
        if set.len() == IN_FLIGHT {
            let (j, outcome) = set.join_next().await.expect("a search is running").expect("search task panicked");
            lines[j] = summary(outcome)?;
        }
        let client = client.clone();
        let opts = SearchOptions { max_results: Some(3), snippet_max_length: Some(300), ..Default::default() };
        set.spawn(async move { (i, client.search_with(query, &opts).await) });
    }
    while let Some(joined) = set.join_next().await {
        let (j, outcome) = joined.expect("search task panicked");
        lines[j] = summary(outcome)?;
    }

    for (query, line) in QUERIES.iter().zip(&lines) {
        let short: String = query.chars().take(48).collect();
        println!("{short:<48}  {line}");
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# 8 searches, at most 5 at once (-P 5), all under one session ID.
# --retry retries a 429 and waits for its Retry-After header (curl 7.66.0 or later).
SESSION_ID="research-run-$(date +%s)" # a new ID for each run
printf '%s\n' \
  "official Postgres documentation on logical replication slots" \
  "postmortem of an outage caused by a full Postgres replication slot" \
  "guide to monitoring Postgres replication lag with pg_stat_replication" \
  "release notes for the latest PostgreSQL major version" \
  "comparison of Postgres logical replication and physical streaming replication" \
  "blog post on upgrading Postgres with logical replication and near-zero downtime" \
  "Postgres documentation on the max_slot_wal_keep_size setting" \
  "troubleshooting guide for Postgres replication slot WAL growth" |
  xargs -P 5 -I {} curl -s --retry 3 -X POST https://api.keenable.ai/v1/search/public \
    -H "Content-Type: application/json" \
    -H "X-Keenable-Title: My App" \
    -H "X-Keenable-Session-Id: $SESSION_ID" \
    -d '{"query": "{}", "max_results": 3, "snippet_max_length": 300}'
```

You see one line per query with its result count and top URL. This run was made on 19 November 2026, and the Python output is shown with 3 of 8 lines:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
official Postgres documentation on logical repli  3 results, top: https://postgresql.org/docs/current/logicaldecoding-explanation.html
postmortem of an outage caused by a full Postgre  3 results, top: https://medium.com/beyond-localhost/6be8c52a3fb1?sk=637721028350a012c7b0cc34dd707f21
guide to monitoring Postgres replication lag wit  3 results, top: https://dba.stackexchange.com/questions/157482/metrics-for-monitoring-master-slave-replication
```

A cap on calls in flight isn't a cap per second. If each call returns in under half a second, 5 calls in flight can pass 10 per second. The SDK then retries the `429` after `Retry-After`, so the run slows down instead of failing.

## Handle a 429

Every SDK retries a `429` for you (TypeScript from `keenable` 0.2.0): 2 times by default, waiting for `Retry-After` when the API sends one, and with backoff from 0.5 s up to 8 s when it doesn't. Set `max_retries` (`maxRetries` in TypeScript, `MaxRetries` in Go) on the client to change that.

| What happens | What the SDK does | What your code does |
| - | - | - |
| `429` with `Retry-After` of 60 s or less | Waits, then retries, up to `max_retries` times | Nothing |
| `429` still returned after the last retry | Raises the rate-limit error | Wait `retry_after_seconds`, then retry, or skip the call |
| `429` with `Retry-After` over 60 s, such as `public_rate_limit_hourly` | Raises the rate-limit error at once | Send an API key, or wait until `limit.resets_at` |
| `429` with `target_rate_limited`, `search_rate_limited` or `fetch_rate_limited` | Waits for `Retry-After: 1`, then retries | Nothing. Your own limit isn't the cause. |

The error is `KeenableRateLimitError` in Python and TypeScript, `*keenable.RateLimitError` in Go and `keenable::Error::RateLimit` in Rust. Its `code` says which limit you hit. Over raw HTTP, read the `Retry-After` header or `retry_after_seconds` in the body. Keyed responses don't carry `X-RateLimit-*` headers, so pace keyed calls with the cap above and the retry wait. Keyless responses carry `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset` for the hourly window only. A keyless per-second `429` (`public_rate_limit_per_second`) carries only `Retry-After`, and `public_domain_requires_api_key` carries no `Retry-After`: it needs an API key. See [429 Rate limit exceeded](/errors#429).

## Group a run with a session ID

Send the same session ID on every search and fetch in one research run, so Keenable can group the run's requests. The sample sends the `X-Keenable-Session-Id` header with the client's default headers: `default_headers` in Python (from 0.1.4), `defaultHeaders` in TypeScript (from 0.3.0 on npm), `Options.Headers` in Go (from 0.1.2) and `Options.headers` in Rust. The TypeScript sample needs `keenable` 0.3.0 or later. On an older release, upgrade or send the header over HTTP. From SDK 0.5.0, search and fetch also take the ID as an option for one call: `session_id` in Python and Rust, `sessionId` in TypeScript, `SessionID` in Go. A nonblank value replaces a default header of the same name; an empty or spaces-only value counts as unset and leaves the default header in place. The CLI takes `--session-id`, and the MCP tools take `session_id`.

## Common mistakes

| Wrong | Right | Why |
| - | - | - |
| Start every call at once with `asyncio.gather` or `Promise.all` | Cap calls in flight with a semaphore or a worker pool | Hundreds of calls at once go far past 10 per second, and every extra call comes back as `429`. |
| Retry a `429` at once, in a loop | Wait for `Retry-After`, or let the SDK do it | Retrying sooner returns `429` again and uses up the limit for the other calls in the run. |
| Run several keys in parallel to get more throughput | Raise your organization's limit | All keys in an organization share its per-second limit. |
| A keyless run of thousands of calls | Send an API key | Without a key, the limit is 1,000 requests per hour per IP for each endpoint, shared with everything else on that address. |
| Fetch every search result | Answer from snippets, then fetch only what they miss | With an API key, each fetch counts against the same limit as a search. See [Search, then fetch](/guides/search-then-fetch). |

## More than 25 requests per second

Your organization's limit rises from 10 to 25 requests per second once its completed top-ups reach \$1,000 within 90 days. See [Raise your limit](/rate-limits#raise-your-limit). For more than 25 per second, [contact Keenable](https://keenable.ai/contact). [Plans and volume pricing](/pricing#plans-and-volume-pricing) covers dedicated capacity.

## API reference

* [Rate limits](/rate-limits): every tier and the `429` codes.
* [429 Rate limit exceeded](/errors#429): the error body, headers and SDK errors.
* [Group an agent run with a session ID](/best-practices#group-an-agent-run-with-a-session-id): the session ID over raw HTTP.


---

# Keenable guides for web search and fetch
Source: https://docs.keenable.ai/guides/index

How-to guides for Keenable search and fetch: filters, operators, result size, fetch prompts, live and long pages, citations, keyless, volume and cost.

Each guide solves one task with Keenable search or fetch, with runnable code in Python, TypeScript, Go, Rust and curl, a real response, and the mistakes that return the wrong results. Every sample runs with no API key, except [Historical research](/guides/historical-research): Time Machine needs an API key and is called with curl, since no SDK offers it yet.

## Pick a guide

| Guide | What you get | Parameters it covers |
| - | - | - |
| [Filter by date](/guides/filter-by-date) | Results from a date window, such as the last 7 days | `published_after`, `published_before`, `acquired_after`, `acquired_before` |
| [Filter by domain](/guides/filter-by-domain) | Results from the sites you trust, without the ones you don't | `site`, `exclude_domains` |
| [Search, then fetch](/guides/search-then-fetch) | The facts you need with the least text in your context | `snippet_max_length`, `content.prompt`, `content.max_chars`, `retrieval.max_age_hours` |
| [Choose a search mode](/guides/choose-a-search-mode) | The right trade between depth and response time | `mode` |
| [Ground answers with citations](/guides/ground-answers-with-citations) | Answers whose claims map to source URLs | `to_context()`, `cited()` |
| [Keyless access](/guides/keyless-access) | Search and fetch before anyone creates an account | `/v1/search/public`, `X-Keenable-Title`, `/mcp-public` |
| [Search operators](/guides/search-operators) | Exact phrases, several sites in one request, and exclusions | `"..."`, `site:`, `OR`, `-`, `( )` |
| [Result size](/guides/result-size) | Search results sized to your context, without cards | `max_results`, `snippet_max_length`, `disable_cards` |
| [Fetch with a prompt](/guides/fetch-with-prompt) | Only the facts you asked for from a page, in a format you can parse | `content.prompt` |
| [Live fetch](/guides/live-fetch) | The current version of a page that changes often, found with search and read fresh | `retrieval.max_age_hours`, `acquired_at` |
| [Long pages](/guides/long-pages) | Long pages that don't fill your context | `content.max_chars`, `truncated`, `total_chars` |
| [High-volume research](/guides/high-volume-research) | Many parallel calls without losing any to `429` | `Retry-After`, `max_retries`, `X-Keenable-Session-Id` |
| [Cost at volume](/guides/cost-at-volume) | A monthly cost estimate from your search and fetch volume | `usage.credits`, free allowance, \$4 per 1,000 |
| [Historical research](/guides/historical-research) | What the web said on a past date, and how a page changed over time | `as_of`, `/v1/time-machine/versions`, `not_captured` |
| [RL training runs](/guides/rl-training) | Search and fetch in an RL environment that never reach a live site | `max_age_hours: -1`, `not_stored`, `as_of` |
| [Docs lookup for coding agents](/guides/docs-lookup-for-coding-agents) | A coding agent that checks current library docs before it writes code | `site`, `prompt`, `AGENTS.md` |
| [Mastra research agent](/guides/build-a-mastra-agent) | A TypeScript agent that searches, reads the pages it cites and answers with links | `@keenable/mastra`, `excludeDomains`, `MCPClient` |

## Combine the filters

The filters from several guides work together in one request. This keyless request searches one GitHub organization for pages published in the last year, in `realtime` mode, and returns 3 short results:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "release notes for a new Tokio version",
    "site": "github.com/tokio-rs",
    "published_after": "1y",
    "mode": "realtime",
    "max_results": 3,
    "snippet_max_length": 180
  }'
```

You see a search response whose `mode` is `realtime`, with 3 results on `github.com/tokio-rs`, each published in the last year:

```text Example output · results vary, mode and URLs shown theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
realtime
2026-09-08 https://github.com/tokio-rs/tokio/issues/8434
2026-05-04 https://github.com/tokio-rs/tokio/commit/f82bcf3f45eb9d0dad9d7e45251adf67223f03b6
2026-07-16 https://github.com/tokio-rs/tokio/commit/b0ba02e75507518baed6718b0c37105e430f3a93
```

## Related pages

* [Cookbook](/cookbook): search and filter every guide and recipe.
* [Best practices](/best-practices): query writing, parallel searches and context size.
* [Search](/products/search) and [Fetch](/products/fetch): cost and every key parameter.
* [Search API reference](/api-reference/search): every request parameter and response field.


---

# Use Keenable in RL training without the live web
Source: https://docs.keenable.ai/guides/rl-training

Give an RL environment web search and fetch that never reach a live site: stored copies only, an organization-wide setting, and a fixed snapshot.

Give the policy in an RL environment web search and page reads while no request from the run reaches a live site. You read pages only from Keenable's stored copies, can ask Keenable to enforce that for a whole organization, and can pin the web to a fixed date.

## Keep a run off the live web

Search returns results from Keenable's index, with one exception: when `query` is a URL and `exclude_domains` is empty, Keenable fetches that page instead, and can read it live. Keep URLs out of search queries in a training environment, or send `exclude_domains`. Fetch reads a page live from its source in some cases, such as when Keenable has no stored copy of it. See [Where pages come from](/api-reference/fetch-post#where-pages-come-from).

To stop fetch from reading live, send `max_age_hours: -1` on every fetch your environment makes. Keenable then reads only its stored copy, runs `prompt` or `schema` over that copy, and doesn't contact the page's site. This request reads one page with `-1` and a prompt:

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

You see the page title and the answer read from the stored copy. A page with no stored copy fails in its own entry with `404` and [`not_stored`](/errors#not-stored), and the other pages in the call still come back. Treat `not_stored` as a page the policy can't read, the same as a dead link. Retrying returns the same error.

The MCP tool [`fetch_page_content`](/mcp-server) takes the same `max_age_hours`. Over MCP the model chooses the arguments, so set `-1` in your environment's tool wrapper rather than relying on the model to send it.

## Turn off live reads for an organization

Keenable can turn off live reads for your whole organization. Every fetch made with that organization's API keys then reads only the stored copy, whatever `max_age_hours` the request sends. A search whose `query` is a URL is fetched the same way. A page with no stored copy fails with the same `not_stored` error as `-1`.

Use it when a security review needs the guarantee on Keenable's side, not only in your environment's code. To turn it on, email [support@keenable.ai](mailto:support@keenable.ai) and name the organization.

The setting covers every key in the organization. Ask for a separate organization for training runs, so evaluations and production apps on your main organization keep live reads.

## Pin the web to a date

To make rollouts reproducible, use the [Time Machine API](/api-reference/time-machine). It searches and reads pages as Keenable captured them at or before the moment you give in `as_of`, so nothing published or edited later can appear. Time Machine never reads a page live. Search ranking can still change between runs, so save the URLs or responses a rollout used if it must replay exactly. It is in Early Access and must be turned on for your organization. See [Historical research](/guides/historical-research) for a walkthrough.

## Evaluate in the mode you train in

Fetch results can differ with and without live reads. A page Keenable stored long ago, or never stored, reads differently from the live page. Run your evaluation with the same settings your training runs will use, and compare both modes if you plan to use live reads in production. See [Evaluate search APIs](/guides/evaluate-search-apis) for how to compare providers fairly.

## Move to production

In production, live reads are usually what you want. Leave `max_age_hours` out to get a stored copy when it can be used and a live read otherwise, or send `0` for a page that changes often. See [Live fetch](/guides/live-fetch).

Training runs send many calls in parallel. See [High-volume research](/guides/high-volume-research) for concurrency and `429` handling, and [Raise your limit](/rate-limits#raise-your-limit) for higher limits.


---

# Competitor watch: a weekday digest of rival sites
Source: https://docs.keenable.ai/recipes/competitor-watch

Watch a competitor's own domains with a Keenable monitor and get a weekday 9:00 digest of new pages, summarized in your own JSON Schema.

Get one digest each weekday morning of what a competitor published on its own sites: pricing changes, new plans and launches. A Keenable monitor keeps only new pages from the competitor's domains. A cron schedule runs it at 9:00, and each run returns the new pages plus a summary in the shape of a JSON Schema you choose.

## Recipe prompt

Paste this into your coding agent to have it build the recipe in your project:

```text Recipe prompt theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Read https://docs.keenable.ai/recipes/competitor-watch.md and create a competitor monitor with the official Keenable SDK, version 0.2.0 or later, in this project's language. Ask me for the competitor's name, its domains, my time zone and the webhook URL first. Read KEENABLE_API_KEY from the environment, list existing monitors by name and reuse one on the same topic instead of creating a second, and store webhook.secret where the webhook handler can read it. Show me the monitor id and its upcoming_runs.
```

## What you build

| Setting | Value in the sample | What it does |
| - | - | - |
| `search.query` | `Example Corp pricing change, new plan or product launch` | The topic, in plain words |
| `search.include_domains` | `["example.com", "blog.example.com"]` | Keeps only pages on the competitor's own hosts |
| `search.max_results` | `20` | The most pages one run returns, from 1 to 100 |
| `schedule` | `{"type": "cron", "value": "0 9 * * 1-5", "timezone": "Europe/Paris"}` | Runs at 9:00 Paris time, Monday to Friday |
| `output_schema` | An object with `headline` and `pricing_changed` | Each run that finds pages also returns `output.structured` in this shape |
| `webhook.url` | `https://hooks.example.com/keenable` | Gets `monitor.run.completed` with the run's results and output |
| `webhook.events` | `["monitor.run.completed", "monitor.run.failed", "monitor.disabled"]` | Sends one event per run instead of each result as it's found. Without a list, the webhook also gets `monitor.result.found` for every new result |
| `metadata` | `{"competitor": "example-corp"}` | Your own tags, sent back in every webhook event |

To watch the coverage of a competitor on other sites, such as news or review sites, leave `include_domains` out and use `exclude_domains` to drop the competitor's own hosts.

## When it runs

At each cron time. A run returns the pages found since the previous run that no earlier run returned, most important first. A run with no new pages still sends `monitor.run.completed`, with `results: []`. A monitor matches only pages crawled after you create it, so the first digest covers the time since creation, not the past week.

## Code

This sample creates the monitor and prints its ID, its status, the webhook signing secret and the next three run times:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
// Needs keenable 0.2.0 or later on npm.
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // reads KEENABLE_API_KEY from the environment
  const monitor = await client.monitors.create({
    name: "Example Corp product and pricing changes",
    search: {
      query: "Example Corp pricing change, new plan or product launch",
      includeDomains: ["example.com", "blog.example.com"],
      maxResults: 20,
    },
    schedule: { type: "cron", value: "0 9 * * 1-5", timezone: "Europe/Paris" },
    outputSchema: {
      type: "object",
      properties: {
        headline: { type: "string" },
        pricing_changed: { type: "boolean" },
      },
    },
    webhook: {
      url: "https://hooks.example.com/keenable",
      events: ["monitor.run.completed", "monitor.run.failed", "monitor.disabled"],
    },
    metadata: { competitor: "example-corp" },
    idempotencyKey: "example-corp-watch", // a rerun within 24 hours returns this monitor
  });
  console.log(monitor.id, monitor.status);
  console.log(monitor.webhook?.secret); // shown once: store it
  for (const runAt of monitor.upcomingRuns) console.log(runAt);
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# Needs keenable 0.2.0 or later on PyPI.
from keenable import Keenable

client = Keenable()  # reads KEENABLE_API_KEY from the environment
monitor = client.monitors.create(
    name="Example Corp product and pricing changes",
    search={
        "query": "Example Corp pricing change, new plan or product launch",
        "include_domains": ["example.com", "blog.example.com"],
        "max_results": 20,
    },
    schedule={"type": "cron", "value": "0 9 * * 1-5", "timezone": "Europe/Paris"},
    output_schema={
        "type": "object",
        "properties": {
            "headline": {"type": "string"},
            "pricing_changed": {"type": "boolean"},
        },
    },
    webhook={
        "url": "https://hooks.example.com/keenable",
        "events": ["monitor.run.completed", "monitor.run.failed", "monitor.disabled"],
    },
    metadata={"competitor": "example-corp"},
    idempotency_key="example-corp-watch",  # a rerun within 24 hours returns this monitor
)
print(monitor.id, monitor.status)
print(monitor.webhook.secret)  # shown once: store it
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
	client, err := keenable.New(nil) // reads KEENABLE_API_KEY from the environment
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	monitor, err := client.Monitors.Create(context.Background(), &keenable.MonitorCreateParams{
		Name: "Example Corp product and pricing changes",
		Search: keenable.MonitorSearchParams{
			Query:          "Example Corp pricing change, new plan or product launch",
			IncludeDomains: []string{"example.com", "blog.example.com"},
			MaxResults:     20,
		},
		Schedule: &keenable.MonitorScheduleParams{Type: "cron", Value: "0 9 * * 1-5", Timezone: "Europe/Paris"},
		OutputSchema: map[string]any{
			"type": "object",
			"properties": map[string]any{
				"headline":        map[string]any{"type": "string"},
				"pricing_changed": map[string]any{"type": "boolean"},
			},
		},
		Webhook: &keenable.MonitorWebhookParams{
			URL:    "https://hooks.example.com/keenable",
			Events: []string{"monitor.run.completed", "monitor.run.failed", "monitor.disabled"},
		},
		Metadata:       map[string]string{"competitor": "example-corp"},
		IdempotencyKey: "example-corp-watch", // a rerun within 24 hours returns this monitor
	})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(monitor.ID, monitor.Status)
	if monitor.Webhook != nil && monitor.Webhook.Secret != nil {
		fmt.Println(*monitor.Webhook.Secret) // shown once: store it
	}
	for _, runAt := range monitor.UpcomingRuns {
		fmt.Println(runAt)
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
// Needs keenable 0.2.0 or later, plus serde_json in Cargo.toml.
use std::collections::HashMap;

use keenable::{
    Client, MonitorCreateParams, MonitorScheduleParams, MonitorSearchParams, MonitorWebhookParams,
};
use serde_json::json;

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // reads KEENABLE_API_KEY from the environment
    let monitor = client
        .monitors()
        .create(&MonitorCreateParams {
            name: Some("Example Corp product and pricing changes".into()),
            search: MonitorSearchParams {
                include_domains: Some(vec!["example.com".into(), "blog.example.com".into()]),
                max_results: Some(20),
                ..MonitorSearchParams::new(
                    "Example Corp pricing change, new plan or product launch",
                )
            },
            schedule: Some(MonitorScheduleParams {
                schedule_type: "cron".into(),
                value: Some("0 9 * * 1-5".into()),
                timezone: Some("Europe/Paris".into()),
            }),
            output_schema: Some(json!({
                "type": "object",
                "properties": {
                    "headline": {"type": "string"},
                    "pricing_changed": {"type": "boolean"}
                }
            })),
            webhook: Some(MonitorWebhookParams {
                url: Some("https://hooks.example.com/keenable".into()),
                events: Some(vec![
                    "monitor.run.completed".into(),
                    "monitor.run.failed".into(),
                    "monitor.disabled".into(),
                ]),
            }),
            metadata: Some(HashMap::from([(
                "competitor".into(),
                "example-corp".into(),
            )])),
            // A rerun within 24 hours returns this monitor
            idempotency_key: Some("example-corp-watch".into()),
            ..Default::default()
        })
        .await?;
    println!("{} {}", monitor.id, monitor.status);
    if let Some(webhook) = &monitor.webhook {
        println!("{}", webhook.secret.clone().unwrap_or_default()); // shown once: store it
    }
    for run_at in &monitor.upcoming_runs {
        println!("{}", run_at);
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/monitors \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: example-corp-watch" \
  -d '{
    "name": "Example Corp product and pricing changes",
    "search": {
      "query": "Example Corp pricing change, new plan or product launch",
      "include_domains": ["example.com", "blog.example.com"],
      "max_results": 20
    },
    "schedule": {"type": "cron", "value": "0 9 * * 1-5", "timezone": "Europe/Paris"},
    "output_schema": {
      "type": "object",
      "properties": {
        "headline": {"type": "string"},
        "pricing_changed": {"type": "boolean"}
      }
    },
    "webhook": {
      "url": "https://hooks.example.com/keenable",
      "events": ["monitor.run.completed", "monitor.run.failed", "monitor.disabled"]
    },
    "metadata": {"competitor": "example-corp"}
  }'
```

You see the monitor's ID and `active`, the `whsec_` secret and three timestamps in UTC. Store the secret before anything else: only the create response carries it. To receive the digests, verify each delivery as in [Verify a webhook](/products/monitors#verify-a-webhook), then read `data.run.results` and `data.run.output` from `monitor.run.completed` events.

## Example output

```text Example output · created on Thursday 19 November 2026 after 9:00 Paris time, IDs vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
mon_3kq9z2c8f1a04b7d9e6f5a21 active
whsec_example
2026-11-20T08:00:00.000Z
2026-11-23T08:00:00.000Z
2026-11-24T08:00:00.000Z
```

9:00 in Paris is 08:00 UTC in winter, and Saturday and Sunday are skipped. `upcoming_runs` always lists the next three run times in UTC.

## Production notes

| Situation | What happens | What to do |
| - | - | - |
| A schedule that breaks a rule | The API returns `400` with `invalid_request`, and `message` names the rule, such as `a cron schedule may run at most once every 10 minutes`. | Run at most once every 10 minutes. `timezone` works with cron schedules only. |
| A field the API doesn't offer | The API returns `400` with `monitor_option_not_supported` and the field's name. It never ignores a field. | Remove the field. See [Not supported yet](/products/monitors#not-supported-yet). |
| A rerun of the create | Every tab sends the `Idempotency-Key` `example-corp-watch`. The same key and body within 24 hours return the first monitor. A later run creates a second one. | Use your own key. Before a later run, list your monitors and reuse the one on this topic. |
| A run fails | It returns nothing, and its results come with the next run that succeeds. After 10 failed runs in a row, Keenable disables the monitor. | Watch for `monitor.run.failed` and `monitor.disabled`. |
| More results than `max_results` | A run returns at most `max_results` results. Later runs don't return the rest. | Raise `max_results`, or read every result with [List results](/api-reference/monitors/results). |
| `429` from the Monitors API | Over 120 requests per minute per organization, or more than 10 of them creating monitors. | Wait, then retry. Limits on active monitors are on the [Monitors](/products/monitors#limits) page. |

Monitors needs an API key and is free for now. `output.structured` is a summary written by an LLM from the run's pages, and `output.grounding` names the pages behind each field. Check a field against its pages before you act on it.

## Next steps

* [News monitor to Slack](/recipes/news-monitor-to-slack): one message per page instead of a daily digest.
* [Schedules](/products/monitors#schedules): interval and one-off schedules.
* [Monitors API reference](/api-reference/monitors/create): every field of a monitor.
* [Recipes](/recipes): every recipe on one page.


---

# Fact-check a claim with cited web sources
Source: https://docs.keenable.ai/recipes/fact-check-with-citations

Check a claim against the pages that discuss it: search, then fetch each page with a prompt that returns a verdict and the quoted sentence, per URL.

Check one claim against the pages that discuss it, and get back a verdict and a quoted sentence for each URL. Your code searches for the claim, then fetches each top result with a `prompt`. An LLM reads the page and returns only whether the page supports, contradicts or doesn't mention the claim, with the sentence that decides it.

## Recipe prompt

Paste this into your coding agent to have it build the recipe in your project:

```text Recipe prompt theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Read https://docs.keenable.ai/recipes/fact-check-with-citations.md and add a fact-check function to this project with the official Keenable SDK for the project's language. It takes one claim, searches with max_results=3, fetches each result with the verdict prompt and max_chars=600, and returns a list of (url, verdict, quote). Read KEENABLE_API_KEY from the environment if it is set. Run it on one claim from this project's data and show me the result.
```

## What you build

| Step | Call | Setting | What you get |
| - | - | - | - |
| Find sources | Search | `max_results: 3`, `snippet_max_length: 300` | The 3 pages that rank highest for the claim |
| Check each source | Fetch | `prompt`: the claim and the question, `max_chars: 600` | A one-word verdict and the quoted sentence, not the whole page |
| Report | Your code | | One verdict per URL, so a reader can open the source |

## When it runs

On demand, once per claim. A common place is after your model drafts an answer: split the draft into claims and check the ones that carry a number, a date or a name. Each claim costs 1 search and up to 3 fetches.

## Code

This sample checks one claim against the top 3 pages and prints each URL with its verdict. The curl and SDK tabs run with no API key. Without a key, the SDKs' `fetch` calls [`POST /v1/fetch/public`](/api-reference/fetch-post#without-a-key), which takes up to 10 URLs:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // reads KEENABLE_API_KEY from the environment
  const claim = "The James Webb Space Telescope launched in December 2021.";
  const check =
    `Claim: ${claim}\n` +
    "Does this page support, contradict or not mention the claim? " +
    "Answer with one word, then quote the one sentence from the page that decides it.";

  // 1. Find pages that discuss the claim
  const results = await client.search(claim, { maxResults: 3, snippetMaxLength: 300 });

  // 2. Ask every page about the claim in one call, and keep the URL with the answer
  const pages = await client.fetch(
    results.results.map((r) => r.url),
    { prompt: check, maxChars: 600 },
  );
  for (const page of pages.results) {
    if (page.error) {
      console.log(`${page.url}\nfailed: ${page.error.code}\n`);
      continue;
    }
    console.log(`${page.url}\n${page.content}\n`); // page.url is the address after redirects
  }
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # reads KEENABLE_API_KEY from the environment
claim = "The James Webb Space Telescope launched in December 2021."
check = (
    f"Claim: {claim}\n"
    "Does this page support, contradict or not mention the claim? "
    "Answer with one word, then quote the one sentence from the page that decides it."
)

# 1. Find pages that discuss the claim
results = client.search(claim, max_results=3, snippet_max_length=300)

# 2. Ask every page about the claim in one call, and keep the URL with the answer
pages = client.fetch([r.url for r in results], prompt=check, max_chars=600)
for page in pages.results:
    if page.error:
        print(f"{page.url}\nfailed: {page.error.code}\n")
        continue
    print(f"{page.url}\n{page.content}\n")  # page.url is the address after redirects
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

	claim := "The James Webb Space Telescope launched in December 2021."
	check := "Claim: " + claim + "\n" +
		"Does this page support, contradict or not mention the claim? " +
		"Answer with one word, then quote the one sentence from the page that decides it."

	// 1. Find pages that discuss the claim
	snippetCap := 300
	results, err := client.Search(ctx, claim, &keenable.SearchOptions{MaxResults: 3, SnippetMaxLength: &snippetCap})
	if err != nil {
		log.Fatal(err)
	}

	// 2. Ask every page about the claim in one call, and keep the URL with the answer
	urls := make([]string, 0, len(results.Results))
	for _, result := range results.Results {
		urls = append(urls, result.URL)
	}
	pages, err := client.FetchWithOptions(ctx, urls, &keenable.FetchOptions{Prompt: check, MaxChars: 600})
	if err != nil {
		log.Fatal(err)
	}
	for _, page := range pages.Results {
		if page.Error != nil {
			fmt.Printf("%s\nfailed: %s\n\n", page.URL, page.Error.Code)
			continue
		}
		fmt.Printf("%s\n%s\n\n", page.URL, page.Content) // page.URL is the address after redirects
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, FetchOptions, SearchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // reads KEENABLE_API_KEY from the environment
    let claim = "The James Webb Space Telescope launched in December 2021.";
    let check = format!(
        "Claim: {claim}\n\
         Does this page support, contradict or not mention the claim? \
         Answer with one word, then quote the one sentence from the page that decides it."
    );

    // 1. Find pages that discuss the claim
    let results = client
        .search_with(
            claim,
            &SearchOptions {
                max_results: Some(3),
                snippet_max_length: Some(300),
                ..Default::default()
            },
        )
        .await?;

    // 2. Ask every page about the claim in one call, and keep the URL with the answer
    let opts = FetchOptions {
        prompt: Some(check),
        max_chars: Some(600),
        ..Default::default()
    };
    let urls: Vec<&str> = results.results.iter().map(|r| r.url.as_str()).collect();
    let pages = client.fetch_with(urls, &opts).await?;
    for page in &pages.results {
        match &page.error {
            Some(error) => println!(
                "{}\nfailed: {}\n",
                page.url,
                error.code.as_deref().unwrap_or_default()
            ),
            None => println!("{}\n{}\n", page.url, page.content), // the address after redirects
        }
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# 1. Find pages that discuss the claim
curl -s -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "The James Webb Space Telescope launched in December 2021.",
    "max_results": 3,
    "snippet_max_length": 300
  }' | jq -r '.results[].url' | while read -r url; do

  # 2. Ask each page about the claim, and keep the URL with the answer
  curl -s -X POST https://api.keenable.ai/v1/fetch/public \
    -H "Content-Type: application/json" \
    -H "X-Keenable-Title: My App" \
    -d "$(jq -n --arg url "$url" '{
      urls: [$url],
      content: {
        prompt: "Claim: The James Webb Space Telescope launched in December 2021. Does this page support, contradict or not mention the claim? Answer with one word, then quote the one sentence from the page that decides it.",
        max_chars: 600
      }
    }')" | jq -r '.results[0] | "\(.url)\n\(.content)\n"'
done
```

The SDK samples fetch the 3 pages in one call and pass the check as `prompt`. A page that fails to fetch prints its error code, and the others still print. The curl tab runs the search, then checks each page the same way.

## Example output

You see each URL, then the verdict and the sentence from that page:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
https://science.nasa.gov/mission/webb/launch
Support
"Webb was launched on on December 25, 2021 on board an Ariane 5 rocket from Ariane Space Spaceport in French Guiana."

https://science.nasa.gov/asset/webb/james-webb-space-telescope-launch-highlights
Support
NASA’s James Webb Space Telescope launched at 7:20 a.m. EST on December 25, 2021 on an Ariane 5 rocket from Europe’s Spaceport in French Guiana, South America.

https://science.nasa.gov/mission/webb/about-overview
Support
Webb was launched on Dec 25, 2021 on from French Guiana on an Arianne 5 rocket.
```

The quotes keep the pages' own typos. An LLM writes the verdict, so treat it as a pointer to the quote, and show the quote and URL to the reader.

## Production notes

| Situation | What happens | What to do |
| - | - | - |
| No API key | 1,000 requests per hour and 10 per second per IP address, for search and for fetch separately. | Set `KEENABLE_API_KEY` for 10 requests per second per organization and no hourly cap. See [Rate limits](/rate-limits). |
| `429` | You went over a rate limit. The response carries `Retry-After`. | Wait that many seconds, then retry. Check claims one at a time, or keep parallel fetches under your limit. |
| `402` with an API key | `insufficient_credits`: your organization used its allowance and prepaid balance. | Stop and top up. Retrying returns `402` again. See [402 Out of funds](/errors#402). |
| A page can't be fetched | The fetch returns an error such as `502` with `target_unreachable`, which is retryable. | Skip the page or retry it after a few seconds. See [target_unreachable](/errors#target-unreachable). |
| All pages say "not mention" | The search found pages about the topic, not the claim. | Rewrite the query as the page you want to find. See [Describe the page you want](/best-practices#describe-the-page-you-want). |
| Pages disagree | Sources can be out of date. | Prefer the primary source, and show every verdict rather than a vote. |

A fetch with a `prompt` sends the page to an LLM. If the page is too long to run a prompt over, that page fails with an error. Fetch it without `prompt`, or use a more specific URL. See [Long pages](/guides/long-pages).

## Next steps

* [RAG with fresh web results](/recipes/rag-with-fresh-web-results): draft the answer you then check.
* [Docs lookup for coding agents](/guides/docs-lookup-for-coding-agents): the same search-then-prompt pattern on documentation sites.
* [Fetch](/products/fetch): `prompt`, `max_chars` and `max_age_hours`.
* [Recipes](/recipes): every recipe on one page.


---

# Keenable recipes: web search apps to build
Source: https://docs.keenable.ai/recipes/index

Build complete apps on Keenable: RAG with fresh results, Monitors to Slack, competitor watch, fact-checking, SELECT enrichment, x402 payments and more.

Each recipe builds one complete thing on Keenable, from the first call to the production notes. Every recipe has a prompt you can paste into a coding agent, runnable code, an example output, and the limits and errors you hit in production.

## Pick a recipe

| Recipe | What you build | When it runs | Products |
| - | - | - | - |
| [RAG with fresh web results](/recipes/rag-with-fresh-web-results) | Retrieve pages published in the last 30 days, render them as numbered sources and prompt your model to answer with citations. Runs with no API key. | Each time your app gets a question about recent events | Search |
| [Research loop](/recipes/research-loop) | Research a question in five steps: search broadly, filter to authoritative sources, fetch the best pages, extract the passage with a prompt, and cite each URL. | Each time your agent gets a question too broad for one search | Search, Fetch |
| [Fact-check with citations](/recipes/fact-check-with-citations) | Check a claim against the pages that discuss it: search, then fetch each page with a prompt that returns a verdict and the quoted sentence, per URL. | Each time your app needs to check a claim, such as a sentence in a draft answer | Search, Fetch |
| [News monitor to Slack](/recipes/news-monitor-to-slack) | Post each new page a Keenable monitor finds to Slack: verify the monitor.result.found webhook, then forward the title, link and summary to an incoming webhook. | Minutes after Keenable crawls a matching page | Monitors |
| [Competitor watch](/recipes/competitor-watch) | Watch a competitor's own domains with a Keenable monitor and get a weekday 9:00 digest of new pages, summarized in your own JSON Schema. | On a schedule: 9:00 Paris time on weekdays | Monitors |
| [Enrich a list with SELECT](/recipes/enrich-a-list-with-select) | Add web facts to every item in a list with one SELECT query: one search per item, fields extracted by an LLM, one row per item with its source count. | On demand, when you have a list of names and need the same facts for each | SELECT |
| [Agent pays with x402](/recipes/agent-pays-with-x402) | Give an agent web search and fetch with no account or API key: it pays each call in USDC on Base over x402, and your client refuses offers above a cap. | On every paid call: the 402 offer, then the paid retry | Search, Fetch, Pay per request |

## Build a recipe with your coding agent

Every recipe page starts with a **Recipe prompt**. It points your coding agent at the Markdown version of the page, such as `https://docs.keenable.ai/recipes/research-loop.md`, so the agent reads the same steps, code and limits you do. Paste it into Claude Code, Cursor, Codex or any other agent that can read a URL.

The recipes that only search and fetch run with no API key, in their curl and SDK tabs. Those that use [Monitors](/products/monitors) need an [API key](/api-keys) and SDK version 0.2.0 or later. The [x402](/pay-per-request) recipe needs a wallet with USDC on Base instead of a key.

## Next steps

* [Cookbook](/cookbook): search and filter every recipe and guide.
* [Best practices](/best-practices): query writing, parallel searches and context size.
* [Search](/products/search), [Fetch](/products/fetch) and [Monitors](/products/monitors): every parameter and cost.
* [SDKs](/sdks): install the Python, TypeScript, Go or Rust client.


---

# Send Keenable Monitors news to a Slack channel
Source: https://docs.keenable.ai/recipes/news-monitor-to-slack

Post each new page a Keenable monitor finds to Slack: verify the monitor.result.found webhook, then forward the title, link and summary to an incoming webhook.

Get a Slack message in a channel minutes after a page about your topic is published and crawled. A Keenable monitor sends each new page to your handler as a signed `monitor.result.found` event. The handler checks the signature and posts the page to a Slack incoming webhook.

## Recipe prompt

Paste this into your coding agent to have it build the recipe in your project:

```text Recipe prompt theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Read https://docs.keenable.ai/recipes/news-monitor-to-slack.md and build the webhook handler in this project's language with the official Keenable SDK, version 0.2.0 or later. Read KEENABLE_WEBHOOK_SECRET and SLACK_WEBHOOK_URL from the environment, verify every delivery on the raw body before parsing it, and drop repeated event ids. Then show me the curl command that creates the monitor with my handler's public URL. Don't create the monitor yourself and never print the secrets.
```

## What you build

| Piece | What it does |
| - | - |
| A monitor | Watches the web for your topic. Its `webhook.events` lists `monitor.result.found`, so each accepted page is sent as soon as it's found. |
| A webhook handler | Verifies the delivery with `verify_webhook`, keeps `monitor.result.found` events and answers `204`. |
| A Slack incoming webhook | Receives `{"text": "..."}` and posts it to the channel you picked when you created it. |

You need a Keenable [API key](/api-keys), a Slack [incoming webhook URL](https://docs.slack.dev/messaging/sending-messages-using-incoming-webhooks) and a public HTTPS address for your handler.

## When it runs

On every `monitor.result.found` event: minutes after Keenable crawls a page that reports something new about the topic. A monitor matches only pages crawled after you create it, so the first message can take minutes to hours. It sends each story once, with the first page that carries it.

## Code

This handler verifies each delivery and posts every `monitor.result.found` page to Slack. The curl tab checks the Slack webhook, then creates the monitor that points at your handler. Replace `https://hooks.example.com/keenable` with your handler's public address:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
// Needs keenable 0.2.0 or later on npm.
import { verifyWebhook, WebhookVerificationError } from "keenable";

const secret = process.env.KEENABLE_WEBHOOK_SECRET ?? "";
const slackUrl = process.env.SLACK_WEBHOOK_URL ?? "";
if (!secret || !slackUrl) throw new Error("Set KEENABLE_WEBHOOK_SECRET and SLACK_WEBHOOK_URL");

// Page text can hold Slack formatting such as <!channel>: escape it
const esc = (s: string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export async function POST(request: Request): Promise<Response> {
  const body = await request.text();
  let event;
  try {
    event = await verifyWebhook(body, request.headers, secret);
  } catch (err) {
    if (err instanceof WebhookVerificationError) return new Response(null, { status: 400 });
    throw err;
  }
  const result = event.data.result;
  if (event.type === "monitor.result.found" && result) {
    const text = `*<${esc(result.url)}|${esc(result.title ?? result.url)}>* (importance ${result.importance ?? 0})\n${esc(result.summary ?? "")}`;
    const slack = await fetch(slackUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!slack.ok) return new Response(null, { status: 502 });
  }
  return new Response(null, { status: 204 });
}
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# Needs keenable 0.2.0 or later on PyPI.
import os

import httpx
from flask import Flask, request
from keenable import WebhookVerificationError, verify_webhook

SECRET = os.environ.get("KEENABLE_WEBHOOK_SECRET", "")
SLACK_URL = os.environ.get("SLACK_WEBHOOK_URL", "")
if not SECRET or not SLACK_URL:
    raise SystemExit("Set KEENABLE_WEBHOOK_SECRET and SLACK_WEBHOOK_URL")

app = Flask(__name__)


def esc(s: str) -> str:
    # Page text can hold Slack formatting such as <!channel>: escape it
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


@app.post("/keenable")
def keenable_webhook():
    try:
        event = verify_webhook(request.get_data(), request.headers, SECRET)
    except WebhookVerificationError:
        return "", 400
    result = event.data.result
    if event.type == "monitor.result.found" and result is not None:
        text = f"*<{esc(result.url)}|{esc(result.title or result.url)}>* (importance {result.importance or 0})\n{esc(result.summary or '')}"
        httpx.post(SLACK_URL, json={"text": text}, timeout=10).raise_for_status()
    return "", 204
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"strings"

	"github.com/keenableai/keenable-sdk/go"
)

// Page text can hold Slack formatting such as <!channel>: escape it
var esc = strings.NewReplacer("&", "&amp;", "<", "&lt;", ">", "&gt;").Replace

func main() {
	secret := os.Getenv("KEENABLE_WEBHOOK_SECRET")
	slackURL := os.Getenv("SLACK_WEBHOOK_URL")
	if secret == "" || slackURL == "" {
		log.Fatal("set KEENABLE_WEBHOOK_SECRET and SLACK_WEBHOOK_URL")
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
		result := event.Data.Result
		if event.Type == "monitor.result.found" && result != nil {
			title, summary, importance := result.URL, "", 0
			if result.Title != nil {
				title = *result.Title
			}
			if result.Summary != nil {
				summary = *result.Summary
			}
			if result.Importance != nil {
				importance = *result.Importance
			}
			text := fmt.Sprintf("*<%s|%s>* (importance %d)\n%s", esc(result.URL), esc(title), importance, esc(summary))
			payload, _ := json.Marshal(map[string]string{"text": text})
			resp, err := http.Post(slackURL, "application/json", bytes.NewReader(payload))
			if err != nil {
				http.Error(w, "", http.StatusBadGateway)
				return
			}
			resp.Body.Close()
			if resp.StatusCode != http.StatusOK {
				http.Error(w, "", http.StatusBadGateway)
				return
			}
		}
		w.WriteHeader(http.StatusNoContent)
	})
	log.Fatal(http.ListenAndServe(":8080", nil))
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
// Needs keenable 0.2.0 or later, plus axum, tokio and serde_json in Cargo.toml.
use std::sync::Arc;

use axum::{
    body::Bytes,
    extract::State,
    http::{HeaderMap, StatusCode},
    routing::post,
    Router,
};

struct Config {
    secret: String,
    slack_url: String,
    http: keenable::reqwest::Client,
}

// Page text can hold Slack formatting such as <!channel>: escape it
fn esc(s: &str) -> String {
    s.replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
}

async fn keenable_webhook(
    State(config): State<Arc<Config>>,
    headers: HeaderMap,
    body: Bytes,
) -> StatusCode {
    let event = match keenable::verify_webhook(&body, &headers, &config.secret) {
        Ok(event) => event,
        Err(keenable::Error::WebhookVerification(_)) => return StatusCode::BAD_REQUEST,
        Err(_) => return StatusCode::INTERNAL_SERVER_ERROR,
    };
    if let (true, Some(result)) = (event.event_type == "monitor.result.found", event.data.result) {
        let text = format!(
            "*<{}|{}>* (importance {})\n{}",
            esc(&result.url),
            esc(result.title.as_deref().unwrap_or(&result.url)),
            result.importance.unwrap_or(0),
            esc(result.summary.as_deref().unwrap_or(""))
        );
        let sent = config
            .http
            .post(&config.slack_url)
            .header("Content-Type", "application/json")
            .body(serde_json::json!({ "text": text }).to_string())
            .send()
            .await;
        if !matches!(sent, Ok(ref resp) if resp.status().is_success()) {
            return StatusCode::BAD_GATEWAY;
        }
    }
    StatusCode::NO_CONTENT
}

#[tokio::main]
async fn main() {
    let var = |name: &str| {
        std::env::var(name)
            .ok()
            .filter(|s| !s.is_empty())
            .unwrap_or_else(|| panic!("set {name}"))
    };
    let config = Arc::new(Config {
        secret: var("KEENABLE_WEBHOOK_SECRET"),
        slack_url: var("SLACK_WEBHOOK_URL"),
        http: keenable::reqwest::Client::new(),
    });
    let app = Router::new()
        .route("/keenable", post(keenable_webhook))
        .with_state(config);
    let listener = tokio::net::TcpListener::bind("0.0.0.0:8080").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# 1. Check that the Slack incoming webhook posts to your channel
curl -X POST "$SLACK_WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -d '{"text": "Keenable monitor connected"}'

# 2. Create the monitor and point its monitor.result.found events at your handler
curl -X POST https://api.keenable.ai/v1/monitors \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: eu-ai-act-to-slack" \
  -d '{
    "name": "EU AI Act enforcement to Slack",
    "search": {"query": "EU AI Act enforcement actions and fines"},
    "webhook": {
      "url": "https://hooks.example.com/keenable",
      "events": ["monitor.result.found", "monitor.disabled"]
    }
  }'
```

Set `KEENABLE_WEBHOOK_SECRET` to the `webhook.secret` from the create response. Only the create response carries it. Each handler stops at startup if either variable is missing, and answers `400` to a delivery whose signature doesn't match.

## Example output

Each new page arrives in Slack as one message: the title as a link and the importance from 3 to 5, then the result's one-line `summary` on the second line. With the page from the [Monitors](/products/monitors#read-the-results) example, the first line of the message text is:

```text Slack message text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
*<https://example.com/news/example-70b|Example Labs releases a 70B open-weights model>* (importance 4)
```

Slack answers `200` with the body `ok`. The handler then answers Keenable with `204`.

## Production notes

| Situation | What happens | What to do |
| - | - | - |
| Slow handler | Keenable waits 15 seconds for a `2xx`, then retries with backoff for up to 12 attempts over about 15 hours. | Answer fast. If Slack is slow, queue the message and answer `204` first. |
| Retried delivery | An event keeps its `id` across retries, so Slack can get the same page twice. | Store the `id` of each event you posted and skip repeats. |
| Slack rejects the post | Slack answers with an error such as `invalid_payload` or `channel_is_archived`. | The handler answers with a `5xx` status, so Keenable retries the delivery. Fix the Slack side, or check [List deliveries](/api-reference/monitors/deliveries) for the last error. |
| Titles with `<`, `>` or `&` | Slack reads them as formatting, so a page could post a mention such as `<!channel>`. | The samples replace `&` with `&amp;` first, then `<` with `&lt;` and `>` with `&gt;`, in the URL, title and summary. Keep that step if you change the message. |
| Too many messages | The topic is broad. | Narrow the query, or post only results with `importance` of 4 or 5. |
| No delivery succeeds for 3 days | Keenable disables the monitor and sends `monitor.disabled`. | Fix the handler, then set the status back to `active`. See [Statuses](/products/monitors#statuses). |
| `429` from the Monitors API | Over 120 requests per minute per organization, or more than 10 of them creating monitors. | Wait, then retry. Limits on active monitors are on the [Monitors](/products/monitors#limits) page. |

## Next steps

* [Competitor watch](/recipes/competitor-watch): a scheduled digest from a competitor's own sites instead of one message per page.
* [Verify a webhook](/products/monitors#verify-a-webhook): verify without the SDK.
* [Webhook events](/products/monitors#webhook-events): every event type and its `data`.
* [Recipes](/recipes): every recipe on one page.


---

# RAG with fresh web results and citations
Source: https://docs.keenable.ai/recipes/rag-with-fresh-web-results

Retrieve pages published in the last 30 days, render them as numbered sources and prompt your model to answer with citations. Runs with no API key.

Answer questions about things that happened after your model's training cutoff. Your code searches only pages published in the last 30 days, turns the top results into a numbered source block, and asks your model to answer from those sources and cite them as `[n]`.

## Recipe prompt

Paste this into your coding agent to have it build the recipe in your project:

```text Recipe prompt theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Read https://docs.keenable.ai/recipes/rag-with-fresh-web-results.md and add this recipe to my project with the official Keenable SDK for the project's language. Keep published_after at 30d and the 4,000-character context budget, send the prompt to the model this project already uses, and print the cited sources under the answer. Read KEENABLE_API_KEY from the environment if it is set. Run it once with a question about this week's news and show me the answer and its sources.
```

## What you build

| Step | What it does | Setting |
| - | - | - |
| Retrieve | Searches the web for the question, keeping only recent pages | `published_after: "30d"`, `max_results: 5` |
| Augment | Renders the results as `[n] Title (url)` blocks that fit a budget | `to_context(max_chars=4000)` |
| Generate | Your model answers from the block and cites `[n]` | Any chat model |
| Cite | Lists the URLs in the same order as the numbers | `cited(max_chars=4000)` |

## When it runs

Once per question, on demand. Use it when the answer depends on something recent, such as a release, a price or an announcement. For a question about stable facts, drop `published_after` so older reference pages can rank.

## Code

This sample searches for pages published in the last 30 days, builds the prompt and prints it with the source list. It runs with no API key:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const question = "What changed in the latest stable Rust release?";

  // Retrieve: only pages published in the last 30 days
  const results = await client.search(question, {
    publishedAfter: "30d",
    maxResults: 5,
    snippetMaxLength: 800,
  });

  // Augment: a numbered source block that fits a 4,000-character budget
  const context = results.toContext({ maxChars: 4000 });
  const prompt =
    "Answer the question using only the sources below, and cite each claim as [n]. " +
    "If the sources don't answer it, say so.\n\n" +
    `Sources:\n${context}\n\nQuestion: ${question}`;
  console.log(prompt); // Generate: send this prompt to your model

  console.log("\nSources:");
  results.cited({ maxChars: 4000 }).forEach((result, i) => {
    console.log(`[${i + 1}] ${(result.publishedAt ?? "no date").slice(0, 10)} ${result.url}`);
  });
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # keyless: no API key needed to try it
question = "What changed in the latest stable Rust release?"

# Retrieve: only pages published in the last 30 days
results = client.search(question, published_after="30d", max_results=5, snippet_max_length=800)

# Augment: a numbered source block that fits a 4,000-character budget
context = results.to_context(max_chars=4000)
prompt = (
    "Answer the question using only the sources below, and cite each claim as [n]. "
    "If the sources don't answer it, say so.\n\n"
    f"Sources:\n{context}\n\nQuestion: {question}"
)
print(prompt)  # Generate: send this prompt to your model

print("\nSources:")
for number, result in enumerate(results.cited(max_chars=4000), start=1):
    print(f"[{number}] {(result.published_at or 'no date')[:10]} {result.url}")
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

	question := "What changed in the latest stable Rust release?"

	// Retrieve: only pages published in the last 30 days
	snippetCap := 800
	results, err := client.Search(context.Background(), question, &keenable.SearchOptions{
		PublishedAfter:   "30d",
		MaxResults:       5,
		SnippetMaxLength: &snippetCap,
	})
	if err != nil {
		log.Fatal(err)
	}

	// Augment: a numbered source block that fits a 4,000-character budget
	opts := &keenable.ContextOptions{MaxChars: 4000}
	prompt := "Answer the question using only the sources below, and cite each claim as [n]. " +
		"If the sources don't answer it, say so.\n\n" +
		"Sources:\n" + results.ToContext(opts) + "\n\nQuestion: " + question
	fmt.Println(prompt) // Generate: send this prompt to your model

	fmt.Println("\nSources:")
	for i, result := range results.Cited(opts) {
		date := "no date"
		if result.PublishedAt != nil {
			date = (*result.PublishedAt)[:10]
		}
		fmt.Printf("[%d] %s %s\n", i+1, date, result.URL)
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, ContextOptions, SearchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // keyless: no API key needed to try it
    let question = "What changed in the latest stable Rust release?";

    // Retrieve: only pages published in the last 30 days
    let results = client
        .search_with(
            question,
            &SearchOptions {
                published_after: Some("30d".into()),
                max_results: Some(5),
                snippet_max_length: Some(800),
                ..Default::default()
            },
        )
        .await?;

    // Augment: a numbered source block that fits a 4,000-character budget
    let opts = ContextOptions {
        max_chars: 4000,
        ..Default::default()
    };
    let prompt = format!(
        "Answer the question using only the sources below, and cite each claim as [n]. \
         If the sources don't answer it, say so.\n\n\
         Sources:\n{}\n\nQuestion: {}",
        results.to_context_with(&opts),
        question
    );
    println!("{}", prompt); // Generate: send this prompt to your model

    println!("\nSources:");
    for (i, result) in results.cited_with(&opts).iter().enumerate() {
        let date = result
            .published_at
            .as_deref()
            .and_then(|d| d.get(..10))
            .unwrap_or("no date");
        println!("[{}] {} {}", i + 1, date, result.url);
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# Retrieve pages published in the last 30 days, numbered for citation
curl -s -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "What changed in the latest stable Rust release?",
    "published_after": "30d",
    "max_results": 5,
    "snippet_max_length": 800
  }' | jq -r '.results | to_entries[] | "[\(.key + 1)] \(.value.title) (\(.value.url)) - published \(.value.published_at // "no date")\n\(.value.snippet)\n"'
```

Send the printed prompt to your model. `to_context()` and `cited()` take the same options, so `[2]` in the answer always maps to the second URL in the source list. The curl tab numbers the raw results with `jq`, because HTTP returns JSON with no rendered block.

## Example output

You see the prompt, then one line per source with its publish date:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Answer the question using only the sources below, and cite each claim as [n]. If the sources don't answer it, say so.

Sources:
[1] Rust Language: "Rust 1.100.0 has been released…" (https://social.rust-lang.org/@rust/117605013073050966) - published 2026-11-12T19:01:27Z
Rust 1.100.0 has been released! …

…

Question: What changed in the latest stable Rust release?

Sources:
[1] 2026-11-12 https://social.rust-lang.org/@rust/117605013073050966
[2] 2026-11-12 https://version.rs/v/1.100.0
[3] 2026-11-16 https://heise.de/en/news/Rust-1-100-stabilizes-Never-Type-after-10-years-Cargo-holds-new-releases-11526687.html
[4] 2026-11-15 https://dev.to/aheadkit/rust-1100-is-out-i-installed-it-this-morning-and-tried-the-three-things-that-actually-matter-ff6
[5] 2026-11-18 https://byteiota.com/rust-1-100-never-type
```

## Production notes

| Situation | What happens | What to do |
| - | - | - |
| No API key | 1,000 requests per hour and 10 per second per IP address, shared with other traffic from that address | Set `KEENABLE_API_KEY`. Your organization gets 10 requests per second and no hourly cap. See [Rate limits](/rate-limits). |
| `429` | You went over a rate limit. The response carries `Retry-After`. | Wait that many seconds, then retry. See [429 Rate limit exceeded](/errors#429). |
| `402` with an API key | Your organization used its allowance and prepaid balance. The code is `insufficient_credits`. | Stop and top up in the console. Retrying returns `402` again. See [402 Out of funds](/errors#402). |
| No results | Nothing in the window matched the query. | Widen `published_after`, for example to `90d`, or drop it. |
| Pages without a publish date | A date filter drops them. | Leave the filter off when undated pages, such as docs, should count. |

`published_after` takes a date, an ISO 8601 timestamp or a relative offset such as `7d`. Don't use `query_time` for recency: it sets an upper bound and leaves newer pages out. See [Search parameters](/products/search#key-parameters).

## Next steps

* [Fact-check with citations](/recipes/fact-check-with-citations): check each claim in an answer against the pages that discuss it.
* [Research loop](/recipes/research-loop): split a broad question into several searches before you answer.
* [Tool calling](/tool-calling#ground-an-answer-without-tool-calling): let the model decide when to search instead.
* [Recipes](/recipes): every recipe on one page.


---

# Research loop: search, filter, read, extract and cite
Source: https://docs.keenable.ai/recipes/research-loop

Research a question in five steps: search broadly, filter to authoritative sources, fetch the best pages, extract the passage with a prompt, and cite each URL.

Answer a research question with a short, cited source list instead of a pile of pages. Your code searches broadly, narrows the search to sources you trust, reads only the best pages, keeps the one passage from each page that answers the question, and hands your model a numbered block to cite. Run it again with new searches when the sources leave a gap.

## Recipe prompt

Paste this into your coding agent to have it build the recipe in your project:

```text Recipe prompt theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Read https://docs.keenable.ai/recipes/research-loop.md and add a research function to this project with the official Keenable SDK for the project's language. It takes a question, runs one broad search with max_results=8, then two filtered searches at once (one with site set to the primary publisher, one with published_after="1y" and exclude_domains for forums), fetches the top 3 URLs of the filtered searches with a prompt that quotes the passage answering the question and max_chars=600, drops pages that answer NONE, and returns a numbered source block that asks the model to cite each claim as [n]. Read KEENABLE_API_KEY from the environment if it is set. Run it on one question from this project and show me the source block.
```

## What you build

| Step | Call | Setting | Why |
| - | - | - | - |
| 1. Search broadly | Search | `max_results: 8` | Shows which sites cover the question before you narrow it |
| 2. Filter toward authority | Search, 2 at once | `site`, or `published_after` with `exclude_domains` | Ranks the primary publisher and recent pages first, without forums |
| 3. Fetch the best pages | Fetch, top 3 URLs | The top results of the filtered searches, each URL once | Each page you read costs a fetch and adds to your context |
| 4. Extract the passage | Fetch | `prompt`, `max_chars: 600` | `content` holds the quoted passage, not the whole page |
| 5. Cite | Your code, then your model | A numbered block, `[n]` per claim | Every claim in the answer maps back to a URL |

## When it runs

Once per research step. A step costs one search for the broad pass, one search per filter and one fetch per page you read: 3 searches and 3 fetches in this sample. With an API key, searches and fetches share one rate limit, so the step size decides how fast you can loop.

## Pick the filters

The broad search tells you who publishes on the topic. Point the filtered searches at the sources that should settle the question:

| Filter | Use it for | Example |
| - | - | - |
| `site` | The primary publisher: a standards body, the vendor's docs, a government agency | `site: "rfc-editor.org"` for an IETF protocol |
| `exclude_domains` | Sites that repeat or discuss a source rather than publish it, such as forums and content farms | `["reddit.com", "quora.com", "medium.com"]` |
| `published_after` | Questions whose answer changes over time, such as support, prices or releases | `"1y"` for pages from the last 365 days |

See [Filter by domain](/guides/filter-by-domain) and [Filter by date](/guides/filter-by-date) for every format these filters take.

## Code

This sample runs the five steps on one question about HTTP/3. The curl and SDK tabs run with no API key. Without a key, the SDKs' `fetch` calls [`POST /v1/fetch/public`](/api-reference/fetch-post#without-a-key), which takes up to 10 URLs:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

const question =
  "How does connection migration keep an HTTP/3 (QUIC) connection alive when the client's network changes?";
const extract =
  `Question: ${question}\n` +
  "Quote the one passage from this page that answers the question, word for word. " +
  "Reply NONE if the page doesn't answer it.";

async function main() {
  const client = new Keenable(); // reads KEENABLE_API_KEY from the environment

  // 1. Search broadly to see which sites cover the question
  const broad = await client.search(question, { maxResults: 8, snippetMaxLength: 300 });
  const sites = new Set(broad.results.map((r) => r.url.split("/")[2]));
  console.log(`Broad search: ${broad.results.length} results from ${sites.size} sites`);

  // 2. Filter toward authoritative sources: the publisher of the specification,
  //    and recent pages without forums, in two searches at once
  const [spec, recent] = await Promise.all([
    client.search("QUIC connection migration specification", { site: "rfc-editor.org", maxResults: 5 }),
    client.search("HTTP/3 connection migration support in browsers and CDNs", {
      publishedAfter: "1y",
      excludeDomains: ["reddit.com", "quora.com", "medium.com"],
      maxResults: 5,
    }),
  ]);

  // 3. Fetch only the highest-value pages: the top results of both searches, each URL once
  const ranked: string[] = [];
  for (let i = 0; i < Math.max(spec.results.length, recent.results.length); i++) {
    for (const r of [spec.results[i], recent.results[i]]) {
      if (r) ranked.push(r.url);
    }
  }
  const urls = [...new Set(ranked)].slice(0, 3);
  if (urls.length === 0) {
    console.log("No pages to read: loosen the filters in step 2");
    return;
  }

  // 4. Extract the passage that answers the question, not the whole page
  const { results: pages } = await client.fetch(urls, { prompt: extract, maxChars: 600 });

  // 5. Keep the URLs: number the pages that answered, and ask the model to cite them
  const sources = [];
  for (const page of pages) {
    if (page.error) {
      console.log(`Dropped ${page.url}: ${page.error.code}`);
    } else if (page.content.trim() === "NONE") {
      console.log(`Dropped ${page.url}: no passage answers the question`);
    } else {
      sources.push(page);
    }
  }
  const blocks = sources.map((p, i) => `[${i + 1}] ${p.title} (${p.url})\n${p.content}`).join("\n\n");
  console.log(
    "\nAnswer the question using only the sources below. " +
      "Cite each claim with its source number, such as [1]. " +
      "If the sources don't answer the question, say so.\n\n" +
      `Question: ${question}\n\nSources:\n${blocks}`,
  );
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import asyncio
from itertools import zip_longest

from keenable import AsyncKeenable

QUESTION = "How does connection migration keep an HTTP/3 (QUIC) connection alive when the client's network changes?"
EXTRACT = (
    f"Question: {QUESTION}\n"
    "Quote the one passage from this page that answers the question, word for word. "
    "Reply NONE if the page doesn't answer it."
)


async def main():
    async with AsyncKeenable() as client:  # reads KEENABLE_API_KEY from the environment
        # 1. Search broadly to see which sites cover the question
        broad = await client.search(QUESTION, max_results=8, snippet_max_length=300)
        sites = {r.url.split("/")[2] for r in broad.results}
        print(f"Broad search: {len(broad.results)} results from {len(sites)} sites")

        # 2. Filter toward authoritative sources: the publisher of the specification,
        #    and recent pages without forums, in two searches at once
        spec, recent = await asyncio.gather(
            client.search("QUIC connection migration specification", site="rfc-editor.org", max_results=5),
            client.search(
                "HTTP/3 connection migration support in browsers and CDNs",
                published_after="1y",
                exclude_domains=["reddit.com", "quora.com", "medium.com"],
                max_results=5,
            ),
        )

        # 3. Fetch only the highest-value pages: the top results of both searches, each URL once
        pairs = zip_longest(spec.results, recent.results)
        ranked = [r.url for pair in pairs for r in pair if r is not None]
        urls = list(dict.fromkeys(ranked))[:3]
        if not urls:
            print("No pages to read: loosen the filters in step 2")
            return

        # 4. Extract the passage that answers the question, not the whole page
        pages = (await client.fetch(urls, prompt=EXTRACT, max_chars=600)).results

    # 5. Keep the URLs: number the pages that answered, and ask the model to cite them
    sources = []
    for page in pages:
        if page.error:
            print(f"Dropped {page.url}: {page.error.code}")
        elif page.content.strip() == "NONE":
            print(f"Dropped {page.url}: no passage answers the question")
        else:
            sources.append(page)
    blocks = "\n\n".join(f"[{n}] {p.title} ({p.url})\n{p.content}" for n, p in enumerate(sources, start=1))
    print(
        "\nAnswer the question using only the sources below. "
        "Cite each claim with its source number, such as [1]. "
        "If the sources don't answer the question, say so.\n\n"
        f"Question: {QUESTION}\n\nSources:\n{blocks}"
    )


asyncio.run(main())
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"fmt"
	"log"
	"strings"
	"sync"

	"github.com/keenableai/keenable-sdk/go"
)

const question = "How does connection migration keep an HTTP/3 (QUIC) connection alive when the client's network changes?"

const extract = "Question: " + question + "\n" +
	"Quote the one passage from this page that answers the question, word for word. " +
	"Reply NONE if the page doesn't answer it."

func main() {
	ctx := context.Background()
	client, err := keenable.New(nil) // reads KEENABLE_API_KEY from the environment
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	// 1. Search broadly to see which sites cover the question
	snippetCap := 300
	broad, err := client.Search(ctx, question, &keenable.SearchOptions{MaxResults: 8, SnippetMaxLength: &snippetCap})
	if err != nil {
		log.Fatal(err)
	}
	sites := map[string]bool{}
	for _, r := range broad.Results {
		sites[strings.Split(r.URL, "/")[2]] = true
	}
	fmt.Printf("Broad search: %d results from %d sites\n", len(broad.Results), len(sites))

	// 2. Filter toward authoritative sources: the publisher of the specification,
	//    and recent pages without forums, in two searches at once
	queries := []struct {
		query string
		opts  *keenable.SearchOptions
	}{
		{"QUIC connection migration specification", &keenable.SearchOptions{Site: "rfc-editor.org", MaxResults: 5}},
		{"HTTP/3 connection migration support in browsers and CDNs", &keenable.SearchOptions{
			PublishedAfter: "1y",
			ExcludeDomains: []string{"reddit.com", "quora.com", "medium.com"},
			MaxResults:     5,
		}},
	}
	filtered := make([]*keenable.SearchResponse, len(queries))
	errs := make([]error, len(queries))
	var wg sync.WaitGroup
	for i, q := range queries {
		wg.Add(1)
		go func() {
			defer wg.Done()
			filtered[i], errs[i] = client.Search(ctx, q.query, q.opts)
		}()
	}
	wg.Wait()
	for _, err := range errs {
		if err != nil {
			log.Fatal(err)
		}
	}

	// 3. Fetch only the highest-value pages: the top results of both searches, each URL once
	spec, recent := filtered[0].Results, filtered[1].Results
	var urls []string
	seen := map[string]bool{}
	for i := 0; i < max(len(spec), len(recent)); i++ {
		for _, results := range [][]keenable.SearchResult{spec, recent} {
			if i >= len(results) {
				continue
			}
			if url := results[i].URL; !seen[url] && len(urls) < 3 {
				seen[url] = true
				urls = append(urls, url)
			}
		}
	}
	if len(urls) == 0 {
		fmt.Println("No pages to read: loosen the filters in step 2")
		return
	}

	// 4. Extract the passage that answers the question, not the whole page
	pages, err := client.FetchWithOptions(ctx, urls, &keenable.FetchOptions{Prompt: extract, MaxChars: 600})
	if err != nil {
		log.Fatal(err)
	}

	// 5. Keep the URLs: number the pages that answered, and ask the model to cite them
	var blocks []string
	for _, page := range pages.Results {
		switch {
		case page.Error != nil:
			fmt.Printf("Dropped %s: %s\n", page.URL, page.Error.Code)
		case strings.TrimSpace(page.Content) == "NONE":
			fmt.Printf("Dropped %s: no passage answers the question\n", page.URL)
		default:
			blocks = append(blocks, fmt.Sprintf("[%d] %s (%s)\n%s", len(blocks)+1, page.Title, page.URL, page.Content))
		}
	}
	fmt.Printf("\nAnswer the question using only the sources below. "+
		"Cite each claim with its source number, such as [1]. "+
		"If the sources don't answer the question, say so.\n\n"+
		"Question: %s\n\nSources:\n%s\n", question, strings.Join(blocks, "\n\n"))
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use std::collections::HashSet;

use keenable::{Client, FetchOptions, SearchOptions};

const QUESTION: &str =
    "How does connection migration keep an HTTP/3 (QUIC) connection alive when the client's network changes?";

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // reads KEENABLE_API_KEY from the environment
    let extract = format!(
        "Question: {QUESTION}\n\
         Quote the one passage from this page that answers the question, word for word. \
         Reply NONE if the page doesn't answer it."
    );

    // 1. Search broadly to see which sites cover the question
    let broad_opts = SearchOptions {
        max_results: Some(8),
        snippet_max_length: Some(300),
        ..Default::default()
    };
    let broad = client.search_with(QUESTION, &broad_opts).await?;
    let sites: HashSet<&str> = broad
        .results
        .iter()
        .filter_map(|r| r.url.split('/').nth(2))
        .collect();
    println!(
        "Broad search: {} results from {} sites",
        broad.results.len(),
        sites.len()
    );

    // 2. Filter toward authoritative sources: the publisher of the specification,
    //    and recent pages without forums, in two searches at once
    let spec_opts = SearchOptions {
        site: Some("rfc-editor.org".into()),
        max_results: Some(5),
        ..Default::default()
    };
    let recent_opts = SearchOptions {
        published_after: Some("1y".into()),
        exclude_domains: Some(vec![
            "reddit.com".into(),
            "quora.com".into(),
            "medium.com".into(),
        ]),
        max_results: Some(5),
        ..Default::default()
    };
    let (spec, recent) = tokio::join!(
        client.search_with("QUIC connection migration specification", &spec_opts),
        client.search_with(
            "HTTP/3 connection migration support in browsers and CDNs",
            &recent_opts
        ),
    );
    let (spec, recent) = (spec?, recent?);

    // 3. Fetch only the highest-value pages: the top results of both searches, each URL once
    let mut seen = HashSet::new();
    let rounds = spec.results.len().max(recent.results.len());
    let urls: Vec<String> = (0..rounds)
        .flat_map(|i| [spec.results.get(i), recent.results.get(i)])
        .flatten()
        .map(|r| r.url.clone())
        .filter(|url| seen.insert(url.clone()))
        .take(3)
        .collect();
    if urls.is_empty() {
        println!("No pages to read: loosen the filters in step 2");
        return Ok(());
    }

    // 4. Extract the passage that answers the question, not the whole page
    let opts = FetchOptions {
        prompt: Some(extract),
        max_chars: Some(600),
        ..Default::default()
    };
    let pages = client.fetch_with(&urls, &opts).await?;

    // 5. Keep the URLs: number the pages that answered, and ask the model to cite them
    let mut blocks = Vec::new();
    for page in &pages.results {
        if let Some(error) = &page.error {
            println!(
                "Dropped {}: {}",
                page.url,
                error.code.as_deref().unwrap_or_default()
            );
        } else if page.content.trim() == "NONE" {
            println!("Dropped {}: no passage answers the question", page.url);
        } else {
            blocks.push(format!(
                "[{}] {} ({})\n{}",
                blocks.len() + 1,
                page.title,
                page.url,
                page.content
            ));
        }
    }
    println!(
        "\nAnswer the question using only the sources below. \
         Cite each claim with its source number, such as [1]. \
         If the sources don't answer the question, say so.\n\n\
         Question: {QUESTION}\n\nSources:\n{}",
        blocks.join("\n\n")
    );
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
QUESTION="How does connection migration keep an HTTP/3 (QUIC) connection alive when the client's network changes?"
# The sample runs in a subshell, so its exit cleanup never touches your shell.
(
# Each answer goes to a private temporary folder, removed on exit.
tmp=$(mktemp -d) || exit 1
trap 'rm -rf "$tmp"' EXIT

# POST a JSON body to a keyless endpoint and save the answer in $3.
# On a network or HTTP error, print the error's code and message (and how long to wait
# on a 429) and return 1: a failed search must not look like a search with no results.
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
    return 1
  fi
}
search() { post /v1/search/public "$1" "$2" || exit 1; }

# 1. Search broadly to see which sites cover the question
search "$(jq -n --arg q "$QUESTION" '{query: $q, max_results: 8, snippet_max_length: 300}')" "$tmp/broad.json"
jq -r '"Broad search: \(.results | length) results from \([.results[].url | split("/")[2]] | unique | length) sites"' "$tmp/broad.json"

# 2. Filter toward authoritative sources: the publisher of the specification,
#    and recent pages without forums
search '{"query": "QUIC connection migration specification", "site": "rfc-editor.org", "max_results": 5}' "$tmp/spec.json"
jq -r '.results[].url' "$tmp/spec.json" > "$tmp/spec.txt"
search '{"query": "HTTP/3 connection migration support in browsers and CDNs", "published_after": "1y",
         "exclude_domains": ["reddit.com", "quora.com", "medium.com"], "max_results": 5}' "$tmp/recent.json"
jq -r '.results[].url' "$tmp/recent.json" > "$tmp/recent.txt"

# 3. Fetch only the highest-value pages: the top results of both searches, each URL once
paste -d '\n' "$tmp/spec.txt" "$tmp/recent.txt" | grep . | awk '!seen[$0]++' | head -n 3 > "$tmp/urls.txt"
if [ ! -s "$tmp/urls.txt" ]; then
  echo "No pages to read: loosen the filters in step 2"
  exit 0
fi

# 4. Extract the passage that answers the question, and 5. number the pages that answered
PROMPT="Question: $QUESTION
Quote the one passage from this page that answers the question, word for word. Reply NONE if the page does not answer it."
# The API refuses a prompt over 2,000 characters for every page, so check it once here.
if [ "$(jq -rn --arg p "$PROMPT" '$p | length')" -gt 2000 ]; then
  echo "The prompt is over 2,000 characters: shorten QUESTION." >&2
  exit 1
fi
n=0
: > "$tmp/sources.txt"
while read -r url; do
  if ! post /v1/fetch/public "$(jq -n --arg url "$url" --arg p "$PROMPT" '{urls: [$url], content: {prompt: $p, max_chars: 600}}')" "$tmp/page.json"; then
    # With one URL, a page that can't be read, or is too long to run the prompt over,
    # fails the whole call. Drop that page; stop on any other error.
    if jq -ne 'input | .type == "target_error" or .param == "content.prompt"' "$tmp/page.json" > /dev/null 2>&1; then
      echo "Dropped $url"
      continue
    fi
    exit 1
  fi
  # Trim the passage, and keep the page only if it answered: not empty and not NONE.
  if jq -e '.results[0] | (.content // "" | gsub("^\\s+|\\s+$"; "")) as $c
      | .error == null and $c != "" and $c != "NONE"' "$tmp/page.json" > /dev/null; then
    n=$((n + 1))
    jq -r --arg n "$n" '.results[0] | "[\($n)] \(.title) (\(.url))\n\(.content | gsub("^\\s+|\\s+$"; ""))\n"' "$tmp/page.json" >> "$tmp/sources.txt"
  else
    echo "Dropped $url"
  fi
done < "$tmp/urls.txt"

printf '\nAnswer the question using only the sources below. Cite each claim with its source number, such as [1]. If the sources do not answer the question, say so.\n\nQuestion: %s\n\nSources:\n' "$QUESTION"
cat "$tmp/sources.txt"
)
```

The SDK samples run the two filtered searches at once and read the 3 pages in one `fetch` call. Python uses `AsyncKeenable` with `asyncio.gather`, TypeScript `Promise.all`, Go goroutines and Rust `tokio::join!`. The curl tab runs the searches one after another and fetches each page on its own.

The extraction prompt asks for the passage word for word and for `NONE` when the page doesn't answer. The code drops those pages and any page that failed, so the model sees only sources that answer the question.

## Example output

You see the broad search's reach, each page that was dropped, then the block to send to your model:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Broad search: 8 results from 7 sites
Dropped https://www.rfc-editor.org/rfc/rfc9000.html: no passage answers the question

Answer the question using only the sources below. Cite each claim with its source number, such as [1]. If the sources don't answer the question, say so.

Question: How does connection migration keep an HTTP/3 (QUIC) connection alive when the client's network changes?

Sources:
[1] rfc-editor.org/rfc/rfc9308.txt (https://www.rfc-editor.org/rfc/rfc9308.txt)
If the client's IP address changes, a QUIC endpoint can still associate packets with an existing transport connection using the Destination Connection ID field (see Section 11) in the QUIC header.

[2] FAQs (https://aws.amazon.com.cdn.amazon.com/cloudfront/faqs/)
CloudFront’s HTTP/3 implementation supports client-side connection migrations, allowing client applications to recover from poor connections with minimal interruptions.
```

## Keep the citations in the answer

Send the block to your model. Its answer cites each claim with a number, and your code adds the source list from its own list of pages, not from the model's text. An answer written from the block above looks like this:

```text Answer · written by a model from the block above theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
If the client's IP address changes, a QUIC endpoint still matches packets to the existing connection by the Destination Connection ID in the QUIC header [1]. CloudFront's HTTP/3 implementation supports client-side connection migration [2].

Sources:
[1] https://www.rfc-editor.org/rfc/rfc9308.txt
[2] https://aws.amazon.com.cdn.amazon.com/cloudfront/faqs/
```

Keep the URLs through every later step: summaries, follow-up questions and the final reply. Once a URL is dropped, nobody can check the claim. See [Ground answers with citations](/guides/ground-answers-with-citations) for how to keep a model to its sources.

## Production notes

| Situation | What happens | What to do |
| - | - | - |
| Parallel calls | With an API key, searches and fetches share one limit: 10 per second per organization. Without one, search and fetch each have their own limit of 10 per second and 1,000 per hour per IP address. | Run at most 5 calls at once. See [Parallel calls](/rate-limits#parallel-calls). |
| `429` | You went over a rate limit. The response carries `Retry-After`. | Wait that many seconds, then retry the call. A keyless hourly `429` repeats until `resets_at`: add an [API key](/api-keys). |
| `402` with an API key | `insufficient_credits`: your organization used its allowance and prepaid balance. | Stop the loop. Retrying returns `402` again. See [402 Out of funds](/errors#402). |
| A filtered search returns nothing | The filter is too narrow, such as a `site` that doesn't publish on the topic. | Loosen it, or pick another site from the broad search. |
| Every page answers `NONE` | The pages discuss the topic but not your question. | Search again with a query that describes the page you want. See [Describe the page you want](/best-practices#describe-the-page-you-want). |
| A page can't be fetched | The fetch returns an error such as `target_unreachable`. | Skip it and read the next URL from the filtered searches. |
| A page is too long for a prompt | That page's entry fails with `400` and `invalid_parameter`. | Fetch it without `prompt` and with `max_chars`, or use a more specific URL. See [Long pages](/guides/long-pages). |
| A long session | Your agent loops many times. | Send the same `session_id` on every call to group the run. See [Group an agent run with a session ID](/best-practices#group-an-agent-run-with-a-session-id). |

## Next steps

* [Fact-check with citations](/recipes/fact-check-with-citations): check each claim in the answer against its pages.
* [Fresh information with live fetch](/guides/live-fetch#find-and-read-fresh-information): read pages that changed since Keenable indexed them.
* [Historical research with Time Machine](/guides/historical-research): run the same research as of a past date.
* [Split a broad question into parallel searches](/best-practices#split-a-broad-question-into-parallel-searches): cap how many searches run at once.
* [Recipes](/recipes): every recipe on one page.
