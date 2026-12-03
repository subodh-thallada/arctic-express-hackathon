<!-- Source: https://docs.boat.dev/api/reference/account/get-boat-limits | fetched 2026-12-02 | verbatim copy -->

# Get account limits
Source: https://docs.boat.dev/api/reference/account/get-boat-limits

openapi/boat-v1.yaml GET /limits
Check remaining machine starts, included VM time, the wallet, overage prices, access readiness, and concurrent-sandbox capacity for the wallet a create would bill: the `org` / `X-Boat-Org` you pass (id or name), else the account's active wallet, else personal. The response carries `teamId` when an organization wallet was read.
