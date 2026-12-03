<!-- Source: https://kiro.dev/docs/crew/features/workflows.md | fetched 2026-12-02 | verbatim copy -->

> ## Documentation Index
> Fetch the complete documentation index at: https://kiro.dev/llms.txt
> Use this file to discover all available pages before exploring further.

# Workflows

> Orchestrate agents across sessions with the built-in conductor, a versioned global workflow library, and cross-session message delivery.

Some work is too structured for one agent turn and too branching for a single [Task Runner](https://kiro.dev/docs/crew/features/task-runner.md) spec. A workflow is an authored Python script that orchestrates many agents through explicit stages, running them in parallel, chaining their output, and checking results before moving on.

You rarely write one by hand: describe the goal in plain English and the agent usually authors the script for you.

## When to use a workflow

Reach for a workflow when the shape of the work matters as much as the work itself:

| Pattern | What it does | Example |
|---|---|---|
| **Fan-out** | Run the same step across many inputs in parallel | Review every changed file in a PR at once |
| **Pipeline** | Feed one stage's output into the next | Draft → critique → rewrite → format |
| **Judge-and-verify** | Produce a result, then have a separate agent check it | Generate a fix, then validate it against the spec |

For a single autonomous run from a spec, use the [Task Runner](https://kiro.dev/docs/crew/features/task-runner.md). For ad-hoc parallelism inside a conversation, use [Subagents](https://kiro.dev/docs/crew/features/subagents.md). Workflows are for when you need repeatable structure across many agents.

## Get a workflow written for you

The fastest way to a workflow is to describe the outcome and let the agent write the script:

> "Write a workflow that takes every markdown file in `docs/`, has one agent summarize each in parallel, then a second agent merges the summaries into a single index."

The agent produces a Python script that composes the stages. Read it, adjust it, and run it. Because it's plain Python, you can version it, share it, and re-run it whenever the inputs change.

## Cross-session message delivery

`session_send` delivers a message into another session as its next turn. A coordinator agent can direct peer sessions instead of only opening, reading, or stopping them. This is the primitive underlying the conductor and any cross-session orchestration pattern you build yourself.

## The built-in conductor

The conductor agent handles goals too large for a single session:

1. It decomposes the goal into discrete work items
2. It starts a session for each item
3. It checks acceptance criteria for each completed session
4. It decides the next round based on results: sending follow-ups, retrying, or finishing

The conductor runs on a monitoring loop that survives tab closes and turn caps, so a long multi-session plan keeps going while you're away.

Invoke the conductor from any session by describing a goal that naturally splits into parallel work streams.

## Global workflow library

Promote a session's workflow definition into the global library for reuse across sessions:

- **Manage** versions and lineage from **Agent Capabilities → Workflows**
- **Invoke** a saved definition with `/workflow <name>` in any session
- Task Runner plans share the same library, so a plan you've used before is available as a named workflow

In Kiro Crew 0.13.0 or later, **Customize → Workflows** adds **Remove from library**, which stops the workflow's `/workflow` command while its past runs keep working. An agent step in a workflow script can pick the harness it runs on.

Workflows in the library are versioned. You can view revision history and roll back to an earlier version.

## Longer-running work

A chat turn can run for up to four hours. For work that runs longer, use a monitor loop or Task Runner so Crew can continue between turns. See [Configuration](https://kiro.dev/docs/crew/configuration.md) for the timeout settings.

## Agent-controlled monitor loops

An agent can start, revise, inspect, and stop a monitor loop bound to its own session. Plain timer loops (`monitor_start`) work from dashboard chat, Slack, Discord, and Webex. The goal chip shows the active cadence and budget so a loop that is waiting does not look like an ordinary running turn.

### Screen quiet checks before they wake the session

A loop can carry two short rules: what should wake the session and what should remain quiet. A quiet verdict writes a small notice into the chat and spends no model turn. A loop armed with `gate=false` is never screened because it is meant to act while its subject is quiet.

When a loop supplies no rules, open **Quiet check-ins: wake or skip** under **Settings → Developer → Feature Previews → Decisions (Jev)**. Enable **Also send what a watching loop has found so Jev can skip a turn** to let the configured judge inspect watched session text and typed pull request facts. Without that consent, the loop runs as a plain timer.

The operator ceiling `monitoring.max_runtime_secs` defaults to seven days and can be raised to thirty days. Raising it does not extend a deadline already set on a running loop.

### Structured pull request watches

Use `monitor_watch` when the goal is to reach a review-ready pull request. Provider probes run without an agent turn while nothing actionable changes, then wake the owning session with a bounded summary. Reviews and comments that request a change or ask a question count as actionable, not only failed checks. A merged or closed pull request ends the watch.

| Pull request host | Requirement |
|---|---|
| GitHub | Authenticated `gh` |
| GitLab.com or an allowlisted self-managed GitLab host | Authenticated `glab` |
| Azure DevOps Services | `az` with the azure-devops extension, plus `az login` or `AZURE_DEVOPS_EXT_PAT` |
| Bitbucket Cloud | Public access, or `BITBUCKET_EMAIL` and `BITBUCKET_API_TOKEN` for a private pull request |

Paste the canonical pull request URL into **Watch a pull request**. Azure DevOps Server and Bitbucket Data Center are not supported. Azure DevOps and private Bitbucket watches must be started from a dashboard conversation because they rely on owner-scoped credentials.

`monitor_watch` is available from dashboard, Slack, and Discord sessions. Webex sessions can arm a plain timer loop with `monitor_start` but not a structured pull request watch, because structured wake delivery has no Webex route.

Use `monitor_stop` to end a structured watch; `monitor_inspect` reads its current state. Both `monitor_stop` and `monitor_inspect` work across pull request watches, workflow watches, and plain timer loops from `monitor_start`.

In Kiro Crew 0.13.0 or later, a GitLab merge request or Bitbucket pull request watch also wakes its session when review comments change, as a GitHub watch already did. A pull request watch the agent starts with `wake_on_terminal` wakes once when the pull request merges or closes.

A structured watch retires when its subject reaches a terminal state or its budget is exhausted. The interrupt controller can also turn an eligible polling cron into a wake-on-change interrupt, so quiet intervals do not spend agent turns.

## Durable workflow calls

Accepted workflow agent calls use the same durable task queue as subagents and Task Runner steps. Queued calls survive a Gateway restart and resume scheduling after startup. Workflow run state and completed agent results remain available from the Workflows surface.

## How it relates to subagents

Under the hood, a workflow coordinates the same background agents you can spawn yourself. Each stage can fan out to [subagents](https://kiro.dev/docs/crew/features/subagents.md), wait for their results, and pass a synthesized output to the next stage. The workflow script owns the structure: which stages run, in what order, and what "done" means. Each agent does the work.

## The Workflows app

The bundled **Workflows** app provides a dashboard surface to author, validate, and watch workflow runs. It ships disabled and hidden from the main app catalog by default.

Enable it from the CLI:

```bash
kirocrew app enable workflows
```

Once enabled, the app appears in the sidebar at `/workflows` and lets you validate a workflow script against the sandboxed API before anything runs, then watch each phase and per-agent event as the run progresses. Runnable examples are included to start from.

## Related

- [Subagents](https://kiro.dev/docs/crew/features/subagents.md): parallel background agents a workflow coordinates
- [Task Runner](https://kiro.dev/docs/crew/features/task-runner.md): single-spec autonomous execution with checkpoints and self-review
