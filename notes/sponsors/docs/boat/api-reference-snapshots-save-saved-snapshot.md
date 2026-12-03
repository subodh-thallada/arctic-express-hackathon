<!-- Source: https://docs.boat.dev/api/reference/snapshots/save-saved-snapshot | fetched 2026-12-02 | verbatim copy -->

# Save a saved snapshot
Source: https://docs.boat.dev/api/reference/snapshots/save-saved-snapshot

openapi/boat-v1.yaml POST /saved-snapshots
Freeze a sandbox's current state under a name (`boat snapshot <id> <name>` in the CLI). Answers `202` immediately with the snapshot in `saving`; a running sandbox takes a fresh capture first, which can run minutes. Poll `GET /saved-snapshots/{name}` until the status settles at `ready` or `failed`. Reusing one of your existing names replaces that snapshot's artifact once the new save is ready.
