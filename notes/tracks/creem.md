# Main track, CREEM side: what wins

Owner topic: how to score the CREEM half of the main track (direction, references, prior winners, idea seeds).
CREEM's company/API facts live in ../sponsors/creem.md; offline docs in ../sponsors/docs/creem/.
Researched 2026-12-02 (gh, WebSearch, WebFetch). VERIFIED = read at the url; ASSERTED = not checked.

## 1. What CREEM wants to see

- **Agentic Marketplace** is the newest, most on-thesis feature: agents search CREEM listings via API/CLI,
  buy, and receive goods as `license_key`, `file`, `customer_credits` or `seller_access` (seller answers the
  `marketplace.grant.requested` webhook). Owner sets spending limits; "agent pays" mode is *rolling out*;
  autonomous buys are one-time products only (credit packs, top-ups, passes). Selling is invite-only.
  VERIFIED (https://docs.creem.io/features/agentic-marketplace)
- **Agent sandbox:** `POST https://test-api.creem.io/v1/sandboxes` with no key gives an agent its own test store +
  `creem_test_` key + claim token; human claims at creem.io/claim. VERIFIED (https://docs.creem.io/ai/for-agents/sandbox)
- Hosted MCP (`https://mcp.creem.io/mcp`), skill files for agents, customer credits (credit/debit), license keys,
  CLI. VERIFIED (docs index, ../sponsors/creem.md)
- Their own example ideas map 1:1 to these: Pricing Lab (products created in sandbox), "add payments to my repo"
  agent (sandbox + MCP), agent that sells to agents per request in credits (marketplace + credits). VERIFIED (../HACKATHON.md)
- Judge CTO Koliyanov is a payments-correctness person (idempotent webhooks, test vs live). VERIFIED (../judges/vyacheslav-koliyanov.md)

**Predicted 09:00 wording (ASSERTED, a guess):** "Build an agent that earns or spends money through CREEM" /
"Make something agents want to buy"; likely CREEM sub-prize "Best use of the Agentic Marketplace / customer
credits", possibly "best agent-built integration via sandbox or MCP". Settle at 09:00 and the 10:30 workshop:
ask whether test stores can be listed on the Marketplace and whether "agent pays" is enabled for us.

## 2. Reference products

YC (batches from YC pages via search summary, re-check live before quoting):
- Orthogonal (W26): agents discover, access and pay for hundreds of APIs; closest analogue to "sell to agents". https://ycombinator.com/companies/orthogonal VERIFIED-ish (search summary)
- Locus (F25): payment infrastructure for AI agents, USDC-native; agent scores work and pays contributors. https://ycombinator.com/companies/locus (same)
- Flowglad (batch inconsistent on YC page): open-source payments that writes a bespoke integration prompt for your coding agent; = the "add payments to my repo" idea. https://www.ycombinator.com/companies/flowglad
- Autumn (S25 or W26, sources disagree): open-source pricing/billing layer over Stripe for AI startups. https://ycombinator.com/companies/autumn
- Lago (S21): open-source metering + usage billing. https://ycombinator.com/companies/lago
- Paid (not YC; $21M seed): results-based billing for AI agents. https://techcrunch.com/2025/09/28/paid-the-ai-agent-results-based-billing-startup-from-manny-medina-raises-huge-21m-seed

GitHub, 1000+ stars only (counts from `gh api` 2026-12-02, VERIFIED):
- getlago/lago, 10,952: usage-based billing API; reference for meters/credits design. https://github.com/getlago/lago
- polarsource/polar, 10,529: OSS MoR billing for "the intelligence era"; CREEM's nearest competitor. https://github.com/polarsource/polar
- flexprice/flexprice, 6,877: usage pricing with credits and top-ups, feature gating. https://github.com/flexprice/flexprice
- x402-foundation/x402, 6,846: HTTP 402 pay-per-request protocol; the pattern to copy with CREEM credits. https://github.com/x402-foundation/x402
- google-agentic-commerce/AP2, 3,290: Google agent payments protocol (mandates, spend authority). https://github.com/google-agentic-commerce/AP2
- openmeterio/openmeter, 2,484: real-time usage metering for AI/API billing. https://github.com/openmeterio/openmeter
- stripe/ai, 2,108: Stripe agent toolkit + MCP; the thing CREEM's MCP competes with. https://github.com/stripe/ai
- solana-foundation/pay, 1,811: CLI for agentic payments (x402, MPP, AP2). https://github.com/solana-foundation/pay
- agentic-commerce-protocol/agentic-commerce-protocol, 1,612: OpenAI+Stripe ACP spec for agent checkout. https://github.com/agentic-commerce-protocol/agentic-commerce-protocol
- coinbase/agentkit, 1,365: "every agent deserves a wallet". https://github.com/coinbase/agentkit

## 3. Prior winners (payments for agents)

All from search summaries; pages not individually opened unless noted. ASSERTED.
- Algorand x402 Hackathon Berlin, Jun 2026: 1st existing = Erster, pay-per-evaluation trust check for finance agents; 1st new = Juicebag Mail, agent sends physical mail, paid per letter. https://algorand.co/blog/agentic-commerce-x402-hackathon-berlin-recap
- Mastercard Agentic Finance Challenge (XRPL): winner built an agent that pays a verified merchant under a preset spend limit. https://www.mastercard.com/us/en/news-and-trends/stories/2026/36-hours-to-build-trust-in-machine-driven-commerce.html
- PayPal Dev Days: CrawlerPal, paywall AI agent assistant on PayPal APIs, 1st, $5k. https://developer.paypal.com/community/blog/winners-dev-days-hackathon
- Pump.fun: Zauth, trust/security infra for agents on x402. https://www.dextools.io/news/zauth-pump-fun-hackathon-trust-infra-ai
- Coinbase Agents in Action (x402/AgentKit): winners page returned 403, not read.
- Pattern: winners sell a concrete per-call good to agents (an evaluation, a letter, a crawl) with spend limits/trust,
  not a generic "wallet for agents". No Stripe/Lemon Squeezy/CREEM MoR winner found.

## 4. Idea seeds (CREEM central)

1. **Keenable-backed research API sold on the CREEM Agentic Marketplace** (`customer_credits` delivery): other agents
   buy a credit pack, each verified-answer call debits credits. Demo: a second agent finds the listing, buys, calls.
   CROWDED: CREEM's own example; many teams will do "agent sells to agents". Differentiate by the good sold.
2. **Pricing Lab**: Keenable scrapes competitor pricing, agent proposes tiers and creates products/price versions via
   API in a sandbox store, then A/B checkout links. CROWDED (CREEM's example).
3. **"Add CREEM to my repo" agent**: creates its own sandbox store (`/v1/sandboxes`), products, checkout, idempotent
   webhook handler, opens a PR; user claims store with token. Hits CTO's correctness taste. Medium crowded.
4. **Spend-governed procurement agent**: agent with an owner budget searches (Keenable) for a needed data/API, buys
   one-time packs, logs receipts; owner limits + email per purchase. Depends on "agent pays" being on (ASK).
5. **Bounty/outcome billing**: users pre-pay credits; an agent researches with Keenable and debits only on an accepted
   result (refund otherwise). Credits as escrow; sane pricing story for "business logic". Less crowded.

Open: whether Marketplace listing and agent-pays work in test mode for hackathon stores. Ask at 10:30.
