# YC inspiration: dev tools that set up agent payments

Owner topic: YC companies near our build, an agent that sets up pay-per-request charging of AI agents for any site, using CREEM and Keenable.
Every URL below returned HTTP 200 on 2026-12-02, and the title and batch come from that page. Batch is as the page lists it.

| Company | Batch | One line (from YC page) | URL | How we'd borrow from it |
|---|---|---|---|---|
| Flowglad | Winter 2020 on page (founded 2025; the batch label looks odd) | Open-source payments provider with no webhooks. An AI sets up payments for any pricing model with copy, paste, enter | https://www.ycombinator.com/companies/flowglad | Copy the "paste one prompt and the agent wires up billing" onboarding. Our agent creates the CREEM sandbox store in one call. |
| Autumn | Summer 2025 | Billing infrastructure for AI | https://www.ycombinator.com/companies/autumn | Use its `check`/`track` style for gating: one call before serving a request, one after to debit CREEM customer credits. |
| Lago | Summer 2021 | AI native billing platform (open-source usage billing) | https://www.ycombinator.com/companies/lago | Use its event-based metering model: each agent request is an event priced per unit. |
| OpenMeter | Winter 2023 | Usage metering, AI and API monetization | https://www.ycombinator.com/companies/openmeter | Show a live per-agent usage meter in the demo dashboard. |
| Orthogonal | Winter 2026 | Data marketplace where agents find, access and pay per use for APIs | https://www.ycombinator.com/companies/orthogonal | The demand side of our pitch: list each site we set up in a catalog agents can pay into. |
| Locus | Fall 2025 | Payment infrastructure for AI agents | https://www.ycombinator.com/companies/locus | Spend limits and wallet on the buying agent's side. Our demo agent pays with credits under a cap. |
| Firecrawl | Summer 2022 | Web crawling and scraping for AI agents | https://www.ycombinator.com/companies/firecrawl | It is the crawler our paywall would charge. Use it, alongside Keenable Fetch, as the test client in the demo. |
| Hyperbrowser | Summer 2021 on page | Web infra for AI agents (CAPTCHA solving, anti-bot evasion) | https://www.ycombinator.com/companies/hyperbrowser | The pitch turns its arms race around: charge bots instead of blocking them. |
| Browser Use | Winter 2025 | Agents that use the browser | https://www.ycombinator.com/companies/browser-use | A second agent client to show detection and charging work on browser agents, not only fetchers. |
| KERNEL | Summer 2025 | Open-source infra for AI agents to use the internet | https://www.ycombinator.com/companies/kernel | Same as above. Use its framing that agents are now a large traffic class worth pricing. |
| Cua | Spring 2025 | A cloud desktop for every agent | https://www.ycombinator.com/companies/cua | Sandboxed runs. Run our setup agent against a throwaway site like CREEM's sandbox store. |
| Sweep | Summer 2023 | AI coding assistant (started as an agent that opens GitHub PRs) | https://www.ycombinator.com/companies/sweep | Deliver the integration as a PR: middleware, pricing config and env stubs in one reviewable diff. |
| Greptile | Winter 2024 | AI code review agent with full codebase context | https://www.ycombinator.com/companies/greptile | Read the repo first to find routes, then propose which endpoints to price. |
| Tusk | Winter 2024 | AI agent that generates unit and integration tests | https://www.ycombinator.com/companies/tusk | Ship the PR with a test that hits the endpoint unpaid (402) and paid (200). |
| Fern | Winter 2023 | Instantly offer SDKs and API docs | https://www.ycombinator.com/companies/fern | Generate a machine-readable pricing and docs page so agents can find out how to pay. |
| Infisical | Winter 2023 | Security infrastructure for developers and agents | https://www.ycombinator.com/companies/infisical | Handle the CREEM API key safely in the setup flow, with no key pasted into a chat. |

Gaps: I found no verified YC company for AI-crawler licensing or pay-per-crawl. TollBit, Skyfire, Payman, Stytch, Browserbase and Zuplo all returned 404 at the slugs tried. Senthor (pay per crawl) appears on Product Hunt, not YC. This is the open lane for us.
