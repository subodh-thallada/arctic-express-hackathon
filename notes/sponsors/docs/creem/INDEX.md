# CREEM docs offline index

Fetched 2026-12-02 with curl from https://docs.creem.io. Topic files are verbatim page extracts of llms-full.txt, grouped by topic; each page keeps its own `Source:` line. Nothing was rewritten except QUICKSTART.md.

| File | What | Source |
|---|---|---|
| llms-full.md | Raw llms-full.txt, all 218 pages (1.17 MB) | https://docs.creem.io/llms-full.txt |
| llms.md | Raw llms.txt page index | https://docs.creem.io/llms.txt |
| openapi.json | Raw OpenAPI 3.0 spec, 74 paths, full request/response schemas (endpoint pages in llms-full carry only a one-line summary) | https://docs.creem.io/api-reference/openapi.json |
| QUICKSTART.md | Hand-written TS flow, typechecked against creem@2.1.0 | see per-snippet citations |

## auth-and-api-basics.md

- Introduction: https://docs.creem.io/api-reference/introduction
- Quickstart: https://docs.creem.io/getting-started/quickstart
- Ship Software. Get Paid Globally.: https://docs.creem.io/index

## test-mode-sandbox.md

- Test Mode: https://docs.creem.io/getting-started/test-mode
- Start Without an Account: https://docs.creem.io/ai/for-agents/sandbox

## products.md

- Create Your First Product: https://docs.creem.io/guides/create-your-first-product
- One Time Payments: https://docs.creem.io/features/one-time-payment
- Pay What You Want: https://docs.creem.io/features/pay-what-you-want
- Product Bundles: https://docs.creem.io/features/product-bundles
- Trials: https://docs.creem.io/features/trials
- Seat Based Billing: https://docs.creem.io/features/seat-based-billing
- Creates a product, or updates the one with the same external_id: https://docs.creem.io/api-reference/endpoint/create-product
- Get a product by ID: https://docs.creem.io/api-reference/endpoint/get-product
- List all products: https://docs.creem.io/api-reference/endpoint/search-products
- Update a product: https://docs.creem.io/api-reference/endpoint/update-product
- Archive a product: https://docs.creem.io/api-reference/endpoint/archive-product
- List the price versions of a product: https://docs.creem.io/api-reference/endpoint/list-product-prices
- Create a product group: https://docs.creem.io/api-reference/endpoint/create-product-group
- Retrieve a product group: https://docs.creem.io/api-reference/endpoint/get-product-group
- List product groups: https://docs.creem.io/api-reference/endpoint/list-product-groups
- Update a product group: https://docs.creem.io/api-reference/endpoint/update-product-group
- Delete a product group: https://docs.creem.io/api-reference/endpoint/delete-product-group
- Add a product to a product group: https://docs.creem.io/api-reference/endpoint/add-product-to-product-group
- Remove a product from a product group: https://docs.creem.io/api-reference/endpoint/remove-product-from-product-group

## checkout.md

- Creating a Checkout Session: https://docs.creem.io/guides/create-checkout-session
- Checkout API: https://docs.creem.io/features/checkout/checkout-api
- Checkout Link: https://docs.creem.io/features/checkout/checkout-link
- Checkout Custom Fields: https://docs.creem.io/features/checkout/checkout-custom-fields
- Checkout Customization: https://docs.creem.io/features/checkout/checkout-customization
- Checkout Localization: https://docs.creem.io/features/checkout/checkout-localization
- Embedded Checkout: https://docs.creem.io/features/checkout/embedded-checkout
- Creates a new checkout session: https://docs.creem.io/api-reference/endpoint/create-checkout
- Retrieve a checkout session: https://docs.creem.io/api-reference/endpoint/get-checkout

## subscriptions.md

- Subscriptions: https://docs.creem.io/features/subscriptions/introduction
- Managing Subscriptions: https://docs.creem.io/features/subscriptions/managing
- Refunds and Cancellations: https://docs.creem.io/features/subscriptions/refunds-and-cancellations
- Retrieve a subscription: https://docs.creem.io/api-reference/endpoint/get-subscription
- List all subscriptions: https://docs.creem.io/api-reference/endpoint/search-subscriptions
- Update a subscription: https://docs.creem.io/api-reference/endpoint/update-subscription
- Upgrade a subscription to a different product: https://docs.creem.io/api-reference/endpoint/upgrade-subscription
- Cancel a subscription: https://docs.creem.io/api-reference/endpoint/cancel-subscription
- Pause a subscription: https://docs.creem.io/api-reference/endpoint/pause-subscription
- Resume a subscription: https://docs.creem.io/api-reference/endpoint/resume-subscription

