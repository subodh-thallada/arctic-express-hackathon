<!-- Source: https://docs.boat.dev/sdks/python | fetched 2026-12-02 | verbatim copy -->

# Python SDK
Source: https://docs.boat.dev/sdks/python

Install boat-sdk, create a sandbox, run a command and read stdout and the exit code, stream output, run background jobs, move files, prompt agents. Every method, by group.

Install the package. It needs Python 3.9 or later:

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
python -m pip install boat-sdk
```

On Windows, `python` can open the Microsoft Store. Use `py -m pip install boat-sdk` there.

## Create, run a command, stop

This script creates a sandbox, runs a command, prints the output and the exit code, and stops the sandbox. Set `BOAT_API_KEY` first. See [API keys](/api-keys).

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import os

from boat_sdk import ApiClient, Configuration, wait_until_ready
from boat_sdk.api.boat_api import BoatApi
from boat_sdk.models import CommandRequest, CreateSandboxRequest

config = Configuration(
    host="https://boat.dev/api/v1",
    access_token=os.environ["BOAT_API_KEY"],
)

with ApiClient(config) as client:
    boat = BoatApi(client)
    created = boat.create(create_sandbox_request=CreateSandboxRequest(ttl_seconds=1800))
    sandbox_id = created.sandbox.id
    try:
        wait_until_ready(boat, sandbox_id)
        result = boat.command(sandbox_id, CommandRequest(command="echo hi && uname -a"))
        out = result.actual_instance
        print(out.exit_code)
        print(out.stdout)
    finally:
        boat.stop(sandbox_id)
```

Three rules make this work:

* Pass the request body by keyword: `create(create_sandbox_request=...)`. The first positional argument of `create` is the idempotency key.
* `command()` returns a wrapper. Read the result from `.actual_instance`. It is a `CommandResponse` for a normal command, and a `CommandStartedResponse` for `detached=True`.
* `wait_until_ready` is a module function. It is not a method of `boat`.

To delete the sandbox and its snapshots instead of a stop, call `boat.delete_sandbox(sandbox_id=sandbox_id, x_ascii_confirm_delete=sandbox_id)`.

## Configure

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import os

from boat_sdk import ApiClient, Configuration
from boat_sdk.api.boat_api import BoatApi

config = Configuration(
    host=os.getenv("BOAT_API_BASE", "https://boat.dev/api/v1"),
    access_token=os.environ["BOAT_API_KEY"],   # boat_...
)

with ApiClient(config) as client:
    boat = BoatApi(client)
```

* Call every API method on `boat`. Method names are snake_case.
* Request models are in `boat_sdk.models`. Import them from there:

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
from boat_sdk.models import (
    CommandRequest, CreateSandboxRequest, FileUrlRequest, ForkRequest, HostPortRequest,
    SavedSnapshotSaveRequest, PromptRequest, ResumeRequest, SteerRequest, StopRequest,
    UpdateSandboxRequest,
)
```

* Helper functions are in `boat_sdk`: `wait_until_ready`, `wait_until_idle`, `wait_for_desktop`, `wait_for_prompt`, `wait_for_prompt_done`, `stream_events`, `stream_prompt`, `stop_and_remove`, `read_text`, `write_text`, `exec_command`, `stream_command`, `run_command`, `follow_command`. Each takes `boat` as its first argument.

### asyncio

The client is synchronous. In asyncio code, run each call in a thread with `asyncio.to_thread`:

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import asyncio

from boat_sdk import exec_command

async def run(boat, sandbox_id: str, command: str):
    result = await asyncio.to_thread(exec_command, boat, sandbox_id, command)
    return result.actual_instance

async def run_many(boat, sandbox_ids: list[str]):
    return await asyncio.gather(*(run(boat, sid, "pytest -q") for sid in sandbox_ids))
```

## Run commands

A synchronous command times out after 30 seconds by default. Set `timeout_seconds` up to 600. For a longer command, use [`run_command`](#run-a-command-with-no-time-limit). A command sent while the sandbox starts waits up to 60 seconds.

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
from boat_sdk import exec_command
from boat_sdk.models import CommandRequest

result = boat.command(sandbox_id, CommandRequest(command="npm test", cwd="my-repo", timeout_seconds=600))
out = result.actual_instance
print(out.exit_code, out.timed_out)
print(out.stdout, out.stderr)

# Same call. It also resends a command that the sandbox refused while it restored its disk.
out = exec_command(boat, sandbox_id, "python3 -c 'print(6*7)'").actual_instance
```

