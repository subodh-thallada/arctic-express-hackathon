<!-- Source: https://docs.boat.dev/api/reference/environments/update-sandbox-environment | fetched 2026-12-02 | verbatim copy -->

# Update an environment
Source: https://docs.boat.dev/api/reference/environments/update-sandbox-environment

openapi/boat-v1.yaml PUT /environments/{environmentId}
Rename, set as default, and/or edit flags and contents. Any flag or content change mints a new immutable version; existing sandboxes stay on their pinned version until you call upgrade.
