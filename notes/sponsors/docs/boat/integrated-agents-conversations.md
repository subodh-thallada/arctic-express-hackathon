<!-- Source: https://docs.boat.dev/integrated-agents/conversations | fetched 2026-12-02 | verbatim copy -->

# Conversations
Source: https://docs.boat.dev/integrated-agents/conversations

How the agent keeps its memory, runs many tasks at once, streams its events, survives a stop, and changes harness or model in a thread.

A **conversation** is a thread of prompts and responses with its own memory. The native session of the harness holds that memory.

* The first `boat prompt` on a sandbox starts a conversation.
* Every later prompt continues it.

You never have to handle the session id. But you can get it when you want it:

* Every prompt prints its conversation id: `conversation: <id>` under `queued:`.
* `--json` and the API response give it as `conversationId`.
* Every event carries one.

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat prompt "Now add tests"                              # this shell's current conversation
boat prompt --new "Look into the flaky CI job"           # a brand-new conversation
boat prompt --resume <id> "Continue where we left off"   # a specific one
boat conversations                                       # every conversation on the sandbox, with ids
```

## List conversations

`boat conversations` (`GET /sandboxes/{id}/conversations`) lists the conversations, newest first. Each row shows:

* the prompt count
* whether a turn is running
* the last harness and model
* a preview of the last prompt
* which one is the current conversation of the sandbox

Use it to get back the id of a thread that you started yesterday, or from another shell. Then pass that id to `--resume`.

## The current conversation is per shell

The current conversation is scoped to your shell, like the `current` sandbox id.

* `--new` makes the new conversation the current one for this shell.
* A bare `boat prompt` continues the current one.

So two shells, two people, or two machines can prompt the same sandbox. Each one keeps its own thread. They do not interfere.

## Parallel conversations

Conversations run at the same time. Each one has its own harness process and its own history:

```mermaid theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
%%{init: {"theme": "base", "fontFamily": "IBM Plex Mono", "themeVariables": {"fontFamily": "IBM Plex Mono", "fontSize": "14px", "primaryColor": "#F1F3F9", "primaryBorderColor": "#263FA9", "primaryTextColor": "#060606", "secondaryColor": "#E0E3F2", "tertiaryColor": "#FEFEFE", "lineColor": "#060606", "textColor": "#060606", "mainBkg": "#F1F3F9", "nodeBorder": "#263FA9", "clusterBkg": "#FEFEFE", "clusterBorder": "#C4C4C4", "edgeLabelBackground": "#FEFEFE", "actorBkg": "#F1F3F9", "actorBorder": "#263FA9", "actorTextColor": "#060606", "actorLineColor": "#9E9E9E", "signalColor": "#060606", "signalTextColor": "#060606", "labelBoxBkgColor": "#F1F3F9", "labelBoxBorderColor": "#263FA9", "noteBkgColor": "#E0E3F2", "noteBorderColor": "#E0E3F2", "noteTextColor": "#060606", "sectionBkgColor": "#F1F3F9", "altSectionBkgColor": "#FEFEFE", "taskBkgColor": "#263FA9", "taskBorderColor": "#263FA9", "taskTextColor": "#FEFEFE", "gridColor": "#E0E0E0"}, "flowchart": {"padding": 16, "nodeSpacing": 48, "rankSpacing": 48, "curve": "linear"}, "sequence": {"boxMargin": 16, "actorMargin": 48, "noteMargin": 16, "messageMargin": 32, "mirrorActors": false}, "state": {"padding": 16}, "gantt": {"barHeight": 24, "barGap": 8, "fontSize": 14, "sectionFontSize": 14}}}%%
gantt
  dateFormat  s
  axisFormat  %S s
  section A claude
  refactor billing        :a1, 0, 40
  add tests (waits for A) :a2, after a1, 25
  section B pi
  fix flaky test          :b1, 0, 30
  section C codex
  write the changelog     :c1, 5, 20
