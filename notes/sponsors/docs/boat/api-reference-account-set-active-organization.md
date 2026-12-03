<!-- Source: https://docs.boat.dev/api/reference/account/set-active-organization | fetched 2026-12-02 | verbatim copy -->

# Set the active organization
Source: https://docs.boat.dev/api/reference/account/set-active-organization

openapi/boat-v1.yaml PATCH /orgs/active
Set the wallet new sandboxes bill when a request names none, for this account on every client: the API, the CLI (`boat org switch` sets the same value) and the dashboard. Pass an organization id or name you belong to, or `personal` (or `null`) for your own account. `GET /limits` follows it. Sandboxes already running keep the wallet they were created with; leaving or deleting the organization resets the account to personal.
