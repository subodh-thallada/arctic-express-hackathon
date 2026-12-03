<!-- Extracted verbatim from https://docs.creem.io/llms-full.txt, fetched 2026-12-02. Pages joined in order below. -->

# TypeScript
Source: https://docs.creem.io/code/sdks/typescript

The official Creem TypeScript SDK with full API access, all endpoints, and maximum flexibility for advanced integrations.

> [!NOTE]
>
> This is the **creem** core package with full API access and advanced configuration options.

> [card] [Upgrading from creem 1.x?](https://github.com/armitage-labs/creem/blob/main/packages/sdk/MIGRATION.md)
>
> In 2.0 every method takes one request object. The migration guide lists every call next to its new
> form.

> [card] [Migrating from creem_io?](/code/sdks/migrate-from-creem-io)
>
> Follow the migration guide to replace the deprecated wrapper with the core `creem` SDK.

## Overview

The `creem` package is the official TypeScript SDK for the Creem API, providing:

* **Full API coverage** with all available endpoints
* **Type-safe** with comprehensive TypeScript definitions
* **Standalone functions** optimized for tree-shaking
* **Configurable retry strategies** with backoff options
* **Custom HTTP client** support
* **Environment selection** for production and test environments
* **Debug logging** for development

***

## Installation

Install with your preferred package manager:

```bash npm theme={null}
npm install creem
```

```bash yarn theme={null}
yarn add creem
```

```bash pnpm theme={null}
pnpm add creem
```

```bash bun theme={null}
bun add creem
```

***

## Quick Start

```ts theme={null}
import { Creem } from "creem";

const creem = new Creem({
  apiKey: process.env.CREEM_API_KEY!,
});

// Retrieve a product
const product = await creem.products.get({ id: "prod_7CIbZEZnRC5DWibmoOboOu" });
console.log(product);

// Create a checkout session
const checkout = await creem.checkouts.create({
  productId: "prod_xxxxx",
  successUrl: "https://yourapp.com/success",
  metadata: {
    userId: "user_123",
  },
});
console.log(checkout.checkoutUrl); // Redirect user to this URL
```

***

### Environment Variables

We recommend storing your credentials in environment variables:

```bash theme={null}
CREEM_API_KEY=your_api_key
# Optional: enable debug logs from the SDK
CREEM_DEBUG=true
```

***

## API Resources

The SDK organizes all operations into logical resources:

### Products

```ts theme={null}
// List products
const productPage = await creem.products.search({ pageNumber: 1, pageSize: 10 });
const products = productPage.result.items;

// Get a product
const product = await creem.products.get({ id: "prod_7CIbb..." });

// Create a product
const createdProduct = await creem.products.create({
  createProductRequestEntity: {
    name: "Test Product",
    description: "Test Product Description",
    price: 1000, // In cents
    currency: "USD",
    billingType: "recurring",
    billingPeriod: "every-month",
  },
});

// Search products
const productsPage = await creem.products.search({ pageNumber: 1, pageSize: 10 });
console.log(productsPage.result.items);
```

### Checkouts

```ts theme={null}
// Create a checkout session
const checkout = await creem.checkouts.create({
  productId: "prod_xxxxx",
  units: 2, // Optional: Number of units (default: 1)
  discountCode: "SUMMER2024", // Optional: Apply discount
  customer: {
    email: "customer@example.com", // Optional: Pre-fill customer info
  },
  customFields: [
    // Optional: Max 3 custom fields
    {
      key: "company",
      label: "Company Name",
      type: "text",
      optional: false,
    },
  ],
  successUrl: "https://yourapp.com/success",
  metadata: {
    userId: "user_123",
    source: "web",
  },
});

console.log(checkout.checkoutUrl); // Redirect user to this URL

// Get a checkout session
const retrievedCheckout = await creem.checkouts.retrieve({ checkoutId: "chck_1234567890" });
```

### Customers

```ts theme={null}
// List customers
const customerPage = await creem.customers.list({ pageNumber: 1, pageSize: 10 });
const customers = customerPage.result.items;

// Get a customer by ID
const customer = await creem.customers.retrieve({ customerId: "cust_abc123" });

// Get a customer by email
const customerByEmail = await creem.customers.retrieve({ email: "customer@example.com" });

// Create customer portal link
const portal = await creem.customers.generateBillingLinks({
  customerId: "cust_abc123",
});

console.log(portal.customerPortalLink); // Redirect user to portal
```

### Subscriptions

```ts theme={null}
// Get a subscription
const subscription = await creem.subscriptions.get({ subscriptionId: "sub_abc123" });

// Cancel a subscription
const canceledSubscription = await creem.subscriptions.cancel({
  id: "sub_abc123",
  cancelSubscriptionRequestEntity: {
    mode: "immediate",
  },
});

// Update a subscription (change units/seats)
const updated = await creem.subscriptions.update({
  id: "sub_abc123",
  updateSubscriptionRequestEntity: {
    items: [
      {
        id: "item_abc123", // Subscription item ID
        units: 5, // Update to 5 seats
      },
    ],
    updateBehavior: "proration-charge-immediately",
  },
});

// Upgrade a subscription to a different product
const upgraded = await creem.subscriptions.upgrade({
  id: "sub_abc123",
  upgradeSubscriptionRequestEntity: {
    productId: "prod_premium", // New product ID
    updateBehavior: "proration-charge-immediately",
  },
});
```

> [!NOTE]
>
> **Update Behavior Options:** - `proration-charge-immediately`: Calculate proration and charge
> immediately - `proration-charge`: Calculate proration and charge at next billing cycle -
> `proration-none`: No proration, just switch the plan

### Licenses

```ts theme={null}
// Activate a license
const license = await creem.licenses.activate({
  key: "license_key_here",
  instanceName: "Production Server",
});

console.log(license.instance?.id); // Use this instance ID for validation

// Validate a license
const validatedLicense = await creem.licenses.validate({
  key: "license_key_here",
  instanceId: "inst_abc123",
});

console.log(validatedLicense.status); // "active" | "inactive" | "expired" | "disabled"

// Deactivate a license
const deactivatedLicense = await creem.licenses.deactivate({
  key: "license_key_here",
  instanceId: "inst_abc123",
});
```

### Discounts

```ts theme={null}
// Create a discount code
const discount = await creem.discounts.create({
  name: "Summer Sale 2024",
  code: "SUMMER2024", // Optional: Auto-generated if not provided
  type: "percentage",
  percentage: 20, // 20% off
  duration: "forever", // "forever" | "once" | "repeating"
  maxRedemptions: 100,
  appliesToProducts: ["prod_xxxxx"],
});

// Retrieve a discount by ID
const discountById = await creem.discounts.get({ discountId: "disc_xxxxx" });

// Retrieve a discount by code
const discountByCode = await creem.discounts.get({ discountCode: "SUMMER2024" });

// Delete a discount
await creem.discounts.delete({ id: "disc_xxxxx" });
```

### Transactions

```ts theme={null}
// Get a transaction
const transaction = await creem.transactions.getById({ transactionId: "txn_xxxxx" });

// List transactions
const transactionPage = await creem.transactions.search({
  customerId: "cust_xxxxx",
  pageNumber: 1,
  pageSize: 50,
});
const transactions = transactionPage.result.items;
```

***

## Standalone functions (tree-shakable)

Every SDK method is also available as a standalone function. This is useful for browser / serverless environments where **bundle size** matters.

```ts theme={null}
import { CreemCore } from "creem/core.js";
import { productsGet } from "creem/funcs/productsGet.js";

// Use `CreemCore` for best tree-shaking performance.
const creem = new CreemCore({
  apiKey: process.env["CREEM_API_KEY"] ?? "",
});

const res = await productsGet(creem, "prod_1234567890");
if (!res.ok) throw res.error;

console.log(res.value);
```

***

## Webhooks

The `creem` TypeScript SDK includes helpers for verifying webhook signatures and parsing raw webhook payloads. It does not include opinionated access-management callbacks, so your application remains responsible for deciding which events grant or revoke access.

* If you're on Next.js, prefer the [`@creem_io/nextjs`](/code/sdks/nextjs) `Webhook` helper.
* Otherwise, use `constructWebhookEventEntity` in your HTTP endpoint:

```ts theme={null}
import { constructWebhookEventEntity } from "creem/webhooks";

const event = await constructWebhookEventEntity(rawBody, request.headers, {
  secret: process.env.CREEM_WEBHOOK_SECRET!,
});

switch (event.eventType) {
  case "checkout.completed":
    console.log(event.object.id);
    // Grant access, send email, update your database, etc.
    break;
  case "subscription.canceled":
    console.log(event.object.id);
    // Revoke access or mark the subscription as canceled.
    break;
}
```

***

## TypeScript Support

The SDK is written in TypeScript and provides comprehensive type definitions:

```ts theme={null}
import type {
  CheckoutEntity,
  CustomerEntity,
  ProductEntity,
  SubscriptionEntity,
  TransactionEntity,
  LicenseEntity,
  DiscountEntity,
} from "creem/models/components";
```

All API responses are fully typed, and the SDK automatically converts snake_case to camelCase for better TypeScript/JavaScript experience.

***

## Error Handling

The SDK throws errors when API calls fail. Always wrap SDK calls in try-catch blocks:

```ts theme={null}
try {
  const product = await creem.products.get({ id: "prod_xxxxx" });
} catch (error) {
  console.error("Failed to retrieve product:", error);
  // Handle error appropriately
}
```

***

## References

* [Creem SDK on GitHub](https://github.com/armitage-labs/creem/tree/main/packages/sdk)
* [Creem API Documentation](https://docs.creem.io/api-reference/introduction)
* [Creem Dashboard](https://creem.io/dashboard)
* [Webhook Setup Guide](https://docs.creem.io/code/webhooks)

***

> For feedback or issues, open a PR or issue in the [Creem monorepo](https://github.com/armitage-labs/creem/issues).

---

# SDK Wrapper (creem_io, deprecated)
Source: https://docs.creem.io/code/sdks/typescript-wrapper

Deprecated convenience wrapper SDK with helper functions for webhooks, access management, and simplified API interactions. Use the Core SDK (creem) for new integrations.

> [!WARNING]
>
> **Deprecation Notice:** The `creem_io` wrapper package is deprecated. Existing integrations will continue to work, but new integrations should use the [TypeScript SDK (creem)](/code/sdks/typescript). To update an existing integration, follow the [migration guide](/code/sdks/migrate-from-creem-io).

> [!NOTE]
>
> This page is kept as a reference for existing `creem_io` integrations.

> [card] [Migrate to the creem SDK](/code/sdks/migrate-from-creem-io)
>
> Replace `creem_io` imports, update API calls, and move webhook handling to the
> typed `creem` SDK helpers.

## Overview

The deprecated `creem_io` package is a convenience wrapper around the Creem API that provides:

* **Simplified webhook handling** with `onGrantAccess` and `onRevokeAccess` callbacks
* **Automatic signature verification** for webhook events
* **Type-safe event handlers** for all webhook events
* **Framework-agnostic** webhook processing

For new projects, use the [TypeScript SDK (creem)](/code/sdks/typescript), which is the recommended SDK with full API coverage and active support.

***

## Installation

For existing `creem_io` integrations, install with your preferred package manager:

```bash npm theme={null}
npm install creem_io
```

```bash yarn theme={null}
yarn add creem_io
```

```bash pnpm theme={null}
pnpm add creem_io
```

```bash bun theme={null}
bun add creem_io
```

***

## Quick Start

```ts theme={null}
import { createCreem } from 'creem_io';

const creem = createCreem({
  apiKey: process.env.CREEM_API_KEY!,
  webhookSecret: process.env.CREEM_WEBHOOK_SECRET, // optional, for webhooks
  testMode: false, // set to true for test mode
});

// Retrieve a product
const product = await creem.products.get({
  productId: 'prod_7CIbZEZnRC5DWibmoOboOu',
});
console.log(product);

// Create a checkout session
const checkout = await creem.checkouts.create({
  productId: 'prod_xxxxx',
  successUrl: 'https://yourapp.com/success',
  metadata: {
    userId: 'user_123',
  },
});
console.log(checkout.checkoutUrl); // Redirect user to this URL
```

***

### Environment Variables

We recommend storing your credentials in environment variables:

```bash theme={null}
CREEM_API_KEY=your_api_key
CREEM_WEBHOOK_SECRET=your_webhook_secret
```

***

## API Resources

The SDK organizes all operations into logical resources:

### Products

```ts theme={null}
// List products
const products = await creem.products.list({
  page: 1,
  limit: 10,
});

// Get a product
const product = await creem.products.get({
  productId: 'prod_7CIbb...',
});

// Create a product
creem.products.create({
  name: 'Test Product',
  description: 'Test Product Description',
  price: 1000, // In cents
  currency: 'USD',
  billingType: 'recurring',
  billingPeriod: 'every-month',
});

// Search products
const products = await creem.products.list({
  page: 1,
  limit: 10,
});
```

### Checkouts

```ts theme={null}
// Create a checkout session
const checkout = await creem.checkouts.create({
  productId: 'prod_xxxxx',
  units: 2, // Optional: Number of units (default: 1)
  discountCode: 'SUMMER2024', // Optional: Apply discount
  customer: {
    email: 'customer@example.com', // Optional: Pre-fill customer info
  },
  customField: [
    // Optional: Max 3 custom fields
    {
      key: 'company',
      label: 'Company Name',
      type: 'text',
      optional: false,
    },
  ],
  successUrl: 'https://yourapp.com/success',
  metadata: {
    userId: 'user_123',
    source: 'web',
  },
});

console.log(checkout.checkoutUrl); // Redirect user to this URL

// Get a checkout session
const retrievedCheckout = await creem.checkouts.get({
  checkoutId: 'chck_1234567890',
});
```

### Customers

```ts theme={null}
// List customers
const customers = await creem.customers.list({
  page: 1,
  limit: 10,
});

// Get a customer by ID
const customer = await creem.customers.get({
  customerId: 'cust_abc123',
});

// Get a customer by email
const customerByEmail = await creem.customers.get({
  email: 'customer@example.com',
});

// Create customer portal link
const portal = await creem.customers.createPortal({
  customerId: 'cust_abc123',
});

console.log(portal.customerPortalLink); // Redirect user to portal
```

### Subscriptions

```ts theme={null}
// Get a subscription
const subscription = await creem.subscriptions.get({
  subscriptionId: 'sub_abc123',
});

// Cancel a subscription
const canceledSubscription = await creem.subscriptions.cancel({
  subscriptionId: 'sub_abc123',
});

// Update a subscription (change units/seats)
const updated = await creem.subscriptions.update({
  subscriptionId: 'sub_abc123',
  items: [
    {
      id: 'item_abc123', // Subscription item ID
      units: 5, // Update to 5 seats
    },
  ],
  updateBehavior: 'proration-charge-immediately',
});

// Upgrade a subscription to a different product
const upgraded = await creem.subscriptions.upgrade({
  subscriptionId: 'sub_abc123',
  productId: 'prod_premium', // New product ID
  updateBehavior: 'proration-charge-immediately',
});
```

> [!NOTE]
>
> **Update Behavior Options:** - `proration-charge-immediately`: Calculate
> proration and charge immediately - `proration-charge`: Calculate proration and
> charge at next billing cycle - `proration-none`: No proration, just switch the
> plan

### Licenses

```ts theme={null}
// Activate a license
const license = await creem.licenses.activate({
  key: 'license_key_here',
  instanceName: 'Production Server',
});

console.log(license.instance?.id); // Use this instance ID for validation

// Validate a license
const validatedLicense = await creem.licenses.validate({
  key: 'license_key_here',
  instanceId: 'inst_abc123',
});

console.log(validatedLicense.status); // "active" | "inactive" | "expired" | "disabled"

// Deactivate a license
const deactivatedLicense = await creem.licenses.deactivate({
  key: 'license_key_here',
  instanceId: 'inst_abc123',
});
```

### Discounts

```ts theme={null}
// Create a discount code
const discount = await creem.discounts.create({
  name: 'Summer Sale 2024',
  code: 'SUMMER2024', // Optional: Auto-generated if not provided
  type: 'percentage',
  percentage: 20, // 20% off
  duration: 'forever', // "forever" | "once" | "repeating"
  maxRedemptions: 100,
});

// Retrieve a discount by ID
const discount = await creem.discounts.get({
  discountId: 'disc_xxxxx',
});

// Retrieve a discount by code
const discountByCode = await creem.discounts.get({
  discountCode: 'SUMMER2024',
});

// Delete a discount
await creem.discounts.delete({
  discountId: 'disc_xxxxx',
});
```

### Transactions

```ts theme={null}
// Get a transaction
const transaction = await creem.transactions.get({
  transactionId: 'txn_xxxxx',
});

// List transactions
const transactions = await creem.transactions.list({
  customerId: 'cust_xxxxx', // Optional: filter by customer
  page: 1,
  limit: 50,
});
```

***

## Webhooks

Handle Creem webhook events in your application. The SDK provides automatic signature verification and type-safe event handlers.

### Basic Webhook Setup

```ts theme={null}
import { createCreem } from 'creem_io';

const creem = createCreem({
  apiKey: process.env.CREEM_API_KEY!,
  webhookSecret: process.env.CREEM_WEBHOOK_SECRET!,
});

// In your webhook endpoint
app.post('/webhook', async (req, res) => {
  try {
    await creem.webhooks.handleEvents(
      req.body, // raw body as string
      req.headers['creem-signature'],
      {
        onCheckoutCompleted: async (data) => {
          console.log('Checkout completed:', data.customer?.email);
        },

        onGrantAccess: async (context) => {
          // Grant user access when subscription is active/trialing/paid
          const userId = context.metadata?.userId;
          await grantUserAccess(userId);
        },

        onRevokeAccess: async (context) => {
          // Revoke access when subscription is paused/expired
          const userId = context.metadata?.userId;
          await revokeUserAccess(userId);
        },
      }
    );

    res.status(200).send('OK');
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(400).send('Invalid signature');
  }
});
```

### Access Management Callbacks

The `onGrantAccess` and `onRevokeAccess` callbacks simplify subscription access management:

```ts theme={null}
onGrantAccess: async ({ reason, customer, product, metadata }) => {
  // Called for: subscription.active, subscription.trialing, subscription.paid
  const userId = metadata?.userId as string;

  await db.user.update({
    where: { id: userId },
    data: { subscriptionActive: true },
  });

  console.log(`Granted ${reason} to ${customer.email}`);
},

onRevokeAccess: async ({ reason, customer, product, metadata }) => {
  // Called for: subscription.paused, subscription.expired
  const userId = metadata?.userId as string;

  await db.user.update({
    where: { id: userId },
    data: { subscriptionActive: false },
  });

  console.log(`Revoked access (${reason}) from ${customer.email}`);
},
```

### All Available Webhook Events

```ts theme={null}
await creem.webhooks.handleEvents(body, signature, {
  // Checkout events
  onCheckoutCompleted: async (data) => {},

  // Access management (simplified)
  onGrantAccess: async (context) => {},
  onRevokeAccess: async (context) => {},

  // Individual subscription events
  onSubscriptionActive: async (data) => {},
  onSubscriptionTrialing: async (data) => {},
  onSubscriptionCanceled: async (data) => {},
  onSubscriptionPaid: async (data) => {},
  onSubscriptionExpired: async (data) => {},
  onSubscriptionUnpaid: async (data) => {},
  onSubscriptionPastDue: async (data) => {},
  onSubscriptionPaused: async (data) => {},
  onSubscriptionUpdate: async (data) => {},

  // Other events
  onRefundCreated: async (data) => {},
  onDisputeCreated: async (data) => {},
});
```

### Framework-Specific Examples

> [tab] Next.js App Router
>
> ```ts theme={null}
> import { NextRequest } from "next/server";
> import { createCreem } from "creem_io";
>
> const creem = createCreem({
> apiKey: process.env.CREEM_API_KEY!,
> webhookSecret: process.env.CREEM_WEBHOOK_SECRET!,
> });
>
> export async function POST(req: NextRequest) {
>   try {
>     const body = await req.text();
>     const signature = req.headers.get("creem-signature")!;
>
>     await creem.webhooks.handleEvents(body, signature, {
>       onCheckoutCompleted: async (data) => {
>         // Handle checkout completion
>       },
>       onGrantAccess: async (context) => {
>         // Grant access to user
>       },
>     });
>
>     return new Response("OK", { status: 200 });
>
> } catch (error) {
> return new Response("Invalid signature", { status: 400 });
> }
> }
>
> ```

> [tab] Express
>
> ```ts theme={null}
> import express from "express";
>
> app.post(
>   "/webhook",
>   express.raw({ type: "application/json" }),
>   async (req, res) => {
>     try {
>       await creem.webhooks.handleEvents(
>         req.body,
>         req.headers["creem-signature"],
>         {
>           onCheckoutCompleted: async (data) => {
>             // Handle checkout
>           },
>         }
>       );
>       res.status(200).send("OK");
>     } catch (error) {
>       res.status(400).send("Invalid signature");
>     }
>   }
> );
> ```

> [tab] Fastify
>
> ```ts theme={null}
> fastify.post("/webhook", async (request, reply) => {
>   try {
>     await creem.webhooks.handleEvents(
>       request.rawBody,
>       request.headers["creem-signature"],
>       {
>         onCheckoutCompleted: async (data) => {
>           // Handle checkout
>         },
>       }
>     );
>     reply.code(200).send("OK");
>   } catch (error) {
>     reply.code(400).send("Invalid signature");
>   }
> });
> ```

> [tab] Hono
>
> ```ts theme={null}
> app.post("/webhook", async (c) => {
>   try {
>     const body = await c.req.text();
>     const signature = c.req.header("creem-signature");
>
>     await creem.webhooks.handleEvents(body, signature, {
>       onCheckoutCompleted: async (data) => {
>         // Handle checkout
>       },
>     });
>
>     return c.text("OK");
>
> } catch (error) {
> return c.text("Invalid signature", 400);
> }
> });
>
> ```

***

## TypeScript Support

The SDK is written in TypeScript and provides comprehensive type definitions:

```ts theme={null}
import type {
  Checkout,
  Customer,
  Product,
  Subscription,
  Transaction,
  License,
  Discount,
  WebhookOptions,
  CheckoutCompletedEvent,
  SubscriptionEvent,
  GrantAccessContext,
  RevokeAccessContext,
} from "creem_io";
```

All API responses are fully typed, and the SDK automatically converts snake_case to camelCase for better TypeScript/JavaScript experience.

***

## Error Handling

The SDK throws errors when API calls fail. Always wrap SDK calls in try-catch blocks:

```ts theme={null}
try {
  const product = await creem.products.get({
    productId: 'prod_xxxxx',
  });
} catch (error) {
  console.error('Failed to retrieve product:', error);
  // Handle error appropriately
}
```

***

## References

* [Deprecated wrapper source](https://github.com/armitage-labs/creem/tree/main/packages/creem-io)
* [Creem API Documentation](https://docs.creem.io/api-reference/introduction)
* [Creem Dashboard](https://creem.io/dashboard)
* [Webhook Setup Guide](https://docs.creem.io/code/webhooks)

***

> This package is unsupported. For migration questions, use the [Creem monorepo](https://github.com/armitage-labs/creem/issues); security fixes are not provided for `creem_io`.

---

# Migrate from creem_io
Source: https://docs.creem.io/code/sdks/migrate-from-creem-io

Move an existing integration from the deprecated creem_io wrapper to the official creem TypeScript SDK.

The `creem_io` wrapper package is deprecated and no longer receives updates. Existing installations may keep working, but you should migrate maintained code to the official [`creem` TypeScript SDK](/code/sdks/typescript).

This guide walks through the main code changes for moving an existing `creem_io` integration to `creem`.

> [!NOTE]
>
> If you are using the `@creem_io/nextjs` or `@creem_io/better-auth` packages, those are separate
> adapter packages and are not the deprecated bare `creem_io` wrapper.

## Install the SDK Alongside creem_io

Install the core SDK first and keep `creem_io` installed while you migrate. Having both packages available makes it easier to compare the old wrapper behavior with the new SDK calls.

```bash npm theme={null}
npm install creem
```

```bash pnpm theme={null}
pnpm add creem
```

```bash yarn theme={null}
yarn add creem
```

```bash bun theme={null}
bun add creem
```

Remove `creem_io` only after the migrated code compiles, tests pass, and no imports from `creem_io` remain.

## Client Setup

Replace `createCreem(...)` with the `Creem` client:

```ts creem_io theme={null}
import { createCreem } from "creem_io";

const creem = createCreem({
  apiKey: process.env.CREEM_API_KEY!,
  webhookSecret: process.env.CREEM_WEBHOOK_SECRET,
  testMode: true,
});
```

```ts creem theme={null}
import { Creem } from "creem";

const creem = new Creem({
  apiKey: process.env.CREEM_API_KEY!,
  server: "test",
});
```

> [!WARNING]
>
> Do not expose your API key in browser code. Initialize `Creem` only in trusted server-side code.

## API Call Changes

The core SDK is generated from the public OpenAPI schema, so method names and argument shapes are closer to the API.

| Area | `creem_io` wrapper | `creem` SDK |
| - | - | - |
| Initialize client | `createCreem({ apiKey, testMode })` | `new Creem({ apiKey, server })` |
| Product get | `creem.products.get({ productId })` | `creem.products.get({ id: productId })` |
| Product search | `creem.products.list({ page, limit })` | `creem.products.search({ pageNumber, pageSize })` |
| Checkout create | `creem.checkouts.create({ ... })` | `creem.checkouts.create({ ... })` |
| Customer retrieve | wrapper helper methods | `creem.customers.retrieve({ customerId, email })` |
| Subscription get | `creem.subscriptions.get({ subscriptionId })` | `creem.subscriptions.get({ subscriptionId })` |
| Subscription cancel | wrapper helper methods | `creem.subscriptions.cancel({ id, cancelSubscriptionRequestEntity: { mode } })` |
| Transactions search | wrapper helper methods | `creem.transactions.search({ customerId, orderId, productId, pageNumber, pageSize })` |

Example:

```ts creem_io theme={null}
const product = await creem.products.get({
  productId: "prod_123",
});
```

```ts creem theme={null}
const product = await creem.products.get({ id: "prod_123" });
```

## Search and Pagination

Some search/list methods return a paginated result. For a single page, read `result`:

```ts theme={null}
const page = await creem.products.search({ pageNumber: 1, pageSize: 20 });
console.log(page.result.items);
console.log(page.result.pagination);
```

To fetch across pages, iterate over the result:

```ts theme={null}
const products = [];
for await (const page of await creem.products.search({ pageNumber: 1, pageSize: 20 })) {
  products.push(...page.result.items);
}
```

## Webhooks

The wrapper provided high-level callbacks such as `onGrantAccess` and `onRevokeAccess`. The core SDK verifies and parses webhook events, while your application decides which events grant or revoke access.

### Verify and Parse Events

```ts theme={null}
import { constructWebhookEventEntity } from "creem/webhooks";

export async function POST(request: Request) {
  const body = await request.text();
  const event = await constructWebhookEventEntity(body, request.headers, {
    secret: process.env.CREEM_WEBHOOK_SECRET!,
  });

  switch (event.eventType) {
    case "checkout.completed":
      await handleCheckoutCompleted(event.object);
      break;
    case "subscription.active":
    case "subscription.trialing":
    case "subscription.paid":
      await grantAccess(event.object);
      break;
    case "subscription.paused":
    case "subscription.expired":
    case "subscription.canceled":
      await revokeAccess(event.object);
      break;
  }

  return new Response("OK", { status: 200 });
}
```

`constructWebhookEventEntity(...)` verifies the signature and returns a generated webhook event type. After checking `event.eventType`, TypeScript narrows `event.object` to the matching payload type.

### Replace Access Callbacks

```ts creem_io theme={null}
const creem = createCreem({
  apiKey: process.env.CREEM_API_KEY!,
  webhookSecret: process.env.CREEM_WEBHOOK_SECRET!,
  onGrantAccess: async ({ customer, metadata }) => {
    await grantAccess(metadata?.userId, customer.email);
  },
  onRevokeAccess: async ({ customer, metadata }) => {
    await revokeAccess(metadata?.userId, customer.email);
  },
});
```

```ts creem theme={null}
async function grantSubscriptionAccess(subscription: {
  id: string;
  customer: string | { email?: string };
  metadata?: Record<string, unknown>;
}) {
  const userId = subscription.metadata?.userId;
  if (!userId) return;

  const customerEmail =
    typeof subscription.customer === "string" ? undefined : subscription.customer.email;

  await grantAccess(userId, customerEmail);
}
```

If you already have separate grant and revoke functions, keep those functions and call them from the relevant `switch` cases.

> [!TIP]
>
> If you want adapter-style lifecycle callbacks in a Next.js app, use the
> [`@creem_io/nextjs`](/code/sdks/nextjs) adapter. If you want full API access and generated webhook
> payload types, use the core `creem` SDK directly.

## Metadata

The core SDK exposes metadata on supported entities. Your metadata shape is application-defined, so narrow it in your own code when you need specific keys:

```ts theme={null}
type BillingMetadata = {
  userId?: string;
  organizationId?: string;
};

const metadata = subscription.metadata as BillingMetadata | undefined;
const userId = metadata?.userId;
```

## Final Cleanup

After the migration is complete, remove the deprecated wrapper package:

```bash npm theme={null}
npm uninstall creem_io
```

```bash pnpm theme={null}
pnpm remove creem_io
```

```bash yarn theme={null}
yarn remove creem_io
```

```bash bun theme={null}
bun remove creem_io
```

Then run your type checks and tests one more time.

## Migration Checklist

When migrating a codebase, use this checklist:

* Install `creem` alongside `creem_io` until the migration is complete.
* Replace imports from `creem_io` with imports from `creem`.
* Replace `createCreem(...)` with `new Creem(...)`.
* Convert `testMode: true` to `server: "test"`. Production is the SDK default, so no `server`
  option is required.
* Update resource method calls from object-wrapper arguments to the core SDK signatures.
* Replace local webhook HMAC code with `constructWebhookEventEntity(...)` or `verifyWebhookSignature(...)`.
* Replace `event.type` / `event.data` webhook usage with `event.eventType` / `event.object`.
* Recreate `onGrantAccess` and `onRevokeAccess` behavior as explicit switch cases over subscription webhook events.
* Review pagination responses and unwrap `page.result` where only one page is needed.
* Run TypeScript after each migration step; generated SDK types should reveal most remaining shape mismatches.
* Remove `creem_io` only after all imports are gone and tests pass.

## Common Follow-ups

* If a webhook payload fails validation, compare the raw payload with the generated webhook event type and confirm the public OpenAPI schema matches production webhook delivery.
* If you return SDK pagination results from a framework action or RPC layer, return `page.result` rather than the iterator object.
* If your integration relied heavily on wrapper convenience callbacks and you are using Next.js, consider whether the Next.js adapter is a better fit than the lower-level core SDK.

## Related Docs

* [TypeScript SDK](/code/sdks/typescript)
* [Legacy creem_io wrapper reference](/code/sdks/typescript-wrapper)
* [Webhooks](/code/webhooks)
* [Next.js adapter](/code/sdks/nextjs)

---

# Creem Next.js Template
Source: https://docs.creem.io/code/sdks/templates

A modern Next.js App Router template for integrating Creem subscriptions and payments with Prisma, Shadcn UI, Radix UI, and Tailwind.

![Creem Next.js Template Hero](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/Screenshot%202025-05-02%20at%2018.43.31-Hli0OxqgtUupGAtzV8juwNU8qKfauI.png)

> [!TIP]
>
> The Creem Next.js Template is open source and available on&#x20;
>
> [GitHub](https://github.com/armitage-labs/creem-template)
>
> . Use it for examples on how to integrate Creem with your Next.js App Router.

## Overview

> [card] Modern Stack
>
> Next.js App Router, Prisma ORM, Shadcn UI, Radix UI, and Tailwind CSS.

> [card] Creem Integration
>
> End-to-end subscription and payment flows powered by the Creem SDK.

> [accordion] What you can do with it
>
> How to use the Creem Next.js Template to: - Fetch and display products from
> your Creem account - Create checkout sessions for products - Fulfill orders
> and manage subscriptions - Handle webhooks and customer portal links

***

## Quickstart

> [card] 1. Clone the repository
>
> ```bash theme={null}
> git clone https://github.com/armitage-labs/creem-template.git
> cd creem-template
> ```

> [card] 2. Install dependencies
>
> ```bash yarn theme={null}
> yarn install
> ```
>
> ```bash npm theme={null}
> npm install
> ```
>
> ```bash pnpm theme={null}
> pnpm install
> ```
>
> ```bash bun theme={null}
> bun install
> ```

> [card] 3. Set up environment variables
>
> ```bash theme={null}
> cp .env.example .env
> # Edit .env and fill in the required variables
> ```

> [card] 4. Run database migrations
>
> ```bash theme={null}
> yarn prisma migrate dev
> ```

> [card] 5. Start the development server
>
> ```bash theme={null}
> yarn dev
> ```

> [card] 6. Expose your app for webhooks (optional)
>
> To receive webhooks from Creem, use a reverse proxy like&#x20;
>
> [NGROK](https://ngrok.com/)
>
> .

***

## Screenshots

![Product Catalog Screenshot](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/Screenshot%202025-05-02%20at%2018.43.48-yr5LHWkWEaq1fWsSUWAMXbe9OKqgo8.png)

#### Interactive onboarding

The template includes a step-by-step tutorial to help you get started
and your account ready.

![Checkout Session Screenshot](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/Screenshot%202025-05-02%20at%2018.44.21-TKkVtUa8zr5AKIomBa5tyU1eFR9cUz.png)

#### Product Catalog

Allows you to test your products in a easy way, without having to
manually set product IDs

![Customer Portal Screenshot](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/Screenshot%202025-05-02%20at%2018.44.26-CH2Mk61LZB9nz8pdibTFrUHrvrCMcx.png)

#### Account Management

Includes an account management page, to manage subscriptions, billing
and customer portal links.

***

## Features

> [card] Product Catalog
>
> Fetch and display all products in your Creem account.

> [card] Checkout Sessions
>
> Create checkout sessions for any product.

> [card] Subscription Management
>
> Handle creation, cancellation, and expiration of subscriptions.

> [card] Customer Portal
>
> Generate portal links for clients with active subscriptions.

> [card] Webhooks
>
> Fulfill orders and update your app using Creem webhooks.

> [card] Auth
>
> Minimal auth setup with BetterAuth.

***

## Technology Stack

> [card] Next.js
>
> App Router, SSR, and React Server Components.

> [card] Prisma
>
> Type-safe ORM for database access (SQLite by default).

> [card] Creem SDK
>
> Subscription and payment integration.

> [card] Shadcn UI
>
> Accessible, beautiful React components.

> [card] Radix UI
>
> Low-level UI primitives for React.

> [card] Tailwind CSS
>
> Utility-first CSS for rapid UI development.

***

## Resources

> [card] [GitHub Repository](https://github.com/armitage-labs/creem-template)
>
> View the source code, open issues, or contribute.

> [card] [Creem SDK Docs](/code/sdks/typescript)
>
> Learn more about the Creem TypeScript SDK.

> [card] [Next.js Documentation](https://nextjs.org/docs)
>
> Official Next.js docs for routing, SSR, and more.

> [card] [Prisma Documentation](https://www.prisma.io/docs)
>
> ORM docs and guides.

***

> [!TIP]
>
> For feedback, feature requests, or to contribute, open an issue or pull
> request on the&#x20;
>
> [GitHub repository](https://github.com/armitage-labs/creem-template)
>
> .

---

