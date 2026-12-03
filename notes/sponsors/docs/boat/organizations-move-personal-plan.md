<!-- Source: https://docs.boat.dev/organizations/move-personal-plan | fetched 2026-12-02 | verbatim copy -->

# Move a personal plan in
Source: https://docs.boat.dev/organizations/move-personal-plan

Move the sandboxes and plan you paid for personally to your organization, without stopping them. The unused share of the month is refunded.

Did you pay personally before the organization existed? Then do not cancel the personal plan by hand. The sandboxes that bill your personal account would stop with it. Move the plan instead.

When you move:

* Every sandbox billed to your personal account bills the organization from that moment.
* Your personal plan ends the same day.
* boat refunds the unused share of the month to your card.
* The money in your personal wallet stays on your personal account.
* Only the owner of the organization can move a plan in.
* The organization must have its own plan first.

```bash CLI theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat --org acme billing plan 20 --move-personal   # first org plan, move included once it is paid
boat --org acme org migrate                       # org already on a plan
```

```bash curl theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
# Account API: not under $BOAT_API_BASE and not in the v1 API reference
curl -sS -X POST "https://boat.dev/api/boat/billing/move-to-org" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"teamId": "team_..."}'
```

The dashboard offers the same move in two places:

* The Billing tab of the organization.
* The cancel-plan dialog of your personal plan.

To move from an organization back to a personal plan, read [Card, invoices and plan changes](/billing/plan-changes#move-a-plan-between-personal-and-organization).
