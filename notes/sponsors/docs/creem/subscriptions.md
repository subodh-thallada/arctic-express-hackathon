<!-- Extracted verbatim from https://docs.creem.io/llms-full.txt, fetched 2026-12-02. Pages joined in order below. -->

# Subscriptions
Source: https://docs.creem.io/features/subscriptions/introduction

Create recurring payment plans for your products and services with flexible billing cycles and subscription management.

Subscriptions in Creem allow you to create recurring payment agreements with your customers. When a customer subscribes to your product, they agree to be billed periodically (monthly, yearly, etc.) until they cancel their subscription.

## Subscription Lifecycle

A subscription represents a recurring payment agreement between you and your customer. Subscriptions automatically handle billing cycles, payment retries, and customer management.

To help you understand the various subscription lifecycle scenarios, including relevant states and the webhook events triggered at each stage, see the diagrams below:

### Default Subscription Lifecycle

This diagram shows a standard subscription flow from checkout to cancellation, including payment failures and cancellations:

![Default Subscription Lifecycle](https://mintcdn.com/creem/FL28g3mhrlNU_McU/images/lifecycle-default.jpeg?fit=max\&auto=format\&n=FL28g3mhrlNU_McU\&q=85\&s=be14623da0fb233bbfd2a1cede6b7673)

### Trial Subscription Lifecycle

This diagram shows how subscriptions with free trials work, from checkout through the trial period to paid billing:

![Trial Subscription Lifecycle](https://mintcdn.com/creem/FL28g3mhrlNU_McU/images/lifecycle-trial.jpeg?fit=max\&auto=format\&n=FL28g3mhrlNU_McU\&q=85\&s=43431693916a3078516248c5a40eafca)

### Paused Subscription Lifecycle

This diagram shows how subscriptions can be paused and resumed, including updates during the active period:

![Paused Subscription Lifecycle](https://mintcdn.com/creem/FL28g3mhrlNU_McU/images/lifecycle-paused.jpeg?fit=max\&auto=format\&n=FL28g3mhrlNU_McU\&q=85\&s=84b11aaedb5ce4b14ca766eb62503547)

### Subscription Status

A subscription can be in different states throughout its lifecycle:

* **Active:** The subscription is current and payments are being processed normally.
* **Canceled:** The subscription has been terminated and will not renew or bill again.
* **Unpaid:** Payment for the subscription has failed or is overdue; access may be restricted until payment is made.
* **Incomplete:** Customer must complete payment within 23 hours to activate, or payment requires action (e.g., authentication). Also applies to pending payments with processing status.
* **Paused:** The subscription is temporarily paused (no charges are processed and billing is on hold).
* **Trialing:** The subscription is in a trial period before the first payment is collected.
* **Scheduled Cancel:** The subscription is scheduled to cancel at the end of the current billing period but is still active until then.

### Billing Cycles

Subscriptions operate on billing cycles that determine when payments are collected:

* **Daily billing** - Charged every day
* **Monthly billing** - Charged every month
* **3 month billing** - Charged every 3 months
* **6 month billing** - Charged every 6 months
* **Yearly billing** - Charged annually
* **Custom billing** - Charged on any other cadence, such as weekly or every 2 weeks

For a custom cadence, set `billing_period` to `custom` and provide `recurring_interval` (`day`, `week`, `month`, or `year`) and `recurring_interval_count`. See [Create Product](/api-reference/endpoint/create-product).

## Creating a Subscription

To create a subscription:

1. Create a subscription product in your Creem dashboard (set billing type to "recurring")
2. Generate a checkout session for the subscription
3. Direct your customer to the checkout URL

> [tab] Next.js
>
> ```tsx theme={null}
> "use client"; // Optional: Works with server components
>
> import { CreemCheckout } from "@creem_io/nextjs";
>
> export function SubscribeButton() {
>   return (
>     <CreemCheckout
>       productId="prod_YOUR_SUBSCRIPTION_ID"
>       metadata={{
>         userId: "user_123",
>         source: "web",
>       }}
>     >
>       <button>Subscribe Now</button>
>     </CreemCheckout>
>   );
> }
> ```
>
> > [card] [Next.js SDK Documentation](/code/sdks/nextjs)
> >
> > Learn more about the Next.js adapter and advanced features.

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
> // Create a subscription checkout session
> const checkout = await creem.checkouts.create({
>   productId: "prod_YOUR_SUBSCRIPTION_ID",
>   successUrl: "https://yoursite.com/success",
>   customer: {
>     email: "customer@example.com", // Optional: Pre-fill email
>   },
>   metadata: {
>     userId: "user_123",
>     source: "web",
>   },
> });
>
> // Redirect to the checkout URL
> console.log(checkout.checkoutUrl);
> ```
>
> > [card] [TypeScript SDK Documentation](/code/sdks/typescript)
> >
> > View the full SDK API reference and advanced usage examples.

> [tab] Better Auth
>
> ```typescript theme={null}
> "use client";
>
> import { authClient } from "@/lib/auth-client";
>
> export function SubscribeButton({ productId }: { productId: string }) {
>   const handleCheckout = async () => {
>     const { data, error } = await authClient.creem.createCheckout({
>       productId,
>       successUrl: "/dashboard",
>     });
>
>     if (data?.url) {
>       window.location.href = data.url;
>     }
>   };
>
>   return (
>     <button onClick={handleCheckout}>
>       Subscribe Now
>     </button>
>   );
> }
> ```
>
> > [!NOTE]
> >
> > The Better Auth integration automatically syncs the authenticated user's email and tracks
> > subscription status in your database.
>
> > [card] [Better Auth Integration](/code/sdks/better-auth)
> >
> > Learn about database persistence and automatic user synchronization.

> [tab] REST API
>
> > [!WARNING]
> >
> > If you're in test mode, use `https://test-api.creem.io` instead of `https://api.creem.io`. Learn
> > more about [Test Mode](/getting-started/test-mode).
>
> ```bash theme={null}
> curl -X POST https://api.creem.io/v1/checkouts \
>   -H "x-api-key: YOUR_API_KEY" \
>   -H "Content-Type: application/json" \
>   -d '{
>     "product_id": "prod_YOUR_SUBSCRIPTION_ID",
>     "success_url": "https://yoursite.com/success",
>     "customer": {
>       "email": "customer@example.com"
>     }
>   }'
> ```
>
> ### Response
>
> ```json theme={null}
> {
>   "id": "ch_1QyIQDw9cbFWdA1ry5Qc6I",
>   "checkout_url": "https://checkout.creem.io/ch_1QyIQDw9cbFWdA1ry5Qc6I",
>   "product_id": "prod_YOUR_SUBSCRIPTION_ID",
>   "status": "pending"
> }
> ```
>
> > [card] [API Reference](/api-reference/endpoint/create-checkout)
> >
> > View the complete endpoint documentation with all available parameters.

## Handling Successful Subscriptions

After a successful subscription creation, users are redirected to your `success_url` with subscription details as query parameters:

```
https://yoursite.com/success?checkout_id=ch_xxx&subscription_id=sub_xxx&customer_id=cust_xxx&product_id=prod_xxx
```

| Query parameter | Description |
| - | - |
| `checkout_id` | The ID of the checkout session created for this subscription. |
| `subscription_id` | The ID of the subscription created. |
| `customer_id` | The customer ID associated with this subscription. |
| `product_id` | The product ID that the subscription is for. |
| `request_id` | Optional. The request/reference ID you provided when creating this checkout. |
| `signature` | All previous parameters signed by Creem using your API-key, verifiable by you. |

> [!TIP]
>
> See [Verifying Redirect Signatures](/features/checkout/checkout-api#verifying-redirect-signatures)
> for code examples on how to validate the signature. Remember that null values (like `order_id` for
> subscription checkouts) are **excluded** from the signature string.

> [!WARNING]
>
> For production applications, we recommend using [Webhooks](/code/webhooks) to handle subscription
> events like renewals, cancellations, and payment failures.

## Managing Subscription Access

Use webhooks to grant and revoke access based on subscription status. The Next.js and Better Auth adapters provide high-level `onGrantAccess` and `onRevokeAccess` callbacks. With the TypeScript SDK, verify the webhook payload and handle the subscription event types directly.

### How It Works

* **Grant access** when subscription events indicate the customer should have access, such as `subscription.active`, `subscription.trialing`, or `subscription.paid`.
* **Revoke access** when subscription events indicate the customer should lose access, such as `subscription.paused` or `subscription.expired`.

The adapters can group these events into callbacks for you. In a generic TypeScript endpoint, keep the event mapping explicit so your application owns the access policy.

> [tab] Next.js
>
> ```typescript theme={null}
> // app/api/webhook/creem/route.ts
> import { Webhook } from "@creem_io/nextjs";
>
> export const POST = Webhook({
>   webhookSecret: process.env.CREEM_WEBHOOK_SECRET!,
>
>   onGrantAccess: async ({ customer, metadata, reason, product }) => {
>     // Grant access when subscription becomes active/trialing/paid
>     const userId = metadata?.referenceId as string;
>
>     await db.user.update({
>       where: { id: userId },
>       data: {
>         subscriptionActive: true,
>         subscriptionTier: product.name,
>       },
>     });
>
>     console.log(`Granted access to ${customer.email} - Reason: ${reason}`);
>   },
>
>   onRevokeAccess: async ({ customer, metadata, reason }) => {
>     // Revoke access when subscription is paused/expired
>     const userId = metadata?.referenceId as string;
>
>     await db.user.update({
>       where: { id: userId },
>       data: { subscriptionActive: false },
>     });
>
>     console.log(`Revoked access from ${customer.email} - Reason: ${reason}`);
>   },
> });
> ```
>
> > [card] [Next.js Adapter Documentation](/code/sdks/nextjs)
> >
> > Learn more about webhook handling and server functions.

> [tab] TypeScript SDK
>
> ```typescript theme={null}
> import { constructWebhookEventEntity } from "creem/webhooks";
>
> // In your webhook endpoint
> export async function handleWebhook(request: Request) {
>   try {
>     const rawBody = await request.text();
>     const event = await constructWebhookEventEntity(rawBody, request.headers, {
>       secret: process.env.CREEM_WEBHOOK_SECRET!,
>     });
>
>     switch (event.eventType) {
>       case "subscription.active":
>       case "subscription.trialing":
>       case "subscription.paid": {
>         const subscription = event.object;
>         const userId = subscription.metadata?.userId;
>         if (!userId) return new Response("No user metadata", { status: 200 });
>
>         await db.user.update({
>           where: { id: userId },
>           data: {
>             subscriptionActive: true,
>             subscriptionId: subscription.id,
>           },
>         });
>
>         console.log(`Granted access for subscription ${subscription.id}`);
>         break;
>       }
>
>       case "subscription.paused":
>       case "subscription.expired": {
>         const subscription = event.object;
>         const userId = subscription.metadata?.userId;
>         if (!userId) return new Response("No user metadata", { status: 200 });
>
>         await db.user.update({
>           where: { id: userId },
>           data: { subscriptionActive: false },
>         });
>
>         console.log(`Revoked access for subscription ${subscription.id}`);
>         break;
>       }
>     }
>
>     return new Response("OK", { status: 200 });
>   } catch (error) {
>     return new Response("Invalid signature", { status: 400 });
>   }
> }
> ```
>
> > [card] [TypeScript SDK Documentation](/code/sdks/typescript)
> >
> > View the complete webhook API and all available events.

> [tab] Better Auth
>
> ```typescript theme={null}
> // lib/auth.ts
> import { betterAuth } from "better-auth";
> import { creem } from "@creem_io/better-auth";
>
> export const auth = betterAuth({
>   database: {
>     // your database config
>   },
>   plugins: [
>     creem({
>       apiKey: process.env.CREEM_API_KEY!,
>       webhookSecret: process.env.CREEM_WEBHOOK_SECRET!,
>
>       onGrantAccess: async ({ reason, product, customer, metadata }) => {
>         const userId = metadata?.referenceId as string;
>
>         // Grant access in your database
>         await db.user.update({
>           where: { id: userId },
>           data: {
>             hasAccess: true,
>             subscriptionTier: product.name,
>           },
>         });
>
>         console.log(`Granted access to ${customer.email}`);
>       },
>
>       onRevokeAccess: async ({ reason, product, customer, metadata }) => {
>         const userId = metadata?.referenceId as string;
>
>         // Revoke access in your database
>         await db.user.update({
>           where: { id: userId },
>           data: {
>             hasAccess: false,
>           },
>         });
>
>         console.log(`Revoked access from ${customer.email}`);
>       },
>     }),
>   ],
> });
> ```
>
> > [!NOTE]
> >
> > With Better Auth, subscription data is automatically persisted to your database and synced via
> > webhooks.
>
> > [card] [Better Auth Integration](/code/sdks/better-auth)
> >
> > Learn about automatic trial abuse prevention and database persistence.

> [tab] Manual Webhook
>
> If you're not using any of our SDKs, you can still implement the same logic by listening to specific webhook events:
>
> ```typescript theme={null}
> // app/api/webhook/route.ts
> import crypto from "crypto";
>
> async function verifySignature(payload: string, signature: string) {
>   const computed = crypto
>     .createHmac("sha256", process.env.CREEM_WEBHOOK_SECRET!)
>     .update(payload)
>     .digest("hex");
>   return computed === signature;
> }
>
> app.post("/webhook", async (req, res) => {
>   const signature = req.headers["creem-signature"];
>   const payload = JSON.stringify(req.body);
>
>   if (!verifySignature(payload, signature)) {
>     return res.status(401).send("Invalid signature");
>   }
>
>   const { eventType, object } = req.body;
>
>   // Grant access events
>   if (["subscription.active", "subscription.trialing", "subscription.paid"].includes(eventType)) {
>     const userId = object.metadata?.referenceId;
>     const customer = object.customer;
>     const product = object.product;
>
>     await db.user.update({
>       where: { id: userId },
>       data: {
>         subscriptionActive: true,
>         subscriptionTier: product.name,
>       },
>     });
>
>     console.log(`Granted access to ${customer.email}`);
>   }
>
>   // Revoke access events
>   if (["subscription.paused", "subscription.expired"].includes(eventType)) {
>     const userId = object.metadata?.referenceId;
>     const customer = object.customer;
>
>     await db.user.update({
>       where: { id: userId },
>       data: { subscriptionActive: false },
>     });
>
>     console.log(`Revoked access from ${customer.email}`);
>   }
>
>   res.status(200).send("OK");
> });
> ```
>
> > [card] [Webhook Documentation](/code/webhooks)
> >
> > View all webhook events and learn about signature verification.

> [!TIP]
>
> If you want to remove access when your customer cancels the subscription (even though the billing
> period might still be active), you should listen to the `subscription.canceled` event.

## Key Features

> [card] [Trials](/features/trials)
>
> Learn how to set up free or paid trial periods for your subscriptions.

> [card] [Seat-Based Billing](/features/seat-based-billing)
>
> Implement per-seat pricing for team-based products.

> [card] [Customer Portal](/features/customer-portal)
>
> Enable self-service subscription management.

> [card] [Discount Codes](/features/discounts)
>
> Create discount codes for subscriptions

> [card] [Managing Subscriptions](/features/subscriptions/managing)
>
> Learn how to update, upgrade, and manage active subscriptions

> [card] [Cancellations & Refunds](/features/subscriptions/refunds-and-cancellations)
>
> Handle subscription cancellations and process refunds

---

# Managing Subscriptions
Source: https://docs.creem.io/features/subscriptions/managing

Update, upgrade, and manage active subscriptions with flexible billing options and self-service customer management.

Creem provides comprehensive tools for managing active subscriptions, including updating seat counts, changing billing information, upgrading/downgrading plans, and enabling self-service management for your customers.

## Managing Subscription Changes

### Update Billing Information

Customers can update their payment method through the Customer Portal:

> [tab] Next.js
>
> ```tsx theme={null}
> import { CreemPortal } from "@creem_io/nextjs";
>
> export function ManageBillingButton({ customerId }: { customerId: string }) {
>   return (
>     <CreemPortal customerId={customerId}>
>       <button>Manage Billing</button>
>     </CreemPortal>
>   );
> }
> ```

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
>   customerId: "cust_YOUR_CUSTOMER_ID",
> });
>
> // Redirect to portal
> console.log(portal.customerPortalLink);
> ```

> [tab] Better Auth
>
> ```typescript theme={null}
> "use client";
>
> import { authClient } from "@/lib/auth-client";
>
> export function ManageBillingButton() {
>   const handlePortal = async () => {
>     const { data } = await authClient.creem.createPortal();
>
>     if (data?.url) {
>       window.location.href = data.url;
>     }
>   };
>
>   return (
>     <button onClick={handlePortal}>
>       Manage Billing
>     </button>
>   );
> }
> ```

> [tab] REST API
>
> ```bash theme={null}
> curl -X POST https://api.creem.io/v1/customer-portal \
>   -H "x-api-key: YOUR_API_KEY" \
>   -H "Content-Type: application/json" \
>   -d '{
>     "customer_id": "cust_YOUR_CUSTOMER_ID"
>   }'
> ```

> [card] [Customer Portal](/features/customer-portal)
>
> Learn more about the Customer Portal and its features.

***

## Subscription Upgrades & Downgrades

### Programmatic Upgrades

Upgrade or downgrade a subscription to a different product using the subscription upgrade endpoint:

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
> // Upgrade subscription to a different product
> const upgraded = await creem.subscriptions.upgrade({
>   id: "sub_YOUR_SUBSCRIPTION_ID",
>   upgradeSubscriptionRequestEntity: {
>     productId: "prod_PREMIUM_PLAN", // New product ID
>     updateBehavior: "proration-charge-immediately",
>   },
> });
>
> console.log("Subscription upgraded:", upgraded);
> ```

> [tab] REST API
>
> ```bash theme={null}
> curl -X POST https://api.creem.io/v1/subscriptions/sub_YOUR_SUBSCRIPTION_ID/upgrade \
>   -H "x-api-key: YOUR_API_KEY" \
>   -H "Content-Type: application/json" \
>   -d '{
>     "product_id": "prod_PREMIUM_PLAN",
>     "update_behavior": "proration-charge-immediately"
>   }'
> ```

### Update Behavior Options

When upgrading or downgrading subscriptions, the plan change takes effect
immediately. `update_behavior` controls how the unused or additional time in the
current billing period is handled:

| Behavior | Upgrade | Downgrade |
| - | - | - |
| `proration-charge-immediately` | Access changes now; prorated difference is charged immediately. | Plan changes now; unused time and tax are refunded to the original payment method. |
| ~~`proration-charge`~~ *(deprecated)* | Behaves identically to `proration-charge-immediately`. | Behaves identically to `proration-charge-immediately`. |
| `proration-none` | Access changes now; no prorated difference is charged this period. | Plan changes now; unused time creates no credit or refund. |

> [!WARNING]
>
> **Deprecation Notice:** `proration-charge` is deprecated and now behaves identically to
> `proration-charge-immediately` (charges are applied immediately rather than deferred to the next
> invoice). Existing integrations passing `proration-charge` will continue to work but should
> migrate to `proration-charge-immediately` for clarity.

> [!NOTE]
>
> **Proration Example:**
>
> If a customer upgrades from a \$10/month plan to a \$30/month plan halfway through their billing cycle:
>
> * **proration-charge-immediately**: Customer is charged \~\$10 now (the difference for the remaining half of the month) and \$30 on the next billing date.
> * **proration-none**: Customer gets the upgrade for the rest of the current period without paying the prorated difference.
>
> Fees apply only to the amount actually charged to the payment method after
> credits. For example, if a \$100 invoice uses \$50 in subscription credits, fees
> apply to the remaining \$50 charge.

> [card] [API Reference - Upgrade Subscription](/api-reference/endpoint/upgrade-subscription)
>
> View the complete upgrade subscription endpoint documentation.

***

## Updating Seat Count

For seat-based subscriptions, you can update the number of seats:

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
> // First, get the subscription to retrieve the item ID
> const subscription = await creem.subscriptions.get({ subscriptionId: "sub_YOUR_SUBSCRIPTION_ID" });
>
> const itemId = subscription.items[0].id;
>
> // Update the seat count
> const updated = await creem.subscriptions.update({
>   id: "sub_YOUR_SUBSCRIPTION_ID",
>   updateSubscriptionRequestEntity: {
>     items: [
>       {
>         id: itemId,
>         units: 10, // New seat count
>       },
>     ],
>     updateBehavior: "proration-charge-immediately",
>   },
> });
> ```

> [tab] REST API
>
> ```bash theme={null}
> # First, get the subscription
> curl -X GET https://api.creem.io/v1/subscriptions/sub_YOUR_SUBSCRIPTION_ID \
>   -H "x-api-key: YOUR_API_KEY"
>
> # Then update with the item ID
> curl -X POST https://api.creem.io/v1/subscriptions/sub_YOUR_SUBSCRIPTION_ID \
>   -H "x-api-key: YOUR_API_KEY" \
>   -H "Content-Type: application/json" \
>   -d '{
>     "items": [
>       {
>         "id": "sitem_ITEM_ID",
>         "units": 10
>       }
>     ]
>   }'
> ```

> [card] [Seat-Based Billing](/features/seat-based-billing)
>
> Learn more about implementing seat-based pricing models.

***

## Changing a Product's Price

When you edit a recurring product's price, the new price applies to **new checkouts only**. Existing subscriptions keep billing at the price they signed up with.

### Raising Prices for Existing Subscribers

Creem has no built-in flow for moving existing subscribers to a new price. Instead, create a product with the new price, using the same currency and billing interval as the current product. Then move each subscription to the new product with the [upgrade subscription endpoint](/api-reference/endpoint/upgrade-subscription).

> [!WARNING]
>
> Creem doesn't notify subscribers when you move them to a new price. Let them know before the
> change takes effect.

With the [Creem CLI](/code/cli) and `jq`, list the active subscriptions on the current product, review the list, then move them:

```bash theme={null}
OLD_PRODUCT_ID=prod_OLD_PRICE
NEW_PRODUCT_ID=prod_NEW_PRICE

