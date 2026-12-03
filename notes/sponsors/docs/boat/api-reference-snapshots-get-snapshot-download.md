<!-- Source: https://docs.boat.dev/api/reference/snapshots/get-snapshot-download | fetched 2026-12-02 | verbatim copy -->

# Get snapshot download
Source: https://docs.boat.dev/api/reference/snapshots/get-snapshot-download

openapi/boat-v1.yaml GET /snapshots/{snapshotId}/download
Return time-limited signed URLs for every chunk needed to reconstruct the sandbox filesystem at this snapshot (the full chain, base through this generation), plus the inventory. Download the chunks and reassemble them as described by `reconstruct`. The `boat snapshot pull` CLI command does this for you. A snapshot whose older layers were cleaned up answers 409 `snapshot_compacted`: read its files from `GET /snapshots/{snapshotId}/files` instead, which `boat snapshot pull` does for you too.
