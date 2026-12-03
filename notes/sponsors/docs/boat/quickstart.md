# boat quickstart (offline)

Fetched 2026-12-02. Every line below is copied from the cited page; open the cited file for full context. Full index: [INDEX.md](INDEX.md).

## Install and sign in — [quickstart.md](quickstart.md) (https://docs.boat.dev/quickstart)
```bash
curl -fsSL https://boat.dev/install | sh        # macOS / Linux
irm https://boat.dev/install.ps1 | iex          # Windows
```
Installer signs you in (GitHub, Google, email code), then opens checkout; first plan has a 7-day free trial, card required. Open a new terminal afterwards.

## CLI basics — [quickstart.md](quickstart.md); full list in [cli-reference.md](cli-reference.md)
```bash
boat new                              # prints sandbox id, e.g. bx_23456789
boat exec bx_23456789 "echo hello"
boat ssh bx_23456789
boat stop bx_23456789                 # take a snapshot and stop billing
boat resume bx_23456789
boat prompt bx_23456789 "add tests"   # needs an AI key/subscription first (integrated-agents-keys.md), else provider_not_configured
```
`current` = last sandbox created or forked in this terminal. Default sandbox: Ubuntu VM, 4 vCPU / 8 GB, Docker/Node/Python/Go/Rust + coding agents, auto-stop after 1 hour.

## Fork / resume — [snapshots-resume-and-fork.md](snapshots-resume-and-fork.md)
Resume = same sandbox, same id. Fork = new sandbox, new id; source keeps running.
```bash
boat fork bx_f7k2q9hd
boat fork bx_f7k2q9hd --type small
boat fork bx_f7k2q9hd --ttl 600         # lifetime for the fork, in seconds
boat fork bx_f7k2q9hd --no-auto-stop
```
See also snapshots*.md, recipes-parallel-agents.md.

## REST API and SDKs — [quickstart.md](quickstart.md), [api-v1.md](api-v1.md), [sdks-python.md](sdks-python.md), [sdks-typescript.md](sdks-typescript.md)
```bash
python -m pip install boat-sdk
npm install @boatdev/sdk
boat api-key create my-app --preset ci
export BOAT_API_KEY=boat_...
export BOAT_API_BASE=https://boat.dev/api/v1
id=$(curl -sS -X POST "$BOAT_API_BASE/sandboxes" -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" -d '{"ttlSeconds":3600}' | jq -r .sandbox.id)
curl -sS -X POST "$BOAT_API_BASE/sandboxes/$id/commands" -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" -d '{"command":"echo hello"}'
```
A command that waits for its result stops after 30 seconds by default; see long-running-tasks-background-commands.md. Per-endpoint pages: api-reference-*.md.

## Networking — [hosting.md](hosting.md), [network-policy-inbound.md](network-policy-inbound.md), [pricing.md](pricing.md)
- Public URL format: `https://<sandbox-subdomain>-<port>.on.boat.dev` (carries an access token; HTTPS and WebSockets only).
- "A public IPv6 address on every sandbox, and outbound IPv4. The IP address can change when a sandbox resumes." (pricing.md)
- SSH works over IPv4 and IPv6; inbound allow-lists take IPv4/IPv6 addresses or CIDRs, max 50 entries.

## Sizes and price — [pricing.md](pricing.md)
| Size | Per hour | CPU | RAM | Disk |
|---|---|---|---|---|
| `small` | $0.018 | 2 vCPU | 4 GB | 51 GB |
| `default` | $0.036 | 4 vCPU | 8 GB | 51 GB |
| `large` | $0.072 | 8 vCPU | 16 GB | 111 GB |
| `xlarge` * | $0.200 | 16 vCPU | 32 GB | 251 GB |

Plans: $20/$100/$500/$2000 per month (table in pricing.md). Limits and error codes: [limits.md](limits.md). Agent auth/AgentID: [agent-auth.md](agent-auth.md). Docs for agents: [ai-tools.md](ai-tools.md).
