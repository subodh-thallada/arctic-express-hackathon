<!-- Source: https://docs.boat.dev/api/reference/account/update-boat-secrets-setup | fetched 2026-12-02 | verbatim copy -->

# Update account secrets (legacy)
Source: https://docs.boat.dev/api/reference/account/update-boat-secrets-setup

openapi/boat-v1.yaml POST /secrets
Save a new version of your account's sandbox environment variables and secret files. Omitted fields stay unchanged. Send an empty value to clear one. Running sandboxes keep their current version until you upgrade them.
