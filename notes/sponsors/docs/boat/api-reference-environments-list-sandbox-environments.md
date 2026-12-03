<!-- Source: https://docs.boat.dev/api/reference/environments/list-sandbox-environments | fetched 2026-12-02 | verbatim copy -->

# List environments
Source: https://docs.boat.dev/api/reference/environments/list-sandbox-environments

openapi/boat-v1.yaml GET /environments
Returns every non-deleted sandbox environment with its latest-version flags, contents, and per-version sandbox usage. A default environment named `base` is created on first access if none exists.
