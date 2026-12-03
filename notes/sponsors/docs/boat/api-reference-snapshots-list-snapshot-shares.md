<!-- Source: https://docs.boat.dev/api/reference/snapshots/list-snapshot-shares | fetched 2026-12-02 | verbatim copy -->

# List share codes of a saved snapshot
Source: https://docs.boat.dev/api/reference/snapshots/list-snapshot-shares

openapi/boat-v1.yaml GET /saved-snapshots/{name}/shares
List the share codes of a saved snapshot, active and revoked (`boat snapshot shares <name>` in the CLI). The full codes are not returned. Needs `snapshot.read`.