### Stream the output

`stream_command` yields the output as the command writes it. Each frame is a dict.

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
from boat_sdk import stream_command

for frame in stream_command(boat, sandbox_id, "npm test", cwd="my-repo", timeout_seconds=600):
    if frame["type"] in ("stdout", "stderr"):
        print(frame["data"], end="")
    elif frame["type"] == "exit":
        print("exit code:", frame["exitCode"])
    elif frame["type"] == "error":
        print("error:", frame["message"])
```

### Run a command with no time limit

`run_command` has no 600-second limit. It starts the command in the background, then yields its output until the command ends. It reconnects by itself, with no gap and no repeat.

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
from boat_sdk import run_command

for frame in run_command(boat, sandbox_id, "npm run test:e2e", cwd="my-repo"):
    if frame["type"] in ("stdout", "stderr"):
        print(frame["data"], end="")
    elif frame["type"] == "exit":
        print("exit code:", frame["exitCode"])
    elif frame["type"] == "error":
        print("error:", frame["message"])
```

* The first frame is `{"type": "started", "processId": ...}`.
* A loop that stops early leaves the command running. Stop it with `boat.stop_command(sandbox_id, process_id)`.
* `follow_command(boat, sandbox_id, process_id)` follows a command that you started with `detached=True`.

### Run a server in the background

A detached command returns at once with a process id. It keeps running after the call. Use it for servers, and to poll a job yourself.

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import time

from boat_sdk.models import CommandRequest

started = boat.command(sandbox_id, CommandRequest(command="npm run build", detached=True))
process_id = started.actual_instance.process_id

while True:
    status = boat.command_status(sandbox_id, process_id)
    if not status.running:
        break
    time.sleep(2)
print(status.status, status.exit_code)
print(status.stdout)
```

* `attach_command(sandbox_id, process_id)` streams the output of a detached command.
* `stop_command(sandbox_id, process_id)` stops it and every process that it started.
* `command_history(sandbox_id)` and `command_logs(sandbox_id, command_id)` read past commands, also while the sandbox is stopped. See [Command history](/long-running-tasks/command-history).

## Files

Small text files:

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
from boat_sdk import read_text, write_text

write_text(boat, sandbox_id, "notes/result.txt", "done\n")
print(read_text(boat, sandbox_id, "notes/result.txt"))
```

Paths are relative to `/home/user`. `read_file` and `write_file` also accept `encoding="base64"` for binary content.

For a file of any size, get a signed URL. Then send the bytes with any HTTP client:

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import urllib.request

from boat_sdk.models import FileUrlRequest

up = boat.create_upload_url(sandbox_id, FileUrlRequest(path="data/input.csv"))
with open("input.csv", "rb") as f:
    urllib.request.urlopen(urllib.request.Request(up.url, data=f.read(), method=up.method))

down = boat.create_download_url(sandbox_id, FileUrlRequest(path="data/input.csv"))
with urllib.request.urlopen(down.url) as resp:
    data = resp.read()
```

The URLs expire. Treat them as secrets.

### Copy a local folder in

Pack the folder, upload it, unpack it on the sandbox. In a git checkout, send the files that git tracks and the new files that `.gitignore` does not exclude. `node_modules` and build output stay out.

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import io
import os
import subprocess
import tarfile
import urllib.request

from boat_sdk import exec_command
from boat_sdk.models import FileUrlRequest

def push(boat, sandbox_id: str, folder: str, remote: str = "repo"):
    listed = subprocess.run(
        ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"],
        cwd=folder, capture_output=True, check=True,
    ).stdout.decode().split("\0")
    packed = io.BytesIO()
    with tarfile.open(fileobj=packed, mode="w:gz") as tar:
        for name in listed:
            path = os.path.join(folder, name)
            # Skip a file that git tracks but that you deleted, and a submodule (a directory entry).
            if name and os.path.lexists(path) and (os.path.islink(path) or not os.path.isdir(path)):
                tar.add(path, arcname=name, recursive=False)
    up = boat.create_upload_url(sandbox_id, FileUrlRequest(path="push.tgz"))
    urllib.request.urlopen(urllib.request.Request(up.url, data=packed.getvalue(), method=up.method))
    command = f"mkdir -p {remote} && tar xzf push.tgz -C {remote} && rm push.tgz"
    exec_command(boat, sandbox_id, command, timeout_seconds=600)
```

