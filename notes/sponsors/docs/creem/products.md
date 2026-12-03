<!-- Extracted verbatim from https://docs.creem.io/llms-full.txt, fetched 2026-12-02. Pages joined in order below. -->

# Create Your First Product
Source: https://docs.creem.io/guides/create-your-first-product

Step-by-step guide to creating and sharing your first product on Creem

# Create Your First Product

Learn how to set up your first product and start accepting payments with Creem.

## Video Tutorial

[YouTube video player](https://www.youtube.com/embed/pnGxjcbztH0)

## Step 1: Navigate to Products

Go to the [products tab](https://creem.io/dashboard/products) in your Creem dashboard.

## Step 2: Add Product Details

Create a new product by adding:

* **Name**: A clear, descriptive name for your product
* **Description**: Details about what customers will receive
* **Pricing**: Choose Single Payment, Subscription, or Free. Free products are
  one-time products with a `0` price.
* **Currency**: The currency customers are charged in. Creem currently supports
  **USD** and **EUR**.
* **Image** (optional): Add a product image that will be shown to customers

> [accordion] Product page
>
> ![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/add-product-B0Khh16pSFp3DpwsuBrrExvlwovhMq.png)

> [accordion] Adding product details
>
> ![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/product-details-49DpCmOXRIuUOYulQXxmY6moAISQ9b.png)

## Step 3: Share Your Product

After creating your product, click the **Share** button to copy the payment link. Send this link to your customers and they'll be able to pay you instantly.

![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/product-share-vrV42jh8mnhvpUs1AeSyLtuJLZmBJo.png)

## Next Steps

> [card] [Checkout API](/features/checkout/checkout-api)
>
> Learn how to create dynamic checkout sessions programmatically

> [card] [Webhooks](/code/webhooks)
>
> Set up webhooks to receive real-time payment updates

> [card] [Customer Portal](/features/customer-portal)
>
> Enable customers to manage their subscriptions

> [card] [Test Mode](/getting-started/test-mode)
>
> Test your integration safely without real charges

---

# One Time Payments
Source: https://docs.creem.io/features/one-time-payment

One Time Payments in Creem allow you to accept single, non-recurring payments, including free products with a 0 price.

## Understanding One Time Payments

A one time payment represents a single, non-recurring transaction between you
and your customer. One-time products can be paid, where the customer is charged
once for the full amount, or free, where the product has a `0` price and no
payment is collected.

## Key Concepts

### Payment Status

A payment can be in different states throughout its lifecycle:

* **Pending:** The payment has been initiated but not yet completed
* **Paid:** The payment has been successfully processed
* **Refunded:** The payment has been refunded to the customer
* **Partially Refunded:** The payment has been partially refunded to the customer

## Creating a One Time Payment

To create a one time payment:

1. Create a one-time product in your Creem dashboard (set billing type to "one-time")
2. Generate a checkout session for the payment
3. Direct your customer to the checkout URL

> [tab] Next.js
>
> ```tsx theme={null}
> "use client"; // Optional: Works with server components
>
> import { CreemCheckout } from "@creem_io/nextjs";
>
> export function BuyButton() {
>   return (
>     <CreemCheckout
>       productId="prod_YOUR_PRODUCT_ID"
>       metadata={{
>         customerId: "cust_123",
>         source: "web",
>       }}
>     >
>       <button>Buy Now</button>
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
> // Create a one-time payment checkout session
> const checkout = await creem.checkouts.create({
>   productId: "prod_YOUR_PRODUCT_ID",
>   successUrl: "https://yoursite.com/success",
>   metadata: {
>     customerId: "cust_123",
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
> export function BuyButton({ productId }: { productId: string }) {
>   const handleCheckout = async () => {
>     const { data, error } = await authClient.creem.createCheckout({
>       productId,
>       successUrl: "/thank-you",
>       metadata: {
>         source: "web"
>       },
>     });
>
>     if (data?.url) {
>       window.location.href = data.url;
>     }
>   };
>
>   return (
>     <button onClick={handleCheckout}>
>       Buy Now
>     </button>
>   );
> }
> ```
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
>     "product_id": "prod_YOUR_PRODUCT_ID",
>     "request_id": "order_123",
>     "success_url": "https://yoursite.com/success",
>     "metadata": {
>       "customerId": "cust_123",
>       "source": "web"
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
>   "product_id": "prod_YOUR_PRODUCT_ID",
>   "status": "pending"
> }
> ```
>
> > [card] [API Reference](/api-reference/endpoint/create-checkout)
> >
> > View the complete endpoint documentation with all available parameters.

## Handling Successful Payments

After a successful payment, users are redirected to your `success_url` with payment details as query parameters:

```
https://yoursite.com/success?checkout_id=ch_xxx&order_id=ord_xxx&customer_id=cust_xxx&product_id=prod_xxx
```

| Query parameter | Description |
| - | - |
| `checkout_id` | The ID of the checkout session created for this payment. |
| `order_id` | The ID of the order created after successful payment. |
| `customer_id` | The customer ID, based on the email that executed the successful payment. |
| `product_id` | The product ID that the payment is related to. |
| `request_id` | Optional. The request/reference ID you provided when creating this checkout. |
| `signature` | All previous parameters signed by Creem using your API-key, verifiable by you. |

> [!WARNING]
>
> For production applications, we recommend using [Webhooks](/code/webhooks) to handle payment
> events.

## Managing Payments

Creem provides several payment management features:

* **Refund payments:** Process full or partial refunds directly through the Creem Dashboard
* **Payment history:** View detailed transaction history
* **Payment metadata:** Add custom data to payments for tracking
* **Custom fields:** Collect additional information during checkout

> [card] [Checkout Customization](/features/checkout/checkout-customization)
>
> Brand your checkout with custom colors, logos, and themes

> [card] [Checkout Custom Fields](/features/checkout/checkout-custom-fields)
>
> Collect additional information from customers during checkout

> [card] [Discount Codes](/features/discounts)
>
> Create and apply discount codes to your one-time payments

> [card] [Webhooks](/code/webhooks)
>
> Handle payment events and automate your workflow

---

# Pay What You Want
Source: https://docs.creem.io/features/pay-what-you-want

Let customers choose how much they pay for a product at checkout, with a minimum price you control and an optional suggested amount.

Pay what you want (PWYW) lets your customers decide the amount they pay at checkout. You set a **minimum price** they must meet, and an optional **suggested price** that pre-fills the checkout to guide them. It's a great fit for donations, tip jars, "name your price" launches, and supporter pricing.

> [!NOTE]
>
> Pay what you want is only available for **one-time payment** products. It is not supported for
> subscriptions.

## How It Works

* The product's **price** acts as the *minimum* — customers can pay this amount or more, but never less.
* The **suggested price** is pre-filled at checkout to nudge customers toward a higher amount. It must be greater than or equal to the minimum, and is optional.
* At checkout, the customer opens **Choose price** and enters any amount that meets the minimum.

## Enable in the Dashboard

1. Go to **Products** and create or edit a one-time product.
2. Under **Payment Details**, select **Single Payment**.
3. Toggle on **Pay what you want**.
4. Set the **Minimum price** (the lowest amount a customer can pay) and, optionally, a **Suggested price** to pre-fill at checkout.

![Pay what you want toggle with minimum and suggested price fields in the Creem dashboard](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/pay-what-you-want.png)

## The Checkout Experience

When pay what you want is enabled, customers see a **Choose price** link on the checkout. Selecting it opens a dialog where they can set their own amount, as long as it meets the minimum. If you configured a suggested price, it's pre-filled here.

![Choose your price dialog at the Creem checkout with a minimum price](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/choose-your-price.png)

## Next Steps

> [card] [API Reference](/api-reference/endpoint/create-product)
>
> Enable pay what you want programmatically with the create product endpoint

> [card] [One Time Payments](/features/one-time-payment)
>
> Learn how single, non-recurring payments work in Creem

> [card] [Checkout API](/features/checkout/checkout-api)
>
> Create dynamic checkout sessions programmatically

> [card] [Discount Codes](/features/discounts)
>
> Run promotions with percentage or fixed-amount discounts

> [card] [Webhooks](/code/webhooks)
>
> Handle payment events and automate your workflow

---

# Product Bundles
Source: https://docs.creem.io/features/product-bundles

Group related subscription tiers together for seamless self-service upgrades and strategic upsells at checkout.

Product Bundles allow you to organize related subscription tiers into cohesive groups, enabling customers to easily upgrade or downgrade between tiers and presenting strategic upsell opportunities during checkout.

![Product Bundles interface](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/productbundles-6Pd04bHFE5xhpim3BE6Oef8Sa8E2wY.png)

## What are Product Bundles?

Product Bundles are collections of related products that:

* Share similar characteristics or serve the same use case
* Represent different tiers or levels of the same service
* Enable streamlined product management in your dashboard
* Allow customers to self-service upgrade or downgrade between tiers

## Key Benefits

> [card] Organized Structure
>
> Logical grouping of related products with clear hierarchy

> [card] Enhanced Experience
>
> Easy product comparison and simplified decision-making

> [card] Self-Service
>
> Customers can upgrade or downgrade independently

## Creating Product Bundles

Create and manage product bundles through the [Creem dashboard](https://www.creem.io/dashboard/products/bundles):

1. Navigate to **Products > Bundles**
2. Click **Create Bundle**
3. Select the products to include in the bundle
4. Configure bundle options:
   * **Self-Service Upgrades/Downgrades**: Let customers manage their subscription tier independently
   * **Checkout Upsells**: Show upgrade options during the checkout flow

![Product Bundle creation interface](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/productbundlesettings-SDz7O9b9FH9Gyr8t4QioCPSXaJUhSv.png)

Product Bundle settings showing upgrade options

## Self-Service Upgrades

When enabled, customers can independently upgrade or downgrade between products in the bundle through the Customer Portal, without requiring support intervention:

![Customer Portal upgrade view](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/customerportalupgrade-8gZOGPLh3zWepBzknPJ7PbLKLQao4l.png)

Customer Portal showing available upgrade options

> [!TIP]
>
> Self-service upgrades reduce support overhead and improve customer
> satisfaction by giving users control over their subscription tier.

## Best Practices

### Logical Grouping

* Group products that naturally belong together
* Use consistent naming conventions across tiers
* Maintain clear relationships between products in the bundle

### Value Proposition

* Clearly differentiate features between tiers
* Maintain logical price progression from lower to higher tiers
* Highlight the unique benefits of each tier

### Bundle Organization

* Keep bundles focused and specific to a single product line
* Avoid mixing unrelated products in the same bundle
* Document bundle contents and tier differences clearly

***

## Next Steps

> [card] [Checkout API](/features/checkout/checkout-api)
>
> Programmatically create checkout sessions for bundled products

> [card] [Webhooks](/code/webhooks)
>
> Receive real-time updates about subscription upgrades and changes

---

# Trials
Source: https://docs.creem.io/features/trials

Offer free or paid trials to let customers try your subscription products before the regular price applies.

A trial is a period at the start of a subscription during which the customer has full access to the product before the regular price is charged. A trial can be **free** or **paid**: a paid trial charges a small fixed amount at checkout, for example $1 for 7 days, then $29 per month.

## Creating a Trial

1. Go to **Products**
2. Create a subscription product, or open an existing one
3. Enable **Trial period** and set the length in days (e.g., 7, 14, or 30 days)
4. Choose **Free** or **Paid**. For a paid trial, set the **trial price** the customer pays at checkout

That's it! New subscriptions to the product start with the trial you configured. Changing the trial later only affects subscriptions created from then on.

## Free Trials

* No payment is collected at checkout; the customer's card is verified and saved for the first payment
* During the trial period, customers have full access to the product
* Customers can cancel anytime during the trial without being charged
* After the trial ends, the subscription automatically begins and the customer is charged the regular price

## Paid Trials

* The trial price is charged at checkout, and the customer's card is saved for the renewals
* During the trial period, customers have full access to the product
* Customers can cancel anytime during the trial; the trial charge is not refunded automatically
* After the trial ends, the subscription renews at the regular price every billing period

The trial price must be at least 1.00 in the product's currency and lower than the regular price. Paid trials are available on subscription products with standard pricing; they cannot be combined with pay-what-you-want pricing, package pricing, or usage-based pricing.

### What the customer sees

The hosted checkout shows the trial charge as **Due today**, followed by the regular price and the date it applies from. The receipt and invoice for the trial charge list the product with its trial length, for example "Pro Plan — 7-day trial".

Tax is calculated on the trial charge like on any other payment, based on the customer's location and the product's tax mode.

### Discount codes

A discount code applied at checkout is applied to the payments after the trial, not to the trial charge. A code that applies once discounts the first payment after the trial; a repeating code discounts that many payments after the trial; a forever code discounts every renewal. The checkout shows the discounted amounts alongside the trial charge.

### Checkout limits

A paid-trial checkout is for a single unit: a checkout created with more than one unit is rejected, and a custom price cannot be combined with a paid trial.

## Subscription Lifecycle

A subscription with a trial has the `trialing` status until the trial ends and moves to `active` with the first regular payment, for free and paid trials alike. Your webhook endpoint receives `subscription.trialing` when the trial starts. See the [subscription lifecycle](/features/subscriptions/introduction#trial-subscription-lifecycle) for the full flow.

## Trials in the API

Products expose their trial configuration, and you can set it when creating or updating a product.

| Field | Type | Description |
| - | - | - |
| `trial_period_days` | integer \| null | Length of the trial in whole days, at least 1. `null` when the product has no trial. Recurring products only. |
| `trial_price` | integer \| null | Amount charged at checkout to start the trial, in cents. `null` for a free trial and for products without a trial. |

### Create a product with a trial

```bash theme={null}
curl -X POST https://api.creem.io/v1/products \
  -H "x-api-key: creem_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Pro Plan",
    "description": "Full access to all features",
    "price": 2900,
    "currency": "USD",
    "billing_type": "recurring",
    "billing_period": "every-month",
    "trial_period_days": 7,
    "trial_price": 100
  }'
```

Omit `trial_price` (or send `0`) for a free trial, and omit `trial_period_days` for no trial. The same validation as the dashboard applies: `trial_price` requires `trial_period_days`, must be at least `100`, and must be lower than `price`.

### Update or remove a trial

```bash theme={null}
curl -X PATCH https://api.creem.io/v1/products/prod_abc123 \
  -H "x-api-key: creem_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{ "trial_period_days": 14, "trial_price": 100 }'
```

Every field is optional and omitted fields keep their current value:

* `trial_period_days: 14` sets the trial length (and turns the trial on)
* `trial_price: 100` sets the trial charge; `trial_price: 0` or `null` makes the trial free
* `trial_period_days: null` removes the trial, clearing a paid trial's price with it
* switching `billing_type` to `onetime` removes the trial as well

Products returned by `GET /v1/products/{id}`, `GET /v1/products/search`, checkout sessions and webhook payloads carry the same two fields.

> [card] [Create Product](/api-reference/endpoint/create-product)
>
> Full API reference for creating products

> [card] [Subscriptions](/features/subscriptions/introduction)
>
> How subscriptions, renewals and cancellations work

---

# Seat Based Billing
Source: https://docs.creem.io/features/seat-based-billing

Seat Based Billing in Creem enables you to charge customers based on the number of seats or users they need, supporting both one-time payments and subscription models. This documentation explains how to implement and manage seat-based billing for your products.

## Understanding Seat Based Billing

Seat Based Billing allows you to set a per-seat price for your product and let customers purchase multiple seats. This is particularly useful for team-based products, enterprise software, or any service where pricing scales with the number of users.

Seat Based Billing in Creem works for both One Time Payments and Subscriptions seamlessly without any special setup.

## Key Concepts

### Per-Seat Pricing

In Seat Based Billing:

* **Base Price:** Set in the Creem dashboard as the price per individual seat
* **Units:** Represents the number of seats being purchased
* **Total Price:** Automatically calculated as (Base Price × Units)

## Implementation

To implement Seat Based Billing:

1. Create a product in your Creem dashboard where the price is the base seat price
2. Generate a checkout session with the desired number of seats using the `units` parameter
3. Direct your customer to the checkout URL

> [tab] Next.js
>
> ```tsx theme={null}
> "use client"; // Optional: Works with server components
>
> import { CreemCheckout } from "@creem_io/nextjs";
>
> export function SeatBasedCheckout({ seatCount }: { seatCount: number }) {
>   return (
>     <CreemCheckout
>       productId="prod_YOUR_PRODUCT_ID"
>       units={seatCount} // Number of seats to purchase
>       referenceId="user_123" // Optional: Track this purchase
>     >
>       <button>Purchase {seatCount} Seats</button>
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
> // Create a checkout session with multiple seats
> const checkout = await creem.checkouts.create({
>   productId: "prod_YOUR_PRODUCT_ID",
>   units: 5, // Number of seats to purchase
>   successUrl: "https://yoursite.com/success",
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
> export function SeatBasedCheckout({
>   productId,
>   seatCount
> }: {
>   productId: string;
>   seatCount: number;
> }) {
>   const handleCheckout = async () => {
>     const { data, error } = await authClient.creem.createCheckout({
>       productId,
>       units: seatCount, // Number of seats to purchase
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
>       Purchase {seatCount} Seats
>     </button>
>   );
> }
> ```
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
>     "product_id": "prod_YOUR_PRODUCT_ID",
>     "units": 5,
>     "request_id": "order_123",
>     "success_url": "https://yoursite.com/success"
>   }'
> ```
>
> ### Response
>
> ```json theme={null}
> {
>   "id": "ch_1QyIQDw9cbFWdA1ry5Qc6I",
>   "checkout_url": "https://checkout.creem.io/ch_1QyIQDw9cbFWdA1ry5Qc6I",
>   "product_id": "prod_YOUR_PRODUCT_ID",
>   "units": 5,
>   "status": "pending"
> }
> ```
>
> > [card] [API Reference](/api-reference/endpoint/create-checkout)
> >
> > View the complete endpoint documentation with all available parameters.

## Managing Seat Changes

You can manage seat quantities for your customers in subscriptions by:

* **Adding seats:** Modify the subscription through the dashboard or update subscription API
* **Reducing seats:** Modify the subscription through the dashboard or update subscription API

### Programmatically Update Seats

You can add or reduce seats in a subscription programmatically using the Creem API.

**1. Get the subscription details**

First, retrieve the subscription to get the subscription item ID:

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
> // Get subscription details
> const subscription = await creem.subscriptions.get({ subscriptionId: "sub_YOUR_SUBSCRIPTION_ID" });
>
> // Extract the subscription item ID
> const itemId = subscription.items[0].id;
> console.log("Item ID:", itemId);
> ```

> [tab] REST API
>
> > [!WARNING]
> >
> > If you're in test mode, use `https://test-api.creem.io` instead of `https://api.creem.io`. Learn
> > more about [Test Mode](/getting-started/test-mode).
>
> ```bash theme={null}
> curl -X GET "https://api.creem.io/v1/subscriptions?subscription_id=sub_YOUR_SUBSCRIPTION_ID" \
>   -H "x-api-key: YOUR_API_KEY"
> ```
>
> **Response:**
>
> ```json theme={null}
> {
>   "id": "sub_2O4LbygGkNJJ6VrStIZz21",
>   "items": [
>     {
>       "object": "subscription_item",
>       "id": "sitem_3l8jhRR2jWWhIBbJrKLwPT",
>       "product_id": "prod_6PyZn18alhCSGwhJXHBdQ4",
>       "units": 10,
>       "created_at": "2025-01-10T08:49:13.790Z"
>     }
>   ],
>   "status": "active"
> }
> ```

**2. Update the seat count**

Use the subscription item ID to update the number of seats:

> [tab] TypeScript SDK
>
> ```typescript theme={null}
> // Update the subscription to 15 seats
> const updated = await creem.subscriptions.update({
>   id: "sub_YOUR_SUBSCRIPTION_ID",
>   updateSubscriptionRequestEntity: {
>     items: [
>       {
>         id: "sitem_3l8jhRR2jWWhIBbJrKLwPT", // Item ID from step 1
>         priceId: "pprice_YOUR_PRICE_ID", // Price ID for validation
>         units: 15, // New seat count
>       },
>     ],
>     updateBehavior: "proration-charge-immediately", // Optional
>   },
> });
>
> console.log("Subscription updated:", updated);
> ```

> [tab] REST API
>
> > [!WARNING]
> >
> > If you're in test mode, use `https://test-api.creem.io` instead of `https://api.creem.io`. Learn
> > more about [Test Mode](/getting-started/test-mode).
>
> ```bash theme={null}
> curl -X POST https://api.creem.io/v1/subscriptions/sub_YOUR_SUBSCRIPTION_ID \
>   -H "x-api-key: YOUR_API_KEY" \
>   -H "Content-Type: application/json" \
>   -d '{
>     "items": [
>       {
>         "id": "sitem_3l8jhRR2jWWhIBbJrKLwPT",
>         "price_id": "pprice_YOUR_PRICE_ID",
>         "units": 15
>       }
>     ]
>   }'
> ```

> [!NOTE]
>
> **Update Behavior Options:** - `proration-charge-immediately`: Calculate proration and charge
> immediately - `proration-charge`: Calculate proration and charge at next billing cycle -
> `proration-none`: No proration, just update the seat count

### Manual subscription changes through the Creem Dashboard

You can also modify subscription seats through your Creem Dashboard as a merchant.
Simply click on a subscription, and upon the details sheet opening, click on the "Modify Subscription" button

![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/Screenshot%202025-01-10%20at%2015.56.28-aOLgNWFNoWZLLpytZ5Y5H94HMl8rxb.png)

### Billing after subscription updates

The new amount will be charged upon subscription renewal. If you need pro-rata charges or different use cases, contact the Creem team.

> [!WARNING]
>
> Remember to validate and track seat usage in your application to ensure customers don't exceed
> their purchased seat limit.

> [!NOTE]
>
> **Troubleshooting Update Errors:** If you receive a 404 error with the message "Could not find
> product or price" when updating subscription seats, ensure you're providing either a valid
> `price_id` or `product_id` in your request. The `price_id` is recommended as it provides the most
> specific reference for validation.

---

# Creates a product, or updates the one with the same external_id
Source: https://docs.creem.io/api-reference/endpoint/create-product

post /v1/products
Create a new product for one-time payments, including free products with a 0 price, or subscriptions. Configure pricing, billing cycles, and features. With an `external_id` the call is an upsert: it creates the product when the key is new and updates the product that holds the key otherwise (archived products included, and they stay archived unless you send `status`). Only the fields you send change, each with the meaning `PATCH /v1/products/{id}` gives it; `tax_category` cannot change after create and a different value is ignored with a `field_not_writable` warning. A request that changes nothing answers `unchanged` and writes nothing, so retrying after a timeout is safe. The product comes back with `write_result`. Send `If-None-Match: *` to create only.

---

# Get a product by ID
Source: https://docs.creem.io/api-reference/endpoint/get-product

get /v1/products/{id}
Retrieve a single product by its unique identifier.

---

# List all products
Source: https://docs.creem.io/api-reference/endpoint/search-products

get /v1/products/search
Search and retrieve a paginated list of products. Filter by status or by your own `external_id`.

---

# Update a product
Source: https://docs.creem.io/api-reference/endpoint/update-product

patch /v1/products/{id}
Update a product. Only supplied fields change; a change of amount, currency, billing type, billing period or tax mode creates a new price version. Running subscriptions keep the amount and currency of the price version they are on; their billing period and tax mode still follow the product unless the subscription bills on the terms of its own version, so a change of either reaches most running subscriptions at their next renewal. `status` archives (`archived`, the same as `DELETE /v1/products/{id}`) or unarchives (`active`) the product. The product comes back with `write_result`: what changed (`changes`), things to know (`warnings`) and a new price version (`price_version`). A request that changes nothing answers `unchanged` and writes nothing.

---

# Archive a product
Source: https://docs.creem.io/api-reference/endpoint/archive-product

delete /v1/products/{id}
Archive a product (soft-delete). The product is retained for historical orders and subscriptions but can no longer be purchased.

---

# List the price versions of a product
Source: https://docs.creem.io/api-reference/endpoint/list-product-prices

get /v1/products/{id}/prices
List every price version of a product, newest first, with how many running subscriptions sit on each. A price change creates a new version; running subscriptions stay on the version they bought. Archived products can be read too.

---

# Create a product group
Source: https://docs.creem.io/api-reference/endpoint/create-product-group

post /v1/product-groups
Link products a customer can switch between. A product belongs to one group at a time: one in another group answers `409` with code `product_already_grouped`. An unknown product answers `400` with code `reference_not_found`. With an `external_id` the call is an upsert: it creates the group when the key is new (`201`) and updates the group that holds the key otherwise (`200`). Only the fields you send change, each with the meaning `PATCH /v1/product-groups/{id}` gives it; `products`, when sent, is the complete ordered member list. The request is compared with the stored group first, so a request that changes nothing answers `unchanged` and writes nothing, and retrying after a timeout is safe. The product group comes back with `write_result`. Send `If-None-Match: *` to create only.

---

# Retrieve a product group
Source: https://docs.creem.io/api-reference/endpoint/get-product-group

get /v1/product-groups/{id}
Get one product group by ID, with its ordered products.

---

# List product groups
Source: https://docs.creem.io/api-reference/endpoint/list-product-groups

get /v1/product-groups
List your product groups, newest first, as a cursor page. Filter by your own `external_id`.

---

# Update a product group
Source: https://docs.creem.io/api-reference/endpoint/update-product-group

patch /v1/product-groups/{id}
Omitted fields stay unchanged. `products`, when sent, is the complete ordered member list: products it does not contain are removed, and its order is the display order. The request is compared with the stored group first: a request that changes nothing answers `write_result.result` `unchanged` and writes nothing, and an equal ordered member list writes no member. The product group comes back with `write_result`.

---

# Delete a product group
Source: https://docs.creem.io/api-reference/endpoint/delete-product-group

delete /v1/product-groups/{id}
Delete a product group. Its products and their subscriptions stay; only the upgrade path between them goes.

---

# Add a product to a product group
Source: https://docs.creem.io/api-reference/endpoint/add-product-to-product-group

post /v1/product-groups/{id}/products
Add one product, by its `id` or its `external_id` (exactly one of the two), at the end of the group. A product already in this group answers `200` with the group unchanged; one in another group answers `409` with code `product_already_grouped`; an unknown one answers `400` with code `reference_not_found`.

---

# Remove a product from a product group
Source: https://docs.creem.io/api-reference/endpoint/remove-product-from-product-group

delete /v1/product-groups/{id}/products/{product_id}
Remove one product from the group. The product itself and its subscriptions stay.

---