## customers.md

- Customer Portal: https://docs.creem.io/features/customer-portal
- Card-on-file Charges: https://docs.creem.io/features/card-on-file-charges
- Charge a customer: https://docs.creem.io/api-reference/charge-customer
- Create a customer: https://docs.creem.io/api-reference/endpoint/create-customer
- Retrieve a customer: https://docs.creem.io/api-reference/endpoint/get-customer
- List all customers: https://docs.creem.io/api-reference/endpoint/list-customers
- Update a customer: https://docs.creem.io/api-reference/endpoint/update-customer
- Generate Customer Links: https://docs.creem.io/api-reference/endpoint/create-customer-billing
- List customer orders: https://docs.creem.io/api-reference/endpoint/list-customer-orders
- List customer subscriptions: https://docs.creem.io/api-reference/endpoint/list-customer-subscriptions
- List customer licenses: https://docs.creem.io/api-reference/endpoint/list-customer-licenses
- Get a transaction by ID: https://docs.creem.io/api-reference/endpoint/get-transaction
- List all transactions: https://docs.creem.io/api-reference/endpoint/get-transactions

## credits-usage-metering.md

- Customer Credits: https://docs.creem.io/features/customer-credits/introduction
- Accounts: https://docs.creem.io/features/customer-credits/accounts
- Transactions: https://docs.creem.io/features/customer-credits/transactions
- Auto-refill: https://docs.creem.io/features/customer-credits/auto-refill
- Customer Credits Recipes: https://docs.creem.io/guides/customer-credits-recipes
- Usage-Based Billing: https://docs.creem.io/features/usage-based-billing
- Build a Safe, Metered AI Image and Video Generator with Creem: https://docs.creem.io/guides/safe-metered-ai-image-video-generator
- Create a customer credits account: https://docs.creem.io/api-reference/endpoint/create-credits-account
- Retrieve a customer credits account: https://docs.creem.io/api-reference/endpoint/get-credits-account
- Get account balance: https://docs.creem.io/api-reference/endpoint/get-credits-account-balance
- List customer credits accounts: https://docs.creem.io/api-reference/endpoint/list-credits-accounts
- List account entries: https://docs.creem.io/api-reference/endpoint/list-credits-entries
- List transactions by reference: https://docs.creem.io/api-reference/endpoint/list-credits-transactions
- Retrieve a transaction: https://docs.creem.io/api-reference/endpoint/get-credits-transaction
- Post a transaction: https://docs.creem.io/api-reference/endpoint/post-credits-transaction
- Credit an account: https://docs.creem.io/api-reference/endpoint/credit-account
- Debit an account: https://docs.creem.io/api-reference/endpoint/debit-account
- Reverse a transaction: https://docs.creem.io/api-reference/endpoint/reverse-credits-transaction
- Reverse a transaction: https://docs.creem.io/api-reference/endpoint/reverse-credits-transaction-by-id
- Freeze an account: https://docs.creem.io/api-reference/endpoint/freeze-credits-account
- Unfreeze an account: https://docs.creem.io/api-reference/endpoint/unfreeze-credits-account
- Close an account: https://docs.creem.io/api-reference/endpoint/close-credits-account
- Create a meter: https://docs.creem.io/api-reference/endpoint/create-meter
- Retrieve a meter: https://docs.creem.io/api-reference/endpoint/get-meter
- List meters: https://docs.creem.io/api-reference/endpoint/list-meters
- Update a meter: https://docs.creem.io/api-reference/endpoint/update-meter
- Archive a meter: https://docs.creem.io/api-reference/endpoint/archive-meter
- Unarchive a meter: https://docs.creem.io/api-reference/endpoint/unarchive-meter
- Preview an unsaved meter definition: https://docs.creem.io/api-reference/endpoint/preview-meter
- Preview an existing meter: https://docs.creem.io/api-reference/endpoint/preview-existing-meter
- Get consumed units for a customer: https://docs.creem.io/api-reference/endpoint/get-meter-consumed-units
- Ingest usage events: https://docs.creem.io/api-reference/endpoint/ingest-usage-events
- List usage events: https://docs.creem.io/api-reference/endpoint/list-usage-events
- Preview usage events: https://docs.creem.io/api-reference/endpoint/preview-usage-events

