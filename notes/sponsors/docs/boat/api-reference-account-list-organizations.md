<!-- Source: https://docs.boat.dev/api/reference/account/list-organizations | fetched 2026-12-02 | verbatim copy -->

# List organizations
Source: https://docs.boat.dev/api/reference/account/list-organizations

openapi/boat-v1.yaml GET /orgs
The wallets this account can bill: your personal account first, then every organization you belong to, each with its id and name. Either spelling works wherever an org is passed (`org`, `X-Boat-Org`, `teamId`). `active` marks the wallet new sandboxes bill when a request names none; change it with `PATCH /orgs/active`.
