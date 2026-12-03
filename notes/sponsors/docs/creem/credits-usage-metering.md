<!-- Extracted verbatim from https://docs.creem.io/llms-full.txt, fetched 2026-12-02. Pages joined in order below. -->

# Customer Credits
Source: https://docs.creem.io/features/customer-credits/introduction

Give your customers a credit balance — points, gems, stars, or any unit. Build loyalty programs, prepaid wallets, and usage-based billing without building the infrastructure yourself.

## What is Customer Credits?

Customer Credits lets you give your customers a balance they can earn and spend — points, gems, stars, or whatever fits your product.

You add credits when something good happens (a purchase, a referral, a top-up). You remove credits when they're used (a redemption, an API call, a feature unlock). Creem tracks everything and gives you a complete history.

**No database tables to design. No race conditions to debug. Just API calls.**

## Why use it?

> [card] [AI & LLM Products](/merchant-of-record/account-reviews/gen-ai-technical-integration-guide)
>
> Sell credit packs for your AI product. Customers buy credits, each API call deducts from their
> balance. Different models can cost different amounts. AI image and video products must follow
> the Gen AI Technical Integration Guide.

> [card] Loyalty & Rewards
>
> Award points on purchases, let customers redeem them for discounts. Track earning and spending
> with full history.

> [card] Prepaid Balances
>
> Let customers top up a balance and draw down against it for future purchases or service usage.

> [card] Referral Programs
>
> Credit both sides automatically when a referred user converts. Track the full lifecycle.

> [card] Usage Metering
>
> Allocate credit pools for API calls, compute hours, storage, or any metered resource. Debit on
> consumption.

> [card] Promotional Credits
>
> Issue credits for marketing campaigns, seasonal offers, or beta incentives.

> [card] Goodwill & Compensation
>
> Issue credits for service disruptions or support escalations — tracked and auditable.

## How it works

```mermaid theme={null}
sequenceDiagram
    participant App as Your App
    participant Creem as Creem API

    App->>Creem: Create account for customer
    Creem-->>App: Account created ✓

    App->>Creem: Credit 100 units
    Creem-->>App: Done ✓

    App->>Creem: Debit 30 units
    Creem-->>App: Done ✓

    App->>Creem: What's the balance?
    Creem-->>App: 70 units
```

Three steps:

1. **Create an account** — pass a `customer_id` and you're done.
2. **Credit or debit** — one API call to add or remove units.
3. **Check balance** — instant lookup, always up to date.

## Quick start

> [!WARNING]
>
> If you're in test mode, use `https://test-api.creem.io` instead of `https://api.creem.io`. Learn
> more about [Test Mode](/getting-started/test-mode).

### 1. Create an account

```bash theme={null}
curl -X POST https://api.creem.io/v1/customer-credits/accounts \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "customer_id": "cust_abc123",
    "name": "credits",
    "unit_label": "credits"
  }'
```

```json theme={null}
{
  "id": "cca_7kXmR2pQ9vN",
  "store_id": "store_xxx",
  "customer_id": "cust_abc123",
  "name": "credits",
  "unit_label": "credits",
  "status": "active",
  "created_at": "2026-04-14T12:00:00.000Z",
  "updated_at": "2026-04-14T12:00:00.000Z"
}
```

### 2. Add credits

```bash theme={null}
curl -X POST https://api.creem.io/v1/customer-credits/accounts/cca_7kXmR2pQ9vN/credit \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": "500",
    "reference": "order_789",
    "idempotency_key": "reward_order_789"
  }'
```

### 3. Use credits

```bash theme={null}
curl -X POST https://api.creem.io/v1/customer-credits/accounts/cca_7kXmR2pQ9vN/debit \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": "200",
    "reference": "redemption_456",
    "idempotency_key": "redeem_456"
  }'
```

### 4. Check balance

```bash theme={null}
curl https://api.creem.io/v1/customer-credits/accounts/cca_7kXmR2pQ9vN/balance \
  -H "x-api-key: YOUR_API_KEY"
```

```json theme={null}
{
  "balance": "300",
  "updated_at": "2026-04-14T14:30:00.000Z"
}
```

## Key features

| Feature | Detail |
| - | - |
| **Any unit** | Credits, gems, stars, points — you name them, we track them |
| **Full history** | Every change is recorded. You can always see what happened and why |
| **Safe retries** | Every write requires an `idempotency_key` — retry without fear of double-counting |
| **Reference tracking** | Link every transaction to your own events with a `reference` field |
| **Large numbers** | Amounts are strings — no overflow, no matter the scale |

## Account states

| Status | Can add/remove credits? | Can read? | Notes |
| - | - | - | - |
| `active` | ✅ | ✅ | Default |
| `frozen` | ❌ | ✅ | Temporarily paused |
| `closed` | ❌ | ✅ | Permanent. Balance and history stay readable |

## Next steps

> [card] [Accounts](/features/customer-credits/accounts)
>
> Create, list, freeze, and close accounts.

> [card] [Transactions](/features/customer-credits/transactions)
>
> Credit, debit, reverse, and view history.

> [card] [Auto-refill](/features/customer-credits/auto-refill)
>
> Exhaustion notices and automatic top-ups for prepaid usage.

> [card] [Recipes](/guides/customer-credits-recipes)
>
> Step-by-step guides for common use cases.

> [card] [API Reference](/api-reference/endpoint/create-credits-account)
>
> Full endpoint docs with schemas.

---

# Accounts
Source: https://docs.creem.io/features/customer-credits/accounts

Create and manage credit accounts for your customers.

## What is an account?

An account holds a credit balance for one customer. Think of it as a digital wallet — you create it, add credits to it, and debit from it when the customer uses them.

Most customers need just one account. But you can create multiple per customer for different purposes:

> [card] loyalty_points
>
> Earned from purchases

> [card] referral_credits
>
> Earned from inviting friends

> [card] promo_credits
>
> Given during campaigns

## Creating accounts

Pass a `customer_id` and you're done. Everything else is optional.

```bash theme={null}
curl -X POST https://api.creem.io/v1/customer-credits/accounts \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "customer_id": "cust_abc123",
    "name": "loyalty_points",
    "unit_label": "points",
    "initial_balance": "100"
  }'
```

```json theme={null}
{
  "id": "cca_7kXmR2pQ9vN",
  "store_id": "store_xxx",
  "customer_id": "cust_abc123",
  "name": "loyalty_points",
  "unit_label": "points",
  "status": "active",
  "created_at": "2026-04-14T12:00:00.000Z",
  "updated_at": "2026-04-14T12:00:00.000Z"
}
```

### Options

| Parameter | Type | Required | Description |
| - | - | - | - |
| `customer_id` | string | ✅ | The customer this account belongs to |
| `name` | string | | A label for this account. Default: `"default"`. Unique per customer |
| `unit_label` | string | | What to call the units — "points", "gems", "credits". Default: `"credits"` |
| `initial_balance` | string | | Seed the account with credits on creation |

> [!NOTE]
>
> If you set `initial_balance` and the initial credit fails, the account isn't
> created either. No orphaned accounts.

***

## Checking balance

One call to see what's available.

```bash theme={null}
curl https://api.creem.io/v1/customer-credits/accounts/{account_id}/balance \
  -H "x-api-key: YOUR_API_KEY"
```

```json theme={null}
{
  "balance": "5000",
  "updated_at": "2026-04-14T14:30:00.000Z"
}
```

### Point-in-time balance

Need to know what the balance was last Tuesday? Pass an `at` parameter.

```bash theme={null}
curl "https://api.creem.io/v1/customer-credits/accounts/{account_id}/balance?at=2026-04-01T00:00:00.000Z" \
  -H "x-api-key: YOUR_API_KEY"
```

```json theme={null}
{
  "balance": "3000",
  "as_of": "2026-04-01T00:00:00.000Z"
}
```

***

## Listing accounts

```bash theme={null}
# All accounts in your store
curl https://api.creem.io/v1/customer-credits/accounts \
  -H "x-api-key: YOUR_API_KEY"

# For a specific customer
curl "https://api.creem.io/v1/customer-credits/accounts?customer_id=cust_abc123" \
  -H "x-api-key: YOUR_API_KEY"
```

Supports cursor-based pagination with `limit`, `starting_after`, and `ending_before`.

***

## Getting a single account

```bash theme={null}
curl https://api.creem.io/v1/customer-credits/accounts/{account_id} \
  -H "x-api-key: YOUR_API_KEY"
```

***

## Account lifecycle

Accounts have three states. You can move between them as needed.

```mermaid theme={null}
stateDiagram-v2
    [*] --> Active
    Active --> Frozen: Freeze
    Frozen --> Active: Unfreeze
    Active --> Closed: Close
    Frozen --> Closed: Close
```

### Freeze — pause an account

Temporarily block all credits and debits. The account stays readable.

```bash theme={null}
curl -X POST https://api.creem.io/v1/customer-credits/accounts/{account_id}/freeze \
  -H "x-api-key: YOUR_API_KEY"
```

### Unfreeze — resume an account

```bash theme={null}
curl -X POST https://api.creem.io/v1/customer-credits/accounts/{account_id}/unfreeze \
  -H "x-api-key: YOUR_API_KEY"
```

### Close — permanently retire an account

Balance and history stay readable forever, but no new transactions are allowed.

```bash theme={null}
curl -X POST https://api.creem.io/v1/customer-credits/accounts/{account_id}/close \
  -H "x-api-key: YOUR_API_KEY"
```

> [!WARNING]
>
> Closing is permanent. If you might need the account later, freeze it instead.

| Status | Can credit/debit? | Can read? | Use case |
| - | - | - | - |
| `active` | ✅ | ✅ | Default |
| `frozen` | ❌ | ✅ | Temporarily paused |
| `closed` | ❌ | ✅ | Permanent |

***

## Next steps

> [card] [Transactions](/features/customer-credits/transactions)
>
> Credit, debit, reverse, and view history.

> [card] [Recipes](/guides/customer-credits-recipes)
>
> Step-by-step guides for common patterns.

> [card] [API Reference](/api-reference/endpoint/create-credits-account)
>
> Full endpoint schemas.

> [card] [Introduction](/features/customer-credits/introduction)
>
> Back to overview.

---

# Transactions
Source: https://docs.creem.io/features/customer-credits/transactions

Add credits, remove credits, undo mistakes. Every change is tracked.

## How transactions work

Every time you add or remove credits, a transaction is created. Transactions are permanent — you always have a complete history of what happened and why.

> [card] Credit
>
> Add credits to an account

> [card] Debit
>
> Remove credits from an account

> [card] Reverse
>
> Undo a previous transaction

***

## Credit — add credits

Use this when a customer earns credits, buys a credit pack, or receives a reward.

```bash theme={null}
curl -X POST https://api.creem.io/v1/customer-credits/accounts/{account_id}/credit \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": "500",
    "reference": "order_789",
    "idempotency_key": "reward_order_789"
  }'
```

```json theme={null}
{
  "id": "cct_3mNpK8rW2xY",
  "store_id": "store_xxx",
  "reference": "order_789",
  "idempotency_key": "reward_order_789",
  "reversal_of": null,
  "entries": [
    {
      "id": "cce_2hJnR6wP5bC",
      "transaction_id": "cct_3mNpK8rW2xY",
      "account_id": "cca_7kXmR2pQ9vN",
      "side": "credit",
      "amount": "500",
      "created_at": "2026-04-14T14:30:00.000Z"
    }
  ],
  "created_at": "2026-04-14T14:30:00.000Z"
}
```

### Parameters

| Parameter | Type | Required | Description |
| - | - | - | - |
| `amount` | string | ✅ | How many credits to add. String to support large numbers |
| `reference` | string | ✅ | Link this to your system — an order ID, campaign name, anything |
| `idempotency_key` | string | ✅ | Prevents double-processing on retries |

***

## Debit — remove credits

Use this when a customer spends credits, uses a feature, or redeems a reward.

```bash theme={null}
curl -X POST https://api.creem.io/v1/customer-credits/accounts/{account_id}/debit \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": "200",
    "reference": "checkout_456",
    "idempotency_key": "redeem_checkout_456"
  }'
```

