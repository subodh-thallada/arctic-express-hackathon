<!-- Source: https://docs.boat.dev/api/reference/sandboxes/stop-and-archive-sandbox | fetched 2026-12-02 | verbatim copy -->

# Stop sandbox
Source: https://docs.boat.dev/api/reference/sandboxes/stop-and-archive-sandbox

openapi/boat-v1.yaml POST /sandboxes/{sandboxId}/stop
Stop active work and archive/snapshot the sandbox for later resume or fork.

A stop always saves the sandbox's disk first. If that save is failing, the stop is
refused and the sandbox keeps running so your work is not discarded, we retry
automatically and email you. You are not billed for time spent in that state.

The stop is an operation: the response and the sandbox carry it as `stop`, with an
`id` and a `status`. Poll `GET /sandboxes/{sandboxId}` until `stop.status` is
`completed`. A failed attempt shows `failing` with its `error` and is retried
until the sandbox archives; commands and prompts you send meanwhile do not cancel
it. Only a resume ends it early (`superseded`). Calling stop again while one is
pending returns the same `id`.

Set `force: true` to stop anyway, keeping the last successful snapshot and
losing everything written since then. This is irreversible; only reach for it
after a stop has already failed. A force on a stop that is already pending
escalates that stop.

A stop never fails because the sandbox is already stopping or stopped: you get `202`
with the stop in progress, or `200` with the last stop once the sandbox is stopped.
`statusUrl` is the path that reads the stop.
