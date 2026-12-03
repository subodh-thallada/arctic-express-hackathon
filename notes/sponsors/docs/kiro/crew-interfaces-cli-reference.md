<!-- Source: https://kiro.dev/docs/crew/interfaces/cli-reference.md | fetched 2026-12-02 | verbatim copy -->

> ## Documentation Index
> Fetch the complete documentation index at: https://kiro.dev/llms.txt
> Use this file to discover all available pages before exploring further.

# CLI reference

> Every kirocrew subcommand with its flags, defaults, and purpose. The reference for scripting and quick lookup.

Every `kirocrew` subcommand, grouped by what it does. Run `kirocrew <cmd> --help` for the authoritative flag list on your installed version — this page reflects the current shape.

## Global flags

Applies to every subcommand.

| Flag | Purpose |
|---|---|
| `--port <n>` | Override the gateway port (default: `KIROCREW_PORT` or `5476`) |
| `--home <path>` | Override the data home (default: `KIROCREW_HOME` or `~/.kiro/crew`) |
| `--verbose` | Increase logging verbosity |
| `--help` | Show help for the subcommand |
| `--version` | Print `kirocrew` version and exit |

Environment variables the CLI respects:

| Variable | Default | Purpose |
|---|---|---|
| `KIROCREW_HOME` | `~/.kiro/crew` | Data directory |
| `KIROCREW_PORT` | `5476` | Gateway port |
| `KIROCREW_EMBED_MODEL_URL` | (CDN) | Override embedding-model download URL |
| `KIROCREW_ALLOW_UNSANDBOXED` | (unset) | In Docker, explicitly allow agent exec without the inner sandbox |

## Gateway lifecycle

### `kirocrew setup`

Interactive wizard. Prompts for the data directory and the agent backend. Messaging channels are connected later from **Settings → Messaging Channels**, unless you ask the wizard to set one up now.

```bash
kirocrew setup
kirocrew setup --agent-only          # only redo the agent config
kirocrew setup --agent-only --clean  # nuke and rebuild MCP config
kirocrew setup --slack               # also run the guided Slack credential setup
kirocrew setup --whatsapp            # also run the guided WhatsApp setup (pairing state, then enable)
```

`--slack` and `--whatsapp` are ignored with `--agent-only`.

### `kirocrew doctor`

Health check. Reports the status of every subsystem:

- `kiro-cli` binary discovery and login
- AWS credential profiles, listed without reading secret values
- Ollama / embedding model status
- Slack tokens
- Config validity
- MCP servers (probes each)
- Sandbox availability

```bash
kirocrew doctor
kirocrew -v doctor          # verbose: --verbose is a global flag and goes before the subcommand
kirocrew doctor --bundle    # also write a redacted diagnostics zip (logs + crash reports) to attach to a bug report
```

### `kirocrew gateway`

Start the server. Blocks in the foreground until Ctrl+C.

```bash
kirocrew gateway                     # → http://localhost:5476
kirocrew gateway --port auto         # OS-assigned port; prints KIROCREW_READY:{...}
kirocrew gateway --port 6777         # custom port
kirocrew gateway --no-crons          # skip the cron scheduler (multi-instance setups)
kirocrew gateway --test-mode         # ephemeral port + json-ready + reads-only approval
kirocrew gateway --approval reads    # auto-approve read-only tools
kirocrew gateway --approval yolo     # auto-approve ALL tools (requires non-default KIROCREW_HOME)
```

### `kirocrew stop` / `kirocrew restart`

Stop or restart the running gateway. Atomic on systemd; unload + load on launchd. Both take `--port <n>` to target one gateway when several run.

Two refusals to know about. If the Kiro Crew desktop app supervises the gateway, both commands refuse and print the remedy: the app would start a stopped gateway again, so quit the app to stop it, or restart it from the app (**Settings → About → Restart gateway**). And when the restarted gateway cannot bind because another gateway still serves the port, `kirocrew restart` says so instead of reporting success.

### `kirocrew open`

```bash
kirocrew open                       # bring the desktop app forward
kirocrew open chat-318-1792182783   # open that session in the desktop app
kirocrew open chat-318-1792182783 --print   # print the kirocrew:// URL instead
```

Opens the Kiro Crew desktop app on a session through its `kirocrew://` URL scheme, which the app's installer registers; the session key is the `?sid=` value in the dashboard's URL while that session is open. `--print` writes the URL instead of opening it, for scripts and other apps.

