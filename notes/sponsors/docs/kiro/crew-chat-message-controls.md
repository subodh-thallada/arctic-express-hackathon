<!-- Source: https://kiro.dev/docs/crew/chat/message-controls.md | fetched 2026-12-02 | verbatim copy -->

> ## Documentation Index
> Fetch the complete documentation index at: https://kiro.dev/llms.txt
> Use this file to discover all available pages before exploring further.

# Message controls

> Stop a turn with Escape, step between prompts with Alt+Up and Alt+Down, copy a reply as rich text or Markdown, set a turn time limit, edit and regenerate messages, fork a session, and act on tool calls.

Chat isn't a one-way stream — every message and every reply has controls attached. Once you know them, you can iterate on complex prompts without starting over.

## Send

The basics:

- **Enter**: send the message
- **Shift+Enter**: add a line break
- **Cmd+Shift+Enter** (macOS) / **Ctrl+Shift+Enter** (Windows and Linux): run the [prompt optimizer](https://kiro.dev/docs/crew/chat/prompt-optimizer.md)
- **`@filename`**: search and attach from the active project
- **`./path` or `../path`**: browse and attach from that directory
- **Cmd+Up** (macOS) / **Ctrl+Up**, with the composer empty: edit your last message
- **Tab** / **Shift+Tab** on a list line: indent or outdent it
- **Escape**, with the composer focused while a turn runs: stop the turn; see [Interrupt](#interrupt)
- **`! <command>`**: review and run a shell command in the project terminal; see [Chat](https://kiro.dev/docs/crew/chat.md#run-a-shell-command-from-the-composer)

## Move between prompts

With focus outside a text field, **Alt+Up** and **Alt+Down** step through the open chat's prompts, landing each one where a click on the pinned-prompt banner lands it. The landed prompt flashes briefly. The same two keys are listed under **Chat Navigation** in the shortcuts help.

## Copy a reply

The hover toolbar on an agent reply has **Copy as Markdown**, which keeps the `**` and `#` symbols for Markdown editors and chat apps. Right-click the reply for two choices:

- **Copy as rich text** keeps headings, lists and tables intact when pasted into email or a document such as Outlook or Word
- **Copy as Markdown** copies the source text

**Copy text** on the same menu copies the plain text. For tables, see [Reply tables](#reply-tables).

When a reply names a file, an **Open file** chip appears under it; selecting the chip opens that file in the viewer.

## Quote a message

Hover a message and choose **Quote**, or right-click it and choose **Quote message**, to carry the whole message into your next send. A quote card appears in the composer. After you send, the card in the transcript jumps back to the original message when selected.

One quote is staged at a time. Quoting another message replaces it, and switching to another session drops it.

## Steer or Queue while a turn is running

When the agent is working, the send button splits:

- **Steer** delivers your message to the current turn
- **Queue** stores it for the next turn

The selection is remembered per session and shared with that session's Side Chat. With Enter configured to send, Cmd+Enter on macOS or Ctrl+Enter elsewhere performs the opposite action once. If a steer cannot reach an active turn, Kiro Crew demotes it to a visible queue card instead of dropping it.

## Interrupt

While the agent is working, click **Stop** or press **Escape** with the composer focused. Both run the same stop protocol: the first press asks the turn to finish cleanly, and a second deliberate press a moment later force-kills it. Escape stops the turn only when nothing else owns the key: a picker, dictation, an approval card, a dialog or a voice read-back takes it first, and with no turn running Escape does what it did before.

Any partial response and completed tool calls are preserved; the next queued message runs next. A model picked while a reply streams takes effect at the turn boundary, and **Optimize prompt** works while a turn runs.

In Slack, the `!stop` command does the same.

## Turn time limit

Every turn runs under a wall-clock ceiling. **Settings → Chat → Advanced → Turn Time Limit (seconds)** sets it for all sessions: the default is `14400` (4 hours), the accepted range is `300` to `86400` (24 hours), and it cannot be turned off. The `agent.chat_turn_timeout_secs` key in `config.json` holds the same value.

When a turn hits the limit, it ends with a card that names the limit. The card's **Change turn time limit** control, and **Turn time limit** in the session menu, give one session a limit of its own: pick one of `30m`, `1h`, `2h`, `4h`, `8h`, `12h` or `24h`, or **Same as all sessions** to follow the global setting again. A session limit applies from the next turn.

For work that spans many hours or days, prefer a [heartbeat](https://kiro.dev/docs/crew/features/cron.md#heartbeats--reactive-monitoring): each cycle ends its turn, and the loop survives a restart, which one long turn cannot.

## Edit and resend

Hover any user message and click **Edit**. The message becomes editable in place.

- Changing the text and pressing Enter replays the conversation from that point — everything after is discarded and regenerated
- Cancelling leaves the conversation untouched
- The original text is kept in local history so you can compare drafts

Use this to iterate on a prompt: send a first attempt, see how the agent responded, edit and refine.

## Regenerate

Hover the last agent response and click **⟳ Regenerate** to retry the turn.

Regenerated replies are stored as **variants** on the same message. Use the ◀ ▶ arrows on the reply to flip between attempts.

- Variants share the same input message
- Only the currently-displayed variant is part of the conversation the agent sees
- Deleting a variant deletes it from the local history

Combine with **model selection** to compare responses across models: switch model, regenerate, flip variants.

## Reply tables

Hover a table in an agent reply to show its actions. In Kiro Crew 0.13.0 or later, the **Widen** choice applies to every table in chat and is kept across reloads. **Widen** spreads the table into the pane's spare width; the same control reads **Narrow** while the table is widened. Drag the edge of a header cell to resize that column. The copy-as-Markdown and copy-as-CSV actions sit beside it.

## Hand a Side Chat answer to the main chat

When a [Side Chat](https://kiro.dev/docs/crew/chat.md#side-chat) answer is complete, choose **Add to main chat** to place the answer in the main composer. Nothing is sent until you send it, so you can edit it first. If a side turn stops responding, stop it from the Side Chat.

## Fork

Fork clones the current session into a new tab.

- **Fork with full context** — the new tab starts from the current state with the entire conversation carried over
- **Fork tail-only** — only the recent messages are carried over (useful when you want the context of the last exchange but not the whole thread)

With **Settings → Chat → Tail-only Fork** on, a reply's **More** menu also offers **Fork with later messages only** and **Fork with earlier messages**, so the split point is the message you choose rather than the end of the conversation.

The forked tab is fully independent from that point — messages sent in one don't reach the other.

## Undo / redo tool calls

When a tool call completes, its result appears in the timeline. Hover the tool call:

- **↶ Undo** — for file writes and other reversible operations, restore the pre-tool state
- **↷ Redo** — reapply an undone operation
- **Copy result** — copy the tool output to the clipboard

Some tool categories aren't undoable (`execute_bash`, network calls). Those show a disabled undo button.

Tool call rows open collapsed. **Settings → Chat → Transcript → Tool calls start expanded** opens them with their input and output showing; a row you open or close by hand keeps your choice either way.

## Approve / reject tool calls

When approval is required (interactive mode, not auto or trusted):

- **Approve** — run the tool call
- **Reject** — refuse the tool call; the agent sees the rejection and can try a different approach
- **Trust this command** — session-scoped auto-approval for this exact tool + args
- **Trust this tool** — session-scoped auto-approval for the tool with any args
- **Yolo** — global auto-approval for a configurable duration (6 hours by default)

More on trust levels in [Security](https://kiro.dev/docs/crew/security.md).

## Question cards

Some tool calls — specifically `AskUserQuestion` — render as structured option cards rather than free-text responses. Click a card to answer; your choice is fed back to the agent as the tool result.

## Composer keys and options

In Kiro Crew 0.13.0 or later, **Settings → Chat → Composer** adds:

- **Require a second Escape to stop the turn**
- **Recall Sent Messages with Arrow Keys**
- **Send follow-ups with one click** (off by default), which turns a follow-up card's **Start** into **Run**. **Run** sends the card's prompt to the new session at once, in a new chat or on a separate copy of the project, instead of leaving it in a message box.

Cmd+Shift+U (Ctrl+Shift+U) opens **Upload file**, and Option+Shift+R (Alt+Shift+R) refuses the waiting tool call. Typing `@.kiro/specs/` lists your spec folders first, so you can attach a spec by name. Composer uploads show their progress and a **Stalled** note.

A message you sent shows **Edit & Resend** beside **Copy**. Clicking the text of the quote card staged in the composer jumps to the quoted message. A pin of your own message in the side panel's **Pins** tab has **Put in composer**, which puts its text back in the message box without sending it.

## Slash commands

Type `/` at the start of a message to see the slash command menu:

| Command | Effect |
|---|---|
| `/agent` | Switch or manage the active agent |
| `/changelog` | Show the release changelog |
| `/chat` | Save or load a chat session |
| `/clear` | Clear conversation history |
| `/code` | Open code intelligence tools |
| `/compact` | Compact conversation to free context |
| `/context` | Manage context files and token usage |
| `/editor` | Compose your prompt in an external editor |
| `/exit` | Exit the chat session |

Full slash command reference: [CLI reference](https://kiro.dev/docs/crew/interfaces/cli-reference.md).

### Saved prompts as slash commands

In Kiro Crew 0.13.0 or later, a saved prompt in `~/.kiro/prompts` whose front matter sets `slash_command: true` answers to `/<file name>`.

### Fork from a prompt

`/fork <prompt>` continues in a copy of the conversation, starting with your prompt. See [Forking a session](https://kiro.dev/docs/crew/chat/sessions.md#forking-a-session).

## Editing agent messages

You can also edit agent responses, but with a caveat: this is a local edit only — the LLM's understanding of the conversation still uses the original response until you `/compact` or the session is reset. Use this to correct a formatting issue in something you're going to copy out, not to change what the agent "thinks" it said.

## Injected messages

Some messages arrive from automated sources — cron notifications, subagent completions, or workflow injections. These are marked in the UI:

- **Cron notification** — a scheduled job sent a message that triggers an agent turn
- **Subagent completion** — a background subagent finished and injected its result
- **Context injection** — silent background context added by a hook or app

Injected messages are treated as automated input, not user input.

## Widget events

Interactive [mcwidgets](https://kiro.dev/docs/crew/chat/artifacts.md) can send events back to the session:

- Widget JavaScript calls `window.parent.postMessage(, '*')`
- The parent session receives a `[Widget action event]` message
- The agent can respond, update the widget, or trigger further tool calls

This lets you build small interactive UIs (buttons, forms, dashboards) that live inside the chat and drive further agent work.
