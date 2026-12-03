<!-- Verbatim pages from https://docs.keenable.ai/llms-full.txt, fetched 2026-12-02. Pages: benchmarks, changelog, changelog/2026-11-moderation, changelog/2026-11-safe-search, choose, crawlers, faq, glossary, help, index -->

# Search API benchmarks: speed and open NEEDLE data
Source: https://docs.keenable.ai/benchmarks

Keenable's speed on the Artificial Analysis Search Index, and NEEDLE, the open benchmark we run: verticals, engines, raw data and how to re-score.

Check how fast Keenable answers on an independent board, then download the raw results of NEEDLE, the open benchmark we run, and score them yourself. To compare providers on your own queries, follow [Evaluate search APIs](/guides/evaluate-search-apis).

**Updated at:** 19 November 2026, 12:44 UTC, the newest run of NEEDLE, the open benchmark we run, in this page's snapshot. The [run index](https://keenableai.github.io/needle/data/runs.json) lists every run since.

| What | Who runs it | Where to read it |
| - | - | - |
| Answer quality and time per agent task | Artificial Analysis, an independent board | [Speed on Artificial Analysis](#speed-on-artificial-analysis) |
| Ranking and answer recall in five verticals | Keenable, as open source with public data | [NEEDLE dashboard](https://keenableai.github.io/needle/) |
| Results on your own queries | You | [Evaluate search APIs](/guides/evaluate-search-apis) |

## Speed on Artificial Analysis

On 30 November 2026, the [Artificial Analysis Search Index leaderboard](https://artificialanalysis.ai/agents/search-api?tab=leaderboard) listed 18 search API results. Each result gives the same candidate model, GPT-5.6 Luna (medium), one search API as its search tool. The Search Index is the equal-weighted mean of three benchmark scores: DeepSearchQA F1, BrowseComp accuracy and AA-Omniscience accuracy. Higher is better.

| Keenable mode | Search Index | Place by index | Time per agent task | Place by time |
| - | - | - | - | - |
| `pro` | 83 | 1st of 18, tied | 15.6 s | 4th of 18 |
| `realtime` | 82 | 3rd of 18, tied | 15.0 s | 3rd of 18 |

Places count the provider results by the values as the board displays them, in whole Search Index points and tenths of a second, so results that show the same value share a place.

With no search, the same model scores 33 and takes 24.5 s per task. Time per task is the model's own time plus the time spent in search, so it moves from day to day with the model's measured speed. The [leaderboard](https://artificialanalysis.ai/agents/search-api?tab=leaderboard) and [Keenable's page there](https://artificialanalysis.ai/agents/search-api/keenable) have the current numbers, and the [methodology](https://artificialanalysis.ai/methodology/search-api) explains how they're measured.

Artificial Analysis runs Keenable in both modes. See the [Cost table on Search](/products/search#cost) for what each mode does. At launch on 18 August 2026, it reported the fastest average search call on its board for Keenable `realtime`: 0.34 s per query. Source: [Announcing the Artificial Analysis Search Index](https://artificialanalysis.ai/articles/search-api).

## NEEDLE

We publish NEEDLE, the open benchmark we run, live against 20+ search APIs; anyone can re-score the raw results. Keenable runs NEEDLE, so check any NEEDLE number against the raw data below. The code is MIT licensed and the results data is CC BY 4.0.

Every engine in a run gets the same query text. NEEDLE scores the ranking, titles and snippets each engine returns. It doesn't fetch pages or re-rank, the judge doesn't see engine names, and every engine's evidence is capped at the same snippet length. Queries are generated fresh from public sources, so there is no fixed set to tune for. The [NEEDLE dashboard](https://keenableai.github.io/needle/) has the full comparison protocol and the current results.

### Verticals

| Vertical | Queries | Scored by | Runs | Query file | Newest run in this snapshot |
| - | - | - | - | - | - |
| Scholar | Find a specific paper from a degraded title, a full-text detail or a half-remembered description | recall\@10 and MRR, by arXiv ID, DOI or PMID match | Twice a day | `scholar.jsonl` | [2026-11-19T0927Z](https://huggingface.co/datasets/keenable-ai/needle-results/tree/main/runs/2026-11-19T0927Z) |
| News | Breaking and developing stories, new each hour from public RSS feeds and Google Trends | nDCG\@5 from an LLM judge's 0 to 4 ratings | Every hour | `fresh.jsonl` | [2026-11-19T1201Z](https://huggingface.co/datasets/keenable-ai/needle-results/tree/main/runs/2026-11-19T1201Z) |
| Finance | Company and SEC filing lookups with known answers from public registries | answer-recall\@5 and MRR\@5: is the answer in a top 5 title or snippet | Twice a day | `gold.jsonl` | [2026-11-19T0414Z](https://huggingface.co/datasets/keenable-ai/needle-results/tree/main/runs/2026-11-19T0414Z) |
| AgenticRare | Obscure, long-tail entities, sampled from public agentic search logs | nDCG\@5 from an LLM judge's 0 to 4 ratings | Twice a day | `agentic_rare.jsonl` | [2026-11-19T0534Z](https://huggingface.co/datasets/keenable-ai/needle-results/tree/main/runs/2026-11-19T0534Z) |
| Legal | A specific court opinion or section of the Code of Federal Regulations | recall\@5 and MRR\@5, by citation, docket or URL match | Twice a day | `legal.jsonl` | [2026-11-19T1244Z](https://huggingface.co/datasets/keenable-ai/needle-results/tree/main/runs/2026-11-19T1244Z) |

### Engines

On 19 November 2026, the [NEEDLE dashboard](https://keenableai.github.io/needle/), for the open benchmark we run, listed 25 engines. These are their CLI ids, which `--engines` takes, with the dashboard name where it differs: `keenable-realtime` (shown as Keenable), `perplexity`, `perplexity-fast`, `exa`, `exa-lite`, `brave-llmcontext`, `parallel` (shown as parallel-advanced), `context` (shown as context.dev), `brave`, `parallel-fast`, `you`, `linkup`, `parallel-turbo`, `tinyfish`, `deepseek`, `claude-search`, `kagi`, `octen`, `chatgpt-search`, `firecrawl`, `bing` (shown as bing/searchapi), `google` (shown as google/serper), `tavily`, `jina`, `seltz`.

A vendor with more than one mode or endpoint appears once per mode, such as `exa` and `exa-lite`. The dashboard's Keenable row is `keenable-realtime`, Keenable in `realtime` mode. The NEEDLE CLI also has `keenable`, which runs `pro` mode, and engines the dashboard doesn't show. The [NEEDLE README](https://github.com/keenableai/needle#configuration) lists each engine's API key variable.

## Public data

Everything behind a NEEDLE number is public:

| Data | What it holds | Where |
| - | - | - |
| Per-run reports | Every query and result (title, URL, snippet), judge ratings with reasoning, per-call latencies and the run's settings. Each engine's results are in `<vertical>/<engine>.json`. | [keenable-ai/needle-results](https://huggingface.co/datasets/keenable-ai/needle-results) on Hugging Face, under `runs/<run-id>/` |
| Query files | The exact queries each run sent, with gold answers where the vertical has them | The same run folder |
| Run index | Every run id, its time and the files it produced | [runs.json](https://keenableai.github.io/needle/data/runs.json) |
| Results tables | The current results as CSV, JSON, Markdown and PDF, plus monthly snapshots | [NEEDLE results page](https://keenableai.github.io/needle/results/) |
| Code | Engine clients, the judge prompt and the metric code | [keenableai/needle](https://github.com/keenableai/needle) on GitHub |

## Re-score a run

Run Keenable again on the exact queries of a published run, then compare your report with the one in the run folder. You need [uv](https://docs.astral.sh/uv/) and git.

This re-runs Keenable on the exact queries of the Legal run of 19 November 2026, 12:44 UTC:

```bash Terminal theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
git clone https://github.com/keenableai/needle.git
cd needle
uv sync
uvx --from huggingface_hub hf download keenable-ai/needle-results --repo-type dataset \
  --include "runs/2026-11-19T1244Z/*" --local-dir needle-results
uv run needle legal run --queries needle-results/runs/2026-11-19T1244Z/legal.jsonl \
  --engines keenable-realtime --out legal.json
```

You get `legal.json`, a report with recall\@5 and MRR\@5 for `keenable-realtime`, broken down by suite (case law or regulation code), query syntax and court. Compare it with the published `legal.json` in the run folder, or with `legal/keenable-realtime.json` for that engine alone. Your numbers can differ, because the live web changes between runs.

* Without `KEENABLE_API_KEY`, the CLI of NEEDLE, the open benchmark we run, calls Keenable's keyless endpoint, which allows 1,000 requests per hour per IP address. See [Rate limits](/rate-limits).
* To add other engines, pass them to `--engines` and set each engine's API key. The [NEEDLE README](https://github.com/keenableai/needle#configuration) lists the variables.
* Legal and Scholar score by ID match, so re-running them on a published query file needs no LLM key. News and AgenticRare use an LLM judge, so re-running them needs `OPENROUTER_API_KEY`. So does generating new queries for most verticals.
* To re-score without searching again, read each engine's per-query results from the run folder and apply the metric code in `src/needle/shared/metrics.py`.

## Next steps

* [Evaluate search APIs](/guides/evaluate-search-apis): build a gold set and compare providers with the same settings.
* [Search](/products/search): parameters, modes and cost.
* [Migrate to Keenable](/migrate): map another provider's parameters to Keenable's.


---

# Keenable changelog
Source: https://docs.keenable.ai/changelog

New Keenable features and changes by month, newest first: search and fetch parameters, the MCP server, SELECT, billing, and new integrations.

**December 2026**

**SDKs 0.5.0 (1 December).** The Python, TypeScript, Go and Rust SDKs move from 0.3.0 to 0.5.0 (0.4.0 was
never published). New: `identity()` [checks who an API key belongs to](/sdks#check-an-api-key),
`billing()` [reads your prices and balance](/sdks#read-prices-and-your-balance), search takes
`moderation`, search responses carry `warnings` and `usage`, fetched pages carry `usage.cost`
and `usage.balance` in US dollars, and search and fetch take a session ID (`session_id`,
`sessionId` in TypeScript, `SessionID` in Go). Fetch accepts `max_age_hours=-1` to read only
Keenable's stored copy. A search without `mode` now uses your organization's default mode
instead of sending `pro`; set `mode` to keep a fixed one. The Rust SDK needs Rust 1.85 or
newer. See [SDKs](/sdks) and each SDK's changelog.

**Limits for each kind of request.** With an API key, searches, realtime searches, fetches and
[Time Machine](/api-reference/time-machine) requests each have a per-second limit of their own,
inside your organization's limit. The search, realtime search and fetch limits equal your
organization's limit by default, so nothing changes for them until a plan or an agreement sets one
lower. Time Machine requests now count toward your organization's limit too, and keep their own
20 per second inside it. A request over its own limit doesn't count toward your organization's
limit. A `rate_limit_per_second` message names the limit you hit, such as
`3 fetch requests per second`. See [Rate limits](/rate-limits#limits-for-each-kind-of-request).

**Own prices for realtime search and Time Machine.** Your organization can have its own price
for realtime searches, Time Machine searches and Time Machine fetches, apart from pro searches
and fetches. Standard prices don't change. [`GET /v1/billing`](/api-reference/billing) lists your
realtime search price, and a Time Machine response gives the unit price it applied in
[`usage`](/api-reference/time-machine#usage).

**November 2026**

**CLI agent skills and `keenable setup skills` (30 November).** The CLI repository's
[`skills` folder](https://github.com/keenableai/keenable-cli/tree/main/skills) holds five agent
skills that teach coding agents to search and read the web with the CLI: `keenable`, a router for
any live-web task, plus `keenable-search`, `keenable-fetch`, `keenable-research` and
`keenable-docs-lookup`. They build on the skills that
[@elliottwaves-20](https://github.com/elliottwaves-20) proposed in
[keenable-cli#147](https://github.com/keenableai/keenable-cli/pull/147). Install them with
`npx skills add keenableai/keenable-cli` now. From CLI 0.12.0, `keenable setup skills`
installs them for Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, Devin and GitHub
Copilot. It lists the changes and asks first, and `--remove` deletes only the files it wrote.
The skills pre-approve only read-only commands, such as `keenable search` and `keenable fetch`.
See [Agent skills](/cli#agent-skills).

**CLI 0.12.0: client setup you can review and undo (30 November).** `keenable configure-mcp`
lists each client and file it will change, including the project `.claude/settings.local.json`
files whose allow list loses `WebSearch` and `WebFetch`, then asks `Make the changes above?`.
It prints the list with `--yes` too. `configure-mcp` and `reset` log each file they change in
`~/.keenable/changes.jsonl`, and `reset --claude-code` puts back the allow entries
`configure-mcp` removed. `configure-mcp --keep-builtin-tools` adds Keenable and leaves the
client's own web search on. `keenable config` shows `skip_setup_confirmation`, the setting
that **Proceed and don't ask again** saves, and `keenable config unset skip_setup_confirmation`
brings the question back. Three changes can break a script. `KEENABLE_YES` no longer approves
`keenable monitors delete`: pass `--yes`, after the user agrees. Inside Claude Code, a run that
changes Claude Code's own tool permissions needs `--yes` on the command line or an answer at
the prompt. `configure-mcp` exits with code `1` (`Some clients could not be configured`) when
it can't write `~/.claude/settings.json` or read or write a project settings file it listed.
See [MCP setup](/cli#mcp-setup) and [Monitors](/cli#monitors).

**Exact amounts as strings (26 November).** Every amount in US dollars, in `usage.cost`,
`usage.balance`, the Time Machine [`usage`](/api-reference/time-machine#usage) object and
[`GET /v1/billing`](/api-reference/billing), adds `amount_decimal`: the same amount as an exact
decimal string, such as `"0.004"`. Add amounts up with it: most JSON parsers read `amount` as a
binary float, and a float sum picks up rounding errors. `amount` doesn't change.

**Time Machine versions: list capture times, read with fetch (25 November).** Early Access.
[`POST /v1/time-machine/versions`](/api-reference/time-machine#list-versions) now takes one
`url` in a JSON body, in place of a list of URLs. It lists the times at which Keenable captured
that page, as `acquired_at`, newest first and with no text. It takes `collapse` to keep the newest version per
hour, day, week, month or year, and pages with `limit`, `cursor`, `has_more` and `next_cursor`.
A page with no captures in the range returns an empty list. To
[read a version](/api-reference/time-machine#read-a-version), call
`POST /v1/time-machine/fetch` with `as_of` set to its `acquired_at`. The list is free during
Early Access.

**Time Machine responses use `acquired_at` and the standard `usage` object (25 November).** Early Access.
Search, fetch and versions name the capture time `acquired_at`, as `/v1/search` does, in place
of `snapshot_at`. The deprecated `/v1/time_machine/` paths no longer add `snapshot_at`.
They name the capture time `acquired_at`, as the new paths do. Their deprecation warning names
it too. Each billed response has one [`usage`](/api-reference/time-machine#usage) object in
US dollars, with `items` (each with `sku`, `quantity` and `price`, the price of one unit) and
`total`. Fetch reports one `usage` for the whole call instead of one per page, and a fetch that bills no page has none. This is the
standard usage object that other paid endpoints will move to. `/v1/search` and `/v1/fetch`
still report their own `usage` for now.

**Your balance in US dollars on every call (24 November).** Billed search and fetch responses
add `cost` and `balance` to [`usage`](/credits#reading-usage-per-call): what the call cost and
an estimate of what your organization has left after it, both `{amount, currency}` in US
dollars. MCP tool results carry them in `_meta["keenable/usage"]`. The credit fields don't
change.

**Keyless fetch reads up to 10 URLs (24 November).** [`POST /v1/fetch/public`](/api-reference/fetch-post#without-a-key)
and the MCP server's `fetch_page_content` without a key take up to 10 URLs per call, in
place of one. Each URL counts as one request toward the keyless per-IP limits. The SDKs'
`fetch` already calls `/v1/fetch/public` when no key is set.

**Time Machine search and fetch move to `/v1/time-machine/` (24 November).** Early Access.
[`POST /v1/time-machine/search`](/api-reference/time-machine#search) takes `as_of` and
`include_domains`. [`POST /v1/time-machine/fetch`](/api-reference/time-machine#fetch) reads up
to 10 URLs per call, with a `status` per URL. Every time is an RFC 3339 timestamp with a time
zone, and results name the capture time `snapshot_at` (renamed `acquired_at` on 25 November).
Calls to the old paths keep working until 1 March 2027 and return a warning that names the new
fields.

**Time Machine versions (24 November).** Early Access.
[`POST /v1/time-machine/versions`](/api-reference/time-machine#versions) lists every version
of up to 10 pages that Keenable captured between `from` and `to`, oldest first, with each
version's text and `snapshot_at`. It returns `200` with a `status` per URL. It's free during Early
Access, and `usage` shows what a call will cost once it has a price: `cost` is \$0 for now.
Time Machine search and fetch don't change. Replaced on 25 November: versions now takes one `url`
and lists capture times with no text, newest first. See the 25 November entry above.

**`moderation` replaces `safety_mode` (23 November).** Search takes
[`moderation`](/api-reference/search#request): `moderate` or `strict` removes results that a
safety model judges unsafe, and leaving it out means no moderation. It filters exactly as
`safety_mode` did, in `pro` and `realtime` modes. `safety_mode` is deprecated and stops working
on 1 March 2027. Until then it works unchanged, but every request that sends it gets a
`deprecated_parameter` entry in a new `warnings` list, plus `Deprecation` and `Sunset` response
headers. Sending both parameters returns `400` with `invalid_parameter`. Moderation now also works
with `disable_cards`. The MCP server's `search_web_pages` takes `moderation` now. The SDKs and
the CLI (`--moderation`) take it from their next release, and the SDKs add `warnings` to the
search response. See [Moderation replaces safety_mode](/changelog/2026-11-moderation) for the
migration.

**`GET /v1/fetch` is deprecated (23 November).** `GET /v1/fetch` and `GET /v1/fetch/public`
stop working on 1 March 2027. Move to [`POST /v1/fetch`](/api-reference/fetch-post), or
`POST /v1/fetch/public` without a key, which takes the same JSON body with one URL per call. Until then, every
`GET` response carries `Deprecation: true`, a `Sunset` header and a `Link` header that points
to the replacement. The docs, samples and migration pages now use `POST`, and the `GET`
reference moved to [Fetch (GET, deprecated)](/api-reference/deprecated/fetch-get). See
[Move from GET to POST](/api-reference/fetch-post#move-from-get-to-post).

**`objective` now ranks results (22 November).** Search ranks results by `query` and
`objective` together on the [Search API](/api-reference/search#request) and the
[MCP server](/mcp-server). Retrieval still reads only `query`, and the
price doesn't change. A URL query without `exclude_domains` is fetched as is, so there is nothing to rank.

**Monitors names (20 November).** This is a breaking change to the Monitors API, with no
aliases for the old names. What a monitor finds is now called a result.
`GET /v1/monitors/{id}/pages` is now
[`GET /v1/monitors/{id}/results`](/api-reference/monitors/results). The webhook event
`monitor.hit` is now `monitor.result.found`, and `monitor.update` is now
`monitor.result.changed`. An old event name in `webhook.events` returns `400`. A webhook
with no `events` list now gets every type, results included. Before, it got no results
unless you listed them. See [Webhook payload](/api-reference/monitors-webhook-payload).
Results no longer have `score`, `favicon` or `highlights`. Monitors no longer have
`agent_run_id`, `backfill`, `memory_scope`, `estimated_cost_usd` or `cost_this_month_usd`,
and runs no longer have `usage`. The SDK method `monitors.results` (Go: `Monitors.Results`)
and the CLI command `keenable monitors results` need the next SDK and CLI release.

**Fourteen more integration pages (19 November).** Coding agents:
[oh-my-pi](/integrations/oh-my-pi) (`web/keenable`), [OpenClaude](/integrations/openclaude)
(`/search keenable`), [Gajae-Code](/integrations/gajae-code) (`providers.webSearch`),
[FrontierAgent](/integrations/frontier-agent) (`WEB_SEARCH_PROVIDER=keenable`) and
[Claude Octopus](/integrations/claude-octopus) (`OCTOPUS_RESEARCH_WEB_SEARCH=keenable`).
Research and search: [hyperresearch](/integrations/hyperresearch), [career-ops](/integrations/career-ops),
[Obscura](/integrations/obscura), [Qwen-MM-Plugins](/integrations/qwen-mm-plugins) and the
[AgentField](/integrations/agentfield) deep research example. Also [OmniRoute](/integrations/omniroute)
(`keenable-search` on its search and fetch endpoints), [npcpy](/integrations/npcpy),
[Qwen Audio Agent](/integrations/qwen-audio-agent), and one page for
[RL and eval environments](/integrations/rl-eval-environments) (SkillOpt and Halo). Halo needs an
API key; the others work without one. genoffice, OpenFilm, trueforge, Raven, Coral and weft set
Keenable up in their own settings or catalogs and are listed under
[Also works with](/integrations#also-works-with).

**Four more integration pages and a directories page (19 November).** Setup pages for
[LazyLLM](/integrations/lazyllm) (`KeenableSearch`), [Spider](/integrations/spider)
(`KeenableProvider`, the `search_keenable` feature), [PipesHub](/integrations/pipeshub)
(web search provider, 1.1.0 and later) and [Cerebras](/integrations/cerebras) (the Keenable
SDK with Cerebras Inference). LazyLLM and Spider have Keenable on their main branches, ahead
of their next releases. [MCP registries and directories](/integrations/directories) lists
every catalog that carries Keenable, with the install command for each.

**Five new integration pages (19 November).** Setup pages for [AG2](/integrations/ag2)
(`KeenableSearchToolkit`, AG2 1.2.2 and later), [OctoTools](/integrations/octotools)
(`Keenable_Search_Tool`), [ToolUniverse](/integrations/tooluniverse) (`backend="keenable"`,
1.5.9 and later), [tgpt](/integrations/tgpt) (`SEARCH_PROVIDER=keenable`, 2.16.0 and later)
and [mcporter](/integrations/mcporter) (a `keenable` entry in `mcporter.json`). All five work
without an API key. DeepChat, DB-GPT and LocalAI set Keenable up in their own settings and
are listed under [Also works with](/integrations#also-works-with).

**Page monitors, 10-minute schedules and structured outputs (18 November).**
A monitor can watch one page for changes: create it with `"type": "page"` and
`page: {url, watch_for, sensitivity}` (`watchFor` in the TypeScript SDK), for example on a competitor's pricing page. Its first
run records the page as a baseline. Each later run fills the run's `changes`, a change worth
telling sends `monitor.page.changed`, and `GET /v1/monitors/{id}/versions` lists the page's history.
Page monitors are being rolled out to organizations. Schedules can run every 10 minutes, by
interval or cron, and resuming a paused monitor no longer starts a catch-up run.
`output_schema` takes a documented subset of JSON Schema, checked when you send it, and a
run's `output` adds `fresh` and `error`. See [Monitors](/products/monitors).
**Webhooks for MCP monitors (18 November).** `create_monitor` takes an optional `webhookUrl`, a
public HTTPS address that gets each new result as a signed webhook. The response returns the
signing secret once, as `webhookSecret`. See [Monitors tools](/mcp-server#monitors-tools). In the
[Monitors API](/api-reference/monitors/update), an update that adds a webhook to a monitor that had
none now returns `webhook.secret` once. Before, it returned none, so that webhook couldn't be verified.

**Four Monitors tools over MCP (18 November).** With a key or a sign-in, the
[MCP server](/mcp-server#monitors-tools) lists `create_monitor`, `list_monitors`,
`get_monitor_results` and `delete_monitor`. `get_monitor_results` replaces `whats_new` and
`monitor_pages`: it returns the results this reader hasn't seen yet, and with `includeSeen`
and a `monitorId` it returns one monitor's results, read or not. A page holds up to 50
results, where `monitor_pages` held up to 100: follow `nextCursor` for more. The server no longer lists
`get_monitor`, `update_monitor`, `trigger_monitor` or `get_run`. Those actions stay in the
[Monitors API](/api-reference/monitors/create), the SDKs and the CLI. A client that calls an
old tool name still gets an answer. If a scheduled task calls `whats_new`, change it to
`get_monitor_results`. See [Four Monitors tools over MCP](/changelog/2026-11-mcp-monitors-tools)
for the old-to-new tool map and a test call.

**Monitors (17 November).** A monitor watches the web for new pages about a topic, written
in plain words. You get each new page as a signed `monitor.hit` webhook minutes after it's
crawled, in runs on a cron, interval or one-time schedule, or by polling
`GET /v1/monitors/{id}/pages`. Create one with `POST https://api.keenable.ai/v1/monitors`
and an API key. Monitors is free for now, with up to 100 active monitors per organization.
With a key or a sign-in, the [MCP server](/mcp-server#monitors-tools) adds tools such as
`whats_new` and `create_monitor`. Five new error codes cover it: `monitors_not_enabled`,
`monitor_limit_reached`, `monitor_option_not_supported`, `idempotency_conflict` and
`monitors_unavailable`. See [Monitors](/products/monitors).

**A Rust SDK.** `cargo add keenable` installs the official Rust client. It has the same
surface as the Python, TypeScript and Go SDKs: keyless search and fetch, every search filter
and fetch option, `to_context()`, tool definitions with `run_tool_call`, and typed errors.
It is async, runs on Tokio and needs Rust 1.80 or newer. See [SDKs](/sdks).

**Exclude a whole suffix, such as `.gov`.** `exclude_domains` accepts a public suffix written
with a leading dot, `.gov` or `.co.uk`, and leaves out every host under it. `*.gov` means the
same. A bare `gov` and a wildcard on a host, `*.un.org`, still return `400` with
`invalid_filter`. A suffix counts as one of the 1,000 entries. See
[Exclude domains](/api-reference/search#exclude-domains).

**An email before your balance runs out.** When your organization has used 80% of its
monthly free allowance, so that what it has left falls to 20% of the allowance, Keenable
emails its admins once per billing period with what's left and the reset date.
Organizations with auto top-up on get it only once auto top-up hits its monthly limit.
See [Low-credit email](/credits#low-credit-email).

**Plainer per-second rate-limit errors.** The `rate_limit_per_second` error now says to
wait until the time the limit resets, then retry, and links the console page where you
can raise the limit, instead of listing top-up terms. See [Rate limits](/rate-limits).

**CLI: your saved key stays with the API it was saved for.** The CLI sends a saved API key
only to the base URL that `keenable login` saved it for. With `KEENABLE_API_URL` pointing
somewhere else, search and fetch stop with exit code `1` instead of sending the key there.
Pass `KEENABLE_API_KEY` or `--api-key`, or run `keenable login` with the variable set. The
CLI also follows redirects only within the same host, reads the key from stdin with
`keenable login --api-key -`, and removes terminal control characters from page text in
`-p` output. See [Saved keys and other base URLs](/cli#saved-keys-and-other-base-urls).

**Safe search for pro and realtime search.** Search takes `safety_mode`: `off` (the default),
`moderate` or `strict`. With `moderate` or `strict`, results that a safety model judges
unsafe at that level are removed, and `strict` removes more. Removed results are not
replaced, so a query can return fewer results, or none. `safety_mode` works only with
`mode` set to `pro` or `realtime`. In another mode, with `disable_cards`, for a URL query, on
Time Machine search, or with any other value, the request returns `400` with
`invalid_parameter`. See [Safe search](/changelog/2026-11-safe-search) for a sample request
and each error, and the [Search request](/api-reference/search#request).

**See your credits left on every call.** The `usage` object on `/v1/search` and
`/v1/fetch`, and `_meta["keenable/usage"]` on MCP tool calls, has a new field,
`credits_remaining`: your organization's free allowance and purchased credits left after
the call. Watch it to see the allowance running out before calls fail with `402`. See
[Credits](/credits#reading-usage-per-call).

**MCP: shorter fetches by default, and the rate limit in the instructions.** The MCP
server's `fetch_page_content` returns at most 20,000 characters when you don't set
`max_chars`, down from 50,000, so a long page no longer floods an agent's context. The
`Truncated:` line gives the full length; raise `max_chars` or use `prompt` for more.
The server's instructions now state the rate limit, tell agents to send at most 5 calls
at once and to wait out a rate-limit error's retry time, and describe the less obvious
options (`max_chars`, `live`, `snippet_max_length`, `max_results`, `output_format`,
`session_id`). See [MCP server](/mcp-server).

**CLI 0.5.1: an exit code for each kind of failure.** `keenable search` and `keenable fetch`
exit with `3` for authentication, `4` when rate limited, `5` when out of credits, `6`
when the page or site failed, `7` on a network failure, `8` for an invalid request and
`9` for a server error worth retrying, instead of `1` for all of them. In YAML mode, a failure also prints a one-line summary
to stderr. Scripts that only check for a nonzero code keep working. With `-p`, the CLI
shows your credits left. See [CLI exit codes](/cli#exit-codes).

**Leave sites out of search.** Search takes `exclude_domains`, a list of up to 1,000
host names such as `["pinterest.com", "quora.com"]`. Results from those hosts and their
subdomains never come back, so fewer than `max_results` can return. An entry that isn't
a host, such as a path or a wildcard, returns `400` with `invalid_filter` and names the
entry. The MCP server's `search_web_pages` tool takes the same parameter. See
[Exclude domains](/api-reference/search#exclude-domains).

**Search and fetch refuse parameters they would misread.** A parameter you send now
either takes effect or the request fails with `400`. Fetch returns `unknown_parameter`
for a parameter it doesn't know, as search does, instead of ignoring it. `live` takes
only `true` or `false`, and `max_results` and `max_chars` take only integers in their documented
range, sent as a number or a string of digits, so `live=1` and `"max_results": true` fail instead
of being read as something else. When
an unknown name is close to a supported one, such as `count` for `max_results` or `q`
for `query`, the message asks `Did you mean` and the new `did_you_mean` field maps it
to the parameter to use. A `POST` body that isn't JSON now says so instead of
reporting `"query" is required`. If your client sends extra parameters to fetch, or
`live=1`, update it. See [400 Invalid request parameters](/errors#400-invalid-request).

**Untitled results get a title from the URL.** A search result whose page has no title
used to come back as `Untitled`. Its `title` is now built from the URL's host and path,
such as `api.github.com/repos/vercel/next.js/releases/latest`, so your model can tell
such results apart. The MCP fetch tools label an untitled page the same way. See
[Search](/api-reference/search).

**Fetch dates match search.** Fetch now returns `published_at` as an ISO 8601 timestamp
in UTC, such as `2026-10-30T00:00:00Z`, the same format as search results, instead of
Unix seconds. This covers `/v1/fetch`, the public, x402 and ZeroClick endpoints, and the
MCP server's fetch tools. The SDKs ignored the number, so they now return the date.
Code that parsed the number should accept the string. See [Fetch](/api-reference/fetch-post).

**CLI 0.3.0: session IDs, fetch dates and clearer errors.** `keenable search` and
`keenable fetch` take `--session-id` to group the calls of one agent run. Fetch output
shows `published_at` and `acquired_at` as RFC 3339 timestamps in UTC, like search, and
adds `truncated: true` when the content hits the `--max-chars` cap. Errors carry the
API's request ID and a hint with the next step, plus `type`, `code`, `fix` and
`docs_url` when the API sends them. `KEENABLE_API_URL` sends API calls to another base
URL, such as a local gateway. See [Session IDs](/cli#session-ids),
[Truncated content](/cli#truncated-content), [Errors](/cli#errors) and
[API base URL](/cli#api-base-url).

**CLI 0.3.0 on corporate networks.** The CLI trusts your operating system's certificate
store, so a company root CA installed on the machine works without setup. It also reads
`SSL_CERT_FILE` and `SSL_CERT_DIR`, sends requests through `HTTPS_PROXY` and reaches
hosts in `NO_PROXY` directly. Add `-v` (`--verbose`) to see the proxy and certificates
in use. See [Proxies and corporate networks](/cli#proxies-and-corporate-networks). To
upgrade, run `keenable update`, or `brew upgrade keenable-cli` for a Homebrew install.

**MCP server: clearer errors and server info.** Tool errors now say how to fix the
call: a bad `mode` names `pro` and `realtime`, an unknown tool lists the available tools,
an internal error carries the request id, and an invalid API key on `/mcp` says to check
it or drop it to search without a key. The date filters' descriptions now mention that
they take ISO timestamps and relative offsets such as `7d`, and `initialize` returns a
title, description, website and icon for client UIs. See [MCP server](/mcp-server#server-info).

**Search without cards.** For some queries, such as prices, exchange rates or facts
about a company, search returns a card: a result that Keenable writes itself, at
`https://cards.keenable.ai/w/<id>`. Send `disable_cards: true` to get ordinary web pages
in their place. `disable_cards` works in `pro` and `realtime` modes, on the
[Search API](/api-reference/search) and the [MCP server](/mcp-server).

**October 2026**

**Pay per request with x402.** Search and fetch can now be bought one call at a time,
with no account and no API key. `/v1/x402/search` and `/v1/x402/fetch` answer `402` with
an [x402](https://www.x402.org) offer. The client pays \$0.01 in USDC on Base, retries,
and gets the result with an on-chain receipt. Any standard x402 client works. See
[Pay per request](/pay-per-request).

**Auto top-up.** Keenable can now refill purchased credits automatically. Set a threshold, an
amount and a monthly limit under Billing in the console, and Keenable charges your saved
card whenever your balance falls below the threshold. If the card is declined, Keenable
turns auto top-up off and emails you, and doesn't retry the charge. See [Auto top-up](/auto-top-up).

**Built into Hermes Agent.** Keenable ships in [Hermes Agent](/integrations/hermes-agent)
as a bundled web backend for `web_search` and `web_extract`, with no plugin and no key.
Run `hermes config set web.backend keenable` to select it. You no longer need the
standalone `hermes-keenable-web` plugin.

**Versioning and deprecation policy.** A new policy sets out what can change within `/v1`,
what counts as a breaking change, and at least 90 days' notice by changelog and email before anything you
rely on stops working. See [Versioning and deprecation](/versioning).

**In the Plugin marketplace in Antigravity.** Keenable is one of the launch plugins in
Google Antigravity's new marketplace: install it from **Customizations → Marketplace**
for web search and page fetch, with no key. See
[Google Antigravity](/integrations/antigravity).

**September 2026**

**Keenable on Baseten.** Web search and page fetch run as
[server-side tools](/integrations/baseten) on Baseten Model APIs. Name the two tools in a
chat request and the model searches and reads pages inside Baseten's inference loop. You
don't need an MCP client or a Keenable key, because Baseten meters the calls onto your
Baseten invoice.

**Keenable SELECT in both directories.** The [SELECT](/select) server is now a listed
connector in Claude (Settings → Connectors → **Keenable SELECT**) and a published plugin in
OpenAI's Plugins Directory, shared by ChatGPT and Codex. Both sign you in with your
Keenable account, so there's nothing to paste. The custom-connector and developer-mode routes keep
working for accounts the listings have not reached yet.

**August 2026**

**Point-in-time search.** The `query_time` parameter is now documented on both the
[MCP tool](/mcp-server#point-in-time-search) and the [Search API](/api-reference/search): search the
index as it stood at an instant, and have relative date filters resolve against that
instant rather than now.

**Two more search parameters.** `max_results` caps how many results come back (1–50),
and `snippet_max_length` caps the snippet per result. Both are documented on the
[MCP server](/mcp-server) and [Search API](/api-reference/search) pages.

**Integrations directory.** A [catalog](/integrations) of the frameworks, agents and
editors Keenable plugs into, with one-click installs where the client supports them.
Added this month: Claude, Convex, OpenCode, Pipecat, the Vercel AI SDK tool package,
Lightpanda, LibreChat, and a listing in the OpenAI Plugins Directory.

**Keyless endpoints, written down.** `/v1/search/public` and `/v1/fetch/public` are
documented in the [API reference](/api-reference). Use them to evaluate the API
without an account. Use an API key in production.

**Credits, on their own page.** The monthly credit allowance and the per-SKU pricing
model moved out of Rate limits into [Credits](/credits).

**July 2026**

**Prompt-driven extraction.** The [Fetch endpoint](/api-reference/deprecated/fetch-get) accepts a
`prompt`, and returns what an LLM read out of the page for that instruction instead of
the whole page.

**Usage and overrides over MCP.** Every authenticated tool call now reports its cost
under `_meta["keenable/usage"]` ([reading usage per call](/credits#reading-usage-per-call)),
and an integrator can pin the search mode with `_meta["keenable/overrides"]`
([operator overrides](/mcp-server#operator-overrides-request-_meta)).

**Date-only cutoffs cover the whole day.** A bare `YYYY-MM-DD` on `acquired_before` /
`published_before` now resolves to `23:59:59.999` on that date, so pages from the named
day are kept at either end of a window. Pass a timestamp to cut at an exact instant.

**June 2026**

**Live fetching on the Fetch API.** The [Fetch endpoint](/api-reference/deprecated/fetch-get) now
accepts a `live` parameter to retrieve a page in real time instead of serving the
cached copy. Use it when freshness matters more than latency.

**Published rate limits.** Request limits are now documented: 10 requests/second per
organization for authenticated API keys, and a 1,000 requests/hour quota for
unauthenticated use. See [Rate limits](/rate-limits).

**One-click MCP install.** Added one-click install buttons for Cursor and VS Code
(including VS Code Insiders) so you can add Keenable to your editor without editing
config by hand. See [MCP server](/mcp-server).

**May 2026**

**Unauthenticated access.** The [CLI](/cli) and [MCP server](/mcp-server) now answer
requests without an API key, on a shared public tier, so you can evaluate them before
creating an account. See [Authentication](/authentication).

**Authentication and rate-limit guides.** New [Authentication](/authentication) and
[Rate limits](/rate-limits) pages cover the device-code login flow, API keys, and the
unauthenticated vs. authenticated tiers.

**April 2026**

**Keenable API launch.** The initial public release of the Keenable platform for AI
agents: the [Search API](/api-reference/search) (`/v1/search`), the
[Fetch API](/api-reference/fetch-post) (`/v1/fetch`), the [CLI](/cli), and the
[MCP server](/mcp-server), with one API key across all of them.


---

# Moderation replaces safety_mode on search
Source: https://docs.keenable.ai/changelog/2026-11-moderation

Released 23 November 2026: send moderation moderate or strict to remove unsafe results. safety_mode is deprecated and stops working on 1 March 2027.

Released 23 November 2026. Search takes `moderation` to remove unsafe results before they reach your agent. It filters exactly as [`safety_mode`](/changelog/2026-11-safe-search) did, which it replaces. `safety_mode` keeps working until 1 March 2027, and every request that sends it now gets a warning.

If your code sends `safety_mode`, switch to `moderation` before 1 March 2027. From that day, any request that sends `safety_mode` fails with `400`.

## What changed

| Before | From 23 November | What to do |
| - | - | - |
| `"safety_mode": "moderate"` | `"moderation": "moderate"` | Rename the parameter. |
| `"safety_mode": "strict"` | `"moderation": "strict"` | Rename the parameter. |
| `"safety_mode": "off"` | Leave `moderation` out | Remove the parameter. `"moderation": "off"` returns `400`. |
| No moderation | No moderation | Nothing. |

`moderation` takes `moderate` or `strict`. Leave it out, or send `null` or an empty string, for no moderation. It works where `safety_mode` worked: with `mode` set to `pro` (the default) or `realtime`, on a text query, and not on Time Machine search. Results that a safety model judges unsafe are removed and not replaced, so a query can return fewer than `max_results` results, or none. Moderation and `safety_mode` now also work with `disable_cards`.

## Search with moderation

This request searches without an API key and removes results judged unsafe at the moderate level:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "best beginner snowboard tricks",
    "moderation": "moderate",
    "max_results": 5
  }'
```

You get the usual search response, with up to 5 results. With an API key, send the same body to `https://api.keenable.ai/v1/search` with an `X-API-Key` header instead of `X-Keenable-Title`.

The MCP server's `search_web_pages` tool takes `moderation` too. See [MCP server](/mcp-server#search_web_pages). The SDKs (`moderation` in Python, TypeScript and Rust, `Moderation` in Go) and the CLI (`--moderation`) take it from their next release.

## Warnings for safety_mode

A request that sends `safety_mode`, with any value, still runs as before. The `200` response adds a `warnings` list to the body:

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

It also adds two headers: `Deprecation: @1795392000`, the date the parameter was deprecated as an RFC 9745 date, and `Sunset: Mon, 01 Mar 2027 00:00:00 GMT`, the date it stops working. To find the requests you still have to change, log `warnings` or these headers. See [Deprecation warnings](/api-reference/search#deprecation-warnings).

Time Machine search doesn't take `moderation`, and `safety_mode` there is unchanged until 1 March 2027. See [Time Machine search](/api-reference/time-machine).

## Requests that fail

A request with `moderation` fails with `400`, code `invalid_parameter` and `param` set to `moderation`, in these cases:

| Request | `message` | Fix |
| - | - | - |
| A non-empty `moderation` and `safety_mode` together | `"moderation": replaces "safety_mode"; send only "moderation"` | Remove `safety_mode`. An empty `moderation` counts as not sent. |
| A value other than `moderate` or `strict`, such as `off` | `"moderation": is not a supported moderation level; use "moderate" or "strict", or leave it out for no moderation` | Send `moderate` or `strict`, or leave `moderation` out. |
| `mode` set to another mode | `"moderation": is only supported in "pro" and "realtime" modes` | Set `mode` to `pro` or `realtime`. |
| A query that is a URL, with no `exclude_domains` | `"moderation": is not supported when the query is a URL: the page is fetched as is, not filtered` | Send a text query, or read the page with [Fetch](/products/fetch). |

A value that differs from a supported one only in case or spaces, such as `"Strict"`, gets a message that asks `did you mean "strict"?`.

If you send `safesearch`, `safe_search`, `safe` or `safety` instead, the API returns `unknown_parameter`, and `did_you_mean` maps the name to `moderation`. See [400 Invalid request parameters](/errors#400-invalid-request).

## From 1 March 2027

`safety_mode` is removed. Any request that sends it, whatever its value and on any search endpoint, including Time Machine search and the MCP server, fails with `400`, code `invalid_parameter`, `param` set to `safety_mode`, and `"safety_mode": was removed on 2027-03-01; send "moderation" instead ("moderate" or "strict", or leave it out for no moderation)`. Send `moderation` instead, or leave both out for no moderation.

## Related

* [Search API reference](/api-reference/search#request): the `moderation` field and every other request field.
* [Versioning and deprecation](/versioning): how long a deprecated parameter keeps working.
* [Changelog](/changelog): every change, newest first.


---

# Safe search for pro and realtime search
Source: https://docs.keenable.ai/changelog/2026-11-safe-search

Released November 2026: send safety_mode moderate or strict on a pro or realtime search to remove results a safety model judges unsafe.

Released November 2026. Search takes `safety_mode` to remove unsafe results before they reach your agent. Send `moderate` or `strict`, and results that a safety model judges unsafe at that level don't come back. Use it when your agent shows results to people, for example in a consumer chat app.

> [!WARNING]
>
> `safety_mode` is deprecated and stops working on 1 March 2027. Send `moderation` instead: `moderate` and `strict` filter the same way, and you leave it out for no moderation. A request with `safety_mode` now gets a `deprecated_parameter` warning. `safety_mode` now also works with `disable_cards`, so the `disable_cards` error below no longer occurs. See [Moderation replaces safety_mode](/changelog/2026-11-moderation).

## Values

| `safety_mode` | What comes back |
| - | - |
| `off` | Every result. This is the default when you leave `safety_mode` out. |
| `moderate` | Results without the ones judged unsafe at the moderate level. |
| `strict` | Results without the ones judged unsafe at the strict level. `strict` removes more than `moderate`. |

Removed results aren't replaced. A query can return fewer than `max_results` results, or none.

## Search with safe search

This request searches without an API key and removes results judged unsafe at the moderate level. It leaves `mode` out, so the search runs in `pro`, the default:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{
    "query": "best beginner snowboard tricks",
    "safety_mode": "moderate",
    "max_results": 5
  }'
```

You get the usual search response, with up to 5 results. With an API key, send the same body to `https://api.keenable.ai/v1/search` with an `X-API-Key` header instead of `X-Keenable-Title`.

The SDKs, the CLI and the MCP server's `search_web_pages` tool don't take `safety_mode` yet. Call the [Search API](/api-reference/search#request) over HTTP to use it.

## Requests that fail

`safety_mode` set to `moderate` or `strict` works only on an ordinary `pro` or `realtime` search. Otherwise the request returns `400` with the code `invalid_parameter` and `param` set to `safety_mode`. The most common cases are below; the [`safety_mode` field](/api-reference/search#request) lists every one:

| Request | `message` | Fix |
| - | - | - |
| `mode` set to another mode | `"safety_mode": is only supported in "pro" and "realtime" modes` | Set `mode` to `pro` or `realtime`. |
| `disable_cards: true` in the same request | `"safety_mode": cannot be combined with disable_cards` | Drop one of the two. |
| A query that is a URL, with no `exclude_domains` | `"safety_mode": is not supported when the query is a URL: the page is fetched as is, not filtered` | Send a text query, or read the page with [Fetch](/products/fetch). |
| A value other than `off`, `moderate` or `strict` | `"safety_mode": is not a supported safety mode; use "off", "moderate" or "strict"` | Send one of the three values, in lowercase. |

`safety_mode: "off"` never fails. A value that differs from a supported one only in case or spaces, such as `"Strict"`, gets a message that asks `did you mean "strict"?`.

The failed request returns a body like this excerpt:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "error": "Invalid parameter",
  "type": "invalid_request_error",
  "code": "invalid_parameter",
  "message": "\"safety_mode\": cannot be combined with disable_cards",
  "fix": "Correct the \"safety_mode\" parameter (cannot be combined with disable_cards) and retry.",
  "docs_url": "https://docs.keenable.ai/errors#invalid-parameter",
  "retryable": false,
  "param": "safety_mode"
}
```

If you send `safesearch` or `safe_search` instead, the API returns `unknown_parameter`, and `did_you_mean` maps the name to `safety_mode`. See [400 Invalid request parameters](/errors#400-invalid-request).

## Related

* [Search](/products/search): every search parameter, with examples.
* [Search API reference](/api-reference/search#request): the request and response fields.
* [Changelog](/changelog): every change, newest first.


---

# Choose a Keenable product for your job
Source: https://docs.keenable.ai/choose

Pick Search, Fetch, SELECT, Monitors or pay per request by the job your agent has to do: what each returns, the access it needs and its price.

Pick a Keenable product by the job your agent has to do. Search and Fetch work with no account or API key, so you can try them first and add a key later.

## Products by job

| Product | Use it to | You get | Access | Price | Connect with |
| - | - | - | - | - | - |
| [Search](/products/search) | Find pages about a topic | Ranked pages, each with its title, URL and an excerpt of its text | No API key needed. An API key lifts the hourly cap. | Free without an API key. With a key, 100,000 free requests a month, then \$4 per 1,000. | SDKs, MCP (`search_web_pages`), CLI, agent skill, REST |
| [Fetch](/products/fetch) | Read a known URL | The page as clean markdown, or only the part a `prompt` asks for | No API key needed. An API key lifts the hourly cap. | Free without an API key. With a key, 100,000 free requests a month, then \$4 per 1,000. | SDKs, MCP (`fetch_page_content`), CLI, REST |
| [SELECT](/select) | Query structured web data | A table: one read-only SQL `SELECT` over live search results, in seconds to minutes | A free Keenable account, or x402 or ZeroClick with no account | \$0.10 per SELECT query that succeeds, with an account, over x402 or through ZeroClick. | SELECT MCP server, x402 |
| [Monitors](/products/monitors) | Get new pages about a topic as they appear | Each new page about a topic, in your agent, at a webhook, in scheduled runs or by polling | An API key. No keyless tier. | Free for now. Up to 100 active monitors per organization. | SDKs, MCP (`get_monitor_results`), CLI, REST |
| [Pay per request (x402)](/pay-per-request) | Pay per call without an account | The same responses as `/v1/search` and `/v1/fetch`, and SELECT tables | No account or API key. A wallet with USDC on Base. | \$0.01 per search or fetch, \$0.10 per SELECT query, in USDC on Base | REST (`/v1/x402/*`) |

The prices with an API key are standard rates, and your organization can have its own. See [Pricing](/pricing) for every way to pay and [Rate limits](/rate-limits) for the limits with and without a key.

## Try Search and Fetch from a terminal

These commands use the [CLI](/cli) with no login. The first finds pages about a topic. The second reads one known page and returns only the part the prompt asks for:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable search "open-weights LLM releases this month" --max-results 3 -p
keenable fetch https://docs.keenable.ai/pricing --prompt "List the ways to pay and their prices" -p
```

The search prints 3 ranked results with titles, URLs and excerpts. The fetch prints the answer to the prompt, taken from that page.

## Combine products

Most agents use Search and Fetch together:

1. Search for the topic. The excerpts often answer the question.
2. Fetch the pages the agent cites, so the answer rests on the full text.

Move to the other products when the job changes:

| If your agent | Add |
| - | - |
| Runs the same search again and again to catch news | [Monitors](/products/monitors), which keeps each new page about the topic for you |
| Reads many pages to fill in one table | [SELECT](/select), which searches, fetches and extracts fields in one query |
| Has a wallet but no Keenable account | [Pay per request](/pay-per-request), which pays for each call in USDC |
| Must not see anything published after a past date, as in a backtest | [Time Machine](/api-reference/time-machine), which searches and reads the web as Keenable captured it at that date |

To learn how to run Search well, see [Best practices](/best-practices).

## Time Machine

[Time Machine](/api-reference/time-machine) searches and reads the web as Keenable captured it at a past moment, given by `as_of`, so nothing published later can appear. It's in Early Access: it needs an API key, and Keenable turns it on for each organization on request. At standard prices, a search costs \$4 per 1,000 and a page read costs \$4 per 1,000 pages. Listing the stored versions of a page costs \$0. Call it over REST: the SDKs, the CLI and the MCP server don't offer it yet. To start, see [Historical research](/guides/historical-research).

## Choose how to connect

Every way to connect calls the same API, at the same price. With an API key, they all share your organization's [rate limit](/rate-limits). Without a key, the MCP server has its own per-IP pool, which every tool shares, while keyless search and fetch over HTTP each have their own.

| Connect with | Use it when | What you get |
| - | - | - |
| [MCP server](/mcp-server) | An agent in an MCP client, such as Claude Code, Cursor or Codex, needs the web while it works | The tools `search_web_pages`, `fetch_page_content` and `get_billing`, plus the Monitors tools with an API key or sign-in. No code to write. |
| [SDKs](/sdks) | You're writing an application or an agent in Python, TypeScript, Go or Rust | Search, fetch and Monitors as typed methods, with retries and typed errors built in |
| [CLI](/cli) | You work in a terminal, write shell scripts, or run an agent that has a shell but no MCP client | `keenable search`, `keenable fetch` and `keenable monitors`, with YAML output for agents and `-p` for people. `keenable configure-mcp` also sets up your MCP clients. |
| [REST](/api-reference) | Your language has no SDK, or you need an endpoint the SDKs don't wrap, such as Time Machine or pay per request | Plain HTTP with JSON bodies, from any language |

## Next steps

To connect a product, copy a setup prompt from the [Quickstart](/) into your coding agent, or follow its steps yourself. To make Keenable the only web search your agent uses, see [Make Keenable the default web tool](/default-web-tool).


---

# Keenable crawlers
Source: https://docs.keenable.ai/crawlers

The KeenableBot and Keenable-User user agents, the published IP lists to verify them, and the robots.txt rules to allow or block KeenableBot.

If you run a website, this page tells you how to recognize requests from Keenable in your logs, check that they are real, and allow or block them.

Keenable.ai, Inc. identifies its requests with two user-agent tokens. Both point to the public crawler page at [keenable.ai/bot ↗](https://keenable.ai/bot), which is the reference for site owners.

## User agents

| Token | What it is used for |
| - | - |
| `KeenableBot` | Crawling. KeenableBot collects publicly available pages to build and maintain the Keenable search index. It also fetches your `robots.txt`. |
| `Keenable-User` | A request made on behalf of a person, or an agent acting for one, who asked for a specific page. For example, a [Fetch](/products/fetch) call that reads the page live. Keenable-User does not crawl the web automatically. |

KeenableBot sends this `User-Agent` header:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; KeenableBot/1.0; +https://keenable.ai/bot)
```

Keenable-User sends this `User-Agent` header:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Keenable-User/1.0; +https://keenable.ai/bot)
```

Match on the token, `KeenableBot` or `Keenable-User`, not on the full string.

## Verify a request

Anyone can copy a user-agent header, so check the source address as well. Requests that carry a Keenable token come from a fixed set of IP addresses. Keenable publishes one list per token as JSON, in the same format as Googlebot's list:

| Token | IP list |
| - | - |
| `KeenableBot` | `https://app.keenable.ai/bot/keenablebot.json` |
| `Keenable-User` | `https://app.keenable.ai/bot/keenable-user.json` |

This command downloads the list for Keenable-User:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -s https://app.keenable.ai/bot/keenable-user.json
```

You get a `creationTime` and a `prefixes` array. Each entry holds one `ipv4Prefix` in CIDR notation:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "creationTime": "2026-10-09T12:04:36.000000",
  "prefixes": [
    {
      "ipv4Prefix": "34.31.116.125/32"
    },
    {
      "ipv4Prefix": "34.31.229.240/32"
    }
  ]
}
```

The output above is trimmed. If a request names a Keenable token and its source address is not in that token's list, the request is not from Keenable. Download the lists again on a schedule, because the addresses can change.

> [!NOTE]
>
> Keenable requests don't carry HTTP Message Signatures (Web Bot Auth) yet, so verify by IP address. Each token already has a key directory, at `https://keenablebot.keenable.ai/.well-known/http-message-signatures-directory` and `https://keenable-user.keenable.ai/.well-known/http-message-signatures-directory`.

## Allow or block KeenableBot

KeenableBot follows the Robots Exclusion Protocol (RFC 9309). Use the `KeenableBot` token in your `robots.txt`. The match is not case-sensitive. If a group names `KeenableBot`, KeenableBot uses that group and ignores the `User-agent: *` group.

This rule blocks KeenableBot from your whole site:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
User-agent: KeenableBot
Disallow: /
```

Keenable stops indexing your site, so your pages no longer appear in Keenable search results.

This rule keeps KeenableBot out of one directory and allows the rest:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
User-agent: KeenableBot
Disallow: /private/
```

To allow KeenableBot on a site that blocks other crawlers, add a `KeenableBot` group with `Allow: /`.

A new rule takes effect after KeenableBot next fetches your `robots.txt`.

## Block at your server or firewall

To refuse either agent at your web server, firewall or CDN, match the token in the `User-Agent` header, the addresses in that token's IP list, or both. To allow Keenable through a bot filter, allowlist the same addresses.

## What Keenable does with crawled pages

Keenable builds a search index from the pages KeenableBot collects. The index answers queries from AI agents and applications through [Search](/products/search) and [Fetch](/products/fetch). Results link to the source page.

## Contact

Email [abuse@keenable.ai](mailto:abuse@keenable.ai) to report excessive load, ask for a lower crawl rate, request removal of specific content, or report a crawler that claims to be Keenable. Include the hostname, the timestamps and the source addresses so Keenable can tell you whether the traffic is its own.


---

# Keenable FAQ
Source: https://docs.keenable.ai/faq

Short answers about keyless use, API keys, search modes, live fetch, prices, 402 and 429 errors and getting help, each linking to the full detail.

Find a short answer to a common question about Keenable, then follow its link to the page with the detail. For a term or field name you don't know, see the [Glossary](/glossary).

## Getting started

### Account and API key

You need no account and no API key to search or fetch. If you send an API key, your organization gets its own limit of 10 requests per second with no hourly cap, and 100,000 free requests a month. Top-ups of \$1,000 within 90 days raise that limit to 25 requests per second for 90 days. See [Raise your limit](/rate-limits#raise-your-limit). Responses to keyed calls also report what each call cost in a `usage` object. To add a key, see [API keys](/api-keys).

### Keyless billing and limits

Keyless requests are free. If you don't send an API key, Keenable allows 1,000 requests per hour and 10 per second per IP address, counted separately for search and for fetch. Over the MCP server, keyless searches and fetches share one pool. All traffic from your IP address shares that pool, so other callers on your network reduce your headroom. See [Rate limits](/rate-limits).

### The index behind the results

Search and fetch run on Keenable's own index. Each search result carries `acquired_at`, the time Keenable indexed the page, so you can judge how fresh its `snippet` is. See the [Search response](/api-reference/search#response). Keenable's crawler, KeenableBot, builds the index. See [Keenable crawlers](/crawlers).

### Search, Fetch and SELECT

Search returns ranked web pages about a topic, each with text from the page in `snippet`. Fetch returns one page as markdown when you already have its URL. SELECT is a separate MCP server that needs a Keenable account: your agent writes one read-only SQL `SELECT`, and the server returns a table built from live web pages. Start with [Search](/products/search), [Fetch](/products/fetch) or [SELECT](/select). To compare all five products side by side, see [Choose a product](/choose).

### Index crawling

Keenable crawls the web with its own crawler, KeenableBot, which collects public pages to build and maintain the Keenable search index. KeenableBot follows `robots.txt`, so a site that blocks it no longer appears in Keenable search results. When a fetch reads a page live from its source, the request goes out as Keenable-User. See [Keenable crawlers](/crawlers) for the user agents and the IP lists that verify them.

## Search and fetch

### Search modes

Search has two modes. `pro` does deeper retrieval and is the mode a search runs in if you set none and your organization has no other default. `realtime` returns the fastest response, for latency-sensitive agent loops. Each mode is billed as its own SKU, and the response names the mode that served the call in `mode`. See the [Search request](/api-reference/search#request).

### Recent results and `query_time`

To get recent results, set `published_after` to a date, a timestamp or a relative delta such as `7d`. The results then leave out pages with no known publish date. `query_time` isn't a recency filter: it searches the index as it stood at that moment and sets no lower bound. See [Date and time filters](/api-reference/search#date-and-time-filters).

### Card results

A card is a result that Keenable writes for queries such as prices, exchange rates or facts about a company. Its `url` starts with `https://cards.keenable.ai/w/`. To get ordinary web pages in place of cards, send `disable_cards: true`. You still get the same number of results. See the [Search request](/api-reference/search#request).

### Empty `description` field

The `description` field is deprecated and always an empty string. Read the page text from `snippet` on a search result and from `content` on a fetch response. See [Versioning and deprecation](/versioning#deprecated-now).

### Pages with no indexed copy, and a live read

By default, Fetch returns Keenable's indexed copy of a page. If Keenable has no indexed copy, it fetches the page live from the source and bills the call as `fetch.live`, even if you didn't ask for a live read. Send `retrieval.max_age_hours` as `0` when you need the current version of a page that changes often. See [Fetch](/products/fetch#gotchas).

## Keys, prices and limits

### Cost of a call

Search and fetch each cost \$4 per 1,000 requests, and every organization gets 100,000 free requests a month. Your organization can have its own prices, so read `usage.credits` in each keyed response to see what the call cost. One credit is \$0.004. Keyless calls and failed calls report no `usage`. See [Pricing](/pricing) and [Balance and usage](/credits#reading-usage-per-call).

### Out of funds

If you've used the monthly allowance and your prepaid balance is used up, `/v1/search` and `/v1/fetch` return `402` with the code `insufficient_credits`. The body's `billing_url` links to the billing page. Top up your balance in the console, or wait for the allowance to reset. See [Balance and usage](/credits#when-credits-run-out).

### Prepaid balance and auto top-up

Keenable uses your free requests first, so your prepaid balance goes down only once the monthly allowance is spent. Auto top-up is off until you turn it on in the console. Once it is on, Keenable charges your saved card the amount you set whenever the prepaid balance falls below your threshold, up to your monthly limit. See [Auto top-up](/auto-top-up).

### `429` and `402`

Retry a `429`, and don't retry a `402`. A `429` means you sent requests faster than your rate limit allows: wait for the time in the `Retry-After` header, then send the request again. A `402` means your organization is out of funds, and every retry returns the same `402` until someone tops up or the allowance resets. See [Errors](/errors#429).

### High request volumes

With an API key, your organization gets 10 requests per second with no hourly cap. The limit rises to 25 once your completed top-ups reach \$1,000 within 90 days. For more than 25 requests per second, [contact Keenable](https://keenable.ai/contact). Dedicated capacity, in the cloud or on-premises, is described under [Plans and volume pricing](/pricing#plans-and-volume-pricing). If you send calls in parallel, keep each batch under your per-second limit, and after a `429` wait for `Retry-After` before you retry. See [Raise your limit](/rate-limits#raise-your-limit).

### Zero data retention

Zero data retention (ZDR) is a data retention policy that Keenable sets for an organization as part of the Enterprise offer. The console has no switch for it: ask through [Talk to us](https://app.keenable.ai/console/talk-to-us) in the console, or use the [contact form](https://keenable.ai/contact). The policy follows the API key, so send a key from the ZDR organization on every call. A keyless request isn't under your organization's policy. Under ZDR, a fetch with a `prompt` returns `400` with `zdr_prompt_unsupported`. On the default policy, Keenable logs every search and fetch request. See [Zero data retention](/security#zero-data-retention).

## Connecting

### SDK, MCP server, REST API or CLI

| You want to | Use |
| - | - |
| Call search and fetch from Python, TypeScript, Go or Rust code | The [SDKs](/sdks) |
| Give an agent in an MCP client, such as Claude Code or Cursor, search and fetch tools | The [MCP server](/mcp-server) |
| Search from a terminal, or add Keenable to the MCP clients on your machine | The [CLI](/cli) |
| Call from another language, or send a parameter the SDKs don't send yet | The [REST API](/api-reference) |
| Give an agent web search with no MCP client and no API key | The [agent skill](/agent-skill) |

All five work without an API key. For a first search with each, see the [Quickstart](/). To have your coding agent do the setup, use **Copy setup prompt** on the [Quickstart](/).

### Keyless calls over HTTP

To call the HTTP API without a key, send the request to the `/public` twin of the endpoint, such as `/v1/search/public` or `/v1/fetch/public`, with an `X-Keenable-Title` header that names your application. If the header is missing, the API returns `400` with `Missing app identifier`. If you can't set a header, pass the same value in the `?keenable_title=` query parameter. The MCP server at `https://api.keenable.ai/mcp` needs no key either. See [API authentication](/api-reference#authentication).

### Send a session ID from an SDK

From SDK 0.5.0, search and fetch take a session ID option: `session_id` in Python and Rust, `sessionId` in TypeScript, `SessionID` in Go. With an earlier release, send the `X-Keenable-Session-Id` header through the client's default headers (TypeScript from `keenable` 0.3.0, the first release on npm with `defaultHeaders`). See [Group a run with a session ID](/guides/high-volume-research#group-a-run-with-a-session-id).

### A client that keeps using its own web search

Turn off the client's own web tools and add a routing rule, as [Make Keenable the default web tool](/default-web-tool) shows for Claude Code, Codex, Cursor and OpenCode.

### Paying per request without an account

An agent with a wallet can call search and fetch with no account and no API key on the `/v1/x402/*` paths. Each search or fetch costs \$0.01 in USDC on Base, paid over the x402 protocol. If you call Keenable regularly, an API key costs less. See [Pay per request](/pay-per-request).

## Help and changes

### Report a problem

Email [support@keenable.ai](mailto:support@keenable.ai) about your account, billing or the API. Include the `X-Request-Id` header value from the response so Keenable can find your request in its logs. For a bug in an SDK or the CLI, open a GitHub issue in its repository. See [Get help](/help).

### Breaking changes

Within `/v1`, Keenable ships only backward-compatible changes and announces them in the [changelog](/changelog). A deprecated endpoint, parameter, response field or MCP tool is announced in the changelog and by email to organization owners, and keeps working for at least 90 days after the announcement. Anything the docs mark as experimental can change without that notice. See [Versioning and deprecation](/versioning#deprecation-policy).


---

# Keenable glossary
Source: https://docs.keenable.ai/glossary

Definitions of the terms you meet when you build on Keenable, from snippet, card and acquired_at to x402, MCP, monitor runs and webhook signatures.

Look up a term from the Keenable API, the MCP server or Monitors, then follow its link to the page with the detail.

## Fields in a search response

This request runs one search with your API key and asks for a single short result:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST "https://api.keenable.ai/v1/search" \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "query": "open-weights LLM release", "max_results": 1, "snippet_max_length": 180 }'
```

You get a response in this shape. The comments name the glossary term for each field, and the values are examples:

```jsonc theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "query": "open-weights LLM release",   // the query you sent, unchanged
  "mode": "pro",                          // mode: the mode that served the call
  "results": [
    {
      "title": "Example Labs releases a 70B open-weights model",
      "url": "https://example.com/news/example-70b",   // a card URL starts with https://cards.keenable.ai/w/
      "description": "",                               // deprecated, always empty: read snippet
      "snippet": "Example Labs published the weights of its 70B model under an open license on Monday...",  // snippet
      "published_at": "2026-11-16T00:00:00Z",          // published_at: when the page was published
      "acquired_at": "2026-11-16T09:12:44Z"            // acquired_at: when Keenable indexed the page
    }
  ],
  "usage": {                  // usage: only on successful calls made with an API key
    "sku": "search.pro",      // SKU: what the call was billed as
    "amount": 1,
    "credits": 1,             // credit: one credit is $0.004
    "paid": false,            // false: the call came from the monthly allowance
    "credits_remaining": 99999
  }
}
```

The response headers carry `X-Request-Id`. A keyless call to `/v1/search/public` returns the same shape without `usage`. See the [Search response](/api-reference/search#response) for every field.

## Search and fetch

| Term | Meaning | Detail |
| - | - | - |
| Search | `POST /v1/search` returns ranked web pages for a query, best match first, from 1 to 50 results. | [Search](/products/search) |
| Result | One ranked page in `results`, with `title`, `url` and, when Keenable knows them, `snippet`, `published_at` and `acquired_at`. | [Search response](/api-reference/search#response) |
| `snippet` | Text from the page, chosen for the query, in markdown. It can start or end mid-sentence, and `snippet_max_length` caps it at 180 to 10,000 characters. | [Search response](/api-reference/search#response) |
| Card | A result that Keenable writes itself for queries such as prices, exchange rates or facts about a company. Its URL starts with `https://cards.keenable.ai/w/` and works for one day. Send `disable_cards: true` to get web pages in its place. | [Search request](/api-reference/search#request) |
| `published_at` | When the page was published, as an ISO 8601 timestamp in UTC. The field is left out when the publish date is unknown. | [Search response](/api-reference/search#response) |
| `acquired_at` | When Keenable indexed the page. Use it to judge how fresh the `snippet` is. | [Search response](/api-reference/search#response) |
| `published_after`, `published_before` | Filters that keep pages published inside a window. `published_after` is the filter for recent results, and it leaves out pages with no known publish date. | [Date and time filters](/api-reference/search#date-and-time-filters) |
| `acquired_after`, `acquired_before` | Filters on the time Keenable indexed a page, whatever its publish date. Use `acquired_after` to find pages that are new to the index. | [Search request](/api-reference/search#request) |
| `query_time` | Searches the index as it stood at that moment, so pages acquired later are left out. It sets no lower bound and isn't a recency filter. | [Point-in-time search](/mcp-server#point-in-time-search) |
| Mode | How hard a search works: `pro`, the default, does deeper retrieval, and `realtime` returns the fastest response. Each mode is billed as its own SKU. | [Search request](/api-reference/search#request) |
| Search operators | A quoted phrase for exact wording, `site:` for one or more sites, and `-` to leave out a word, a phrase or a site, written inside `query`. | [Search operators](/api-reference/search#search-operators) |
| `exclude_domains` | Hosts that never appear in the results, with their subdomains. A leading dot, such as `.gov`, excludes a whole public suffix. | [Exclude domains](/api-reference/search#exclude-domains) |
| Fetch | `POST /v1/fetch` returns up to 20 pages as markdown, each in the `content` of its entry in `results`, with navigation and boilerplate stripped. | [Fetch](/products/fetch) |
| Live fetch | A fetch made from the source page instead of Keenable's indexed copy, billed as `fetch.live`. Send `retrieval.max_age_hours` as `0` to ask for one. Keenable also fetches live when it has no indexed copy. | [Fetch gotchas](/products/fetch#gotchas) |
| Fetch `prompt` | An instruction of at most 2,000 characters. A model reads the page, and `content` holds only its answer. | [Fetch request](/api-reference/fetch-post#request) |
| `max_chars` | The cap on the characters of fetched `content`, 50,000 by default. Cut content sets `truncated` to `true`, and `total_chars` gives the full length. | [Fetch request](/api-reference/fetch-post#request) |
| `session_id` | Your own ID, up to 128 characters, that groups the requests of one agent session. Send the same value on every call, or send the `X-Keenable-Session-Id` header. | [Search request](/api-reference/search#request) |

## Access and billing

| Term | Meaning | Detail |
| - | - | - |
| Keyless tier | Calls with no API key, on the `/public` paths or the MCP server. They are free, rate limited per IP address (for each endpoint on the `/public` paths, in one pool for both tools over MCP), and return no `usage`. | [Rate limits](/rate-limits) |
| `X-Keenable-Title` | The header that names your application on a keyless `/public` call. Without it, the API returns `400` with `Missing app identifier`. | [API authentication](/api-reference#authentication) |
| API key | A key that starts with `keen_`, sent in the `X-API-Key` header or as `Authorization: Bearer`. It belongs to your organization and never expires on its own. | [API keys](/api-keys) |
| Organization | The account that owns your API keys. All its keys share one per-second rate limit. | [Rate limits](/rate-limits) |
| Device login | A sign-in for tools that can't show a sign-in page, following RFC 8628. Your tool requests a code, a person approves it in the console, and your tool collects a new API key. `keenable login` uses it. | [Device login](/authentication#device-login) |
| Monthly allowance | The free requests each month that an organization gets with an API key. Keenable uses it before your prepaid balance. | [Monthly allowance](/credits#monthly-allowance) |
| `usage` | The object on each successful keyed response that says what the call was billed. On `/v1/search` and `/v1/fetch` it has `sku`, `amount`, `credits`, `paid` and `credits_remaining`; Time Machine responses use the standard usage object, with `items` and `total` in US dollars. | [Reading usage per call](/credits#reading-usage-per-call) |
| Credit | The unit `usage.credits` reports. One credit is \$0.004, so a call at \$4 per 1,000 costs 1 credit. | [Pricing](/pricing) |
| SKU | The name a call is billed under: `search.pro`, `search.realtime`, `fetch` or `fetch.live`. | [What each call costs](/pricing#what-each-call-costs) |
| Auto top-up | A setting that charges your saved card when your prepaid balance falls below a threshold you set. It is off until you turn it on. | [Auto top-up](/auto-top-up) |
| `X-Request-Id` | The response header that identifies one request. Include it when you report a problem, so support can find the request in the logs. | [What to include](/help#what-to-include) |
| `Retry-After` | The header on a `429` that says how many seconds to wait before you retry. | [When you hit a limit](/rate-limits#when-you-hit-a-limit) |
| x402 | An open payment protocol built on HTTP `402 Payment Required`. An agent with a wallet pays for each search or fetch in USDC on Base on the `/v1/x402/*` paths, with no account. | [Pay per request](/pay-per-request) |
| ZeroClick | A storefront where an agent with no account buys a prepaid balance and spends it on searches and fetches. | [Prepaid credits through ZeroClick](/pay-per-request#prepaid-credits-through-zeroclick) |
| Zero data retention (ZDR) | A data retention policy that Keenable sets for an organization. It follows the API key, and a fetch with a `prompt` returns `400` with `zdr_prompt_unsupported` under it. | [Zero data retention](/security#zero-data-retention) |

## MCP, agents and crawlers

| Term | Meaning | Detail |
| - | - | - |
| MCP | The Model Context Protocol, the way agent clients such as Claude Code and Cursor discover and call tools. The Keenable MCP server at `https://api.keenable.ai/mcp` gives an agent the `search_web_pages` and `fetch_page_content` tools. | [MCP server](/mcp-server) |
| Streamable HTTP | The MCP transport that the remote Keenable server speaks. In a config file it is usually `"type": "http"`, and in Cline it is `"type": "streamableHttp"`. | [Other MCP clients](/mcp-server#other-mcp-clients) |
| MCP URLs | `/mcp` takes no key or an API key, `/mcp-oauth` is for clients that sign in through a browser, and `/mcp-public` publishes no OAuth discovery metadata. All three serve the same web tools. | [Which URL to use](/mcp-server#which-url-to-use) |
| Local bridge | The `@keenable/mcp` package, which runs as a local stdio server and forwards calls with your API key. Clients that accept only local servers, such as Claude Desktop, need it. | [Local bridge](/mcp-server#local-bridge-with-an-api-key) |
| Agent skill | The `keenable-web-search` skill: instructions and one Python script that let an agent search without an MCP client or an API key. | [Agent skill](/agent-skill) |
| SELECT | A separate MCP server that needs a Keenable account. Your agent writes one read-only SQL `SELECT`, and the server returns a table built from live web pages. | [SELECT](/select) |
| Result set | The stored output of a SELECT query, with an id that a later query can put in `FROM` to read the rows again without new searches. | [Result sets](/select#result-sets) |
| KeenableBot | The crawler that collects public pages for the Keenable index. It follows `robots.txt`. | [Keenable crawlers](/crawlers) |
| Keenable-User | The user agent of a request made for a person or agent who asked for one page, such as a live fetch. It doesn't crawl. | [Keenable crawlers](/crawlers#user-agents) |

## Monitors

| Term | Meaning | Detail |
| - | - | - |
| Monitor | A standing watch that tells you what's new. A search monitor has a topic: Keenable checks every page it crawls against it and keeps the pages that report something new. A page monitor reads one page on a schedule and tells you when it changes in a way worth knowing. It needs an API key. | [Monitors](/products/monitors) |
| Monitor result | A page a monitor kept, with the fields of a search result plus `summary`, `importance` and `matched_at`. | [Read the results](/products/monitors#read-the-results) |
| `importance` | How much a result matters for the monitor's topic, from 1 to 5. A monitor doesn't accept pages under 3. | [Read the results](/products/monitors#read-the-results) |
| Schedule | When a monitor runs: a `cron` expression, an `interval` such as `6h`, or `once`. Runs are at least 10 minutes apart. | [Schedules](/products/monitors#schedules) |
| Run | One scheduled or triggered pass. A search monitor's run returns the results found since the previous run, most important first. A page monitor's run checks the page once and fills `changes`. | [What a run returns](/products/monitors#what-a-run-returns) |
| Webhook event | A JSON body with `id`, `type`, `created_at`, `data` and `metadata` that Keenable posts to your webhook. `monitor.result.found` carries one new page minutes after it was crawled. | [Webhook events](/products/monitors#webhook-events) |
| Delivery | One webhook event sent to your endpoint, with its attempts and last error. A failed delivery is retried with backoff. | [List deliveries](/api-reference/monitors/deliveries) |
| Page version | One stored copy of the page a page monitor watches, kept when the page's text changed. Version 1 is the baseline. | [Changes and versions](/products/monitors#changes-and-versions) |
| Webhook signature | An HMAC-SHA256 signature in the `webhook-signature` header, made with the monitor's `webhook.secret` under the Standard Webhooks scheme. Check it on the raw body before you parse it. | [Verify a webhook](/products/monitors#verify-a-webhook) |

For short answers to common questions, see the [FAQ](/faq).


---

# Get help with Keenable
Source: https://docs.keenable.ai/help

Where to get help with Keenable: Discord for questions, support@keenable.ai for account and billing, the status page, and what to put in a bug report.

Email [support@keenable.ai](mailto:support@keenable.ai) for anything about your account, billing or the API. Ask other questions and talk to the Keenable team in the [Keenable Discord](https://discord.gg/be3QybVZ2P). You can also use the [contact form](https://keenable.ai/contact).

## Ask in Discord

The [Keenable Discord](https://discord.gg/be3QybVZ2P) is the place to ask how to use search, fetch, Monitors, the SDKs, the CLI or an integration, and to talk to the Keenable team. Never post an API key there. For a problem with your account or billing, email [support@keenable.ai](mailto:support@keenable.ai) instead.

| Your question | Where to go |
| - | - |
| How to use Keenable, or feedback for the team | [Keenable Discord](https://discord.gg/be3QybVZ2P) |
| Your account, billing or a failing request | [support@keenable.ai](mailto:support@keenable.ai) |
| Whether the API is down | [status.keenable.ai](https://status.keenable.ai) |
| A bug in an SDK or the CLI | [A GitHub issue](#report-a-bug-in-the-sdks-or-the-cli) |

## Check service status

The status page at [status.keenable.ai](https://status.keenable.ai) shows whether the Keenable Search API and Content API are up, with 90 days of uptime history. Check it first when requests fail with `5xx` errors or time out. Fetch runs on the Content API.

## Report a bug in the SDKs or the CLI

Open a GitHub issue in the matching repository:

* SDKs (Python, TypeScript, Go, Rust): [keenableai/keenable-sdk](https://github.com/keenableai/keenable-sdk/issues)
* CLI: [keenableai/keenable-cli](https://github.com/keenableai/keenable-cli/issues)

## What to include

* The `X-Request-Id` header value from the response. Search and fetch responses carry it, and Keenable uses it to find your request in the logs. Error responses carry it too, and repeat it as `request_id` in the body. If you have no response at all, for example after a timeout, include the time of the request instead.
* Your SDK or CLI and its version, for example `keenable 0.1.3` for Python.
* The request, without your API key: the endpoint, the parameters, and the status and body you got back.

Before you write, check [Errors](/errors) and the [FAQ](/faq). Most statuses have a fix you can apply right away. To look up a field or term, see the [Glossary](/glossary).

## Report a problem from an agent

If your agent is connected to the Keenable docs MCP server, it can report a problem with the `submit_feedback` tool. Ask it to include the page, what it expected, what happened, and the `X-Request-Id` value if it has one.


---

# Quickstart: give your agent web search
Source: https://docs.keenable.ai/index

Give your agent web search in under two minutes, with no account or API key. Paste one prompt into your coding agent, or install the SDK and search.

Paste this prompt into your coding agent. Your agent reads the SDK guide, adds the official SDK to your project and runs one test search with no API key:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Add Keenable web search to this project using the official SDK. Follow https://docs.keenable.ai/sdks.md. Keyless works for trying it; read KEENABLE_API_KEY from the environment for production. Then run a test search with max_results=3 and show me the 3 cited results. If the test call fails (429 or no network), stop, show me the error, and point me to https://docs.keenable.ai/api-keys.
```

To try it yourself, this request runs one search with no account or API key. Keyless requests need an `X-Keenable-Title` header that names your app:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public -H "Content-Type: application/json" -H "X-Keenable-Title: My App" -d '{"query": "fastest inference providers 2026", "max_results": 3}'
```

The API returns `200` with the query, the mode that served it and the ranked results. This is a captured response, with each `snippet` shortened here:

```json Example response · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "query": "fastest inference providers 2026",
  "mode": "pro",
  "results": [
    {
      "title": "benchlm.ai/hosts",
      "url": "https://benchlm.ai/hosts",
      "description": "",
      "snippet": "On November 16, 2026 we read 707 paid model prices from 9 inference hosts and 1 router, each from the host’s own pages. …",
      "acquired_at": "2026-11-19T05:35:03Z"
    },
    {
      "title": "Best LLM Inference Providers Compared for 2026 - SiliconFlow",
      "url": "https://siliconflow.com/articles/the-best-inference-provider-for-llms",
      "description": "",
      "snippet": "SiliconFlow is an all-in-one AI cloud platform …",
      "acquired_at": "2026-11-19T17:52:04Z"
    },
    {
      "title": "Hugging Face Inference Providers · Supported Models",
      "url": "https://huggingface.co/inference/models?model=zai-org/GLM-5.3",
      "description": "",
      "snippet": "Metrics for top trending models …",
      "acquired_at": "2026-11-13T21:40:00Z"
    }
  ]
}
```

`results` is best match first. Cite each page by its `url`. `published_at` appears when the page's publish date is known. A call with an API key also returns `usage`, what the call was billed. Every field is on the [Search API reference](/api-reference/search#response).

To call Keenable from code, install the SDK for your language. Every SDK searches without a key:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install keenable
```

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install keenable
```

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
go get github.com/keenableai/keenable-sdk/go@latest
```

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
cargo add keenable
```

This program runs one search and prints 3 results as a numbered block your model can cite. TypeScript needs Node 18 or newer:

```typescript index.ts theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const results = await client.search("fastest inference providers 2026", { maxResults: 3 });
  console.log(results.toContext());
}

main();
```

Python needs 3.9 or newer:

```python main.py theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # keyless: no API key needed to try it
results = client.search("fastest inference providers 2026", max_results=3)
print(results.to_context())
```

Go needs 1.22 or newer:

```go main.go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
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

The Rust client and every method are in [SDKs](/sdks).

The block numbers each result `[1]`, `[2]` and so on, with its title and URL. Ask your model to cite those numbers. To map a citation back to its URL, call `cited()` with the same options you passed to `to_context()` (`Cited()` in Go). It returns the results in the order the block numbered them, so `[n]` is the `url` of item `n - 1`. Over HTTP, number `results` in order yourself. See [Ground answers with citations](/guides/ground-answers-with-citations).

These calls run with no key. In production, send an API key: set `KEENABLE_API_KEY`, which the SDKs and the CLI read, or send it over HTTP in the `X-API-Key` header to `/v1/search` and `/v1/fetch`, the endpoints without `/public`. A key gives your organization its own rate limit and free monthly allowance instead of the shared per-IP limit. See [Authentication](/authentication) and the [Production checklist](/production).

To read a page from the results, call fetch. This Python program searches, then fetches the top result with a `prompt`, so Keenable returns a two-sentence answer written from the page instead of the whole page. Like search, fetch runs without a key, on the keyless endpoint's per-IP limits, and uses the key in `KEENABLE_API_KEY` when one is set:

```python main.py theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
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

Each fetched page has `content`, or `error` when that page can't be read. See [Search, then fetch](/guides/search-then-fetch) for the HTTP calls and when to fetch.

To have your agent search the web as it works, connect the MCP server instead. This command adds it to Claude Code:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
claude mcp add keenable --transport http https://api.keenable.ai/mcp --scope user
```

[MCP server](/mcp-server) covers every other client, and [CLI](/cli) searches from your terminal.

## Set up with your coding agent

Paste one prompt into Claude Code, Cursor, Codex or any agent that can read a URL and run commands. Your agent follows the linked page, sets Keenable up with no API key and runs a test search. Pick the route that fits:

| Route | Pick it if | Your agent needs | API key |
| - | - | - | - |
| [SDK](/sdks) | Your code calls search and fetch | Python, TypeScript, Go or Rust | Optional |
| [MCP server](/mcp-server) | Your agent searches as it works | An MCP client | Optional |
| [CLI](/cli) | You want the MCP server in every client on your machine, and search in the terminal | A shell | Optional |
| [Agent skill](/agent-skill) | Your agent can run Python but has no MCP client | A shell and Python 3 | Not supported |

The SDK prompt adds the official SDK to the project in front of your agent:

```text SDK theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Add Keenable web search to this project using the official SDK. Follow https://docs.keenable.ai/sdks.md. Keyless works for trying it; read KEENABLE_API_KEY from the environment for production. Then run a test search with max_results=3 and show me the 3 cited results. If the test call fails (429 or no network), stop, show me the error, and point me to https://docs.keenable.ai/api-keys.
```

The MCP server prompt adds the server to the agent you paste it into:

```text MCP server theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Add the Keenable MCP server to this coding agent with no API key. Follow https://docs.keenable.ai/mcp-server.md and use the keyless URL it gives for this client: https://api.keenable.ai/mcp-public for Codex or a client that fails on OAuth discovery, otherwise https://api.keenable.ai/mcp. Then tell me how to restart or reload this client so it loads the server, and the test to run after that: search the web for "Keenable MCP server tools" with the `search_web_pages` tool and show the 3 cited results. If the tool is already available in this session, run that test now. If the call fails, stop and show me the error.
```

Most clients load MCP servers only when they start. If your agent can't call `search_web_pages` yet, restart or reload the client, or run `/mcp` in Claude Code, then ask for the test search in the new session.

The CLI prompt installs the Keenable CLI and sets up MCP for the clients you pick:

```text CLI theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Install the Keenable CLI. Follow https://docs.keenable.ai/cli.md. Run `keenable configure-mcp` to list the AI clients on this machine, ask me which ones to configure, then run it with those client flags and --yes. Then run `keenable search "Keenable MCP server tools" --max-results 3 -p` and show me the output.
```

The agent skill prompt installs the skill for the agent in this project:

```text Agent skill theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Install the keenable-web-search agent skill. Follow https://docs.keenable.ai/agent-skill.md and install it for this agent in this project. Then run its search script for "Keenable MCP server tools" and show me the top 3 results with their URLs.
```

Each prompt ends with a test search, and your agent stops and shows you the error if it fails.

### Get an API key with device login

Keyless calls share 1,000 requests per hour per IP address. For higher limits and Monitors, your agent can get an API key through [device login](/authentication#device-login), with no key pasted into chat. Only a person can create a Keenable account and approve the login. This prompt sends your agent through it:

```text Device login theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Get a Keenable API key with device login. Run `keenable login` if the Keenable CLI is installed; otherwise follow https://docs.keenable.ai/authentication.md#device-login. Show me the link and the code, wait while I approve, and never ask me to paste the key into chat.
```

The key belongs to the organization you are signed in to. With it, you get 100,000 free requests a month. To keep your agent from switching to its own web search, see [Make Keenable the default web tool](/default-web-tool).

| How you call | What you get free | After that |
| - | - | - |
| No API key | 1,000 requests per hour and 10 per second, shared by every caller on your IP address | Use an API key |
| Free [API key](/api-keys) | 100,000 requests a month for your organization, with no hourly cap | \$4 per 1,000 requests from a prepaid balance |

See [Pricing](/pricing), [Balance and usage](/credits) and [Rate limits](/rate-limits) for the details.

## Products

* [Search](/products/search): ranked web pages about a topic, each with an excerpt of its text. Works with no API key.
* [Fetch](/products/fetch): any URL as clean markdown, or only the part a prompt asks for. Works with no API key.
* [Monitors](/products/monitors): new pages about a topic in your agent, at your webhook or on a schedule. Needs an API key.
* [SELECT](/select): ask a question and get back a table from live web pages in one SQL query. Needs a Keenable account.
* [Time Machine](/api-reference/time-machine): search and read the web as it was at a past moment. Early Access.

To compare them, see [Choose a product](/choose). Coming from another search API? See [Migrate to Keenable](/migrate).

## Next steps

> [card] [Connect your agent](/mcp-server)
>
> The MCP server for Claude Code, Codex, Cursor and other clients.

> [card] [Install an SDK](/sdks)
>
> TypeScript, Python, Go and Rust, keyless by default.

> [card] [Rate limits and errors](/rate-limits)
>
> Limits per key and per IP, and what to do on a `429`.

> [card] [Evaluate search APIs](/guides/evaluate-search-apis)
>
> Compare Keenable with your current provider on your own queries.
