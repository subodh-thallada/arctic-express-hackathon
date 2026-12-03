<!-- Extracted verbatim from https://docs.creem.io/llms-full.txt, fetched 2026-12-02. Pages joined in order below. -->

# Introduction
Source: https://docs.creem.io/api-reference/introduction

Everything you need to start integrating with the Creem API: endpoints, authentication, test mode, webhooks, and SDKs.

The Creem API is built on REST principles and uses HTTPS for all requests. It returns JSON-encoded responses and uses standard HTTP status codes.

## Base URL

All API requests are made to the following base URLs:

> [tab] Production
>
> `https://api.creem.io/v1`

> [tab] Test Mode
>
> `https://test-api.creem.io/v1`

> [!WARNING]
>
> The test and production environments are completely isolated. Data created in test mode does not
> affect your production environment, and API keys are not interchangeable between environments.

## Authentication

All API requests must include your API key in the `x-api-key` header.

```bash theme={null}
curl -X GET https://api.creem.io/v1/products \
  -H "x-api-key: creem_YOUR_API_KEY"
```

You can find your API keys in the [Developers section](https://creem.io/dashboard/developers) of your dashboard.

> [!WARNING]
>
> Never expose your API keys in client-side code, public repositories, or logs. Keep them
> server-side only.

## Test Mode

Test mode gives you a full sandbox environment to build and test your integration without processing real payments.

| | Production | Test Mode |
| - | - | - |
| **Base URL** | `https://api.creem.io/v1` | `https://test-api.creem.io/v1` |
| **API Keys** | Found in dashboard (production mode) | Found in dashboard (test mode toggle) |
| **Payments** | Real charges | Simulated with test cards |
| **Data** | Live data | Isolated sandbox data |

To activate test mode, toggle **Test Mode** in the bottom of the left sidebar of your [dashboard](https://creem.io/dashboard).

### Test Cards

Use these card numbers to simulate different payment scenarios. All cards work with any future expiration date, any CVV, and any billing information. Click a card number to copy it.

| Card Number | Behavior |
| - | - |
| `4111 1111 1111 1111` | Successful payment |
| `4507 9900 0000 0028` | Card declined |
| `4507 9900 0000 0010` | Insufficient funds |
| `4507 9900 0000 0044` | Incorrect CVC |

### Using Test Mode in Code

```bash cURL theme={null}
curl -X POST https://test-api.creem.io/v1/checkouts \
  -H "x-api-key: YOUR_TEST_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "product_id": "prod_YOUR_PRODUCT_ID",
    "success_url": "https://yoursite.com/success"
  }'
```

```typescript TypeScript SDK theme={null}
import { Creem } from "creem";

const creem = new Creem({
  apiKey: process.env.CREEM_API_KEY!,
  server: process.env.NODE_ENV === "production" ? "prod" : "test",
});

const checkout = await creem.checkouts.create({
  productId: "prod_abc123",
  successUrl: "https://yoursite.com/success",
});
```

```typescript Next.js theme={null}
import { Checkout } from "@creem_io/nextjs";

export const GET = Checkout({
  apiKey: process.env.CREEM_API_KEY!,
  testMode: process.env.NODE_ENV !== "production",
  defaultSuccessUrl: "/success",
});
```

## Webhooks

Creem sends real-time event notifications to your server via webhooks. Webhook payloads are signed using HMAC-SHA256 so you can verify their authenticity.

**Signature verification:** Every webhook request includes a `creem-signature` header. Verify it using your webhook secret (found in [Developers > Webhook](https://creem.io/dashboard/developers)) before processing the payload:

```typescript theme={null}
import { verifyWebhookSignature } from "creem/webhooks";

await verifyWebhookSignature(rawBody, request.headers, {
  secret: process.env.CREEM_WEBHOOK_SECRET!,
});
```

**Supported events:**

| Event | Description |
| - | - |
| `checkout.completed` | A checkout session was completed |
| `subscription.active` | A new subscription was created |
| `subscription.paid` | A subscription payment was collected |
| `subscription.canceled` | A subscription was canceled |
| `subscription.scheduled_cancel` | A subscription is scheduled for cancellation at period end |
| `subscription.past_due` | A subscription payment failed |
| `subscription.unpaid` | A subscription is unpaid after failed payment collection |
| `subscription.expired` | A subscription period ended without payment |
| `subscription.trialing` | A subscription started a trial |
| `subscription.paused` | A subscription was paused |
| `subscription.update` | A subscription was updated |
| `refund.created` | A refund was issued |
| `dispute.created` | A dispute was opened by a customer |
| `credits.granted` | Credits were added to a customer's account |
| `credits.consumed` | Credits were debited from a customer's account |
| `customer_credits.exhausted` | A customer's credits ran out during usage settlement |
| `credits.auto_recharged` | A customer's credits were refilled automatically |

**Retry policy:** If your endpoint doesn't respond with HTTP 200, Creem retries at 30 seconds, 5 minutes, 30 minutes, and 6 hours — 5 attempts in total, and never after 24 hours. The same event can arrive more than once, so keep your handler idempotent. You can also resend events manually from the dashboard.

> [card] [Full Webhooks Guide](/code/webhooks)
>
> Detailed setup instructions, signature verification, and event payload examples.

## Response Codes

| Status | Description |
| - | - |
| `200` | Successful request |
| `400` | Invalid parameters or validation error |
| `401` | Missing API key |
| `403` | Invalid API key or insufficient permissions |
| `404` | Resource not found |
| `429` | Rate limit exceeded |
| `500` | Internal server error |

Every error response includes a `trace_id` you can share with support for faster debugging. See [Error Handling](/api-reference/error-codes) for details.

## SDKs & Libraries

> [card] [TypeScript SDK](/code/sdks/typescript)
>
> Core SDK for Node.js and TypeScript projects

> [card] [Next.js Adapter](/code/sdks/nextjs)
>
> Drop-in checkout and webhook helpers for Next.js

> [card] [Better Auth Plugin](/code/sdks/better-auth)
>
> Integrate Creem billing with Better Auth

> [card] [Convex Component](/code/sdks/convex/quickstart)
>
> Webhook-synced billing with React and Svelte widgets for Convex apps

> [card] [CLI](/code/cli)
>
> Manage products and checkouts from the terminal

---

# Quickstart
Source: https://docs.creem.io/getting-started/quickstart

Start accepting payments in minutes with Creem.

Choose the path that works best for you:

> [card] [Code Integration](#code-integration)
>
> Integrate Creem into your application with our SDKs and APIs

> [card] [No-Code Solution](#no-code-solution)
>
> Create a payment link and start selling without writing code

***

## Code Integration

Integrate Creem directly into your application. It's as easy as the following:

### 1. Get access & your API key

Sign up at [creem.io](https://creem.io) to get started. Once your account is created, navigate to the [Developers section](https://creem.io/dashboard/developers) in your dashboard and copy your API key.

> [!TIP]
>
> Use [Test Mode](/getting-started/test-mode) to develop without processing real payments.

### 2. Install and create a checkout

> [tab] Next.js
>
> Install the Next.js adapter for the fastest integration with built-in routes and components.
>
> ```bash npm theme={null}
> npm install @creem_io/nextjs
> ```
>
> ```bash yarn theme={null}
> yarn add @creem_io/nextjs
> ```
>
> ```bash pnpm theme={null}
> pnpm install @creem_io/nextjs
> ```
>
> ```bash bun theme={null}
> bun install @creem_io/nextjs
> ```
>
> Add your API Key as environment variable:
>
> ```bash theme={null}
> # .env
> CREEM_API_KEY=your_api_key_here
> ```
>
> Create a checkout API route:
>
> ```ts theme={null}
> // app/api/checkout/route.ts
> import { Checkout } from "@creem_io/nextjs";
>
> export const GET = Checkout({
>   apiKey: process.env.CREEM_API_KEY!,
>   testMode: true,
>   defaultSuccessUrl: "/success",
> });
> ```
>
> Add a checkout button to your page:
>
> ```tsx theme={null}
> // app/page.tsx
> import { CreemCheckout } from "@creem_io/nextjs";
>
> export default function Page() {
>   return (
>     <CreemCheckout productId="prod_YOUR_PRODUCT_ID">
>       <button>Subscribe Now</button>
>     </CreemCheckout>
>   );
> }
> ```
>
> > [card] [Next.js Adapter Docs](/code/sdks/nextjs)
> >
> > Learn about advanced features, webhooks, and server components.

> [tab] TypeScript SDK
>
> Install the TypeScript SDK for full type-safety and flexibility.
>
> ```bash npm theme={null}
> npm install creem
> ```
>
> ```bash yarn theme={null}
> yarn add creem
> ```
>
> ```bash pnpm theme={null}
> pnpm install creem
> ```
>
> ```bash bun theme={null}
> bun install creem
> ```
>
> Add your API Key as environment variable:
>
> ```bash theme={null}
> # .env
> CREEM_API_KEY=your_api_key_here
> ```
>
> > [!TIP]
> >
> > See the [API Keys](/getting-started/dashboard-overview#finding-your-api-keys) page for more
> > information.
>
> Create a checkout session:
>
> ```ts theme={null}
> import { Creem } from "creem";
>
> const creem = new Creem({
>   apiKey: process.env.CREEM_API_KEY!,
>   server: "test",
> });
>
> const checkout = await creem.checkouts.create({
>   productId: "prod_abc123",
>   successUrl: "https://yoursite.com/success",
> });
>
> // Redirect to checkout.checkoutUrl
> console.log(checkout.checkoutUrl);
> ```
>
> > [card] [TypeScript SDK Docs](/code/sdks/typescript)
> >
> > Explore the full SDK API reference and advanced usage.

> [tab] Better Auth
>
> Integrate Creem with Better Auth for seamless authentication and billing.
>
> ```bash theme={null}
> npm install @creem_io/better-auth better-auth
> ```
>
> Add your API Key as environment variable:
>
> ```bash theme={null}
> # .env
> CREEM_API_KEY=your_api_key_here
> ```
>
> > [!TIP]
> >
> > See the [API Keys](/getting-started/dashboard-overview#finding-your-api-keys) page for more
> > information.
>
> Configure Better Auth with the Creem plugin:
>
> ```ts theme={null}
> // auth.ts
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
>       testMode: true,
>     }),
>   ],
> });
> ```
>
> Client configuration:
>
> ```ts theme={null}
> // lib/auth-client.ts
> import { createAuthClient } from "better-auth/react";
> import { creemClient } from "@creem_io/better-auth/client";
>
> export const authClient = createAuthClient({
>   baseURL: process.env.NEXT_PUBLIC_APP_URL,
>   plugins: [creemClient()],
> });
> ```
>
> Creating a checkout:
>
> ```ts theme={null}
> import { authClient } from "@/lib/auth-client";
>
> // Client-side integration
> const { data, error } = await authClient.creem.createCheckout({
>   productId,
>   successUrl: "/success",
> });
> ```
>
> > [card] [Better Auth Integration](/code/sdks/better-auth)
> >
> > Learn how to sync with your database users, manage access, and handle webhooks.

> [tab] Convex
>
> Building on [Convex](https://convex.dev)? The Creem Convex component syncs billing state into your Convex database and ships React and Svelte widgets.
>
> ```bash theme={null}
> npm install @creem_io/convex convex creem
> ```
>
> Register the component and set your secrets:
>
> ```ts theme={null}
> // convex/convex.config.ts
> import { defineApp } from "convex/server";
> import creem from "@creem_io/convex/convex.config";
>
> const app = defineApp();
> app.use(creem);
>
> export default app;
> ```
>
> ```bash theme={null}
> npx convex env set CREEM_API_KEY your_api_key_here
> npx convex env set CREEM_WEBHOOK_SECRET your_webhook_secret_here
> npx convex env set CREEM_SERVER test
> ```
>
> Export the billing API and register the webhook route:
>
> ```ts theme={null}
> // convex/billing.ts
> import { Creem, type ApiResolver } from "@creem_io/convex";
> import { api, components } from "./_generated/api";
>
> export const creem = new Creem(components.creem);
>
> const resolve: ApiResolver = async (ctx) => {
>   const user = await ctx.runQuery(api.users.currentUser);
>   return { userId: user._id, email: user.email, entityId: user._id };
> };
>
> const { uiModel, checkouts } = creem.api({ resolve });
> export { uiModel };
> export const checkoutsCreate = checkouts.create;
> ```
>
> ```ts theme={null}
> // convex/http.ts
> import { httpRouter } from "convex/server";
> import { creem } from "./billing";
>
> const http = httpRouter();
> creem.registerRoutes(http);
> export default http;
> ```
>
> Then render a pricing page with the pre-built widgets — checkout, plan switching, and cancellation included.
>
> > [card] [Convex Component Docs](/code/sdks/convex/quickstart)
> >
> > Full quickstart, subscriptions, credits, entitlements, and React/Svelte widgets.

> [tab] REST API
>
> Use our REST API directly from any language or framework.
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
>     "success_url": "https://yoursite.com/success"
>   }'
> ```
>
> Response:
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
> Redirect your user to the `checkout_url` to complete payment.
>
> > [card] [API Reference](/api-reference/introduction)
> >
> > View the complete API documentation and endpoint reference.

### 3. Handle successful payments

After payment, users are redirected to your `success_url` with payment details:

```
https://yoursite.com/success?checkout_id=ch_xxx&order_id=ord_xxx&customer_id=cust_xxx&product_id=prod_xxx
```

> [!TIP]
>
> For production apps, use [Webhooks](/code/webhooks) to reliably receive payment events on your
> server.

***

## Complete Working Example

Here's a full Next.js App Router example you can copy and run. This includes everything: checkout creation, success page, and webhook handling.

### Project Structure

```
your-app/
├── app/
│   ├── api/
│   │   ├── checkout/
│   │   │   └── route.ts      # Creates checkout sessions
│   │   └── webhooks/
│   │       └── creem/
│   │           └── route.ts  # Handles payment webhooks
│   ├── success/
│   │   └── page.tsx          # Success page after payment
│   └── page.tsx              # Main page with buy button
├── lib/
│   └── creem.ts              # Creem client setup
└── .env.local
```

### 1. Environment Variables

```bash theme={null}
# .env.local
CREEM_API_KEY=creem_test_your_api_key
CREEM_WEBHOOK_SECRET=whsec_your_webhook_secret
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 2. Creem Client Setup

```typescript theme={null}
// lib/creem.ts
import { Creem } from "creem";

export const creem = new Creem({
  apiKey: process.env.CREEM_API_KEY!,
  server: "test",
});
```

### 3. Checkout API Route

```typescript theme={null}
// app/api/checkout/route.ts
import { NextRequest, NextResponse } from "next/server";
import { creem } from "@/lib/creem";

export async function POST(request: NextRequest) {
  try {
    const { productId } = await request.json();

    const checkout = await creem.checkouts.create({
      productId,
      successUrl: `${process.env.NEXT_PUBLIC_APP_URL}/success`,
    });

    return NextResponse.json({
      checkoutUrl: checkout.checkoutUrl,
    });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json({ error: "Failed to create checkout" }, { status: 500 });
  }
}
```

### 4. Webhook Handler

```typescript theme={null}
// app/api/webhooks/creem/route.ts
import { NextRequest, NextResponse } from "next/server";
import { constructWebhookEventEntity } from "creem/webhooks";

export async function POST(request: NextRequest) {
  const body = await request.text();
  const event = await constructWebhookEventEntity(body, request.headers, {
    secret: process.env.CREEM_WEBHOOK_SECRET!,
  }).catch(() => null);

  if (!event) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  // Handle different event types
  switch (event.eventType) {
    case "checkout.completed":
      console.log("Payment successful!", {
        checkoutId: event.object.id,
        customer: event.object.customer,
        product: event.object.product,
      });
      // Grant access, send email, update database, etc.
      break;

    case "subscription.active":
      console.log("Subscription active:", event.object);
      break;

    case "subscription.canceled":
      console.log("Subscription canceled:", event.object);
      // Revoke access
      break;
  }

  return NextResponse.json({ received: true });
}
```

### 5. Buy Button Component

```tsx theme={null}
// app/page.tsx
"use client";

import { useState } from "react";

export default function Home() {
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    setLoading(true);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: "prod_YOUR_PRODUCT_ID", // Replace with your product ID
        }),
      });

      const { checkoutUrl } = await response.json();

      // Redirect to Creem checkout
      window.location.href = checkoutUrl;
    } catch (error) {
      console.error("Checkout failed:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold mb-8">My Awesome Product</h1>
      <button
        onClick={handleCheckout}
        disabled={loading}
        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg disabled:opacity-50"
      >
        {loading ? "Loading..." : "Buy Now - $29"}
      </button>
    </main>
  );
}
```

### 6. Success Page

```tsx theme={null}
// app/success/page.tsx
import { Suspense } from "react";

function SuccessContent({ searchParams }: { searchParams: { checkout_id?: string } }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-green-600 mb-4">🎉 Payment Successful!</h1>
        <p className="text-lg text-gray-600 mb-8">
          Thank you for your purchase. You should receive a confirmation email shortly.
        </p>
        {searchParams.checkout_id && (
          <p className="text-sm text-gray-400">Order ID: {searchParams.checkout_id}</p>
        )}
        <a
          href="/"
          className="inline-block mt-8 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          Back to Home
        </a>
      </div>
    </main>
  );
}

export default function SuccessPage({ searchParams }: { searchParams: { checkout_id?: string } }) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SuccessContent searchParams={searchParams} />
    </Suspense>
  );
}
```

### Running the Example

1. Install dependencies:

```bash theme={null}
npm install creem
```

2. Create a product in the [Creem dashboard](https://creem.io/dashboard/products)

3. Copy the product ID (starts with `prod_`) and update `app/page.tsx`

4. Get your webhook secret from the dashboard and add to `.env.local`

5. Run the development server:

```bash theme={null}
npm run dev
```

6. Visit `http://localhost:3000` and click "Buy Now"

> [!NOTE]
>
> In test mode, use test card number `4111 1111 1111 1111` with any future expiry date
> and any CVC.

***

## No-Code Solution

Perfect for creators, vibe coders, and anyone who wants to start selling quickly without code.

### 1. Create a product

Go to the [products tab](https://creem.io/dashboard/products) in your dashboard and create your first product with a name, description, and price.

### 2. Share your payment link

Click the **Share** button on your product to get your payment link. Send it to customers via email, social media, or anywhere else.

![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/product-share-vrV42jh8mnhvpUs1AeSyLtuJLZmBJo.png)

That's it! You're ready to accept payments.

> [card] [Learn More About Payment Links](/features/checkout/checkout-link)
>
> Explore advanced customization options, custom fields, and more.

***

## Next Steps

> [card] [Test Mode](/getting-started/test-mode)
>
> Learn how to test your integration without real payments

> [card] [Checkout](/features/checkout/checkout-link)
>
> Create payment links and accept payments without code.

> [card] [Subscriptions](/features/subscriptions/introduction)
>
> Set up recurring billing and subscription management

> [card] [Webhooks](/code/webhooks)
>
> Set up webhooks to receive real-time payment notifications

---

# Ship Software. Get Paid Globally.
Source: https://docs.creem.io/index

The most competitive Merchant of Record for SaaS, digital products, and AI tools. Payments, taxes, compliance, affiliates, and revenue splits. All handled.

> 3,000+ teams sell globally with Creem. 3.9% + 40¢ flat. No monthly fees. No tax headaches.

## What is Creem?

Creem is a **Merchant of Record** for developers who sell software globally. Payments, subscriptions, tax compliance, chargebacks, revenue splits, payouts. All handled. You focus on your product.

We are the legal seller of record. We collect and remit VAT, GST, and sales tax in **190+ countries** so you never touch a tax form.

> [card] Most Competitive MoR
>
> 3.9% + 40¢ flat. No monthly fees, no setup costs, no hidden charges. You only pay when you earn.

> [card] Global Tax Compliance
>
> VAT, GST, and sales tax across 190+ countries. 28+ US states, EU (Estonia OSS), UK, South Korea,
> and growing.

> [card] Built for Developers
>
> TypeScript SDK, Next.js adapter, CLI, and a clean API. Integrate in minutes.

> [card] AI-Native Platform
>
> First payment platform with agent onboarding. Your AI assistant can set up your entire store via
> SKILL.md.

## Why Teams Switch to Creem

> [accordion] Tax Compliance is Eating Your Time
>
> **The Problem**: Selling globally means VAT, GST, and sales tax across dozens of jurisdictions. Different rates, thresholds, filing requirements. Most founders ignore it (risky), hire expensive accountants, or avoid selling internationally.
>
> **Creem's Solution**: As your Merchant of Record, we are the legal seller. We calculate, collect, file, and remit all taxes worldwide. You never touch a tax form. This isn't a plugin. It's how Creem works by default.

> [accordion] You're Paying Too Much in Fees
>
> **The Problem**: Most MoR solutions charge 5-8% per transaction plus monthly platform fees. On a \$49/mo SaaS, that's \$2-4 per transaction gone.
>
> **Creem's Solution**: 3.9% + 40¢ flat. No monthly fees. No minimums. No tiered pricing that punishes small volume. The most competitive MoR on the market.

> [accordion] Your Payment Provider Wasn't Built for Developers
>
> **The Problem**: Dashboard-first platforms force you into click-through wizards. That doesn't scale, and it doesn't work for teams that automate everything.
>
> **Creem's Solution**: Everything is API-first. The CLI lets you manage products, subscriptions, and transactions from the terminal. JSON output for scripting. Interactive TUI for browsing. SKILL.md lets AI agents onboard themselves autonomously.

> [accordion] You Need More Than Payments
>
> **The Problem**: Payments are just the start. You need affiliates, revenue splits, license keys, and subscription lifecycle handling. Cobbling together 5 tools is a nightmare.
>
> **Creem's Solution**: Creem includes affiliate programs, revenue splits, license keys, subscription management (trials, upgrades, downgrades, cancellations), webhooks, and a customer portal. One platform, one integration.

## Core Features

> [card] One-time Payments
>
> Sell digital products, templates, courses, or software licenses with instant checkout.

> [card] Subscriptions
>
> Recurring billing with automatic renewals, dunning, trials, and plan management.

> [card] License Keys
>
> Generate and deliver software license keys automatically on purchase.

> [card] Affiliate Programs
>
> Built-in affiliate tracking with automatic commission splits and payouts.

> [card] Revenue Splits
>
> Split payments between co-founders, partners, or collaborators automatically.

> [card] Global Tax Compliance
>
> VAT, GST, sales tax in 190+ countries. Calculated, collected, and remitted for you.

## Developer Tools

> [card] [TypeScript SDK](/code/sdks/typescript)
>
> Type-safe SDK for Node.js, Deno, and Bun. Full API coverage with auto-generated types.

> [card] [Next.js Adapter](/code/sdks/nextjs)
>
> Drop-in integration for Next.js with server actions and webhook handling.

> [card] [Creem CLI](/code/cli)
>
> Manage your store from the terminal. Interactive TUI + JSON output for automation.

### AI Agent Integration

Your AI agent can operate Creem autonomously. No dashboards, no clicking.

```text theme={null}
Read https://creem.io/SKILL.md and set up Creem for me
```

Give this prompt to any AI coding assistant (Claude, Cursor, Copilot, Windsurf) and it will:

* Install the Creem CLI via Homebrew
* Configure authentication
* Create products, set up webhooks, and integrate into your codebase
* Monitor your store and flag issues

> [card] [Agent Onboarding Guide](/code/cli)
>
> Learn how AI agents can self-onboard and manage your Creem store.

## Quick Start

**1. Get Access**

Sign up at [creem.io](https://creem.io) to create your store. No credit card required.

**2. Get Your API Keys**

Grab your test API key from the dashboard. Keys prefixed with `creem_test_` use the sandbox environment.

**3. Install the SDK or CLI**

> [tab] TypeScript SDK
>
> ```bash theme={null}
> npm install creem
> ```

> [tab] Next.js Adapter
>
> ```bash theme={null}
> npm install @creem_io/nextjs
> ```

> [tab] CLI
>
> ```bash theme={null}
> brew tap armitage-labs/creem
> brew install creem
> creem login --api-key creem_test_YOUR_KEY
> ```

> [tab] AI Agent
>
> ```text theme={null}
> Read https://creem.io/SKILL.md and set up Creem for me
> ```

**4. Create a Product & Accept Payments**

> [tab] Dashboard
>
> Create a product in the dashboard, set pricing, and generate a checkout link. Share it anywhere.

> [tab] CLI
>
> ```bash theme={null}
> creem products create \
>   --name "Pro Plan" \
>   --price 1999 \
>   --currency USD \
>   --billing-type recurring \
>   --billing-period every-month
>
> creem checkouts create --product prod_XXXXX
> ```

> [tab] API
>
> ```typescript theme={null}
> import { Creem } from 'creem'
>
> const creem = new Creem({
>   apiKey: 'creem_test_...',
>   server: 'test',
> })
>
> const checkout = await creem.checkouts.create({
>   productId: 'prod_XXXXX',
>   successUrl: 'https://yourapp.com/success',
> })
>
> // Redirect customer to checkout.checkoutUrl
> ```

**5. Set Up Webhooks**

Listen for payment events to sync your app. See the [Webhooks guide](/code/webhooks) for signature verification and event handling.

## Coming from LemonSqueezy?

Creem has a one-command migration tool to bring your products over.

> [card] [Migrate to Creem](/getting-started/migrate/lemon-squeezy)
>
> Move your store with your AI agent, the Creem CLI or our team, before Lemon Squeezy stops
> processing payments on March 31, 2027.

## Integration Options

> [card] [Checkout Links](/features/checkout/checkout-link)
>
> No-code solution. Create a link, share it anywhere, start getting paid.

> [card] [Checkout API](/api-reference/introduction)
>
> Programmatically create checkout sessions for custom flows.

> [card] [TypeScript SDK](/code/sdks/typescript)
>
> Full API coverage with type safety and auto-generated types.

> [card] [Next.js Adapter](/code/sdks/nextjs)
>
> Server actions, webhook verification, and checkout helpers for Next.js.

> [card] [Creem CLI](/code/cli)
>
> Terminal-first store management. Interactive TUI + JSON output for scripts.

> [card] [AI Agent (SKILL.md)](/code/cli)
>
> Let your AI agent onboard itself and manage your store autonomously.

## For Customers

If you purchased a product through Creem's payment platform:

> [card] [Cancel Subscription](/for-customers/how-to-cancel-subscription)
>
> Guide for customers to cancel their subscriptions through the portal.

> [card] [Update Payment Method](/for-customers/how-to-update-payment-method)
>
> Instructions for updating payment information and billing details.

## FAQ

> [accordion] How fast can I start accepting payments?
>
> Once you have access, most developers go from zero to first payment in under 10 minutes. Set up
> a product, generate a checkout link. That's it.

> [accordion] What payment methods do you support?
>
> See [supported payment methods](/merchant-of-record/finance/payment-methods#currently-supported-payment-methods)
> for the current list, regional availability, and payment-type restrictions.

> [accordion] How does pricing work?
>
> 3.9% + 40¢ per successful transaction. No monthly fees, no setup costs, no hidden charges. You
> only pay when you earn.

> [accordion] What makes Creem different from Stripe?
>
> Stripe is a payment processor. You're still responsible for tax compliance, filing, and
> remittance. Creem is a Merchant of Record. We are the legal seller, handling all of that for
> you. Plus affiliates, revenue splits, and license keys out of the box.

> [accordion] Can I migrate from LemonSqueezy?
>
> Yes. The CLI includes a `creem migrate lemon-squeezy` command that brings your products over
> automatically. See the [migration guide](/getting-started/migrate/lemon-squeezy) for details.

> [accordion] Can my AI agent manage my Creem store?
>
> Yes. Point any AI coding assistant at creem.io/SKILL.md. It will install the CLI, configure
> auth, and help you integrate. The CLI also outputs JSON for automated scripting.

---