# 1. Save the IDs of active subscriptions on the current product
creem subscriptions list --status active --json \
  | jq -r --arg product "$OLD_PRODUCT_ID" '.items[] | select(.product.id == $product) | .id' \
  > subscriptions-to-migrate.txt

# 2. Move each subscription to the new product
for SUBSCRIPTION_ID in $(cat subscriptions-to-migrate.txt); do
  creem subscriptions upgrade "$SUBSCRIPTION_ID" \
    --product "$NEW_PRODUCT_ID" \
    --update-behavior proration-none \
    --yes --json
done
```

The [search subscriptions endpoint](/api-reference/endpoint/search-subscriptions) has no product or status filter, so `--status` fetches every page and filters on your machine. To do this with the API or SDK instead, page through that endpoint, keep subscriptions whose `product.id` and `status` match, and call the upgrade endpoint for each.

With `proration-none`, customers aren't charged in the middle of their current billing period and pay the new price from their next billing date. See [Update Behavior Options](#update-behavior-options) for the other values.

> [!NOTE]
>
> The upgrade endpoint only supports subscriptions with a single item, and it can reject
> subscriptions that have a discount applied. Check the command output for failed upgrades.

***

## Dashboard Management

You can also manage subscriptions directly through the Creem Dashboard:

* **View subscription details** - See customer info, billing history, and status
* **Modify subscriptions** - Change seat counts, update pricing
* **Pause subscriptions** - Temporarily pause without canceling
* **Cancel subscriptions** - End recurring billing

Simply navigate to a subscription and click "Modify Subscription" to make changes.

***

## Next Steps

> [card] [Cancellations & Refunds](/features/subscriptions/refunds-and-cancellations)
>
> Handle subscription cancellations and process refunds

> [card] [Webhooks](/code/webhooks)
>
> Handle subscription events like renewals and cancellations

> [card] [Customer Portal](/features/customer-portal)
>
> Enable self-service subscription management

> [card] [API Reference](/api-reference/endpoint/update-subscription)
>
> View the complete API documentation

---

# Refunds and Cancellations
Source: https://docs.creem.io/features/subscriptions/refunds-and-cancellations

Handle subscription cancellations and process refunds with flexible options for immediate or end-of-period cancellation.

Creem provides flexible options for managing subscription cancellations and processing refunds. You can cancel subscriptions immediately or at the end of the billing period, and process full or partial refunds through the dashboard or API.

## Canceling Subscriptions

### Cancellation Options

When canceling a subscription, you have two options:

* **Cancel Immediately** - Subscription ends right away and no further charges occur
* **Cancel at Period End** - Customer retains access until the end of the current billing period

### Programmatic Cancellation

Cancel subscriptions programmatically using the API:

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
> // Cancel subscription
> const canceled = await creem.subscriptions.cancel({
>   id: "sub_YOUR_SUBSCRIPTION_ID",
>   cancelSubscriptionRequestEntity: {
>     mode: "immediate",
>   },
> });
>
> console.log("Subscription canceled:", canceled);
> ```

