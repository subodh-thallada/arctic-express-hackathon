<!-- Source: https://docs.boat.dev/api/reference/agent/execute-sandbox-command | fetched 2026-12-02 | verbatim copy -->

# Run a command
Source: https://docs.boat.dev/api/reference/agent/execute-sandbox-command

openapi/boat-v1.yaml POST /sandboxes/{sandboxId}/commands
Run a shell command in a sandbox and get stdout, stderr and the exit code. Default timeout 30 s, maximum 600 s. Stream the output or run it detached.
