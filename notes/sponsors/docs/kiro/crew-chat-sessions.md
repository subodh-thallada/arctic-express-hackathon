<!-- Source: https://kiro.dev/docs/crew/chat/sessions.md | fetched 2026-12-02 | verbatim copy -->

> ## Documentation Index
> Fetch the complete documentation index at: https://kiro.dev/llms.txt
> Use this file to discover all available pages before exploring further.

# Sessions

> How sessions work in Kiro Crew. Persistent tabs, incognito and temporary modes, dormant folding, message queuing, resuming, autopilot, and what the agent remembers.

Every chat tab in Kiro Crew is its own conversation. Conversations are independent: each one has its own context, its own history, and its own tool-approval state. You can have many open at once, each working on different things.

## Session tabs

Sessions open as tabs above the transcript. The open set persists per surface, so closing and reopening the dashboard restores your tabs.

- Select **+** in the tab bar to create a session
- Middle-click or modifier-click a sidebar row to open it without leaving the current tab
- Middle-click or modifier-click a folder's **+** to create a background tab in that folder
- Each tab shows whether its session is thinking, waiting, or idle
- Each session keeps its own context window, approval state, project, and agent

Sessions started from Slack, Telegram, Discord, or another channel are independent from dashboard tabs. They share long-term memory but not in-session context.

When you choose a project for a session, the project picker has **Favorites**, **Recent**, and **Browse** tabs. Star a project from Recent or Browse to add it to Favorites. The picker opens on Favorites when you have any.

## All sessions page

Open `/sessions` for a bookmarkable chooser that never creates or selects a session automatically. It includes title search, **All** and **Unread** filters, status chips, and **Today**, **Yesterday**, and **Earlier** groups. Use it when folder navigation or sidebar search is too narrow.

## Dormant session folding

Sessions idle past a threshold collapse into a **Dormant sessions (N)** expander. Pinned, running, and unread sessions remain visible.

Configure the threshold under **Settings → Chat → Collapse dormant sessions**. The default is **7 days**; choose **Never** to keep every session visible.

## Memory modes

New dashboard chats use the mode selected under **Settings → Chat → Default Memory Mode**. An explicit choice in the new-chat flow always wins.

| Mode | Reads memory | Writes memory |
|---|---|---|
| **Persistent** (default) | Yes | Yes |
| **Incognito** | Yes | No |
| **Temporary** | No | No |

Incognito can use your preferences, lessons, and history, but the conversation writes nothing back. Temporary starts without reading or writing memory. Both modes mark the tab visually, and either can be forked.

## Typing ahead, Steer, and Queue

When the agent is still working, the split send button gives you two choices:

- **Steer** delivers the message to the running turn
- **Queue** stores it for the next turn

Kiro Crew remembers the preferred action for each session. Cmd+Enter on macOS or Ctrl+Enter elsewhere performs the other action once while the split button is visible and Enter is your send shortcut.

Queued messages run in order. You can edit, reorder, or cancel a queued card; cancelling restores its text and attachments to the composer. Once Kiro Crew accepts a queued message, it writes the queue to disk, so the card returns after a Gateway restart. In Kiro Crew 0.13.1 or later a restored card says that it will not send on its own; in a crewmate chat it offers **Send now**, **Edit**, and **Cancel**. A message queued behind a turn that was cancelled before it started runs at once instead of waiting. **Stop** cancels the current turn and lets the next queued message proceed.

## Conductor mode

Conductor mode lets one chat run a crew of workers toward a goal. The conductor plans from the goal, tests its plan before it starts, takes sensible defaults instead of asking, and checks each worker's new work for drift on every patrol. When a worker goes wrong, it re-plans only that item. It also looks at every open item each hour, and it sends to and closes its own workers without an approval prompt.

