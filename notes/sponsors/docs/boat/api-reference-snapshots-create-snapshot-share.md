<!-- Source: https://docs.boat.dev/api/reference/snapshots/create-snapshot-share | fetched 2026-12-02 | verbatim copy -->

# Share a saved snapshot
Source: https://docs.boat.dev/api/reference/snapshots/create-snapshot-share

openapi/boat-v1.yaml POST /saved-snapshots/{name}/shares
Make a secret code that lets any Boat account create a sandbox from this saved snapshot (`boat snapshot share <name>` in the CLI). The response shows the code once; Boat stores only a hash. Re-saving the name changes what the code deploys. Removing the name removes its codes. Everything on the disk is shared, so do not keep secrets in files on it. Needs `snapshot.write`.