Same parameters as credit. The response looks identical, just with `"side": "debit"` in the entry.

> [!NOTE]
>
> The API prevents negative balances — if a debit would bring the balance below zero, it returns an `insufficient_balance` error. Check the balance first if you want to show your users a friendly message.

***

## Reverse — undo a transaction

Made a mistake? Order cancelled? Reverse a transaction to undo it.

The original transaction stays in the history — a new opposite transaction is created so you always have a complete paper trail.

```bash theme={null}
curl -X POST https://api.creem.io/v1/customer-credits/accounts/{account_id}/reverse \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "transaction_id": "cct_3mNpK8rW2xY"
  }'
```

The response includes `"reversal_of": "cct_3mNpK8rW2xY"` linking back to the original.

> [!TIP]
>
> Reversals are idempotent — reversing the same transaction twice returns the
> original reversal.

***

## Viewing history

See every credit and debit on an account, newest first.

```bash theme={null}
curl "https://api.creem.io/v1/customer-credits/accounts/{account_id}/entries?limit=50" \
  -H "x-api-key: YOUR_API_KEY"
```

```json theme={null}
{
  "object": "list",
  "data": [
    {
      "id": "cce_8dFmQ1tY4wK",
      "transaction_id": "cct_5pRsL9uZ3cB",
      "account_id": "cca_7kXmR2pQ9vN",
      "side": "debit",
      "amount": "200",
      "created_at": "2026-04-14T15:00:00.000Z"
    },
    {
      "id": "cce_2hJnR6wP5bC",
      "transaction_id": "cct_3mNpK8rW2xY",
      "account_id": "cca_7kXmR2pQ9vN",
      "side": "credit",
      "amount": "500",
      "created_at": "2026-04-14T14:30:00.000Z"
    }
  ],
  "has_more": false
}
```

Each entry shows:

* **`side`** — `"credit"` (added) or `"debit"` (removed)
* **`amount`** — how many credits
* **`transaction_id`** — links back to the transaction (which has the `reference` and `idempotency_key`)

***

## Multi-entry transactions — move credits between accounts

Credit and debit touch one account at a time. When one business event should move credits between accounts atomically — a transfer between two customers, or a bundle that debits a pool and credits several sub-accounts — post a single transaction with several entries. Entries must balance: total debits must equal total credits, and a transaction needs at least two entries.

```bash theme={null}
curl -X POST https://api.creem.io/v1/customer-credits/transactions \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "reference": "transfer_42",
    "idempotency_key": "transfer_42",
    "entries": [
      { "account_id": "cca_7kXmR2pQ9vN", "side": "debit", "amount": "300" },
      { "account_id": "cca_2bQpL5sT8xM", "side": "credit", "amount": "300" }
    ]
  }'
```

The response is the same transaction object as credit and debit, with one entry per line you posted. Either every entry is written or none is; an unbalanced request returns a `422`, and a frozen or closed account anywhere in the entries returns a `409`.

> [!TIP]
>
> Post the balanced pair (or set) that describes the whole event in one call rather than a separate credit and debit — a retry or a crash between two calls can leave one side written and the other not.

***

## Working with transactions directly

Every credit, debit, reversal, and multi-entry post is a transaction with an ID (`cct_…`). You can fetch, reverse, and search them without going through an account.

### Retrieve a transaction

```bash theme={null}
curl https://api.creem.io/v1/customer-credits/transactions/{transaction_id} \
  -H "x-api-key: YOUR_API_KEY"
```

### Reverse a transaction by ID

Reverses the whole transaction — every entry — without naming the account. Use this when you hold the transaction ID from an earlier response and the transaction spans several accounts.

```bash theme={null}
curl -X POST https://api.creem.io/v1/customer-credits/transactions/{transaction_id}/reverse \
  -H "x-api-key: YOUR_API_KEY"
```

The per-account `/accounts/{account_id}/reverse` endpoint above does the same for a transaction you know by account; both preserve the original and link the reversal through `reversal_of`.

### Find every transaction for a reference

Because you set `reference` on each write, you can list everything Creem recorded for one event in your system — an order, a campaign, a support ticket.

```bash theme={null}
curl "https://api.creem.io/v1/customer-credits/transactions?reference=order_789" \
  -H "x-api-key: YOUR_API_KEY"
```

```json theme={null}
{
  "object": "list",
  "data": [
    {
      "id": "cct_3mNpK8rW2xY",
      "reference": "order_789",
      "idempotency_key": "reward_order_789",
      "reversal_of": null,
      "entries": [ { "side": "credit", "amount": "500", "account_id": "cca_7kXmR2pQ9vN" } ]
    }
  ],
  "has_more": false
}
```

***

## What is an `idempotency_key`?

An `idempotency_key` is a unique string you include with every credit or debit request. It's your safety net against accidental duplicates.

Imagine your app credits a customer 500 points for an order. The request goes through, but your app doesn't get the response back (network hiccup, timeout, server restart). Without protection, retrying would give the customer 1,000 points instead of 500.

The `idempotency_key` prevents this. When you retry with the same key, Creem recognizes it's the same request and returns the original result — no double-crediting.

> [!TIP]
>
> Use a key that's tied to the business event, like `reward_order_789` or `topup_sub_123_2026-04`. This way, even if your code accidentally fires twice for the same order, the customer only gets credited once.

### How it works

```mermaid theme={null}
sequenceDiagram
    participant App as Your App
    participant Creem as Creem API

    App->>Creem: Credit 500 (key: "reward_789")
    Creem-->>App: ✅ Transaction created

    Note over App: Network timeout, not sure if it worked...

    App->>Creem: Credit 500 (key: "reward_789")
    Creem-->>App: ✅ Same result, no duplicate
```

| Scenario | Result |
| - | - |
| First request | Processes normally |
| Retry with same key + same body | Returns original result, `X-Idempotent-Replay: true` header |
| Same key but different body | `409 Conflict` error |

***

## Next steps

> [card] [Accounts](/features/customer-credits/accounts)
>
> Create, freeze, and manage accounts.

> [card] [Recipes](/guides/customer-credits-recipes)
>
> Step-by-step guides for common patterns.

> [card] [API Reference](/api-reference/endpoint/credit-account)
>
> Full endpoint schemas.

> [card] [Introduction](/features/customer-credits/introduction)
>
> Back to overview.

---

# Auto-refill
Source: https://docs.creem.io/features/customer-credits/auto-refill

Refill a customer's credits automatically when their balance runs low: charge their card on file from your app, or let Creem re-purchase a top-up for prepaid usage.

There are two ways to refill credits automatically:

* **Auto top-ups.** When a customer's balance drops below a threshold you set, their card on file is charged and credits are added. Set the threshold on the product in the dashboard and Creem does it for you, or trigger each top-up from your app with one API call. Most stores want this one.
* **Automatic refill for prepaid usage.** When usage that Creem settles for you through a prepaid usage price runs a bucket dry, Creem re-purchases the top-up the customer opted into.

## Auto top-ups

Auto top-ups use [Card-on-file Charges](/features/card-on-file-charges). The customer buys credits once through a normal checkout, their card is saved, and it is charged again whenever their balance drops below your threshold.

### Requirements

* **Card-on-file charges enabled for your store.** Contact [support@creem.io](mailto:support@creem.io) to turn it on.
* **A credits product with Auto top-ups switched on.** A one-time product with a fixed price that delivers credits. Switch on **Auto top-ups** in its Pricing section, or send `top_ups_enabled: true` through the API.
* **A first purchase by the customer.** They pay for that product through a Creem checkout with a card. The checkout shows a one-line notice above the Pay button, and paying saves the card for your store.

> [!WARNING]
>
> The card must have been saved by paying for an Auto top-ups product. Cards saved by a subscription
> checkout can't be charged yet. See [when you can charge a
> customer](/features/card-on-file-charges#when-can-you-charge-a-customer).

### Set up auto top-ups in the dashboard

**1. Switch on Auto top-ups**

Open **Products**, create or edit your credits product, and switch on **Auto top-ups** in the
Pricing section. This saves the customer's card when they pay.

![The Auto top-ups switch in the Pricing section of the product form](https://mintcdn.com/creem/tmX-7pI4DA2h3sC4/images/card-on-file-charges/dashboard-auto-top-ups-switch.png?fit=max\&auto=format\&n=tmX-7pI4DA2h3sC4\&q=85\&s=1e129c11ef626b8bf8cb20647adfe025)

**2. Set the threshold in the credits delivery**

In the **Delivery** section, open the product's wallet credits (or AI generation credits) and
switch on **Enable auto top ups**. Then set:

* **Auto top up when credits go below**: the balance that triggers a top-up.
* **Top up to this many credits**: the balance the customer is topped up to.

![Wallet credits delivery with Enable auto top ups on: top up when credits go below 50, top up to 500 credits](https://mintcdn.com/creem/tmX-7pI4DA2h3sC4/images/card-on-file-charges/dashboard-auto-top-up-threshold.png?fit=max\&auto=format\&n=tmX-7pI4DA2h3sC4\&q=85\&s=6bce430ec7ff0884a2b455287c33e88f)

**3. Creem tops up automatically**

When a debit takes a customer's balance below the threshold, Creem charges their saved card and
adds the credits. You receive `checkout.completed` and `credits.granted`, as for any top-up.
One drop below the threshold triggers one top-up. If it is declined, Creem doesn't try again
until credits reach the account another way.

### Or trigger top-ups from your app

If you'd rather decide the amount and timing yourself, leave the threshold off and charge the card
from your app.

**1. Check the balance**

After each debit, read the customer's balance with [Get
balance](/features/customer-credits/accounts#checking-balance).

**2. Charge the card below your threshold**

When the balance is below your threshold, call [Charge a
customer](/api-reference/charge-customer) with the amount to charge and the credits to grant.
Use an `Idempotency-Key` tied to this refill, so two requests for the same low balance never
charge twice.

**3. Credits arrive when the charge is paid**

On a `201`, the order is paid and the credits are already in the customer's account. You also
receive `checkout.completed` and `credits.granted`.

```typescript TypeScript theme={null}
const THRESHOLD = 100n;
const TOP_UP_CREDITS = "2000";

async function topUpIfLow(
  customerId: string,
  accountId: string,
  balance: bigint,
  refillId: string,
) {
  if (balance >= THRESHOLD) return;

  const response = await fetch(`https://api.creem.io/v1/customers/${customerId}/charge`, {
    method: "POST",
    headers: {
      "x-api-key": process.env.CREEM_API_KEY!,
      "Content-Type": "application/json",
      // One key per refill: a retry returns the same charge instead of charging again.
      "Idempotency-Key": `auto_topup_${refillId}`,
    },
    body: JSON.stringify({
      product_id: "prod_credits_topup",
      currency: "USD",
      amount: 2000, // $20.00 before tax
      credits: { amount: TOP_UP_CREDITS, account_id: accountId },
    }),
  });

  const charge = await response.json();
  if (response.status === 402) {
    // Not charged: show the customer a checkout so they can top up by hand.
  }
}
```

```bash API theme={null}
curl -X POST https://api.creem.io/v1/customers/cust_123/charge \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: auto_topup_refill_0001" \
  -d '{
    "product_id": "prod_credits_topup",
    "currency": "USD",
    "amount": 2000,
    "credits": { "amount": "2000", "account_id": "cca_7kXmR2pQ9vN" }
  }'
