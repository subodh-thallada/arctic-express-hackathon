<!-- Source: https://docs.boat.dev/setup | fetched 2026-12-02 | verbatim copy -->

# Setup scripts
Source: https://docs.boat.dev/setup

Run commands when a sandbox starts: repository setup scripts, a per-sandbox setup file, or commands from your own code. Includes how to fail when setup fails.

There are three ways to run commands when a sandbox starts. You can use them together.

| | Where you set it | Runs | Best for |
| - | - | - | - |
| [Repository setup script](#repository-setup-scripts) | Dashboard, or the environments API. No CLI command. | At **every** start: create, resume and fork | `npm install`, `git pull`, migrations |
| [`--setup-file`](#per-sandbox-setup-file) | `boat new` or `POST /sandboxes` | **Once**, at create, in the background | A script that differs between sandboxes |
| [Commands from your code](#driving-setup-from-your-code) | Your program | When you call | Setup that must succeed before you continue |

Do not script slow installs. Put them in a [saved snapshot](/snapshots/templates). Then they are already installed when the sandbox starts. Read [Environment, setup script or saved snapshot?](/environments/choose).

## Repository setup scripts

A repository setup script belongs to one repository of an [environment](/environments).

* It runs at every start of the sandbox: create, resume and fork. Make it safe to run many times.
* It runs inside the folder of that repository, in a login `bash` shell.
* boat adds `set -e` at the top. The script stops at the first failed command.
* Your environment variables and secret files are already in place.
* It does not run when the environment is [safe for third parties](/environments/access#safe-for-third-parties), when you use `--no-env`, or when the **GitHub repositories** toggle is off.

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
npm ci
npm run db:migrate
```

Mark the script **blocking** if your agent must wait for it:

| Mode | Effect |
| - | - |
| Blocking | boat holds prompts to the [integrated agent](/integrated-agents) until the script finishes. Commands and SSH work at once. |
| Non-blocking | The script runs at the same time as everything else. |

When a script fails, the sandbox writes its output to `/tmp/routine-logs/` inside the sandbox.

### Set a repository setup script

In the dashboard:

1. Open [Dashboard > Environment](https://boat.dev/dashboard?tab=environment).
2. Under GitHub repositories, click **Setup** below the repository.
3. Write the script. Select **Blocking** if your agent must wait for it.
4. Save the environment.

With the API, send the full repository list of the environment. This call **replaces** the list. Include every repository that you want to keep.

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
# $BOAT_API_BASE is https://boat.dev/api/v1. Get $ENV_ID and $REPO_ID as in Repositories.
curl -sS -X PUT "$BOAT_API_BASE/environments/$ENV_ID" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d "{\"repositories\":[{\"repositoryId\":\"$REPO_ID\",\"baseBranch\":\"main\",\"setupScript\":\"npm ci\\n\",\"setupBlocking\":true}]}"
```

Read [Repositories](/environments/repositories) to get the ids. Running sandboxes keep the old script until you [upgrade](/environments/versions) them.

## Per-sandbox setup file

Use this when the work is different for each sandbox. Pass a local script when you create the sandbox. The limit is 64KB, UTF-8.

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat new --setup-file ./setup.sh
```

* The script runs in the background after the sandbox is ready. It never delays `ready`.
* It runs as the user `user`, not as root. Use `sudo` for root commands.
* It runs once. A resume does not run it again. A fork does not copy it.

Watch it with `boat info <id>`:

| Field | Values |
| - | - |
| `setupStatus` | `pending`, `running`, `done`, `failed` |
| `setupError` | Exit code and the end of stderr, when it failed |

## Fail when setup fails

boat does not delete a sandbox when its setup fails. Check the result yourself, then delete the sandbox. This is not the same as [fail fast](/machines/fail-fast), which is about machine availability.

Run the setup with `boat exec`. `boat exec` exits with the exit code of the command.

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
set -euo pipefail
id=$(boat new --json | jq -r 'select(.event == "ready") | .id')

if ! boat exec "$id" --cwd web-app --timeout 600 'bash ./setup.sh'; then
  echo "setup failed in $id" >&2
  boat delete "$id" --yes
  exit 1
fi
```

For a setup longer than 600 seconds, run `boat exec <id> --timeout 0 'bash ./setup.sh'`. It waits with no limit and exits with the exit code of the setup.

With `--setup-file`, poll `setupStatus` instead:

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
id=$(boat new --setup-file ./setup.sh --json | jq -r 'select(.event == "ready") | .id')
while :; do
  status=$(boat info "$id" --json | jq -r .sandbox.setupStatus)
  case "$status" in
    done) break ;;
    failed) boat info "$id" --json | jq -r .sandbox.setupError >&2; boat delete "$id" --yes; exit 1 ;;
    *) sleep 5 ;;
  esac
done
```

## Driving setup from your code

1. Configure your secrets in the environment.
2. Run the commands that you need.

The script reads normal environment variables. It reads the secret files at their configured paths. No sensitive data goes through the command line.

```bash CLI theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
sandbox_id="$(boat new --json | jq -r 'select(.event == "ready") | .id')"
boat exec "$sandbox_id" --cwd my-repo --timeout 300 "bash ./setup.sh"
```

```bash curl theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
curl -sS -X POST "$BOAT_API_BASE/sandboxes/$SANDBOX_ID/commands" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"command":"bash -lc ./setup.sh","cwd":"my-repo","timeoutSeconds":300}'
```

```ts TypeScript theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
await sandbox.command({
  sandboxId,
  command: "bash -lc './setup.sh'",
  cwd: "my-repo",
  timeoutSeconds: 300,
});
```

```python Python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
from boat_sdk.models.command_request import CommandRequest

sandbox.command(
    sandbox_id,
    CommandRequest(command="bash -lc './setup.sh'", cwd="my-repo", timeout_seconds=300),
)
```

* A command stops after 30 seconds by default. Set `timeoutSeconds` (`--timeout` in the CLI) up to 600.
* For longer work, use `boat exec --timeout 0` or the SDK helper `run_command` / `runCommand`. They have no time limit. Read [Background commands](/long-running-tasks/background-commands).
* Call when the sandbox is `ready`. A call made earlier waits for the start, or gets a retryable `sandbox_starting` error.

To pipe a script that is not on the sandbox yet, use SSH. SSH streams stdin, stdout and stderr. You do not have to copy the script first.

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat ssh bx_f7k2q9hd -- bash -s < ./setup.sh
```

> [!NOTE]
>
> On Windows, run this from Node, Python, WSL, Git Bash or `cmd.exe`. Native PowerShell pipelines can keep stdin open for native executables. Then the command hangs.

## Related

* [Environments](/environments)
* [Saved snapshots](/snapshots/templates)
* [Long-running tasks](/long-running-tasks)
* [SSH access](/ssh-access)
