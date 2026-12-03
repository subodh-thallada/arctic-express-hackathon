<!-- Source: https://docs.boat.dev/billing/plan-changes | fetched 2026-12-02 | verbatim copy -->

# Card, invoices and plan changes
Source: https://docs.boat.dev/billing/plan-changes

Change your card, get invoices and receipts, add a VAT ID, upgrade or downgrade, cancel the plan, refunds, and move a plan between a personal account and an organization.

boat bills through Stripe. Open the Stripe billing portal for your card and your invoices:

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat billing portal
```

On the dashboard: [Billing](https://boat.dev/dashboard?tab=billing) > **Manage billing**.

## Card, invoices and receipts

| You want to | Do this |
| - | - |
| Change the card | Open the portal. Add the new card and make it the default. |
| Pay an invoice that failed | Open the portal. Pay the open invoice there. This never charges twice. |
| Get invoices and receipts | Open [Billing](https://boat.dev/dashboard?tab=billing) > **Invoices**. The list has your latest plan invoices, wallet payments and auto top-ups. Every payment has an invoice with a PDF, auto top-ups included. A refunded top-up shows its receipt. |
| Add a VAT or tax ID, an address or a company name | Enter it at checkout, or open the portal later. It goes on every next invoice. |
| Know the charge on your bank statement | Statements show **DEDALE AI**, the company behind boat. |

* Checkout does not add VAT or sales tax on top of the plan price.
* For an organization, add `--org <org>`: `boat --org acme billing portal`. Only the owner can open it.

## Upgrade or downgrade

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat billing plan          # list the plans
boat billing plan 100      # move to the $100 plan
```

On the dashboard, click **Upgrade to …** or **Downgrade to …** on the Billing tab. The confirm dialog shows the exact charge.

### Upgrade

An upgrade applies at once:

1. A new billing month starts that day.
2. Stripe credits the unused part of the old plan: the smaller of the unused days and the unused included time.
3. Stripe charges the full price of the new plan, minus that credit.
4. The new plan's limits and included time apply at once. The time that you used so far counts against the old plan.

* Example: on day 10 of the \$500 plan, you used all the included time. No included time is unused, so the credit is zero. The invoice shows the credit for the unused days and a line for the included time used, and they cancel out.
* When the credit is larger than the new price, Stripe charges nothing. The rest stays as credit for your next invoices.
* If the card fails, the plan does not change. Your sandboxes keep running on the old plan.
* A plan change during the [free trial](/free-trial) ends the trial.

### Downgrade

A downgrade applies at the end of the paid month:

1. You keep the limits and included time of the current plan until the paid month ends.
2. Nothing is charged or credited today.
3. At the end of the paid month, the lower plan starts. Stripe charges its price on that renewal.

* The Billing tab shows **Changes to … on …** until then.
* To undo the downgrade, click **Keep … plan**, or run `boat billing plan` with the current plan.
* An upgrade before the end of the month replaces the downgrade.
* During the [free trial](/free-trial), a downgrade applies at once and ends the trial.

## Cancel the plan

Run `boat billing cancel`. Or open [Dashboard > Billing](https://boat.dev/dashboard?tab=billing) and click **Cancel plan**.

To pause, take the offer in that step, or run `boat billing cancel --keep-disks`. The plan stops, you pay nothing more, and boat keeps the disks of your stopped sandboxes for 90 days after the paid month, not 14. To resume them, subscribe again.

| When | What happens |
| - | - |
| Until the end of the paid month | Nothing changes. The plan does not renew. Click **Keep plan active** to undo the cancel. |
| At the end of the paid month, with money in the wallet | Running sandboxes keep running on the wallet. An organization drops to the limits of one seat. |
| At the end of the paid month, with an empty wallet | boat stops your running sandboxes. Their disks stay. Resume them after you subscribe again. |

* boat does not refund the rest of the month after a cancel.
* The money in your wallet stays on your account.
* Saved snapshots stay. Your included count follows the new plan. Each one above it costs \$0.056 a day from the wallet.
* To subscribe again, pick a plan on the Billing tab. You get no second trial.
* An organization owner cancels the organization plan in the Stripe portal: `boat --org acme billing portal`.

To cancel a trial, read [Free trial](/free-trial#cancel-the-trial). To close the account and delete your data, read [Close your account](/data-retention/close-account). A close cancels the plan at once.

## Refunds

boat does not refund unused time in general. boat refunds by itself in these cases:

| Case | Refund |
| - | - |
| You [move a personal plan to an organization](/organizations/move-personal-plan) | The unused share of the month, to your card |
| Stripe takes a payment after the plan was cancelled | The full payment |
| A stop is refused because a snapshot failed | No charge for that time. You do not need to ask. |

For any other case, [contact support](/support) with the invoice number.

## Move a plan between personal and organization

| From | To | How |
| - | - | - |
| Personal | Organization | `boat --org acme org migrate`. Read [Move a personal plan in](/organizations/move-personal-plan). |
| Organization | Personal | No single command. See the steps below. |

To move from an organization back to a personal plan:

1. Make your personal account the active wallet: `boat org switch personal`.
2. Start a personal plan: `boat billing plan 20`.
3. Optional: delete the organization with `boat org delete`. You must be the owner and the last member.

When you delete the organization:

* Its plan ends at once. boat does not refund the rest of the month.
* Each sandbox goes back to the personal billing of the person who created it.

## Seats

An organization pays one plan price per seat. Seat changes are prorated. Read [Seats, limits and caps](/organizations/seats-and-limits).
