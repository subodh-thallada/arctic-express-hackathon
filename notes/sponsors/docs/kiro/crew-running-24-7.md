<!-- Source: https://kiro.dev/docs/crew/running-24-7.md | fetched 2026-12-02 | verbatim copy -->

> ## Documentation Index
> Fetch the complete documentation index at: https://kiro.dev/llms.txt
> Use this file to discover all available pages before exploring further.

# Running 24/7

> Keep Crew running around the clock — as a service, in Docker, on a remote host, and reachable from your phone.

Crew is designed to run continuously so its Slack bot, cron jobs, and task runner keep working while you're away from your desk. This page covers the five common deployment patterns.

## Local service

The simplest path is the built-in installer. It registers a system-level service — systemd on Linux, launchd on macOS — so the gateway survives SSH disconnects, auto-restarts on crash, and auto-starts on boot.

```bash
kirocrew service install    # registers the unit + starts it
kirocrew service status     # check running state
kirocrew status             # is a gateway answering on the dashboard port?
kirocrew logs -f            # tail live logs
kirocrew restart            # atomic restart (systemd) or unload+load (launchd)
kirocrew stop               # stop the service (or the gateway on --port N)
kirocrew service uninstall  # remove
```

`kirocrew status`, `kirocrew stop` and `kirocrew restart` all take `--port N` to target one gateway when several run side by side; without it they resolve the port from `KIROCREW_PORT` or `dashboard.url`.

On Linux the install step prompts for sudo once to write the unit file. The gateway itself runs as your user (`User=$USER Group=$(id -gn)`), not root. Boot survival is handled by the unit's `WantedBy=multi-user.target` plus `enable --now` — nothing extra to configure.

**Sudo scope.** `kirocrew service install` only runs `sudo tee` (to write the unit file under `/etc/systemd/system/`) and `sudo systemctl ...` (daemon-reload, enable, restart). No `kirocrew`, MCP, or LLM code path runs under sudo.

If you'd rather skip the service entirely, `tmux` survives SSH disconnect but does **not** auto-restart on crash or auto-start on reboot:

```bash
tmux new -s kirocrew
kirocrew gateway
# Ctrl+B, D to detach
# Reconnect with: tmux attach -t kirocrew
```

## Docker

For always-on servers — Slack/Discord bots, remote dashboards — the gateway ships as a multi-arch image on GHCR. It's the strongest fit for a headless channel bot that doesn't need a desktop session.

```bash
docker run -d --name kirocrew \
  -p 127.0.0.1:5476:5476 \
  -v kirocrew-home:/home/kirocrew \
  ghcr.io/kirodotdev/kirocrew:stable
```

Or with Docker Compose — copy `docker/compose.yaml` from the repo and run `docker compose up -d`.

### First-run setup

Two one-time steps after the container is up:

```bash
# 1. Log in the agent runtime (survives upgrades — credentials live in the volume)
docker exec -it kirocrew kiro-cli login

# 2. Mint a dashboard login link (every request requires a token)
docker exec kirocrew kirocrew token --ttl 2h
```

Login links expire minutes after minting — mint, then open immediately. The gateway also prints one link at boot, but by the time you read `docker logs` it has usually expired, so `docker exec` minting is the reliable path.

### Image tags

| Tag | Meaning |
|-----|---------|
| `stable` / `latest` | Latest stable release (moves on each stable cut) |
| `insider` | Latest insider pre-release |
| `nightly` | Latest nightly build |
| `0.1.0`, `0.1.0-nightly.202607261234` | Exact immutable versions |

`linux/amd64` and `linux/arm64` are published under every tag. Version tags are never repointed once published — pin a version tag or a digest for reproducible deployments. Every manifest carries SLSA build provenance:

```bash
gh attestation verify oci://ghcr.io/kirodotdev/kirocrew:stable --repo kirodotdev/KiroCrew
```

### Channel credentials

Channel credentials load from the environment (or from `.env` in the data home). Pass them with `-e` or a compose `environment:` block:

| Variable | Purpose |
|----------|---------|
| `SLACK_BOT_TOKEN`, `SLACK_APP_TOKEN`, `KIROCREW_OWNER_ID` | Slack bot (Socket Mode) |
| `DISCORD_BOT_TOKEN` | Discord bot |
| `KIROCREW_PORT` | Dashboard port (default 5476) |
| `KIROCREW_BIND` | Bind address inside the container (image default `0.0.0.0`) |
| `KIROCREW_ALLOW_UNSANDBOXED` | Set `1` to explicitly allow agent exec without the inner sandbox |