> [tab] Better Auth
>
> ```typescript theme={null}
> "use client";
>
> import { authClient } from "@/lib/auth-client";
>
> export function CancelSubscriptionButton({ subscriptionId }: { subscriptionId: string }) {
>   const handleCancel = async () => {
>     const confirmed = confirm(
>       "Are you sure you want to cancel your subscription?"
>     );
>
>     if (!confirmed) return;
>
>     const { data, error } = await authClient.creem.cancelSubscription({
>       id: subscriptionId,
>     });
>
>     if (data?.success) {
>       alert("Subscription canceled successfully");
>       // Refresh the page or update UI
>     }
>   };
>
>   return (
>     <button onClick={handleCancel} className="text-red-600">
>       Cancel Subscription
>     </button>
>   );
> }
> ```

> [tab] REST API
>
> > [!WARNING]
> >
> > If you're in test mode, use `https://test-api.creem.io` instead of `https://api.creem.io`. Learn
> > more about [Test Mode](/getting-started/test-mode).
>
> ```bash theme={null}
> curl -X POST https://api.creem.io/v1/subscriptions/sub_YOUR_SUBSCRIPTION_ID/cancel \
>   -H "x-api-key: YOUR_API_KEY" \
>   -H "Content-Type: application/json"
> ```
>
> ### Response
>
> ```json theme={null}
> {
>   "id": "sub_YOUR_SUBSCRIPTION_ID",
>   "status": "canceled",
>   "canceled_at": "2025-01-15T10:30:00.000Z",
>   "current_period_end_date": "2025-02-01T10:30:00.000Z"
> }
> ```
>
> > [card] [API Reference - Cancel Subscription](/api-reference/endpoint/cancel-subscription)
> >
> > View the complete cancel subscription endpoint documentation.