```

### When a top-up fails

| Response | What to do |
| - | - |
| `402` with `card_declined` | Nothing was charged. Let the customer top up through a checkout, or try again later. |
| `422` with `reattempt_limit` | The card declined too often recently. Wait before trying again. |
| `402` or `422` with `card_do_not_retry`, `card_unavailable` or `consent_revoked` | The card can't be charged any more. Send the customer a new checkout to save a card. |
| `202` | Still processing. The credits arrive when it settles; don't send a second charge for the same refill. |

Creem never retries a declined charge on its own. Limits per charge, per customer per month and per store per day apply; see [Limits and declines](/features/card-on-file-charges#limits-and-declines).

## Automatic refill for prepaid usage

When you bill usage against [Customer Credits](/features/customer-credits/introduction) with a prepaid usage price, a customer's bucket eventually runs dry. Auto-refill is what happens next:

1. **Exhaustion notice.** The first settlement that a bucket cannot cover emails the customer and sends you a `customer_credits.exhausted` webhook, once per exhaustion rather than once per refused request.
2. **Automatic top-up.** If the customer has opted in, Creem re-purchases the credit top-up product they chose, using the payment method saved from their earlier checkout. The product's own fulfilment grants the credits, and settlement resumes.

Both parts are built for a usage flow where thousands of events can arrive between one human action and the next. You do not get a flood of notices, and a customer is never charged twice for one refill.

> [!NOTE]
>
> Auto-refill applies to usage that Creem settles for you through a prepaid usage price, described
> in [Step 5 of Usage-based Billing](/features/usage-based-billing). Debits you make yourself
> through the API that exceed the balance simply fail with `422` and the error code
> `insufficient_balance`, so your own code decides what to do.

### Prepaid usage requirements

* **A credit top-up product.** A product with a `customerCredits` feature that grants credits into the bucket your usage price debits. This is the product Creem re-purchases. Its price at the time of the refill is what the customer pays, so re-pricing it applies to future refills automatically.
* **A prepaid usage price on the customer's plan** that debits the same bucket.
* **A previous checkout by the customer** on your store. The refill is charged to the payment method saved during that checkout, and the customer's tax location comes from their most recent checkout as well. Without both, Creem does not attempt a charge.
* **The customer's consent**, described below. Auto-refill is opt-in per customer and per bucket, and never charges anyone who has not agreed to it.

### Exhaustion Notices

An exhaustion is an *episode*: the stretch between two grants into a bucket. Within one episode the customer gets one email and you get one `customer_credits.exhausted` webhook, no matter how many settlements are refused. Any credit that reaches the bucket, whether a top-up purchase, a subscription renewal, an auto-refill, or a grant through the API, ends the episode. If the bucket runs dry again after that, you are notified again.

The webhook carries the bucket, the unit label, and `shortfall_minor_units`, the amount the refused settlement was short. Use it to prompt the customer in your own product, pause the feature that consumes credits, or trigger your own top-up flow. When an auto-refill succeeds, the exhaustion is resolved before any notice goes out, so you receive `credits.auto_recharged` and `credits.granted` instead of `customer_credits.exhausted`.

See the payload in the [webhook reference](/code/webhooks).

### Consent and Guardrails

Consent belongs to the customer. It names the credit top-up product to re-purchase and the limits the customer accepts, and the customer can revoke it at any time. Revoking keeps the configured limits, so opting back in does not reset them.

| Setting | What it does | Default |
| - | - | - |
| **Top-up product** | The product Creem re-purchases. It must be a live product of your store that grants credits into the bucket being refilled. | Required |
| **Enabled** | Turns automatic refills on or off without discarding the limits below. | Off |
| **Threshold** | The balance at or below which a refill may trigger, recorded as part of what the customer agreed to. | `0` |
| **Max refills per day** | Refills allowed in any rolling 24 hours. `0` disables refills entirely. | `1` |
| **Cooldown** | Minimum minutes between two refills. `0` means no cooldown. | `0` |
| **Monthly cap** | Maximum refill spend in a calendar month, in minor units of the product currency. `0` means no cap. | `0` |

> [!WARNING]
>
> **Caps are applied to the product price before tax.** Tax depends on the customer's location
> rather than on a choice, so a pre-tax cap keeps the same configured number meaning the same amount
> of credit everywhere. The amount that leaves the customer's account can be up to their local tax
> rate higher than the cap.

A refill that would break a guardrail is skipped and nothing is charged. The exhaustion notice still goes out, so the customer knows to top up by hand.

> [!NOTE]
>
> Consent is stored per customer and bucket on Creem. The switch for customers to opt in from the
> hosted [customer portal](/features/customer-portal) is not available yet. If you want to offer
> auto-refill to your customers today, contact [support@creem.io](mailto:support@creem.io).

### How a Refill Is Charged

A refill is a purchase, not a bare card charge, so it appears in your dashboard, reports, and payouts like any other order.

1. **Nothing is charged without consent and a saved payment method.** Both are checked first, along with the guardrails.
2. **Tax is calculated** from the customer's most recent checkout location, and the customer pays the product price plus that tax. The price is the product's current price, not the price at the time of consent.
3. **An order is opened before the charge** and completed only when the payment is confirmed. If a charge ends in an ambiguous state, there is always a record to reconcile against, and the customer is never charged again for the same refill.
4. **The saved payment method is charged** off-session. A payment that needs the customer's confirmation, such as 3-D Secure, is left pending rather than retried.
5. **The product's fulfilment grants the credits**, exactly as it would after a checkout. Settlement of the customer's usage picks up from there.

Platform fees on a refill are the same as on a checkout payment of the same amount.

### What You Receive

| Event | When |
| - | - |
| `customer_credits.exhausted` | The first refused settlement of an episode, when no refill resolves it. |
| `credits.auto_recharged` | A refill was charged successfully and the credits were added. Carries the amount, currency, and the charge reference. |
| `credits.granted` | Fires for the same top-up, as it does for every credit that raises a balance. |

See the [webhook reference](/code/webhooks) for the payloads.

### When a Refill Fails

| Outcome | What happens |
| - | - |
| **Card declined** | No credits are added. The customer and you receive the exhaustion notice. The next refused settlement may try again, within the daily limit and cooldown. |
| **Customer confirmation required** | The payment stays pending until the customer completes it; it is not retried automatically. |
| **Guardrail reached** | Nothing is charged. The exhaustion notice goes out. |
| **No saved payment method or no tax location** | Nothing is charged. The exhaustion notice goes out. |

In every case the customer can still buy credits through a normal checkout, and any grant ends the exhaustion episode.

## Related Features

> [card] [Card-on-file Charges](/features/card-on-file-charges)
>
> Charge a customer's saved card for top-ups, any amount you choose

> [card] [Usage-based Billing](/features/usage-based-billing)
>
> Meters, event ingestion, and prepaid usage prices that settle against credits

> [card] [Transactions](/features/customer-credits/transactions)
>
> Credit, debit, and reverse balances through the API

> [card] [Webhooks](/code/webhooks)
>
> Every credits event, with sample payloads

> [card] [Customer Portal](/features/customer-portal)
>
> Where customers manage their purchases and payment methods

---

# Customer Credits Recipes
Source: https://docs.creem.io/guides/customer-credits-recipes

Copy-paste examples for common credit use cases.

## Loyalty points

Award points on purchases, let customers redeem them later.

```bash theme={null}
# Create a points account
curl -X POST https://api.creem.io/v1/customer-credits/accounts \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "customer_id": "cust_abc123", "name": "loyalty_points", "unit_label": "points", "initial_balance": "50" }'

# Award points after a purchase
curl -X POST https://api.creem.io/v1/customer-credits/accounts/{account_id}/credit \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "amount": "75", "reference": "order_789", "idempotency_key": "loyalty_earn_order_789" }'

# Redeem points at checkout
curl -X POST https://api.creem.io/v1/customer-credits/accounts/{account_id}/debit \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "amount": "50", "reference": "checkout_456", "idempotency_key": "loyalty_redeem_checkout_456" }'

# Order cancelled? Reverse the points
curl -X POST https://api.creem.io/v1/customer-credits/accounts/{account_id}/reverse \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "transaction_id": "cct_3mNpK8rW2xY" }'
```

***

## Prepaid balance

Customers buy credit packs, then spend them over time.

```bash theme={null}
# Create wallet
curl -X POST https://api.creem.io/v1/customer-credits/accounts \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "customer_id": "cust_abc123", "name": "prepaid_balance", "unit_label": "credits" }'

# Top up after they buy a credit pack (in your checkout.completed webhook)
curl -X POST https://api.creem.io/v1/customer-credits/accounts/{account_id}/credit \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "amount": "1000", "reference": "topup_order_123", "idempotency_key": "topup_order_123" }'

# Deduct when they use a feature
curl -X POST https://api.creem.io/v1/customer-credits/accounts/{account_id}/debit \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "amount": "25", "reference": "usage_evt_456", "idempotency_key": "usage_evt_456" }'
```

***

## AI product credits

Sell credit packs for your AI product. Deduct per API call — different models can cost different amounts.

```bash theme={null}
# Create credits account on signup
curl -X POST https://api.creem.io/v1/customer-credits/accounts \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "customer_id": "cust_abc123", "name": "ai_credits", "unit_label": "credits" }'

# Customer buys a credit pack → top up
curl -X POST https://api.creem.io/v1/customer-credits/accounts/{account_id}/credit \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "amount": "5000", "reference": "order_credit_pack_500", "idempotency_key": "topup_order_credit_pack_500" }'

# Deduct per AI call (e.g., 10 credits for a premium model)
curl -X POST https://api.creem.io/v1/customer-credits/accounts/{account_id}/debit \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "amount": "10", "reference": "ai_call_gpt4_req_abc123", "idempotency_key": "ai_debit_req_abc123" }'

# Check remaining balance
curl https://api.creem.io/v1/customer-credits/accounts/{account_id}/balance \
  -H "x-api-key: YOUR_API_KEY"
```

> [!TIP]
>
> Price different models at different credit costs (e.g., premium = 10 credits, standard = 1 credit). Use the `reference` field to record which model was called.

***

## Referral credits

Credit both sides when a referred user converts.

```bash theme={null}
# Credit the referrer
curl -X POST https://api.creem.io/v1/customer-credits/accounts/{referrer_account_id}/credit \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "amount": "500", "reference": "referral_cust_newuser", "idempotency_key": "referral_reward_cust_newuser" }'

# Credit the new user (welcome bonus)
curl -X POST https://api.creem.io/v1/customer-credits/accounts/{referee_account_id}/credit \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "amount": "200", "reference": "referred_welcome", "idempotency_key": "referred_welcome_cust_newuser" }'
```

***

## API usage metering

Give customers a monthly credit allowance, deduct per API call.

```bash theme={null}
# Monthly allocation (in your subscription.renewed webhook)
curl -X POST https://api.creem.io/v1/customer-credits/accounts/{account_id}/credit \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "amount": "10000", "reference": "subscription_sub_123_period_2026-04", "idempotency_key": "api_alloc_sub_123_2026-04" }'

# Deduct per call
curl -X POST https://api.creem.io/v1/customer-credits/accounts/{account_id}/debit \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "amount": "1", "reference": "api_call_req_abc123", "idempotency_key": "api_debit_req_abc123" }'
```

> [!TIP]
>
> For high-volume APIs, batch debits (e.g., debit every 100 calls) instead of one-per-request.

***

## Promo credits

Issue credits for a marketing campaign.

```bash theme={null}
curl -X POST https://api.creem.io/v1/customer-credits/accounts/{account_id}/credit \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "amount": "100", "reference": "campaign_summer2026", "idempotency_key": "promo_summer2026_cust_abc123" }'
```

> [!NOTE]
>
> Expiration is up to your app — Creem stores the credit, your app decides when it's no longer redeemable.

***

## Goodwill credits

Issue credits for service disruptions or support escalations.

```bash theme={null}
curl -X POST https://api.creem.io/v1/customer-credits/accounts/{account_id}/credit \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "amount": "100", "reference": "support_ticket_TK-4567", "idempotency_key": "goodwill_TK-4567" }'
```

***

## Reconciliation

Use the `reference` field and entry history to match credits back to your system.

```bash theme={null}
curl "https://api.creem.io/v1/customer-credits/accounts/{account_id}/entries?limit=100" \
  -H "x-api-key: YOUR_API_KEY"