## license-keys.md

- License Keys: https://docs.creem.io/features/addons/licenses
- Activates a license key: https://docs.creem.io/api-reference/endpoint/activate-license
- Validates a license key or instance: https://docs.creem.io/api-reference/endpoint/validate-license
- Deactivate a license key instance: https://docs.creem.io/api-reference/endpoint/deactivate-license
- List license instances: https://docs.creem.io/api-reference/endpoint/list-license-instances

## discounts.md

- Discount Codes: https://docs.creem.io/features/discounts
- Creates a discount, or updates the one with the same external_id: https://docs.creem.io/api-reference/endpoint/create-discount-code
- Retrieve discount: https://docs.creem.io/api-reference/endpoint/get-discount-code
- Update a discount: https://docs.creem.io/api-reference/endpoint/update-discount-code
- Delete a discount: https://docs.creem.io/api-reference/endpoint/delete-discount-code
- Search discounts: https://docs.creem.io/api-reference/endpoint/search-discounts

## webhooks.md

- Webhooks: https://docs.creem.io/code/webhooks
- Create a webhook endpoint: https://docs.creem.io/api-reference/endpoint/create-webhook
- Retrieve a webhook endpoint: https://docs.creem.io/api-reference/endpoint/get-webhook
- List webhook endpoints: https://docs.creem.io/api-reference/endpoint/list-webhooks
- Update a webhook endpoint: https://docs.creem.io/api-reference/endpoint/update-webhook
- Delete a webhook endpoint: https://docs.creem.io/api-reference/endpoint/delete-webhook
- Retrieve a webhook signing secret: https://docs.creem.io/api-reference/endpoint/get-webhook-secret
- List pending events for a CLI webhook endpoint: https://docs.creem.io/api-reference/endpoint/list-pending-webhook-events
- Acknowledge a CLI webhook event: https://docs.creem.io/api-reference/endpoint/acknowledge-webhook-event

## refunds.md

- Refunds and Chargebacks: https://docs.creem.io/merchant-of-record/finance/refunds-and-chargebacks
- Refund a payment: https://docs.creem.io/api-reference/endpoint/refund-payment

## typescript-sdk.md

- TypeScript: https://docs.creem.io/code/sdks/typescript
- SDK Wrapper (creem_io, deprecated): https://docs.creem.io/code/sdks/typescript-wrapper
- Migrate from creem_io: https://docs.creem.io/code/sdks/migrate-from-creem-io
- Creem Next.js Template: https://docs.creem.io/code/sdks/templates

## nextjs-adapter.md

- Next.js adapter: https://docs.creem.io/code/sdks/nextjs
- Creem Checkout Next.js Demo: https://docs.creem.io/code/community/creem-checkout-nextjs-demo

## better-auth-plugin.md

- Overview: https://docs.creem.io/code/sdks/better-auth
- Quickstart: https://docs.creem.io/code/sdks/better-auth/quickstart
- Configuration: https://docs.creem.io/code/sdks/better-auth/configuration
- Server API: https://docs.creem.io/code/sdks/better-auth/server
- Client API: https://docs.creem.io/code/sdks/better-auth/client
- Webhooks and access: https://docs.creem.io/code/sdks/better-auth/webhooks
- Migration: https://docs.creem.io/code/sdks/better-auth/migration

## cli.md

- Creem CLI: https://docs.creem.io/code/cli
- Promote test to live: https://docs.creem.io/code/cli-promote
- Creem CLI: https://docs.creem.io/ai/for-agents/cli
- Creem CLI: https://docs.creem.io/ai/for-humans/cli

## mcp-and-ai-agents.md

