<!-- Source: https://docs.boat.dev/api/reference/account/list-api-keys | fetched 2026-12-02 | verbatim copy -->

# List API keys
Source: https://docs.boat.dev/api/reference/account/list-api-keys

openapi/boat-v1.yaml GET /api-keys
Lists API key metadata only. Raw key secrets are not returned after creation/rotation. Results include expiry and scope. A restricted API-key caller receives `apiKeys: []`; only an unrestricted account key or browser/CLI session receives the account inventory. Bearer header is unchanged; scope lives on the key.
