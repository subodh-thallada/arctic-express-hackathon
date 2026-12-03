<!-- Source: https://docs.boat.dev/api/reference/agent/interrupt-running-agent-work | fetched 2026-12-02 | verbatim copy -->

# Interrupt running work
Source: https://docs.boat.dev/api/reference/agent/interrupt-running-agent-work

openapi/boat-v1.yaml POST /sandboxes/{sandboxId}/interrupt
Interrupt running agent work. By default this stops **every** conversation on the sandbox. Pass `conversation` to stop just one, leaving the others running. See [Integrated agents](/integrated-agents).