### Customer Self-Service Cancellation

Customers can cancel their own subscriptions through the Customer Portal:

> [tab] Next.js
>
> ```tsx theme={null}
> import { CreemPortal } from "@creem_io/nextjs";
>
> export function ManageSubscriptionButton({ customerId }: { customerId: string }) {
>   return (
>     <CreemPortal customerId={customerId} className="btn-primary">
>       Manage Subscription
>     </CreemPortal>
>   );
> }
> ```

> [tab] TypeScript SDK
>
> ```typescript theme={null}
> // Create customer portal link
> const portal = await creem.customers.generateBillingLinks({
>   customerId: "cust_YOUR_CUSTOMER_ID",
> });
>
> // Redirect customer to portal
> window.location.href = portal.customerPortalLink;
> ```

> [tab] Better Auth
>
> ```typescript theme={null}
> "use client";
>
> import { authClient } from "@/lib/auth-client";
>
> export function ManageSubscriptionButton() {
>   const handlePortal = async () => {
>     const { data } = await authClient.creem.createPortal();
>
>     if (data?.url) {
>       window.location.href = data.url;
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

> [card] [Customer Portal](/features/customer-portal)
>
> Learn more about enabling self-service subscription management.

***

## Processing Refunds

### Dashboard Refunds

The easiest way to process refunds is through the Creem Dashboard:

1. Navigate to **Transactions** or **Subscriptions**
2. Find the transaction you want to refund
3. Click on the transaction details
4. Select **Refund**
5. Choose full or partial refund amount
6. Confirm the refund

### Refund Types

> [card] Full Refund
>
> Refund the entire transaction amount to the customer

> [card] Partial Refund
>
> Refund a specific amount (less than the total transaction)

### Refund Processing

When you process a refund:

* **Immediate processing** - Refunds are processed immediately
* **Customer notification** - Customer receives an email notification
* **Webhook event** - A `refund.created` webhook is sent
* **5-10 business days** - Funds typically appear in customer's account within 5-10 business days

> [!NOTE]
>
> Refund availability depends on the payment method and may vary by region. Credit card refunds are
> generally processed within 5-10 business days.

***

## Cancellation Policies

### Best Practices

1. **Clear Communication**
   * Set clear expectations about cancellation policies
   * Communicate what happens to customer data after cancellation
   * Explain billing cycle and refund policies upfront

2. **Retention Strategies**
   * Offer to pause subscription instead of canceling
   * Provide downgrade options to lower-tier plans
   * Ask for feedback to improve your service

3. **Grace Periods**
   * Consider offering a grace period for failed payments
   * Allow customers to reactivate within a certain timeframe
   * Preserve customer data for a reasonable period

### Cancellation Flow Example

```typescript theme={null}
import { Creem } from "creem";