### `kirocrew logs`

Tail live gateway logs.

```bash
kirocrew logs             # last 200 lines
kirocrew logs -f          # follow
kirocrew logs -n 500      # last 500 lines
```

### `kirocrew service`

Register as a system service so the gateway survives SSH disconnects and auto-restarts on crash.

```bash
kirocrew service install     # systemd (Linux) or launchd (macOS)
kirocrew service status
kirocrew service uninstall
```

### `kirocrew update`

Self-update. `git pull` + rebuild + `pip install -e .` + execv restart.

### `kirocrew token`

Mint a short-lived dashboard login link. Print the URL.

```bash
kirocrew token --ttl 2h              # 2-hour token
kirocrew token --port 6777           # for a specific gateway port
```

## Chat

### `kirocrew chat`

Interactive REPL or one-shot.

```bash
kirocrew chat                        # REPL
kirocrew chat "one-shot query"       # one-shot; prints response
kirocrew chat --agent reviewer       # use a named agent
kirocrew chat --json                 # machine-readable output
echo "prompt" | kirocrew chat        # headless stdin
```

Slash commands inside the REPL: `/compact`, `/model`, `/incognito`, `/clear`, `/help`, `/exit`.

## Task runner

### `kirocrew run`

Run a task from a spec file.

```bash
kirocrew run TASK.md                 # auto-resume from checkpoint
kirocrew run TASK.md --fresh         # ignore checkpoint, start over
kirocrew run TASK.md --no-test       # skip test verification
kirocrew run TASK.md --timeout 3600  # global timeout
kirocrew run TASK.md --agent <name>  # use a named agent
```

### `kirocrew run status`

Show status of active task runs.

### `kirocrew run cancel`

Cancel a task run.

```bash
kirocrew run cancel <task_id>        # specific task
kirocrew run cancel                  # all running tasks
```

## Cron

### `kirocrew cron add`

Create a scheduled job.

```bash
kirocrew cron add "standup" "post the standup" --cron "0 9 * * MON-FRI" --timezone Europe/Paris
kirocrew cron add "poll" "summarize new mail" --every 300
kirocrew cron add "reminder" "call the vet" --at "tomorrow 9am"
kirocrew cron add "version-check" "" --every 3600 --script ~/.kiro/crew/crons/check.py:run \
    --no-persistent-session --minimal-context
kirocrew cron add "disk" "" --every 600 --command "df -h /" --timeout 30 --timeout-secs 60
```

The job is written in one locked store update and its id is printed on stdout. A refusal exits non-zero: `2` for a flag-combination error, `1` for a validation, security, or store refusal.

Schedule (pick one):

| Flag | Purpose |
|---|---|
| `--cron "<expr>"` | Standard cron expression |
| `--every <secs>` | Interval in seconds |
| `--at "<when>"` | One-shot: fire once, then delete the job. A Unix timestamp or a time string (`5pm`, `in 30 minutes`, `in 3 days`, `in 2 weeks`, `tomorrow 9am`, `2026-10-01 09:00`) read in `--timezone`, else the default timezone. A relative day or week count lands at the same clock time it was asked at, across a DST change |
| `--timezone "<tz>"` | IANA timezone the job's wall clock is read in: the `--cron` fields, or an `--at` time string such as `9am`. `local` follows this computer's time zone wherever it travels. Defaults to the configured timezone, else `local`. Refused with `--every`, which has no wall clock |

Job kind (pick one; omit all three for an agent job on the default agent):

| Flag | Purpose |
|---|---|
| `--agent <name>` | Agent to run under |
| `--script FILE.py:FUNC` | Zero-token job: run this Python function instead of prompting an agent. The file must already be under `~/.kiro/crew/crons/` and is security-scanned before the job is stored |
| `--command "<shell>"` | Zero-token job: run this shell command (`sh -c`, sandboxed) instead of prompting an agent. Vetted by the same deny-list as the bash tool |

Other flags:

| Flag | Purpose |
|---|---|
| `--timeout <n>` | Subprocess timeout in seconds for a `--script`/`--command` job (0..3600) |
| `--timeout-secs <n>` | Per-wake execution budget in seconds (1..86400, default 1800). For a script or command job it must cover `--timeout` plus 5s cleanup |
| `--model <id>` | Model for the agent wake, as listed by `kiro-cli --list-models` |
| `--persistent-session` / `--no-persistent-session` | Resume one long-lived session across wakes (default on). Pass `--no-persistent-session` for a script or command job |
| `--minimal-context` | Wake with a ~200-token context instead of the full memory, lessons, and steering load (default off). Recommended for a script or command job |
| `--hide-in-chat` | Keep the job's wakes out of the chat sidebar |
| `--silent` | Suppress auto-delivery; the agent controls notifications |
| `--channel <id>` | Slack channel ID to post results to |
| `--folder <name>` | Schedule-page folder to file the job in. The CLI does not create folders |
| `--approval-mode auto` | Auto-approve all tools for this job |
| `--alert-after <n>` | Consecutive failed runs before the failure message is sent (1..10000, default 1). The dashboard bell still records every failure; a policy denial and the run that auto-pauses the job always alert |
| `--project-path <dir>` | Run the job's agent session in this project directory, so that repo's own `.kiro/steering/` and `AGENTS.md` load. An absolute path to an existing directory; agent jobs only |
| `--auto-pause-after <n>` | Consecutive failed runs before the job pauses itself (0..10000, default 5; `0` never pauses). With `0`, or a limit above 5, the fifth consecutive failure starts a back-off: each further run waits 5 minutes, doubling per failure up to one hour, until a run succeeds or the limit is reached |
| `--managed-by <key>` | Register the job under an owner key for an external installer (for example `mysystem:owner/asset-name`). The key is unique across the store; a second add with the same key is refused. Reinstall with `cron remove --managed-by <key>`, then add again |

### `kirocrew cron list` / `remove` / `pause` / `resume` / `trigger` / `update` / `adopt` / `preview`

```bash
kirocrew cron list
kirocrew cron remove <job_id>
kirocrew cron remove --managed-by <key>   # remove the job registered with that key
kirocrew cron pause <job_id>
kirocrew cron resume <job_id>
kirocrew cron trigger <job_id>       # run once manually
kirocrew cron update <job_id> --cron "0 10 * * *"
kirocrew cron adopt <job_id> --session-of chat-3-1712793600   # give the job an owning chat session
kirocrew cron adopt <job_id> --release                        # back to CLI/dashboard-only management
kirocrew cron preview ~/.kiro/crew/crons/check.py:run -m "msg" # dry-run a script job; notifications are printed, not delivered
```

`cron remove` takes either a job id or `--managed-by <key>`, not both.

`cron update` accepts `--name`, `--message`, `--cron`, `--every`, `--timeout-secs`, `--auto-pause-after`, `--alert-after`, `--channel`, `--agent` (empty string resets to the default agent), `--project-path` (empty string clears it), and `--approval-mode auto|default`.

In Kiro Crew 0.13.0 or later, `cron update` also changes these in place:

- `--model`: the model for the agent wake. An empty string goes back to the default model.
- `--timezone`: the IANA timezone the job's wall clock is read in, or `local`. An empty string resets it to the configured timezone.
- `--persistent-session`, `--minimal-context`, `--hide-in-chat`, and `--silent`: each also takes a `--no-` form, for example `--no-silent`.
- `--folder`: the Schedule-page folder, by name or id. An empty string moves the job out of its folder, and a name that does not exist is created through the running gateway.

## Subagents

### `kirocrew spawn run`

Spawn a background subagent.

```bash
kirocrew spawn run "check my open CRs"                  # blocking; prints the result
kirocrew spawn run --async "check CRs"                  # fire-and-forget
kirocrew spawn run --agent reviewer "review the diff"   # run under a custom agent
kirocrew spawn run --crew ops "triage alerts"           # run as the mate 'ops', with its memory store and template
kirocrew spawn run --model <id> "task"                  # run on this model; outranks the mate's and the agent's pin
```

`--agent` and `--crew` refuse an unknown name rather than falling back to the default. The working-directory override is available on the agent's `spawn_run` tool only.

### `kirocrew spawn list`

List active subagents with IDs, status, and elapsed time.

## Learning

### `kirocrew learn add`

Add a lesson injected into every future session.

```bash
kirocrew learn add "always use TypeScript over JavaScript"
kirocrew learn add "prefer pytest over unittest" --category tool
kirocrew learn add "use exact-match on strings" --negative "do not use substring matching"
```

