<!-- Source: https://docs.boat.dev/api/reference/agent/read-command-logs | fetched 2026-12-02 | verbatim copy -->

# Read command logs
Source: https://docs.boat.dev/api/reference/agent/read-command-logs

openapi/boat-v1.yaml GET /sandboxes/{sandboxId}/command-history/{commandId}/logs
Read the stored stdout or stderr of a command from a byte offset. Works while the sandbox is stopped.
