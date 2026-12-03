<!-- Source: https://docs.boat.dev/integrated-agents/steering | fetched 2026-12-02 | verbatim copy -->

# Steer a running turn
Source: https://docs.boat.dev/integrated-agents/steering

Send a new message to an agent while it works, or interrupt it. The agent uses a steer and keeps what it was doing.

You have three options while a turn runs:

| Command | API | What happens to the running turn |
| - | - | - |
| `boat prompt` | [`POST /prompt`](/api/reference/agent/prompt-sandbox-agent) | The new prompt waits until the turn finishes |
| `boat interrupt` | [`POST /interrupt`](/api/reference/agent/interrupt-running-agent-work) | The turn stops. Files that it already changed stay. The conversation keeps its memory |
| **`boat steer`** | [`POST /steer`](/api/reference/agent/steer-a-running-turn) | The turn gets your new message. The agent uses it and keeps all it was doing |

Use `boat steer` to change the task. Use `boat interrupt` only to stop the work.

`boat steer` is the same as typing into a coding agent while it works.

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat prompt "Refactor billing and run the full test suite"
boat steer "Skip the integration tests, the unit tests are enough"
boat steer --convo <id> "Also update the changelog when you are done"
```

If you omit `--convo`, `boat steer` steers the conversation that this shell prompted last. A bare `boat prompt` continues the same conversation.

```mermaid theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
%%{init: {"theme": "base", "fontFamily": "IBM Plex Mono", "themeVariables": {"fontFamily": "IBM Plex Mono", "fontSize": "14px", "primaryColor": "#F1F3F9", "primaryBorderColor": "#263FA9", "primaryTextColor": "#060606", "secondaryColor": "#E0E3F2", "tertiaryColor": "#FEFEFE", "lineColor": "#060606", "textColor": "#060606", "mainBkg": "#F1F3F9", "nodeBorder": "#263FA9", "clusterBkg": "#FEFEFE", "clusterBorder": "#C4C4C4", "edgeLabelBackground": "#FEFEFE", "actorBkg": "#F1F3F9", "actorBorder": "#263FA9", "actorTextColor": "#060606", "actorLineColor": "#9E9E9E", "signalColor": "#060606", "signalTextColor": "#060606", "labelBoxBkgColor": "#F1F3F9", "labelBoxBorderColor": "#263FA9", "noteBkgColor": "#E0E3F2", "noteBorderColor": "#E0E3F2", "noteTextColor": "#060606", "sectionBkgColor": "#F1F3F9", "altSectionBkgColor": "#FEFEFE", "taskBkgColor": "#263FA9", "taskBorderColor": "#263FA9", "taskTextColor": "#FEFEFE", "gridColor": "#E0E0E0"}, "flowchart": {"padding": 16, "nodeSpacing": 48, "rankSpacing": 48, "curve": "linear"}, "sequence": {"boxMargin": 16, "actorMargin": 48, "noteMargin": 16, "messageMargin": 32, "mirrorActors": false}, "state": {"padding": 16}, "gantt": {"barHeight": 24, "barGap": 8, "fontSize": 14, "sectionFontSize": 14}}}%%
sequenceDiagram
  participant You
  participant Turn as The running turn
  You->>Turn: boat prompt "refactor billing, run the tests"
  Note over Turn: working, tests running
  You->>Turn: boat steer "skip the integration tests"
  Note over Turn: still the same turn, now with your instruction
  Turn-->>You: finishes the whole thing
```

## How each harness gets the message

Four of the seven harnesses accept a message during a turn natively. Nothing stops.

OpenCode, Kimi Code and Mistral Vibe have no such feature. Their protocol has "prompt" and "cancel", and nothing between them. For these harnesses, boat uses a fallback automatically.

| Harness | Delivery | Turn interrupted? |
| - | - | - |
| Claude Code | Native. The message goes into the turn when the harness takes it in. If it does not, boat runs it right after, as its own turn on the same session. | No |
| Codex | Native. `turn/steer` adds your message to the turn in progress. | No |
| pi | Native. The message goes in at the next model call of the turn. This is usually right after the tool in progress finishes. | No |
| Prime Agent | Native. Same as pi. | No |
| OpenCode | Fallback. boat stops the turn. It then starts a new turn at once on the **same** conversation, with "Continue what you were doing" plus your instruction. | Yes, and it continues by itself |
| Kimi Code | Fallback. Same as OpenCode. | Yes, and it continues by itself |
| Mistral Vibe | Fallback. Same as OpenCode. | Yes, and it continues by itself |

## boat makes sure the agent acts on a steer

A harness can accept a message and then do nothing with it. So boat does not trust the harness. boat does these things:

* Where the harness has its own steering queue, boat watches it.
* boat waits for that queue to empty before it marks the turn finished.
* Where boat cannot see the delivery, it runs your instruction as its own turn when the turn ends.

So when `boat steer` returns and the turn later reports `finished`, the agent did the instruction. It did not only receive it.

## Steer modes

The API response and the event both carry `native`. The event also carries the exact `mode`. It is one of `native`, `native-continued`, `fallback`, or `late`.

**`native-continued`** is the honest middle case. The harness accepted the message, but its turn ended without acting on it. So boat ran it at once as its own turn on the same session. Nothing was interrupted and nothing was forgotten. The instruction only runs one turn boundary later.

The `fallback` path also keeps the harness session and all its memory. So nothing is forgotten. The cost is the one tool call that was in progress. The agent can redo a small part of the work it had just started.

## A steer in the event stream

A steer is its own event in the stream. It is never a queued prompt:

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat events --convo <id>
```

```text theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
you [prompt]: Refactor billing and run the full test suite
you [steer]: Skip the integration tests, the unit tests are enough
...
```

## Steer with no running turn

If the conversation has no turn in progress, boat refuses the steer with `no_running_turn` (409). This is on purpose. You asked to change a running turn. A new queued turn would be a surprise. To start a new turn, use `boat prompt`.
