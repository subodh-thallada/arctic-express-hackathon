<!-- Source: https://docs.boat.dev/api/reference/environments/upgrade-sandbox-environment | fetched 2026-12-02 | verbatim copy -->

# Upgrade sandboxes to the latest environment version
Source: https://docs.boat.dev/api/reference/environments/upgrade-sandbox-environment

openapi/boat-v1.yaml POST /environments/{environmentId}/upgrade
Repoints the caller's active sandboxes from an older version of this environment to its latest version, scrubbing any owner secrets the new version drops and hot-pushing the new config.