This differs from [Queue](#typing-ahead-steer-and-queue), which runs messages in order on one session. Conductor mode was called Ultra Mode in Kiro Crew 0.12.0 and was a Feature Preview. In Kiro Crew 0.13.0 or later it is on in every standard build with nothing to turn on, and a saved switch from the preview is ignored. The LTS edition does not offer it.

- **Start it**: a new chat's composer offers the conductor mode switch. An ongoing chat offers it to the right of the permission button, and that chat then stays in conductor mode. In Kiro Crew 0.13.1 or later, turning it on in a chat that already has messages asks you to confirm first, because it cannot be turned off for that chat; the dialog has a **Don't show this notice again** box. Switching such a chat to another agent is refused with the reason instead of a raw error.
- **Run on every new chat**: turn on **Settings → Chat → Sessions → Start New Chats in conductor mode** (off by default).
- **Choose the conductor**: chats run on the `kirocrew-conductor` agent unless `agent.crew_mode_agent` names another agent.
- **Steer the crew**: the side panel's **Board** tab lists the chat's workers, each lead's workers folded beneath it, with the machine each runs on. **Pause all** stops every running worker, sub-teams included, until **Resume all**, even across a Gateway restart. The Board shows each item's whole text, and the chat says when a run is done or stopped.

The Sessions list draws a conductor mode chat as a crew card with a **Conductor mode** filter. Its workers appear on the Board, not as rows of your list.

## Resuming, exporting, and importing

Sessions survive Gateway restarts. Open tabs reconnect automatically, and reopening an earlier chat loads it in the background while you read. Switching back restores your reading position.

From supported channels, use the sessions command to find recent conversations and resume one. You can also link a dashboard conversation to a Slack thread for bidirectional sync.

Use **Export to a file** from the session menu to move a persistent session to another machine. Use **Import a session from a file** in the sidebar to bring it back. Sessions pushed from a peer machine are filed under **Imported**, grouped by sender. Set `dashboard.export_include_layer_b` only when you deliberately want an export to carry the model-context layer needed for a direct resume; it is off by default.

## Finding sessions

Sidebar search spans connected Gateways and interleaves local and remote results. Search by title, pull request, code review, issue badge, or forms such as `4411`, `/pull/4411`, and `owner/repo#4411`. A `title:` prefix limits the search to session titles.

In Kiro Crew 0.13.0 or later, results are listed best match first, each with the reason it matched. A quoted phrase stays whole, and a word written with a leading `-` is left out.

Reaching the top of a long transcript loads older turns. For an inventory with explicit filters and no automatic selection, use the [`/sessions` page](#all-sessions-page).

## Sidebar filters and folders

The sidebar's filter menu has **Unread**, **In progress**, and **Pinned** chips. Each chip can show only matching sessions or, with its eye-slash control, hide them instead. **Pause all filters** lifts every status chip at once, and **Resume all filters** restores them.

A pinned session stays in view while a tag or status filter narrows the rest. Search and a hidden folder still apply to it.

### Sort sessions by hand

The filter menu's **Sort sessions by** picks last activity, created, name, or **Manual**. Dropping a session between two unpinned rows switches the sort to Manual and shows a **Sorted by hand** notice with Undo. Under Manual, Alt+Up and Alt+Down move a focused unpinned row. The order and the sort choice are stored on the Gateway, so every browser shows the same list.

### Broadcast and new-chat folder

The sidebar header menu's **Broadcast message** sends one message to several sessions you pick. **Settings → Chat → Default Sidebar Folder for New Chats** names the folder a new chat starts in.

Three controls tidy folders:

- Choose **Clean up empty folders** from the sidebar header menu. It previews the folders that hold no open session and no settings. Check **Include top-level folders** to add those, then confirm with the delete button, which names how many folders it removes. A folder that gains a session after the preview is kept. Old sessions inside a deleted folder stay in Older Sessions.
- Click the connector line beside an open folder's rows to collapse the folder. The folder header toggle remains the keyboard control.
- A folder path written as inline code in chat, such as `projects/billing`, becomes a chip that reveals the folder in the sidebar. The chip appears only when exactly one folder has that full path.

### More folder and filter controls

In Kiro Crew 0.13.0 or later:

- A folder's menu adds **Close sessions and delete…**. The Sessions list menu adds **Collapse all folders**. **Folder settings** take a **Default first prompt** that each new chat started from that folder begins with.
- **Settings → Chat → Sessions → Include Subfolder Contents in Folder Counts** makes a collapsed folder show everything it holds. The Filter menu's **Folder order** adds **Move folders with unread chats to the top**, and `dashboard.unfiled_sessions_above_folders` (default `false`) draws sessions in no folder above the folders.
- The Sessions list menu's **Refresh PR status** re-reads every pull request chip now, and the Filter menu's **Remove merged PR chips** clears every merged one. Clicking a status chip pauses or resumes just that filter; only its X clears it.
- The **Assign tags** picker's search box finds, creates, and picks a tag from the keyboard. **Settings → Chat → Sessions → Project tags** turns off the tag each chat gets from its project folder.
- The session, terminal, and embedded chat tab strips gain a **List all tabs** menu.

## Handing work between sessions

The session-control tools let an eligible dashboard session create, read, message, and stop peer sessions. They are deny-by-default and require a recognized caller. Use a peer session when the workstream should remain visible as its own chat; use a subagent when only the result needs to return.

## Background completion notifications

**Notify when a background chat finishes** under **Settings → Notifications → Desktop alerts** is off by default. Turning it on requests operating-system notification permission and alerts you only when the completed chat is behind another app or window.

**Mark sessions unread only when they need you**, in the same section, marks a background session unread only when its agent finishes or waits on your answer, instead of on every new message.

## Autopilot

Toggle **Autopilot** for a session when you want tool calls that pass the security gate to proceed without individual prompts. Denied commands, sensitive paths, and governance policy still apply.

## Idle timeout

Sessions close after 60 minutes of inactivity by default. Closing releases runtime resources but preserves the conversation for resume. Set `session.timeout_secs` to change the threshold or `0` to disable the idle sweep.

## What the agent remembers

| Scope | What's remembered | Lifetime |
|---|---|---|
| **Within one session** | Conversation context for this tab | Until compacted or the provider session ends |
| **Across sessions** | Preferences, project context, lessons, and history summaries | Persistent across restarts |

A new persistent session receives the configured memory layers but not the live context of other open tabs. See [Memory](https://kiro.dev/docs/crew/features/memory.md) for the complete model.

## Session summaries

An optional side-panel summary explains why a session started, what happened, and what remains. It is organized by intent rather than as a turn-by-turn log, with unresolved work first.

Session summaries are off by default because generating one uses a model turn. Enable `session_summary.enabled` or summarize an older session on demand.

## Steering files

A session whose workspace contains `.kiro/steering/*.md` inherits those project rules automatically. Use Steering for coding standards, deployment rules, and team conventions that should apply without repeating them in every prompt.

## Reply from the sidebar

In Kiro Crew 0.13.0 or later, resting the pointer on a session that waits on you, or pressing the right arrow key on it, opens a card with its recap, every approval and question in full, and a quick reply box. Turn the card off with **Settings → Chat → Sessions → Quick Reply Card on Hover**.

## Reopen a closed session

In Kiro Crew 0.13.0 or later, Cmd+Shift+T reopens the session you closed last. Use Ctrl+Shift+T on Windows and Linux, or Alt+Shift+T in a browser tab. Pinning a session tab makes a sidebar click open a new tab beside it.

## Forking a session

- **Fork** carries the full conversation into an independent tab
- **Fork tail-only** carries only the recent messages for a lighter start

Incognito and Temporary sessions can also be forked. The new tab is independent from that point.

In Kiro Crew 0.13.0 or later:

- `/fork <prompt>` continues in a copy of the conversation, starting with your prompt.
- A reply's **More** menu adds **Fork with another model**, which opens the copy's model picker.
- A fork keeps its parent's sidebar color and its **Fork of** name until its first message names it.

### Keep an Incognito or Temporary chat

The header menu of an Incognito or Temporary chat offers **Keep this chat**, which copies it into a regular session.

## Context compaction

The composer shows context use as a percentage and token count. Kiro Crew auto-compacts at the configured threshold, **70% by default**, folding older context into one expandable **Context compacted** card. You can also use **Compact** from the session menu or `!compact` in Slack.

After compaction, the provider keeps a summary of the intent and recent work rather than replaying every earlier turn.

## Conductor view and session work ledger

Use the lane button at the top of the Sessions sidebar to switch among the folder tree, flat list, and conductor view. Conductor view appears when a session has opened another session and no tag board is active. It nests each worker under its conductor, and a collapsed conductor shows its child and needs-you counts.

For genuinely long-horizon work, an agent can record a compact goal, phase, next step, rejected approaches, and artifact pointers with `session_ledger_record`, then restore that state with `session_ledger_read` after compaction or a later monitoring cycle.

The ledger is a projection of the Crew log, which records by default. Set `KIROCREW_CREW_LOG=0` before starting the Gateway to disable that log; ledger writes then refuse instead of falling back to another store. This is agent working state, not a replacement for the transcript or a feature for ordinary one-turn requests. See [System and storage](https://kiro.dev/docs/crew/system.md#crew-log).

## Session menu

The kebab menu on each tab gives you quick access to session-level controls:

- **Rename**: change the tab title
- **Mark as unread**: flag the session for later attention
- **Pin**: keep it outside the dormant expander
- **Tags**: organize and filter sessions
- **Session color**: choose a custom color
- **Pop out to window**: open it in a separate window
- **Copy link**: copy a link to the session
- **Export to a file**: download a persistent session for backup or transfer
- **Close session**: end the live session and remove its tab

The session's row menu in the sidebar also offers **Regenerate title**, which replaces the current title with a newly generated one.

### Agent access to tags

Open **Manage Tags** to choose **Human only**, **Agent: add only**, or **Agent: add & remove** for each tag. A tag created before this control remains agent-locked until the dashboard owner selects **Set up agent permissions**. Ignoring that prompt keeps the safe default.
