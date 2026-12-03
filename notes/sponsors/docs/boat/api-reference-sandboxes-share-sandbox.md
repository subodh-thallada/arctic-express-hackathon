<!-- Source: https://docs.boat.dev/api/reference/sandboxes/share-sandbox | fetched 2026-12-02 | verbatim copy -->

# Share sandbox with the organization
Source: https://docs.boat.dev/api/reference/sandboxes/share-sandbox

openapi/boat-v1.yaml POST /sandboxes/{sandboxId}/share
Let every member of the organization that pays for this sandbox use it.

A sandbox that holds none of your personal logins is shared at once.

A sandbox that holds them: your personal logins (GitHub token, Claude and Codex logins,
environment secrets, the sandbox's own CLI key) are never pushed to it again and are
wiped off its disk at its next start, so a teammate never acts as you. The same start
drops its per-sandbox variables and removes third-party credentials from its home
(for example `~/.aws/credentials`, the tokens in `~/.npmrc`, `~/.netrc`, Docker logins,
Google Cloud credentials). Other files you wrote stay. The wipe is one-way: the sandbox stays like a `noEnv` sandbox from then on. A
running sandbox stays `view` for the organization until you stop and resume it
(`restartRequired`): its running programs hold your logins in memory.

Teammates never read history recorded before the share.

Only the person who created the sandbox can share it, and only a sandbox billed to
an organization. Sharing an already shared sandbox is a no-op. Undo with
`POST /sandboxes/{sandboxId}/unshare`.
