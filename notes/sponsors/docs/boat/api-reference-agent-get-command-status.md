<!-- Source: https://docs.boat.dev/api/reference/agent/get-command-status | fetched 2026-12-02 | verbatim copy -->

# Get command status
Source: https://docs.boat.dev/api/reference/agent/get-command-status

openapi/boat-v1.yaml GET /sandboxes/{sandboxId}/commands/{processId}
Get the status and recent log output of a detached command running in a sandbox. Use tailBytes to limit how much log is returned.