On every start the entrypoint moves any channel credentials it finds in the environment into the data home's `.env` file (mode 600) and removes them from the gateway's environment before the gateway starts — so they never sit in the long-lived process's `/proc/<pid>/environ`. Environment values win over previously stored ones.

### Security model

- **Why bind `0.0.0.0` inside the container.** Outside Docker the gateway binds loopback only. Inside a container, published ports map to the container's bridge interface, so a loopback bind would be unreachable from the host. The image binds all interfaces **inside the container's network namespace** — nothing is reachable until you publish the port, and `-p 127.0.0.1:5476:5476` keeps it host-local.
- **Auth still applies.** The API and WebSocket surface requires a valid dashboard token (cookie or minted link) regardless of bind address. Three deliberate exceptions serve no secrets: liveness probes (`/api/health`, `/api/live`, `/api/ready`), static assets (SPA bootstrap), and local bootstrap endpoints that require a loopback peer plus a filesystem secret.
- **Sandbox on first run.** The entrypoint probes whether Crew's inner Linux user-namespace sandbox works under the container runtime's seccomp/AppArmor policy. If it does, it seeds `agent.sandbox="auto"`. If not, agent command execution stays **disabled** (fail-closed) — the gateway, dashboard, and channel bots run normally. To enable agents without the sandbox, restart with `-e KIROCREW_ALLOW_UNSANDBOXED=1`.

### State and upgrades

All persistent state — gateway home, kiro-cli credentials, agents, skills — lives under `/home/kirocrew` in one named volume. Upgrade by pulling a newer image; state carries over:

```bash
docker compose pull && docker compose up -d
```

There is no in-container auto-update. The image is immutable; the tag is the version selector.

## Kiro Cloud (your own AWS account)

`kirocrew cloud` provisions an EC2 instance in **your** AWS account, installs Crew on it, and keeps it running as a service. AWS credentials are resolved by the `aws` CLI on your machine (`--profile` / `--region`) and are never stored by Crew. The dashboard is never exposed publicly: `kirocrew cloud connect` opens an SSM Session Manager tunnel and forwards it to `localhost:5599` (change it with `--local-port`), so no inbound port or SSH key is needed.

```bash
kirocrew cloud doctor            # aws CLI, Session Manager plugin, reachability
kirocrew cloud launch            # interactive: pick a size, provision, configure, open the dashboard
kirocrew cloud connect           # reopen the dashboard tunnel later (alias: tunnel)
kirocrew cloud login             # sign kiro-cli in on the instance
kirocrew cloud stop              # stop the instance to pause billing; `start` resumes it
kirocrew cloud destroy           # remove the instance and all its AWS resources (asks first)
```

