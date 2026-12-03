<!-- Source: https://kiro.dev/docs/cli.md | fetched 2026-12-02 | verbatim copy -->

> ## Documentation Index
> Fetch the complete documentation index at: https://kiro.dev/llms.txt
> Use this file to discover all available pages before exploring further.

# CLI

> Kiro CLI runs the Kiro agent in your terminal. Start a chat, choose an agent harness, automate with headless runs, connect an editor over ACP, and upgrade from CLI 2.x.

Kiro CLI runs the Kiro agent in your terminal. In Kiro CLI 3.0.0 or later, its default agent harness is V3, the same [unified agent harness](https://kiro.dev/docs/how-kiro-works.md) as the Kiro IDE and Kiro Web, so your Steering, custom agents, Hooks, permissions, and MCP servers apply here too. Install it, then pick the task you need below.

`curl -fsSL https://cli.kiro.dev/install | bash`

Start using Kiro CLI:

```bash
cd my-project
kiro-cli
```

Kiro CLI 3.0.0 or later is a single standalone `kiro-cli` binary: the desktop app and inline shell autocomplete are retired. If you installed the desktop app, see [Moving from the Kiro CLI desktop app](https://kiro.dev/docs/getting-started/installation.md#moving-from-the-kiro-cli-desktop-app).

## Start with what you need

  - [Start a chat](https://kiro.dev/docs/cli/chat.md) — Talk to Kiro in your terminal, reference files, add images, and queue follow-up messages.
  - [Choose an agent harness](https://kiro.dev/docs/cli/agent-harness.md) — See which harness a launch starts, pick V3 or V2 for one run or as your default, and get back to V2.
  - [Terminal UI](https://kiro.dev/docs/cli/terminal-ui.md) — Panels, themes, keyboard shortcuts, and the fullscreen and voice modes built into the terminal interface.
  - [Manage sessions](https://kiro.dev/docs/cli/chat/session-management.md) — Resume, search, and clean up local and cloud sessions, and branch a conversation with a tangent.
  - [Automate with headless runs](https://kiro.dev/docs/cli/headless.md) — Run prompts non-interactively in scripts and CI/CD pipelines.
  - [Connect an editor over ACP](https://kiro.dev/docs/cli/acp.md) — Use Kiro as the agent inside JetBrains IDEs, Zed, and other Agent Client Protocol clients.
  - [Fix a problem](https://kiro.dev/docs/cli/troubleshooting.md) — Match a symptom to the page that owns the fix.
  - [Upgrade from CLI 2.x](https://kiro.dev/docs/cli/v3.md) — Move your sessions, agent configs, permissions, Hooks, and ACP clients to V3, one checked step at a time.
  - [Code Intelligence](https://kiro.dev/docs/tools/code-intelligence.md) — Language-aware code understanding and navigation.

## Which harness runs

Which harness each launch type starts, the one-run and saved choices, and the way back to V2 are covered once in [Choose an agent harness](https://kiro.dev/docs/cli/agent-harness.md).

## Shared capabilities

Kiro CLI supports the capabilities below. Each linked page lists its availability by surface:

- [Specs](https://kiro.dev/docs/specs.md) — Define requirements, generate designs, and execute task plans
- [Workflows](https://kiro.dev/docs/workflows.md) — Run multi-step work in the background in a V3 session; turn it on with the `chat.enableWorkflows` setting
- [Steering](https://kiro.dev/docs/steering.md) — Guide Kiro with project-specific context and conventions
- [Hooks](https://kiro.dev/docs/hooks.md) — Automate actions before and after commands
- [MCP](https://kiro.dev/docs/mcp.md) — Connect external tools and data sources
- [Custom agents](https://kiro.dev/docs/custom-agents.md) — Build specialized agents for your workflows
- [Skills](https://kiro.dev/docs/skills.md) — Extend Kiro with reusable skill packages
- [Sub-agents](https://kiro.dev/docs/custom-agents/subagents.md) — Delegate focused work to agents that run in parallel
- [Models](https://kiro.dev/docs/models.md) — Configure which AI models to use
- [Permissions](https://kiro.dev/docs/permissions.md) — Manage capability-based access controls
- [Cloud sessions](https://kiro.dev/docs/cloud-sessions.md) — Keep a session running in a managed sandbox after you disconnect

## Use cases

The Kiro CLI is ideal for:

- **Interactive Development**: Chat with Kiro directly in your terminal for instant help
- **Headless Automation**: Run prompts non-interactively in CI/CD pipelines using [API key authentication](https://kiro.dev/docs/cli/headless.md)
- **Custom Automation**: Create specialized agents for your specific workflows
- **Team Standardization**: Use team-level best practices and preferences
- **External Integrations**: Connect tools and services through MCP servers
- **Editor Integration**: Bring the Kiro agent into other editors over ACP
- **Workflow Optimization**: Automate repetitive tasks with smart hooks