```

The rules are the rules you would write yourself:

* **One turn at a time per conversation.** A second prompt to the same conversation waits for the current turn, because it needs the context of that turn. Prompts to different conversations run at the same time.
* **A cap per sandbox** on turns that run at the same time. The cap depends on the memory of the sandbox:

  | Size | Turns at the same time |
  | - | - |
  | `small` | Fewer than `default` |
  | `default` (8 GB) | About two dozen |
  | `large` | More than `default` |

  Above the cap, prompts wait in a queue and start when turns finish. boat drops nothing. To set an exact number, set the `ASCII_MAX_PARALLEL_CONVERSATIONS` environment variable on the sandbox (the variable keeps an older internal name). Or change the size of the sandbox ([Sandbox sizes](/machines)).
* **List them** with `boat conversations`. Each row shows whether a turn runs in it. So you see the parallel work at a glance.
* **Events stream all conversations by default**, tagged with `conversationId`. To watch one, run `boat events --follow --convo <id>`. Read [Stream events](#stream-events).
* **Interrupt is scoped.** `boat interrupt --convo <id>` stops one turn. The others keep running. A bare `boat interrupt` stops everything on the sandbox. Files that the turn already changed stay on disk.
* **Steer is scoped too.** `boat steer --convo <id> "..."` changes one running turn without a stop. Read [Steer a running turn](/integrated-agents/steering).

## Agent lifecycle

A prompt moves through a small state machine. Watch it with `boat events` or `GET /prompts/{promptId}`:

```mermaid theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
%%{init: {"theme": "base", "fontFamily": "IBM Plex Mono", "themeVariables": {"fontFamily": "IBM Plex Mono", "fontSize": "14px", "primaryColor": "#F1F3F9", "primaryBorderColor": "#263FA9", "primaryTextColor": "#060606", "secondaryColor": "#E0E3F2", "tertiaryColor": "#FEFEFE", "lineColor": "#060606", "textColor": "#060606", "mainBkg": "#F1F3F9", "nodeBorder": "#263FA9", "clusterBkg": "#FEFEFE", "clusterBorder": "#C4C4C4", "edgeLabelBackground": "#FEFEFE", "actorBkg": "#F1F3F9", "actorBorder": "#263FA9", "actorTextColor": "#060606", "actorLineColor": "#9E9E9E", "signalColor": "#060606", "signalTextColor": "#060606", "labelBoxBkgColor": "#F1F3F9", "labelBoxBorderColor": "#263FA9", "noteBkgColor": "#E0E3F2", "noteBorderColor": "#E0E3F2", "noteTextColor": "#060606", "sectionBkgColor": "#F1F3F9", "altSectionBkgColor": "#FEFEFE", "taskBkgColor": "#263FA9", "taskBorderColor": "#263FA9", "taskTextColor": "#FEFEFE", "gridColor": "#E0E0E0"}, "flowchart": {"padding": 16, "nodeSpacing": 48, "rankSpacing": 48, "curve": "linear"}, "sequence": {"boxMargin": 16, "actorMargin": 48, "noteMargin": 16, "messageMargin": 32, "mirrorActors": false}, "state": {"padding": 16}, "gantt": {"barHeight": 24, "barGap": 8, "fontSize": 14, "sectionFontSize": 14}}}%%
stateDiagram-v2
  [*] --> queued: boat prompt
  queued --> running: conversation free and boat under its cap
  running --> running: boat steer (message joins this turn)
  running --> finished
  running --> interrupted: boat interrupt
  running --> failed: harness or credential error (reason in the event)
  finished --> [*]
  interrupted --> [*]
  failed --> [*]
```

A steer never makes a state of its own. The turn that was running is the turn that finishes. The work your message causes is part of that turn.

## Stream events

`GET /sandboxes/{id}/events/stream` sends the reply text while the model writes it, and each event when it happens. The response is one JSON object per line (`application/x-ndjson`). There is no webhook when a prompt finishes.

| You want | CLI | API or SDK |
| - | - | - |
| The reply of one prompt, as it is written | `boat prompt` | `streamPrompt` / `stream_prompt`, or the stream with `promptId` |
| All the work on a sandbox, live | `boat events <id> --follow --convo <conversationId>` | `streamEvents` / `stream_events`, or the stream |
| Only the end of a prompt | `boat prompt` exits when the turn ends | Poll `GET /sandboxes/{id}/prompts/{promptId}` until `done` is `true` |

```bash curl theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
curl -N "$BOAT_API_BASE/sandboxes/$BOAT_ID/events/stream?promptId=$PROMPT_ID" \
  -H "Authorization: Bearer $BOAT_API_KEY"
```

```typescript TypeScript theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import { streamPrompt } from '@boatdev/sdk';

