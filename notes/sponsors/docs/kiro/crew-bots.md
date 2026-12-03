<!-- Source: https://kiro.dev/docs/crew/bots.md | fetched 2026-12-02 | verbatim copy -->

> ## Documentation Index
> Fetch the complete documentation index at: https://kiro.dev/llms.txt
> Use this file to discover all available pages before exploring further.

# Kiro bots

> Learn when to use a bot in Kiro Crew and how it takes ongoing ownership of goals, context, and delegated work.

Kiro bots are persistent agents in Kiro Crew. Each **bot** has its own threads, memory, and workspace. It can track ongoing goals, delegate tasks to workers, and follow up on progress over time.

## When to use a bot

Use a bot when you want an agent to **take ongoing ownership of a goal**, rather than just complete a single task.

A bot is designed for work that continues over time. It remembers your goals and preferences, tracks progress, and can proactively work toward your goals. You can check in, adjust priorities, or give new instructions without starting from scratch each time.

Here are some examples:

| Use case | Example goal | How a bot helps |
|---|---|---|
| **Contribute to an existing project** | Submit one high-quality PR to an open-source project each week. | Explores the repository, identifies contribution opportunities, works on changes, and tracks progress toward the weekly goal. |
| **Maintain a bug backlog** | Work through assigned critical and high-priority bugs. | Prioritizes issues, investigates root causes, proposes fixes, and keeps track of resolved and outstanding bugs. |
| **Improve CI reliability** | Reduce flaky tests and improve CI stability. | Investigates intermittent failures, identifies unreliable tests and timing dependencies, proposes fixes, and checks whether changes improve reliability. |
| **Monitor system and build health** | Keep nightly builds green and monitor application health. | Checks builds and system health regularly, investigates failures or anomalies, and alerts you when attention or a decision is needed. |

### Choose the right option

Not every task needs a bot. Choose based on how much ongoing context, autonomy, and follow-up your work requires.

| Option | When to use it |
|---|---|
| **Bot** | You have an ongoing goal and want an agent to take initiative, remember context, and track progress over time. |
| **Custom agent** | You want reusable instructions, tools, and skills for a specialized task or way of working. |
| **Regular chat session** | You want to ask questions or work through a task interactively. |
| **Scheduled job** | You want a predefined task to run at specific times. |
| **Subagent or workflow** | You want to delegate or automate specific tasks within a session. |

A custom agent defines a reusable configuration. A bot takes ongoing responsibility for goals, with its own memory, workspace, and optional check-ins.

**The key difference is ongoing ownership.** With a regular chat, you typically drive the work by giving instructions. With a bot, you establish a goal and collaborate with an agent that maintains context and can take initiative toward that goal.

## Get started

Start with the built-in bot. In a few steps, you can name it, give it a goal, approve milestones, and configure check-ins.

In Kiro Crew 0.10.0 or later, with **Settings → Developer → Feature Previews → Crewmates** on, your first visit to the **Crewmates** page opens Mate, a first bot that explains what bots do and asks what to call it. **New crewmate** opens as one card in a window over the chat, and each new bot gets a workspace of its own.

See [Set up a bot](https://kiro.dev/docs/crew/bots/quickstart.md).

## How bots work

A bot has one persistent conversation with you. Unlike a regular chat session, which you can start independently for each task, a bot keeps the same conversation and its own memory across interactions.

When you return to a bot, you pick up where you left off. You don't need to recreate its context or explain your goals again.

For longer tasks, your bot can delegate work to workers, which run in separate sessions and report their results back to the bot. The bot coordinates the work, maintains the overall context, and keeps you informed of progress.

Each bot also has its own memory and workspace, isolated from other bots. This allows you to create different bots for different goals without mixing their context.

A bot works with you through cards in its chat. It offers goals, milestones, check-ins, and reports as cards you confirm, and it keeps your draft when you edit, remove, or undo a goal. When a bot wants to change a setting or its own setup, it proposes the change as a card you accept, and nothing changes until you do. A bot can also update its own name and description from its chat, and when you ask where a control is, it points you to that control on your screen.

In short: Your bot maintains the ongoing relationship and goal, while worker sessions handle the individual tasks needed to make progress.

See [How bots work](https://kiro.dev/docs/crew/bots/how-bots-work.md) for details.

## Next steps

- [Set up a bot](https://kiro.dev/docs/crew/bots/quickstart.md): Set up your bot and start your first goal.
- [How bots work](https://kiro.dev/docs/crew/bots/how-bots-work.md): Understand the architecture and runtime behavior.
- [Manage bots](https://kiro.dev/docs/crew/bots/manage-bots.md): Create and configure bots, manage workers, and troubleshoot problems.
