<!-- Source: https://docs.boat.dev/api/reference/snapshots/delete-saved-snapshot | fetched 2026-12-02 | verbatim copy -->

# Delete a saved snapshot
Source: https://docs.boat.dev/api/reference/snapshots/delete-saved-snapshot

openapi/boat-v1.yaml DELETE /saved-snapshots/{name}
Remove a saved snapshot and release its storage (`boat snapshot rm <name>` in the CLI). Sandboxes already deployed from it are unaffected.