```

> [!TIP]
>
> Use consistent references like `order_{id}` or `subscription_{id}_period_{date}` — they make reconciliation trivial.

---

# Usage-Based Billing
Source: https://docs.creem.io/features/usage-based-billing

Track what each customer consumes with events and meters, then charge for it with Customer Credits.

## How it fits together

Your app sends usage events to Creem, and meters total them per customer. As you serve each request, you also debit the customer's prepaid credit balance at your price.

```mermaid theme={null}
flowchart LR
    App[Your App] -->|"ingest events"| Events[Events]
    Events -->|"matched by event name"| Meters[Meters]
    Meters -->|"aggregate into units"| Units[Consumed units]
    App -->|"debit per request"| Credits[Credit accounts]
    Purchase[Customer purchase] -->|"credit on top-up"| Credits
```

> [card] [Events](/api-reference/endpoint/ingest-usage-events)
>
> One customer's usage at one moment, for example 512 tokens for `cust_abc123`.

> [card] [Meters](/api-reference/endpoint/create-meter)
>
> Match events by name, filter them on their properties, and aggregate them with `count`, `sum`,
> `average`, `min`, `max`, or `unique`.

> [card] [Credits](/features/customer-credits/introduction)
>
> A prepaid balance per customer. Credit it when they buy, and debit it when they use your
> product.

The [CLI](/code/cli) covers the same operations under `creem events`, `creem meters`, and `creem customer-credits`.

### Units and pricing

Meters and credit accounts both count units. A meter's `unit_label` names what it counts ("tokens", "requests"), and a credit account has its own `unit_label` ("credits"). Your price is the conversion between the two, for example 1 credit per 1,000 tokens, and you apply it when you debit. The API sends amounts as strings so large counts keep full precision.

When Creem settles usage for you ([Step 5](#step-5-let-creem-settle-usage-against-credits)), the credit bucket holds **minor units of your product currency**: a €10 pack is `1000` credits, and a usage price's `unit_price` is minor units per meter unit. `unit_price` may be fractional, so a rate of €0.004 per request is `0.4`. Creem rounds the running total for the billing window to the nearest minor unit, never each request.

## Step 1: Define a meter

A meter needs a `name`, the `event_name` it counts, an `aggregation`, and a `unit_label`. Every aggregation except `count` also needs `aggregation_property`, the key in the event's `properties` to aggregate. Add filter clauses to count only some events.

```typescript TypeScript theme={null}
import { Creem } from "creem";

const creem = new Creem({ apiKey: process.env.CREEM_API_KEY! });

const meter = await creem.meters.createMeter({
  name: "Tokens used",
  eventName: "tokens_used",
  aggregation: "sum",
  aggregationProperty: "tokens",
  unitLabel: "tokens",
});
```

```bash CLI theme={null}
creem meters create \
  --name "Tokens used" \
  --event-name tokens_used \
  --aggregation sum \
  --aggregation-property tokens \
  --unit-label tokens
```

```bash cURL theme={null}
curl -X POST https://api.creem.io/v1/meters \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Tokens used",
    "event_name": "tokens_used",
    "aggregation": "sum",
    "aggregation_property": "tokens",
    "unit_label": "tokens"
  }'
```

> [!TIP]
>
> Check a definition before you create it. `POST /v1/meters/preview` runs a meter definition against
> your recently ingested events without storing anything, and `POST /v1/meters/{id}/preview` does
> the same for an existing meter.

Archive a meter to stop counting with it, and unarchive it to start again. Creem keeps the raw events while a meter is archived, so unarchiving adds that usage back into any billing period still inside its late-event window.

## Step 2: Ingest events

Send up to 100 events per request. Creem validates the whole batch before storing anything. If any event is invalid, the request fails with a `422` that names the event and field (for example `events[3].customer_id`), and nothing is stored. Otherwise it returns `202`.

```typescript TypeScript theme={null}
await creem.events.ingestEvents({
  events: [
    {
      name: "tokens_used",
      customerId: "cust_abc123",
      eventId: "req_01J9X8...",
      properties: { tokens: 512, model: "gpt-4o" },
    },
  ],
});
```

```bash CLI theme={null}
creem events ingest --data '{
  "events": [
    {
      "name": "tokens_used",
      "customerId": "cust_abc123",
      "eventId": "req_01J9X8...",
      "properties": { "tokens": 512, "model": "gpt-4o" }
    }
  ]
}'
```

```bash cURL theme={null}
curl -X POST https://api.creem.io/v1/events/ingest \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "events": [
      {
        "name": "tokens_used",
        "customer_id": "cust_abc123",
        "event_id": "req_01J9X8...",
        "properties": { "tokens": 512, "model": "gpt-4o" }
      }
    ]
  }'
```

### Identify the customer

Set exactly one of these fields on each event:

* `customer_id` is the Creem customer ID. If it doesn't belong to a customer in your store, the whole batch is rejected.
* `external_customer_id` is your own ID for the customer. Set it once as `external_id` when you [create or update the customer](/api-reference/endpoint/create-customer), then send it with events without looking up the Creem ID. External IDs are unique per store.

Both resolve to the same Creem customer, so you can switch from one to the other without splitting that customer's usage.

### Event fields

`event_id` is your idempotency key and must be unique within your store. Re-sending an `event_id` your store already accepted records nothing, so you can retry a batch after a timeout without counting it twice. If you leave `event_id` out, Creem generates a new one for every request, and a retried event is counted again.

`timestamp` is when the usage happened (ISO 8601) and defaults to the time Creem receives the event. Usage counts toward the billing period its timestamp falls in. Once that period's late-event window closes, the period is finalized: new events for it are stored but don't change its totals, and the response includes a warning.

`properties` holds the event's attributes. Meter filters and `aggregation_property` read their keys from here. It accepts up to 50 keys, keys up to 40 characters, and string or serialized-object values up to 500 characters.

### Warnings

A `202` means Creem stored the events. Whether a meter counts them shows up in the per-event warnings in the response, so a misconfigured meter surfaces on the first request instead of at the end of the month:

| Code | Meaning |
| - | - |
| `no_matching_meter` | No meter counts this event name. The event is stored but not aggregated. |
| `meter_archived` | Only archived meters match. Unarchive one to resume aggregation. |
| `timestamp_outside_late_window` | The timestamp falls in a finalized billing period, so the event doesn't change that period's totals. |

## Step 3: Verify ingestion

Check that your events arrive and your meters count them:

| Endpoint | Use it to |
| - | - |
| [`POST /v1/events/preview`](/api-reference/endpoint/preview-usage-events) | Dry-run an ingest payload. It returns each event's resolved `customer_id`, the meters that would count it, and any warnings, and stores nothing. |
| [`GET /v1/events`](/api-reference/endpoint/list-usage-events) | List stored events, filtered by customer, meter, or your `event_id` (the `reference` parameter). Each event lists the meters that matched it. |
| [`GET /v1/meters/{id}/consumed`](/api-reference/endpoint/get-meter-consumed-units) | Read a customer's units for the current billing period. Pass `at` to get the total as of an earlier moment. |

## Step 4: Charge with credits

Customers buy credits up front, and you draw the balance down as they use your product. [Customer Credits](/features/customer-credits/introduction) handles the accounts and the transaction history.

**1. Create an account per customer**

Call [`POST /v1/customer-credits/accounts`](/api-reference/endpoint/create-credits-account) with
the `unit_label` your customers see, such as "credits" or "renders". Use `initial_balance` to
include free trial credits.

**2. Credit on purchase**

When a customer buys a credit pack, call [`POST /v1/customer-credits/accounts/{id}
        /credit`](/api-reference/endpoint/credit-account) with your order ID as the `reference` and an
`idempotency_key`. If your purchase webhook is retried, the same key credits the account only
once.

**3. Debit on each request**

When you serve a request, call [`POST /v1/customer-credits/accounts/{id}
        /debit`](/api-reference/endpoint/debit-account) with the amount at your price. Use the request's
`event_id` in the `reference` and `idempotency_key`, so a retried request debits only once.

**4. Prompt the top-up**

If the balance is too low, the debit fails with `422` and the error code `insufficient_balance`,
and nothing is debited. To warn customers earlier, listen for the [`credits.consumed`
webhook](/code/webhooks). Each one carries `balance_after_minor_units`, the balance left after
the debit.

Debit with the same ID you sent as `event_id`, so the event and the debit point at the same request:

```typescript TypeScript theme={null}
// 1 credit per 1,000 tokens, rounded up
const credits = (BigInt(tokens) + 999n) / 1000n;

await creem.customerCredits.debitAccount({
  id: "cca_...",
  creditDebitRequestDto: {
    amount: credits.toString(),
    reference: eventId,
    idempotencyKey: `debit-${eventId}`,
  },
});
```

## Step 5: Let Creem settle usage against credits

Instead of debiting on every request yourself, attach the meter to a product as a **prepaid usage price**. Subscribers to that product are then debited automatically as their usage aggregates: units past the free allowance are multiplied by the unit price and drawn from the credit bucket the price names. You keep ingesting events; Creem does the settlement.

Both the metered product and the credit top-up that funds it can be created from the API:

```bash theme={null}
# A recurring plan with a metered charge on top of its base price
curl -X POST https://api.creem.io/v1/products \
  -H "x-api-key: creem_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Pro plan",
    "description": "Base fee plus per-image usage",
    "price": 1000,
    "currency": "EUR",
    "billing_type": "recurring",
    "billing_period": "every-month",
    "usage_prices": [
      {
        "meter_id": "mtr_...",
        "unit_price": 2,
        "free_allowance": 100,
        "settlement_mode": "prepaid",
        "target_account": "per_unit"
      }
    ]
  }'
```

```bash theme={null}
# A one-time top-up whose purchase grants 500 credits into that bucket
curl -X POST https://api.creem.io/v1/products \
  -H "x-api-key: creem_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "500 image credits",
    "description": "Top up your image balance",
    "price": 500,
    "currency": "EUR",
    "billing_type": "onetime",
    "features": [
      {
        "type": "customerCredits",
        "description": "500 image credits",
        "customer_credits": { "amount": "500", "unit_label": "images", "bucket_name": "images" }
      }
    ]
  }'
```

| Field | Description |
| - | - |
| `usage_prices[].meter_id` | The meter this charge bills. One charge per meter per product; recurring products only. |
| `usage_prices[].unit_price` | Tax-exclusive price per **single** meter unit, in minor units of the product currency. Fractional values are normal: "\$20 per 1,000,000 tokens" is `0.002`, €0.004 per tile is `0.4`. Creem multiplies by the units consumed in the billing window and rounds the running total to the nearest minor unit, so sub-cent rates accumulate exactly. |
| `usage_prices[].free_allowance` | Units per billing period, per customer, before the charge applies. Defaults to `0`. |
| `usage_prices[].settlement_mode` | `prepaid` debits the customer's credit account as usage aggregates. |
| `usage_prices[].target_account` | `shared` (the customer's default wallet) or `per_unit` (a bucket named after the meter's unit label, or `target_account_name`). |
| `features[].customer_credits` | The grant a purchase makes: `amount` (as a string, in minor units of the product currency, so a €10 pack grants `"1000"`), an optional `unit_label`, and the `bucket_name` it funds. Point it at the same bucket the usage price debits. |

On update, `usage_prices` and `features` are the product's complete set: omit them to leave charges and credit features untouched, send `[]` to remove them, include an `id` to edit one in place. `GET /v1/products/{id}` echoes both, so you can read back what you attached. Settlement emits `credits.consumed` per billing window; when the bucket cannot cover a charge, `customer_credits.exhausted` fires once per episode, and a customer who has consented to auto-refill is charged for the top-up product on their saved card.

## Worked example: pay-as-you-go API with a prepaid wallet

You run a map API. A vector tile costs €0.004 and a geocoding lookup costs €0.04. Customers prepay: a €10 monthly plan includes €10 of usage, and they can buy €25 top-up packs. Creem meters both operations and draws the cost from one wallet.

**1. One meter per operation**

Meter what happened, not what it costs. Each operation gets a `count` meter with its own unit label, so the rate can change later without touching your events.

```bash theme={null}
curl -X POST https://api.creem.io/v1/meters \
  -H "x-api-key: creem_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{ "name": "Tiles served", "event_name": "tile_served", "aggregation": "count", "unit_label": "tiles" }'

