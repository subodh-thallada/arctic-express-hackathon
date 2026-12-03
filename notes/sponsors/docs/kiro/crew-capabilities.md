<!-- Source: https://kiro.dev/docs/crew/capabilities.md | fetched 2026-12-02 | verbatim copy -->

> ## Documentation Index
> Fetch the complete documentation index at: https://kiro.dev/llms.txt
> Use this file to discover all available pages before exploring further.

# Agent Capabilities

> Configure what the agent can do — custom agents, templates, MCP integrations, skills, steering, hooks, and prompts.

Agent Capabilities is where you customize how Crew's agent behaves. From the dashboard, open **Agent Capabilities** in the sidebar to manage agents, templates, integrations, skills, steering files, hooks, and prompts.

  - [Agents](https://kiro.dev/docs/crew/capabilities/agents.md) — Create and manage agent configurations, including model, prompt, tools, MCP servers, and Crew member avatars (Preview).
  - [Agent Templates](https://kiro.dev/docs/crew/capabilities/agent-templates.md) — Prebuilt agent configurations you can start from and customize.
  - [Integrations (MCP)](https://kiro.dev/docs/crew/capabilities/mcp-tools.md) — Add external tools and services through Model Context Protocol servers.
  - [Skills](https://kiro.dev/docs/crew/capabilities/skills.md) — On-demand knowledge files that teach the agent workflows and domain expertise.
  - [Steering](https://kiro.dev/docs/crew/capabilities/steering.md) — Workspace-level rules that every session inherits automatically.
  - [Hooks](https://kiro.dev/docs/crew/capabilities/hooks.md) — Automate reactions to events — run scripts or inject context on triggers.
  - [Prompts](https://kiro.dev/docs/crew/capabilities/prompts.md) — Manage and customize the system prompts that shape agent behavior.

## Kiro Powers

In Kiro Crew 0.13.0 or later, **Customize → Kiro Powers** lists the Powers and Agent Plugins that Kiro installed under `~/.kiro/powers`. Kiro Crew only lists them: none of their skills or MCP servers reach your sessions yet. Each row says why it is not loaded, for example that it is a legacy `POWER.md` Power, that its folder has no `plugin.json`, or that it is a valid Agent Plugin that Kiro Crew does not load yet.
