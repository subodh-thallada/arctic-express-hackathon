<!-- Source: https://docs.boat.dev/integrations/harbor | fetched 2026-12-02 | verbatim copy -->

# Harbor adapter
Source: https://docs.boat.dev/integrations/harbor

Run Harbor agent trials and evals on boat sandboxes with the harbor-box environment adapter. What works today, Terminal-Bench 2.0 status, and the harbor run command.

`harbor-box` runs [Harbor](https://pypi.org/project/harbor/) trials in boat sandboxes instead of local Docker containers. It is a Harbor environment adapter: the class `BoxEnvironment` in the module `harbor_box_environment`.

> [!WARNING]
>
> **Terminal-Bench 2.0 does not run on boat through this adapter today.** Every Terminal-Bench 2.0 task names a prebuilt Docker image (`docker_image`), and `harbor-box` 0.1.2 refuses tasks with a Docker image. Use the adapter for your own tasks that run on the standard boat sandbox. For other ways to run evals on boat, see [Evals and RL environments](/evals).

> [!NOTE]
>
> The package keeps its old name, `harbor-box`. Version 0.1.2 reads the key from `BOX_API_KEY` and calls the old Box API. That API sends a `Sunset` date of 31 October 2026. See [Migrating from Box](/migrating-from-box).

## Set it up

You need Python 3.12 or later and a boat account. For the trial, see [Free trial](/free-trial).

1. Create an API key on the [API keys](/api-keys) tab of the dashboard, or run `boat api-key create harbor --preset ci`.

2. Install the adapter. It also installs Harbor (`harbor>=0.14.0`), `httpx` and `tenacity`:

   ```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
   pip install harbor-box
   ```

3. Give the key to the adapter. It reads `BOX_API_KEY`:

   ```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
   export BOX_API_KEY=boat_...
   ```

## Run a Harbor job on boat

Pass the adapter as the environment of `harbor run`. `-e` takes a custom environment as `module:Class`:

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
harbor run -p path/to/task -a claude-code -m anthropic/claude-sonnet-4-5 \
  -e harbor_box_environment:BoxEnvironment -n 4
```

| Flag | Meaning |
| - | - |
| `-p` | A local task or dataset directory |
| `-a`, `-m` | The Harbor agent and its model |
| `-e` | The environment: here the boat adapter |
| `-n` | Trials that run at the same time. Each trial is one sandbox, so keep `-n` under your [start limits](/limits) |

> [!WARNING]
>
> At the end of a trial, `harbor-box` 0.1.2 fails to delete its sandbox (the delete call has no confirmation header). The sandbox keeps running until its auto-stop, 24 hours by default. After each job, run `boat list` and delete the trial sandboxes with `boat delete <id> --yes`.

## Check your setup

This script creates one sandbox through the adapter, writes a file, runs a command and stops the sandbox. boat tested it with `harbor-box` 0.1.2 and Harbor 0.24.

```python title="hello_sandbox.py" theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import asyncio
import tempfile
from pathlib import Path

from harbor.models.task.config import EnvironmentConfig
from harbor.models.trial.paths import TrialPaths
from harbor_box_environment import BoxEnvironment


async def main() -> None:
    with tempfile.TemporaryDirectory() as raw:
        tmp = Path(raw)
        # Harbor needs an environment directory. Boat reads only the WORKDIR of the Dockerfile.
        env_dir = tmp / "environment"
        env_dir.mkdir()
        (env_dir / "Dockerfile").write_text("FROM ubuntu:24.04\nWORKDIR /workspace\n")
        trial_paths = TrialPaths(tmp / "trial")
        trial_paths.mkdir()

        env = BoxEnvironment(
            environment_dir=env_dir,
            environment_name="harbor-hello",
            session_id="hello-session",
            trial_paths=trial_paths,
            task_env_config=EnvironmentConfig(workdir="/workspace"),
            ttl_seconds=600,  # auto-stop 10 minutes after creation
        )

        await env.start(force_build=False)  # creates a sandbox and waits until it is ready
        try:
            await env.upload_file(__file__, "/workspace/hello_sandbox.py")
            result = await env.exec("echo 'hello from Boat' > notes.txt && cat notes.txt && uname -a")
            print("exit:", result.return_code)
            print(result.stdout)
        finally:
            await env.stop(delete=False)  # stop; delete=True fails in 0.1.2


if __name__ == "__main__":
    asyncio.run(main())
```

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
BOX_API_KEY=boat_... python hello_sandbox.py
```

The output shows `hello from Boat`, the `uname` line of the sandbox and `exit: 0`.

## What the adapter maps

| Harbor operation | What happens on boat |
| - | - |
| `start` | Creates a sandbox and waits until it is ready. |
| `stop` | Stops the sandbox. boat keeps its disk in a snapshot for 14 days. |
| `exec` | Runs a command in the sandbox. Optional: `cwd`, `env`, `user` and timeout. |
| `upload_file`, `download_file` | Copies files to and from the sandbox. Binary files go as base64. |
| `upload_dir`, `download_dir` | Copies directory trees. |
| `ensure_dirs` | Creates the work and mount directories. |
| `is_file`, `is_dir` | Checks paths in the sandbox. |

## Configuration

`BoxEnvironment(...)` takes the standard Harbor arguments (`environment_dir`, `environment_name`, `session_id`, `trial_paths`, `task_env_config`) and these options:

| Option | Default | Description |
| - | - | - |
| `api_key` | `BOX_API_KEY` | boat API key (`boat_...`). `harbor run` also needs `BOX_API_KEY` set. |
| `base_url` | the old Box API | API base URL. |
| `ttl_seconds` | `86400` (24 hours) | Auto-stop timer. `None` turns auto-stop off. |
| `no_env` | `True` | Creates [no-env sandboxes](#isolation). Set `False` to use your environment. |
| `request_timeout_seconds` | `60` | HTTP timeout for each request. |

## What the adapter does with your task

boat does not build Docker images. Each trial starts on the standard boat sandbox (Ubuntu with common toolchains). See [Base image and tools](/machines/tools).

| Task input | What the adapter does |
| - | - |
| Files in the environment directory | Uploads them to the working directory at start. |
| `Dockerfile` | Reads only the `WORKDIR` of the last stage. It does not run `RUN` or `COPY`. Install dependencies with a command (`await env.exec(...)`) or from your agent. |
| `docker_image` in `task.toml` | Refuses the task. |
| Environment variables | Sends them to the sandbox. |

To start many trials from one prepared state, prepare one sandbox, save a [saved snapshot](/snapshots/templates), and create each trial sandbox from it. See [Evals and RL environments](/evals).

## Isolation

The adapter creates **no-env** sandboxes by default. A trial gets none of your secrets, credentials or private repositories, and it cannot act on your account or on other sandboxes. To use your [environment](/environments), pass `no_env=False`.

## Not available

The adapter refuses these task settings with an error:

* A prebuilt Docker image (`docker_image`), Docker image builds and Compose.
* Network policies: no network, or allow-lists.
* GPUs, TPUs and Windows.

The adapter writes files as the sandbox user, not as root. A task that writes outside the work directory (for example `/solution` or `/tests`) fails.

## Resources

> [card] [PyPI package](https://pypi.org/project/harbor-box/)
>
> `harbor-box` on PyPI.

> [card] [Harbor: run a job](https://docs.harborframework.com/jobs/run-a-job)
>
> The `harbor run` flags.

> [card] [Evals and RL environments](/evals)
>
> Run many eval episodes on boat: saved snapshots, forks, limits and cost.

> [card] [API keys](/api-keys)
>
> Create the key that the adapter needs.
