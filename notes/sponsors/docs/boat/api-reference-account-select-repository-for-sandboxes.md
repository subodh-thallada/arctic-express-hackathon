<!-- Source: https://docs.boat.dev/api/reference/account/select-repository-for-sandboxes | fetched 2026-12-02 | verbatim copy -->

# Select a repository
Source: https://docs.boat.dev/api/reference/account/select-repository-for-sandboxes

openapi/boat-v1.yaml POST /repos
Idempotently selects one repository for the sandbox environment. Use `databaseId` from `GET /repos` as `repositoryId`; selecting an already-selected repository updates its `baseBranch`.
