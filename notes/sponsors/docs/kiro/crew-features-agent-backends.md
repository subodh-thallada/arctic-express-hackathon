<!-- Source: https://kiro.dev/docs/crew/features/agent-backends.md | fetched 2026-12-02 | verbatim copy -->

> ## Documentation Index
> Fetch the complete documentation index at: https://kiro.dev/llms.txt
> Use this file to discover all available pages before exploring further.

# Agent backends

> Choose the harness that runs new Crew sessions, including Kiro CLI, Kiro Agent, Claude Code, Codex, OpenCode, Pi, goose, and DeepSeek Harness.

Agent backends let you choose which harness runs a new session. In Kiro Crew 0.10.0 or later, the selector is **Settings → Agent Harness**, and it needs no Developer Mode. Backends other than Kiro CLI are marked Experimental.

## Choose a backend

1. Open **Settings → Agent Harness**.
2. Review the capability card and installation status for the backend you want.
3. Select it, then start a new session.

The selector names any missing component and shows the matching installation command. A running session keeps the backend it started with.

## Available backends

| Backend | What to know |
|---|---|
| **Kiro CLI** | Default backend with the fullest Crew integration and live MCP configuration updates |
| **Claude Code** | Runs through Claude's agent adapter and receives Crew MCP servers per session |
| **Kiro Agent** | In Kiro Crew 0.10.0 or later, **Settings → Agent Harness → Use the built-in KAS engine**, off by default, installs and runs the Kiro Agent build the release was tested with, with no separate Kiro CLI install; it signs in with your Kiro account, and the switch takes effect when Kiro Crew restarts |
| **Codex** | Uses the Codex adapter, requires Crew's sandbox, and supports compaction |
| **OpenCode** | Uses the `opencode` binary, receives Crew MCP servers, and supports compaction |
| **Pi** | Requires both `pi` and `pi-acp`; does not receive Kiro Crew MCP tools |
| **goose** | Uses the `goose` binary and receives Crew MCP servers after its permission mode is verified |
| **MiMo Code** | In Kiro Crew 0.13.0 or later, uses the `mimo` binary, runs inside Crew's sandbox, and has its approval routing verified before the first prompt |
| **DeepSeek Harness** | Runs `dsh --profile acp`; install `dsh` on the Gateway host and map provider keys from **Settings → Secrets** through `agent.deepseek_env` |

## Capability differences

Crew checks the permission path a backend exposes before the first prompt. The capability card in **Settings → Agent Harness** is the current source for model, reasoning, compaction, steering, MCP, and session-resume support.

Two constraints are especially important:

- **Pi has no Crew MCP surface.** Pi can run its own tools, but `pi-acp` does not forward the MCP server array. Choose another backend when the session needs Crew memory, scheduling, subagent, or other MCP tools. `kirocrew doctor` reports this condition.
- **OpenCode applies server-level filtering.** If any tool from one Crew MCP server is disabled, Crew withholds that whole server from the OpenCode session rather than presenting a partial tool set.

Compaction is supported on both Codex and OpenCode sessions. Monitor controls, project changes, follow-up cards, and conversation reset work across all backends, subject to what the capability card reports for the selected harness.

## Security notes

- A tool pre-approved in Claude Code's own settings can bypass Crew's approval flow, so Crew's deny and audit layers do not observe that call.
- Codex refuses to start while `agent.sandbox` is `off`.
- Crew verifies the required permission mode or gate for OpenCode, Pi, and goose before allowing the first prompt.

Review [Security](https://kiro.dev/docs/crew/security.md) before changing backends when your workflow depends on a specific approval or audit boundary.