for await (const chunk of streamPrompt(sandbox, sandboxId, 'Run the tests')) {
  if (chunk.type === 'text') process.stdout.write(chunk.text);
}
```

```python Python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
from boat_sdk import stream_prompt

for chunk in stream_prompt(sandbox, sandbox_id, "Run the tests"):
    if chunk["type"] == "text":
        print(chunk["text"], end="", flush=True)
```

The lines of the stream:

| Line `type` | Content |
| - | - |
| `text_delta` | New reply text: `text`, `messageId`, `conversationId`, `promptId`. `offset` is the number of characters of this `messageId` sent before. |
| `event` | One event, the same object as in `GET /events`, with its `cursor`. The line comes again when the event changes (a tool result arrives): replace the event that has the same `event.id`. |
| `heartbeat` | Sent after 15 seconds of silence. Ignore it. |
| `done` | Last line when you pass `promptId`: the prompt ended. `promptRun.status` is `finished`, `failed` or `interrupted`. |
| `reconnect` | Last line after 10 minutes. Connect again with its `cursor`. |
| `error` | Last line on a failure. |

Rules for your own client:

* Print each `text_delta` at once. When an `event` line has `streamedMessageIds`, its `data.content` is text that you already printed: do not print it again.
* An `event` line without `streamedMessageIds` has text that was not streamed. Print its `data.content`. This is the case for a sandbox that started before this stream existed.
* Without `cursor`, the stream starts now and sends no history. With the `cursor` of an event line, it first sends each later event.
* With `promptId` and no `cursor`, the stream sends the events of that prompt from its start. You do not lose a reply that was complete before you connected.
* `conversation` and `type` filter the stream as they filter `GET /events`. Text lines come only when `response` events pass the `type` filter.

The SDK helpers and the CLI apply these rules and reconnect for you.

### Poll instead

`GET /events` gives the same events without the live text. Read in ascending order and pass a cursor:

1. The first call has no cursor. It returns up to 100 events, oldest first.
2. The cursor is the base64url form (no padding) of `<timestamp>:<id>` of the last event that you read.
3. Each later call passes that cursor and returns only newer events. An empty list means that nothing new happened yet.

```bash curl theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
cursor=""
while true; do
  page=$(curl -sS "$BOAT_API_BASE/sandboxes/$BOAT_ID/events?sort=asc&conversation=$CONV_ID${cursor:+&cursor=$cursor}" \
    -H "Authorization: Bearer $BOAT_API_KEY")
  echo "$page" | jq -c '.events[]'
  last=$(echo "$page" | jq -r '.events[-1] | select(.) | "\(.timestamp):\(.id)"')
  [ -n "$last" ] && cursor=$(printf '%s' "$last" | base64 | tr '+/' '-_' | tr -d '=\n')
  sleep 1
done
```

What the events hold:

| Event | Field |
| - | - |
| Agent text | `data.content` on `response` events |
| Partial text that the agent still writes (`GET /events` only) | `data.is_streaming` is `true`. Prefer the stream: it sends this text as `text_delta` lines. |
| Tool calls and their results | `data.tools` on `response` events |
| Prompt state | `data.status` on `prompt` events |
| A steer | its own `steer` event |

When a sandbox has no new agent message for 7 days, boat deletes each tool result over 1 KB from its events, screenshots included. `content` then reads `[Output deleted after 7 days without activity]`. Prompts, agent text and tool calls stay. A resume does not bring the deleted results back.

## Conversations survive a stop

The sandbox lifecycle is under the prompt lifecycle. Conversations move with it:

```mermaid theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
%%{init: {"theme": "base", "fontFamily": "IBM Plex Mono", "themeVariables": {"fontFamily": "IBM Plex Mono", "fontSize": "14px", "primaryColor": "#F1F3F9", "primaryBorderColor": "#263FA9", "primaryTextColor": "#060606", "secondaryColor": "#E0E3F2", "tertiaryColor": "#FEFEFE", "lineColor": "#060606", "textColor": "#060606", "mainBkg": "#F1F3F9", "nodeBorder": "#263FA9", "clusterBkg": "#FEFEFE", "clusterBorder": "#C4C4C4", "edgeLabelBackground": "#FEFEFE", "actorBkg": "#F1F3F9", "actorBorder": "#263FA9", "actorTextColor": "#060606", "actorLineColor": "#9E9E9E", "signalColor": "#060606", "signalTextColor": "#060606", "labelBoxBkgColor": "#F1F3F9", "labelBoxBorderColor": "#263FA9", "noteBkgColor": "#E0E3F2", "noteBorderColor": "#E0E3F2", "noteTextColor": "#060606", "sectionBkgColor": "#F1F3F9", "altSectionBkgColor": "#FEFEFE", "taskBkgColor": "#263FA9", "taskBorderColor": "#263FA9", "taskTextColor": "#FEFEFE", "gridColor": "#E0E0E0"}, "flowchart": {"padding": 16, "nodeSpacing": 48, "rankSpacing": 48, "curve": "linear"}, "sequence": {"boxMargin": 16, "actorMargin": 48, "noteMargin": 16, "messageMargin": 32, "mirrorActors": false}, "state": {"padding": 16}, "gantt": {"barHeight": 24, "barGap": 8, "fontSize": 14, "sectionFontSize": 14}}}%%
flowchart TD
  N["boat new"] --> R["ready"]
  R --> P["prompt … prompt"]
  P --> S["boat stop<br/>disk snapshot incl. sessions"]
  S --> R2["boat resume / boat fork"]
  R2 --> P2["boat prompt --resume id<br/>same memory"]