- AI Integration: https://docs.creem.io/ai/introduction
- Hosted MCP Server: https://docs.creem.io/ai/for-agents/hosted-mcp
- Skill Files: https://docs.creem.io/ai/for-agents/skill-files
- Store Monitoring: https://docs.creem.io/ai/for-agents/store-monitoring
- Use Creem in Claude and ChatGPT: https://docs.creem.io/ai/for-humans/ai-assistants
- Getting Started: https://docs.creem.io/ai/for-humans/getting-started
- AI Agents: https://docs.creem.io/code/sdks/ai-agents

## error-codes-and-rate-limits.md

- Error Handling: https://docs.creem.io/api-reference/error-codes

## convex-component.md

- Advanced: https://docs.creem.io/code/sdks/convex/advanced
- Concepts: https://docs.creem.io/code/sdks/convex/concepts
- Entitlements & Account UI: https://docs.creem.io/code/sdks/convex/entitlements
- Integration Guide: https://docs.creem.io/code/sdks/convex/integration
- Migration: https://docs.creem.io/code/sdks/convex/migration
- One-Time Products & Credits: https://docs.creem.io/code/sdks/convex/one-time-and-credits
- Quickstart: https://docs.creem.io/code/sdks/convex/quickstart
- Component Reference: https://docs.creem.io/code/sdks/convex/reference
- Subscriptions: https://docs.creem.io/code/sdks/convex/subscriptions

## other-pages.md

