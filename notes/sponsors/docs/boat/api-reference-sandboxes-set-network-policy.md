<!-- Source: https://docs.boat.dev/api/reference/sandboxes/set-network-policy | fetched 2026-12-02 | verbatim copy -->

# Set a network policy
Source: https://docs.boat.dev/api/reference/sandboxes/set-network-policy

openapi/boat-v1.yaml PUT /sandboxes/{sandboxId}/network
Set what a sandbox may connect to (everything, nothing, a list of domains and IP ranges, or the policy of its environment) and who can connect to it (anyone, boat only, or boat and a list of your addresses). Add one address to that list with inboundAllowAdd. Same as boat network set.