const creem = new Creem({
  apiKey: process.env.CREEM_API_KEY!,
});

async function handleCancellation(subscriptionId: string, reason?: string) {
  try {
    // Log cancellation reason for analytics
    console.log(`Canceling subscription: ${subscriptionId}`, { reason });

    // Cancel the subscription
    const canceled = await creem.subscriptions.cancel({
      id: subscriptionId,
      cancelSubscriptionRequestEntity: {
        mode: "immediate",
      },
    });

    // Send cancellation email to customer when the response includes expanded customer data
    if (typeof canceled.customer !== "string") {
      await sendCancellationEmail(canceled.customer.email);
    }

    // Update internal database
    await db.subscription.update({
      where: { id: subscriptionId },
      data: { status: "canceled", canceledAt: new Date() },
    });

    return { success: true, subscription: canceled };
  } catch (error) {
    console.error("Cancellation failed:", error);
    throw error;
  }
}
```

***

## Handling Cancellation Events

Use webhooks to automatically respond to cancellation events:

> [tab] Next.js
>
> ```typescript theme={null}
> // app/api/webhook/creem/route.ts
> import { Webhook } from "@creem_io/nextjs";
>
> export const POST = Webhook({
>   webhookSecret: process.env.CREEM_WEBHOOK_SECRET!,
>   onSubscriptionCanceled: async ({ subscription, customer }) => {
>     console.log(`Subscription ${subscription.id} canceled`);
>
>     // Revoke access in your database
>     await revokeAccess(customer.email);
>
>     // Send cancellation confirmation email
>     await sendEmail({
>       to: customer.email,
>       subject: "Subscription Canceled",
>       body: "Your subscription has been canceled...",
>     });
>   },
> });
> ```

> [tab] TypeScript SDK
>
> ```typescript theme={null}
> import { constructWebhookEventEntity } from "creem/webhooks";
>
> // In your webhook endpoint
> const rawBody = await request.text();
> const event = await constructWebhookEventEntity(rawBody, request.headers, {
>   secret: process.env.CREEM_WEBHOOK_SECRET!,
> });
>
> switch (event.eventType) {
>   case "subscription.canceled": {
>     const subscription = event.object;
>     const customer = typeof subscription.customer === "string" ? undefined : subscription.customer;
>
>     console.log(`Subscription ${subscription.id} canceled`);
>
>     if (customer) {
>       // Revoke access in your database
>       await revokeAccess(customer.email);
>
>       // Send cancellation confirmation email
>       await sendEmail({
>         to: customer.email,
>         subject: "Subscription Canceled",
>         body: "Your subscription has been canceled...",
>       });
>     }
>
>     const userId = subscription.metadata?.userId;
>     if (userId) {
>       await db.user.update({
>         where: { id: userId },
>         data: { subscriptionActive: false },
>       });
>     }
>     break;
>   }
>
>   case "subscription.paused":
>   case "subscription.expired": {
>     const userId = event.object.metadata?.userId;
>     if (userId) {
>       await db.user.update({
>         where: { id: userId },
>         data: { subscriptionActive: false },
>       });
>     }
>     break;
>   }
> }
> ```

> [card] [Webhooks](/code/webhooks)
>
> Learn more about handling subscription events with webhooks.

***

## Failed Payments

### Payment Retry Logic

When a subscription payment fails:

1. **Automatic retries** - Creem automatically retries failed payments
2. **Status changes** - Subscription moves to "unpaid" status
3. **Customer notification** - Customer receives email to update payment method
4. **Grace period** - Subscription remains active during retry period
5. **Final failure** - After all retries fail, subscription may be canceled

### Handling Failed Payments

```typescript theme={null}
// Handle failed payment webhook
import { constructWebhookEventEntity } from "creem/webhooks";

