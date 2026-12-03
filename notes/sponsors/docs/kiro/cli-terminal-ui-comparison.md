<!-- Source: https://kiro.dev/docs/cli/terminal-ui/comparison.md | fetched 2026-12-02 | verbatim copy -->

> ## Documentation Index
> Fetch the complete documentation index at: https://kiro.dev/llms.txt
> Use this file to discover all available pages before exploring further.

# Terminal UI vs classic

> Historical Kiro CLI 2.0 launch context on how the terminal UI differed from the retired Classic interface, for readers who remember Classic behavior.

This page records the Kiro CLI 2.0 launch, when the terminal UI and the Classic interface were both available. In Kiro CLI 3.0.0 or later, the Classic interface no longer runs for interactive chat, so there is nothing to choose between; keep this page for understanding what changed if you remember Classic behavior. For what happens to a launch that still selects Classic, see [If a launch still selects Classic](https://kiro.dev/docs/cli/agent-harness.md#if-a-launch-still-selects-classic). For the current interface, see [Terminal UI](https://kiro.dev/docs/cli/terminal-ui.md).

**ℹ️ Info:** The tables below describe the two interfaces when the terminal UI became the default in Kiro CLI 2.0. Items listed as not yet available in the terminal UI reflect the CLI 2.0 launch, not the current release; check the current [Terminal UI](https://kiro.dev/docs/cli/terminal-ui.md) and [slash commands](https://kiro.dev/docs/reference/slash-commands.md) pages for today's behavior.

## What the terminal UI added

At the Kiro CLI 2.0 launch, these capabilities were available only in the terminal UI.

| Feature | What it does |
|---------|-------------|
| Overlay panels | `/help`, `/context`, `/tools`, and more open as searchable, scrollable panels instead of inline text |
| Themes | 3 built-in themes (dark, light, safe) with `/theme` customization and auto-detection |
| Activity tray | `Ctrl+X` shows task progress and queued messages at a glance |
| Crew monitor | `Ctrl+G` visualizes subagent activity and spawned sessions in real time during multi-agent workflows |
| Message queuing | Type and edit your next message while the agent is still working |
| `/copy` | Copy the last response to clipboard (works over SSH) |
| `/spawn` | Run parallel agent sessions with a task |
| `/feedback` | Submit feedback directly (replaces `/issue`) |
| `/guide` | Switch to the Kiro guide agent for help and onboarding |
| `/transcript` | Open conversation transcript in `$PAGER` (`Ctrl+T`) |
| Rich tool rendering | 12+ specialized components with status icons, collapsible output, and syntax-highlighted diffs |
| Reverse history search | `Ctrl+R` to search through previous inputs |
| Kill ring and undo | Full Emacs-style editing with `Ctrl+W`/`K`/`U`/`Y` and `Ctrl+_` for undo |

## What changed

At the Kiro CLI 2.0 launch, these features worked differently in the two interfaces.

| Area | Classic | Terminal UI |
|------|---------|-------------|
| Shell tool output | Streams in real time | Buffered — appears after the command completes |
| Interactive commands | `rm -i`, `sudo`, `ssh` prompts work | Not supported — use non-interactive alternatives |
| `/help` | Launches a help agent for interactive Q&A | Opens a searchable command panel |
| Approval flow | y/n/t text menu | Notification bar with drill-in feedback |
| Multi-line input | `Alt+Enter`, `Ctrl+J`, backslash continuation | `Shift+Enter`, `Alt+Enter`, `Ctrl+J` (no backslash) |
| Prompt indicators | Profile, context % | Agent chip, model chip, context %, git branch, cwd |
| Notifications | System notifications | System notifications + in-app notification bar |

## What the terminal UI did not have at the CLI 2.0 launch

At the Kiro CLI 2.0 launch, a few Classic features had no terminal UI equivalent. Several have since arrived; `/tangent`, for example, is covered under [Tangent](https://kiro.dev/docs/cli/chat/tangent.md).

| Feature | Workaround |
|---------|------------|
| `/changelog` | Check release notes on the Kiro website |
| `/logdump` | Use `kiro-cli` outside chat for log management |
| `/experiment` | Knowledge and Tasks are always on. Other experiments are being re-evaluated |
| `/settings` in chat | Use `kiro-cli settings` from your shell |
| Vi edit mode | Not yet available — the terminal UI uses Emacs keybindings |
| External diff tools | The built-in diff viewer is used for all diffs |
| `/tangent` | Not yet available in the terminal UI |
| Inline hints and tips | Not yet available |

## Classic in Kiro CLI 3.0.0 or later

A launch that still selects Classic does not start it; see [If a launch still selects Classic](https://kiro.dev/docs/cli/agent-harness.md#if-a-launch-still-selects-classic) for the prompt and platform fallback.
