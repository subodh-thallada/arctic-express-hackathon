<!-- Extracted verbatim from https://docs.creem.io/llms-full.txt, fetched 2026-12-02. Pages joined in order below. -->

# Discount Codes
Source: https://docs.creem.io/features/discounts

Create and manage discount codes to drive sales, reward customers, and run promotional campaigns for your products.

Discount codes give you powerful tools to incentivize purchases and run promotional campaigns. You can create percentage-based or fixed-amount discounts that apply to specific products, with full control over duration, expiration, and redemption limits.

## Creating Discount Codes

### Via Dashboard

1. Navigate to **Discounts** in your [Creem Dashboard](https://creem.io/dashboard/discounts)
2. Click **Create Discount Code**
3. Configure your discount settings:
   * **Name**: Internal name for your reference (e.g., "Holiday Sale 2024")
   * **Code**: Customer-facing code (e.g., "HOLIDAY50")
   * **Type**: Percentage or fixed amount
   * **Amount/Percentage**: The discount value
   * **Duration**: How long the discount applies
   * **Products**: Which products this code applies to
   * **Expiration Date**: When the code expires (optional)
   * **Max Redemptions**: Limit total uses (optional)
4. Click **Create** to activate the discount

### Via API

You can also create discounts programmatically using the API.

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
> // Create a percentage discount
> const percentageDiscount = await creem.discounts.create({
>   name: "Percentage Discount",
>   code: "PERC10",
>   currency: "USD",
>   type: "percentage",
>   percentage: 10,
>   duration: "forever",
>   appliesToProducts: ["prod_YOUR_PRODUCT_ID"],
> });
>
> // Create a fixed amount discount
> const fixedDiscount = await creem.discounts.create({
>   name: "Fixed Discount",
>   code: "FIXED10",
>   amount: 1000, // In cents
>   currency: "USD",
>   type: "fixed",
>   duration: "forever",
>   appliesToProducts: ["prod_YOUR_PRODUCT_ID"],
> });
> ```

> [tab] REST API
>
> ```bash theme={null}
> # Create a percentage discount
> curl -X POST https://api.creem.io/v1/discounts \
>   -H "x-api-key: YOUR_API_KEY" \
>   -H "Content-Type: application/json" \
>   -d '{
>     "name": "Launch Week Special",
>     "code": "LAUNCH50",
>     "type": "percentage",
>     "percentage": 50,
>     "duration": "once",
>     "applies_to_products": ["prod_YOUR_PRODUCT_ID"],
>     "expiry_date": "2024-12-31T23:59:59Z",
>     "max_redemptions": 100
>   }'
> ```
>
> ```bash theme={null}
> # Create a fixed amount discount
> curl -X POST https://api.creem.io/v1/discounts \
>   -H "x-api-key: YOUR_API_KEY" \
>   -H "Content-Type: application/json" \
>   -d '{
>     "name": "Welcome Bonus",
>     "code": "WELCOME20",
>     "type": "fixed",
>     "amount": 20,
>     "currency": "USD",
>     "duration": "once",
>     "applies_to_products": ["prod_YOUR_PRODUCT_ID"]
>   }'
> ```

***

## Discount Types

### Percentage Discounts

Reduce the price by a percentage (e.g., 25% off).

```json theme={null}
{
  "type": "percentage",
  "percentage": 25,
  "duration": "once"
}
```

A \$100 product with a 25% discount becomes \$75.

### Fixed Amount Discounts

Reduce the price by a fixed amount in a specific currency (e.g., \$20 off).

```json theme={null}
{
  "type": "fixed",
  "amount": 20,
  "currency": "USD",
  "duration": "once"
}
```

A \$100 product with a \$20 discount becomes \$80.

***

## Duration Options

Control how long a discount applies for subscriptions.

### Once

Applies only to the first payment. Perfect for acquisition discounts.

```json theme={null}
{
  "duration": "once"
}
```

**Use case**: "Get 50% off your first month" for a monthly subscription.

### Forever

Applies to all payments for the lifetime of the subscription.

```json theme={null}
{
  "duration": "forever"
}
```

**Use case**: "Lifetime 20% discount for early supporters" on a subscription.

### Repeating

Applies for a specific number of months, then reverts to full price.

```json theme={null}
{
  "duration": "repeating",
  "durationInMonths": 3
}
```

**Use case**: "50% off for your first 3 months" on a subscription.

> [!NOTE]
>
> Duration only affects subscription products. For one-time payments, the discount is always applied
> once.

***

## Applying Discount Codes

### Customer-Entered Codes

Customers can enter discount codes directly at checkout. If the code is valid for the product and hasn't expired, it will automatically apply.

No implementation required - this works out of the box!

### Pre-Applied Codes

Pre-apply a discount code programmatically when creating a checkout session. This is useful for landing pages, email campaigns, or special offers.

> [tab] Next.js
>
> ```tsx theme={null}
> import { CreemCheckout } from "@creem_io/nextjs";
>
> export function PromoButton() {
>   return (
>     <CreemCheckout productId="prod_YOUR_PRODUCT_ID" discountCode="LAUNCH50">
>       <button>Claim 50% Off</button>
>     </CreemCheckout>
>   );
> }
> ```

> [tab] TypeScript SDK
>
> ```typescript theme={null}
> const checkout = await creem.checkouts.create({
>   productId: "prod_YOUR_PRODUCT_ID",
>   discountCode: "LAUNCH50",
>   successUrl: "https://yoursite.com/success",
> });
>
> // Redirect to checkout with discount pre-applied
> window.location.href = checkout.checkoutUrl;
> ```

> [tab] Better Auth
>
> ```typescript theme={null}
> const { data } = await authClient.creem.createCheckout({
>   productId: "prod_YOUR_PRODUCT_ID",
>   discountCode: "LAUNCH50",
>   successUrl: "/dashboard",
> });
>
> if (data?.url) {
>   window.location.href = data.url;
> }
> ```

> [tab] REST API
>
> ```bash theme={null}
> curl -X POST https://api.creem.io/v1/checkouts \
>   -H "x-api-key: YOUR_API_KEY" \
>   -H "Content-Type: application/json" \
>   -d '{
>     "product_id": "prod_YOUR_PRODUCT_ID",
>     "discount_code": "LAUNCH50",
>     "success_url": "https://yoursite.com/success"
>   }'
> ```

***

## Managing Discount Codes

### Retrieve a Discount

Get details about a specific discount code.

> [tab] TypeScript SDK
>
> ```typescript theme={null}
> // By discount ID
> const discount = await creem.discounts.get({
>   discountId: "disc_1234567890",
> });
>
> // By discount code
> const discount = await creem.discounts.get({
>   discountCode: "LAUNCH50",
> });
>
> console.log(discount.redeem_count); // See how many times it's been used
> ```

> [tab] REST API
>
> ```bash theme={null}
> # By discount ID
> curl -X GET "https://api.creem.io/v1/discounts?discount_id=disc_1234567890" \
>   -H "x-api-key: YOUR_API_KEY"
>
> # By discount code
> curl -X GET "https://api.creem.io/v1/discounts?discount_code=LAUNCH50" \
>   -H "x-api-key: YOUR_API_KEY"
> ```

### Delete a Discount

Permanently delete a discount code. This action cannot be undone.

> [tab] TypeScript SDK
>
> ```typescript theme={null}
> await creem.discounts.delete({
>   discountId: "disc_1234567890",
> });
> ```

> [tab] REST API
>
> ```bash theme={null}
> curl -X DELETE https://api.creem.io/v1/discounts/disc_1234567890/delete \
>   -H "x-api-key: YOUR_API_KEY"
> ```

***

## Next Steps

> [card] [Revenue Splits](/features/split-payments)
>
> Automatically split revenue between multiple parties

> [card] [Trials](/features/trials)
>
> Offer free or paid trials for your subscriptions

> [card] [Customer Portal](/features/customer-portal)
>
> Let customers manage their subscriptions and billing

> [card] [Addons](/features/addons/licenses)
>
> Add licenses, file downloads, and more to your products

---

# Creates a discount, or updates the one with the same external_id
Source: https://docs.creem.io/api-reference/endpoint/create-discount-code

post /v1/discounts
Create promotional discount codes for products. Set percentage or fixed amount discounts with expiration dates. With an `external_id` the call is an upsert: it creates the discount when the key is new and updates the discount that holds the key otherwise. It matches by `external_id` only, never by `code`. Only the fields you send change, each with the meaning `PATCH /v1/discounts/{id}` gives it; the code cannot change, and a different code is ignored with a `field_not_writable` warning (a difference only in case is no change). A request that changes nothing answers `unchanged` and writes nothing, so retrying after a timeout is safe. The discount comes back with `write_result`. Send `If-None-Match: *` to create only.

---

# Retrieve discount
Source: https://docs.creem.io/api-reference/endpoint/get-discount-code

get /v1/discounts
Retrieve discount code details by ID or code. Check usage limits, expiration, and discount amount.

---

# Update a discount
Source: https://docs.creem.io/api-reference/endpoint/update-discount-code

patch /v1/discounts/{id}
Update a discount. Only supplied fields change; the code never does. Once redeemed, its amount, type, currency and duration are fixed. A discount with a Stripe coupon also keeps its expiry, redemption limit and products; a name change renames the coupon. A request that changes nothing answers `unchanged` and writes nothing; an `expiry_date` in the past answers `400`, even when it is the stored one, so leave it out once it has passed. The discount comes back with `write_result`.

---

# Delete a discount
Source: https://docs.creem.io/api-reference/endpoint/delete-discount-code

delete /v1/discounts/{id}/delete
Permanently delete a discount code. Prevent further usage of the discount.

---

# Search discounts
Source: https://docs.creem.io/api-reference/endpoint/search-discounts

get /v1/discounts/search
Search and list discount codes for a store with filters and pagination.

---