`kirocrew cloud list` and `kirocrew cloud status` show your instances; `iam-policy` and `iam-boundary` print the IAM documents an administrator needs to grant you. Launch flags (`--size`, `--new`, `--ami`, `--ssm-kms-key`, IAM Identity Center options) are in the [CLI reference](https://kiro.dev/docs/crew/interfaces/cli-reference.md#cloud).

## Remote host

Run Crew on an always-on remote Linux host — a VPS, cloud VM, or spare box — so Slack, cron, and the task runner keep working while your laptop sleeps.

### Host requirements

- **OS:** any modern Linux distribution (Ubuntu 22.04+, Debian 12+, Fedora, Amazon Linux 2023, etc.). Node 20+ is needed for `slack-mcp`.
- **RAM:** ~10 GB minimum. MCP cold starts and heavy tool calls cause memory spikes — 16 GB is comfortable.
- **CPU:** a couple of vCPUs is fine for a single user; extra cores help with parallel subagents.
- **Architecture:** x86_64 or arm64.

### SSH tunnel for dashboard access

The dashboard binds to `localhost:5476` on the remote host. Don't expose that port publicly — forward it to your local machine over SSH:

```bash
ssh -L 5476:localhost:5476 user@your-host.example.com
```

Then open `http://localhost:5476` in your local browser.

Make the tunnel automatic on every SSH connection with `~/.ssh/config` on your local machine:

```
Host your-host.example.com
    LocalForward 5476 localhost:5476
```

Now `ssh your-host.example.com` always sets up the tunnel. This works on macOS, Linux, and Windows (OpenSSH is built into Windows 10+).

### Persistent tunnel (macOS LaunchAgent)

An ad-hoc SSH tunnel dies when the terminal closes. To keep it running permanently — survives reboots and reconnects on network drops — use a LaunchAgent that supervises a `ssh -N` process. See the [remote-desktop guide in the Crew repo](https://github.com/kirodotdev/KiroCrew/blob/main/docs/remote-desktop-setup.md) for the exact plist.

### Syncing existing state to a new host

When setting up a new remote host, sync your local state so the remote instance has your memories, preferences, lessons, and agent configs from day one.

| Category | Path | Why |
|---|---|---|
| Memory | `~/.kiro/crew/workspace/memory/` | Preferences, projects, history |
| Databases | `~/.kiro/crew/memory.db`, `.db-wal`, `.db-shm`, `memory_index.db` | Episodic + semantic (SQLite + WAL for complete state) |
| Config | `~/.kiro/crew/config.json` | Settings and model preferences |
| Task specs | `~/.kiro/crew/tasks/` | Saved task-runner specs |
| Skills | `~/.kiro/crew/skills/` | Custom skill definitions |
| Cron jobs | `~/.kiro/crew/crons.json` | Scheduled recurring jobs |

**⚠️ Warning:** Sync the WAL files (`memory.db-wal`, `memory.db-shm`) too. SQLite uses write-ahead logging — recent writes go to the WAL before being checkpointed. Without the WAL, the remote gets a stale snapshot missing your latest memories and lessons.

Do **not** sync `~/.kiro/crew/.env`, `.local_secret`, or `sel_hmac.key` — these are host-specific secrets and are regenerated on first run.

The repo ships a standalone [`scripts/sync-to-remote.sh`](https://github.com/kirodotdev/KiroCrew/blob/main/scripts/sync-to-remote.sh) that handles atomic SQLite backup, custom port support, session sync for chat history, and remote config patching. Run it from your local machine:

```bash
scripts/sync-to-remote.sh user@your-host.example.com
scripts/sync-to-remote.sh --dry-run    # preview without transferring
```

## Mobile access

Access the dashboard from your phone by exposing the local port through a named HTTPS tunnel and pointing the Slack bot's presigned links at the tunnel URL.

### How it works

The dashboard binds to `localhost:5476` on whichever host runs Crew. A tunneling service — Cloudflare Tunnel, ngrok, or Tailscale Funnel — gives you a stable public HTTPS URL that proxies to that local port. Set the tunnel URL as `dashboard.url` and the Slack bot generates links your phone can open.

**⚠️ Warning:** A tunnel exposes your dashboard to the public internet. Crew protects the dashboard with a per-session token, but prefer a tunnel provider that adds its own authentication (Cloudflare Access, Tailscale's private network) and keep token lifetimes short.

### Set up

Create a named tunnel that produces a stable URL that doesn't change between restarts. With cloudflared, for example:

```bash
# One-time: authenticate and create the named tunnel
cloudflared tunnel login
cloudflared tunnel create kirocrew

# Route a hostname you control to the tunnel, then run it pointed at port 5476
cloudflared tunnel route dns kirocrew kirocrew.example.com
cloudflared tunnel --url http://localhost:5476 run kirocrew
```

Whatever tool you use, the goal is the same: a stable HTTPS URL that proxies to port 5476.

Set `dashboard.url` in `~/.kiro/crew/config.json`:

```json
{
  "dashboard": {
    "url": "https://kirocrew.example.com"
  }
}
```

Restart the gateway. Then in Slack, type `/kirocrew dashboard` (or `/kirocrew dashboard 6h` for a longer session). The bot DMs you a presigned link — tap it on your phone to open the dashboard in your mobile browser.

### Session duration

| Layer | Duration | Notes |
|-------|----------|-------|
| Dashboard token | 1 hour default, up to 20 hours | Configurable via `/kirocrew dashboard 6h`; practical session limit |
| Presigned link click window | 5 minutes | Must click before it expires |

Most tunnel providers also ship a service installer (`cloudflared service install`) so the tunnel auto-starts on boot — recommended for 24/7 setups.

## Health check

`kirocrew doctor` reports the status of `kiro-cli`, its authentication, embeddings, Slack tokens, config validity, and MCP servers. Run it any time the gateway looks unhealthy or after a config change.

```bash
kirocrew doctor
```