Categories: `knowledge` (default), `tool`, `preference`. `--negative` records what not to do alongside the rule. Repository-scoped lessons are created by the agent's `learn_add` tool with `repo_scope`; the CLI has no scope flag on `add`.

### `kirocrew learn list` / `remove`

```bash
kirocrew learn list
kirocrew learn remove "prefer pytest"
kirocrew learn remove "prefer pytest" --repo-scope src/my-repo   # only the lesson scoped to that repo
kirocrew learn remove "prefer pytest" --repo-scope ""            # only the unscoped (global) lesson
```

A lesson's identity is the pair (rule, repo scope), so a scoped and a global lesson can share the same text; without `--repo-scope`, a matching substring removes both.

## Memory

### `kirocrew memory create-store`

Create the directory of a named memory store declared in `config.json` under `memory_stores`. A declared store is never created on first use, so a store whose directory was deleted stays missing until this command runs.

```bash
kirocrew memory create-store research
```

Prints `Created memory store 'research' at <path>.` or, when the directory already exists, `Memory store 'research' already exists at <path>; nothing changed.` The command refuses the default store (which needs no create step), a name not declared under `memory_stores`, and a mate's store (created with its mate); a refusal prints one line on stderr and exits `1`.

### `kirocrew memory forget`

Delete one semantic memory key. The command shows the key's value and asks you to type the key again before deleting it through the running gateway.

```bash
kirocrew memory forget project.old_repo.path
kirocrew memory forget project.old_repo.path --superseded-by project.repo.path   # record the live key that replaces it
```

Owner only: it needs an interactive terminal and refuses to run from an agent session's shell (delete the key from the dashboard Memory page instead). `--superseded-by` must name a different, existing key; it is recorded on the tombstone left behind. A key that is already absent exits `1`.

### `kirocrew memory dream`

In Kiro Crew 0.13.0 or later, Dreaming looks over stored lessons and facts while no chat turn runs and writes an approval list. Nothing in the list is applied.

```bash
kirocrew memory dream run              # ask the gateway for a run; it still waits for idle
kirocrew memory dream list             # print the approval list (read-only)
kirocrew memory dream list --json
kirocrew memory dream list --store research
```

`dream list` shows what an offline pass proposes when `memory.dream` is `propose`.

Other `kirocrew memory` verbs at this version: `list`, `search`, `show`, `stats`, `audit`, `export`, `migrate`, `backup`, `backups`, `restore`, `carve`, `retired`, and `import`. Run `kirocrew memory --help` for their flags.

## Snapshot & restore

### `kirocrew snapshot`

Create a tarball backup of all state.

```bash
kirocrew snapshot                           # → ~/.kiro/crew/snapshots/
kirocrew snapshot ~/my-snapshots            # custom dir
kirocrew snapshot ~/my-snapshots --keep 3   # prune to 3 most recent
kirocrew snapshot --list                    # list existing snapshots
```

### `kirocrew restore`

Restore from a tarball.

```bash
kirocrew restore snapshot.tar.gz            # auto-detect replace vs merge
kirocrew restore snapshot.tar.gz --mode replace
kirocrew restore snapshot.tar.gz --components memory,crons
kirocrew restore snapshot.tar.gz --dry-run
kirocrew restore --list-components          # show valid components
```

## Config

### `kirocrew config get / set / edit`

```bash
kirocrew config get                          # print full config
kirocrew config get agent.sandbox            # print one key
kirocrew config set dashboard.bot_name "X"   # set a key
kirocrew config unset dashboard.bot_name     # remove a key
kirocrew config edit                         # open in $EDITOR
```

### `kirocrew config defaults`

Review stored values that still match a superseded default after an upgrade. Use `--adopt` to remove those stored values so the current defaults apply, or `--keep` to mark the stored values as intentional.

```bash
kirocrew config defaults
kirocrew config defaults --adopt
kirocrew config defaults --keep session.autocompact_pct
```

### `kirocrew config pending`

In Kiro Crew 0.13.0 or later, on a Linux host with the sandbox, a change to `config.json`, `config.local.json`, `denied_commands.json`, or `computer_use.json` that Kiro Crew did not write waits for your review instead of applying. **Settings → Security** shows each changed key to apply or discard. A gateway without the dashboard uses this command.

```bash
kirocrew config pending                                # list each file held for review and what changed
kirocrew config pending apply config.json <signature>    # keep the outside change
kirocrew config pending discard config.json <signature> # put the saved version back
```

