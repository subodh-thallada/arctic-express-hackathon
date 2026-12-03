<!-- Extracted verbatim from https://docs.creem.io/llms-full.txt, fetched 2026-12-02. Pages joined in order below. -->

# Customer Portal
Source: https://docs.creem.io/features/customer-portal

Where your customers manage their subscriptions, card and invoices themselves.

## What is the Customer Portal?

The Customer Portal is where your customers look after what they bought from you: their subscriptions, the card they pay with, their invoices, and their files and license keys. They do it themselves, so fewer of these requests reach your support.

Each store has its own portal. It shows your logo and brand colour from **Settings › Branding**.

![A store's customer portal with a subscription, a purchase, billing and help](https://mintcdn.com/creem/loE_Wb4Svk8A6Ezl/images/customer-portal/store-page.png?fit=max\&auto=format\&n=loE_Wb4Svk8A6Ezl\&q=85\&s=40685e5ec24e6a0226e2ecfe72204875)

## How customers get in

* **From their emails.** Every payment confirmation email has a link that opens the portal with no password. The link works for an hour.
* **From the sign-in page.** At any time, a customer can enter their email at [creem.io/portal/login](https://creem.io/portal/login) to get a new sign-in link, or sign in with Google.

A customer sees only the purchases made with their own email address.

> [accordion] Sign-in page
>
> ![The portal's sign-in page: continue with Google, or enter an email for a magic link](https://mintcdn.com/creem/loE_Wb4Svk8A6Ezl/images/customer-portal/sign-in.png?fit=max\&auto=format\&n=loE_Wb4Svk8A6Ezl\&q=85\&s=1ce57dd055fee067e3c8cc8d9756d6ee)

> [!NOTE]
>
> If you're building with Next.js, the [@creem_io/nextjs adapter](/code/sdks/nextjs)&#x20;
> ships a `   <CreemPortal />` component and `Portal` route helper so users can open the portal directly from
> your dashboard without touching the REST API.

## What can customers do in the Customer Portal?

### 1. Manage a subscription

Customers see each subscription with its plan, price, status and next payment date. From there they can:

* **Cancel it.** They review what happens before they confirm. They aren't charged again, and their access ends right away or at the end of the billing period, depending on your store's setting.
* **Resume it**, when the cancellation takes effect at the end of the billing period, until shortly before that date.
* **Change plan**, between products in a [product bundle](/features/product-bundles) that has self-service upgrades turned on.

![A subscription in the customer portal, with its plan, payments, Update card and Cancel subscription](https://mintcdn.com/creem/loE_Wb4Svk8A6Ezl/images/customer-portal/subscription.png?fit=max\&auto=format\&n=loE_Wb4Svk8A6Ezl\&q=85\&s=e31bec6f3f5e139dd870359f165dd65f)

![The review a customer sees before cancelling a subscription](https://mintcdn.com/creem/loE_Wb4Svk8A6Ezl/images/customer-portal/cancel-subscription.png?fit=max\&auto=format\&n=loE_Wb4Svk8A6Ezl\&q=85\&s=a93b29153417652487c5d11d6f2a804f)

### 2. Update their card

Customers can replace the card a subscription renews with. When a renewal fails, they can pay it with a new card, and the subscription becomes active again.

### 3. Download invoices

Every successful payment is listed with its invoice. When downloading one, the customer can add a company name and address to it.

### 4. Get their files and license keys

Customers can download the files and copy the license keys that came with a purchase.

### What customers can't do

* **Pause a subscription.** They can cancel, and resume before the billing period ends.
* **Keep several payment methods.** Each subscription has one card on file. It can be replaced, not removed.
* **Change their email.** They ask you, and you change it for them.
* **Get a refund.** Refunds are your decision, so the portal tells them to contact you.

The portal's Help section tells customers how to get a refund and how to change their email, and shows your store's support contact.

## Generate Customer Portal Access Programmatically

You can generate a customer portal link for your users programmatically, allowing them to manage their subscriptions directly from your application.

> [tab] Next.js
>
> **Step 1: Create the Portal Route**
>
> ```typescript theme={null}
> // app/portal/route.ts
> import { Portal } from "@creem_io/nextjs";
>
> export const GET = Portal({
>   apiKey: process.env.CREEM_API_KEY!,
>   testMode: process.env.NODE_ENV !== "production",
> });
> ```
>
> **Step 2: Use the Component**
>
> ```tsx theme={null}
> // components/ManageSubscriptionButton.tsx
> "use client";
>
> import { CreemPortal } from "@creem_io/nextjs";
>
> export function ManageSubscriptionButton({ customerId }: { customerId: string }) {
>   return (
>     <CreemPortal customerId={customerId}>
>       <button className="btn-primary">Manage Subscription</button>
>     </CreemPortal>
>   );
> }
> ```
>
> > [card] [Next.js Adapter Documentation](/code/sdks/nextjs)
> >
> > Learn more about the Portal component and route helper.

> [tab] TypeScript SDK
>
> ```typescript theme={null}
> import { Creem } from "creem";
>
> const creem = new Creem({
>   apiKey: process.env.CREEM_API_KEY!,
>   server: process.env.NODE_ENV === "production" ? "prod" : "test",
> });
>
> // Create customer portal link
> const portal = await creem.customers.generateBillingLinks({
>   customerId: "cust_abc123",
> });
>
> // Redirect user to portal
> console.log(portal.customerPortalLink);
> // Output: https://creem.io/my-orders/login/xxxxxxxxxx
> ```
>
> You can also retrieve the customer ID by email:
>
> ```typescript theme={null}
> // Get customer by email first
> const customer = await creem.customers.retrieve({ email: "customer@example.com" });
>
> // Then create portal link
> const portal = await creem.customers.generateBillingLinks({
>   customerId: customer.id,
> });
>
> // Redirect to portal
> window.location.href = portal.customerPortalLink;
> ```
>
> > [card] [TypeScript SDK Documentation](/code/sdks/typescript)
> >
> > View the complete customer management API reference.

> [tab] Better Auth
>
> **Client-Side Usage:**
>
> ```typescript theme={null}
> "use client";
>
> import { authClient } from "@/lib/auth-client";
>
> export function ManageSubscriptionButton() {
>   const handlePortal = async () => {
>     const { data, error } = await authClient.creem.createPortal();
>
>     if (data?.url) {
>       window.location.href = data.url;
>     }
>
>     if (error) {
>       console.error("Failed to create portal:", error);
>     }
>   };
>
>   return (
>     <button onClick={handlePortal}>
>       Manage Subscription
>     </button>
>   );
> }
> ```
>
> > [!NOTE]
> >
> > With Better Auth, the customer is automatically identified from the authenticated session—no need
> > to pass a customer ID.
>
> > [card] [Better Auth Integration](/code/sdks/better-auth)
> >
> > Learn about automatic customer identification and session handling.

> [tab] REST API
>
> > [!WARNING]
> >
> > If you're in test mode, use `https://test-api.creem.io` instead of `https://api.creem.io`. Learn
> > more about [Test Mode](/getting-started/test-mode).
>
> ```bash theme={null}
> curl -X POST https://api.creem.io/v1/customers/billing \
>   -H "x-api-key: YOUR_API_KEY" \
>   -H "Content-Type: application/json" \
>   -d '{
>     "customer_id": "cust_abc123"
>   }'
> ```
>
> ### Response
>
> ```json theme={null}
> {
>   "customer_portal_link": "https://creem.io/my-orders/login/xxxxxxxxxx"
> }
> ```
>
> ### JavaScript Example
>
> ```javascript theme={null}
> const response = await fetch("https://api.creem.io/v1/customers/billing", {
>   method: "POST",
>   headers: {
>     "x-api-key": "YOUR_API_KEY",
>     "Content-Type": "application/json",
>   },
>   body: JSON.stringify({
>     customer_id: "cust_abc123",
>   }),
> });
>
> const data = await response.json();
> console.log(data.customer_portal_link);
> ```
>
> > [card] [API Reference](/api-reference/endpoint/create-customer-billing)
> >
> > View the complete endpoint documentation.

## Limitations

Customers can only switch plans in the Customer Portal between products in a [product bundle](/features/product-bundles) that has self-service upgrades turned on. Outside of bundles, customers can't move to another product, and they can't change only their billing cycle.

To handle plan changes in your own application instead, use the [subscription upgrade API](/features/subscriptions/managing#programmatic-upgrades).

> [!NOTE]
>
> Editing a product's price doesn't change what existing subscribers pay. See [Changing a Product's
> Price](/features/subscriptions/managing#changing-a-products-price) for how to move them to a new
> price.

---

# Card-on-file Charges
Source: https://docs.creem.io/features/card-on-file-charges

Charge a customer's saved card again for top-ups, any amount you choose, without sending them back to checkout.

## What are Card-on-file Charges?

Card-on-file charges let you charge a customer again on the card they already paid with. The customer buys once through a normal Creem checkout, their card is saved, and from then on your app can charge it with one API call.

You decide when to charge and how much. Use it to top up a credit balance when it runs low, to sell an extra pack from inside your app, or to charge for a one-off add-on.

> [card] [Auto top-ups](/features/customer-credits/auto-refill#auto-top-ups)
>
> Refill a customer's credits when their balance drops below a threshold you set in the dashboard,
> or trigger each top-up from your app.

> [card] One-click purchases
>
> Let a customer buy more credits or an add-on with one click, without typing their card details
> again.

Every charge is a full Creem order. Tax, invoices, receipts, fraud checks, payouts and refunds work exactly as they do for a checkout payment.

## When can you charge a customer?

A charge works only when all of these are true:

1. **Card-on-file charges are enabled for your store.** The feature is available on request. Contact [support@creem.io](mailto:support@creem.io) to turn it on.
2. **The product has Auto top-ups switched on.** It must be a one-time product with a fixed price. Subscriptions, pay what you want and usage pricing can't use it.
3. **The customer has a card on file for that store.** They paid for an Auto top-ups product through a Creem checkout with a card, and saw the notice above the Pay button.
4. **The customer hasn't stopped it.** Charges stop when the customer asks Creem to stop them, when the card is replaced or can no longer be used, or when the customer's data is erased.

> [!WARNING]
>
> Cards saved by a subscription checkout can't be charged yet. Today, a card is on file only after
> the customer pays for a one-time product with Auto top-ups switched on.

## How it works

```mermaid theme={null}
sequenceDiagram
    participant Customer
    participant App as Your App
    participant Creem as Creem API

    Customer->>Creem: Pays for an Auto top-ups product at checkout
    Creem-->>Customer: Card saved behind the checkout notice
    App->>Creem: POST /v1/customers/{customer_id}/charge
    Creem-->>App: 201 charged (order paid, credits granted)
```

## Set it up

**1. Switch on Auto top-ups for a product**

In the dashboard, open **Products**, create or edit a one-time product with a fixed price, and
switch on **Auto top-ups** in the Pricing section.

![The Auto top-ups switch in the Pricing section of the product form](https://mintcdn.com/creem/tmX-7pI4DA2h3sC4/images/card-on-file-charges/dashboard-auto-top-ups-switch.png?fit=max\&auto=format\&n=tmX-7pI4DA2h3sC4\&q=85\&s=1e129c11ef626b8bf8cb20647adfe025)

Through the API, send `top_ups_enabled: true` when you create or update the product.

**2. Sell the product once through checkout**

Send the customer to a normal checkout for that product. Above the Pay button, Creem shows one
line with your store's name, for example:

> By paying, you allow Acme to save this card and charge it later for top-ups. To stop, contact [support@creem.io](mailto:support@creem.io).

When the customer pays by card, the card is saved for your store. Free orders save nothing.

**3. Charge the card from your app**

Call [Charge a customer](/api-reference/charge-customer) with the customer ID, the product, the
currency and the amount. Creem adds tax, charges the saved card, and answers with the result.

## Charge a customer

Send the amount before tax, in the smallest currency unit. `2000` is \$20.00. Every request needs an `Idempotency-Key` header, so a retried request never charges twice.

```typescript TypeScript theme={null}
const response = await fetch(`https://api.creem.io/v1/customers/${customerId}/charge`, {
  method: "POST",
  headers: {
    "x-api-key": process.env.CREEM_API_KEY!,
    "Content-Type": "application/json",
    "Idempotency-Key": `topup_${customerId}_${Date.now()}`,
  },
  body: JSON.stringify({
    product_id: "prod_topups",
    currency: "USD",
    amount: 2000,
    credits: { amount: "2000" },
  }),
});

const charge = await response.json();
// 201: charged, 402: not charged, 202: still processing
```

```bash API theme={null}
curl -X POST https://api.creem.io/v1/customers/cust_123/charge \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: topup_cust_123_0001" \
  -d '{
    "product_id": "prod_topups",
    "currency": "USD",
    "amount": 2000,
    "credits": { "amount": "2000" }
  }'
```

* **The amount is yours to set.** Any amount from 100 (1.00 in the currency) upwards, within the limits below. The currency must be the currency of the product's price.
* **Tax is added on top.** Creem calculates it from the billing address of the checkout where the card was saved, the same way it taxes a checkout payment.
* **Credits follow the amount.** If the product delivers credits, pass `credits` to grant the number of credits this charge pays for. It replaces the product's fixed credit grant for this charge. It is required when you charge a credits product at an amount other than its price. Add `account_id` to grant into a specific credits account.

See the [API reference](/api-reference/charge-customer) for every field, response and error.

## The result

| Status | State | What it means |
| - | - | - |
| `201` | `charged` | The card was charged. The order is paid and any credits are granted. |
| `402` | `declined` or `expired` | Nothing was charged. `decline_category` says why. |
| `202` | `reserved`, `charging` or `needs_attention` | The payment is still processing, for example while the bank confirms it. Creem settles it and sends a webhook. |

A `202` charge settles on its own. Follow it with [Get a card-on-file charge](/api-reference/charge-customer#get-a-card-on-file-charge) or wait for the webhook.

## Webhooks

| Event | When |
| - | - |
| `checkout.completed` | The charge succeeded. Like any paid order, it carries the order and the customer. |
| `credits.granted` | The charge granted credits. |
| `saved_card_charge.failed` | A charge ended without money moving: the card declined it, or it could no longer go through. |
| `saved_card_consent.revoked` | You can no longer charge the customer's saved card: they stopped it, the card can no longer be used, their data was erased, or a newer card replaced it. |

## Limits and declines

Creem caps card-on-file charges to protect your customers and your store:

* **Per charge**, **per customer per calendar month (UTC)** and **per store in any 24 hours**, all including tax. A charge over a limit is refused before the card is touched. Contact [support@creem.io](mailto:support@creem.io) to learn your store's limits or to change them.
* **Repeated declines pause a card.** After 5 declines in 24 hours, or 15 in 30 days, new charges on that card are refused with `reattempt_limit` until the window passes.
* **Some declines end a card for good.** When the bank says the card must never be charged again (for example a lost, stolen or closed card), further charges are refused with `card_do_not_retry`. Send the customer a new checkout to save a new card.
* **Creem never retries a declined charge.** Your app decides whether and when to try again.

## Good to know

* **One card per customer per store.** When a customer pays for an Auto top-ups product again, the newer card replaces the old one for your store.
* **Refunds work as usual.** A charge is an order, so you refund it from the dashboard or the API. A full refund also takes back the credits it granted.
* **Customers can stop charges.** Today they do so by contacting [support@creem.io](mailto:support@creem.io), as the checkout notice says.

## Related

> [card] [Auto-refill](/features/customer-credits/auto-refill)
>
> Refill a customer's credits automatically when their balance runs low

> [card] [Charge a customer](/api-reference/charge-customer)
>
> Every field, response and error of the charge endpoint

> [card] [Customer Credits](/features/customer-credits/introduction)
>
> Give customers a balance of credits to spend in your app

> [card] [One-time Payments](/features/one-time-payment)
>
> The products and checkouts card-on-file charges start from

---

# Charge a customer
Source: https://docs.creem.io/api-reference/charge-customer

POST https://api.creem.io/v1/customers/{customer_id}/charge
Charge a customer's saved card an amount you set, for a product with Auto top-ups switched on.

Charges the card a customer saved at checkout, plus tax. Creem opens an order for the product, charges the card and answers with the result. See [Card-on-file Charges](/features/card-on-file-charges) for how a card gets saved.

> [!NOTE]
>
> **When this works.** Card-on-file charges must be enabled for your store, the product must have
> Auto top-ups switched on, and the customer must have paid for an Auto top-ups product through a
> Creem checkout with a card. Cards saved by a subscription checkout can't be charged yet. Otherwise
> the request is refused and nothing is charged.

```typescript TypeScript theme={null}
const response = await fetch("https://api.creem.io/v1/customers/cust_123/charge", {
  method: "POST",
  headers: {
    "x-api-key": process.env.CREEM_API_KEY!,
    "Content-Type": "application/json",
    "Idempotency-Key": "topup_cust_123_0001",
  },
  body: JSON.stringify({
    product_id: "prod_topups",
    currency: "USD",
    amount: 2000,
    credits: { amount: "2000" },
  }),
});
const charge = await response.json();
```

```bash API theme={null}
curl -X POST https://api.creem.io/v1/customers/cust_123/charge \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: topup_cust_123_0001" \
  -d '{
    "product_id": "prod_topups",
    "currency": "USD",
    "amount": 2000,
    "credits": { "amount": "2000" }
  }'
```

## Authorization

**x-api-key** `string` *required*

Your store's API key. A key with granular scopes needs `saved-card-charges:write`.

**Idempotency-Key** `string` *required*

A unique key per charge. Sending the same key again returns the same charge and never charges
twice. Reusing a key with a different body returns `409 idempotency_key_reused`.

## Path parameters

**customer_id** `string` *required*

The Creem customer ID, for example `cust_123`.

## Body

**product_id** `string` *required*

The product to charge for. It must be a one-time product with a fixed price and Auto top-ups
switched on.

**currency** `string` *required*

Three-letter currency code, for example `USD`. It must be the currency of the product's price.

**amount** `integer` *required*

The amount before tax, in the smallest currency unit. `2000` is \$20.00. Minimum `100`, maximum
`99999999`. Tax is added on top.

**credits** `object`

The credits this charge grants once it is paid, instead of the product's own credit grant.
Required when the product grants credits and `amount` is not the product's price.

**properties**

**amount** `string` *required*

A whole number of credits above zero, as a string. For example `"2000"`.

**account_id** `string`

The customer's credits account that receives the credits, for example `cca_abc123`. Without it,
the credits go to the wallet of the product's credits delivery.

**consent_id** `string`

The saved card permission to charge under. Leave it out to use the customer's current saved card.

## Response

```json 201 Charged theme={null}
{
  "id": "7c0f6a52-3d1e-4b8a-9f2c-1e5d8a4b6c30",
  "object": "saved_card_charge",
  "state": "charged",
  "customer_id": "cust_123",
  "consent_id": "2b9e4d17-8a6c-4f3e-b1d2-5c7a9e0f3b48",
  "product_price_id": "pprice_6hJx3VnR8kWcT1yMbQ5uZa",
  "price_amount": 2000,
  "tax_amount": 400,
  "amount": 2400,
  "currency": "USD",
  "credits": { "amount": "2000", "account_id": null },
  "order_id": "ord_4aDwWXjMLpes4Kj4XqNnUA",
  "checkout_id": "ch_1kQ7wR3mZpX9vT2yNbE5uA",
  "decline_category": null,
  "created_at": "2026-12-02T14:30:00.000Z",
  "resolved_at": "2026-12-02T14:30:02.000Z"
}
```

**id** `string`

The charge ID.

**state** `string`

`charged`, `declined`, `expired`, or while processing `reserved`, `charging` or `needs_attention`.

**price_amount** `integer`

The amount you sent, before tax.

**tax_amount** `integer`

The tax Creem added.

**amount** `integer`

The total charged to the card, tax included.

**credits** `object | null`

The credits you set on the charge, or `null`.

**order_id** `string | null`

The order the charge created.

**decline_category** `string | null`

Why nothing was charged, on a `declined` or `expired` charge: `card_declined`,
`card_do_not_retry`, `risk_declined`, `card_unavailable`, `charge_unavailable`, `consent_revoked`
or `product_not_top_up_enabled`.

### Status codes

| Status | Meaning |
| - | - |
| `201` | Charged. The order is paid. |
| `202` | Still processing. Creem settles it; follow it with the endpoint below or wait for the webhook. |
| `402` | Not charged. The charge is `declined` or `expired`; `decline_category` says why. |
| `400` | Invalid request, a missing `Idempotency-Key` (`idempotency_key_required`), or `currency_mismatch`. |
| `403` | `saved_card_charges_unavailable`: card-on-file charges are not enabled for your store. |
| `404` | The customer or product doesn't exist in your store. |
| `409` | `idempotency_key_reused`: the key was already used with a different body. |
| `422` | Refused before anything was charged. See the codes below. |
| `503` | `saved_card_charge_busy` or `tax_quote_unavailable`. Retry with the same `Idempotency-Key`. |

### Refusal codes

A `422` writes nothing and never touches the card. The response carries one of these codes:

| Code | What to do |
| - | - |
| `consent_revoked` | The customer has no card on file for your store any more. Send them a new checkout. |
| `product_not_top_up_enabled` | Switch on Auto top-ups for the product. |
| `card_unavailable` | The saved card can't be used (replaced, expired, or saved by a subscription). Send a new checkout. |
| `card_do_not_retry` | The bank said never to charge this card again. Send the customer a new checkout. |
| `reattempt_limit` | Too many recent declines on this card. Wait before trying again. |
| `over_per_charge_ceiling`, `over_customer_monthly_ceiling`, `over_store_daily_ceiling` | The charge would pass a Creem limit. Charge less, or wait for the window to reset. |
| `credits_required` | The product grants credits and the amount isn't its price. Pass `credits`. |
| `credits_account_required` | The product has no single credits delivery. Pass `credits.account_id`. |
| `credits_account_not_found`, `credits_account_frozen`, `credits_account_closed` | The credits account can't receive credits. |

## Get a card-on-file charge

`GET https://api.creem.io/v1/saved-card-charges/{id}`

Returns a charge as it is now, with the same fields as above. Use it to follow up a `202`. A key with granular scopes needs `saved-card-charges:read`.

```bash theme={null}
curl https://api.creem.io/v1/saved-card-charges/7c0f6a52-3d1e-4b8a-9f2c-1e5d8a4b6c30 \
  -H "x-api-key: YOUR_API_KEY"
```

---

# Create a customer
Source: https://docs.creem.io/api-reference/endpoint/create-customer

post /v1/customers
Create a new customer record for the authenticated store.

---

# Retrieve a customer
Source: https://docs.creem.io/api-reference/endpoint/get-customer

get /v1/customers
Retrieve customer information by ID or email. View purchase history, subscriptions, and profile details.

---

# List all customers
Source: https://docs.creem.io/api-reference/endpoint/list-customers

get /v1/customers/list
Retrieve a paginated list of all customers. Filter and search through your customer base.

---

# Update a customer
Source: https://docs.creem.io/api-reference/endpoint/update-customer

patch /v1/customers
Update a customer's name, email, metadata or external id. Only the fields you send change.

---

# Generate Customer Links
Source: https://docs.creem.io/api-reference/endpoint/create-customer-billing

post /v1/customers/billing
Generate a customer portal link for managing billing, subscriptions, and payment methods.

---

# List customer orders
Source: https://docs.creem.io/api-reference/endpoint/list-customer-orders

get /v1/customers/{id}/orders
Retrieve a paginated list of orders for a specific customer.

---

# List customer subscriptions
Source: https://docs.creem.io/api-reference/endpoint/list-customer-subscriptions

get /v1/customers/{id}/subscriptions
Retrieve a paginated list of subscriptions for a specific customer.

---

# List customer licenses
Source: https://docs.creem.io/api-reference/endpoint/list-customer-licenses

get /v1/customers/{id}/licenses
Retrieve a paginated list of license keys for a specific customer.

---

# Get a transaction by ID
Source: https://docs.creem.io/api-reference/endpoint/get-transaction

get /v1/transactions
Retrieve a single transaction by ID. View payment details, status, and associated order information.

---

# List all transactions
Source: https://docs.creem.io/api-reference/endpoint/get-transactions

get /v1/transactions/search
Search and retrieve payment transactions. Filter by customer, order, product, status, and creation date range.

---

