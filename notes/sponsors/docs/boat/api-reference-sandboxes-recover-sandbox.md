<!-- Source: https://docs.boat.dev/api/reference/sandboxes/recover-sandbox | fetched 2026-12-02 | verbatim copy -->

# Recover sandbox
Source: https://docs.boat.dev/api/reference/sandboxes/recover-sandbox

openapi/boat-v1.yaml POST /sandboxes/{sandboxId}/recover
Deprecated. Power-cycle the machine of a sandbox that stopped responding, without touching its disk.

> [!WARNING]
>
> Deprecated. boat removes this endpoint soon. After a kernel crash, the machine restarts by itself in about 15 seconds. If a sandbox still does not answer, stop it with `force`, then resume it. You lose what was written after the last good snapshot. Read [A sandbox does not answer](/troubleshooting#a-sandbox-does-not-answer).