const rawBody = await request.text();
const event = await constructWebhookEventEntity(rawBody, request.headers, {
  secret: process.env.CREEM_WEBHOOK_SECRET!,
});

if (event.eventType === "subscription.past_due") {
  const customer = typeof event.object.customer === "string" ? undefined : event.object.customer;

  // Notify customer to update payment method
  if (customer) {
    await sendPaymentFailedEmail(customer.email, {
      portalLink: `https://yoursite.com/portal?customer=${customer.id}`,
    });

    // Optionally restrict access or show warning
    await showPaymentWarning(customer.email);
  }
}

if (event.eventType === "subscription.canceled") {
  const customer = typeof event.object.customer === "string" ? undefined : event.object.customer;

  // After all retries failed
  if (customer) {
    await revokeAccess(customer.email);
    await sendSubscriptionEndedEmail(customer.email);
  }
}
```

***

## Next Steps

> [card] [Customer Portal](/features/customer-portal)
>
> Enable self-service subscription management

> [card] [Webhooks](/code/webhooks)
>
> Handle subscription events automatically

> [card] [Managing Subscriptions](/features/subscriptions/managing)
>
> Learn how to update and manage subscriptions

> [card] [API Reference](/api-reference/endpoint/cancel-subscription)
>
> View the complete API documentation

---

# Retrieve a subscription
Source: https://docs.creem.io/api-reference/endpoint/get-subscription

get /v1/subscriptions
Retrieve subscription details by ID. View status, billing cycle, customer info, and payment history.

---

# List all subscriptions
Source: https://docs.creem.io/api-reference/endpoint/search-subscriptions

get /v1/subscriptions/search
Search and retrieve a paginated list of subscriptions, newest first. View status, billing cycle, and customer info. Filter by product, price version, status and customer: the filters combine with AND, several statuses with OR. To move one subscription to another price, send `items[].price_id` to `POST /v1/subscriptions/{id}`.

---

# Update a subscription
Source: https://docs.creem.io/api-reference/endpoint/update-subscription

post /v1/subscriptions/{id}
Modify subscription details like units, seats, or add-ons. Support proration and immediate billing options.

---

# Upgrade a subscription to a different product
Source: https://docs.creem.io/api-reference/endpoint/upgrade-subscription

post /v1/subscriptions/{id}/upgrade
Upgrade a subscription to a different product or plan. Handle proration and plan changes seamlessly.

---

# Cancel a subscription
Source: https://docs.creem.io/api-reference/endpoint/cancel-subscription

post /v1/subscriptions/{id}/cancel
Cancel a subscription immediately or schedule cancellation at period end.

---

# Pause a subscription
Source: https://docs.creem.io/api-reference/endpoint/pause-subscription

post /v1/subscriptions/{id}/pause
Temporarily pause a subscription. Stop billing while retaining the subscription for later resumption.

---

# Resume a subscription
Source: https://docs.creem.io/api-reference/endpoint/resume-subscription

post /v1/subscriptions/{id}/resume
Resume a subscription. Subscription must be in paused or scheduled_cancel status.

---

