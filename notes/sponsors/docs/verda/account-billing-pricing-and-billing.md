<!-- Source: https://docs.verda.com/account/billing/pricing-and-billing/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "How Verda pricing and billing work: on-demand and spot rates, top-ups and invoices, usage tracking, and what you are charged for while an instance idles."
revision_date: 09.11.2026
---

# Pricing and Billing

## GPU pricing

We provide state-of-the-art hardware at competitive prices. Click the card below to view our current pricing for On-Demand instances.

[**Products & Pricing** — View our current prices for all GPUs](https://verda.com/pricing)

***

## Why pricing varies by location

The cost of running a data center depends heavily on where it sits. Electricity, the largest ongoing expense, varies in price depending on the local energy market, grid mix, and taxes. Wages, land and construction costs, corporate taxes, and cooling costs also vary by location. We price each location to reflect what it actually costs us to operate there: where our costs are lower, your price is lower too. This is standard practice across the cloud industry.

This also gives you a lever for managing cost. If your workload has no strict location requirements, such as batch jobs, training runs, or dev environments, you can deploy it in a lower-cost region to reduce spend. If it has latency or data residency requirements, the location that meets them is priced according to its own operating cost.

***

## Long-term contract discounts

We understand compute can be expensive, which is why we offer discounts for long-term contracts. You can choose long-term contracts for GPU Instances and Instant Clusters via the console or [contact our sales team for customized GPU clusters](https://docs.verda.com/start-here/support/#cluster-sales).

Long-term contracts are paid up-front.

### When a long-term contract ends

You choose what happens to a long-term instance when its contract ends. The options are:

- **Pay As You Go** (default): the instance keeps running without the long-term discount. The instance and its attached volumes are billed at the Pay As You Go price until you delete them.
- **Auto-extension**: the contract is extended automatically for another period of the same length, together with the volumes attached to the instance.
- **No extension**: the instance is deleted when the contract ends. Its volumes are kept (see the warning below).

To change the option:

1. In the console, open the instance.
2. Under **Contract extension**, select **Edit** > **Edit auto-renewal settings**.
3. Under **When contract ends**, select **Auto-extension**, **Pay As You Go** or **No extension**. With **No extension**, the dialog shows the date and time the contract ends.
4. Select **Confirm changes**.

!!! warning
    With **No extension**, only the instance is deleted. Its volumes are detached, switch to Pay As You Go and are billed until you delete them. If you no longer need the data, delete the volumes after the contract ends. See [Deleting storage](https://docs.verda.com/storage/deleting-storage/).

#### How auto-extension is paid

The extension is charged 4 days before the contract ends, and we email you before it happens. The price is deducted from your project balance. If the balance does not cover it, your saved card is charged instead, even if auto top-up is turned off.

!!! info
    A long-term volume that you detach from the instance is not extended with it. The volume switches to Pay As You Go when its own contract ends.

For current Pay As You Go prices, see the [pricing page](https://verda.com/pricing).

***

## Making Payments

### Bare-metal Clusters

Every Bare-metal Cluster contract is tailored to your specific requirements. You will receive a custom invoice based on your consultations with our sales and technical teams. If you have specific payment needs, feel free to reach out to our team at [support@verda.com](mailto:support@verda.com).

### Cloud Console

When using the Cloud Console, you can deploy instances and clusters using the following payment models:

* Long-term: Secure your resources by paying up-front for a set contract length.
* Pay As You Go: Pay only for what you use, with billing calculated in pre-paid 10-minute increments. If a resource is terminated before the billed period ends, the unused portion is automatically refunded within the next billing period.

You can manage your payments through the **Billing & Top-up** tab in the navigation sidebar or directly on the **Deploy a new instance** page.

Since our services operate on a prepaid basis, your usage is limited to your available balance. For Pay As You Go instances, your balance is automatically deducted in pre-paid 10-minute increments.

!!! danger
    If your balance reaches zero, your instances will be discontinued and your volumes (data) will be deleted.

    _Your volumes can be restored up to 96 hours after deletion._


***

### Topping up in the console

#### One-time top-up

This option adds a specific amount to your balance as a single transaction. It's a great choice if you are just starting out, running a few tests, or aren't yet sure how much compute power you'll need.

#### Automatic top-up

To ensure your projects keep running without interruption, you can set up auto top-up. This automatically charges your saved card whenever your balance falls below a threshold you define. This is the best way to prevent your resources from being accidentally deleted due to an empty balance.

Once enabled, a green icon will appear next to your project balance so you know you're covered.

![](https://docs.verda.com/assets/pricing-auto-top-up.png)

!!! tip
    Give yourself a buffer: We recommend setting your top-up trigger to a value equal to at least 12 hours of your estimated usage. This gives you a safe window to react if there's ever a temporary payment issue.

!!! warning
    Check your payment card for expiration date, and enable low balance notifications in case your payment card fails for any reason.


***

### Topping up via Bank Transfer

You can easily add funds to your Verda Cloud balance using a bank transfer. The process depends on your currency and location.

#### For EUR accounts with SEPA-enabled banks

If you are using a European bank within the SEPA zone, you can generate your transfer details instantly:

1. Navigate to Settings: Go to the **Bank Transfer** tab in your account settings.
2. Verify your info: Select your bank's country and enter the last 4 digits of your sending IBAN.
3. Get your details: You will immediately see your unique IBAN, BIC, and a list of frequently asked questions to help you complete the transfer.

![](https://docs.verda.com/assets/pricing-wire-transfer.png)

!!! info "Note"
    If you have multiple projects in your account, wire transfers will arrive in your Unallocated Balance (located in your account settings page), where you can then distribute them to your specific projects.


<!-- --8<-- [start:pros-billing-invoices] -->
#### For USD accounts or non-SEPA banks

If you prefer to pay in USD or your bank is outside the SEPA zone, we handle these requests manually via a bank invoice.

* Minimum Amount: The minimum for invoice-based top-ups is 10,000 EUR or USD.
* How to request: Please email [sales@verda.com](mailto:sales@verda.com) with the subject "Bank Invoice Top-up" and include the following details:
  * User Info: Your full name and the Verda User Account to be credited.
  * Company Details: Company name, street address (with postal code/city/state), and your Company Registration/Tax number.
  * Billing Contact: The name and email address for the person receiving the invoice.
  * Amount: The total amount you wish to top up (in EUR or USD).

Once we receive your email, we will send over an invoice. Your balance will be updated as soon as the payment is successfully processed.
<!-- --8<-- [end:pros-billing-invoices] -->

***

### Credit coupons

During promotions, events, and hackathons, we sometimes offer credit coupons. You can apply this coupon in the **Billing & settings** section of the project of your choosing.

![](https://docs.verda.com/assets/pricing-credit-coupon.png)

See more about earning and redeeming credits: [Get Free Compute Credits](https://docs.verda.com/account/billing/how-to-receive-credits/)

***

## Low balance

<!-- --8<-- [start:pros-low-balance] -->

By default, the low balance icon is visible when your balance has **less than 48 hours of running time** for all your resources combined. You can change this setting in the **Email notifications** tab.
<!-- --8<-- [end:pros-low-balance] -->

<div align="left"><img src="https://docs.verda.com/account/assets/pricing-low-balance-icon.png" alt=""></div>

<!-- --8<-- [start:pros-low-balance] -->
!!! danger
    We recommend topping up your account immediately to avoid any deletion of your instances or volumes.


For running resources with an unspecified duration, we recommend enabling automatic top-up.
<!-- --8<-- [end:pros-low-balance] -->

***

## Project Billing

[View project billing information](https://docs.verda.com/account/account-and-access/team-project/#project-billing)
