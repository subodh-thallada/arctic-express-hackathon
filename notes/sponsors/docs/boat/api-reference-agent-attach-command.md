<!-- Source: https://docs.boat.dev/api/reference/agent/attach-command | fetched 2026-12-02 | verbatim copy -->

# Attach to a detached command
Source: https://docs.boat.dev/api/reference/agent/attach-command

openapi/boat-v1.yaml GET /sandboxes/{sandboxId}/commands/{processId}/stream
Stream the output of a command started with detached: true as it writes it, until it ends. Reconnect with the offsets every 10 minutes to follow it with no time limit.