```

* A stop takes a snapshot of the disk. The snapshot includes the history of every conversation and the native session files of the harness under `/home/user`.
* A resumed or forked sandbox gets them back. So `--resume <id>` continues with full memory.
* Conversations and every config file in [Customize the harness](/integrated-agents/customize) survive a stop.
* Processes that the harness started by hand do not survive a stop, the same as on any reboot. A dev server or a tunnel it started are examples.

## Switch harness or model in a conversation

Continue a conversation on a different harness. The new harness keeps the thread:

```mermaid theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
%%{init: {"theme": "base", "fontFamily": "IBM Plex Mono", "themeVariables": {"fontFamily": "IBM Plex Mono", "fontSize": "14px", "primaryColor": "#F1F3F9", "primaryBorderColor": "#263FA9", "primaryTextColor": "#060606", "secondaryColor": "#E0E3F2", "tertiaryColor": "#FEFEFE", "lineColor": "#060606", "textColor": "#060606", "mainBkg": "#F1F3F9", "nodeBorder": "#263FA9", "clusterBkg": "#FEFEFE", "clusterBorder": "#C4C4C4", "edgeLabelBackground": "#FEFEFE", "actorBkg": "#F1F3F9", "actorBorder": "#263FA9", "actorTextColor": "#060606", "actorLineColor": "#9E9E9E", "signalColor": "#060606", "signalTextColor": "#060606", "labelBoxBkgColor": "#F1F3F9", "labelBoxBorderColor": "#263FA9", "noteBkgColor": "#E0E3F2", "noteBorderColor": "#E0E3F2", "noteTextColor": "#060606", "sectionBkgColor": "#F1F3F9", "altSectionBkgColor": "#FEFEFE", "taskBkgColor": "#263FA9", "taskBorderColor": "#263FA9", "taskTextColor": "#FEFEFE", "gridColor": "#E0E0E0"}, "flowchart": {"padding": 16, "nodeSpacing": 48, "rankSpacing": 48, "curve": "linear"}, "sequence": {"boxMargin": 16, "actorMargin": 48, "noteMargin": 16, "messageMargin": 32, "mirrorActors": false}, "state": {"padding": 16}, "gantt": {"barHeight": 24, "barGap": 8, "fontSize": 14, "sectionFontSize": 14}}}%%
sequenceDiagram
  participant You
  participant Conv as Conversation A
  participant CC as Claude Code
  participant Pi as pi
  You->>Conv: prompt 1, prompt 2 (--provider claude)
  Conv->>CC: turns
  You->>Conv: --resume A --provider pi "take it from here"
  Conv->>Pi: full earlier transcript + new prompt
  Pi-->>You: continues with the whole context
```

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat prompt --resume <A> --provider pi --model claude-sonnet-5 "Take it from here"
```

boat freezes the transcript of the earlier harness into the conversation. Then it gives that transcript to the new harness. So the change is one flag, not a script that rebuilds the context.

To give your users a selector for harness and model, map it to `provider` and `model` on `POST /prompt`.