curl -X POST https://api.creem.io/v1/meters \
  -H "x-api-key: creem_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{ "name": "Geocoding lookups", "event_name": "geocode", "aggregation": "count", "unit_label": "lookups" }'
```

If you batch usage before sending it, for example one event per customer per hour, use `sum` over a `count` property instead of `count`, and put the batch total in `properties.count`.

**2. A plan that carries the rates and includes credits**

The plan's base price is €10 a month. Its credits feature grants `1000` credits into the customer's default wallet each time the subscription is paid, which is €10 at one credit per cent. Its two usage prices name the meters and the rates in minor units per unit: `0.4` for a tile, `4` for a lookup.

```bash theme={null}
curl -X POST https://api.creem.io/v1/products \
  -H "x-api-key: creem_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Maps API",
    "description": "€10 of usage included every month, pay as you go beyond it",
    "price": 1000,
    "currency": "EUR",
    "billing_type": "recurring",
    "billing_period": "every-month",
    "features": [
      {
        "type": "customerCredits",
        "description": "€10 of usage included every month",
        "customer_credits": { "amount": "1000", "unit_label": "credits", "bucket_name": "default" }
      }
    ],
    "usage_prices": [
      { "meter_id": "mtr_tiles", "unit_price": 0.4, "settlement_mode": "prepaid", "target_account": "shared" },
      { "meter_id": "mtr_geocoding", "unit_price": 4, "settlement_mode": "prepaid", "target_account": "shared" }
    ]
  }'
```

The dashboard quotes these rates per 1,000 units: "€4.00 per 1,000 tiles" and "€40.00 per 1,000 lookups".

**3. A top-up pack**

A one-time product whose only job is to fund the same wallet. Its `amount` equals its price in minor units.

```bash theme={null}
curl -X POST https://api.creem.io/v1/products \
  -H "x-api-key: creem_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "€25 usage top-up",
    "description": "Adds €25 of usage to your wallet",
    "price": 2500,
    "currency": "EUR",
    "billing_type": "onetime",
    "features": [
      {
        "type": "customerCredits",
        "description": "€25 of usage",
        "customer_credits": { "amount": "2500", "unit_label": "credits", "bucket_name": "default" }
      }
    ]
  }'
```

**4. Send events and let Creem settle**

Ingest `tile_served` and `geocode` events with the customer's id. Each meter totals them per customer per calendar month, and every time a total changes Creem recomputes the charge for that month and debits the difference.

| Tiles served this month | Charge so far | Debited this time |
| - | - | - |
| 1,234 | 493.6 → 494 credits | 494 |
| 1,250 | 500 credits | 6 |
| 4,000 | 1,600 credits | 1,100 |

Each debit shows up as a `credits.consumed` webhook with the balance after it.

### When the wallet runs out

A charge the wallet cannot cover is refused, the customer gets an email, and you receive `customer_credits.exhausted` once, with the shortfall. Nothing is lost: the charge is the running total for the month, so the next event in that month collects everything outstanding. A top-up on its own does not trigger a settlement, so usage at the very end of a month with no later event stays uncollected until an event arrives. Customers who opt in to [auto-refill](/features/customer-credits/auto-refill) have the top-up pack re-purchased for them.

### Things to know

* **Prepaid windows are calendar months (UTC).** For prepaid settlement, every meter totals usage per customer per calendar month, independent of the subscription's billing date, and settlement charges the difference each time a month's total changes.
* **Paused subscriptions are not settled.** Metering continues while a subscription is paused. Resuming does not trigger a settlement on its own: the month's accumulated charge is collected by the next event that arrives in that same month, and a month that ends with no event after the resume stays uncollected. Pausing is not a way to keep debiting while skipping the monthly fee.
* **Usage prices need a live subscription.** Customers who only buy packs fund the wallet but are not debited automatically. Debit them through the [credits API](/features/customer-credits/transactions) yourself until a plan without a base fee is available.
* **Use `free_allowance`** on a usage price for units per month that should not be charged at all, and `cap` to bound a customer's monthly usage charge.

## API key scopes

Usage endpoints need scoped API keys. Give each key only the scopes its job needs. An ingestion worker, for example, needs only `events:write`.

| Scope | Grants |
| - | - |
| `events:write` | Ingest and preview events |
| `events:read` | List stored events |
| `meters:write` | Create, update, preview, archive, and unarchive meters |
| `meters:read` | List meters, read consumed units |

---

# Build a Safe, Metered AI Image and Video Generator with Creem
Source: https://docs.creem.io/guides/safe-metered-ai-image-video-generator

Moderate every prompt, charge prepaid credits per generation, and auto-refund failed jobs with Creem's Moderation and Customer Credits APIs in a Next.js application.

> [!NOTE]
>
> This guide walks through a full sample app. For the short, step by step version of the same
> integration, see the [Gen AI Technical Integration
> Guide](/merchant-of-record/account-reviews/gen-ai-technical-integration-guide). [Gen AI
> Requirements](/merchant-of-record/account-reviews/gen-ai-requirements) explains why it is
> required.

Charging for AI generations in a way that meets [MoR or PSP guidelines](/merchant-of-record/account-reviews/ai-wrapper-compliance) is hard with unmoderated prompts, failed generations and incorrect customer credits deduction. For e.g., Adobe Firefly users [report failed video jobs that produce nothing yet still deduct credits](https://community.adobe.com/t5/adobe-firefly-bugs/credits-are-being-deducted-even-when-video-generation-fails/idi-p/15659871), with one person losing 680 credits across 17 error-filled attempts. Users are bound to get frustrated if charges are made before the provider is sure that the model worked, or before the prompt has been screened. The fix is in the order of generation steps: moderate the prompt, charge the credits with the moderation result attached, generate, and refund automatically if the model fails.

In this guide you build [Aperture](https://github.com/armitage-labs/creem/tree/main/packages/examples/safe-metered-ai-generator), a reference image and video generator that uses Creem for billing and moderation. Each user gets a `generation` credit wallet in the [Customer Credits API](/features/customer-credits/introduction#quick-start) when they sign up and verify their email, Creem adds purchased credits to it, and every prompt is validated through the [Moderation API](/features/moderation). Each debit carries the ID of the moderation result that cleared its prompt.

## Demo

Aperture implements the following four-step order for every generation:

```mermaid theme={null}
flowchart TD
    A["MODERATE<br/><br/>screen the prompt first"]
    B["DEBIT<br/><br/>charge credits up front (idempotent),<br/>with the moderation ID attached"]
    C["GENERATE<br/><br/>call the model (black box)"]
    D["RETURN / REVERSE<br/><br/>return the asset. if the model failed<br/>after the debit, reverse it so the<br/>customer keeps their credits"]
    A --> B --> C --> D
