<!-- Source: https://docs.boat.dev/api/reference/agent/list-sandbox-events | fetched 2026-12-02 | verbatim copy -->

# List sandbox events
Source: https://docs.boat.dev/api/reference/agent/list-sandbox-events

openapi/boat-v1.yaml GET /sandboxes/{sandboxId}/events
Return Sandbox work, lifecycle, and progress events so product UIs can show what the sandbox is doing. A Sandbox runs many conversations in parallel; this streams **all** of them by default and every event carries a `conversationId`. Filter to one or more with `conversation`. Event payloads are extensible. To get the reply text as the model writes it, use `GET /sandboxes/{sandboxId}/events/stream`. To poll instead, read with `sort=asc` and a cursor. Response events hold the agent text in `data.content` and tool calls/results in `data.tools`; `data.is_streaming` is true on a message that the agent still writes. When you poll, send the last `ETag` back in `If-None-Match`. An unchanged page answers `304 Not Modified` with no body.
