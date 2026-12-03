<!-- Source: https://docs.boat.dev/api/reference/sandboxes/unshare-sandbox | fetched 2026-12-02 | verbatim copy -->

# Make an organization sandbox private
Source: https://docs.boat.dev/api/reference/sandboxes/unshare-sandbox

openapi/boat-v1.yaml POST /sandboxes/{sandboxId}/unshare
Make a shared organization sandbox private again, at once. Only you can then use it.
Teammates still see it in their list and can stop it. Their SSH keys are removed from
the running machine.

Nothing on the sandbox changes: files, installs and its environment stay. Undo with
`POST /sandboxes/{sandboxId}/share`.

Only the person who created the sandbox can make it private, and only a sandbox billed
to an organization. Making a private sandbox private is a no-op.
