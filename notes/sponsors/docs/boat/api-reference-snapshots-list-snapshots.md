<!-- Source: https://docs.boat.dev/api/reference/snapshots/list-snapshots | fetched 2026-12-02 | verbatim copy -->

# List snapshots
Source: https://docs.boat.dev/api/reference/snapshots/list-snapshots

openapi/boat-v1.yaml GET /snapshots
List visible completed snapshots across all of your sandboxes using immutable ownership attribution. Pinned, deletion-scheduled, and privacy-fenced sandbox snapshots are omitted. Follow `nextCursor` through the complete history; there is no hidden 500-snapshot cap. An unknown query parameter is refused with `400 invalid_query`, which names it.