The archive keeps the exec bit and keeps links as links. It skips submodules. `boat push <id> <dir>` in the CLI also copies submodules.

## Run one job and delete the sandbox

Create a sandbox, copy the code in, run one command, read the cost, delete the sandbox. This is what `boat run` does in the CLI.

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
from boat_sdk import run_command, wait_until_ready
from boat_sdk.models import CreateSandboxRequest

created = boat.create(create_sandbox_request=CreateSandboxRequest(var_from="ci-base", type="large", ttl_seconds=3600))
sandbox_id = created.sandbox.id
code = None
try:
    wait_until_ready(boat, sandbox_id)
    push(boat, sandbox_id, ".")
    for frame in run_command(boat, sandbox_id, "npm ci && npm test", cwd="repo"):
        if frame["type"] in ("stdout", "stderr"):
            print(frame["data"], end="")
        elif frame["type"] == "exit":
            code = frame["exitCode"]
    usage = boat.usage(sandbox_id)
    print(f"exit {code} · {usage.seconds}s · {usage.sandbox_type} · ${usage.dollars:.4f}")
finally:
    boat.delete_sandbox(sandbox_id=sandbox_id, x_ascii_confirm_delete=sandbox_id)
raise SystemExit(code if isinstance(code, int) else 1)
```

* The script exits with the exit code of the command, so a failed test fails the CI job.
* `ttl_seconds` stops the sandbox if your script dies before the delete. Set it above your longest job.
* `usage()` gives the machine time and the cost of one sandbox. It also works after a stop.

## Public URL for a port

Start the server detached, then expose its port:

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
from boat_sdk.models import CommandRequest, HostPortRequest

boat.command(sandbox_id, CommandRequest(command="python3 -m http.server 8000", detached=True))
hosted = boat.host_port(sandbox_id, HostPortRequest(port=8000, public=True))
print(hosted.url)   # https://<sandbox>-8000.on.boat.dev
```

Without `public=True`, the URL is private and carries a `_token`. See [Public URLs](/hosting).

## Machine size

Pass `type`: `small`, `default` (the medium size), `large` or `xlarge`. `xlarge` needs the \$100 plan or higher. The [free trial](/free-trial) allows only `small` and `default`.

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
created = boat.create(create_sandbox_request=CreateSandboxRequest(type="large", ttl_seconds=3600))
info = boat.get(created.sandbox.id)
print(info.sandbox.type, info.sandbox.vcpu, info.sandbox.memory_gb)
```

A fork gets the size of its source. To change the size of a sandbox, stop it, then resume it with `ResumeRequest(type=...)`. See [Sandbox sizes](/machines) and [Pricing](/pricing).

To know which types your account can create now, read `limits()`. A blocked type carries the reason:

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
for t in boat.limits().machine_types:
    print(t.type, "ok" if t.available else t.reason)
```

## Per-sandbox environment variables

Pass `env`. The values come on top of the [environment](/environments) of the sandbox. A per-sandbox value wins over a variable with the same name. The maximum is 100 variables and 64 KB in total.

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
created = boat.create(create_sandbox_request=CreateSandboxRequest(
    ttl_seconds=3600,
    env={"DATABASE_URL": "postgres://user:pass@host:5432/app", "FEATURE_FLAG": "1"},
))
```

A fork gets the `env` of its source, unless you give the fork its own `env`.

## Network policy

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
from boat_sdk.models.create_sandbox_request import CreateSandboxRequest
from boat_sdk.models.environment_network_policy import EnvironmentNetworkPolicy
from boat_sdk.models.network_policy_request import NetworkPolicyRequest
from boat_sdk.models.update_sandbox_environment_request import UpdateSandboxEnvironmentRequest

# One sandbox
sandbox.create(create_sandbox_request=CreateSandboxRequest(ttl_seconds=3600, network=NetworkPolicyRequest(mode="allow", allow=["pypi.org"])))
sandbox.set_network_policy(sandbox_id, NetworkPolicyRequest(mode="deny"))
sandbox.set_network_policy(sandbox_id, NetworkPolicyRequest(mode="environment"))

# Only boat and your own addresses connect to the sandbox
sandbox.set_network_policy(sandbox_id, NetworkPolicyRequest(inbound="boat-only", inbound_allow=["192.0.43.7"]))
print(sandbox.get_caller_address().address)   # the address that boat sees you from

# Every sandbox of an environment
sandbox.update_environment(env_id, UpdateSandboxEnvironmentRequest(network=EnvironmentNetworkPolicy(mode="deny")))
sandbox.upgrade_environment(env_id)
```

