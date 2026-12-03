# YC companies that sell web-derived data or alerts

What this is: inspiration for the CREEM + Keenable build. Every batch below was read on the
company's ycombinator.com page on 2026-12-02 with WebFetch (VERIFIED). WebFetch's summarizer
gave Exa and Hyperbrowser as Summer 2021, which looks early for both. Check those two by hand before quoting them.
Kadoa (`/companies/kadoa`, `/companies/kadoa-ai`) and Bitscale returned 404, so they are left out.
`/companies/clado` now resolves to Freesolo, which does not fit the theme.

| # | Company | Batch | What it does (YC tagline) | CREEM+Keenable hackathon version |
|---|---|---|---|---|
| 1 | [Bystreet](https://www.ycombinator.com/companies/bystreet) (Gowatch) | W25 VERIFIED | "Monitor your market with AI agents": watches competitors, pricing pages and funding news, then alerts | A user describes what to watch, an agent writes Keenable Monitors, and each change webhook draws down a CREEM usage meter |
| 2 | [Firecrawl](https://www.ycombinator.com/companies/firecrawl) | S22 VERIFIED | Web search, scrape and data APIs for AI agents | A pay-per-row API: Keenable SELECT returns sourced tables and CREEM bills credits per row |
| 3 | [Crustdata](https://www.ycombinator.com/companies/crustdata) | F24 VERIFIED | "Real-time B2B data via simple APIs" (company and people data for agents) | Lead enrichment: upload domains, Keenable SELECT fills hiring, pricing and news columns with sources, CREEM charges credits per enriched lead |
| 4 | [Parsagon](https://www.ycombinator.com/companies/parsagon) | W21 VERIFIED | "AI to track and analyze public policy" | Regulation watch: Monitors on government pages, Time Machine diffs show what changed, and a paid digest subscription runs through CREEM |
| 5 | [Reworkd](https://www.ycombinator.com/companies/reworkd) | S23 VERIFIED | "The simplest way to extract web data at scale" | A natural-language request becomes a Keenable SELECT that the agent sells as a dataset listing on the CREEM agentic marketplace |
| 6 | [Openmart](https://www.ycombinator.com/companies/openmart) | W24 VERIFIED | "Local business data intelligence platform" | Local-business lead lists from SELECT, with Monitors flagging menu and price changes, sold as credit packs |
| 7 | [Exa](https://www.ycombinator.com/companies/exa) | S21 per fetch, unconfirmed | "Web search rebuilt for LLMs" | A deep-research agent that cites Keenable sources and Time Machine snapshots, with CREEM meters per research run |
| 8 | [Browser Use](https://www.ycombinator.com/companies/browser-use) | W25 VERIFIED | Lets AI control web browsers (open source plus cloud) | An agent in the CREEM sandbox pays per task, and Keenable replaces browsing for read-only lookups |
| 9 | [Skyvern](https://www.ycombinator.com/companies/skyvern) | S23 VERIFIED | "Open Source AI Agent to automate browser workflows via an API" | Price-drop autobuy: a Monitor fires a webhook, the agent acts, and CREEM charges a success fee |
| 10 | [Hyperbrowser](https://www.ycombinator.com/companies/hyperbrowser) | S21 per fetch, unconfirmed | "Web infra for AI agents" | Infrastructure reference only: shows usage-metered web access for agents |

## Strongest fits for the build

1. Bystreet/Gowatch: closest to Monitors combined with a metered alert business.
2. Crustdata: SELECT tables used as lead enrichment, billed per row.
3. Parsagon: Time Machine diffs give a "what changed" story that demos well.
4. Firecrawl: web data sold to agents per call, which maps cleanly onto CREEM usage meters.
5. Reworkd: datasets made on request and sold on the agentic marketplace.

Sources: the ycombinator.com/companies pages linked above, plus
https://www.ycombinator.com/launches/P0q-gowatch-ai-monitoring-platform-for-businesses
