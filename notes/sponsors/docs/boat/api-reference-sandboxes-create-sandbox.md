<!-- Source: https://docs.boat.dev/api/reference/sandboxes/create-sandbox | fetched 2026-12-02 | verbatim copy -->

# Create sandbox
Source: https://docs.boat.dev/api/reference/sandboxes/create-sandbox

openapi/boat-v1.yaml POST /sandboxes
Provision a new cloud computer. Store the returned `sandbox.id` with your product job/session record. Send an `Idempotency-Key` header to make this call safe to retry after a lost response without creating a second billable sandbox.