The `<signature>` is the version that `kirocrew config pending` printed, so a later edit cannot ride your decision. Only the owner can run `apply` and `discard`, and both refuse inside a Kiro Crew sandbox.

## Agents, models, and policy

### `kirocrew models`

In Kiro Crew 0.13.0 or later, `kirocrew models` prints the model names `--model` accepts on this install, as the dashboard model picker lists them.

```bash
kirocrew models                  # an asterisk marks the default
kirocrew models --json           # the same list for scripts
kirocrew models claude-sonnet    # is this name valid? exit 1 with the closest names if not
```

The command asks the running gateway, so it needs the gateway to be up and signed in. `--port` names the dashboard port when `kirocrew status` cannot find it.

### `kirocrew agent validate`

In Kiro Crew 0.13.0 or later, `kirocrew agent validate` checks agent spec files offline and prints one line per problem: unknown fields, a value of the wrong shape, or a malformed `tools` entry. It exits `1` when it finds a problem, so a script or an editor task can gate on it.

```bash
kirocrew agent validate                       # every spec in the user-level agents directory
kirocrew agent validate ./my-agent.json       # one spec file
kirocrew agent validate ./agents              # a directory of specs
kirocrew agent validate --print-schema        # print the JSON Schema for a spec
```

It needs no gateway and no session. Whether an `@server` reference resolves is a `kirocrew doctor` check. Use `--allow-unknown-fields` to accept fields the schema does not list.

### `kirocrew agent pin`

In Kiro Crew 0.13.0 or later, when two installed packages ship agent files that declare one agent name, a chat asks which file to use. `agent pin` changes that choice later.

```bash
kirocrew agent pin                             # list the pins and any contested names
kirocrew agent pin helper PkgA-helper.json     # run the helper agent from this file
kirocrew agent pin helper --clear              # remove the pin
```

The file name is a bare file name in the user-level agents directory, and that file must declare the agent. A pin applies to sessions started after it.

### `kirocrew policy explain`

Explain how the effective policy decides one tool or scope on one surface.

```bash
kirocrew policy explain commands "git push origin"
kirocrew policy explain mcp slack-mcp --agent kirocrew --json
kirocrew policy explain --batch checks.jsonl       # one JSON answer per line
cat checks.jsonl | kirocrew policy explain --batch -
```

Without `--json` the answer is text. In Kiro Crew 0.13.0 or later, `--json` prints one JSON object, and `--batch FILE` (or `-` for standard input) reads a JSON Lines file in which each line has `scope` and `item` and may have `session_key`, `agent`, and `app`. It answers every line in a single start. `--session-key` (default `cli_chat`), `--agent`, and `--app` narrow a single check.

### `kirocrew trace show`

In Kiro Crew 0.13.0 or later, `telemetry.traces_enabled` (off by default) records one trace per agent turn with its model, tokens, and tool calls but never their text. `trace show` prints one turn as a waterfall from the local span files.

```bash
kirocrew trace show <turn id>
kirocrew trace show <session key>
```

The key can be a turn id, a session key or id, or a trace id. The command reads files only and prints the most recent trace that holds the key.

## Apps

### `kirocrew app install` / `list` / `enable` / `disable` / `update` / `info` / `uninstall`

```bash
kirocrew app install /path/to/oncall-watchtower
kirocrew app list
kirocrew app enable oncall-watchtower
kirocrew app update oncall-watchtower
kirocrew app update oncall-watchtower --source /path/to/oncall-watchtower
kirocrew app disable oncall-watchtower
kirocrew app info oncall-watchtower
kirocrew app uninstall oncall-watchtower
```

In Kiro Crew 0.13.0 or later, the source can also be a git URL (`https://`, `ssh://`, or `git@host:org/repo.git`). The command clones it with your own git sign-in, then installs the folder that holds `app.json` like any local directory, so the same checks and the trust prompt at enable still apply. Do not put a password or token in the URL.

```bash
kirocrew app install https://github.com/example/my-app.git
kirocrew app install git@example.com:team/apps.git --ref v1.2.0 --subdirectory my-app
```

`--ref` picks the branch or tag to clone, and `--subdirectory` names the repository folder that holds `app.json`. Both apply only to a git URL. The clone stays under `app-git-checkouts` in your data home. To update the app later, run `git -C <checkout> pull`, then `kirocrew app update <name>`. The command prints both.