`inbound="boat-only"` goes in the same object. To read the list, call `get_network_policy(sandbox_id, include=["inboundAllow"])`. `inbound_allow`, `include` and `get_caller_address` need an SDK later than 1.13.1. Every other call works as before with 1.13.1. Read [Network policy](/network-policy).

## No-env sandboxes

For a sandbox that you give to your own users, set `no_env=True`. boat then gives it none of your secrets: model keys, GitHub token, environment variables, secret files and SSH identity. SSH, desktop, snapshots, public URLs and forks still work. A fork of a no-env sandbox is always no-env.

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
created = boat.create(create_sandbox_request=CreateSandboxRequest(ttl_seconds=1800, no_env=True))
boat.resume(sandbox_id, ResumeRequest(no_env=True))
forked = boat.fork(sandbox_id, fork_request=ForkRequest(no_env=True))
```

## Saved snapshots and forks

Save a sandbox under a name. Then start new sandboxes from it. Use a saved snapshot as a template for many sandboxes:

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import time
import uuid

from boat_sdk.models import CreateSandboxRequest, ForkRequest, SavedSnapshotSaveRequest

boat.save_saved_snapshot(SavedSnapshotSaveRequest(sandbox_id=sandbox_id, name="web-stack"))
while boat.get_saved_snapshot("web-stack").snapshot.status not in ("ready", "failed"):
    time.sleep(5)

created = boat.create(
    idempotency_key=str(uuid.uuid4()),
    create_sandbox_request=CreateSandboxRequest(var_from="web-stack", ttl_seconds=900),
)
```

