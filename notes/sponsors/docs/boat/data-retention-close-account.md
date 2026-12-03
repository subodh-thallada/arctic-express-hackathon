<!-- Source: https://docs.boat.dev/data-retention/close-account | fetched 2026-12-02 | verbatim copy -->

# Close your account and GDPR erasure
Source: https://docs.boat.dev/data-retention/close-account

Close your account, reopen it within 30 days, or erase it for good for a GDPR request (right to erasure).

Closing removes the whole account, not one sandbox. To delete one sandbox, read [Delete a sandbox or snapshot](/data-retention/delete).

You can close the account only on the [Account](https://boat.dev/dashboard?tab=account) tab. It needs a dashboard sign-in session. boat refuses the request from an API key and from the CLI.

## What closing does

Closing does all of these at once:

* It cancels your subscription **immediately**, not at the end of the period. You lose the remaining included time and the money in your wallet. If you close just after a renewal, you lose that renewal.
* It stops every running sandbox. Each stop saves the disk first.
* It revokes every API key and every other session. The session that you closed from stays active, so you can still read your invoices.
* It sends you a confirmation email with the date when boat purges your data.

## The 30-day window

| Time after closing | State of the account |
| - | - |
| Up to **30 days** | Closed but you can get it back. **Reopen** on the same tab brings it back, except the subscription. |
| After 30 days | boat purges the sandbox data permanently. If you reopen, you get a working but empty account. |

## Permanent erasure (GDPR)

> [!WARNING]
>
> The same screen also offers permanent erasure, for GDPR requests. It does not wait 30 days. It erases the data and your identity when the sandboxes finish stopping. You **cannot cancel or reopen** it. Use ordinary closing, unless you need erasure.

boat keeps a small set of records after erasure, for security, abuse prevention and billing. Read [Records kept after content deletion](/data-retention#records-kept-after-content-deletion).

For any other privacy request, use [Support](/support).
