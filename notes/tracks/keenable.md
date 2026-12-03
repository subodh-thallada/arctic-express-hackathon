# Track: Keenable

Owner topic: how to make Keenable central in the main-track build: what Keenable wants shown, comparables, past winners, idea seeds.
Written 2026-12-02. Product facts are in notes/sponsors/keenable.md and notes/sponsors/docs/keenable/; not repeated here.

## 1. What Keenable wants showcased

Changelog VERIFIED (https://docs.keenable.ai/changelog.md), newest first: SDK 0.5 (1 Dec: `billing()`, USD cost/balance per call,
session IDs), agent skills + CLI `configure-mcp` (30 Nov), Time Machine versions (25 Nov), per-call cost (24 Nov), `objective`
ranking (22 Nov), Monitors with signed webhooks and `output_schema` (17/18 Nov), SELECT as Claude connector (Sep).
Blog themes VERIFIED (notes/sponsors/docs/keenable/17-blog-posts.md): "SELECT the tail FROM the web" (query the web as a table,
"launching anything" use case), learning from agent trajectories, #1 on Artificial Analysis Search Index + NEEDLE,
Dynamic Snippets (-50% tokens), voice agents (Gradium), runs inside Lightpanda browser.

Predicted "Keenable ideas" (ASSERTED, our inference from the above):
1. Always-on watcher: Monitors + webhooks driving an agent (competitor/price/regulation/job-post watch) that acts on changes.
2. Web-as-a-database: SELECT + SEM_EXTRACT turns a slice of the web into a table (market map, lead list, launch benchmarking).
3. "What changed": Time Machine versions/as_of diffing a page or a SERP over time (pricing history, claim verification, backtesting).
4. Agent that pays its own way: per-call USD cost from SDK 0.5 / x402, i.e. metered research agents. (Overlaps CREEM credits.)
5. Voice or browser agent with live retrieval (Gradium / Lightpanda partners), latency as the selling point.

## 2. Comparables

Startups (YC batch ASSERTED unless linked; not checked this round):
- Exa: neural search API for agents, https://exa.ai (not YC, ASSERTED).
- Tavily: search API for LLM agents, https://tavily.com (ASSERTED not YC).
- Browserbase: headless browsers for agents, https://browserbase.com (YC, ASSERTED).
- Firecrawl (ex-Mendable): crawl/scrape to markdown, https://firecrawl.dev (YC S22, ASSERTED).
- Browser Use: open-source browser agent, https://browser-use.com (YC W25, ASSERTED).
- Perplexity Sonar API, Jina Reader, Parallel Web Systems: adjacent (ASSERTED).

GitHub, stars VERIFIED via `gh api` 2026-12-02:
| Repo | One line | Stars |
|---|---|---|
| https://github.com/firecrawl/firecrawl | web to LLM-ready markdown, crawl/search | 215,012 |
| https://github.com/browser-use/browser-use | LLM drives a browser | 122,557 |
| https://github.com/unclecode/crawl4ai | open-source LLM crawler | 88,377 |
| https://github.com/ItzCrazyKns/Vane | ex-Perplexica, open Perplexity clone | 38,393 |
| https://github.com/dgtlmoon/changedetection.io | page change monitoring (closest to Monitors) | 36,187 |
| https://github.com/ScrapeGraphAI/Scrapegraph-ai | LLM graph scraping | 33,029 |
| https://github.com/stanford-oval/storm | research to wiki-style report | 32,001 |
| https://github.com/assafelovic/gpt-researcher | deep research agent | 31,034 |
| https://github.com/browserbase/stagehand | AI browser automation SDK | 26,229 |
| https://github.com/langchain-ai/open_deep_research | LangGraph deep research | 12,683 |
| https://github.com/jina-ai/reader | URL to LLM text | 12,300 |
| https://github.com/firecrawl/firecrawl-mcp-server | Firecrawl MCP | 7,975 |
| https://github.com/exa-labs/exa-mcp-server | Exa MCP | 5,290 |
| https://github.com/tavily-ai/tavily-mcp | Tavily MCP | 2,509 |
(keenableai/needle has 50 stars, below the bar; listed only as Keenable's own.)

## 3. Past winners on search APIs (self-reported, ASSERTED unless noted)

- Exa's own blog on PennApps winners, e.g. cover-letter generator researching the target company: https://exa.ai/blog/best-pennapps-projects-with-exa-search (sponsor blog).
- "Best Use of Exa", SuperAI NEXT 2026: TableFor, recommendations from fresh web data (LinkedIn post, https://sg.linkedin.com/in/juninho-yeu).
- Sure AI, FutureStack GenAI Meta track: sub-agents using Exa feeding Llama (https://dev.to/hibino_reddy/sure-ai-winning-the-meta-track-at-futurestack-genai-hackathon-by-wemakedevs-5h4).
- WizSearch, Tavily-based open search (https://dev.to/ssk14/wizsearch-winning-my-first-ai-hackathon-3dg0).
- Agno Global Agent Hackathon winners list: https://www.agno.com/blog/global-agent-hackathon-winners (not read).
Pattern (our read): winners use search as a hidden step inside a concrete job for a specific user (cover letter, meeting
teammate, recommendation), not a generic "chat with the web". Not verified beyond these posts.

## 4. Idea seeds: Keenable central, CREEM charges naturally (ours, unvalidated)

1. Watch-as-a-subscription: user buys a CREEM plan = N Monitors; Monitor webhooks trigger agent summaries; CREEM `subscription.canceled` deletes monitors.
2. Credits-metered research desk: each SELECT/fetch's USD `usage` (SDK 0.5) debits CREEM credits at cost+margin; live balance on screen.
3. Price-history receipts: Time Machine shows a competitor's pricing over 12 months, agent proposes tiers and creates them as CREEM products (CREEM's "Pricing Lab"; crowded).
4. Launch benchmark report: SELECT across thousands of public launches (blog's "launching anything") scores your launch copy; paid one-off report via CREEM checkout.
5. Lead-list enrichment API sold per row: SELECT + SEM_EXTRACT builds a table; CREEM one-time or credit packs per 100 rows.

Open: which seed to build is a team decision (not settled here).
