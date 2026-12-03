<!-- Source: https://docs.boat.dev/api/reference/sandboxes/list-sandboxes | fetched 2026-12-02 | verbatim copy -->

# List sandboxes
Source: https://docs.boat.dev/api/reference/sandboxes/list-sandboxes

openapi/boat-v1.yaml GET /sandboxes
Your sandboxes. In an organization's scope (the active wallet, `org`, or `X-Boat-Org`) the list also holds every sandbox that organization pays for, whoever created it; `createdBy` and `access` say whose it is and what you may do with it. An unknown query parameter is refused with `400 invalid_query`, which names it.