* The Python field for `from` is `var_from`, because `from` is a Python keyword.
* Send `idempotency_key` to make a create or a fork safe to retry. See [Idempotent sandbox creation](/api/v1#idempotent-sandbox-creation).

A fork copies the newest snapshot of a sandbox into a new sandbox:

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
forked = boat.fork(sandbox_id, fork_request=ForkRequest(ttl_seconds=900))
fork_id = forked.sandbox.id
```

A fork of a running sandbox uses its last background snapshot. Files written after that snapshot can be missing. See [Saved snapshots](/snapshots/templates) and [Resume and fork](/snapshots/resume-and-fork).

## Prompt an integrated agent

Connect a key or a subscription on the dashboard (Agents & Proxying) first. Without it, `prompt` raises `ApiException` with status 409 and code `provider_not_configured`.

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
from boat_sdk import wait_for_prompt
from boat_sdk.models import PromptRequest, SteerRequest

queued = boat.prompt(sandbox_id, PromptRequest(provider="codex", prompt="Run the tests and fix the failures."))
# Add an instruction to the running turn without stopping it:
boat.steer(sandbox_id, SteerRequest(message="Skip the integration tests."))

run = wait_for_prompt(boat, sandbox_id, queued.prompt_id)
print(run.status)

events = boat.events(sandbox_id, limit=50, type="prompt,response")
for event in events.events:
    print(event.type, event.conversation_id)
```

* `provider` is one of 7 harnesses: `codex`, `claude-code` (alias `claude`), `pi`, `opencode`, `prime-agent` (alias `prime`), `kimi` and `mistral`. Omit it to use the default from the dashboard.
* A sandbox runs [many conversations in parallel](/integrated-agents). Pass `new=True` for a new one, or `conversation_id` to continue one.
* To know when a prompt is done, use `wait_for_prompt`. Do not guess from the sandbox state.
* `interrupt(sandbox_id)` discards the running turn. `steer` keeps it running.

### Stream the agent's work

`stream_prompt` queues a prompt and yields its reply while the model writes it. Each chunk is a dict:

* `{"type": "text", "text": ...}` is reply text. Print each one and you have the full reply one time.
* `{"type": "event", "event": ...}` is one event (prompt state, response, tool calls). It comes again when it changes.
* `{"type": "done", "promptRun": ...}` is the last chunk.

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
from boat_sdk import stream_prompt
from boat_sdk.models import PromptRequest

for chunk in stream_prompt(boat, sandbox_id, PromptRequest(provider="codex", prompt="Run pwd and ls.")):
    if chunk["type"] == "text":
        print(chunk["text"], end="", flush=True)
```

`stream_events(boat, sandbox_id, type="prompt,response")` follows all the work on a sandbox. It yields the lines of [the event stream](/integrated-agents/conversations#stream-events).

Earlier SDK versions polled once per second and yielded event objects. Read `chunk["event"]` to get the same data.

## Browse a stopped sandbox

Snapshot reads do not need the machine. They work while the sandbox is stopped:

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
latest = boat.get_latest_sandbox_snapshot(sandbox_id)
tree = boat.get_snapshot_tree(latest.snapshot.id)
data = boat.get_snapshot_file(latest.snapshot.id, path="projects/app/.env")
```

## Errors

Methods raise `ApiException` for a non-2xx response. Log the status and the body. Redact API keys, secrets, SSH keys and desktop URLs.

```python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import json

from boat_sdk.exceptions import ApiException

try:
    boat.get("bx_missing")
except ApiException as exc:
    print(exc.status)
    print(json.loads(exc.body)["code"])
```

The codes and the retry rules are on [API overview](/api/v1#error-model) and [Limits](/limits).

## Methods

Pass path parameters by position or keyword. Pass request bodies and optional parameters by keyword. The list comes from the [OpenAPI file](/openapi/boat-v1.yaml).

### Sandboxes

| Method | Endpoint | Does |
| - | - | - |
| `sandboxes(org=None, x_boat_org=None, limit=None, cursor=None, sort=None, state=None)` | `GET /sandboxes` | List sandboxes |
| `create(idempotency_key=None, org=None, x_boat_org=None, create_sandbox_request=None)` | `POST /sandboxes` | Create sandbox |
| `get(sandbox_id)` | `GET /sandboxes/{sandboxId}` | Get sandbox |
| `update(sandbox_id, update_sandbox_request)` | `PATCH /sandboxes/{sandboxId}` | Update sandbox |
| `delete_sandbox(x_ascii_confirm_delete, sandbox_id)` | `DELETE /sandboxes/{sandboxId}` | Delete sandbox |
| `stop(sandbox_id, stop_request=None)` | `POST /sandboxes/{sandboxId}/stop` | Stop sandbox |
| `share(sandbox_id)` | `POST /sandboxes/{sandboxId}/share` | Share sandbox with the organization |
| `recover(sandbox_id)` | `POST /sandboxes/{sandboxId}/recover` | Deprecated. Recover a sandbox that stopped responding |
| `resume(sandbox_id, resume_request=None)` | `POST /sandboxes/{sandboxId}/resume` | Resume sandbox |
| `fork(sandbox_id, idempotency_key=None, fork_request=None)` | `POST /sandboxes/{sandboxId}/fork` | Fork sandbox |
| `get_stop(sandbox_id, stop_id)` | `GET /sandboxes/{sandboxId}/stops/{stopId}` | Get a stop |
| `usage(sandbox_id, since=None, until=None)` | `GET /sandboxes/{sandboxId}/usage` | Get sandbox usage |

### Commands

| Method | Endpoint | Does |
| - | - | - |
| `command(sandbox_id, command_request)` | `POST /sandboxes/{sandboxId}/commands` | Run a command |
| `command_status(sandbox_id, process_id, tail_bytes=None, stdout_offset=None, stderr_offset=None)` | `GET /sandboxes/{sandboxId}/commands/{processId}` | Get command status |
| `stop_command(sandbox_id, process_id)` | `DELETE /sandboxes/{sandboxId}/commands/{processId}` | Stop a detached command |
| `attach_command(sandbox_id, process_id, stdout_offset=None, stderr_offset=None)` | `GET /sandboxes/{sandboxId}/commands/{processId}/stream` | Attach to a detached command |
| `command_history(sandbox_id, mode=None, q=None, limit=None, cursor=None)` | `GET /sandboxes/{sandboxId}/command-history` | List the command and process history |
| `get_command(sandbox_id, command_id)` | `GET /sandboxes/{sandboxId}/command-history/{commandId}` | Get one command from the history |
| `command_logs(sandbox_id, command_id, stream=None, offset=None, limit=None, encoding=None)` | `GET /sandboxes/{sandboxId}/command-history/{commandId}/logs` | Read command logs |
| `processes(sandbox_id)` | `GET /sandboxes/{sandboxId}/processes` | List the processes in a sandbox |

### Files and access

| Method | Endpoint | Does |
| - | - | - |
| `read_file(sandbox_id, path, encoding=None)` | `GET /sandboxes/{sandboxId}/files` | Read a file |
| `write_file(sandbox_id, file_write_request)` | `PUT /sandboxes/{sandboxId}/files` | Write a file |
| `create_download_url(sandbox_id, file_url_request)` | `POST /sandboxes/{sandboxId}/files/download-url` | Get a download URL for a sandbox file |
| `create_upload_url(sandbox_id, file_url_request)` | `POST /sandboxes/{sandboxId}/files/upload-url` | Get an upload URL for a sandbox file |
| `artifact(sandbox_id, path)` | `GET /sandboxes/{sandboxId}/artifacts` | Download a file |
| `desktop(sandbox_id, vnc=None, theme=None, desktop_request=None)` | `POST /sandboxes/{sandboxId}/desktop` | Get the desktop URL |
| `host_port(sandbox_id, host_port_request)` | `POST /sandboxes/{sandboxId}/host` | Expose a port on a public URL |
| `ssh_key(sandbox_id, ssh_key_request)` | `POST /sandboxes/{sandboxId}/sshkey` | Add an SSH key |

### Integrated agents

| Method | Endpoint | Does |
| - | - | - |
| `prompt(sandbox_id, prompt_request)` | `POST /sandboxes/{sandboxId}/prompt` | Prompt the agent |
| `events(sandbox_id, limit=None, cursor=None, sort=None, type=None, conversation=None)` | `GET /sandboxes/{sandboxId}/events` | List sandbox events |
| `conversations(sandbox_id)` | `GET /sandboxes/{sandboxId}/conversations` | List conversations |
| `prompt_run_status(sandbox_id, prompt_id)` | `GET /sandboxes/{sandboxId}/prompts/{promptId}` | Get prompt run status |
| `steer(sandbox_id, steer_request, conversation=None)` | `POST /sandboxes/{sandboxId}/steer` | Steer a running turn (API) |
| `interrupt(sandbox_id, conversation=None)` | `POST /sandboxes/{sandboxId}/interrupt` | Interrupt running work |

### Snapshots

| Method | Endpoint | Does |
| - | - | - |
| `list_snapshots(limit=None, cursor=None, sort=None)` | `GET /snapshots` | List snapshots |
| `list_sandbox_snapshots(sandbox_id, limit=None, cursor=None, sort=None)` | `GET /sandboxes/{sandboxId}/snapshots` | List snapshots of a sandbox |
| `delete_sandbox_snapshots(sandbox_id, x_ascii_confirm_delete)` | `DELETE /sandboxes/{sandboxId}/snapshots` | Delete all snapshots of a sandbox |
| `get_latest_sandbox_snapshot(sandbox_id)` | `GET /sandboxes/{sandboxId}/snapshots/latest` | Get the latest snapshot of a sandbox |
| `delete_snapshot(snapshot_id, x_ascii_confirm_delete)` | `DELETE /snapshots/{snapshotId}` | Delete snapshot |
| `get_snapshot_tree(snapshot_id)` | `GET /snapshots/{snapshotId}/tree` | Get snapshot file tree |
| `get_snapshot_file(snapshot_id, path=None)` | `GET /snapshots/{snapshotId}/files` | Download a file or folder from a snapshot |
| `get_snapshot_download(snapshot_id)` | `GET /snapshots/{snapshotId}/download` | Get snapshot download |

### Saved snapshots

| Method | Endpoint | Does |
| - | - | - |
| `list_saved_snapshots()` | `GET /saved-snapshots` | List saved snapshots |
| `save_saved_snapshot(saved_snapshot_save_request)` | `POST /saved-snapshots` | Save a saved snapshot |
| `get_saved_snapshot(name)` | `GET /saved-snapshots/{name}` | Get a saved snapshot |
| `delete_saved_snapshot(name)` | `DELETE /saved-snapshots/{name}` | Delete a saved snapshot |
| `list_snapshot_shares(name)` | `GET /saved-snapshots/{name}/shares` | List share codes of a saved snapshot |
| `create_snapshot_share(name)` | `POST /saved-snapshots/{name}/shares` | Share a saved snapshot |
| `revoke_snapshot_share(name, share_id)` | `DELETE /saved-snapshots/{name}/shares/{shareId}` | Revoke a share code |

### Environments and repositories

| Method | Endpoint | Does |
| - | - | - |
| `repos(sync=None, limit=None, cursor=None, sort=None, q=None, selected=None)` | `GET /repos` | List GitHub repositories |
| `select_repo(repo_selection_request)` | `POST /repos` | Select a repository |
| `secrets()` | `GET /secrets` | Get account secrets (legacy) |
| `update_secrets(secrets_update_request)` | `POST /secrets` | Update account secrets (legacy) |
| `environments(org=None)` | `GET /environments` | List environments |
| `create_environment(create_sandbox_environment_request, org=None)` | `POST /environments` | Create an environment |
| `update_environment(environment_id, update_sandbox_environment_request, org=None)` | `PUT /environments/{environmentId}` | Update an environment |
| `delete_environment(environment_id, org=None)` | `DELETE /environments/{environmentId}` | Delete an environment |
| `upgrade_environment(environment_id, org=None, upgrade_sandbox_environment_request=None)` | `POST /environments/{environmentId}/upgrade` | Upgrade sandboxes to the latest environment version |
| `set_environment_var(environment_id, key, set_environment_var_request, org=None)` | `PUT /environments/{environmentId}/vars/{key}` | Set one environment variable |
| `delete_environment_var(environment_id, key, org=None)` | `DELETE /environments/{environmentId}/vars/{key}` | Remove one environment variable |
| `set_environment_secret_file(environment_id, set_environment_secret_file_request, org=None)` | `PUT /environments/{environmentId}/secret-files` | Write one secret file |
| `delete_environment_secret_file(path, environment_id, org=None)` | `DELETE /environments/{environmentId}/secret-files` | Remove one secret file |
| `add_environment_repo(environment_id, add_environment_repo_request, org=None)` | `POST /environments/{environmentId}/repos` | Add a repository to an environment |
| `delete_environment_repo(environment_id, repository_id, org=None)` | `DELETE /environments/{environmentId}/repos/{repositoryId}` | Remove a repository from an environment |

### AI credentials

| Method | Endpoint | Does |
| - | - | - |
| `list_credential_profiles()` | `GET /credential-profiles` | List credential profiles |
| `create_credential_profile(create_credential_profile_request)` | `POST /credential-profiles` | Create a credential profile |
| `update_credential_profile(profile, update_credential_profile_request)` | `PUT /credential-profiles/{profile}` | Update a credential profile |
| `delete_credential_profile(profile)` | `DELETE /credential-profiles/{profile}` | Delete a credential profile |
| `set_credential_profile_key(profile, credential, set_credential_key_request)` | `PUT /credential-profiles/{profile}/keys/{credential}` | Set a credential profile API key |
| `delete_credential_profile_key(profile, credential)` | `DELETE /credential-profiles/{profile}/keys/{credential}` | Remove a credential profile credential |
| `list_credential_accounts(profile, credential)` | `GET /credential-profiles/{profile}/accounts/{credential}` | List the accounts of a credential |
| `add_credential_account(profile, credential, set_credential_key_request)` | `POST /credential-profiles/{profile}/accounts/{credential}` | Add another API key to a credential |
| `switch_credential_account(profile, credential, account)` | `PUT /credential-profiles/{profile}/accounts/{credential}/{account}/active` | Switch a credential to another account |
| `delete_credential_account(profile, credential, account)` | `DELETE /credential-profiles/{profile}/accounts/{credential}/{account}` | Forget an account of a credential |
| `set_credential_profile_custom_api(profile, name, set_custom_api_request)` | `PUT /credential-profiles/{profile}/custom-apis/{name}` | Set a custom API |
| `delete_credential_profile_custom_api(profile, name)` | `DELETE /credential-profiles/{profile}/custom-apis/{name}` | Remove a custom API |
| `get_ai_proxy(org=None, x_boat_org=None)` | `GET /ai-proxy` | Get AI credentials proxy |
| `update_ai_proxy(update_ai_proxy_request, org=None, x_boat_org=None)` | `PUT /ai-proxy` | Turn the AI credentials proxy on or off |
| `get_ai_usage(days=None, profile=None, org=None, x_boat_org=None)` | `GET /ai-usage` | Get AI usage |
| `get_sandbox_ai_usage(sandbox_id, days=None)` | `GET /sandboxes/{sandboxId}/ai-usage` | Get sandbox AI usage |
| `set_sandbox_ai_access(sandbox_id, set_sandbox_ai_access_request)` | `PUT /sandboxes/{sandboxId}/ai-access` | Block or unblock sandbox AI access |

### Account, organizations and API keys

| Method | Endpoint | Does |
| - | - | - |
| `me()` | `GET /me` | Get current user |
| `list_organizations()` | `GET /orgs` | List organizations |
| `set_active_organization(active_org_update_request)` | `PATCH /orgs/active` | Set the active organization |
| `limits(org=None, x_boat_org=None, team_id=None)` | `GET /limits` | Get account limits |
| `api_keys()` | `GET /api-keys` | List API keys |
| `create_scoped_api_key(create_scoped_api_key_request)` | `POST /api-keys/scoped` | Create a scoped API key |
| `revoke_api_key(api_key_id)` | `DELETE /api-keys/{apiKeyId}` | Revoke an API key |
| `rotate_api_key(api_key_id)` | `POST /api-keys/{apiKeyId}/rotate` | Rotate an API key |
| `api_key_usage(api_key_id)` | `GET /api-keys/{apiKeyId}/usage` | Get API key usage |

### Webhooks and OpenTelemetry

| Method | Endpoint | Does |
| - | - | - |
| `list_webhooks()` | `GET /webhooks` | List webhooks |
| `create_webhook(webhook_create_request)` | `POST /webhooks` | Create webhook |
| `get_webhook(webhook_id)` | `GET /webhooks/{webhookId}` | Get webhook |
| `update_webhook(webhook_id, webhook_update_request)` | `PATCH /webhooks/{webhookId}` | Update webhook |
| `delete_webhook(webhook_id)` | `DELETE /webhooks/{webhookId}` | Delete webhook |
| `rotate_webhook_signing_secret(webhook_id)` | `POST /webhooks/{webhookId}/rotate` | Rotate webhook signing secret |
| `get_telemetry()` | `GET /telemetry` | Get OpenTelemetry export |
| `set_telemetry(telemetry_set_request)` | `PUT /telemetry` | Set OpenTelemetry export |
| `delete_telemetry()` | `DELETE /telemetry` | Remove OpenTelemetry export |
| `get_ci_overview(account=, repo=, state=, limit=)` | `GET /ci` | Get CI overview |
| `connect_ci_github(ci_connect_request)` | `POST /ci/connect` | Connect GitHub for CI |
| `get_ci_job(job_id)` | `GET /ci/jobs/{jobId}` | Get CI job |
| `get_ci_job_log(job_id)` | `GET /ci/jobs/{jobId}/logs` | Get CI job log |

### Data retention

| Method | Endpoint | Does |
| - | - | - |
| `get_data_retention()` | `GET /account/data-retention` | Get account data-retention policy |
| `update_data_retention(data_retention_update_request)` | `PATCH /account/data-retention` | Update account data-retention policy |
| `get_deletion_operation(operation_id)` | `GET /deletion-operations/{operationId}` | Get deletion operation |
