# CREEM

> ## ⭐ CREEM's 3 core features for this hackathon (read in docs/creem/, 2026-12-02)
> 1. **Customer Credits + usage meters**: a balance per customer; credit, debit, reverse, freeze; meters count usage events and charge from credits; auto-refill. The way to bill agents per call. (credits-usage-metering.md)
> 2. **Agent sandbox**: one call with no API key gives an agent its own test store and a `creem_test_` key; a human claims it later with a token. (test-mode-sandbox.md, "Start Without an Account")
> 3. **Agentic Marketplace**: AI agents search CREEM listings, buy, and get a license key, file or credits; owner sets spending limits; selling is invite-only (ask support@creem.io / the 10:30 workshop). (llms-full.md)
>
> Basics: products (one-time, subscription, seats, trials, pay-what-you-want), hosted/embedded checkout, subscriptions (upgrade, pause, cancel), card-on-file charges, webhooks, license keys, discounts, customer portal. As merchant of record CREEM handles tax, invoices, refunds, payouts. Fee 3.9% + $0.40. Test card 4111 1111 1111 1111.


Owner topic: CREEM as a main-track sponsor: company, product surface, what to build with it.
Researched 2026-12-02 with WebSearch/WebFetch. Facts carry VERIFIED (source) or ASSERTED.
Workshop: Thu 3 Dec 10:30 (see notes/HACKATHON.md).

## What it is

- Merchant of record (MoR) for SaaS/AI: it is the legal seller, handles payments, tax collection and
  remittance, invoicing, fraud, chargebacks. Based in Tallinn. VERIFIED (https://tech.eu/2026/09/17/creem-secures-eur5m-to-build-financial-infrastructure-for-ai-native-startups/)
- Fees: 3.9% + $0.40 per successful transaction, no monthly/setup fee; payouts 1st and 15th,
  to bank or USDC wallet; revenue splits for co-founders/affiliates; credit wallets, usage billing,
  custom meters, subscriptions listed. VERIFIED (https://www.creem.io/pricing)

## Team and funding

- Founders Gabriel Ferraz (CEO) and Alec Erasmus, ex-Google and Adyen. ASSERTED (search summary of
  tech.eu / therecursive coverage; confirm on LinkedIn before quoting). LinkedIn/X handles not verified.
- Seed €5M, Sep 2026, led by Inovo VC with Practica Capital and Antler; ~€7M total after a 2025
  pre-seed (reported €1.8M or $2.1M, sources disagree). Money goes to "Creem 2.0", beyond classic MoR.
  VERIFIED (https://tech.eu/2026/09/17/creem-secures-eur5m-to-build-financial-infrastructure-for-ai-native-startups/,
  https://nordic9.com/news/creem-raised-5m-in-seed-funding-led-by-inovo/)
- Antler is also the Day-2 afterparty host; possible tie, not checked.

## Product surface

Docs index: https://docs.creem.io/llms.txt (append `.md` to any docs URL for raw markdown). VERIFIED
- Auth: `x-api-key` header. Test base `https://test-api.creem.io`, live `https://api.creem.io`.
  Test keys start `creem_test_`. VERIFIED (https://docs.creem.io/getting-started/test-mode.md)
- API reference: https://docs.creem.io/api-reference/introduction.md ; errors: .../error-codes.md
- SDKs: TypeScript `npm install creem`, Next.js adapter, Better Auth plugin, CLI.
  VERIFIED (https://docs.creem.io/code/sdks/typescript.md, .../nextjs.md, .../better-auth.md, https://docs.creem.io/code/cli.md)
- Hosted MCP: `https://mcp.creem.io/mcp`, OAuth sign-in, no key. VERIFIED (https://docs.creem.io/ai/for-agents/hosted-mcp.md)
- Webhooks: https://docs.creem.io/code/webhooks.md. Events seen: `checkout.completed`,
  `subscription.active`, `subscription.canceled`. VERIFIED (quickstart)
- Customer credits: `POST /v1/customer-credits/accounts` (`customer_id`, name e.g. `prepaid_balance`,
  `unit_label`), then `/credit` and `/debit` on the account, then read balance.
  VERIFIED (https://docs.creem.io/features/customer-credits/introduction, https://docs.creem.io/guides/customer-credits-recipes)
  A meter/usage-event API is listed on the pricing page but I found no doc for it: unverified.
- Test card `4111 1111 1111 1111`, any future expiry, any CVC. VERIFIED (quickstart)
- Rate limits: not found. Unknown.

### Quickstart (VERIFIED, https://docs.creem.io/getting-started/quickstart.md)

```ts
import { Creem } from "creem";
export const creem = new Creem({ apiKey: process.env.CREEM_API_KEY!, server: "test" });

const checkout = await creem.checkouts.create({ productId, successUrl: `${APP_URL}/success` });
// redirect to checkout.checkoutUrl

import { constructWebhookEventEntity } from "creem/webhooks";
const event = await constructWebhookEventEntity(await req.text(), req.headers,
  { secret: process.env.CREEM_WEBHOOK_SECRET! });
switch (event.eventType) { case "checkout.completed": /* grant access */ }
```

### Gotchas (VERIFIED from quickstart unless marked)

- Products must exist first (`prod_...`); create in dashboard or via API/MCP.
- Verify webhooks on the raw body (`req.text()`), not parsed JSON.
- Use webhooks, not the success redirect, as the source of truth (redirect carries `checkout_id`,
  `order_id`, `customer_id`, `product_id`).
- Webhooks need a public URL; in a hackathon that means a tunnel or a deploy. ASSERTED (general).
- `server: "test"` vs live must match the key.

## What they want built

- The hackathon page's CREEM ideas: Pricing Lab (Keenable Search + SELECT + Time Machine to price
  from competitor data, tiers created in a CREEM sandbox); an agent that adds payments to a repo and
  opens a PR with checkout + webhooks; an agent that sells to agents, paid per request in CREEM credits.
  VERIFIED (notes/HACKATHON.md)
- Their pitch is "billing for AI-native companies" and credits/usage billing, so credit wallets are
  likely the feature they most want shown. ASSERTED (inferred from funding coverage + pricing page).
- Past hackathons they sponsored / winners: searched, found nothing. Unknown; ask at the 10:30 workshop.

## Making CREEM central (not a bolted-on checkout)

- Spend that maps to real cost: each agent action burns CREEM credits via `/debit`; top-ups via checkout.
- Product/price objects created programmatically by the agent (via API or MCP), not by hand.
- Webhook-driven state: `checkout.completed` unlocks the agent run, live in the demo.
See keenable.md for joint ideas.

## Round 4: recent writing (2026-12-02)

- No changelog found: creem.io/changelog and docs.creem.io/changelog both return 404. X was not fetched.
- ASSERTED (https://digg.com/tech/p4j84ljk): a user reported "a ton of updates" around 2026-09-17. Unverified.
- Docs list payment methods (https://docs.creem.io/merchant-of-record/finance/payment-methods), but no dated new features were found. Revenue splits are an older feature.
- Gap: no evidence on the fresh features Creem would want to see used. To settle it, ask the Creem team or check their X feed by hand.
