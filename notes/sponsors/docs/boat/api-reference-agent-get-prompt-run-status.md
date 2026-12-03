<!-- Source: https://docs.boat.dev/api/reference/agent/get-prompt-run-status | fetched 2026-12-02 | verbatim copy -->

# Get prompt run status
Source: https://docs.boat.dev/api/reference/agent/get-prompt-run-status

openapi/boat-v1.yaml GET /sandboxes/{sandboxId}/prompts/{promptId}
Returns first-class status for a queued/running/finished prompt so clients do not infer completion from sandbox state and events.
