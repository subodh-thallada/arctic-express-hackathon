<!-- Source: https://docs.boat.dev/api/reference/snapshots/get-saved-snapshot | fetched 2026-12-02 | verbatim copy -->

# Get a saved snapshot
Source: https://docs.boat.dev/api/reference/snapshots/get-saved-snapshot

openapi/boat-v1.yaml GET /saved-snapshots/{name}
Get a saved snapshot and its status. Poll this after saving one until the status settles at ready or failed.
