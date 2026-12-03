<!-- Source: https://kiro.dev/docs/crew/chat.md | fetched 2026-12-02 | verbatim copy -->

> ## Documentation Index
> Fetch the complete documentation index at: https://kiro.dev/llms.txt
> Use this file to discover all available pages before exploring further.

# Chat

> The chat experience in Kiro Crew — streaming responses, tool execution, file attachments, voice, and interactive widgets across every surface.

Chat is the primary way you work with Kiro Crew. Type a message, and the agent responds with streaming text, live tool calls, and results — all in real time. Attach files, dictate prompts, interact with widgets, or let it run tools autonomously. The same core flow runs in the desktop app, web dashboard, Slack, and the CLI; the controls on this page describe the dashboard, and each channel page lists what that channel adds or lacks.

## How it works

1. **You send a message** — text, a file attachment (`@filename`), or a voice memo
2. **The agent responds** — streaming text with live tool calls as they execute
3. **You guide the work** — approve or reject tools, edit and resend, fork into a new direction, or let Autopilot handle everything

Each chat tab is its own independent session. Sessions share your long-term memory (preferences, lessons, project context) but have their own conversation history and tool-approval state.

## What you can do in chat

| Action | How |
|---|---|
| Attach a file | Type `@` for project-wide search, or `./` / `../` to browse from a directory, or drag a row from the **Files** tab onto the composer |
| Send an image | Drag an image or paste from the clipboard; the agent receives it through vision |
| Dictate a message | Press the mic button for streaming speech-to-text |
| Hear the reply | Enable TTS (speaker icon) for local Piper speech that streams as it is synthesized |
| Sharpen a prompt | Cmd+Shift+Enter (or the ✨ button) rewrites it before sending |
| Edit your last message | With the composer empty, press Cmd+Up (macOS) or Ctrl+Up |
| Run a shell command | Type `! <command>` to review and run it in the project terminal |
| Auto-approve tools | Toggle Autopilot per session; deny rules still apply |
| Choose memory behavior | Set Persistent, Incognito, or Temporary when you create a session |
| Switch model and effort | Use the model chip in the composer; reasoning effort appears in the same menu |

Use **Settings → Chat → Selectable Models** to decide which models appear in the picker. Auto and the model active in the current session remain available.

## Composer limits and input

### Context-window warnings

The composer warns when a prompt nears or passes the model's context window. A send over the limit is held; press send again to send it anyway. Holding the key down does not count as the second send. The hold gives you a chance to trim the prompt; sending again only bypasses the hold.

### Style Markdown while typing

**Settings → Chat → Composer → Style Markdown While Typing** shows bold, italic, strikethrough, and inline code as you type. The markers stay visible and the message you send is unchanged. It is off by default because it switches the input to a rich-text editor that is still in beta; turn it off to return to the plain input.

The plain input continues a Markdown list when you start a new line, whether or not this setting is on.

### Mention a file by dragging

Drag a file or folder row from the **Files** tab onto the composer. The mention (`@path` or `@folder/`) is inserted where you drop it, the same as choosing **Add to chat** from the row's menu.

### Preferred reply language

**Settings → Chat → Transcript → Preferred Reply Language**, in Kiro Crew 0.13.0 or later, sets the language of the agent's replies. Code, commits, and pull request text keep the project's language. **Settings → Chat → Transcript → Reasoning starts expanded** opens reasoning rows with their text showing.

### Usage limits

A usage limit error card says in your own time when the limit resets. In Kiro Crew 0.13.0 or later, it offers **Continue automatically**, which picks the chat up once the limit opens again. `telemetry.plan_alert_pcts` (default `[]`) sends a note when your plan's credits used cross the percentages you list.

### See what reaches the chat

In Kiro Crew 0.13.0 or later:

- The side panel's **Context breakdown** tab lists every global, project, and folder steering file with when it applies and whether it reaches this chat.
- The message box's context popover shows the prompt cache hit rate. A reply whose turn rebuilt the prompt cache says **Cache rebuilt** in its footer, with the reason in an info tip.
- A running turn with no new output for about 45 seconds shows a **Quiet for** timer in the chat footer. A pill above the composer counts the MCP servers still connecting.
- After a restart that turned Trust or Reads off, the notice has a **Turn Trust back on** (or **Turn Reads back on**) button.

### Edit your last message

With the composer empty, press Cmd+Up (macOS) or Ctrl+Up to edit your last message. The shortcut does nothing while a picker menu is open or an IME composition is in progress.

### Run a shell command from the composer

Type `!`, a space, and a command, such as `! git status`, to run it in the session's project terminal. Kiro Crew shows the command for review before it runs. The handoff is refused when the session runs on a remote crew, when the message has attachments, or when the terminal dock is unavailable or turned off. A `!` with no space after it, such as a Markdown image, is sent as ordinary chat.

## Size and scan a long conversation

Use **Settings → Chat → Transcript → Message Font Size** to scale message text, code, diffs, tables, follow-up chips, and the composer together. The sidebar and other dashboard controls keep their normal size. The Compact content width grows with the text so line length stays usable.

Long desktop chats show a proportional minimap in the gutter. Each marker represents one loaded turn. Select or drag along the rail to scrub the conversation, and hover to preview that turn and its neighbors. **Minimap location** places it on the left or right edge. The rail stays hidden on phones and coarse touch pointers.

## Sending while the agent is working

When a turn is running, the send button offers two actions:

- **Steer** sends the new message into the current turn
- **Queue** waits until the current turn finishes

