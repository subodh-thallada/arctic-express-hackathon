<!-- Source: https://docs.boat.dev/api/reference/snapshots/revoke-snapshot-share | fetched 2026-12-02 | verbatim copy -->

# Revoke a share code
Source: https://docs.boat.dev/api/reference/snapshots/revoke-snapshot-share

openapi/boat-v1.yaml DELETE /saved-snapshots/{name}/shares/{shareId}
Revoke a share code (`boat snapshot unshare <name> <share-id>` in the CLI). The code stops creating new sandboxes. Sandboxes already created from it keep their own copy. Needs `snapshot.write`.
