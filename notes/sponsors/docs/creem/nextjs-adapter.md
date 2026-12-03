<!-- Extracted verbatim from https://docs.creem.io/llms-full.txt, fetched 2026-12-02. Pages joined in order below. -->

# Next.js adapter
Source: https://docs.creem.io/code/sdks/nextjs

Create Creem checkout, customer portal, and webhook routes in the Next.js App Router.

`@creem_io/nextjs` is a small App Router adapter around the Creem SDK. It provides route-handler
factories for checkout, the customer portal, and webhooks, plus React link components for starting
checkout or opening the portal.

> [card] [Source and example](https://github.com/armitage-labs/creem/tree/main/packages/integrations/nextjs)
>
> Browse the package and its runnable Next.js application.

## Install

```bash npm theme={null}
npm install @creem_io/nextjs
```

```bash pnpm theme={null}
pnpm add @creem_io/nextjs
```

```bash yarn theme={null}
yarn add @creem_io/nextjs
```

```bash bun theme={null}
bun add @creem_io/nextjs
```

The adapter requires Next.js 13 or newer, React 18 or newer, and the App Router.

## Create a checkout route

Keep the API key on the server:

```bash .env.local theme={null}
CREEM_API_KEY=creem_test_...
CREEM_WEBHOOK_SECRET=whsec_...
```

Create the route used by the checkout component:

```typescript app/checkout/route.ts theme={null}
import { Checkout } from "@creem_io/nextjs";

export const GET = Checkout({
  apiKey: process.env.CREEM_API_KEY!,
  testMode: true,
  defaultSuccessUrl: "/billing/success",
});
```

Render a link to that route:

```tsx app/pricing/page.tsx theme={null}
import { CreemCheckout } from "@creem_io/nextjs";

export default function PricingPage() {
  return <CreemCheckout productId="prod_...">Subscribe</CreemCheckout>;
}
```

`CreemCheckout` builds an anchor whose query parameters are consumed by `Checkout`. It supports:

| Prop | Required | Description |
| - | - | - |
| `productId` | Yes | Creem product ID. |
| `requestId` | No | Idempotency key for the checkout request. |
| `units` | No | Number of units to purchase. |
| `discountCode` | No | Discount code applied at checkout. |
| `customer` | No | Customer email and name. |
| `customFields` | No | Array of text or checkbox fields shown at checkout. |
| `successUrl` | No | Return URL after checkout. |
| `metadata` | No | Application metadata stored on the checkout. |
| `referenceId` | No | Application user or account ID added to metadata. |
| `checkoutPath` | No | Route path; defaults to `/checkout`. |

> [!WARNING]
>
> Component props become client-controlled query parameters. For authenticated billing, wrap the
> checkout handler and derive `customer`, `referenceId`, `requestId`, allowed product IDs, and the
> success URL from trusted server-side state. Do not use query parameters as proof of identity or
> entitlement.

### Protect an authenticated checkout

The route below accepts the selected product from the link, checks it against a server-side
allowlist, and replaces identity-related parameters with values from the authenticated session.
`successUrl` is removed from the request so the handler always uses the server-configured default.

```typescript app/checkout/route.ts theme={null}
import { Checkout } from "@creem_io/nextjs";
import { NextRequest, NextResponse } from "next/server";

const allowedProductIds = new Set(["prod_starter", "prod_pro"]);

const checkout = Checkout({
  apiKey: process.env.CREEM_API_KEY!,
  testMode: true,
  defaultSuccessUrl: "/billing/success",
});

export async function GET(request: NextRequest) {
  const user = await requireUser(request);
  const productId = request.nextUrl.searchParams.get("productId");

  if (!productId || !allowedProductIds.has(productId)) {
    return NextResponse.json({ error: "Invalid product" }, { status: 400 });
  }

  const requestId = await getOrCreateCheckoutAttemptId(user.id, productId);
  const url = request.nextUrl.clone();
  url.searchParams.set(
    "customer",
    JSON.stringify({ email: user.email, name: user.name ?? undefined }),
  );
  url.searchParams.set("referenceId", user.id);
  url.searchParams.set("requestId", requestId);
  url.searchParams.delete("successUrl");

  return checkout(
    new NextRequest(url, {
      headers: request.headers,
    }),
  );
}
```

`requireUser` represents your application's server-side authentication check. It should reject an
unauthenticated request and return the user from the verified session.
`getOrCreateCheckoutAttemptId` represents a server-side idempotency record: retries of one purchase
attempt should reuse its ID, while a later intentional purchase gets a new one. Validate or
overwrite other commercial inputs, such as `units` and `discountCode`, when customers should not
be able to choose them freely.

## Create a customer portal route

```typescript app/portal/route.ts theme={null}
import { Portal } from "@creem_io/nextjs";

export const GET = Portal({
  apiKey: process.env.CREEM_API_KEY!,
  testMode: true,
});
```

```tsx theme={null}
import { CreemPortal } from "@creem_io/nextjs";

<CreemPortal customerId="cust_...">Manage billing</CreemPortal>;
```

`CreemPortal` uses `/portal` by default. Set `portalPath` when your route lives elsewhere.

> [!WARNING]
>
> The portal handler accepts a customer ID from the URL and does not authenticate it. Before using
> this pattern in an application, require a session and verify that the requested customer belongs
> to the signed-in account. Never expose an unprotected portal route.

## Handle webhooks

Create a POST route and register its public URL in the Creem dashboard:

```typescript app/api/webhook/creem/route.ts theme={null}
import { Webhook } from "@creem_io/nextjs";

export const POST = Webhook({
  webhookSecret: process.env.CREEM_WEBHOOK_SECRET!,
  onGrantAccess: async ({ reason, metadata, product }) => {
    const userId = metadata?.referenceId;
    if (typeof userId !== "string") return;

    await setProductAccess({ userId, productId: product.id, enabled: true, reason });
  },
  onRevokeAccess: async ({ reason, metadata, product }) => {
    const userId = metadata?.referenceId;
    if (typeof userId !== "string") return;

    await setProductAccess({ userId, productId: product.id, enabled: false, reason });
  },
});
```

`Webhook` reads the raw request body, verifies the `creem-signature` header, parses the event, and
calls the matching handler. Keep every callback idempotent because delivery may be retried.

### Access callbacks

`onGrantAccess` runs for active, trialing, and paid subscription events. `onRevokeAccess` runs for
paused, expired, and canceled subscription events. `subscription.scheduled_cancel` only calls
`onSubscriptionScheduledCancel` and does not change access.

### Event callbacks

The adapter also exposes callbacks for individual events:

* `onCheckoutCompleted`
* `onRefundCreated`
* `onDisputeCreated`
* `onSubscriptionActive`
* `onSubscriptionTrialing`
* `onSubscriptionCanceled`
* `onSubscriptionPaid`
* `onSubscriptionExpired`
* `onSubscriptionUnpaid`
* `onSubscriptionUpdate`
* `onSubscriptionPastDue`
* `onSubscriptionPaused`
* `onSubscriptionScheduledCancel`

Each callback receives normalized event data, including `webhookId`, `webhookCreatedAt`, and the
relevant customer, product, order, or subscription fields.

## Common gotchas

### Event names and access reasons

The event is `subscription.canceled` (one L), and its callback is `onSubscriptionCanceled`.
A misspelled event type sent to `Webhook` returns `400 Unknown event type`; a misspelled string
comparison in your callback never matches. Access callback reasons use underscores, such as
`subscription_expired`, rather than dotted event names like `subscription.expired`.

`subscription.canceled` calls `onRevokeAccess` with reason `subscription_canceled`, then calls
`onSubscriptionCanceled`. The adapter awaits each callback; if revocation throws, it returns
an error for retry and does not call `onSubscriptionCanceled` on that attempt.

### SDK and webhook field casing

The `creem` SDK exposes camelCase subscription fields such as `currentPeriodEndDate` and
`canceledAt`. Next.js webhook callbacks retain snake_case fields such as
`current_period_end_date` and `canceled_at`. Account for this difference when sharing utilities
between SDK responses and webhook callbacks.

### Timestamp formats

The event envelope's `created_at` becomes `webhookCreatedAt` in event callbacks and is a
millisecond timestamp. Transaction `created_at` fields also use milliseconds. Subscription date
fields such as `current_period_end_date` arrive as ISO 8601 strings in the webhook JSON;
the adapter does not convert them to `Date` objects. The SDK converts its subscription date
fields to `Date` objects when parsing API responses.

```typescript theme={null}
onSubscriptionPaid: async (data) => {
  const eventDate = new Date(data.webhookCreatedAt);
  const periodEnd = new Date(data.current_period_end_date);
  console.log({ eventDate, periodEnd });
};
```

### Checkout amounts

In `onCheckoutCompleted`, the checkout amount and currency are on `order`, not at the top level.
The `order` field is optional, so check it before reading the amount:

```typescript theme={null}
onCheckoutCompleted: async ({ order }) => {
  if (!order) return;

  console.log(`Payment: ${order.amount} cents (${order.currency})`);
};
```

### Metadata in access callbacks

`onGrantAccess` and `onRevokeAccess` receive subscription fields directly, including `metadata`.
Read `metadata?.referenceId` rather than `context.object.metadata`. Derive that reference ID
from trusted server-side state when creating an authenticated checkout, and check that it is a
string before using it, as shown in the [webhook example](#handle-webhooks).

## Route factory reference

### `Checkout(options)`

| Option | Type | Default | Description |
| - | - | - | - |
| `apiKey` | `string` | Required | Server-side Creem API key. |
| `testMode` | `boolean` | `false` | Uses the Creem test API. |
| `defaultSuccessUrl` | `string` | — | Return URL when the request omits one. |

### `Portal(options)`

| Option | Type | Default | Description |
| - | - | - | - |
| `apiKey` | `string` | Required | Server-side Creem API key. |
| `testMode` | `boolean` | `false` | Uses the Creem test API. |

### `Webhook(options)`

`webhookSecret` is required. All event and access callbacks are optional.

## Related guides

> [card] [Better Auth](/code/sdks/better-auth)
>
> Use authenticated billing endpoints with persisted subscription state.

> [card] [Next.js template](/code/sdks/templates)
>
> Start from a full application with authentication and a database.

---

# Creem Checkout Next.js Demo
Source: https://docs.creem.io/code/community/creem-checkout-nextjs-demo

Next.js demo application showcasing Creem checkout integration with authentication and subscription management.

## About Creem Checkout Next.js Demo

A Next.js demo application that demonstrates how to integrate Creem checkout flows into a Next.js application. The demo includes authentication, product listing, checkout sessions, subscription management, and webhook handling.

### Features

* **Checkout Integration:** Complete checkout flow with Creem payment processing
* **Product Management:** List and display Creem products with pricing
* **Subscription Management:** Get subscription details and cancel subscriptions
* **Customer Portal:** Create billing portal sessions for customer management
* **Webhook Handling:** Webhook signature verification and event handling
* **Security:** Redirect signature verification for secure payment flows
* **Authentication:** Supabase integration for user authentication

### Stack

* Next.js (App Router)
* TypeScript
* Supabase (Authentication)
* Creem API

***

## Resources

> [card] [GitHub Repository](https://github.com/ja3nyc/creem-checkout-next-js-demo)
>
> View the source code and documentation on GitHub.

> [card] [Creem Integration](/code/sdks/typescript)
>
> Learn about Creem's payment integration.

---