`app update` needs a running gateway. Without `--source` it updates from the app's recorded source, where it was installed or last updated from; with `--source <dir>` it updates from that directory, which becomes the recorded source.

### `kirocrew app dev`

Toggle live-reload dev mode for an installed app.

```bash
kirocrew app dev my-app         # turn on
kirocrew app dev my-app --off   # turn off
# Required when ui/ resolves outside the installed app directory:
kirocrew app dev my-app --confirm-out-of-install-root
```

In dev mode, the gateway watches the app's `ui/` directory and broadcasts an `app_reload` WebSocket event on any file change. The dashboard reloads the app immediately.

### `kirocrew app import`

Convert a manifest-based plugin package from another agent harness into a Crew app directory. The converter copies recognized resources, reports anything it cannot map, and never executes package code.

```bash
kirocrew app import <package-dir>
kirocrew app import <package-dir> --out <dir> --name <name>
kirocrew app import <package-dir> --install
```

Without `--out`, the converted app is written to `./<app-name>-app`. `--install` runs the ordinary local app install after conversion; enable the installed app separately.

## Remote Control

In Kiro Crew 0.13.0 or later, `kirocrew remote-control status` shows whether Remote Control is on, and `kirocrew remote-control off` turns it off and keeps it off across restarts. A running gateway stops the relay within a few seconds.

```bash
kirocrew remote-control status          # show whether it is on (--json for scripts)
kirocrew remote-control off             # stays off across restarts
```

## Temp files

### `kirocrew tmp reclaim`

In Kiro Crew 0.13.0 or later, on Linux, `tmp reclaim` removes leftovers that agents wrote directly under `/tmp` or `/var/tmp`.

```bash
kirocrew tmp reclaim /tmp/build-cache --dry-run   # run every check and remove nothing
kirocrew tmp reclaim /tmp/build-cache /var/tmp/scratch-1
```

It removes an entry only when it is yours, has not changed for 30 minutes, holds no git repository, and no running process of yours uses it. It keeps anything in doubt and prints the reason. It exits `0` when every path was removed and `1` when any was kept. It runs on Linux only because the in-use check reads `/proc`.

## Artifact commands

### `kirocrew artifact save`

Use `--slug` when you need an exact artifact handle. A malformed or already-taken explicit slug is refused. Omit `--slug` to derive one from `--name`; a derived collision receives a numeric suffix instead.

```bash
kirocrew artifact save --name "Release notes" --slug release-notes --content-file notes.md
```

## Knowledge

### `kirocrew knowledge stats`

Read library counts without running a migration or repair:

```bash
kirocrew knowledge stats
kirocrew knowledge stats --json
```

The output includes total and per-source document and item counts.

## MCP

### `kirocrew manifest`

Generate a Slack app manifest.

```bash
kirocrew manifest                   # print YAML manifest to stdout
kirocrew manifest --url             # print a Slack "Create New App from manifest" URL
kirocrew manifest -o slack.yaml     # write manifest to a file
```

## Status and metrics

### `kirocrew status`

Runtime stats summary — message counts, tool calls, session metrics, subagent spawns.

```bash
kirocrew status
kirocrew status --json
```

## Eval harness

### `kirocrew eval`

Run the multi-session evaluation harness.

```bash
kirocrew eval                       # smoke test
kirocrew eval --all                 # every scenario
kirocrew eval --scenario <name>     # single scenario
```

Requires `kirocrew gateway --test-mode` running in another shell.

## Computer use

### `kirocrew computer apps`

List apps addressable by the computer-use MCP tools (macOS only).

### `kirocrew computer call`

Human debug harness for computer-use tools. Runs the ten `computer_*` MCP tools through the same gated chokepoint. Not intended for LLM callers.

```bash
kirocrew computer call computer_list_apps
kirocrew computer call --calls '[{"tool":"computer_click","args":{...}}]'
```

## Docker helpers

Inside a running Docker container:

```bash
docker exec kirocrew kirocrew token --ttl 2h        # mint a login link
docker exec -it kirocrew kiro-cli login             # log in the agent runtime
docker exec -u 0 kirocrew chown kirocrew:kirocrew <path>   # fix ownership after docker cp
```

## Auth

### `kirocrew logout`

Invalidate the current dashboard token.

