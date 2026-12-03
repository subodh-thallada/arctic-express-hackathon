<!-- Extracted verbatim from https://docs.creem.io/llms-full.txt, fetched 2026-12-02. Pages joined in order below. -->

# Overview
Source: https://docs.creem.io/code/sdks/better-auth

Add Creem checkout, subscriptions, and billing access to a Better Auth application.

The `@creem_io/better-auth` plugin connects Creem billing to your Better Auth users. It adds
session-aware endpoints for checkout, the customer portal, subscriptions, and transaction history.
With persistence enabled, webhooks keep subscription state in your application database.

Upgrading an existing integration from 1.x? Follow the
[migration guide](/code/sdks/better-auth/migration#upgrading-from-1-x) before deploying 2.0.

> [card] [Quickstart](/code/sdks/better-auth/quickstart)
>
> Install the plugin and complete a subscription checkout.

> [card] [Configuration](/code/sdks/better-auth/configuration)
>
> Choose persistence, configure the client, and generate the database schema.

> [card] [Client API](/code/sdks/better-auth/client)
>
> Create checkouts, open the customer portal, and query billing state.

> [card] [Webhooks and access](/code/sdks/better-auth/webhooks)
>
> Synchronize subscriptions and run your own access-control logic.

> [card] [Server API](/code/sdks/better-auth/server)
>
> Call Creem from Server Actions, route handlers, or other trusted code.

> [card] [Package source](https://github.com/armitage-labs/creem/tree/main/packages/integrations/better-auth)
>
> Browse the source, tests, and runnable Next.js example.

## What the plugin provides

* Checkout sessions tied to the authenticated user
* Creem customer IDs stored on Better Auth users
* Subscription records synchronized from verified webhooks
* A customer portal for invoices, payment methods, and subscriptions
* Subscription cancellation and retrieval
* Transaction history scoped to the signed-in customer
* High-level callbacks for granting and revoking application access
* One-trial-per-user tracking when persistence is enabled
* Direct server-side helpers when a Better Auth endpoint is not the right fit

## Requirements

* A Creem account and API key
* A Better Auth application
* A database supported by Better Auth when using subscription persistence

> [!NOTE]
>
> Test and production environments use different Creem API keys. Start with a test-mode key and set
> `testMode: true` while developing.

## Choose an integration path

For most applications, use the Better Auth server and client plugins with
`persistSubscriptions: true`. This gives you session-aware endpoints, automatic customer mapping,
local access checks, and webhook-driven subscription state. Checkout can also run without a
session when you provide the required customer context.

Use the exports from `@creem_io/better-auth/server` when you need to call Creem directly from
trusted server code. Direct helpers do not infer the signed-in user or automatically persist their
result; your application supplies customer identifiers and enforces authorization.

## Next step

Follow the [quickstart](/code/sdks/better-auth/quickstart) to add the plugin, generate its schema,
and create your first checkout.

---

# Quickstart
Source: https://docs.creem.io/code/sdks/better-auth/quickstart

Install the Creem Better Auth plugin and create an authenticated checkout.

This guide uses subscription persistence, the recommended setup for most applications. It stores
Creem customer and subscription identifiers in your Better Auth database and keeps them current
through webhooks.

## 1. Install the plugin

```bash npm theme={null}
npm install @creem_io/better-auth better-auth@^1.5.6
```

```bash pnpm theme={null}
pnpm add @creem_io/better-auth better-auth@^1.5.6
```

```bash yarn theme={null}
yarn add @creem_io/better-auth better-auth@^1.5.6
```

```bash bun theme={null}
bun add @creem_io/better-auth better-auth@^1.5.6
```

Better Auth `^1.5.6` is required for native endpoint type inference. The Creem TypeScript SDK is
included as a dependency of the plugin.

## 2. Configure the server plugin

Add your test API key and a webhook signing secret to the server environment:

```bash .env theme={null}
CREEM_API_KEY=creem_test_...
CREEM_WEBHOOK_SECRET=whsec_...
```

Register the plugin in your Better Auth configuration:

```typescript lib/auth.ts theme={null}
import { creem } from "@creem_io/better-auth";
import { betterAuth } from "better-auth";

export const auth = betterAuth({
  database: {
    // Your Better Auth database configuration
  },
  plugins: [
    creem({
      apiKey: process.env.CREEM_API_KEY!,
      webhookSecret: process.env.CREEM_WEBHOOK_SECRET!,
      testMode: true,
      defaultSuccessUrl: "/billing/success",
      persistSubscriptions: true,
    }),
  ],
});
```

The webhook endpoint is registered only when `webhookSecret` is present.

## 3. Generate the database schema

The plugin adds `creemCustomerId` and `hadTrial` to the Better Auth user model and creates a
`creem_subscription` model. With Better Auth's built-in Kysely adapter, apply the schema directly:

```bash theme={null}
npx @better-auth/cli migrate
```

When Prisma, Drizzle, or another ORM owns your schema, generate the schema instead and apply it with
that ORM's migration tooling:

```bash theme={null}
npx @better-auth/cli generate
```

See the
[Better Auth database documentation](https://www.better-auth.com/docs/concepts/database) when your
adapter requires manual migration steps.

## 4. Configure the client plugin

```typescript lib/auth-client.ts theme={null}
import { creemClient } from "@creem_io/better-auth/client";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  plugins: [creemClient()],
});
```

The client plugin infers endpoint inputs and `session.user.creemCustomerId` through Better Auth.

If client and server are separate applications, install `@creem_io/better-auth` in both.

## 5. Create a checkout

The signed-in user's email is used when no customer is supplied. Their Better Auth user ID is added
to checkout metadata as `referenceId`. Navigation is manual by default; pass `redirect: true`
to let Better Auth navigate automatically.

```tsx app/pricing/subscribe-button.tsx theme={null}
"use client";

import { authClient } from "@/lib/auth-client";

export function SubscribeButton({ productId }: { productId: string }) {
  const subscribe = async () => {
    const { data, error } = await authClient.creem.createCheckout({
      productId,
      successUrl: "/billing/success",
    });

    if (error) {
      throw new Error(error.message);
    }

    if (data?.url) {
      window.location.assign(data.url);
    }
  };

  return <button onClick={subscribe}>Subscribe</button>;
}
```

## 6. Register the webhook

In the Creem dashboard, point a test-mode webhook at:

```text theme={null}
https://your-domain.com/api/auth/creem/webhook
```

`/api/auth` is Better Auth's default base path. Use your configured base path if you changed it.
For local development, expose the application over HTTPS with a tunnel and register that URL.

Once Creem delivers subscription events, the plugin updates the local subscription record. You can
also add [access callbacks](/code/sdks/better-auth/webhooks) for application-specific provisioning.

## Continue

> [card] [Configuration](/code/sdks/better-auth/configuration)
>
> Review every plugin option and persistence behavior.

> [card] [Client API](/code/sdks/better-auth/client)
>
> Add the portal, cancellation, access checks, and transaction history.

---

# Configuration
Source: https://docs.creem.io/code/sdks/better-auth/configuration

Configure the Creem Better Auth server and client plugins, persistence, and database schema.

## Server options

Pass these options to `creem()` in your Better Auth configuration:

| Option | Type | Default | Description |
| - | - | - | - |
| `apiKey` | `string` | Required | Creem API key for the selected environment. Keep it on the server. |
| `webhookSecret` | `string` | — | Signing secret used to verify Creem webhooks. The webhook endpoint is omitted when this is not set. |
| `testMode` | `boolean` | `false` | Uses `https://test-api.creem.io` instead of the production API. |
| `defaultSuccessUrl` | `string` | — | Checkout return URL used when a request does not provide `successUrl`. Relative and absolute URLs are supported. |
| `persistSubscriptions` | `boolean` | `true` | Adds the plugin schema and synchronizes customer and subscription data from webhooks. |
| `schema` | `CreemSchemaOverrides` | — | Physical model and column name overrides for existing plugin fields. |

Webhook callback options are covered in [Webhooks and access](/code/sdks/better-auth/webhooks).

```typescript lib/auth.ts theme={null}
import { creem } from "@creem_io/better-auth";
import { betterAuth } from "better-auth";

export const auth = betterAuth({
  database: {
    // Your database configuration
  },
  plugins: [
    creem({
      apiKey: process.env.CREEM_API_KEY!,
      webhookSecret: process.env.CREEM_WEBHOOK_SECRET!,
      testMode: process.env.NODE_ENV !== "production",
      defaultSuccessUrl: "/billing/success",
      persistSubscriptions: true,
    }),
  ],
});
```

> [!WARNING]
>
> `testMode` defaults to `false`. Do not pair a test API key with production mode or a production
> API key with test mode.

## Persistence mode

Persistence is enabled unless you explicitly set `persistSubscriptions: false`. The plugin then:

* adds its models and fields to the Better Auth schema;
* associates a Creem customer ID with the signed-in user;
* writes subscription state received through verified webhooks;
* checks local subscription records in `hasAccessGranted()`;
* records whether a user has already received a trial.

After enabling persistence or upgrading to a version that changes the schema, use the command for
your database workflow. The built-in Kysely adapter can apply the migration directly:

```bash theme={null}
npx @better-auth/cli migrate
```

For Prisma, Drizzle, or another ORM-managed schema, generate the schema and then apply it with the
ORM's migration tooling:

```bash theme={null}
npx @better-auth/cli generate
```

### Added models and fields

The `creem_subscription` model contains:

| Field | Type | Notes |
| - | - | - |
| `productId` | string | Creem product ID |
| `referenceId` | string | Better Auth user ID or another application reference |
| `creemCustomerId` | string, optional | Creem customer ID |
| `creemSubscriptionId` | string, optional | Creem subscription ID |
| `creemOrderId` | string, optional | Creem order ID |
| `status` | string | Defaults to `pending` |
| `periodStart` | date, optional | Current billing period start |
| `periodEnd` | date, optional | Current billing period end |
| `cancelAtPeriodEnd` | boolean, optional | Synchronized from status by subscription webhooks and checkout writes: `true` for `scheduled_cancel`, otherwise `false` |

Existing records are not automatically backfilled. `cancelAtPeriodEnd` may remain unset or stale
until a subsequent event updates the record. Access checks use `status` and `periodEnd`.

The plugin extends the Better Auth `user` model with:

| Field | Type | Notes |
| - | - | - |
| `creemCustomerId` | string, optional | Customer used for portal and customer-scoped requests |
| `hadTrial` | boolean, optional | Defaults to `false`; set after the user enters a trial |

### Without persistence

Set `persistSubscriptions: false` when your application owns subscription storage or does not need
local billing state:

```typescript theme={null}
creem({
  apiKey: process.env.CREEM_API_KEY!,
  webhookSecret: process.env.CREEM_WEBHOOK_SECRET!,
  persistSubscriptions: false,
});
```

No plugin schema is added: neither subscription models nor Creem user fields are registered.
No plugin customer, trial, or subscription data is written. `hasAccessGranted()` cannot
determine access in this mode, so implement access checks in your own data layer. Other endpoints
can still call Creem, provided they receive or can resolve the required customer or subscription
identifier.

Mirror this option in your client configuration so session types do not promise fields that the
server has not registered:

```typescript theme={null}
const authClient = createAuthClient({
  plugins: [creemClient({ persistSubscriptions: false })],
});
```

### Custom model and column names

With persistence enabled, `schema` maps existing logical names to physical database names:

```typescript theme={null}
creem({
  apiKey: process.env.CREEM_API_KEY!,
  schema: {
    creem_subscription: {
      modelName: "billing_subscription",
      fields: { referenceId: "user_id" },
    },
    user: {
      fields: { creemCustomerId: "creem_customer_id" },
    },
  },
});
```

Field mappings are strings, not field definition objects. They rename existing models and columns;
they do not add models, add fields, or change their types. The logical names in session and endpoint
types stay the same. Overrides are ignored when persistence is disabled. Each server plugin instance
has its own schema, so overrides do not affect other instances.

## Client options

The standard Better Auth client infers the Creem endpoints from `creemClient()`:

```typescript lib/auth-client.ts theme={null}
import { creemClient } from "@creem_io/better-auth/client";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  plugins: [creemClient()],
});
```

`baseURL` is optional when the client calls the same origin. Use Better Auth's client import for
your framework, such as `better-auth/react` for React.

The standard client infers Creem endpoint inputs and successful responses. With persistence enabled
(the default), it also infers `session.user.creemCustomerId` and `session.user.hadTrial`. The client
option `persistSubscriptions` must match the server option; it controls types only and cannot enable
server persistence.

`createCreemAuthClient` remains exported but is deprecated. Replace it with your framework's standard
`createAuthClient` while keeping `creemClient()` in the plugins array. See the
[2.0 migration guide](/code/sdks/better-auth/migration) for response handling changes.

---

# Server API
Source: https://docs.creem.io/code/sdks/better-auth/server

Call Creem directly from Server Actions, route handlers, and other trusted server code.

The `@creem_io/better-auth/server` entry point provides direct Creem helpers for code that does not
need to go through a Better Auth endpoint.

> [!WARNING]
>
> These helpers use your secret API key and must run on the server. They do not automatically infer
> the signed-in user. Authenticate the request and authorize every customer or subscription ID
> before calling them.

## Configure the environment

```typescript theme={null}
const creemConfig = {
  apiKey: process.env.CREEM_API_KEY!,
  testMode: process.env.NODE_ENV !== "production",
};
```

## Create a checkout

Unlike the client endpoint, the direct helper requires customer information because it has no
Better Auth session to inspect.

```typescript theme={null}
"use server";

import { createCheckout } from "@creem_io/better-auth/server";
import { redirect } from "next/navigation";

export async function startCheckout(productId: string) {
  const user = await requireUser();

  const { url } = await createCheckout(creemConfig, {
    productId,
    customer: { email: user.email },
    successUrl: "/billing/success",
    metadata: { referenceId: user.id },
    skipTrial: user.hadTrial,
  });

  redirect(url);
}
```

## Open the customer portal

```typescript theme={null}
import { createPortal } from "@creem_io/better-auth/server";

const user = await requireUser();
const { url } = await createPortal(creemConfig, user.creemCustomerId);
```

Verify that the stored customer ID belongs to the authenticated account.

## Manage subscriptions

```typescript theme={null}
import { cancelSubscription, retrieveSubscription } from "@creem_io/better-auth/server";

await requireSubscriptionOwner(subscriptionId);

const subscription = await retrieveSubscription(creemConfig, subscriptionId);
const result = await cancelSubscription(creemConfig, subscriptionId);
```

## Search transactions

```typescript theme={null}
import { searchTransactions } from "@creem_io/better-auth/server";

const user = await requireUser();
const result = await searchTransactions(creemConfig, {
  customerId: user.creemCustomerId,
  pageNumber: 1,
  pageSize: 20,
});
```

## Create a raw SDK client

Use `createCreemClient()` when the helper functions do not cover the API operation you need:

```typescript theme={null}
import { createCreemClient } from "@creem_io/better-auth/server";

const creem = createCreemClient(creemConfig);
const subscription = await creem.subscriptions.get({ subscriptionId: "sub_..." });
```

For general SDK coverage, see the [TypeScript SDK documentation](/code/sdks/typescript).

## Utility functions

The server entry point also exports:

| Function | Purpose |
| - | - |
| `isActiveSubscription(status)` | Returns `true` for `active`, `trialing`, or `paid`. |
| `formatCreemDate(timestamp)` | Converts a Unix timestamp in seconds to a JavaScript `Date`. |
| `getDaysUntilRenewal(timestamp)` | Calculates whole days until a Unix timestamp. |
| `validateWebhookSignature(payload, signature, secret)` | Validates a `creem-signature` header against the raw request body. |

`checkSubscriptionAccess()` and `getActiveSubscriptions()` are also exported, but their database
mode expects a raw query-builder interface that is not compatible with every Better Auth adapter.
Prefer the authenticated `hasAccessGranted()` endpoint or query your own database through its
supported adapter API. These server helpers only recognize `active`, `trialing`, and `paid`;
they do not evaluate scheduled cancellation deadlines or payment grace periods. Use
[`hasAccessGranted()`](/code/sdks/better-auth/client#check-access) for those access decisions.

## Call Better Auth endpoints on the server

Calls through `auth.api` use the same endpoints as the browser client. Pass the current request's
headers for session authentication. Unlike browser client results, failed direct calls throw a
Better Auth `APIError`:

```typescript theme={null}
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";

try {
  const portal = await auth.api.createPortal({
    headers: request.headers,
    body: { redirect: false },
  });
  console.log(portal.url);
} catch (error) {
  if (error instanceof APIError) {
    console.error(error.status, error.body?.message);
  } else {
    throw error;
  }
}
```

Pass `asResponse: true` when you need an HTTP `Response` instead. Check `response.ok` and
`response.status`; error JSON contains `message`, replacing the previous `error` field. This applies
to checkout, portal, cancel, retrieve, transaction search, and access endpoints. The direct helpers
from `@creem_io/better-auth/server` keep their separate behavior.

---

# Client API
Source: https://docs.creem.io/code/sdks/better-auth/client

Create checkouts, open the billing portal, and manage Creem subscriptions through Better Auth.

The client plugin exposes billing methods under `authClient.creem`. Requests include the current
Better Auth session when one is available. Portal, subscription, transaction, and access endpoints
require a signed-in user; checkout can also be created without a session.

```typescript theme={null}
import { creemClient } from "@creem_io/better-auth/client";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  plugins: [creemClient()],
});
```

The plugin infers endpoint inputs, successful responses, and Creem session fields through Better Auth. The
`createCreemAuthClient` wrapper remains exported for compatibility but is deprecated.

Every method returns the Better Auth `{ data, error }` result shape. Handle `error` before using
`data`. A failed request returns `data: null` and an error containing `message`, `status`, and
`statusText`; successful response types do not contain an error alternative.

```typescript theme={null}
const { data, error } = await authClient.creem.createPortal();

if (error) {
  console.error(error.status, error.message);
} else if (data.url) {
  window.location.assign(data.url);
}
```

Creem session fields are inferred when persistence is enabled. If the server uses
`persistSubscriptions: false`, configure `creemClient({ persistSubscriptions: false })` too.
The client option controls inference; it does not change the server configuration.

## Create a checkout

Navigation is manual by default (`redirect: false`). Set `redirect: true` to let Better Auth
redirect to the checkout URL automatically.

```typescript theme={null}
const { data, error } = await authClient.creem.createCheckout({
  productId: "prod_...",
  units: 1,
  successUrl: "/billing/success",
  discountCode: "LAUNCH20",
  metadata: { plan: "pro" },
});

if (!error && data?.url) {
  window.location.assign(data.url);
}
```

| Input | Required | Description |
| - | - | - |
| `productId` | Yes | Product to purchase. |
| `requestId` | No | Idempotency key for retrying checkout creation. |
| `units` | No | Positive unit count; defaults to `1`. |
| `discountCode` | No | Active Creem discount code. |
| `customer.email` | No | Defaults to the signed-in user's email. |
| `customFields` | No | Up to three text or checkbox fields shown during checkout. |
| `successUrl` | No | Overrides `defaultSuccessUrl` for this checkout. |
| `redirect` | No | Redirect automatically when `true`; defaults to `false`. |
| `metadata` | No | Application metadata. The signed-in user ID is added as `referenceId`. |

> [!NOTE]
>
> `customField` is a deprecated alias for `customFields`. New code should use `customFields`.

## Open the customer portal

```typescript theme={null}
const { data, error } = await authClient.creem.createPortal();

if (!error && data?.url) {
  window.location.assign(data.url);
}
```

To redirect automatically, use `await authClient.creem.createPortal({ redirect: true })`.
The default is `redirect: false`, which returns the URL for manual navigation.

With persistence enabled, omit `customerId` so the plugin uses the current user's stored
`creemCustomerId`. The endpoint also accepts an explicit customer ID, but it does not verify that
the ID belongs to the signed-in user. Do not pass a value obtained from untrusted client input.

## Check access

`hasAccessGranted()` reads the signed-in user's persisted subscriptions. It grants access for
`active`, `trialing`, or `paid` records. A `scheduled_cancel`, `past_due`, or `unpaid` subscription also
retains access while its `periodEnd` is still in the future, so customers can use time they have
already paid for. A `canceled` subscription no longer grants access.

```typescript theme={null}
const { data, error } = await authClient.creem.hasAccessGranted();

if (!error && data?.hasAccessGranted) {
  console.log("Access granted", data.subscription);
}
```

On success, `data.hasAccessGranted` is a boolean. A signed-out request returns an error with status
`401`, disabled persistence returns `400`, and a failed database check returns `500`. These failures
return `data: null`, so check `error` before reading the access result. Do not grant access when the
check fails.

## Cancel a subscription

```typescript theme={null}
const { data, error } = await authClient.creem.cancelSubscription({
  id: "sub_...",
});
```

The published client type requires the subscription ID. The endpoint does not consistently verify
ownership of caller-supplied IDs, so derive the ID from billing state already authorized for the
signed-in user. Use the returned `success` and `message` fields to update the interface.

## Retrieve a subscription

```typescript theme={null}
const { data, error } = await authClient.creem.retrieveSubscription({
  id: "sub_...",
});
```

The result includes the subscription status, customer, product, billing dates, and metadata.
Customer and product values can be IDs or expanded objects; narrow their types before reading
object properties. Dates returned over HTTP are serialized values, so convert them with `new Date()`
when you need date methods instead of assuming a JavaScript `Date` instance.
As with cancellation, do not accept the subscription ID from an untrusted caller without checking
that it belongs to the signed-in account.

## Search transactions

```typescript theme={null}
const { data, error } = await authClient.creem.searchTransactions({
  productId: "prod_...",
  pageNumber: 1,
  pageSize: 20,
});

for (const transaction of data?.items ?? []) {
  console.log(transaction.id, transaction.status, transaction.amount);
}
```

The response contains `data.items` and `data.pagination`; it does not expose the SDK page iterator.

Available filters are `customerId`, `productId`, `orderId`, `pageNumber`, and `pageSize`. When
`customerId` is omitted, the endpoint uses the customer associated with the signed-in user. Prefer
that default: an explicit customer ID is not checked against the current user.

## Type exports

Client input and result types can be imported from the package root or client entry point:

```typescript theme={null}
import type {
  CancelSubscriptionInput,
  CreateCheckoutInput,
  CreatePortalInput,
  HasAccessGrantedResponse,
  RetrieveSubscriptionInput,
  SearchTransactionsInput,
} from "@creem_io/better-auth";
```

---

# Webhooks and access
Source: https://docs.creem.io/code/sdks/better-auth/webhooks

Verify Creem webhooks, synchronize subscription state, and provision application access.

When `webhookSecret` is configured, the plugin registers a verified webhook handler at:

```text theme={null}
/api/auth/creem/webhook
```

`/api/auth` is Better Auth's default base path. The plugin route itself is `/creem/webhook`.

Add the full public URL in the Creem dashboard. Test-mode webhooks and production webhooks have
separate configuration and signing secrets.

## Persist subscription state

With `persistSubscriptions: true`, verified webhook events update the plugin's local customer and
subscription fields. Your application can query that state through `hasAccessGranted()` without
making a Creem API request on each page load.

Webhook delivery is asynchronous. Treat the success redirect as confirmation that checkout
completed in the browser, not as the source of truth for granting durable access.

## Grant and revoke access

Use the high-level callbacks for application-specific provisioning:

```typescript lib/auth.ts theme={null}
creem({
  apiKey: process.env.CREEM_API_KEY!,
  webhookSecret: process.env.CREEM_WEBHOOK_SECRET!,
  persistSubscriptions: true,

  onGrantAccess: async ({ reason, customer, product, metadata }) => {
    const userId = metadata?.referenceId;
    if (typeof userId !== "string") return;

    await setPlanAccess({
      userId,
      productId: product.id,
      enabled: true,
      reason,
    });
  },

  onRevokeAccess: async ({ reason, product, metadata }) => {
    const userId = metadata?.referenceId;
    if (typeof userId !== "string") return;

    await setPlanAccess({
      userId,
      productId: product.id,
      enabled: false,
      reason,
    });
  },
});
```

`onGrantAccess` runs with one of these reasons:

* `subscription_active`
* `subscription_trialing`
* `subscription_paid`

`onRevokeAccess` runs with:

* `subscription_paused`
* `subscription_expired`
* `subscription_canceled`

`subscription.scheduled_cancel` preserves access until `current_period_end_date`. With persistence
enabled, the plugin stores `status: "scheduled_cancel"` and `cancelAtPeriodEnd: true`;
`hasAccessGranted()` returns false once that period ends, even if the final webhook is delayed.
This event calls `onSubscriptionScheduledCancel` without calling `onGrantAccess` or `onRevokeAccess`.

`subscription.canceled` means the subscription has ended. It calls both `onRevokeAccess` and
`onSubscriptionCanceled`, and the access check denies that subscription.
When cancellation is undone or finalized, subsequent subscription
events synchronize the status and clear `cancelAtPeriodEnd` when the status is no longer
`scheduled_cancel`.

With persistence enabled, delayed scheduled-cancellation updates cannot change a stored `canceled`
or `expired` subscription back to `scheduled_cancel`. Ignored `subscription.scheduled_cancel`
events do not invoke `onSubscriptionScheduledCancel`.
The general `onSubscriptionUpdate` callback still receives `subscription.update` events,
including those whose scheduled status was ignored by persistence.

If you manage access outside the plugin database, store the scheduled period end and enforce it
in your own access checks.

> [!WARNING]
>
> Webhooks can be retried or delivered more than once. Make every callback idempotent: applying the
> same event twice must produce the same final state.

## Event-specific callbacks

Use event-specific callbacks when you need more than the high-level access decision:

| Callback | Event |
| - | - |
| `onCheckoutCompleted` | `checkout.completed` |
| `onRefundCreated` | `refund.created` |
| `onDisputeCreated` | `dispute.created` |
| `onSubscriptionActive` | `subscription.active` |
| `onSubscriptionTrialing` | `subscription.trialing` |
| `onSubscriptionCanceled` | `subscription.canceled` |
| `onSubscriptionScheduledCancel` | `subscription.scheduled_cancel` |
| `onSubscriptionPaid` | `subscription.paid` |
| `onSubscriptionExpired` | `subscription.expired` |
| `onSubscriptionUnpaid` | `subscription.unpaid` |
| `onSubscriptionUpdate` | `subscription.update` |
| `onSubscriptionPastDue` | `subscription.past_due` |
| `onSubscriptionPaused` | `subscription.paused` |

Each callback receives normalized event data followed by the Better Auth endpoint context:

```typescript theme={null}
creem({
  apiKey: process.env.CREEM_API_KEY!,
  webhookSecret: process.env.CREEM_WEBHOOK_SECRET!,
  onSubscriptionPastDue: async (subscription, betterAuthContext) => {
    console.warn("Payment needs attention", subscription.id);
  },
});
```

## Trial tracking

Persistence adds `hadTrial` to the user model. When a user enters a trial, the plugin records it and
can tell Creem to skip later trials for that user. This protects the Better Auth account boundary;
it is not a substitute for any additional identity or abuse controls your product requires.

## Custom webhook handlers

Most applications should use the plugin route. If you own a separate webhook route, verify the raw
body before parsing it:

```typescript theme={null}
import { validateWebhookSignature } from "@creem_io/better-auth/server";

export async function POST(request: Request) {
  const payload = await request.text();
  const signature = request.headers.get("creem-signature");

  const valid = await validateWebhookSignature(
    payload,
    signature,
    process.env.CREEM_WEBHOOK_SECRET!,
  );

  if (!valid) {
    return new Response("Invalid signature", { status: 401 });
  }

  const event = JSON.parse(payload);
  // Process the verified event idempotently.
  return new Response(null, { status: 204 });
}
```

Do not configure both the plugin route and a custom route for the same webhook unless duplicate
processing is intentional.

---

# Migration
Source: https://docs.creem.io/code/sdks/better-auth/migration

Upgrade the Creem Better Auth plugin from 1.x to 2.0: redirects, native clients, errors, persistence, and cancellation access.

Use this guide when upgrading an existing `@creem_io/better-auth` integration. For a new
integration, start with the [quickstart](/code/sdks/better-auth/quickstart).

## Upgrading from 1.x

Version 2.0 changes checkout navigation and endpoint error handling, improves native client types,
and distinguishes scheduled cancellation from final cancellation in webhook callbacks and persisted
access checks. Review the client, server, and webhook changes below before deploying.

No database schema migration is required for unchanged default persistence settings. If you use
custom schema mappings, review the mapping changes below against your existing database.

### Upgrade Better Auth alongside the plugin

Version 2.0 requires Better Auth `^1.5.6`. The native inferred endpoint declarations depend on
Better Auth types that are not available at the previous minimum of 1.3.34. Upgrade both packages
together, including in separate server and client applications:

```bash theme={null}
pnpm add @creem_io/better-auth@^2 better-auth@^1.5.6
```

### Update checkout and portal navigation

Checkout and portal methods now default to `redirect: false`. Existing calls that relied on
automatic navigation must explicitly opt in:

```typescript theme={null}
await authClient.creem.createCheckout({
  productId: "prod_...",
  redirect: true,
});

await authClient.creem.createPortal({ redirect: true });
```

For manual navigation, omit `redirect` or set it to `false`, handle `error`, and navigate using
`data.url`:

```typescript theme={null}
const { data, error } = await authClient.creem.createCheckout({
  productId: "prod_...",
});

if (error) {
  console.error(error.status, error.message);
} else if (data.url) {
  window.location.assign(data.url);
}
```

### Migrate to the native client

`createCreemAuthClient` is deprecated but remains exported. Replace it with the standard Better Auth
client for your framework and keep the Creem client plugin:

```typescript theme={null}
import { createAuthClient } from "better-auth/react";
import { creemClient } from "@creem_io/better-auth/client";

export const authClient = createAuthClient({
  plugins: [creemClient()],
});
```

The native client infers inputs and successful responses for all six Creem methods, plus
`session.user.creemCustomerId` and `session.user.hadTrial` when persistence is enabled. Error
payloads no longer appear as alternatives inside the successful `data` type, so checks such as
`"url" in data` are unnecessary after handling `error`.

Native types follow the endpoint's actual SDK response. Customer or product values can be IDs or
expanded objects; narrow them before reading properties. Date values received over HTTP are
serialized, not JavaScript `Date` instances. For example:

```typescript theme={null}
const { data, error } = await authClient.creem.retrieveSubscription({
  id: "sub_...",
});

if (!error && data) {
  const productId = typeof data.product === "string" ? data.product : data.product.id;
  console.log(productId);
}
```

### Update transaction response paths

The Better Auth `searchTransactions()` endpoint now returns the transaction page directly as
`{ items, pagination }`, matching the documented client contract. If you previously used the native
client or raw endpoint's SDK iterator envelope, change `data.result.items` to `data.items` and
`data.result.pagination` to `data.pagination`. The HTTP endpoint does not expose iterator methods.
The standalone helper from `@creem_io/better-auth/server` is unchanged.

### Update endpoint error handling

Failures from `createCheckout`, `createPortal`, `cancelSubscription`, `retrieveSubscription`,
`searchTransactions`, and `hasAccessGranted` now use Better Auth's `APIError` mechanism. Existing
HTTP status codes are preserved, but the error contract changes:

| Caller | 2.0 failure handling |
| - | - |
| `authClient.creem.*` | Handle `{ data: null, error }`; read `error.message` and `error.status`. |
| Direct `auth.api.*` call | Catch a thrown `APIError` from `better-auth/api`. |
| Raw HTTP or `auth.api.*({ asResponse: true })` | Check the response status and read `message` from error JSON, replacing the old `error` field. |

Do not check `data.error` or assume a failed direct server call resolves to an error object.
`hasAccessGranted()` returns `data.hasAccessGranted` as a boolean on success. Signed-out requests (`401`), disabled persistence
(`400`), and failed checks (`500`) use the error path with `data: null` instead of an indeterminate
access result. Treat an error as a failed check, not authorization.

See the [Server API](/code/sdks/better-auth/server#call-better-auth-endpoints-on-the-server) for a
`try`/`catch` example. Helpers imported from `@creem_io/better-auth/server` are separate from these
Better Auth endpoints and retain their own behavior.

### Match persistence configuration and review schema mappings

The full persistence opt-out remains supported. A server configured with
`persistSubscriptions: false` registers neither subscription models nor Creem user fields and
performs no plugin customer, trial, or subscription writes. Mirror that setting in the client so
its session types match the server:

```typescript theme={null}
const authClient = createAuthClient({
  plugins: [creemClient({ persistSubscriptions: false })],
});
```

This client option controls inference only; it does not change the server's behavior. Leave both
plugins at their defaults when using persistence. If you store billing data yourself, read it
through your own typed data layer instead of expecting Creem fields on the plugin session.

The `schema` option now correctly types physical name mappings for existing plugin models and
fields. Field overrides are column-name strings, not Better Auth field definition objects:

```typescript theme={null}
creem({
  apiKey: process.env.CREEM_API_KEY!,
  schema: {
    creem_subscription: {
      modelName: "billing_subscription",
      fields: { referenceId: "user_id" },
    },
    user: { fields: { creemCustomerId: "creem_customer_id" } },
  },
});
```

Update any object-shaped field overrides to string mappings. This option does not add models or
fields or change their logical types, and it is ignored when persistence is disabled. Each plugin
instance now applies overrides independently. If you change physical names during the upgrade,
check your generated ORM schema and apply the corresponding database migration before deployment.

### Cancellation and access changes

| Behavior | 1.x | 2.0 |
| - | - | - |
| `subscription.scheduled_cancel` webhook | Rejected with HTTP 400 | Accepted; persists the scheduled status and calls the optional `onSubscriptionScheduledCancel` callback |
| Access from a stored `scheduled_cancel` subscription | Does not grant access | Grants access only before its stored `periodEnd` |
| Access from a stored `canceled` subscription | Grants access until its stored `periodEnd` | Does not grant access |
| `subscription.canceled` callbacks | Calls `onSubscriptionCanceled` | Calls `onRevokeAccess` with `subscription_canceled`, then `onSubscriptionCanceled` |

Access behavior in this table refers to `hasAccessGranted()` with persistence enabled. The
existing `past_due` and `unpaid` period-end grace behavior is unchanged. The direct
[server helpers](/code/sdks/better-auth/server) retain their documented active-status scope.

### Update your callbacks

Add `subscription_canceled` to any exhaustive switches or mappings over `RevokeAccessReason` or
`AccessChangeReason`. If your `onRevokeAccess` handler already handles every reason the same way,
it will now also run for final cancellation.

If you currently revoke access in `onSubscriptionCanceled`, move that logic into
`onRevokeAccess`, or ensure that calling both handlers has the same effect as calling one.
Keep handlers idempotent because webhooks can be delivered more than once. These callback
changes also apply when `persistSubscriptions: false`.

Scheduling cancellation does not invoke `onGrantAccess` or `onRevokeAccess`. If you manage
entitlements outside the plugin database, use `onSubscriptionScheduledCancel` to store the
period end and enforce it in your own access checks. See
[Webhooks and access](/code/sdks/better-auth/webhooks) for callback examples and retry behavior.

### Review existing records and entitlements

The new access policy applies to existing records as soon as you deploy 2.0. Upgrading does not
replay webhooks or invoke `onRevokeAccess` for records already stored as `canceled`.

Before deploying:

1. Review local canceled records that currently grant access and compare them with the
   subscription's current state in Creem. Correct stale local state from that source; do not
   relabel a canceled subscription as scheduled solely because its stored period end is in the future.
2. If you store entitlements separately, reconcile them with the current subscription state.
   Do not rely on a new revoke callback arriving solely because you upgraded the package.
3. Check any custom use of `cancelAtPeriodEnd`. Existing flags are not automatically backfilled;
   subsequent subscription webhooks and checkout writes synchronize the flag. The plugin's
   access checks use `status` and `periodEnd`.

> [!NOTE]
>
> An existing canceled record can still have a future `periodEnd`. In this edge case, upgrading
> stops that record from granting access immediately, rather than waiting for the stored date.

### Install and verify

After updating your handlers and reviewing existing state, install the new major version:

```bash theme={null}
pnpm add @creem_io/better-auth@^2 better-auth@^1.5.6
```

Run your application's typecheck to catch native response types, persistence options, schema mappings,
and exhaustive reason checks that need updating. Verify manual and automatic checkout/portal navigation,
client error handling, and any direct `auth.api` error handling. In test
mode, verify that scheduled cancellation preserves access before the period end, that access
ends at the period boundary, and that final cancellation invokes your revoke logic without
duplicate side effects. If you manage entitlements separately, verify those access checks too.

---

