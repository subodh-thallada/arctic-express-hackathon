<!-- Extracted verbatim from https://docs.creem.io/llms-full.txt, fetched 2026-12-02. Pages joined in order below. -->

# Creating a Checkout Session
Source: https://docs.creem.io/guides/create-checkout-session

Learn how to create dynamic checkout sessions programmatically with Creem

# Creating a Checkout Session

Learn how to programmatically create checkout sessions for your products using Creem's APIs and SDKs.

## Video Tutorial

[YouTube video player](https://www.youtube.com/embed/3eTSRXz9OdA)

## What is a Checkout Session?

A checkout session is a dynamically generated payment page that gives you programmatic control over the payment flow. Unlike static payment links, checkout sessions allow you to:

* Pass custom tracking IDs for each payment
* Pre-fill customer information
* Set dynamic success URLs based on your app's context
* Apply discount codes programmatically
* Add metadata for internal tracking

## Prerequisites

Before you begin, make sure you have:

* A Creem account with an API key
* At least one product created in your dashboard
* Your development environment set up

> [!TIP]
>
> Find your product ID by going to the [Products
> tab](https://creem.io/dashboard/products), clicking on a product, and
> selecting "Copy ID" from the options menu.

## Quick Start

Choose your preferred integration method:

> [card] [Next.js](/code/sdks/nextjs)
>
> Use the Next.js adapter for seamless integration

> [card] [TypeScript SDK](/code/sdks/typescript)
>
> Full type-safety for any JavaScript framework

> [card] [Better Auth](/code/sdks/better-auth)
>
> Integrate with authentication and user management

> [card] [REST API](/api-reference/endpoint/create-checkout)
>
> Use the REST API from any language

## Common Use Cases

### 1. Pre-fill Customer Email

Ensure users complete payment with their registered email:

```typescript theme={null}
const checkout = await creem.checkouts.create({
  productId: 'prod_YOUR_PRODUCT_ID',
  customer: {
    email: 'user@example.com',
  },
});
```

### 2. Track Payments with Custom IDs

Associate payments with your internal system:

```typescript theme={null}
const checkout = await creem.checkouts.create({
  productId: 'prod_YOUR_PRODUCT_ID',
  requestId: 'order_12345',
  metadata: {
    userId: 'internal_user_id',
    source: 'marketing_campaign',
  },
});
```

### 3. Apply Discount Codes

Pre-fill discount codes for special offers:

```typescript theme={null}
const checkout = await creem.checkouts.create({
  productId: 'prod_YOUR_PRODUCT_ID',
  discountCode: 'LAUNCH50',
});
```

### 4. Seat-Based Billing

Charge for multiple units or seats:

```typescript theme={null}
const checkout = await creem.checkouts.create({
  productId: 'prod_YOUR_PRODUCT_ID',
  units: 5, // Charge for 5 seats
});
```

## Next Steps

> [card] [Checkout API Documentation](/features/checkout/checkout-api)
>
> View the complete Checkout API reference

> [card] [Webhooks](/code/webhooks)
>
> Set up webhooks to receive real-time payment notifications

> [card] [Test Your Integration](/getting-started/test-mode)
>
> Learn how to test without processing real payments

> [card] [Checkout Customization](/features/checkout/checkout-customization)
>
> Brand your checkout with custom colors and logos

## Need Help?

> [!NOTE]
>
> Having trouble? Check out our [complete Checkout API
> documentation](/features/checkout/checkout-api) or [contact
> us](https://www.creem.io/contact)

---

# Checkout API
Source: https://docs.creem.io/features/checkout/checkout-api

Create dynamic checkout sessions programmatically with full control over payment flow and tracking.

Checkout sessions give you programmatic control over the payment flow. Unlike static payment links, checkout sessions are generated dynamically, allowing you to:

* Pass custom tracking IDs for each payment
* Pre-fill customer information like email
* Set dynamic success URLs based on your app's context
* Apply discount codes programmatically
* Add metadata for internal tracking

## Prerequisites

Before creating checkout sessions, you'll need:

* **A Creem account** with an API key ([Get your key](https://creem.io/dashboard/developers))
* **At least one product** created in your dashboard. One-time products can be
  paid or free with a `0` price.

> [!TIP]
>
> Find your product ID by going to the [Products tab](https://creem.io/dashboard/products), clicking
> on a product, and selecting "Copy ID" from the options menu.

## Creating a Checkout Session

Choose the integration method that works best for your stack:

> [tab] Next.js
>
> The Next.js adapter provides a route handler and React component for seamless integration.
>
> ### Install the package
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
> ### Create the checkout route
>
> ```ts theme={null}
> // app/api/checkout/route.ts
> import { Checkout } from "@creem_io/nextjs";
>
> export const GET = Checkout({
>   apiKey: process.env.CREEM_API_KEY!,
>   testMode: process.env.NODE_ENV !== "production",
>   defaultSuccessUrl: "/success",
> });
> ```
>
> ### Add a checkout button
>
> ```tsx theme={null}
> // app/page.tsx
> "use client"; // Optional: CreemCheckout also works in Server Components
>
> import { CreemCheckout } from "@creem_io/nextjs";
>
> export function CheckoutButton() {
>   return (
>     <CreemCheckout
>       productId="prod_YOUR_PRODUCT_ID"
>       referenceId="user_123" // Optional: Track this payment in your system
>     >
>       <button>Buy Now</button>
>     </CreemCheckout>
>   );
> }
> ```
>
> The `CreemCheckout` component automatically handles the checkout session creation and redirects the user to the payment page.
>
> > [card] [Next.js SDK Documentation](/code/sdks/nextjs)
> >
> > Explore advanced features, server components, and webhook handling.

> [tab] TypeScript SDK
>
> The TypeScript SDK provides full type-safety and works with any JavaScript framework.
>
> ### Install the SDK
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
> ### Create a checkout session
>
> ```typescript theme={null}
> import { Creem } from "creem";
>
> const creem = new Creem({
>   apiKey: process.env.CREEM_API_KEY!,
>   server: process.env.NODE_ENV === "production" ? "prod" : "test",
> });
>
> // Create a checkout session
> const checkout = await creem.checkouts.create({
>   productId: "prod_YOUR_PRODUCT_ID",
>   requestId: "order_123", // Optional: Track this payment
>   successUrl: "https://yoursite.com/success",
>   customer: {
>     email: "customer@example.com", // Optional: Pre-fill email
>   },
> });
>
> // Redirect to the checkout URL
> console.log(checkout.checkoutUrl);
> // In the browser: window.location.href = checkout.checkoutUrl;
> ```
>
> > [card] [TypeScript SDK Documentation](/code/sdks/typescript)
> >
> > View the full SDK API reference and advanced usage examples.

> [tab] Better Auth
>
> The Better Auth integration automatically syncs payments with your authenticated users.
>
> ### Install the plugin
>
> ```bash theme={null}
> npm install @creem_io/better-auth better-auth
> ```
>
> ### Configure Better Auth
>
> ```typescript theme={null}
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
>       testMode: process.env.NODE_ENV !== "production",
>       defaultSuccessUrl: "/dashboard",
>     }),
>   ],
> });
> ```
>
> ### Client setup
>
> ```typescript theme={null}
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
> ### Create a checkout
>
> ```typescript theme={null}
> "use client";
>
> import { authClient } from "@/lib/auth-client";
>
> export function CheckoutButton({ productId }: { productId: string }) {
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
>   return <button onClick={handleCheckout}>Subscribe Now</button>;
> }
> ```
>
> The Better Auth integration automatically tracks the authenticated user and syncs subscription status with your database.
>
> > [card] [Better Auth Integration](/code/sdks/better-auth)
> >
> > Learn about database persistence, access management, and webhook handling.

> [tab] REST API
>
> Use the REST API directly from any language or framework.
>
> ### Create a checkout session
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
>   "status": "pending"
> }
> ```
>
> Redirect your user to the `checkout_url` to complete the payment.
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
| `subscription_id` | The subscription ID of the product. |
| `product_id` | The product ID that the payment is related to. |
| `request_id` | Optional. The request/reference ID you provided when creating this checkout. |
| `signature` | All previous parameters signed by creem using your API-key, verifiable by you. |

> [!WARNING]
>
> For production applications, we recommend using [Webhooks](/code/webhooks) to handle payment
> events.

### Verifying Redirect Signatures

The `signature` query parameter allows you to verify that the redirect came from Creem. This prevents malicious users from spoofing successful payment redirects.

> [!NOTE]
>
> The signature is a SHA-256 hex digest of the redirect parameters joined with `|`, with `salt=   {apiKey}` appended at the end. **Parameters appear in the order they arrive in the redirect URL**
> (not alphabetically sorted), and **null or empty values are excluded** — only include parameters
> that have actual values.

The canonical string is built as:

```text theme={null}
key1=value1|key2=value2|...|keyN=valueN|salt={apiKey}
```

Then hashed with SHA-256 and hex-encoded to produce the `signature` value.

> [tab] TypeScript
>
> ```typescript theme={null}
> import * as crypto from "crypto";
>
> interface RedirectParams {
>   request_id?: string | null;
>   checkout_id: string;
>   order_id: string | null;
>   customer_id: string | null;
>   subscription_id: string | null;
>   product_id: string;
>   signature: string;
> }
>
> function verifyRedirectSignature(params: RedirectParams, apiKey: string): boolean {
>   const { signature, ...rest } = params;
>
>   // Keep insertion order; exclude null/undefined/empty values.
>   const data = Object.entries(rest)
>     .filter(([, value]) => value !== null && value !== undefined && value !== "")
>     .map(([key, value]) => `${key}=${value}`)
>     .concat(`salt=${apiKey}`)
>     .join("|");
>
>   const expectedSignature = crypto.createHash("sha256").update(data).digest("hex");
>
>   return signature === expectedSignature;
> }
>
> // Usage in your success page
> export async function GET(request: Request) {
>   const url = new URL(request.url);
>
>   // Read fields in the order they appear in the redirect URL.
>   const params: RedirectParams = {
>     request_id: url.searchParams.get("request_id"),
>     checkout_id: url.searchParams.get("checkout_id")!,
>     order_id: url.searchParams.get("order_id"),
>     customer_id: url.searchParams.get("customer_id"),
>     subscription_id: url.searchParams.get("subscription_id"),
>     product_id: url.searchParams.get("product_id")!,
>     signature: url.searchParams.get("signature")!,
>   };
>
>   const isValid = verifyRedirectSignature(params, process.env.CREEM_API_KEY!);
>
>   if (!isValid) {
>     return new Response("Invalid signature", { status: 401 });
>   }
>
>   // Proceed with success page...
> }
> ```

> [tab] Python
>
> ```python theme={null}
> import hashlib
> import hmac
> from urllib.parse import urlparse, parse_qsl
>
> def verify_redirect_signature(query_string: str, api_key: str) -> bool:
>     """
>     Verify the redirect signature from Creem checkout.
>
>     Args:
>         query_string: The raw query string from the redirect URL.
>         api_key: Your Creem API key.
>
>     Returns:
>         True if signature is valid, False otherwise.
>     """
>     # parse_qsl preserves the order parameters appear in the URL.
>     pairs = parse_qsl(query_string, keep_blank_values=False)
>
>     signature = ''
>     parts = []
>     for key, value in pairs:
>         if key == 'signature':
>             signature = value
>             continue
>         if value in (None, '', 'null'):
>             continue
>         parts.append(f'{key}={value}')
>
>     parts.append(f'salt={api_key}')
>     data = '|'.join(parts)
>
>     expected_signature = hashlib.sha256(data.encode()).hexdigest()
>     return hmac.compare_digest(signature, expected_signature)
>
> # Usage in Flask
> @app.route('/success')
> def success():
>     if not verify_redirect_signature(request.query_string.decode(), os.environ['CREEM_API_KEY']):
>         return 'Invalid signature', 401
>
>     # Proceed with success page...
> ```

> [tab] Go
>
> ```go theme={null}
> package main
>
> import (
>     "crypto/sha256"
>     "crypto/subtle"
>     "encoding/hex"
>     "net/url"
>     "strings"
> )
>
> // verifyRedirectSignature checks the redirect signature using the raw query
> // string so parameter order matches what Creem signed.
> func verifyRedirectSignature(rawQuery, apiKey string) bool {
>     var signature string
>     var parts []string
>
>     for _, pair := range strings.Split(rawQuery, "&") {
>         if pair == "" {
>             continue
>         }
>         key, value, _ := strings.Cut(pair, "=")
>         decodedKey, err := url.QueryUnescape(key)
>         if err != nil {
>             return false
>         }
>         decodedValue, err := url.QueryUnescape(value)
>         if err != nil {
>             return false
>         }
>
>         if decodedKey == "signature" {
>             signature = decodedValue
>             continue
>         }
>         if decodedValue == "" || decodedValue == "null" {
>             continue
>         }
>         parts = append(parts, decodedKey+"="+decodedValue)
>     }
>
>     parts = append(parts, "salt="+apiKey)
>     data := strings.Join(parts, "|")
>
>     sum := sha256.Sum256([]byte(data))
>     expected := hex.EncodeToString(sum[:])
>
>     return subtle.ConstantTimeCompare([]byte(signature), []byte(expected)) == 1
> }
> ```

> [!WARNING]
>
> **Important:** Parameters with `null` or empty values (like `order_id` for subscription-only
> checkouts, or `subscription_id` for one-time payments) must be **excluded** from the signed
> string. Including them as `"order_id=null"` will cause verification to fail.

***

## Advanced Features

### Metadata

Add custom metadata to track additional information with each payment. Metadata is included in webhook events and can be retrieved later.

> [tab] Next.js
>
> ```tsx theme={null}
> <CreemCheckout
>   productId="prod_YOUR_PRODUCT_ID"
>   referenceId="user_123"
>   metadata={{
>     userId: "internal_user_id",
>     planType: "premium",
>     source: "marketing_campaign",
>   }}
> >
>   <button>Subscribe</button>
> </CreemCheckout>
> ```

> [tab] TypeScript SDK
>
> ```typescript theme={null}
> const checkout = await creem.checkouts.create({
>   productId: "prod_YOUR_PRODUCT_ID",
>   requestId: "order_123",
>   metadata: {
>     userId: "internal_user_id",
>     planType: "premium",
>     source: "marketing_campaign",
>   },
> });
> ```

> [tab] Better Auth
>
> ```typescript theme={null}
> const { data } = await authClient.creem.createCheckout({
>   productId: "prod_YOUR_PRODUCT_ID",
>   metadata: {
>     planType: "premium",
>     source: "marketing_campaign",
>   },
> });
> ```

> [tab] REST API
>
> ```bash theme={null}
> curl -X POST https://api.creem.io/v1/checkouts \
>   -H "x-api-key: YOUR_API_KEY" \
>   -H "Content-Type: application/json" \
>   -d '{
>     "product_id": "prod_YOUR_PRODUCT_ID",
>     "metadata": {
>       "userId": "internal_user_id",
>       "planType": "premium",
>       "source": "marketing_campaign"
>     }
>   }'
> ```

> [!TIP]
>
> Metadata is especially useful for tracking internal IDs, campaign sources, or any custom
> information you need to associate with a payment.

### Custom Success URL

Override the default success URL on a per-checkout basis. This is useful for directing users to specific pages after payment based on context.

> [tab] Next.js
>
> ```tsx theme={null}
> <CreemCheckout
>   productId="prod_YOUR_PRODUCT_ID"
>   successUrl="/account/welcome" // Overrides defaultSuccessUrl
> >
>   <button>Get Started</button>
> </CreemCheckout>
> ```

> [tab] TypeScript SDK
>
> ```typescript theme={null}
> const checkout = await creem.checkouts.create({
>   productId: "prod_YOUR_PRODUCT_ID",
>   successUrl: "https://yoursite.com/account/welcome",
> });
> ```

> [tab] Better Auth
>
> ```typescript theme={null}
> const { data } = await authClient.creem.createCheckout({
>   productId: "prod_YOUR_PRODUCT_ID",
>   successUrl: "/account/welcome",
> });
> ```

> [tab] REST API
>
> ```bash theme={null}
> curl -X POST https://api.creem.io/v1/checkouts \
>   -H "x-api-key: YOUR_API_KEY" \
>   -H "Content-Type: application/json" \
>   -d '{
>     "product_id": "prod_YOUR_PRODUCT_ID",
>     "success_url": "https://yoursite.com/account/welcome"
>   }'
> ```

### Pre-fill Customer Email

Lock the customer email at checkout to ensure users complete payment with the email they registered with on your platform.

> [tab] Next.js
>
> ```tsx theme={null}
> <CreemCheckout productId="prod_YOUR_PRODUCT_ID" customer={{ email: "user@example.com" }}>
>   <button>Complete Purchase</button>
> </CreemCheckout>
> ```

> [tab] TypeScript SDK
>
> ```typescript theme={null}
> const checkout = await creem.checkouts.create({
>   productId: "prod_YOUR_PRODUCT_ID",
>   customer: {
>     email: "user@example.com",
>   },
> });
> ```

> [tab] Better Auth
>
> ```typescript theme={null}
> // Email is automatically set from the authenticated user
> const { data } = await authClient.creem.createCheckout({
>   productId: "prod_YOUR_PRODUCT_ID",
>   customer: {
>     email: "user@example.com", // Optional: if you want to overwrite the session
>   },
> });
> ```
>
> > [!NOTE]
> >
> > The Better Auth integration automatically uses the authenticated user's email.

> [tab] REST API
>
> ```bash theme={null}
> curl -X POST https://api.creem.io/v1/checkouts \
>   -H "x-api-key: YOUR_API_KEY" \
>   -H "Content-Type: application/json" \
>   -d '{
>     "product_id": "prod_YOUR_PRODUCT_ID",
>     "customer": {
>       "email": "user@example.com"
>     }
>   }'
> ```

### Apply Discount Codes

Apply discount codes programmatically to pre-fill them at checkout.

> [tab] Next.js
>
> ```tsx theme={null}
> <CreemCheckout productId="prod_YOUR_PRODUCT_ID" discountCode="LAUNCH50">
>   <button>Claim Offer</button>
> </CreemCheckout>
> ```

> [tab] TypeScript SDK
>
> ```typescript theme={null}
> const checkout = await creem.checkouts.create({
>   productId: "prod_YOUR_PRODUCT_ID",
>   discountCode: "LAUNCH50",
> });
> ```

> [tab] Better Auth
>
> ```typescript theme={null}
> const { data } = await authClient.creem.createCheckout({
>   productId: "prod_YOUR_PRODUCT_ID",
>   discountCode: "LAUNCH50",
> });
> ```

> [tab] REST API
>
> ```bash theme={null}
> curl -X POST https://api.creem.io/v1/checkouts \
>   -H "x-api-key: YOUR_API_KEY" \
>   -H "Content-Type: application/json" \
>   -d '{
>     "product_id": "prod_YOUR_PRODUCT_ID",
>     "discount_code": "LAUNCH50"
>   }'
> ```

> [card] [Discount Codes](/features/discounts)
>
> Learn how to create and manage discount codes in your dashboard.

### Seat-Based Billing

Charge for multiple units or seats by specifying the `units` parameter. The total price will be calculated as `base_price × units`.

> [tab] Next.js
>
> ```tsx theme={null}
> <CreemCheckout
>   productId="prod_YOUR_PRODUCT_ID"
>   units={seatCount} // Charge for 5 seats
> >
>   <button>Add {seatCount} Seats</button>
> </CreemCheckout>
> ```

> [tab] TypeScript SDK
>
> ```typescript theme={null}
> const checkout = await creem.checkouts.create({
>   productId: "prod_YOUR_PRODUCT_ID",
>   units: 5, // Charge for 5 seats
> });
> ```

> [tab] Better Auth
>
> ```typescript theme={null}
> const { data } = await authClient.creem.createCheckout({
>   productId: "prod_YOUR_PRODUCT_ID",
>   units: 5, // Charge for 5 seats
> });
> ```

> [tab] REST API
>
> ```bash theme={null}
> curl -X POST https://api.creem.io/v1/checkouts \
>   -H "x-api-key: YOUR_API_KEY" \
>   -H "Content-Type: application/json" \
>   -d '{
>     "product_id": "prod_YOUR_PRODUCT_ID",
>     "units": 5
>   }'
> ```

> [card] [Seat-Based Billing](/features/seat-based-billing)
>
> Learn more about implementing and managing seat-based pricing models.

***

## Next Steps

> [card] [Checkout Customization](/features/checkout/checkout-customization)
>
> Brand your checkout with custom colors, logos, and themes

> [card] [Checkout Custom Fields](/features/checkout/checkout-custom-fields)
>
> Collect additional information from customers during checkout

> [card] [Subscriptions](/features/subscriptions/introduction)
>
> Learn how to manage recurring billing and subscriptions

> [card] [Revenue Splits](/features/split-payments)
>
> Split revenue between multiple parties automatically

---

# Checkout Link
Source: https://docs.creem.io/features/checkout/checkout-link

Learn how to receive payments without any code

## Prerequisites

To get the most out of this guide, you'll need to:

* **Create an account on Creem.io**
* **Have your API key ready**

## 1. Create a product

Go over to the [products tab](https://creem.io/dashboard/products) and create a product.
You can add a name, description, and price to your product. Optionally you can also add a picture to your product that will be shown to users.

> [accordion] Product page
>
> ![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/add-product-B0Khh16pSFp3DpwsuBrrExvlwovhMq.png)

> [accordion] Adding product details
>
> ![](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/Screenshot%202024-10-03%20at%2015.51.45-arQ1KogX03W1cGCmTgMBSJFd8d8QYR.png)

## 2. Copy the payment link from the product

After successfully creating your product, you can copy the payment link by clicking on the product Share button. Simply send this link to your users and they will be able to pay you instantly.

## 3. Customize with URL parameters

Payment links support query parameters that let you customize the checkout experience without any code. Append them to your payment link URL:

```
https://creem.io/payment/prod_xxxxx?discount_code=LAUNCH50&theme=dark
```

### Available parameters

| Parameter | Example | Description |
| - | - | - |
| `discount_code` | `?discount_code=LAUNCH50` | Pre-applies a discount code to the checkout. The discount is validated and applied server-side when the checkout session is created. |
| `theme` | `?theme=dark` | Sets the checkout theme to `light` or `dark`, overriding your store's default branding theme. |
| `metadata[key]` | `?metadata[source]=twitter&metadata[campaign]=launch` | Passes custom metadata key-value pairs to the checkout session. Metadata is included in webhook events and can be retrieved via the API. Use bracket notation for each key. |

> [!TIP]
>
> You can combine multiple parameters: `?discount_code=SAVE20&theme=dark&metadata[source]=email`

> [!NOTE]
>
> Parameters like `discount_code` and `metadata` are processed server-side and won't appear in the final checkout URL. The `theme` parameter and any other unrecognized parameters are forwarded to the checkout page as query strings.

### More use cases

If you are not planning to do a no-code integration, we strongly encourage you to check out our other guides.
Create checkout-sessions and prices dynamically, use webhooks to receive updates on your application automatically, and much more. Check out our guides to get the most out of Creem.

> [card] [Checkout API](/features/checkout/checkout-api)
>
> Learn how to create and manage checkout sessions programmatically using the
> Creem API.

> [card] [Webhooks and Events](/code/webhooks)
>
> Set up webhooks to receive updates on your application automatically.

---

# Checkout Custom Fields
Source: https://docs.creem.io/features/checkout/checkout-custom-fields

Enable custom fields on product checkout sessions.

This feature allows you to collect additional information from customers during checkout by adding customizable fields to your product purchase flow.

## Getting Started

Setting up custom fields for your product is straightforward and requires minimal configuration:

1. Navigate to Your Product Settings
   * Log into your Creem Dashboard
   * Go to "Products" section
   * Create a new product
   * Enable "Custom Fields" feature
2. Configure Your Custom Fields
   * Choose the field type (text, number, email, etc.)
   * Set the field name and label
   * Configure input validation rules
   * Save your configuration

## How It Works

When custom fields are configured, they automatically appear during the checkout process. The collected information is then:

* **Stored securely:** All custom field data is encrypted and stored securely
* **Accessible via Webhook:** Data is included in the `checkout.completed` webhook event
* **Available in Dashboard:** View responses in your merchant dashboard

## Common Use Cases

* **Integration IDs:** Collect user IDs from other platforms or systems
* **Contact Information:** Gather phone numbers, alternative email addresses, or social media handles
* **Customization Details:** Collect preferences, sizes, or specifications
* **Business Information:** Company names, tax IDs, or registration numbers
* **Event Details:** Dates, attendance information, or dietary preferences

## Best Practices

* Keep required fields to a minimum
* Use clear, descriptive field labels
* Select appropriate validation rules
* Consider mobile user experience

**Pro Tips**

* Use conditional fields when appropriate
* Group related fields together
* Test the checkout flow thoroughly

## Webhook Integration

Custom field data is automatically included in the `checkout.completed` webhook payload, making it easy to integrate with your systems.
[Learn more about the checkout.completed webhook](https://docs.creem.io/code/webhooks).

---

# Checkout Customization
Source: https://docs.creem.io/features/checkout/checkout-customization

Customize your checkout and email receipts with your brand logo, colors, and theme for a seamless customer experience.

Deliver a seamless, on-brand experience from your application to the checkout and beyond. Creem lets you customize your checkout flow and email receipts with your store's logo, colors, and theme. Ensuring your customers always feel at home.

![Example of a branded checkout with custom logo and colors](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/Screenshot%202025-05-07%20at%2022.54.09-yY6OBPt5K5S0Ek9WmsA3AXk3p06awN.png)

Branded checkout example

## Why Customize Branding?

* **Consistent brand experience** from your app to checkout and receipts
* **Build trust** with your customers
* **Increase conversion** by reducing friction and confusion

> [!TIP]
>
> Your logo and colors are used on both the checkout page and the email receipt
> sent after a successful payment.

## How to Update Your Store Branding

**1. Open Account Settings**

Click your profile icon in the top right corner, then select **Settings**&#x20;
for your current store.

**2. Choose Branding Menu**

In the settings sidebar, navigate to **Branding**.

**3. Customize Your Branding**

<ul>
  <li>
    **Upload your logo** (used on checkout and email receipts)
  </li>

  <li>
    **Select your default checkout theme** (light or dark)
  </li>

  <li>
    **Pick your accent color** (used for buttons, upsells, and field
    borders)
  </li>

  <li>
    **Set your accent hover color** (for button hover states)
  </li>

  <li>
    **Choose your text color** (for dynamic buttons and component text)
  </li>
</ul>

**4. Save and Preview**

Save your changes. You can preview your checkout with the new branding
instantly.

![Creem branding settings UI with logo upload and color pickers](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/Screenshot%202025-05-07%20at%2022.55.01-7k1fgfuPbZHiOKxelfiAjYJNXZHEXB.png)

Branding settings UI

## Test Mode vs Live Mode

You can safely experiment with different branding options in [Test Mode](/getting-started/test-mode). These changes won't affect your live checkout. When you're ready, switch to live mode and apply your final branding for real customers.

## Programmatic Theme Selection

You can override the default checkout theme by appending `?theme=light` or `?theme=dark` to your checkout URL before redirecting your customers.

> [!TIP]
>
> Example:&#x20;
>
> `https://www.creem.io/payment/prod_3pcofZ4pTXtuvdDb1j2MMp?theme=dark`

> [card] [All Payment Link Parameters](/features/checkout/checkout-link#3-customize-with-url-parameters)
>
> See the full list of URL parameters you can use with payment links, including discount codes and metadata.

## Best Practices

* Use a high-contrast logo with a transparent background for best results
* Choose accessible color combinations for text and buttons
* Preview your checkout and email receipts in both light and dark themes
* Test your branding in test mode before going live

**Need help?** Reach out to our support team for guidance on branding best
practices or troubleshooting.

---

# Checkout Localization
Source: https://docs.creem.io/features/checkout/checkout-localization

Provide a native language checkout experience with automatic language detection and support for 42 languages worldwide.

Creem automatically localizes your checkout interface to match your customer's language, helping you reach a global audience and increase conversion rates through familiar, native-language interactions.

> [!NOTE]
>
> Localization applies only to the checkout interface elements (form labels,
> buttons, validation messages, payment UI). Your product names, descriptions,
> and other store content remain as you've entered them.

## Supported Languages

Creem supports 42 languages and regional variants, ensuring comprehensive global coverage:

### European Languages

Bulgarian, Croatian, Czech, Danish, Dutch, English, Estonian, Finnish, French, German, Greek, Hungarian, Italian, Latvian, Lithuanian, Maltese, Norwegian (Bokmål), Polish, Portuguese, Romanian, Russian, Slovak, Slovenian, Spanish, Swedish

### Regional Variants

* **English:** English (US), English (UK)
* **Spanish:** Spanish (Spain), Spanish (Latin America)
* **French:** French (France), French (Canada)
* **Portuguese:** Portuguese (Portugal), Portuguese (Brazil)
* **Chinese:** Simplified Chinese, Traditional Chinese (Hong Kong), Traditional Chinese (Taiwan)

### Asian Languages

Chinese (Simplified and Traditional), Filipino, Indonesian, Japanese, Korean, Malay, Thai, Turkish, Vietnamese

## How It Works

**Automatic Detection:** Creem detects the customer's browser language on first visit. If supported, the checkout displays in that language; otherwise, it defaults to English.

**Manual Override:** Customers can change languages using the language switcher in the checkout interface. Their preference is saved and persists across sessions.

**What's Localized:**

* Form labels and placeholders
* Validation and error messages
* Button text and calls-to-action
* Payment interface elements
* Order summary sections

## Fallback Behavior

* **Unsupported languages:** Defaults to English
* **Missing translations:** English text shown for incomplete translations
* **Partial browser support:** Closest supported language variant is selected

## Testing

Test different languages in [Test Mode](/getting-started/test-mode) by changing your browser's language preference or using the language switcher in the checkout interface.

## Frequently Asked Questions

> [accordion] Can I customize or disable certain languages?
>
> All 42 supported languages are automatically available to ensure the widest
> reach. Localization cannot be customized or disabled.

> [accordion] Are product names and descriptions localized?
>
> No, only the checkout interface is localized. Your product names,
> descriptions, and other store content remain as you enter them.

---

# Embedded Checkout
Source: https://docs.creem.io/features/checkout/embedded-checkout

Embed Creem checkout directly in your site — as a modal overlay or inline — without redirecting customers away.

Embedded checkout runs the entire Creem payment flow **inside your own site** instead of sending customers to a hosted page. Drop in a small script, open checkout as a modal or inline iframe, and get a callback when payment completes.

![Creem embedded checkout as a modal overlay on a merchant's site](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/embed-checkout-4sSl5sCtTb30kDoLuhCZHtZaW1qPp4.png)

Creem embedded checkout shown as a modal overlay on a merchant's site

## How it works

1. Create a **checkout session** on your server with your secret API key (see [Checkout API](/features/checkout/checkout-api)) and read its `checkoutUrl`.
2. Load the Creem embed script on your page.
3. Open the checkout as an overlay or inline, and handle `onComplete`.

> [!TIP]
>
> You create the session server-side (secret key) and pass the resulting URL to the browser — the URL is safe to expose, and completion is always confirmed server-side via webhook.

## 1. Create a checkout session (server-side)

Every embed needs a **checkout URL**, created on your server with your secret API key so the price and product can't be tampered with. Use the [Checkout API](/features/checkout/checkout-api) or one of its SDKs and read `checkoutUrl` (the raw REST API returns it as `checkout_url`):

```ts theme={null}
// Server-side only — keep CREEM_API_KEY secret
import { createCreem } from 'creem_io';

const creem = createCreem({ apiKey: process.env.CREEM_API_KEY! });

const checkout = await creem.checkouts.create({
  productId: 'prod_YOUR_PRODUCT_ID',
  successUrl: 'https://yoursite.com/success', // optional
});

// `checkoutUrl` is typed as optional in the SDK — assert (or guard) it:
const checkoutUrl = checkout.checkoutUrl!;

// Send `checkoutUrl` to the browser, then embed it (below).
```

Then embed that URL with **a framework SDK**, the **script loader**, or a **raw iframe** — pick one.

## 2. Choose an embed path

Use exactly **one** of the three paths below — framework SDKs, the script loader, or a raw iframe.

### Framework SDKs

First-class packages for **React (≥18), Vue (≥3), and Svelte (≥4)** with typed props and lifecycle events. They share a framework-agnostic core, [`@creem_io/embed`](https://www.npmjs.com/package/@creem_io/embed), which you can also use directly in vanilla JS.

> [tab] React
>
> ```bash npm theme={null}
> npm install @creem_io/react
> ```
>
> ```bash yarn theme={null}
> yarn add @creem_io/react
> ```
>
> ```bash pnpm theme={null}
> pnpm add @creem_io/react
> ```
>
> ```bash bun theme={null}
> bun add @creem_io/react
> ```
>
> ```tsx theme={null}
> import { CreemCheckout, CreemCheckoutInline } from '@creem_io/react';
>
> // Overlay — wrap any clickable element
> <CreemCheckout checkoutUrl={checkoutUrl} onComplete={(d) => console.log('paid', d)}>
>   <button>Subscribe</button>
> </CreemCheckout>
>
> // Inline — mount in place
> <CreemCheckoutInline
>   checkoutUrl={checkoutUrl}
>   onComplete={onComplete}
>   style={{ width: 460, height: 820 }}
> />
> ```
>
> Also available: the `useCreemCheckout()` hook and the `CreemEmbedCheckout.create()` promise API. [Full reference →](https://www.npmjs.com/package/@creem_io/react)

> [tab] Vue
>
> ```bash npm theme={null}
> npm install @creem_io/vue
> ```
>
> ```bash yarn theme={null}
> yarn add @creem_io/vue
> ```
>
> ```bash pnpm theme={null}
> pnpm add @creem_io/vue
> ```
>
> ```bash bun theme={null}
> bun add @creem_io/vue
> ```
>
> ```vue theme={null}
> <script setup>
> import { CreemCheckout, CreemCheckoutInline } from '@creem_io/vue';
> </script>
>
> <template>
>   <!-- Overlay -->
>   <CreemCheckout :checkout-url="checkoutUrl" @complete="onComplete">
>     <button>Subscribe</button>
>   </CreemCheckout>
>
>   <!-- Inline -->
>   <CreemCheckoutInline :checkout-url="checkoutUrl" @complete="onComplete" />
> </template>
> ```
>
> Also available: the `useCreemCheckout()` composable and `CreemEmbedCheckout.create()`. [Full reference →](https://www.npmjs.com/package/@creem_io/vue)

> [tab] Svelte
>
> ```bash npm theme={null}
> npm install @creem_io/svelte
> ```
>
> ```bash yarn theme={null}
> yarn add @creem_io/svelte
> ```
>
> ```bash pnpm theme={null}
> pnpm add @creem_io/svelte
> ```
>
> ```bash bun theme={null}
> bun add @creem_io/svelte
> ```
>
> ```svelte theme={null}
> <script>
>   import { CreemCheckout, CreemCheckoutInline } from '@creem_io/svelte';
> </script>
>
> <!-- Overlay — wrap any clickable element -->
> <CreemCheckout {checkoutUrl} onComplete={onComplete}>
>   <button>Subscribe</button>
> </CreemCheckout>
>
> <!-- Inline -->
> <CreemCheckoutInline {checkoutUrl} onComplete={onComplete} style="height:820px" />
> ```
>
> Low-level: the `{@attach}` attachments (Svelte 5.29+) or `use:` actions (Svelte 4). [Full reference →](https://www.npmjs.com/package/@creem_io/svelte)

Every SDK takes the same options as the loader below (`theme`, `locale`) and emits the same `ready` + `completed` events.

On completion the embed behaves exactly like the hosted checkout's return page:

* **Product has a Return URL** → a short confirmation screen, then the top window navigates there (\~3s).
* **No Return URL** → a "View order" button; the embed stays open until the customer closes it.

To keep customers fully inline, call `close()` inside `onComplete` — it dismisses the embed **and cancels the pending redirect**. Cancelling the redirect from `close()` requires `@creem_io/embed` ≥ 0.3.3 (or `@creem_io/react` / `/vue` / `/svelte` ≥ 0.2.3); on older versions `close()` dismisses the modal but the redirect still fires.

![Embedded checkout success screen: 'Thank you for your payment' with a 'Returning to Merchant in 2s' countdown button](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/embed-completion-return-url.png)

Product has a Return URL — a confirmation screen with a 'Returning to Merchant' countdown, then the redirect.

![Embedded checkout success screen: 'Thank you for your payment' with a 'View Order' button](https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/embed-completion-view-order.png)

No Return URL — a 'View order' button; the embed stays open until the customer closes it (or you call close() in onComplete).

#### Open on click (dynamic sessions)

The components above need the `checkoutUrl` at render time. For a **pricing grid** — many products, where you don't want to pre-create a session for each one on page load — create the session **on demand** and open it imperatively with the `useCreemCheckout()` hook:

```tsx theme={null}
import { useCreemCheckout } from '@creem_io/react';

function BuyButton({ productId }: { productId: string }) {
  const openCheckout = useCreemCheckout();

  async function buy() {
    // Create the session on YOUR server (keeps the secret key off the client),
    // then open the returned URL — no need to pre-create sessions on load.
    const res = await fetch('/api/checkout', {
      method: 'POST',
      body: JSON.stringify({ productId }),
    });
    const { checkoutUrl } = await res.json();
    openCheckout({ checkoutUrl, onComplete: (detail) => console.log('paid', detail) });
  }

  return <button onClick={buy}>Subscribe</button>;
}
```

Vue exposes the same `useCreemCheckout()` composable. In vanilla JS (or any framework), use the promise-based `CreemEmbedCheckout.create({ checkoutUrl })`, which resolves once the checkout has rendered.

### Script loader

For non-framework apps, or when you want a global `Creem` object. No build step — drop in the loader script and open checkout from any framework or plain HTML.

#### Overlay

**1. Add the script**

```html theme={null}
<script src="https://www.creem.io/embed.js" defer></script>
```

**2. Open checkout on click**

```html theme={null}
<button id="buy">Subscribe</button>
<script>
  document.getElementById('buy').onclick = () => {
    Creem.openCheckout({
      checkoutUrl: 'CHECKOUT_URL', // from step 1
      onComplete: (detail) => {
        // detail = { checkoutId, orderId, orderNo }
        console.log('Payment complete', detail);
      },
    });
  };
</script>
```

The overlay shows the confirmation screen on success; call `Creem.close()` from `onComplete` to dismiss it — this also **cancels the pending redirect** to the Return URL, keeping the customer on your page.

#### Inline

Mount checkout inside a container on your page:

```html theme={null}
<div id="creem-checkout" style="height: 820px"></div>
<script>
  Creem.mount({
    checkoutUrl: 'CHECKOUT_URL',
    container: '#creem-checkout',
    onComplete: (detail) => unlockContent(detail.orderId),
  });
</script>
```

> [!WARNING]
>
> **`onComplete` is UX-only.** It fires in the browser and can be spoofed — use it to close the modal or show a success state. Grant entitlements / fulfil orders from your **[webhook handler](/code/webhooks)** (verified server-side), never from `onComplete`.

#### Declarative data attributes

Any element with `data-creem-checkout` opens the overlay on click — no JS wiring, but it still relies on the loader script above:

```html theme={null}
<a data-creem-checkout data-creem-url="CHECKOUT_URL">Buy now</a>
```

Optionally set the theme and language with `data-creem-theme` and `data-creem-locale`:

```html theme={null}
<a
  data-creem-checkout
  data-creem-url="CHECKOUT_URL"
  data-creem-theme="dark"
  data-creem-locale="fr"
>Buy now</a>
```

### Raw iframe

The lowest-level option — no loader, no SDK. Use it when you only need inline display and will handle the lifecycle yourself, or don't need callbacks:

```html theme={null}
<iframe
  src="CHECKOUT_URL"
  allow="payment *; publickey-credentials-get *"
  style="border:0;width:460px;height:820px">
</iframe>
```

> [!WARNING]
>
> The `allow="payment *; publickey-credentials-get *"` attribute is required — without it, digital wallets, passkeys, and 3-D Secure challenges can't run inside the iframe. (The framework SDKs and the script loader set this for you.)

## Presentation — theme & language

Works with the framework SDKs and the script loader. `openCheckout` and `mount` accept two presentation options, appended to the checkout URL for you:

```js theme={null}
Creem.openCheckout({
  checkoutUrl: 'CHECKOUT_URL',
  theme: 'dark',   // 'light' | 'dark'
  locale: 'pt-BR', // BCP47 tag — forces the checkout language
});
```

By default the checkout follows the customer's **browser language**. Pass `locale` to force a specific one (e.g. to match your own site's language). Unsupported locales fall back to English. See the [supported languages](/features/checkout/checkout-api) for the full list.

## Affiliate attribution

If you run the Creem [Affiliate Program](/features/affiliate-program), embedded checkout still credits referred sales to the right affiliate — and the SDKs and script loader handle it for you. Here's what happens, and the one edge case worth knowing.

**How it works**

* An affiliate link (`creem.io/affiliate?code=…`) sends the visitor to your site and appends a `creem_ref` token to the landing URL.
* On the **hosted** checkout, attribution rides a first-party cookie on Creem's domain — nothing to do.
* Inside the **embed**, the checkout runs in a cross-site iframe, so the browser doesn't send that cookie there — in any browser. Attribution instead rides the token: the SDK/loader reads `creem_ref` from your page, **persists it in your site's own first-party storage**, and forwards it into the checkout iframe, so it works uniformly everywhere. No code needed for the common case.

> [!NOTE]
>
> `creem_ref` is an **opaque, signed token** — it identifies the click, not the affiliate. Don't try to parse an affiliate code out of it, and you don't need to read or forward it yourself: the SDKs and loader do it automatically. (It mirrors `client_reference_id` in Stripe-based tools like Rewardful and Tolt.)

**Edge case: separate landing and checkout pages**

The token arrives on whatever page the affiliate link points to. The SDK captures it automatically when it runs on that page. But if a visitor lands on `/?creem_ref=…`, then **navigates** to another page (say `/pricing`) before opening checkout, and your app drops the query string on that navigation, the token is no longer on the URL. If it wasn't captured before that navigation, attribution is lost — in every browser, since the embed relies on the token, not the cookie.

To cover this, call `captureAffiliateRef()` once early in your app (e.g. a root layout) so the token is captured on the landing page and stored for later:

```tsx theme={null}
// Root layout / top-level component — runs on every page
'use client';
import { useEffect } from 'react';
import { captureAffiliateRef } from '@creem_io/react'; // also in /vue, /svelte, /embed

export function AffiliateRefCapture() {
  useEffect(() => { captureAffiliateRef(); }, []);
  return null;
}
```

> [!TIP]
>
> The **script loader** (`creem.io/embed.js`) captures the token automatically on every page it loads on — so if you include the `<script>` site-wide (not just on the checkout page), there's nothing to add.

**Manage it yourself (optional)**

We persist `creem_ref` in `localStorage` by default. Prefer your own storage — `sessionStorage`, your own cookie, or server-side? Read the value off the landing URL, store it however you like, and append it to the `checkoutUrl` you pass to the SDK. The SDK **won't overwrite a `creem_ref` you've already set on the URL**, so your value wins:

```ts theme={null}
// On your affiliate landing page — capture into your own store
const ref = new URLSearchParams(location.search).get('creem_ref');
if (ref) sessionStorage.setItem('creem_ref', ref);

// When you open checkout — put it back on the checkout URL yourself
const stored = sessionStorage.getItem('creem_ref');
const url = new URL(checkoutUrl);
if (stored) url.searchParams.set('creem_ref', stored);
openCheckout({ checkoutUrl: url.toString() });
```

## API reference

The framework SDKs (`@creem_io/react`, `/vue`, `/svelte`) accept these same options — as props/args, with `onComplete`/`onClose` surfaced as the `complete`/`close` events where idiomatic.

### `Creem.openCheckout(options)`

Opens checkout in a modal overlay.

**checkoutUrl** `string` *required*

The checkout session URL from the [Checkout API](/features/checkout/checkout-api).

**theme** `'light' | 'dark'`

Color theme for the checkout. Defaults to light.

**locale** `string`

BCP47 language tag (e.g. `'fr'`, `'pt-BR'`) to force the checkout language. Defaults to the customer's browser language; unsupported locales fall back to English.

**onReady** `() =\> void`

Called once the checkout UI has rendered and is ready for input.

**onComplete** `(detail) =\> void`

Called when payment completes. `detail = { checkoutId, orderId?, orderNo?, redirect?, redirectUrl? }` — `redirectUrl` is the merchant success URL, if set.

**onClose** `() =\> void`

Called when the overlay is dismissed by the customer.

**Returns** a handle `{ close() }` — call `close()` to dismiss the overlay programmatically.

### `Creem.mount(options)`

Mounts checkout inline. Same options as `openCheckout`, plus:

**container** `string | HTMLElement` *required*

The element (or a CSS selector) to mount the checkout iframe into. The loader accepts a CSS selector; the npm `@creem_io/embed` `mount` requires an `HTMLElement` (pass `document.querySelector('#…')`).

**Returns** a handle `{ destroy() }` — call `destroy()` to unmount the inline checkout and remove its listener (important in SPAs, e.g. on component unmount).

### `Creem.close()`

Programmatically closes the overlay.

### `captureAffiliateRef()`

An SDK export (`@creem_io/embed`, `/react`, `/vue`, `/svelte`) — not a method on the loader, which captures automatically. Reads the affiliate `creem_ref` token from the current URL, persists it to your site's first-party storage, and returns the active token (from the URL, or a previously stored one), or `null`. `openCheckout`/`mount` already do this; call it directly only to capture on a **landing page** the visitor reaches before opening checkout (see [Affiliate attribution](#affiliate-attribution)). Safe anywhere — a no-op during SSR and when no token is present.

**Returns** `string | null`.

## Events

Under the hood, the checkout posts messages to the parent window over its lifecycle. The loader handles these for you (`onReady`, `onComplete`); if you build a fully custom integration (e.g. a raw iframe), listen for them directly:

```js theme={null}
window.addEventListener('message', (event) => {
  // Only trust events from the checkout's own origin.
  if (event.origin !== 'https://www.creem.io') return;
  const data = event.data;
  if (data?.source !== 'creem-embed') return;
  if (data.type === 'ready') {
    console.log('checkout ready');
  } else if (data.type === 'completed') {
    // { checkoutId, orderId, orderNo, redirect, redirectUrl }
    console.log('completed', data);
  }
});
```

**source** `string`

Always `"creem-embed"`.

**version** `number`

Protocol version (currently `1`).

**type** `string`

`"ready"` when the UI has rendered, then `"completed"` on payment.

> [!NOTE]
>
> **Digital wallets.** **Google Pay** works inside the embedded iframe. **Apple Pay does not** — this is an Apple platform restriction, not an embed limitation. In a cross-origin iframe, Safari only presents the Apple Pay sheet when the **top-level page's domain** (your site) is registered as an Apple Pay merchant domain and the merchant session is validated against that top-level domain, not the iframe's. Your site isn't registered under Creem's Apple Pay account, so Safari suppresses the button — Google Pay has no equivalent top-level-domain requirement, which is why it still appears. Card and 3-D Secure payments always work in the embed. If Apple Pay is critical for you, use the hosted checkout page, where payment runs on Creem's own registered domain.

---

# Creates a new checkout session
Source: https://docs.creem.io/api-reference/endpoint/create-checkout

post /v1/checkouts
Create a new checkout session to accept one-time payments or start subscriptions. Returns a checkout URL to redirect customers.

---

# Retrieve a checkout session
Source: https://docs.creem.io/api-reference/endpoint/get-checkout

get /v1/checkouts
Retrieve details of a checkout session by ID. View status, customer info, and payment details.

---

