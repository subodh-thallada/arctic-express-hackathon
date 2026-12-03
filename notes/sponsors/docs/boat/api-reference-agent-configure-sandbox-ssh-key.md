<!-- Source: https://docs.boat.dev/api/reference/agent/configure-sandbox-ssh-key | fetched 2026-12-02 | verbatim copy -->

# Add an SSH key
Source: https://docs.boat.dev/api/reference/agent/configure-sandbox-ssh-key

openapi/boat-v1.yaml POST /sandboxes/{sandboxId}/sshkey
Adds an OpenSSH public key to the running sandbox so the caller can SSH as user `user`. The response carries `machineIp`, which is the host to connect to on port 22.

This is also how you reach your own machine from inside a sandbox without the CLI: authorize the key, then open a reverse tunnel with stock OpenSSH, and a port on your machine answers at `127.0.0.1:<port>` inside the sandbox for as long as the ssh process runs.

```bash
ssh -o ExitOnForwardFailure=yes -i ~/.ssh/id_ed25519 -N -R 7777:127.0.0.1:7777 user@<machineIp>
```

`boat forward <id> --reverse --local 7777` is the same tunnel with the key handling and redial done for you.

On a sandbox with `network.inbound` `boat-only`, the route answers 403 `inbound_closed` when the sandbox has no inbound list. A sandbox takes SSH over IPv4 and over IPv6, and boat sees only the address of this API request. When the list has entries, the route answers 403 `inbound_not_allowed`, with the address in `error.details.address`, only when the list does not cover the caller's address and holds no entry of the other IP version. In every other case the route answers normally, and the host accepts or drops the SSH connection by its real source address. With `?include=caller`, the answer then holds `caller.address` and `caller.listed`.
