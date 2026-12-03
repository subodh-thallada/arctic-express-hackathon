# CREEM quickstart: product -> checkout -> webhook verify -> credits (TypeScript)

Built only from the saved docs, fetched 2026-12-02. Each snippet cites its source page.
Verification done: the combined file below typechecks (`tsc --strict`, NodeNext) against `creem@2.1.0`
from npm. NOT run against the API (no API key), so runtime behaviour is unverified.

## 0. Install and configure

```bash
npm install creem
```
```bash
CREEM_API_KEY=your_api_key          # test key from test mode
CREEM_WEBHOOK_SECRET=...            # Developers > Webhook in the dashboard
```
Source: https://docs.creem.io/code/sdks/typescript (Installation, Environment Variables);
webhook secret location: https://docs.creem.io/code/webhooks

Test mode uses `https://test-api.creem.io`; the SDK picks it with `server: "test"`.
Source: https://docs.creem.io/getting-started/quickstart ("Using Test Mode in Code"), https://docs.creem.io/getting-started/test-mode

## 1. Client

```ts
import { Creem } from "creem";
import { verifyWebhookSignature } from "creem/webhooks";

const creem = new Creem({
  apiKey: process.env.CREEM_API_KEY!,
  server: process.env.NODE_ENV === "production" ? "prod" : "test",
});
```
Source: https://docs.creem.io/getting-started/quickstart

## 2. Create a product

```ts
export async function setup() {
  const product = await creem.products.create({
    createProductRequestEntity: {
      name: "Starter credits",
      description: "500 credits",
      price: 1000, // in cents
      currency: "USD",
      billingType: "onetime",
    },
  });
  return product.id;
}
```
Source: https://docs.creem.io/code/sdks/typescript (Products; that example uses `billingType: "recurring"`,
`billingPeriod: "every-month"`; `onetime` is the value named in https://docs.creem.io/features/trials and the OpenAPI schema).
You can also create products in the dashboard: https://docs.creem.io/guides/create-your-first-product

## 3. Checkout session

```ts
export async function startCheckout(productId: string, userId: string) {
  const checkout = await creem.checkouts.create({
    productId,
    successUrl: "https://yourapp.com/success",
    metadata: { userId },
  });
  return checkout.checkoutUrl; // redirect the user here
}
```
Source: https://docs.creem.io/code/sdks/typescript (Quick Start)

## 4. Webhook: verify signature, then grant credits on checkout.completed

Verify the `creem-signature` header against the **raw** body before parsing.
Source: https://docs.creem.io/code/webhooks ("Webhook Signatures").
Payload shape (`eventType`, `object.customer.id`, `object.order.id`, `object.metadata`) from the
`checkout.completed` sample body on the same page. Creem retries non-200 responses and may deliver
an event more than once, so the grant uses the order id as idempotency key.
Source: https://docs.creem.io/getting-started/quickstart ("Retry policy").

```ts
export async function POST(request: Request) {
  const rawBody = await request.text();
  try {
    await verifyWebhookSignature(rawBody, request.headers, {
      secret: process.env.CREEM_WEBHOOK_SECRET!,
    });
  } catch {
    return new Response("invalid signature", { status: 400 });
  }
  const event = JSON.parse(rawBody);
  if (event.eventType === "checkout.completed") {
    const customerId: string = event.object.customer.id;
    const orderId: string = event.object.order.id;
    const wallet = await creem.customerCredits.createAccount({
      customerId,
      name: "credits",
      unitLabel: "credits",
    });
    await creem.customerCredits.creditAccount({
      id: wallet.id,
      creditDebitRequestDto: {
        amount: "500", // amounts are strings
        reference: orderId,
        idempotencyKey: `grant-${orderId}`,
      },
    });
  }
  return new Response("ok", { status: 200 });
}
```
Sources: `createAccount` shape from https://docs.creem.io/guides/safe-metered-ai-image-video-generator
(note: that guide names the wallet `generation`, which makes every spend require a moderation id; this
uses `credits`, as in the REST quick start of https://docs.creem.io/features/customer-credits/introduction).
Credit body fields (`amount`, `reference`, `idempotency_key`) from that introduction page; the SDK
field name `creditDebitRequestDto` from creem@2.1.0 types.
Gap: this creates a new account on every purchase. A real app should store `wallet.id` per user
(the safe-metered guide does `db.users.update(..., { creditAccountId: wallet.id })`) and reuse it.
Alternative: `constructWebhookEventEntity` gives a typed event (https://docs.creem.io/code/sdks/typescript, Webhooks).
Local testing: `creem listen` forwards real signed webhooks without a tunnel (cli.md, https://docs.creem.io/code/cli).

## 5. Spend credits and read balance

```ts
export async function spend(accountId: string, requestId: string) {
  await creem.customerCredits.debitAccount({
    id: accountId,
    debitRequestDto: { amount: "1", reference: requestId, idempotencyKey: `debit-${requestId}` },
  });
  return creem.customerCredits.getAccountBalance({ id: accountId });
}
```
Source: https://docs.creem.io/features/usage-based-billing (debit step) and
https://docs.creem.io/features/customer-credits/introduction (balance).
DOC MISMATCH: the docs snippet writes `creditDebitRequestDto` for `debitAccount`; creem@2.1.0 rejects
that and requires `debitRequestDto` (typecheck error TS2561). Insufficient balance fails with `422`
`insufficient_balance` and debits nothing (usage-based-billing page).

## Not covered here
Subscriptions, licenses, discounts, refunds, Next.js `@creem_io/nextjs` `Webhook`/`Checkout` helpers,
Better Auth plugin: see the topic files listed in INDEX.md.
