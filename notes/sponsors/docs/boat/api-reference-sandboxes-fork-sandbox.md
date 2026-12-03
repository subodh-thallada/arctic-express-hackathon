<!-- Source: https://docs.boat.dev/api/reference/sandboxes/fork-sandbox | fetched 2026-12-02 | verbatim copy -->

# Fork sandbox
Source: https://docs.boat.dev/api/reference/sandboxes/fork-sandbox

openapi/boat-v1.yaml POST /sandboxes/{sandboxId}/fork
Provision a new sandbox from an existing one. Send an `Idempotency-Key` header to make this call safe to retry after a lost response without creating a second billable fork.
