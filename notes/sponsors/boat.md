# Boat (Challenge 1 sponsor)

Owner topic: the Boat sponsor, its product and its challenge. Researched 2026-12-02 by WebSearch/WebFetch.
VERIFIED = read on the linked page that day. ASSERTED = third-party or inferred, not confirmed.

## What it is
- Cloud sandboxes for AI agents: each one is a full Ubuntu VM with browser, desktop, persistent files, Docker. YC Fall 2026, Paris. VERIFIED (https://www.ycombinator.com/companies/boat)
- Made by ASCII (ascii.dev). The product was earlier called "Box". ASSERTED (https://runtimewire.com/article/ascii-box-agent-sandboxes-launch)
- Hit $1M ARR "in 22 months after 6 pivots". ASSERTED (https://www.arr.club/boat/boat-hit-1m-arr-in-22-months-after-6-pivots)
- "EU cloud": HACKATHON.md says EU. The YC page says Paris but names no hosting region. EU hosting is ASSERTED.

## Team
- Anicet Nougaret, founder/CEO. VERIFIED (https://www.ycombinator.com/founders/918787-anicet-nougaret). He reportedly won an RTX 5090 at a Mistral hackathon in Paris. ASSERTED (runtimewire, above)
- Kirill, founder/CTO, judges Challenge 1. VERIFIED (https://www.ycombinator.com/founders/4016415-kirill). Surname Makarov: ASSERTED (runtimewire).
- Team of 3, described as French fresh grads. ASSERTED (runtimewire).
- Company X account: https://x.com/boatdotdev. VERIFIED (YC page). Personal LinkedIn and X handles: not found.

## Funding
- YC F26 (standard YC deal, amount not published). No other round found.

## Product surface (all VERIFIED from https://docs.boat.dev unless marked)
- Doc index for agents: https://docs.boat.dev/llms.txt. API reference: https://docs.boat.dev/api/v1.md. Limits: https://docs.boat.dev/limits.md. Pricing: https://docs.boat.dev/pricing.md. Fork recipe: https://docs.boat.dev/recipes/parallel-agents.md. Long-running work: https://docs.boat.dev/long-running-tasks/background-commands.md
- Install: `curl -fsSL https://boat.dev/install | sh`. It runs a browser login (GitHub, Google or email code) and a plan checkout. A card is required, and the first plan has a 7-day trial. Open a new terminal afterwards.
- CLI: `boat new` (prints id `bx_...`), `boat exec <id> "cmd"`, `boat ssh <id>`, `boat stop <id>` (snapshot, billing stops), `boat resume <id>`, `boat fork <id> --ttl 7200 --json`, `boat prompt <id> "task"` (runs Claude Code or Codex inside; needs an AI key, or it fails with `provider_not_configured`), `boat limits`, `boat api-key create my-app --preset ci`. `current` stands for the last sandbox created in the terminal.
- Auth: `BOAT_API_KEY=boat_...` (printed once) and `BOAT_API_BASE=https://boat.dev/api/v1`, sent as a Bearer token.
- REST: `POST /sandboxes {"ttlSeconds":3600}` returns `.sandbox.id`. `POST /sandboxes/{id}/commands {"command":"..."}`.
- SDKs: `pip install boat-sdk`, `npm install @boatdev/sdk`. These are generated clients (`BoatApi`, `Configuration`, `wait_until_ready`, `exec_command`). A Convex package `@boatdev/convex` also exists (ASSERTED, socket.dev).

```python
import os
from boat_sdk import ApiClient, Configuration, wait_until_ready, exec_command
from boat_sdk.api.boat_api import BoatApi
from boat_sdk.models.create_sandbox_request import CreateSandboxRequest
cfg = Configuration(host="https://boat.dev/api/v1", access_token=os.environ["BOAT_API_KEY"])
with ApiClient(cfg) as c:
    boat = BoatApi(c)
    sid = boat.create(create_sandbox_request=CreateSandboxRequest(ttl_seconds=3600)).sandbox.id
    wait_until_ready(boat, sid)
    print(exec_command(boat, sid, "echo hello").actual_instance.stdout)
```

- Default image: Ubuntu with Docker, Node, Python, Go, Rust and common coding agents. Auto-stop after 1 h unless `ttlSeconds` is set.

### Fork and snapshot semantics (VERIFIED, parallel-agents recipe and limits page)
- "A fork copies the newest snapshot of its source": a **disk** fork. The docs don't say that memory or processes carry over, so treat running processes as lost.
- Stop the source before forking. A fork of a running sandbox "can miss the writes of the last minute".
- Each fork gets its own disk, processes and IP. A fork does not inherit its source's auto-stop.
- A fork counts as one *start* against the rate limits. Send an `Idempotency-Key` header on create and fork requests, or a retry may bill a second fork.
- Python: `sandbox.fork(sandbox_id=src, fork_request=ForkRequest(ttl_seconds=7200), idempotency_key=k)`.
- The docs publish no fork latency. Measure it (a timing a Boat entry should report anyway).
- The disk of a stopped sandbox is kept at least 14 days. After that, resume fails with `409 snapshot_data_expired` unless a snapshot was saved.

### Sizes and pricing (VERIFIED, pricing.md)
| Size | $/h | vCPU | RAM | Disk |
|---|---|---|---|---|
| small | 0.018 | 2 | 4 GB | 51 GB |
| default | 0.036 | 4 | 8 GB | 51 GB |
| large | 0.072 | 8 | 16 GB | 111 GB |
| xlarge | 0.200 | 16 | 32 GB | 251 GB (needs the $100+ plan) |

- Plans: $20, $100, $500, $2000 per month, with included VM time equal to the plan price. Billing is per second.
- Snapshot overage is $0.056 per snapshot per day. Extra starts cost $0.03 to $0.07 each.

### Limits (VERIFIED, limits.md)
| Plan | At once | Starts min/h/day |
|---|---|---|
| Trial | 2 | 5/25/75 |
| $20 | 100 | 12/60/200 |
| $100 | 300 | 30/210/840 |
| $500 | 1000 | 65/420/1680 |
| $2000 | 2000 | 90/600/2400 |

## Gotchas
- **"Hundreds forked" is rate-capped.** The $20 plan allows 12 starts per minute. On the trial, only 2 sandboxes can run at once and `large` is forbidden (`403 trial_machine_class_not_allowed`). Ask Kirill for credits or a plan bump early.
- Synchronous `exec` times out at 30 s by default. Use background commands for longer jobs.
- File reads over 5 MiB return `413 file_too_large`. Use the download-URL endpoint instead.
- 429s don't queue and the CLI doesn't retry. Honour `Retry-After`.
- No GPU (HACKATHON.md). CPU-only work is the point of the "beat llama.cpp on CPU" idea.
- Public IPv6 comes from HACKATHON.md. It is not confirmed in the docs I read, so ASSERTED.

## What they want (from notes/HACKATHON.md)
Technical novelty only, scored 50% depth and 50% explanation plus live demo. Boat must be the compute. Any speed or size claim needs a baseline and a rerunnable script. Their own seeds are sync for agent swarms, VM-per-actor simulation, and stack-free inference, database or server beating the standard tool.

## Past hackathons and winners
None found for Boat as a sponsor. It is a 2026 company, and this may be its first.

## Ideas that fit the judging (ours, not sourced)
1. **Fork-tree search**: run a long setup once (build plus warm caches), stop, then fork N VMs to explore branches (fuzzing, hyperparameter or agent-plan search) and prune the losers. Report fork latency and setup reuse against cold create, with a script.
2. **VM-per-actor simulation**: one Ubuntu VM per agent or market actor, talking over the real network (IPv6). Measure throughput as the count grows toward the plan cap.
3. **CPU inference on xlarge**: a hand-tuned kernel or quantisation that beats llama.cpp tokens/s on the same 16 vCPU VM, with a rerunnable bench.
4. **Swarm sync primitive**: a CRDT or git-like layer that merges disk diffs from forked agents. Measure merge time and conflict rate.
Decision needed (team): which idea, and whether we enter Challenge 1 at all (Q-001).

## Round 4: recent writing (2026-12-02)

VERIFIED blog index (https://boat.dev/blog); newest post is Aug 2026:
- 2026-08-11 "Build an Issue-to-PR Software Factory on boat": OpenFactory turns GitHub, Linear and Sentry issues into planned, tested, independently reviewed PRs.
- 2026-08-08 "Containers vs VMs": argues agent sandboxes should be real machines (microVMs). Claims "boat gives every agent a full VM".
- 2026-06-30 benchmark of five sandbox providers (boat, E2B, Daytona, exe, Islo) on a Devin-clone build. boat funded the study.
- boat.dev/changelog returns 404. x.com/boatdotdev was not fetchable (402).
- What they brag about: full VMs per agent, long-lived state, Docker inside, and autonomous issue-to-PR pipelines.