## Common patterns

### First-time setup

```bash
kirocrew setup && kirocrew doctor && kirocrew gateway
```

### Recover from broken MCP config

```bash
kirocrew setup --agent-only --clean
```

### Migrate to a new machine

```bash
# on source
kirocrew snapshot ~/migrate

# copy tarball to new machine, then:
kirocrew restore ~/migrate/snapshot-*.tar.gz
kirocrew doctor
```

### Run headlessly with token-authenticated remote access

```bash
kirocrew service install
kirocrew token --ttl 20h
# open the printed URL on your local machine (via SSH tunnel or reverse proxy)
```

## Exit codes

| Code | Meaning |
|---|---|
| `0` | Success |
| `1` | Generic error |
| `2` | Invalid arguments |
| `3` | Gateway not running (for CLI commands that need it) |
| `10` | Health-check failure (`kirocrew doctor`) |

## Isolated pods

Use a pod to run a Kiro Crew source worktree with its own Gateway, data home, port, and process boundary. Crew uses a per-user service manager on each supported platform: `systemd --user` on Linux, `launchd` on macOS, and Task Scheduler on Windows. On Windows, the current user must be allowed to create a scheduled task.

| Command | Purpose |
|---|---|
| `kirocrew pod provision <worktree>` | Build the worktree virtual environment and dashboard assets |
| `kirocrew pod up <worktree>` | Start or reuse the isolated pod |
| `kirocrew pod up <worktree> --provision` | Provision, then start |
| `kirocrew pod ls` | List running pods and orphaned pod homes |
| `kirocrew pod status <worktree>` | Show lifecycle and health |
| `kirocrew pod token <worktree>` | Mint a dashboard token |
| `kirocrew pod url <worktree>` | Print the pod base URL |
| `kirocrew pod logs <worktree> -n 50` | Read recent pod logs |
| `kirocrew pod down <worktree>` | Stop the pod and remove its isolated home |
| `kirocrew pod prune --dry-run` | Preview bulk cleanup of orphaned pod homes |
| `kirocrew pod api <worktree> GET <path>` | Make one authenticated API request to a running pod |

`pod api` sends its request over the pod's private Unix-domain socket and is not available on Windows. Use `pod token` and the printed URL with your own HTTP client instead.

## Cloud

`kirocrew cloud` provisions and runs Kiro Crew on an EC2 instance in your own AWS account. Its subcommands are `launch`, `list`, `status`, `connect`, `tunnel`, `login`, `logout`, `stop`, `start`, `destroy`, `iam-policy`, `iam-boundary`, and `doctor`. Run `kirocrew cloud --help` for each one's flags; this section covers `launch`.

### `kirocrew cloud launch`

Provision and configure an instance, then open the dashboard.

```bash
kirocrew cloud launch                          # interactive
kirocrew cloud launch --size power             # pick a size tier without prompts
kirocrew cloud launch --new                    # create a separate new instance
kirocrew cloud launch --extra-packages gh,jq   # also install these dnf packages
kirocrew cloud launch --ami ami-0abc1234       # launch from your own AL2023-based image
```

| Flag | Purpose |
|---|---|
| `--size <tier>` | Instance size tier (default: balanced, or the interactive picker) |
| `--subnet <SUBNET_ID>` | Launch into this exact subnet (`subnet-xxxx`) instead of network auto-discovery; it needs internet egress |
| `--ami <AMI_ID>` | Launch from this AMI (`ami-xxxx`) instead of the latest Amazon Linux 2023 image. It must match the size tier's architecture and be AL2023-compatible |
| `--extra-packages <PKGS>` | Extra dnf packages to install on the instance, comma-separated (for example `gh,jq`). A package dnf cannot find is skipped with a warning in the setup log |
| `--new` | Create a separate new instance instead of resuming the saved one |
| `-y`, `--yes` | Accept defaults, no prompts |

For `--extra-packages`, a name may use letters, digits, and `. _ + -`, must start with a letter or digit, and the joined list may not exceed 256 characters. Duplicates are dropped.

## Getting help

- `kirocrew --help` — top-level command list
- `kirocrew <cmd> --help` — subcommand-specific help
- `kirocrew -v doctor` — full diagnostic output (`-v`/`--verbose` is a global flag and goes before the subcommand)
- `kirocrew doctor --bundle` — a redacted diagnostics zip to attach to a bug report
