<!-- Source: https://docs.boat.dev/long-running-tasks/always-on-services | fetched 2026-12-02 | verbatim copy -->

# Always-on services, 24/7
Source: https://docs.boat.dev/long-running-tasks/always-on-services

Run a server, bot or worker 24/7: make a process come back by itself after stop, resume and fork with a systemd service.

To run a process 24/7, do two things:

1. [Turn off auto-stop](/long-running-tasks/auto-stop#turn-off-auto-stop): `boat extend <id> --no-auto-stop`.
2. Run the process as an enabled systemd service, as shown below. It then comes back after any stop, resume or fork.

## What comes back after a resume or fork

`boat stop` makes a snapshot of the file system. `boat resume` restores that file system. `boat fork` makes a new sandbox from the latest snapshot. A resume takes a few seconds, for any amount of data in the sandbox.

For what a snapshot saves, restore behavior, retention, and how to look at or download a snapshot, see [Snapshots](/snapshots).

A stop and resume is the same as a server reboot:

| Process | After a resume |
| - | - |
| A systemd service that you enabled | Starts again by itself. |
| A process that you started by hand: a dev server, a background job, a tunnel, a browser session | Does not come back. Start it again, or make it a systemd service. |

## Run an always-on service

To make a process come back after stop, resume and fork with no action from you, run it as an enabled systemd service. The unit file is under `/etc`, which is in the snapshot. Thus a resumed or forked sandbox starts the service by itself.

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
sudo tee /etc/systemd/system/my-app.service >/dev/null <<'UNIT'
[Unit]
Description=My app
After=network.target

[Service]
User=user
WorkingDirectory=/home/user/my-app
ExecStart=/usr/bin/npm run start
Restart=always

[Install]
WantedBy=multi-user.target
UNIT

sudo systemctl daemon-reload
sudo systemctl enable --now my-app
```

* `Restart=always` also starts the process again if it crashes.
* To check the service, run `systemctl status my-app`.
* To read its logs, run `journalctl -u my-app`.

Run these commands inside the sandbox. Use `boat ssh`, the [command endpoint](/api/reference/agent/execute-sandbox-command), or the `command` method of the SDKs.

If the service serves HTTP, expose it with `host <port>`. After a resume, `host` on the same port gives the same URL and token. Thus links that you gave out continue to work. See [Public URLs](/hosting).

## Resume or fork

To continue earlier work, resume the sandbox. To branch earlier work, fork it. Both use the latest snapshot.

```bash CLI theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat resume bx_f7k2q9hd
boat fork bx_f7k2q9hd
```

```bash curl theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
curl -sS -X POST "$BOAT_API_BASE/sandboxes/bx_f7k2q9hd/resume" \
  -H "Authorization: Bearer $BOAT_API_KEY"

curl -sS -X POST "$BOAT_API_BASE/sandboxes/bx_f7k2q9hd/fork" \
  -H "Authorization: Bearer $BOAT_API_KEY"
```

```ts TypeScript theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
await sandbox.resume({ sandboxId: "bx_f7k2q9hd" });
const forked = await sandbox.fork({ sandboxId: "bx_f7k2q9hd" });
```

```python Python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
sandbox.resume("bx_f7k2q9hd")
forked = sandbox.fork("bx_f7k2q9hd")
```

## Repeatable setup

If you do not use a systemd service, start your work again after each resume or fork. Make the setup and start commands idempotent.

* Run a short setup command normally. It must end within its timeout: 30 seconds by default, 600 at most.
* Run a dev server or any process that does not end as a **detached** command. A normal command is killed at its timeout.

```bash CLI theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat ssh "$sandbox_id" -- bash -s < ./setup.sh
boat exec "$sandbox_id" --cwd my-app --detach "npm run dev"
```

```bash curl theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
curl -sS -X POST "$BOAT_API_BASE/sandboxes/$BOAT_ID/commands" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"command":"bash ./setup.sh","cwd":"my-app","timeoutSeconds":600}'

curl -sS -X POST "$BOAT_API_BASE/sandboxes/$BOAT_ID/commands" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"command":"npm run dev","cwd":"my-app","detached":true}'
```

```ts TypeScript theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
await sandbox.command({ sandboxId, command: "bash ./setup.sh", cwd: "my-app", timeoutSeconds: 600 });
await sandbox.command({ sandboxId, command: "npm run dev", cwd: "my-app", detached: true });
```

```python Python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
sandbox.command(sandbox_id, CommandRequest(command="bash ./setup.sh", cwd="my-app", timeout_seconds=600))
sandbox.command(sandbox_id, CommandRequest(command="npm run dev", cwd="my-app", detached=True))
```

For command timeouts and retries, see [Background commands](/long-running-tasks/background-commands#timeouts-and-retries).