- Confirm an uploaded file: https://docs.creem.io/api-reference/endpoint/confirm-file-upload
- Create an affiliate invitation: https://docs.creem.io/api-reference/endpoint/create-affiliate-invite
- Upload a file: https://docs.creem.io/api-reference/endpoint/create-file-upload
- Create a split: https://docs.creem.io/api-reference/endpoint/create-split
- Delete a split: https://docs.creem.io/api-reference/endpoint/delete-split
- Get the revision of the store's catalog: https://docs.creem.io/api-reference/endpoint/get-catalog-revision
- Get store metrics summary: https://docs.creem.io/api-reference/endpoint/get-stats-summary
- List affiliate commissions: https://docs.creem.io/api-reference/endpoint/list-affiliate-commissions
- List affiliate invitations: https://docs.creem.io/api-reference/endpoint/list-affiliate-invites
- List all affiliates: https://docs.creem.io/api-reference/endpoint/list-affiliates
- List all splits: https://docs.creem.io/api-reference/endpoint/list-splits
- Promote the test catalog to live (meters, products, product groups and discounts): https://docs.creem.io/api-reference/endpoint/promote-catalog
- Retrieve an affiliate: https://docs.creem.io/api-reference/endpoint/retrieve-affiliate
- Retrieve a split: https://docs.creem.io/api-reference/endpoint/retrieve-split
- Screen a prompt: https://docs.creem.io/api-reference/endpoint/screen-prompt
- Validate a batch of catalog writes together, without writing anything: https://docs.creem.io/api-reference/endpoint/validate-catalog
- Community Resources: https://docs.creem.io/code/community/community-resources
- SaaSKit: https://docs.creem.io/code/community/community-resources/boilerplates/saaskit
- Krema: https://docs.creem.io/code/community/krema
- Nuxt Creem: https://docs.creem.io/code/community/nuxt-creem
- SaaSKit: https://docs.creem.io/code/community/saaskit
- Supastarter: https://docs.creem.io/code/community/supastarter
- Code Blocks: https://docs.creem.io/essentials/code
- Markdown Syntax: https://docs.creem.io/essentials/markdown
- Navigation: https://docs.creem.io/essentials/navigation
- Reusable Snippets: https://docs.creem.io/essentials/reusable-snippets
- Abandoned Cart Recovery: https://docs.creem.io/features/addons/abandoned-cart-recovery
- File Downloads: https://docs.creem.io/features/addons/file-downloads
- GitHub Repository Access: https://docs.creem.io/features/addons/github-repository-access
- Private Notes: https://docs.creem.io/features/addons/private-notes
- Affiliate Program: https://docs.creem.io/features/affiliate-program
- Sell to AI Agents: https://docs.creem.io/features/agentic-marketplace
- Custom Domains: https://docs.creem.io/features/custom-domains
- Moderation: https://docs.creem.io/features/moderation
- Referral Program: https://docs.creem.io/features/referral-program
- Short Links: https://docs.creem.io/features/short-links
- Revenue Splits: https://docs.creem.io/features/split-payments
- Storefronts: https://docs.creem.io/features/storefronts
- I can't log in to the Customer Portal: https://docs.creem.io/for-customers/cant-log-in-to-customer-portal
- How to cancel a subscription: https://docs.creem.io/for-customers/how-to-cancel-subscription
- How to update payment method: https://docs.creem.io/for-customers/how-to-update-payment-method
- Why did Creem charge me: https://docs.creem.io/for-customers/why-creem-charged-me
- Dashboard Overview: https://docs.creem.io/getting-started/dashboard-overview
- Migrate from Lemon Squeezy: https://docs.creem.io/getting-started/migrate/lemon-squeezy
- Lemon Squeezy migration: technical guide: https://docs.creem.io/getting-started/migrate/lemon-squeezy/technical-guide
- Migrate from Polar: https://docs.creem.io/getting-started/migrate/polar
- Migrate from Stripe: https://docs.creem.io/getting-started/migrate/stripe
- Mobile App: https://docs.creem.io/getting-started/mobile-app
- Run Your Affiliate Program via API: https://docs.creem.io/guides/affiliate-program-via-api
- FAQ: https://docs.creem.io/guides/faq
- Guides Overview: https://docs.creem.io/guides/introduction
- How to Sell Canva Templates: https://docs.creem.io/guides/sell-canva-templates
- Sell Framer Templates with Instant Remix Links: https://docs.creem.io/guides/sell-framer-templates-instant-remix-links
- Affonso Affiliate Program Integration: https://docs.creem.io/integrations/affonso
- Evendeals: https://docs.creem.io/integrations/evendeals
- Framer: https://docs.creem.io/integrations/framer
- LinkJolt Affiliate Program Integration: https://docs.creem.io/integrations/linkjolt
- Referly Affiliate Program Integration: https://docs.creem.io/integrations/referly
- Refgrow Affiliate Program Integration: https://docs.creem.io/integrations/refgrow
- Rekomi Affiliate Program Integration: https://docs.creem.io/integrations/rekomi
- Strapi: https://docs.creem.io/integrations/strapi
- Account Reviews: https://docs.creem.io/merchant-of-record/account-reviews/account-reviews
- AI Wrapper Compliance: https://docs.creem.io/merchant-of-record/account-reviews/ai-wrapper-compliance
- Gen AI Requirements: https://docs.creem.io/merchant-of-record/account-reviews/gen-ai-requirements
- Technical Integration Guide: https://docs.creem.io/merchant-of-record/account-reviews/gen-ai-technical-integration-guide
- How to Request a Re-Review: https://docs.creem.io/merchant-of-record/account-reviews/re-review-guide
- If your account was rejected: https://docs.creem.io/merchant-of-record/account-reviews/rejected-accounts
- Payments: https://docs.creem.io/merchant-of-record/finance/payment-methods
- Payout Accounts: https://docs.creem.io/merchant-of-record/finance/payout-accounts
- Payouts: https://docs.creem.io/merchant-of-record/finance/payouts
- Supported Countries: https://docs.creem.io/merchant-of-record/supported-countries
- What is a Merchant of Record: https://docs.creem.io/merchant-of-record/what-is

## Where to look for things not in their own file

- Rate limits: no dedicated page. Per-store limits and `rate_limited` are on the sandbox page (test-mode-sandbox.md, "Store limits count test-mode and live-mode calls separately"); `429` + `Retry-After` in the same page and auth-and-api-basics.md ("Response Codes").
- Auth: `x-api-key` header; prod `https://api.creem.io`, test `https://test-api.creem.io` (auth-and-api-basics.md, test-mode-sandbox.md, openapi.json `servers`).
- Webhook retry policy: 30 s, 5 min, 30 min, 6 h, 5 attempts, never after 24 h (getting-started/quickstart in auth-and-api-basics.md).
- Known doc/SDK mismatch: usage-based-billing shows `debitAccount({ creditDebitRequestDto })`; creem@2.1.0 types require `debitRequestDto` (creditAccount does use `creditDebitRequestDto`). See QUICKSTART.md.
