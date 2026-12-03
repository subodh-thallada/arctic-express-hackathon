<!-- Source: https://docs.boat.dev/api/reference/agent/stop-command | fetched 2026-12-02 | verbatim copy -->

# Stop a detached command
Source: https://docs.boat.dev/api/reference/agent/stop-command

openapi/boat-v1.yaml DELETE /sandboxes/{sandboxId}/commands/{processId}
Stop a command started with detached: true, and every process it started. The response holds its final history record.
