# Keenable

> ## ⭐ Keenable's 3 core features (what makes it more than Tavily)
> 1. **SELECT**: SQL over the live web. Returns a table where every cell cites its source page. $0.10 per query, seconds to minutes. (docs/keenable/04-select.md)
> 2. **Time Machine**: what a page or search looked like at a past date (`as_of`, `/versions`). Early access: ask at the 11:30 workshop. (05-time-machine.md)
> 3. **Monitors**: watch a page or search and get a signed webhook when it changes. Free up to 100. (06-monitors-webhooks.md)
>
> Plus basics: Search, Fetch, SDKs (Py/TS/Go/Rust), MCP, CLI. Agents can also pay Keenable per request (x402 USDC, ZeroClick). Keenable does **not** sell your product; that is CREEM.


Owner topic: Keenable as a main-track sponsor: company, product surface, what to build with it.
Researched 2026-12-02 with WebSearch/WebFetch. Facts carry VERIFIED (source) or ASSERTED.
Workshop: Thu 3 Dec 11:30 (see notes/HACKATHON.md).

## What it is

- Web search index built for AI agents, claimed 100B+ documents, independent index. San Francisco.
  VERIFIED that this is the claim (https://techcrunch.com/2026/08/25/accel-backed-keenable-is-indexing-the-web-for-ai-agents/);
  quality claims vs Tavily/Exa/Perplexity and "10x cheaper" are the company's own: ASSERTED.
- Products: Search, Fetch, Monitors, SELECT (SQL over live web), Time Machine (web as of a past date),
  x402 pay-per-request. VERIFIED (https://docs.keenable.ai/llms.txt)

## Team and funding

- Founders Andrey Styskin (ex-head of Yandex search/AI/cloud, then Amazon AGI) and Matthias Petri
  (ex-principal applied scientist, Amazon AGI). VERIFIED (TechCrunch above). LinkedIn/X not checked.
- $26M seed led by Accel, with Conviction; out of stealth 25 Aug 2026; hiring in Bay Area and Europe.
  VERIFIED (https://siliconangle.com/2026/08/25/agentic-web-search-infrastructure-startup-keenable-raises-26m/,
  https://accel.com/news/our-seed-investment-in-keenable-search-infrastructure-for-better-ai-agents)

## Product surface

Docs index: https://docs.keenable.ai/llms.txt. Base `https://api.keenable.ai`. Auth `X-API-Key: keen_...`. VERIFIED

- Search `POST /v1/search`: `query`, `max_results` 1–50, `snippet_max_length`, `mode` `pro`|`realtime`;
  returns `title,url,snippet,published_at`; operators `"..."`, `site:`, `-site:`, date/domain filters.
- Fetch `POST /v1/fetch`: up to 20 URLs → markdown; `content.prompt` returns an answer from the page;
  `retrieval.max_age_hours: 0` forces a live read.
- Keyless: `/v1/search/public`, `/v1/fetch/public`, must send `X-Keenable-Title: <app name>`.
- SDKs: `pip install keenable`, `npm install keenable`, Go, Rust; keyless by default.
  Also Vercel AI SDK, LangChain, LlamaIndex, Mastra, Pydantic AI, etc. (https://docs.keenable.ai/integrations.md)
- MCP (search/fetch): https://docs.keenable.ai/mcp-server.md (endpoint `api.keenable.ai/mcp`, ASSERTED from a directory listing).
- Tool-calling guide for Anthropic: https://docs.keenable.ai/tool-calling/anthropic.md
- Monitors: scheduled searches with webhooks. https://docs.keenable.ai/products/monitors.md
- Recipes worth reading: competitor watch, enrich a list with SELECT, agent pays with x402
  (https://docs.keenable.ai/recipes/index.md).

### SELECT (VERIFIED, https://docs.keenable.ai/select.md)

- MCP server `https://select.keenable.ai/mcp` (OAuth or `X-API-Key`); any free account.
  `claude mcp add keenable-select --transport http https://select.keenable.ai/mcp --scope user`
- No account: $0.10/query via x402 USDC at `POST https://api.keenable.ai/v1/x402/select`.
- One read-only DuckDB SELECT. Sources: `WEB_SEARCH('q1','q2',...)` (url,title,content,snippet,published_at,query),
  `WEB_FETCH('https://...')`, or a stored result-set id (kept 30 days). Functions: `SEM_EXTRACT`,
  `SEM_EXTRACT_ALL`, `SEM_MATCH`, `SEM_SCORE`, `SEM_NORM`. Filters `published_after := '1mo'`.
- Tools: `select`, `generate_html_report`, `revoke_html_report`.
- Gotchas: seconds to minutes per query; >50k chars clips output; cannot return full `content`;
  extraction is not fact-checked. Docs only describe MCP access (plus x402) — whether a plain REST
  call with an API key exists is unclear. Check at workshop.

```sql
SELECT url, SEM_EXTRACT(content, 'monthly price in USD') AS price
FROM WEB_SEARCH('AI meeting notes app pricing', published_after := '1mo') LIMIT 20
```
(shape VERIFIED from docs example; this particular query is ours, untested)

### Time Machine (VERIFIED, https://docs.keenable.ai/api-reference/time-machine.md)

- Early Access: returns 403 "Feature not enabled" until enabled; email support@keenable.ai with the
  `request_id`. Ask at the workshop to enable for our org — do this first thing Thursday.
- `POST /v1/time-machine/search` | `/fetch` (1–10 URLs) | `/versions` (capture times, free).
- `as_of` RFC 3339 with offset (`2019-09-01T00:00:00Z`); date-only or no offset → 400.
- $4/1k searches, $4/1k pages; own 20 rps limit. Responses include a `usage` cost object.

### Limits and pricing (VERIFIED, https://docs.keenable.ai/rate-limits.md, https://docs.keenable.ai/pricing.md)

- Keyless: 1,000 req/h, 10 rps per IP. Keyed: 10 rps per org, no hourly cap.
- Keyed: 100k free requests/month, then $4 per 1k. 402 = out of credits (don't retry); 429 → `Retry-After`.

### Quickstart (VERIFIED shape, https://docs.keenable.ai/index.md)

```bash
curl -s -X POST https://api.keenable.ai/v1/search -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" -d '{"query":"creem merchant of record","max_results":5}'
```
Python: `client.search(...)`, then `client.fetch(urls, prompt=...)` on the top URLs.

## What they want built

- Hackathon page: Keenable's own ideas are "coming soon". VERIFIED (notes/HACKATHON.md)
- No past Keenable hackathon sponsorships or winners found. Unknown.
- The newest surfaces (SELECT, Time Machine, Monitors, x402) are what a fresh startup tends to want
  showcased; using them over plain search likely scores on "central". ASSERTED (our inference).

## Ideas with both tools central (ours, unvalidated)

1. Pricing Lab (CREEM's own example): SELECT extracts competitor prices; Time Machine shows how they
   moved over 12 months; agent proposes tiers and creates them as CREEM products; checkout live.
   Risk: the sponsor already named it, so others will build it too.
2. Research-as-a-service paid in CREEM credits: each Keenable call debits the buyer's credit wallet
   at cost + margin (Keenable returns per-call `usage` in USD, so pricing is honest and demoable).
3. Agent-to-agent data seller: a SELECT-backed endpoint sold per request, metered with CREEM credits
   (compare Keenable's own x402 path — a good Q&A answer for "why CREEM").
4. Monitors + subscriptions: a paid CREEM subscription buys a Keenable Monitor (competitor/news watch);
   `subscription.canceled` webhook deletes the monitor. Lifecycle is visibly coupled.

Open: which idea the team picks is a team decision, not settled here.

## Round 4: recent writing (2026-12-02)

VERIFIED (https://docs.keenable.ai/changelog.md). Newest first:
- 2026-12-01: SDK 0.5.0 for Python, TypeScript, Go and Rust. Adds `identity()`, `billing()`, search `moderation`, session IDs, and USD cost and balance in fetch results. Also per-kind rate limits.
- 2026-11-30: Agent skills: five CLI skills, installed with `npx skills add` or `keenable setup skills`. CLI 0.12.0 adds a `configure-mcp` preview.
- 2026-11-25: Time Machine versions. Lists capture times for a URL (`acquired_at`), and fetch reads a past version. Early Access, free for now.
- 2026-11-24: keyless fetch of up to 10 URLs. Cost and balance on every billed call.
- 2026-11-22: `objective` ranking param.
- 2026-11-17/18: Monitors. Watch the web for new pages on a topic, or watch one page. Signed webhooks, 10-minute schedules, `output_schema`. MCP tools `create_monitor`, `list_monitors`, `get_monitor_results` and `delete_monitor`. Free for now, up to 100 monitors.
- Sep 2026: SELECT listed as a Claude connector and an OpenAI plugin. Search and fetch available on Baseten.
- Freshest features to use: Monitors with webhooks, Time Machine, agent skills, `objective` ranking.

## Event-day facts (VERIFIED 2026-12-03, https://artifacts.keenable.ai/arctic/ and the Keenable × CREEM deck; full list in notes/HACKATHON.md)

- Credits: $300 per builder (75,000 searches or fetches), code ARCTIC27 at app.keenable.ai → Billing → Promo code, no card, valid until 6 Dec 23:59 Helsinki. The deck says the winning team gets $10,000 in Keenable credits.
- After the credits: $4 per 1,000 requests ($1 per 1,000 on dedicated capacity, 100+ RPS); 100,000 free requests a month per organisation; a search and a fetch are one request each.
- Presenter and contact: George Trushevskiy, Founding GTM, george@keenable.ai.
- Deck ideas with CREEM: research on a meter (credits per report), a Monitors watcher billed as a subscription, SELECT tables sold on a storefront, two MCPs in one agent.
- Setup: `brew install keenableai/tap/keenable-cli`, `keenable login`, `keenable configure-mcp --all`; MCP at api.keenable.ai/mcp; Codex/Cursor need their own web search turned off.
