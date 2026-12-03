<!-- Source: https://docs.boat.dev/long-running-tasks | fetched 2026-12-02 | verbatim copy -->

# Keep a sandbox running
Source: https://docs.boat.dev/long-running-tasks

Keep a sandbox running longer or 24/7, run long commands in the background, restart processes after resume or fork, and read past command output.

A sandbox stops by itself 1 hour after it starts or resumes. This is the default auto-stop timer. For work that runs longer, use the tools on these pages.

## What you can do

| You want | Use | Command |
| - | - | - |
| A sandbox that runs until you stop it | [Turn off auto-stop](/long-running-tasks/auto-stop#turn-off-auto-stop) | `boat extend <id> --no-auto-stop` |
| More time, with a deadline | [Extend with a deadline](/long-running-tasks/auto-stop#extend-with-a-deadline) | `boat extend <id> --hours 12` |
| An agent prompt that runs past the deadline | Nothing. While a prompt runs, boat moves the deadline forward by one auto-stop period | `boat prompt <id> "…"` |
| A command that runs longer than the 30-second default timeout, or a server | [Background commands](/long-running-tasks/background-commands) | `boat exec <id> --detach "<command>"` |
| The output of a past command, also on a stopped sandbox | [Command history and logs](/long-running-tasks/command-history) | `boat history <id>` |
| The processes in a sandbox | [List processes](/long-running-tasks/command-history#list-processes) | `boat ps <id>` |
| A process that comes back after stop, resume and fork | [Always-on services](/long-running-tasks/always-on-services) | `sudo systemctl enable --now <service>` |

> [!NOTE]
>
> On the free trial, you cannot turn off auto-stop, and auto-stop cannot be more than 2 hours. boat refuses the call with `trial_auto_stop_required`. Everything else on these pages works on the trial. Read [Free trial](/free-trial).

## What comes back after a resume

| Process | After a resume or fork |
| - | - |
| A systemd service that you enabled | Starts again by itself. |
| A process that you started by hand | Does not come back. Start it again. |
| A detached background command | Does not come back. |

## Learn more

> [card] [Auto-stop and keep alive](/long-running-tasks/auto-stop)
>
> Turn off auto-stop, read the deadline, and extend a sandbox.

> [card] [Background commands](/long-running-tasks/background-commands)
>
> Start a long command, read its output, attach to it, and stop it.

> [card] [Command history and logs](/long-running-tasks/command-history)
>
> Read the output of past commands and processes. List the processes.

> [card] [Always-on services, 24/7](/long-running-tasks/always-on-services)
>
> Make a process come back after stop, resume and fork.

## Related

* [Snapshots](/snapshots)
* [Environments](/environments)
* [SSH](/ssh-access)
* [Desktop streaming](/desktop-streaming)
* [Public URLs](/hosting)
