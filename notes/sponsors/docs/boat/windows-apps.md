<!-- Source: https://docs.boat.dev/windows-apps | fetched 2026-12-02 | verbatim copy -->

# Windows apps
Source: https://docs.boat.dev/windows-apps

Run Windows-only desktop software in a sandbox with Wine, let an agent drive it, and reuse the set-up sandbox as a saved snapshot.

A sandbox runs Windows programs on its Linux desktop through [Wine](https://www.winehq.org).

* The programs open as normal windows on the [desktop stream](/desktop-streaming). You can watch them.
* The agents of the sandbox can click, type and read them with the built-in [`computer` tools](/integrated-agents/computer-use).
* You install once. Then you save the sandbox as a [saved snapshot](/snapshots/templates) and start new sandboxes from it.

## Main task

1. [Install Wine](/windows-apps/install-wine) in the sandbox. It takes about 5 minutes.
2. [Install and start the app](/windows-apps/run-apps). Every GUI command needs `DISPLAY=:0`. Check the [tested apps](/windows-apps/tested-apps) first.
3. [Give a prompt to an agent](/windows-apps/agents-and-forks#let-an-agent-drive-it) that uses the app.
4. [Save a saved snapshot and start a sandbox from it](/windows-apps/agents-and-forks#set-up-once-start-many-times) for each task.

If something fails, read [Windows apps troubleshooting](/windows-apps/troubleshooting).

## Learn more

> [card] [Tested apps](/windows-apps/tested-apps)
>
> The apps that run, the extra steps they need, and the apps that do not run.

> [card] [Install Wine](/windows-apps/install-wine)
>
> The install script, and what each part of it does.

> [card] [Run an app](/windows-apps/run-apps)
>
> Install and start an app. Recipes for Steam, Paint.NET, Sysinternals and Direct3D games.

> [card] [Agents and forks](/windows-apps/agents-and-forks)
>
> Let an agent drive the app. Set up once, then start many sandboxes from a saved snapshot.

> [card] [Windows apps troubleshooting](/windows-apps/troubleshooting)
>
> Common errors and their fixes. Licence rules.

## Related

* [Desktop streaming](/desktop-streaming)
* [Computer use](/integrated-agents/computer-use)
* [Saved snapshots](/snapshots/templates)
* [Long-running tasks](/long-running-tasks)