Kiro Crew remembers the choice for that session. While the split button is visible and Enter is your send shortcut, Cmd+Enter (macOS) or Ctrl+Enter performs the other action once. See [Message controls](https://kiro.dev/docs/crew/chat/message-controls.md) for the complete send and interrupt behavior.

## Side Chat

Open **Side Chat** from the Activity panel or type `/side` or `/btw` in the composer. It is a scratch conversation beside the main thread: it reads a frozen snapshot of the parent context, keeps its own isolated model session, and writes neither transcript history nor memory.

For a parent session using the Kiro CLI backend, Side Chat can run file reads, searches, fetches, and read-only shell commands without an approval prompt. Everything outside that built-in set is refused, including MCP tools that only read, because a Side Chat turn has no approval card. Use the main conversation when the answer needs an action.

## The side panel

Alongside the conversation, a side panel hosts context for the work at hand. It docks to the **right** or the **bottom** (toggle from the panel header); docking to the bottom suits a tall or narrow monitor.

- **Files**: browse and edit the project. Switch between **Name** and **Content** search; a content result opens at the matching line. A file menu can download the file, and the Project menu can open a terminal in the project directory. In Kiro Crew 0.13.0 or later, the tab opens on **Edited**, the files this chat created or changed, newest first, each with **Show changes**. **Browse** walks the project folder, and a row's menu adds **New file…**.
- **Git panel**: inspect repository status and commit history. In Kiro Crew 0.13.0 or later, **Branch changes** lists everything the branch changed since its base.
- **Browser**: watch or take over the agent's live browser. See [Browser](https://kiro.dev/docs/crew/features/browser.md).
- **Session summary**: review why a session started, what happened, and what remains. See [Sessions](https://kiro.dev/docs/crew/chat/sessions.md#session-summaries).
- **App tabs**: enabled apps can contribute their own side-panel tabs.

In Kiro Crew 0.13.0 or later, JSON, CSV, and HTML files gain an **Edit** toggle in their viewer, and Alt or Option with the scroll wheel zooms an image. The side panel file menu adds **Pop out to window** and **Print or save as PDF…**. A `plantuml` code fence draws as a diagram when the Gateway host has PlantUML. An artifact's versions gain **Compare with**, which shows two versions side by side. In the desktop app, Cmd+click (Ctrl+click) on a chat diff opens the file in VS Code at that line, and **Settings → Display → Remote editor** adds **Open in VS Code** over Remote-SSH for files on a remote Gateway.

Opening a Jira link shows the issue in the side panel. GitHub, GitLab, and Jira issue, pull request, and merge request links render in chat as compact chips.

## Reading changes and structured output

- **Folded diffs**: a change starts as a chip with its file name and `+N/-M` count. Select it to expand the patch. An oversized simplified diff offers **Show line-by-line diff**, which computes the full patch in the background and folds unchanged ranges. Turn on **Settings → Chat → Plain diffs** for raw monospace patches.
- **Readable tool titles**: tool rows say what the call does, such as **Read file**, **Search**, or **Git**, instead of leading with a raw command or tool identifier. Unclassified calls keep the raw command available.
- **Table actions**: every Markdown table can be copied as Markdown or CSV. A table in a reply can also be widened and its columns resized; see [Reply tables](https://kiro.dev/docs/crew/chat/message-controls.md#reply-tables).
- **Code block actions**: long blocks repeat their copy and edit actions at the bottom.
- **File previews**: video, audio, XLSX, DOCX, PowerPoint, `.drawio`, notebooks, and Mermaid diagrams render in place. Mermaid diagrams can export as SVG or PNG. A PowerPoint deck renders as slides when LibreOffice is installed on the machine the Gateway runs on; otherwise the panel shows the text outline.
- **Images**: the image viewer offers **Copy image** (press `c`) to copy the image to the clipboard. In the desktop app, right-click an image and choose **Copy Image**.

## Text Link Patterns

Use **Settings → Chat → Text Link Patterns** to turn plain transcript text into links at display time. Each rule pairs a JavaScript regular expression with an absolute HTTP or HTTPS URL template. `` inserts the matched text, percent-encoded.

For example, `\\bPROJ-\\d+\\b` with `https://tracker.example.com/browse/` links ticket IDs without changing the stored message. Existing links and code blocks are skipped; an inline-code span becomes a link chip only when its whole content matches.

## Compose and share

- Choose **Sketch** from the **+** menu to draw and attach an image.
- The **Auto-compact threshold** in the composer footer applies only to this session. Branch and changed-file state live in the Git panel.
- **Show Pasted Text in Full** keeps a long paste editable instead of collapsing it. It is off by default.
- **Spell Check Message Input** controls the browser's spelling underlines and is on by default.
- **Collapse the message input** gives more room to the transcript while leaving a labeled restore bar.
- **Share as image** exports an assistant reply as a branded PNG or prepares an X or LinkedIn post.

When a dashboard view cannot read or save its data, it shows a notice instead of an empty state. Use **Retry** for a transient problem or **Ask the agent** to hand the diagnosis to chat.

## Navigation and the command bar

Open the Command Bar with Cmd+K or Ctrl+K to find sessions, folders, files, artifacts, and actions. On desktop, Back and Forward buttons in the top bar navigate Kiro Crew's page history; Cmd+Left / Cmd+Right on macOS or Ctrl+Left / Ctrl+Right elsewhere provide the keyboard equivalent.

For a full inventory that does not select or create a conversation, open the bookmarkable `/sessions` page. See [Sessions](https://kiro.dev/docs/crew/chat/sessions.md).

  - [Sessions](https://kiro.dev/docs/crew/chat/sessions.md) — Multiple tabs, incognito mode, message queuing, resuming, and what the agent remembers.
  - [Message controls](https://kiro.dev/docs/crew/chat/message-controls.md) — Edit and resend, rewind, regenerate, fork, interrupt, and approve tool calls.
  - [Prompt optimizer](https://kiro.dev/docs/crew/chat/prompt-optimizer.md) — Cmd+Shift+Enter rewrites a vague prompt into a scoped, actionable one.
  - [Voice](https://kiro.dev/docs/crew/chat/voice.md) — Streaming speech-to-text and local Piper text-to-speech. Fully offline.
  - [Rich output & widgets](https://kiro.dev/docs/crew/chat/artifacts.md) — Interactive widgets in chat — buttons, forms, dashboards that drive further work.
