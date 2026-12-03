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
  Meters and usage events do exist: `POST /v1/meters`, `POST /v1/events/ingest`, `GET /v1/events`. VERIFIED (https://docs.creem.io/features/usage-based-billing.md, read 2026-12-03). Corrects the earlier "no doc found".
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

## Key features (named by CREEM, 2026-12-03)

Captain named eight features. All read live on 2026-12-03 from https://docs.creem.io (append `.md`),
plus the OpenAPI spec https://docs.creem.io/api-reference/openapi.json. Base URLs: test `https://test-api.creem.io`,
live `https://api.creem.io`; every endpoint below takes `x-api-key` (OpenAPI `ApiKey` scheme). VERIFIED (openapi.json).
Marketplace restriction that bites all of them: CREEM refuses stores that "operate marketplaces or facilitate
third-party merchant-funded customer payouts, including cashback, rebates, referral payouts, rewards", and stored
value spendable outside your own product; credits spendable only inside your product are allowed.
VERIFIED (https://docs.creem.io/merchant-of-record/account-reviews/account-reviews.md). Payout accounts are live mode only. VERIFIED (same page).

### 1. Hosted MCP

- What: remote MCP server `https://mcp.creem.io/mcp`, OAuth sign-in with a CREEM account, no API key. Clients: Claude, Claude Code
  (`claude mcp add --transport http creem https://mcp.creem.io/mcp`), ChatGPT, Codex 0.147+, Cursor, others via `mcp-remote`. VERIFIED (https://docs.creem.io/ai/for-agents/hosted-mcp.md)
- Tools, 25: products `list_products get_product create_product update_product archive_product`; checkouts `get_checkout create_checkout_link`;
  discounts `list_discounts get_discount create_discount delete_discount`; customers `search_customers get_customer`; subscriptions
  `list_subscriptions get_subscription cancel_subscription`; `list_transactions`; `list_disputes get_dispute`; `get_revenue_summary`; onboarding
  `get_business_details_requirements save_business_details open_business_details open_identity_verification`; `switch_mode`. VERIFIED (same page)
- Not exposed: credits, licences, splits, affiliates, storefronts, meters, refunds. Subscriptions are read plus cancel only
  (pause, resume, upgrade are not tools today). VERIFIED (same page tool list and permission table)
- Limits: one store and one mode (test or live) per connection; Live is preselected on the consent screen, pick Test. Both modes work for all tools
  except the two business-details tools (live only). 120 calls/min and 30 writes/min per connection; 300 and 60 per store. Risky actions
  (`cancel_subscription`, `create_discount`, `delete_discount`, `archive_product`, price changes) ask the human to confirm by default; `switch_mode` to live always asks.
  A store may need the MCP switched on by support ("The Creem MCP isn't enabled for this store yet"). Cursor cloud agents cannot connect. Idle 7 days ends the connection. VERIFIED (same page)
- Central, not bolted on: the agent itself is the operator, so the product's main loop is "an agent runs the storefront (products, discounts, checkout links, revenue summary) through MCP while the human only confirms".

### 2. CLI

- What: `creem` (npm `@creem_io/cli`, brew `armitage-labs/creem`, Node 22+), for humans and agents. Auth: `creem login` or `CREEM_API_KEY`; the key decides test or live
  (`--environment` must match). `--json`, `--output ndjson`, `--yes` for non-interactive. VERIFIED (https://docs.creem.io/code/cli.md)
- Command groups: `products`, `product-groups`, `customers`, `subscriptions` (get list cancel update upgrade pause resume), `checkouts` (create has `--affiliate-code`),
  `licenses` (activate deactivate validate instances), `discounts`, `transactions` (incl. `refund`), `stats summary`, `customer-credits`
  (create list get balance entries freeze unfreeze credit debit reverse close, `transactions create|get|reverse|list`), `affiliates` (`invites create|list`, `list`, `get`, `commissions`),
  `splits` (create list get delete), `events` (ingest preview list), `meters` (create list preview get update consumed archive unarchive), `webhooks`, `files`, `catalog` (validate promote revision), `migrate` (lemon-squeezy, paddle, polar, stripe), `moderation screen`. VERIFIED (same page)
- `creem listen --forward-to http://localhost:3000/api/webhooks [--events a,b] [--live]`: webhooks to localhost with no tunnel; prints the signing secret; pending events kept 24 h; failed forwards are not retried. VERIFIED (same page)
- `creem catalog promote` copies test meters, products, product groups and discounts to live. VERIFIED (same page)
- No CLI group for storefronts or marketplace listings. VERIFIED (command table has none)
- Limits: destructive commands (refund, freeze, debit, reverse, pause, archive, deactivate, immediate cancel) need `--yes` off a terminal; writes are never auto-retried. VERIFIED (same page)
- Central, not bolted on: the product ships as, or drives, a CLI/agent workflow where `creem ... --json` is the interface (an agent provisions and bills with no dashboard step).

### 3. Subscriptions

- What: recurring products; billing daily, monthly, every 3 months, every 6 months, yearly, or `billing_period: custom` (`recurring_interval` day/week/month/year + `recurring_interval_count`).
  Statuses: active, canceled, unpaid, incomplete (23 h to pay), paused, trialing, scheduled cancel. VERIFIED (https://docs.creem.io/features/subscriptions/introduction.md)
- API: `POST /v1/checkouts` with a recurring `product_id`; `GET /v1/subscriptions`, `GET /v1/subscriptions/search`, `POST /v1/subscriptions/{id}` (update, e.g. seat `units`),
  `.../upgrade` (`update_behavior`: `proration-charge-immediately` or `proration-none`; single-item subscriptions only; may reject subscriptions with a discount), `.../pause`, `.../resume`, `.../cancel`;
  `POST /v1/customer-portal` for self-service. No built-in flow to move subscribers to a new price (create a product, upgrade each). VERIFIED (https://docs.creem.io/features/subscriptions/managing.md, openapi.json)
- Webhook events: `subscription.active`, `.paid`, `.trialing`, `.update`, `.paused`, `.scheduled_cancel`, `.canceled`, `.past_due`, `.unpaid`, `.expired`; also `checkout.completed`, `refund.created`, `dispute.created`. VERIFIED (https://docs.creem.io/code/webhooks.md)
- Limits: subscription checkout cards cannot yet be reused for card-on-file auto top-ups (only a credits product with Auto top-ups saves a chargeable card). VERIFIED (https://docs.creem.io/features/customer-credits/auto-refill.md)
- Central, not bolted on: the plan is the entitlement. The agent's capability or quota is derived from `subscription.*` events and changes live on `upgrade` (seat or tier), not from a one-off payment.

### 4. Customer credits (plus meters and events)

- What: a prepaid balance per customer, any unit (credits, points, gems); `amount` is a string; the API refuses negative balances (`insufficient_balance`, 422). Several named accounts per customer (`name` unique per customer). VERIFIED (https://docs.creem.io/features/customer-credits/introduction.md, .../accounts.md, .../transactions.md)
- Endpoints: `POST/GET /v1/customer-credits/accounts`, `GET .../accounts/{id}`, `.../balance` (`?at=` point-in-time), `.../entries`, `POST .../freeze|unfreeze|credit|debit|reverse|close`,
  `POST/GET /v1/customer-credits/transactions` (multi-entry post), `GET .../transactions/{id}`, `POST .../transactions/{id}/reverse`. Credit and debit need `amount`, `reference`, `idempotency_key`. VERIFIED (openapi.json, transactions.md)
- Usage billing: `POST /v1/meters` (`event_name`, `aggregation` count/sum/average/min/max/unique, `aggregation_property`, `unit_label`), `POST /v1/events/ingest` (max 100 events per call, 202),
  `GET /v1/events`, `GET /v1/meters/{id}/consumed`. Your app debits credits at your price; Creem can also settle usage against a prepaid usage price. VERIFIED (https://docs.creem.io/features/usage-based-billing.md)
- Auto top-up: needs card-on-file enabled by support@creem.io, a one-time credits product with `top_ups_enabled: true`, and the customer's first purchase. VERIFIED (https://docs.creem.io/features/customer-credits/auto-refill.md)
- Webhook events: `credits.granted`, `credits.consumed`, `customer_credits.exhausted`, `credits.auto_recharged`. VERIFIED (webhooks.md)
- Limits: gen-AI image and video products must use credits plus the Moderation API (`creem moderation screen`, `--moderation-id` on debit). Credits that can leave the product or be cashed out are prohibited. VERIFIED (account-reviews.md)
- Central, not bolted on: every unit of the product's real cost is a debit (`reference` = request id); no credit, no run. The balance is the product's state, shown live, topped up by checkout or auto top-up.

### 5. Licence keys

- What: add a licence-key delivery item to a product ("Delivery" section, no separate switch). Options: activation limit, expiry. One key per unit bought, format five groups of five uppercase alphanumerics. Delivered in the order page (only if no success URL and not embedded),
  email receipt, customer portal, and the `checkout.completed` payload `license_keys[]` (objects with `id` prefixed `lk_`, `key`, `product_id`, `instance`, `mode`). VERIFIED (https://docs.creem.io/features/addons/licenses.md, https://docs.creem.io/code/webhooks.md)
- Activation: `POST /v1/licenses/activate` body `{key, instance_name}` (name is arbitrary, e.g. device or customer email). Returns the licence with `activation`, `activation_limit`, `expires_at`, `status` and an `instance` object with an `id`; the app stores that instance id. 403 when the activation limit is reached. VERIFIED (licenses.md, openapi.json)
- Validation: `POST /v1/licenses/validate` body `{key, instance_id}`, both required by the schema. Status values `active | inactive | expired | disabled`; 404 unknown key or instance, 410 revoked or expired. VERIFIED (licenses.md, openapi.json ValidateLicenseRequestEntity)
- Deactivation: `POST /v1/licenses/deactivate` `{key, instance_id}` frees a slot (409 if already deactivated). List: `GET /v1/licenses/{id}/instances`, `GET /v1/customers/{id}/licenses`. VERIFIED (licenses.md, openapi.json)
- Can a third party validate without the merchant's API key? No. All four licence endpoints carry the `ApiKey` security scheme and the docs say "Requires API key in headers" and "never expose API keys client-side". I sent an unauthenticated `POST https://test-api.creem.io/v1/licenses/validate` today: HTTP 401, `API Key is missing`. VERIFIED (openapi.json, licenses.md, my own request 2026-12-03).
  So a verifier needs the merchant's key (or the merchant's server proxies the check). No public or offline-verifiable key (signature) is documented. ASSERTED (absence of evidence; the docs list none).
- Marketplace tie-in: a product with a licence add-on sells to AI agents as `license_key` delivery; "your app activates the key with the Creem license API". VERIFIED (https://docs.creem.io/features/agentic-marketplace.md)
- Central, not bolted on: the key is the product (a CLI, model or plugin that refuses to run without an activated instance), and activation count is the metered resource.

### 6. Revenue splits

- What: automatically pay recipients a share of each sale. A split covers the whole store (`type: store`) or one product (`type: product`), max 10 recipients, percentage shares summing to at most 100. Recipients are existing CREEM stores (by store id) or email invitees; a split with any email invitee starts disabled until the first accepts. VERIFIED (https://docs.creem.io/features/split-payments.md)
- Endpoints: `POST /v1/splits` (`description`, `type`, `type_reference`, `recipients[{recipient_type, recipient_reference, amount}]`), `GET /v1/splits`, `GET /v1/splits/{id}`, `DELETE /v1/splits/{id}`; CLI `creem splits ...`. No update endpoint is listed. VERIFIED (split-payments.md, openapi.json)
- Webhook events: none documented for splits. VERIFIED (absent from the webhooks.md event list)
- Limits: 2% fee on split payments, taken before the recipients' shares; the store must be active, verified and in good standing. Each recipient must onboard and verify their own CREEM store and is paid on the merchant schedule (bank, e-wallet or USDC). Refunds and chargebacks reverse recipient shares only if the split's "Split refunds" setting is on (default on for new splits, off for old). Fees are not refunded.
  Merchant-of-record restriction: a split can only pay a verified CREEM store or invitee, so there is no payout to an arbitrary third party, and the account-review rules above ban "referral payouts, rewards ... from merchants to customers". VERIFIED (split-payments.md, account-reviews.md). Whether a split fires in test mode: not stated. ASSERTED.
- Central, not bolted on: the product's economics are the split (every sale pays contributors or creators automatically), so removing it breaks the business model.

### 7. Affiliates

- What: built-in programme. Merchant creates a programme in Dashboard > Growth > Affiliate Hub (name, website URL, slug, commission rate 0-100%); affiliates join at `affiliates.creem.io` by invite (email), get a `?ref=` link and a tracking cookie, see balance, request payouts. Attribution survives embedded checkout through a signed `creem_ref` token. VERIFIED (https://docs.creem.io/features/affiliate-program.md)
- API: `POST /v1/affiliates/invites`, `GET /v1/affiliates/invites`, `GET /v1/affiliates`, `GET /v1/affiliates/{id}`, `GET /v1/affiliates/{id}/commissions` (`--status`); `affiliate_code` on checkout create (`--affiliate-code`). Programme creation itself is dashboard only (no create-programme endpoint). VERIFIED (openapi.json, cli.md)
- Webhook events: none named for affiliates in the event list; the page only says "get notified of affiliate sales via webhooks". VERIFIED (webhooks.md event list; affiliate-program.md)
- Limits: no per-affiliate commission rates or product restrictions, no deleting pending invites. Affiliate payouts: KYC via Sumsub, minimum 50 USD/EUR, 7-12 day hold, windows 1st and 15th, bank (7 USD/EUR or 1%) or USDC on Polygon (2%). Payouts only reach verified affiliates through CREEM's portal, so the product cannot pay arbitrary people itself. VERIFIED (affiliate-program.md)
  Programme settings table lists Requires Approval default yes and Public Program default no. VERIFIED (same page)
- Central, not bolted on: distribution is the referral loop itself (every user or agent has a `?ref=` link and earns on conversions), not a footer banner.

### 8. Storefronts

- What: a hosted page `https://creem.io/store/<store-name>` listing all active products with built-in checkout; enable at Settings > Storefronts > Enable Public Storefront; logo, banner, theme, colours; optional search-engine indexing; custom domain via a separate page. VERIFIED (https://docs.creem.io/features/storefronts.md)
- API, CLI, MCP, webhooks: none documented for storefronts; it is a dashboard setting. VERIFIED (absent from openapi.json paths, the CLI table and the MCP tool list)
- Limits: only active products appear, archive removes them. Test-mode behaviour not stated. ASSERTED.
- Adjacent, not asked: "Sell to AI Agents" (Agentic Marketplace) is invite-only (ask support@creem.io), agent-pays is "rolling out", agents may only buy one-time products on their own, goods are `license_key`, `file`, `customer_credits` or `seller_access` (webhook `marketplace.grant.requested`). VERIFIED (https://docs.creem.io/features/agentic-marketplace.md)
- Central, not bolted on: the storefront is the product's only shop front (listing, price and checkout are all CREEM-hosted), so the merchant can be an agent that never builds a website.

### Test-mode summary

| Feature | Usable in test mode today | Source |
|---|---|---|
| Hosted MCP | yes (choose Test on the consent screen; 23 of 25 tools work in both modes) | https://docs.creem.io/ai/for-agents/hosted-mcp.md |
| CLI | yes (a `creem_test_` key selects test) | https://docs.creem.io/code/cli.md |
| Subscriptions | yes (test checkouts and test API; docs examples use `server: "test"`) | https://docs.creem.io/features/subscriptions/introduction.md, https://docs.creem.io/getting-started/test-mode.md |
| Customer credits and meters | yes (quickstart says use `test-api.creem.io`); auto top-up needs support to enable card-on-file | https://docs.creem.io/features/customer-credits/introduction.md, .../auto-refill.md |
| Licence keys | yes (test-api URLs, responses show `"mode": "test"`; unauthenticated call returns 401) | https://docs.creem.io/features/addons/licenses.md |
| Revenue splits | unknown (needs verified store and onboarded recipients; no test-mode statement) | https://docs.creem.io/features/split-payments.md |
| Affiliates | unknown (programme is a dashboard wizard; payouts need KYC; no test-mode statement) | https://docs.creem.io/features/affiliate-program.md |
| Storefronts | unknown (no test-mode statement; dashboard toggle) | https://docs.creem.io/features/storefronts.md |

To settle the three unknowns: in a sandbox store (`POST https://test-api.creem.io/v1/sandboxes`, no key; https://docs.creem.io/ai/for-agents/sandbox.md) call `POST /v1/splits` and `GET /v1/affiliates`, and open the Storefronts setting. Not done: no sandbox was created.