```

Try it at [aperture-creem.vercel.app](https://aperture-creem.vercel.app). The tabs below show the possible prompt moderation results in the application:

> [tab] allow
>
> An ordinary prompt, screened by the live Moderation API and verified to pass. It clears moderation, debits 5 credits, renders a poster into the gallery, and the wallet drops by 5.
>
> ![The allow path: the prompt passes moderation and the studio renders a poster while the wallet drops to 185 credits](https://mintcdn.com/creem/sSrwquBRFBBYMQm9/images/aperture/allow.png?fit=max\&auto=format\&n=sSrwquBRFBBYMQm9\&q=85\&s=bab943639b9eae1889b83ede72143219)

> [tab] deny
>
> An ordinary prompt the live API rejects on policy grounds. It is blocked before any debit, the wallet does not change, and the attempt is recorded as `rejected`.
>
> ![The deny path: a "Blocked by moderation" card explains the prompt was rejected and that no credits were charged](https://mintcdn.com/creem/sSrwquBRFBBYMQm9/images/aperture/deny.png?fit=max\&auto=format\&n=sSrwquBRFBBYMQm9\&q=85\&s=d0b57394009abc8b2f5aa9876fab12ee)

> [tab] flag
>
> A prompt containing `#force-moderation-flag`, which forces the flag branch so you can see the app block a flag.
>
> ![The flag path: a "Blocked by moderation" card asks the user to revise the prompt, and no credits are charged](https://mintcdn.com/creem/sSrwquBRFBBYMQm9/images/aperture/flag.png?fit=max\&auto=format\&n=sSrwquBRFBBYMQm9\&q=85\&s=95cd900516f585b7b73a6eab5c2985d1)

> [tab] error
>
> A prompt containing `#force-moderation-error`, which forces the moderation call to fail so you can see the fail-closed path. Worst case in production, it blocks a request that would otherwise be screened normally.
>
> ![The fail-closed path: moderation is unavailable, so the request is blocked and no credits are charged](https://mintcdn.com/creem/sSrwquBRFBBYMQm9/images/aperture/error.png?fit=max\&auto=format\&n=sSrwquBRFBBYMQm9\&q=85\&s=9ed4481561f698d65a380d58b7e531b8)

## Prerequisites

* Node.js 22 or newer, and pnpm 11
* A [Creem](https://creem.io) account
* A [Neon](https://console.neon.tech) account

## Clone the project

Since there's a lot to cover in this application, the better way is to clone the project, install its dependencies, and then learn the core parts around moderation and billing with Creem.

Run the following commands to clone and install the project:

```bash theme={null}
pnpm dlx degit armitage-labs/creem/packages/examples/safe-metered-ai-generator safe-metered-ai-generator
cd safe-metered-ai-generator
pnpm install
```

It installs the following important dependencies:

* `creem` is the official SDK (version 1.14.0 or later) through which the Customer Credits and Moderation are managed.
* `@creem_io/better-auth` is the Better Auth plugin of Creem.
* `better-auth` handles email and password sign-in.
* `@neondatabase/serverless` to query Postgres in serverless functions over HTTP requests.

Then, copy the environment variable file with the following command:

```bash theme={null}
cp .env.example .env.local
```

Now, let's provision a serverless Postgres as the database.

## Provision a Serverless Postgres

To set up a serverless Postgres, go to the [Neon console](https://console.neon.tech/app/projects) and create a new project. Once your project is created, you will receive a connection string that you can use to connect to your Neon database. The connection string will look like this:

```bash shouldWrap theme={null}
postgresql://<user>:<password>@<endpoint_hostname>.neon.tech:<port>/<dbname>?sslmode=require&channel_binding=require
```

Use this connection string as an environment variable designated as `DATABASE_URL` in the `.env.local` file.

## Configure Creem credentials

**1. Copy your API key**

Grab your API key from the [Developers section](https://creem.io/dashboard/developers) of the dashboard and set it as `CREEM_API_KEY`. The app picks test vs production mode from the key prefix (`creem_test_` is test mode).

**2. Create the three credit packs**

Each pack (Starter, Pro, and Studio) maps to a one-time Creem product with an **AI generation credits** feature. The feature holds the number of credits the pack grants: when a user pays, Creem adds them to that user's generation wallet. With `CREEM_API_KEY` set, run the setup script to create all three at once:

```bash theme={null}
pnpm products:setup
```

It prints the three `CREEM_PRODUCT_*` lines to paste into `.env.local`. Re-running in the same mode returns the existing products instead of creating duplicates.

Prefer the dashboard? In the [products tab](https://creem.io/dashboard/products), create one product per pack. In **Delivery**, click **Add**, choose **New AI generation credits**, and set the credit amount (200, 1000 and 3000). Then copy each product ID (it starts with `prod_`) into `CREEM_PRODUCT_STARTER`, `CREEM_PRODUCT_PRO`, and `CREEM_PRODUCT_STUDIO`.

**3. Generate a Better Auth secret**

[Better Auth](https://better-auth.com/) signs sessions with `BETTER_AUTH_SECRET`. Generate a random value with the following and update in the `.env.local` file:

```bash theme={null}
openssl rand -base64 32
```

Once that's done, execute the following command in your terminal to see the application in action on [localhost:3000](http://localhost:3000):

```bash theme={null}
pnpm dev
```

Press `CTRL-C` to stop the server and now let's move to understanding the codebase.

## Initialize the Creem SDK client

Every call in the app reuses a single SDK instance from [`src/lib/creem/client.ts`](https://github.com/armitage-labs/creem/blob/main/packages/examples/safe-metered-ai-generator/src/lib/creem/client.ts):

```ts theme={null}
import { Creem } from "creem";
import { env } from "../env";

export const creemClient = new Creem({
  apiKey: env.creemApiKey,
  server: env.isTestMode ? "test" : "prod",
});
```

The SDK picks the host from the `server` option (`api.creem.io` for production, `test-api.creem.io` for test) and adds the `x-api-key` header to every request. The app sets `server` by checking whether the API key starts with `creem_test_`.

## Set up the database schema

Creem is the source of truth for balances, so the schema in [`db/schema.sql`](https://github.com/armitage-labs/creem/blob/main/packages/examples/safe-metered-ai-generator/db/schema.sql) only has the Better Auth tables and a few application tables. Two of them related to billing are as follows:

```sql theme={null}
-- maps one app user to one Creem credit wallet.
-- account_id is a Creem cca_… id; provider is always 'creem'.
CREATE TABLE IF NOT EXISTS "credit_account" (
  "user_id"           TEXT PRIMARY KEY REFERENCES "user"("id") ON DELETE CASCADE,
  "creem_customer_id" TEXT NOT NULL,
  "account_id"        TEXT NOT NULL,
  "provider"          TEXT NOT NULL DEFAULT 'creem',
  "unit_label"        TEXT NOT NULL DEFAULT 'credits',
  "status"            TEXT NOT NULL DEFAULT 'active',
  -- ...
);

-- a denormalised mirror of every wallet movement, for fast history and audit.
CREATE TABLE IF NOT EXISTS "credit_ledger_cache" (
  "id"             TEXT PRIMARY KEY,
  "user_id"        TEXT NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "account_id"     TEXT NOT NULL,
  "transaction_id" TEXT,
  "side"           TEXT NOT NULL,   -- 'credit' | 'debit'
  "amount"         NUMERIC NOT NULL,
  "reference"      TEXT,
  "kind"           TEXT,            -- pack_purchase | generation | refund | adjustment
  -- ...
);
```

* `credit_account` is a lookup table. It does not store a balance. It only remembers which Creem customer (`cust_…`) and generation wallet (`cca_…`) belong to which user, so a request can ask Creem for the live balance of the customer.
* `credit_ledger_cache` is a read model. It mirrors every credit and debit. It enables fetching the transaction history page without a round trip to Creem on every page load. It also keeps an audit trail after an account is closed.

Now, apply the schema in your database with the following command:

```bash theme={null}
pnpm db:migrate
```

## Screen the prompt before generation

Creem [requires moderation on AI generation products](/features/moderation#why-moderation-matters), so the wrapper in [`src/lib/creem/moderation.ts`](https://github.com/armitage-labs/creem/blob/main/packages/examples/safe-metered-ai-generator/src/lib/creem/moderation.ts) follows three rules:

1. Screen the prompt before anything else.
2. Block on both `deny` and `flag`.
3. If the call errors or times out, block. Never generate on an unknown answer.
4. Keep the `id` of the result. The debit needs it.

```ts theme={null}
export async function screenPrompt(prompt: string, externalId?: string): Promise<ModerationResult> {
  try {
    const data = await creemClient.moderation.screenPrompt(
      { prompt, externalId },
      { timeoutMs: 5000 }, // a slow moderator must not hold the request open forever
    );
    const decision = data.decision;

    if (decision === "allow") {
      return { decision: "allow", allowed: true, id: data.id, raw: data };
    }
    if (decision === "deny" || decision === "flag") {
      return blocked(decision, data);
    }
    // Unknown or absent decision. Do not assume safe. Fail closed.
    return blocked("error", data);
  } catch {
    // API error, network error, or timeout. Fail closed.
    return blocked("error");
  }
}
```

`allowed` is `true` only on an explicit `allow`. Every other branch, including the empty `catch`, returns `false`. So the request is blocked on any error, timeout, or an unknown response code. This ensures that generations are always moderated. On `allow`, the result also carries the moderation `id`, which the route passes to the debit.

## Implement the wallet layer

Every balance change goes through one module, [`src/lib/wallet.ts`](https://github.com/armitage-labs/creem/blob/main/packages/examples/safe-metered-ai-generator/src/lib/wallet.ts) and is used by the routes and the email verification hook. It calls the Creem API on every generation, and then it mirrors the actions into Postgres for history and auditing.

The wallet layer is comprised of two files:

* [`src/lib/wallet.ts`](https://github.com/armitage-labs/creem/blob/main/packages/examples/safe-metered-ai-generator/src/lib/wallet.ts): exposes wallet controls, such as `ensureWalletForUser`, `debitForGeneration`, `refundDebit`, `getBalance`, `listHistory`, and the account controls (`freeze`, `unfreeze`, `close`).
* [`src/lib/creem/credits-creem.ts`](https://github.com/armitage-labs/creem/blob/main/packages/examples/safe-metered-ai-generator/src/lib/creem/credits-creem.ts): adapter over `creemClient.customerCredits.*`. It makes the Creem calls and maps the camelCase responses onto the application's snake_case types.

### Create the wallet at sign-up

Every user gets a Creem customer and a credit wallet as soon as they sign up and verify their email. The wallet has to be named `generation`: that name makes it the AI generation wallet, so purchased credits land in it and every debit from it requires a moderation result.

```ts theme={null}
export const GENERATION_WALLET = "generation";

export async function ensureWalletForUser(user: {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
}) {
  const existing = await getAccountForUser(user.id);
  if (existing) return existing;
  if (!user.emailVerified) throw new EmailNotVerifiedError();
  // ...inside a per-user advisory lock:
  const customer = await findOrCreateCustomer(user); // externalId = your user id
  const account =
    (await credits.findAccount(customer.id, GENERATION_WALLET)) ??
    (await credits.createAccount({
      customerId: customer.id,
      name: GENERATION_WALLET,
      unitLabel: "credits",
      initialBalance: String(WELCOME_CREDITS), // optional free credits
    }));
  // ...store customer.id and account.id in credit_account
}
```

In the code above:

* `findOrCreateCustomer` in [`src/lib/creem/customers.ts`](https://github.com/armitage-labs/creem/blob/main/packages/examples/safe-metered-ai-generator/src/lib/creem/customers.ts) looks the customer up by email and creates it with `externalId` set to the app's user id if it does not exist. A customer it finds with a different `externalId` belongs to another user of your app and is refused. One without an `externalId` is claimed for this user.
* `initialBalance` gives new users 20 free credits. Free credits work like paid ones: spending them still requires a moderation result.
* Creating a wallet has no idempotency key, so the function serializes per-user creation behind a transaction-scoped advisory lock (`pg_advisory_xact_lock`) and re-checks the table inside the lock. Exactly one wallet is created per user.

> [!WARNING]
>
> Only create the wallet for a verified email. Creem keeps one customer per email and store, so the
> email is what ties a user to a customer and to its wallet. If you look a customer up by an email
> nobody has proven they own, anyone who signs up with an existing customer's email gets that
> customer's wallet and balance.

The function is called from Better Auth's `afterEmailVerification` hook in [`src/lib/auth.ts`](https://github.com/armitage-labs/creem/blob/main/packages/examples/safe-metered-ai-generator/src/lib/auth.ts). Sign-in requires a verified email, so every signed-in user can have a wallet:

```ts theme={null}
emailAndPassword: { enabled: true, requireEmailVerification: true },
emailVerification: {
  sendOnSignUp: true,
  autoSignInAfterVerification: true,
  // The sample prints the link to the server console. Send a real email here.
  sendVerificationEmail: async ({ user, url }) => console.log(`Verify ${user.email}: ${url}`),
  afterEmailVerification: async (user) => {
    // A Creem outage must not block verification: the routes call
    // ensureWalletForUser again and create the wallet then.
    await ensureWalletForUser({ ...user, emailVerified: true }).catch((err) => console.error(err));
  },
},
```

### Debit with the moderation ID

A generation is paid for with a debit from the generation wallet. It carries two things besides the amount: an idempotency key and the moderation ID.

```ts theme={null}
export async function debitForGeneration(args: {
  userId: string;
  accountId: string;
  amount: number;
  reference: string;
  idempotencyKey: string;
  moderationId: string;
}): Promise<Transaction> {
  const result = await credits.debit(args.accountId, {
    amount: String(args.amount),
    reference: args.reference,
    idempotencyKey: args.idempotencyKey,
    moderationId: args.moderationId,
  });
  await cacheMovement({
    /* mirror into credit_ledger_cache */
  });
  return result;
}
```

* **The idempotency key.** Retries happen for ordinary reasons: a user double-clicks, or a network blip makes a client resend a request that already succeeded. An [idempotency key](/features/customer-credits/transactions#what-is-an-idempotency_key) means Creem treats the retry as the same operation and does not change the balance a second time.
* **The moderation ID.** Creem refuses a debit from the generation wallet unless it carries the ID of an `allow` result from your store that is at most 24 hours old and has not paid for another debit.

`cacheMovement` mirrors the same entry into `credit_ledger_cache` so the history page can show its `reference`.

The adapter turns Creem's error codes into typed errors for the route:

```ts theme={null}
async debit(accountId, input) {
  try {
    const txn = await creemClient.customerCredits.debitAccount(accountId, input)
    return toTransaction(txn)
  } catch (err) {
    const code = errorCode(err) // Creem's error code, read from the error body
    if (code === 'insufficient_balance') throw new InsufficientBalanceError()
    if (code?.startsWith('moderation_')) throw new ModerationDebitError(code)
    throw err
  }
}
```

In the code above, `insufficient_balance` lets the application show the user a clean "you need N credits" (instead of a raw API error). A `moderation_*` code, such as `moderation_id_required` or `moderation_result_already_used`, means Creem refused the debit because of its moderation result. In both cases nothing was debited.

### Read current and point-in-time balances

The balance read passes an optional `at` timestamp to Creem:

```ts theme={null}
async getBalance(accountId: string, at?: string): Promise<Balance> {
  const balance = await creemClient.customerCredits.getAccountBalance(accountId, at)
  return toBalance(balance)
}
```

In the code above:

* With no `at`, you get the current balance.
* With an ISO timestamp, you get the balance at that moment. This is helpful for a support question like "how many credits did this customer have on the 3rd August".

### Reverse a debit

Creem has a reversal operation enabling you to skip manual re-credits. When a generation fails after you've charged, you can reverse the exact debit transaction:

```ts theme={null}
export async function refundDebit(args: {
  userId: string;
  accountId: string;
  transactionId: string;
  amount: number;
  reference: string;
}): Promise<Transaction> {
  const result = await credits.reverse(args.accountId, args.transactionId);
  await cacheMovement({ ...args, side: "credit", kind: "refund" });
  return result;
}
```

A reversal adds a compensating entry, which shows both the charge and the refund in history. This is helpful for customer support when you need to see the usage history to answer queries.

## Implement the generation route

When a generation is requested via [`src/app/api/generate/route.ts`](https://github.com/armitage-labs/creem/blob/main/packages/examples/safe-metered-ai-generator/src/app/api/generate/route.ts), it goes through the four steps shared earlier in-order. In this section, we cover each step in detail. Let's start with how requests are validated.

### Validate the request

The route uses a [withUser](https://github.com/armitage-labs/creem/blob/main/packages/examples/safe-metered-ai-generator/src/lib/session.ts#L37) re-usable function to allow only authenticated user to request generations. It parses the body with [Zod](https://zod.dev/), sets the cost from the media type (an image is 5 credits, a video is 40), and accepts an optional client-supplied idempotency key so a retry from the browser doesn't double-charge or double-generate.

It also validates the optional reference image. The `imageDataUrl` has to be a base64 image data URL, and the route rejects anything over 2.5 MB (as a demonstration of enforcing limits).

```ts theme={null}
if (imageDataUrl) {
  const bytes = dataUrlByteLength(imageDataUrl);
  if (bytes === null)
    return NextResponse.json(
      { error: "invalid_image", message: "Reference image must be a base64 data URL." },
      { status: 400 },
    );
  if (bytes > MAX_IMAGE_BYTES)
    return NextResponse.json(
      { error: "image_too_large", message: `Reference image must be under ${MAX_IMAGE_LABEL}.` },
      { status: 413 },
    );
}
```

### Replay a completed request

The route then checks whether this idempotency key already produced a finished generation. If it did, it returns that result and runs nothing else. That includes a generation that failed and was refunded: one key is one generation, and Creem refuses a second debit under the same key, so a client that wants to try again sends a new key.

```ts theme={null}
// Idempotency: if this key already produced a completed or refunded generation, replay it.
const prior = await queryOne(
  `SELECT id, status, result_url FROM generation
   WHERE user_id=$1 AND idempotency_key=$2 ORDER BY created_at DESC LIMIT 1`,
  [user.id, idempotencyKey],
);
if (prior && prior.status === "completed") {
  return NextResponse.json({
    id: prior.id,
    status: "completed",
    url: prior.result_url,
    replayed: true,
  });
}
```

Before consuming credits, it loads the user's wallet with `ensureWalletForUser` and checks that it is `active`. A frozen or closed account is turned away with a clear status. Then the following four steps run:

### Step 1: moderate

If the prompt doesn't clear, the route records a `rejected` generation and returns. Nothing has been charged from the user in this case.

```ts theme={null}
const moderation = await screenPrompt(prompt, `user_${user.id}:gen_${genId}`);
if (!moderation.allowed || !moderation.id) {
  await recordGeneration({
    /* status: 'rejected', decision: moderation.decision */
  });
  return NextResponse.json(
    { id: genId, status: "rejected", decision: moderation.decision, message: moderation.reason },
    { status: 400 },
  );
}
```

### Step 2: debit

The user is then charged (before the model runs). A separate idempotency key derived from the request key keeps the debit itself safe to retry, and `moderationId` links the debit to the result from step 1. One moderation ID pays for one debit. An insufficient balance is caught as a 402, and a debit Creem refuses because of its moderation result is returned as a blocked prompt. In both cases nothing was charged, and the generation is recorded so the attempt is not lost.

```ts theme={null}
let debitTxnId: string;
try {
  const txn = await debitForGeneration({
    userId: user.id,
    accountId: account.accountId,
    amount: cost,
    reference: `gen:${genId}`,
    idempotencyKey: `debit_${idempotencyKey}`,
    // Proof the prompt was screened and allowed. One id pays for one debit.
    moderationId: moderation.id,
  });
  debitTxnId = txn.id;
} catch (err) {
  if (err instanceof InsufficientBalanceError) {
    await recordGeneration({
      /* status: 'insufficient_credits' */
    });
    return NextResponse.json(
      {
        status: "insufficient_credits",
        message: `You need ${cost} credits for this ${mediaType}.`,
      },
      { status: 402 },
    );
  }
  if (err instanceof ModerationDebitError) {
    // Creem refused the debit because of its moderation result (expired,
    // already used, ...). Nothing was charged, so treat it as a blocked prompt.
    await recordGeneration({
      /* status: 'rejected', decision: 'error' */
    });
    return NextResponse.json(
      { id: genId, status: "rejected", decision: "error", message: "Please try again." },
      { status: 400 },
    );
  }
  return NextResponse.json({ error: "billing_error" }, { status: 502 });
}
```

### Step 3 and 4: generate, then return or reverse

Then, the model runs to generate the desired asset. If it fails, the route catches that failure and reverses the exact debit, so the user keeps their credits.

```ts theme={null}
try {
  const generator = getGenerator();
  const result = await generator.generate({
    prompt,
    mediaType,
    imageDataUrl,
    options,
    requestId: genId,
  });
  // 4. RETURN
  await query(`UPDATE generation SET status='completed', result_url=$2 WHERE id=$1`, [
    genId,
    result.url,
  ]);
  return NextResponse.json({ id: genId, status: "completed", url: result.url, cost });
} catch (err) {
  // Model failed AFTER we charged. Reverse the debit, but only claim a refund
  // once the reversal actually lands.
  try {
    await refundDebit({
      userId: user.id,
      accountId: account.accountId,
      transactionId: debitTxnId,
      amount: cost,
      reference: `refund:${genId}`,
    });
  } catch (refundErr) {
    // Reversal failed: the user is still charged. Do not claim a refund that
    // never happened. Mark it failed for reconciliation and say so.
    await query(`UPDATE generation SET status='failed', error=$2 WHERE id=$1`, [
      genId,
      "generation+refund failed",
    ]);
    return NextResponse.json(
      {
        status: "failed",
        message:
          "Generation failed and your credits could not be automatically refunded - our team will reconcile this shortly.",
      },
      { status: 502 },
    );
  }
  // Reversal succeeded. Now it is safe to record and report the refund.
  await query(`UPDATE generation SET status='refunded', error=$2 WHERE id=$1`, [
    genId,
    String(err.message).slice(0, 500),
  ]);
  return NextResponse.json(
    { status: "refunded", message: "Generation failed - your credits were refunded." },
    { status: 502 },
  );
}
```

In the code above:

* `refunded` is only reported after the reversal succeeds.
* If the reversal fails and the customer is still charged, the route marks the row `failed`, logs a warning with the generation id, and tells the customer the team will sort it out.
* The `generation` table records each step: the moderation decision, the debit transaction id, and the final status to ensure that you can audit the events in future.

### Prevent duplicate charges with an advisory lock

Idempotency keys make a retry safe once the first request has finished. Two requests with the same key can also be in flight at the same moment, though, like a client that retries before the first response comes back. If both slipped past the replay check together, both would debit and both would call the model.

The generation route closes that window with a Postgres advisory lock. The flow runs on a dedicated connection while holding a lock keyed on the user id and the idempotency key. A racing duplicate blocks on the lock until the first request finishes, then reaches the replay check and returns the first result instead of charging again.

```ts theme={null}
const lockName = `gen:${user.id}:${idempotencyKey}`;
const lockClient = await pool.connect();
try {
  await lockClient.query("SELECT pg_advisory_lock(hashtext($1))", [lockName]);
  return await runGeneration();
} finally {
  try {
    await lockClient.query("SELECT pg_advisory_unlock(hashtext($1))", [lockName]);
    lockClient.release();
  } catch (unlockErr) {
    // Destroy the connection so a session lock that failed to release can never
    // return to the pool still held.
    lockClient.release(unlockErr as Error);
  }
}
```

In the code above:

* Since two independent generations will use different keys, the lock in the application code only ever serializes true duplicates.
* If the unlock query fails, it destroys the connection to Postgres so a session lock can not be reused by another request from the pool.

## Sell credit packs

The pricing page lists three packs, defined in [`src/lib/packs.ts`](https://github.com/armitage-labs/creem/blob/main/packages/examples/safe-metered-ai-generator/src/lib/packs.ts), and each one maps to a Creem product through the env vars you set earlier. The `credits` number here is display copy for the pricing card. The amount a purchase grants is the one set on the product's AI generation credits feature, so keep the two in sync:

```ts theme={null}
export const PACKS: Pack[] = [
  { id: "starter", name: "Starter", credits: 200, priceUsd: 9, productId: env.products.starter },
  {
    id: "pro",
    name: "Pro",
    credits: 1000,
    priceUsd: 39,
    productId: env.products.pro,
    featured: true,
  },
  { id: "studio", name: "Studio", credits: 3000, priceUsd: 99, productId: env.products.studio },
];
```

Clicking "Buy" calls [`src/app/api/checkout/route.ts`](https://github.com/armitage-labs/creem/blob/main/packages/examples/safe-metered-ai-generator/src/app/api/checkout/route.ts), which opens a Creem checkout for that product and returns the URL. The important line is `customer.id`: the checkout runs as the Creem customer created for the user, so the credits land in that user's generation wallet.

```ts theme={null}
const wallet = await ensureWalletForUser(user);
const checkout = await creemClient.checkouts.create({
  productId: pack.productId,
  customer: { id: wallet.creemCustomerId },
  successUrl: `${env.appUrl}/success`,
  ...(DISCOUNT_CODE ? { discountCode: DISCOUNT_CODE } : {}),
  metadata: { referenceId: user.id, packId: pack.id },
});
```

## Creem credits the wallet

When the payment succeeds, Creem adds the product's credits to the buyer's generation wallet as part of the payment. The app has no credit call and no webhook handler for purchases, so there is no double crediting, retry or failed webhook to handle. The balance widget reads the new balance from Creem on the next refresh.

> [!WARNING]
>
> Don't also add credits from a webhook such as `checkout.completed`. Creem already adds them, so
> your users would get the credits twice. To refresh the balance in your UI as soon as credits
> arrive, listen for the `credits.granted` webhook instead.

## Protect routes with authentication checks

The application dashboard and API routes are protected by two checks:

* [`src/proxy.ts`](https://github.com/armitage-labs/creem/blob/main/packages/examples/safe-metered-ai-generator/src/proxy.ts) that denies any request to a protected route with no session cookie:

  ```ts theme={null}
  export function proxy(request: NextRequest) {
    const sessionCookie = getSessionCookie(request);
    if (!sessionCookie) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    return NextResponse.next();
  }

  export const config = {
    matcher: ["/api/checkout", "/api/generate", "/api/generations", "/api/credits/:path*"],
  };
  ```

  Note that the cookie check doesn't prove the session is valid. It only rejects requests that carry no session cookie at all.

* Every route re-checks the session server-side with `withUser` in [`src/lib/session.ts`](https://github.com/armitage-labs/creem/blob/main/packages/examples/safe-metered-ai-generator/src/lib/session.ts), which calls Better Auth's `getSession`.

## Freeze, unfreeze, and close accounts

Running a credits product means you eventually have to freeze a suspicious account, unfreeze it after review, or close one.

Those functionalities are available in the wallet layer of the application, and are exposed through [`src/app/api/credits/account/route.ts`](https://github.com/armitage-labs/creem/blob/main/packages/examples/safe-metered-ai-generator/src/app/api/credits/account/route.ts):

```ts theme={null}
try {
  if (parsed.data.action === "freeze") await freezeAccount(user.id);
  else if (parsed.data.action === "unfreeze") await unfreezeAccount(user.id);
  else await closeAccount(user.id);
} catch (err) {
  console.error("[account] lifecycle action failed:", err);
  return NextResponse.json(
    { error: "action_failed", message: (err as Error).message },
    { status: 502 },
  );
}
```

While freeze operations are reversible, closing an account can not be reversed. Closing an account, though, preserves its ledger with the `credit_ledger_cache` table in the database.

The transaction history itself comes from [`src/app/api/credits/history/route.ts`](https://github.com/armitage-labs/creem/blob/main/packages/examples/safe-metered-ai-generator/src/app/api/credits/history/route.ts) where the wallet reads the live entries from Creem and populates each one with the `reference` and `kind` from the cache (database) mirror, because Creem's `/entries` endpoint leaves the reference off.

## Swap in a real model

In Aperture's code, the AI-powered generator is a black box in an interface in [`src/lib/generator/index.ts`](https://github.com/armitage-labs/creem/blob/main/packages/examples/safe-metered-ai-generator/src/lib/generator/index.ts). The default is a `StubGenerator` that renders a gradient poster from the prompt, to demonstrate the billing and moderation flow runs with no model credentials and at no cost. To use a real model, implement the interface and register it like following:

```ts theme={null}
// src/lib/generator/fal.ts
export class FalGenerator implements Generator {
  readonly name = "fal";
  async generate({
    prompt,
    mediaType,
    imageDataUrl,
    options,
  }: GenerateInput): Promise<GenerateResult> {
    // call fal, return { url, mediaType }
  }
}
```

Then, add a `case 'fal'` in `getGenerator()` and set `GENERATOR=fal` as the environment variable. This allows you to use any model (or even multiple ones) without any change in the billing or moderation flow.

## Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/armitage-labs/creem/tree/main/packages/examples/safe-metered-ai-generator\&env=DATABASE_URL,BETTER_AUTH_SECRET,CREEM_API_KEY,CREEM_PRODUCT_STARTER,CREEM_PRODUCT_PRO,CREEM_PRODUCT_STUDIO)

1. Push the project to a Git repo and import it into Vercel.
2. Set every environment variable from your `.env.local`.
3. Set `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` to your Vercel URL.
4. Run `pnpm db:migrate` once against your production database.

## Summary

You now have a safe, metered AI image and video generator built with Next.js and Creem. Creem holds the credits, adds purchased ones to each user's generation wallet and screens the prompts, and Postgres keeps a mirror for history and auditing. Every generation runs in the same order: moderate, debit with the moderation ID, generate, then return or reverse. When you're ready for a real model, simply swap the `StubGenerator` behind its interface.

---

# Create a customer credits account
Source: https://docs.creem.io/api-reference/endpoint/create-credits-account

post /v1/customer-credits/accounts
Create a new credits account for a customer. Optionally seed it with an initial balance.

---

# Retrieve a customer credits account
Source: https://docs.creem.io/api-reference/endpoint/get-credits-account

get /v1/customer-credits/accounts/{id}
Get details of a customer credits account by ID.

---

# Get account balance
Source: https://docs.creem.io/api-reference/endpoint/get-credits-account-balance

get /v1/customer-credits/accounts/{id}/balance
Get the current balance of an account. Optionally pass ?at= for historical balance.

---

# List customer credits accounts
Source: https://docs.creem.io/api-reference/endpoint/list-credits-accounts

get /v1/customer-credits/accounts
List accounts for the authenticated store with cursor pagination. System accounts are excluded.

---

# List account entries
Source: https://docs.creem.io/api-reference/endpoint/list-credits-entries

get /v1/customer-credits/accounts/{id}/entries
List the credit and debit history for an account with cursor pagination.

---

# List transactions by reference
Source: https://docs.creem.io/api-reference/endpoint/list-credits-transactions

get /v1/customer-credits/transactions
List all transactions matching a reference string.

---

# Retrieve a transaction
Source: https://docs.creem.io/api-reference/endpoint/get-credits-transaction

get /v1/customer-credits/transactions/{id}
Get details of a transaction by ID.

---

# Post a transaction
Source: https://docs.creem.io/api-reference/endpoint/post-credits-transaction

post /v1/customer-credits/transactions
Post a multi-entry transaction. Entries must balance (total debits must equal total credits). A transaction cannot debit a `generation` account (AI generation credits): spend those with `POST /v1/customer-credits/accounts/{id}/debit`. A `moderation_id` is optional on a transaction that debits another customer account; one per transaction.

---

# Credit an account
Source: https://docs.creem.io/api-reference/endpoint/credit-account

post /v1/customer-credits/accounts/{id}/credit
Add credits to a customer account. Returns the resulting transaction record.

---

# Debit an account
Source: https://docs.creem.io/api-reference/endpoint/debit-account

post /v1/customer-credits/accounts/{id}/debit
Deduct credits from a customer account. Returns the resulting transaction record. A debit from a `generation` account (AI generation credits) needs the `moderation_id` of an allowed Moderation API result; on other accounts it is optional. A failed debit does not use up the moderation result.

---

# Reverse a transaction
Source: https://docs.creem.io/api-reference/endpoint/reverse-credits-transaction

post /v1/customer-credits/accounts/{id}/reverse
Reverse a previous credit or debit on this account. Creates a new transaction that undoes the original, preserving the full history.

---

# Reverse a transaction
Source: https://docs.creem.io/api-reference/endpoint/reverse-credits-transaction-by-id

post /v1/customer-credits/transactions/{id}/reverse
Reverse a previous transaction. Creates a new transaction that undoes the original, preserving the full history.

---

# Freeze an account
Source: https://docs.creem.io/api-reference/endpoint/freeze-credits-account

post /v1/customer-credits/accounts/{id}/freeze
Freeze an account to prevent new transactions.

---

# Unfreeze an account
Source: https://docs.creem.io/api-reference/endpoint/unfreeze-credits-account

post /v1/customer-credits/accounts/{id}/unfreeze
Unfreeze a frozen account to allow transactions again.

---

# Close an account
Source: https://docs.creem.io/api-reference/endpoint/close-credits-account

post /v1/customer-credits/accounts/{id}/close
Permanently close an account. This action cannot be undone.

---

# Create a meter
Source: https://docs.creem.io/api-reference/endpoint/create-meter

post /v1/meters
Define how a stream of usage events is aggregated into billable units. The unit label doubles as the display unit and as the credit bucket the meter settles into. A duplicate name within the store is rejected with 409 meter_name_taken. With an `external_id` the call is an upsert: it creates the meter when the key is new (201) and updates the meter that holds the key otherwise (200), archived meters included, which stay archived. Only the fields you send change, each with the meaning `PATCH /v1/meters/{id}` gives it; `event_name` and `unit_label` cannot change after create, and a different value is ignored with a `field_not_writable` warning. The request is compared with the stored meter first, so a request that changes nothing answers `unchanged` and writes nothing, also on a locked meter, and retrying after a timeout is safe; only a real change of a locked meter's filter or aggregation answers 409 `meter_immutable`. The meter comes back with `write_result`. Send `If-None-Match: *` to create only.

---

# Retrieve a meter
Source: https://docs.creem.io/api-reference/endpoint/get-meter

get /v1/meters/{id}
Get one meter by ID. Archived meters ARE returned here — a fetch by explicit ID is an intentional lookup.

---

# List meters
Source: https://docs.creem.io/api-reference/endpoint/list-meters

get /v1/meters
List your meters, newest first, as a cursor page. Archived meters are hidden unless include_archived=true.

---

# Update a meter
Source: https://docs.creem.io/api-reference/endpoint/update-meter

patch /v1/meters/{id}
Rename a meter and/or revise its definition. A rename is always allowed — the name is a label no aggregate depends on — but it must stay unique within the store (409 meter_name_taken). Definition changes (filter, aggregation, aggregation_property) are only accepted while the meter has processed no usage and has no associated purchase; otherwise the request is rejected with 409, because editing the definition would silently rewrite what already-recorded usage means. The `locked` field on a meter shows this before you update it, though a meter can lock between that read and the update, because aggregation runs asynchronously. Send aggregation_property as null to clear it; omit it to leave it unchanged. The request is compared with the stored meter first: values equal to the stored ones are no change, so sending a locked meter's own filter or aggregation answers 200 with `write_result.result` `unchanged` instead of 409, and a request that changes nothing writes nothing. The meter comes back with `write_result`.

---

# Archive a meter
Source: https://docs.creem.io/api-reference/endpoint/archive-meter

post /v1/meters/{id}/archive
Archive a meter: it leaves the default listing and stops accruing new usage, but is never deleted, so the usage it already recorded stays meaningful. Idempotent — archiving an archived meter returns it unchanged.

---

# Unarchive a meter
Source: https://docs.creem.io/api-reference/endpoint/unarchive-meter

post /v1/meters/{id}/unarchive
Restore an archived meter: it returns to the default listing and resumes accruing usage from the next matching event. Idempotent — unarchiving an active meter returns it unchanged. No gate applies and none is needed: archiving never released the meter's name, because per-store name uniqueness counts archived meters (which is why creating a meter with an archived meter's name returns 409 `meter_name_taken` with `details.archived_holder`), and it never altered the definition. Usage ingested while the meter was archived is retained as raw events and IS folded back in for any period still inside the late-event window, since a period is recomputed in full rather than incrementally — so units for an open period can increase by more than the usage seen since the unarchive. Finalized periods are not moved.

---

# Preview an unsaved meter definition
Source: https://docs.creem.io/api-reference/endpoint/preview-meter

post /v1/meters/preview
Dry-run a candidate meter definition against your real usage over the last 7 whole UTC days (today included, future-dated events excluded) WITHOUT creating anything: matched events, aggregated units, distinct customers, and a zero-filled per-day series, oldest first. Useful for checking a definition before committing to it. The scan is capped defensively and runs newest-first, so a very high-volume store gets the most recent slice of the window rather than an unbounded scan — the recent days stay complete and the oldest day of the series degrades.

---

# Preview an existing meter
Source: https://docs.creem.io/api-reference/endpoint/preview-existing-meter

post /v1/meters/{id}/preview
Dry-run an existing meter against your real usage over the last 7 whole UTC days (today included, future-dated events excluded). Same shape as the unsaved-definition preview; nothing is written.

---

# Get consumed units for a customer
Source: https://docs.creem.io/api-reference/endpoint/get-meter-consumed-units

get /v1/meters/{id}/consumed
How many units a customer has consumed through this meter in a billing period, alongside the period's boundaries. Without `at`, this is an O(1) read of the current period's projection — the number billing uses. With `at`, the units are replayed from the raw events as of that instant, within the billing period containing it, which is the right call for reconstructing what a customer had consumed at a past moment (an invoice date, a support question).

---

# Ingest usage events
Source: https://docs.creem.io/api-reference/endpoint/ingest-usage-events

post /v1/events/ingest
Send up to 100 usage events in one request.
Returns **202 Accepted** with the number of events accepted and the `event_id` of each, in submission order — your own value where you supplied one, a generated value where you did not.
Ingestion is **idempotent on (store, event_id)**: re-sending an event_id this store has already accepted records nothing and is not an error, so **retrying a whole batch after a timeout or a partial failure is always safe**. Duplicates are deduplicated silently rather than reported — a replayed batch returns the same 202 and the same `event_ids` as the original. Supply your own `event_id` to get that guarantee; when you omit it we generate one, which makes the event unique and a retry a second event.
Your `event_id` is **stored trimmed**, and the `event_ids` we return are the stored values — so `" abc "` is recorded and echoed as `"abc"`, which is what `reference=` on `GET /v1/events` matches. Two entries in one batch whose ids differ only by surrounding whitespace are therefore the **same** event: the second is deduplicated against the first, both are reported accepted, and both carry the same id. An `event_id` that is entirely whitespace is rejected like an empty one (422) rather than being replaced with a generated id — an unusable key is worth telling you about.
The **whole batch is validated before anything is accepted**: if any event is invalid the request is rejected with 422 and `param` pointing at the offending event (e.g. `events[3].customer_id`), and no event in the batch is ingested.
Billing attribution uses the `timestamp` you supply (defaulting to the time of ingestion), bounded by the late-event window: once a billing period has been closed for longer than that window, an event arriving for it is still stored durably but is no longer folded into that period's totals.
**202, not 200, is deliberate.** It means the batch has been accepted for processing, not that every downstream effect has completed: aggregation into meter totals is already asynchronous today, and the transport behind this endpoint may become queue-backed. A queue producer cannot know how many rows a consumer will ultimately insert, so this response reports acceptance rather than an insert/duplicate split — the contract you code against stays identical when that lands.

---

# List usage events
Source: https://docs.creem.io/api-reference/endpoint/list-usage-events

get /v1/events
List the usage events your store has ingested, oldest first in ingestion order, as a forward cursor page. Filters compose: by meter (resolved to the meter's event name), by customer, and by `reference` (the `event_id` you supplied). Events are returned raw — a meter's filter clauses are not applied. Usage events are append-only, so pagination is forward-only and there is no `ending_before`.

---

# Preview usage events
Source: https://docs.creem.io/api-reference/endpoint/preview-usage-events

post /v1/events/preview
Dry-run of `POST /v1/events/ingest`: send the exact batch you would ingest and get a per-event report of what would happen — **nothing is stored**.
For each event: whether it passes validation (invalid events are reported in place instead of rejecting the batch, unlike ingest), the `event_id` it would be recorded under, whether it would deduplicate against an already-stored event or an earlier entry of the same batch (advisory — another writer can land between preview and ingest), the active meters that would consume it, and the same warnings ingest returns.
Usage events are immutable once ingested, so preview is the way to gain first-run confidence: wire your integration against preview, check `valid` is true and every event matches the meters you expect, then switch the path to `ingest`.

---

