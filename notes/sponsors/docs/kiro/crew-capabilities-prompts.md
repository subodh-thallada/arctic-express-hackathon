<!-- Source: https://kiro.dev/docs/crew/capabilities/prompts.md | fetched 2026-12-02 | verbatim copy -->

> ## Documentation Index
> Fetch the complete documentation index at: https://kiro.dev/llms.txt
> Use this file to discover all available pages before exploring further.

# Prompts

> Manage and customize the system prompts that shape agent behavior. Save, reuse, and switch prompts across sessions.

Prompts control how the agent behaves at a fundamental level — what personality it has, what rules it follows, how it responds. You can view, edit, and manage prompts from the dashboard.

## Managing prompts

### From the dashboard

Open **Agent Capabilities → Prompts**. You can:

- View the current system prompt for any agent
- Write and edit your own prompts inline
- Save prompts for reuse across sessions
- Switch between saved prompts

### From the filesystem

The default system prompt lives at `agents/prompt.md` in the project directory. Custom agents reference their own prompt file in their agent config JSON.

## What a system prompt controls

The system prompt is injected at the start of every session. It defines:

- **Identity** — who the agent is and how it introduces itself
- **Behavioral rules** — what it should and shouldn't do
- **Output format** — how it structures responses
- **Tool usage patterns** — when to use tools vs. respond directly
- **Domain expertise** — background knowledge relevant to the work

## Prompt vs. steering vs. skills

| | Prompt | Steering | Skills |
|---|---|---|---|
| **Scope** | Per-agent (fixed across all sessions using that agent) | Per-workspace | Global or per-trigger |
| **Loaded when** | Session start (always) | Session start (always, for the active workspace) | On-demand or always |
| **Editable from** | Agent Capabilities → Prompts | Agent Capabilities → Steering | Agent Capabilities → Skills |
| **Best for** | Core agent personality and rules | Project-specific conventions | Reusable workflows and domain knowledge |

Use prompts for permanent agent-level behavior. Use steering for project rules. Use skills for knowledge that's only relevant sometimes.

## Custom prompts per agent

Each agent config can reference a different prompt file:

```json
{
  "name": "reviewer",
  "prompt": "agents/reviewer-prompt.md",
  "model": "auto"
}
```

When you create a custom agent from the Agents panel, you can write its prompt inline or reference a file.

## Prompt length

Keep prompts focused. Very long prompts consume context budget that could be used for conversation history, memory, and skills. A good system prompt is typically 200–500 words — enough to establish behavior without crowding out working context.
