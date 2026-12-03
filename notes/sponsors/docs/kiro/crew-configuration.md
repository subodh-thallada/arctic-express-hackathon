<!-- Source: https://kiro.dev/docs/crew/configuration.md | fetched 2026-12-02 | verbatim copy -->

> ## Documentation Index
> Fetch the complete documentation index at: https://kiro.dev/llms.txt
> Use this file to discover all available pages before exploring further.

# Configuration

> Manage Kiro Crew settings from the dashboard Settings panel, the CLI, or by editing config.json directly.

Most configuration is managed from **Settings** in the dashboard. The Gateway watches `config.json` and `config.local.json`, so most changes take effect as soon as they are saved. Fields such as the Slack slash command and `mcp.honour_auto_approve` carry a **Changes need a restart** badge. Credential changes also require a restart before the affected integration reconnects.

## Settings panel

| Section | What you configure |
|---|---|
| **Overview** | Quick status, coding hours, and system information |
| **Import / Export** | Data from another AI agent, and backup or restore of Kiro Crew configuration, optionally with chat history |
| **Agent Harness** | Which agent new sessions start, **Subagent Settings**, and **Pre-started Sessions** |
| **Chat** | Memory mode, models, composer behavior, link patterns, and timeouts |
| **Display** | Theme, typography, zoom, terminal, and layout |
| **Voice** | Dictation provider, microphone, TTS voice, and speed |
| **Notifications** | Banner, desktop-alert, and chat-app delivery preferences, plus sounds |
| **Secrets** | Write-only credentials for managed integrations, including WakaTime |
| **Shortcuts** | Keyboard shortcut customization |
| **Skills** | Skill discovery and trigger-injection limits |
| **Messaging Channels** | Slack, Discord, Telegram, Teams, Webex, WeCom, WeChat, and other channels |
| **Browser** | Browser automation settings |
| **Computer Use** | Native desktop automation |
| **Remote Crew** | SSH, AWS SSM, and Fargate connections |
| **Security** | Sandbox, denied commands, and governance |
| **Developer** | Agent backends, telemetry, and Feature Previews |
| **Advanced** | Every config key, including ones with no control of their own |
| **About** | Version, release channel, updates, and release notes |

Agent and crewmate configuration lives outside Settings, under **Customize** in the sidebar (labeled **Agent Capabilities** before 0.9). **Subagent Settings** and the **Pre-started Sessions** card (formerly **Warm Pool**) moved to **Settings → Agent Harness**.

## Import / Export

**Settings → Import / Export** backs up Kiro Crew configuration to an archive and restores it. Check **Include chat history** to add every chat in your Sessions list to the export. Incognito and Temporary chats are never included. Chats keep anything pasted into them, such as passwords or keys, so keep the archive private.

Older chats that do not fit in the archive are left out, and the export names them. On import, chats that are Incognito, Temporary, or unreadable are withheld and named.

## Chat settings

- **Settings → Chat → Transcript → Response Verbosity** sets how terse the agent's prose is. A new install starts at **Answer only**; an existing config keeps its stored level. The former **Ultra** level is retired, and a config that stored it behaves as **Answer only**. At every level, code, commands, and error strings stay verbatim.
- **Settings → Chat → Advanced → Compaction Time Limit (seconds)** (`session.compact_wait_secs`) is the longest a compaction may run. `0` means the default of 300 seconds; otherwise 60 to 3,600 seconds, and a value outside that range is clamped. What happens past the limit depends on who started the compaction: automatic compaction and the task runner's compaction restart the session, a chat channel's near-limit compaction gives up and keeps the session, and a manual `/compact` reports that it timed out.
- **Settings → Chat → Sessions → Sessions per creator**, in Kiro Crew 0.13.0 or later, sets how many sessions one Bot or agent can keep open at once, from 10 to 450 (50 by default).
- **Settings → Chat → Sessions → Dim Inactive Panes** fades split-view panes without keyboard focus. Turn it off to keep every pane at full brightness; the accent border still marks the focused pane.

## Coding hours with WakaTime

The WakaTime integration is off by default. When enabled, Kiro Crew sends coding-activity heartbeats to WakaTime and reads the account's statistics.

1. Set `wakatime.enabled` to `true` in `$KIROCREW_HOME/config.json` (by default `~/.kiro/crew/config.json`).
2. Open **Settings → Secrets** and save the WakaTime API key under **Used automatically by Kiro Crew**. The `WAKATIME_API_KEY` credential is vault-only; Kiro Crew does not read it from `.env` or `config.json`.
3. Open **Settings → Overview**.

The card defaults to **Last 7 days**. Choose **Today**, **Last 7 days**, **Last 30 days**, or **Last 6 months** to see total coding time, daily average, active projects, and language and project breakdowns. **Export hours (CSV)** and **Export hours (JSON)** download project-grouped hours for the selected date range.

Get an API key from [WakaTime account settings](https://wakatime.com/settings/account).

## CLI and file editing

```bash
kirocrew config get
kirocrew config get agent.sandbox
kirocrew config set dashboard.bot_name "X"
kirocrew config set --local dashboard.bot_name "X"
kirocrew config edit
```

`--local` writes `config.local.json`, whose values override `config.json` and survive an update. Both files use standard JSON; omitted keys use the current shipped defaults. The live loader applies ordinary changes without restarting sessions. When a field is marked restart-required, restart after saving it.

```json
{
  "agent": {
    "approval_mode": "auto",
    "sandbox": "auto"
  },
  "session": {
    "timeout_secs": 3600,
    "autocompact_pct": 70
  },
  "dashboard": {
    "default_memory_mode": "persistent"
  },
  "skills": {
    "max_triggered": 0
  }
}
```

## Runtime, chat, and preview settings

| Key | Default | Meaning |
|---|---|---|
| `agent.chat_turn_timeout_secs` | `14400` | Maximum wall-clock time for one chat turn |
| `agent.subagent_timeout_secs` | `10800` | Maximum wall-clock time for one subagent |
| `agent.subagent_max_turns` | `1000` | Tool-call budget per subagent, capped at `1000` |
| `agent.session_control` | `true` | Lets eligible agents create, read, message, and stop peer sessions |
| `agent.refusal_fallback_model` | `""` | Model used for one retry after a content-filter refusal; empty disables the retry |
| `session.timeout_secs` | `3600` | Idle-session timeout in seconds; `0` disables the idle sweep |
| `session.autocompact_pct` | `70` | Context-use percentage that starts automatic compaction |
| `orchestrator.max_plan_duration_seconds` | `7200` | Whole-plan limit for unattended auto-run plans; `0` removes it |
| `agent.sandbox` | `"auto"` | Chooses `auto`, `strict`, or `off` for new agent subprocesses; see [Security](https://kiro.dev/docs/crew/security.md#sandbox-modes) |
| `agent.sandbox_allow_unsandboxed_exec` | `false` | Allows execution without a sandbox only when explicitly enabled |
| `agent.deepseek_env` | `` | Maps DeepSeek Harness environment variable names to `secret://` vault references |
| `dashboard.default_memory_mode` | `"persistent"` | Memory mode for new dashboard chats: persistent, incognito, or temporary |
| `dashboard.model_picker_hidden_models` | `[]` | Models hidden by **Selectable Models**; Auto and the active model stay visible |
| `dashboard.link_patterns` | `[]` | JavaScript regex and absolute URL-template pairs used by Text Link Patterns |
| `dashboard.title_refresh_every_turns` | `0` | Rechecks an auto-generated title every N turns; `0` keeps the built-in schedule |
| `dashboard.terminal.completion.enabled` | `true` | Enables terminal command and path completion |
| `memory.persistence_enabled` | `true` | Enables automatic memory writes and consolidation |
| `memory.inject_memory` | `true` | Adds stored memory to new-session context |
| `memory.inject_lessons` | `true` | Adds learned corrections to new-session context |
| `memory.inject_activity` | `true` | Adds recent projects, history, task facts, and past episodes |
| `mcp.honour_auto_approve` | `true` | Honors owner-written `autoApprove` lists in MCP and agent files; app lists remain ignored. Requires a Gateway restart |
| `monitoring.max_runtime_secs` | `604800` | Operator ceiling for a new or updated monitor, up to thirty days |
| `skills.max_triggered` | `0` | Maximum matched skills injected per message; `0` disables trigger injection, not discovery |
| `wakatime.enabled` | `false` | Enables coding-hours reporting after the API key is stored in the secrets vault |
| `telemetry.enabled` | `true` | Records usage metrics on this machine within disk caps; see [Usage data and privacy](#usage-data-and-privacy) |
| `agent.member_branch_prefix` | `"crew/"` | Front of the branch the Gateway cuts for a Bot's new worktree, so personal-branch rules on your remote can match |
| `session.idle_compaction` | `false` | Compacts an idle chat once, shortly before its prompt cache expires, so the next turn sends a summary instead of the whole history. Runs only when the chat's context use reaches `session.idle_compaction_min_context_pct` (default 50) |
| `session.max_per_creator` | `50` | Live sessions one Bot, conductor, or other session that opens sessions may hold, from 10 to 450; chats you open yourself do not count. Takes effect without a restart |
| `whatsapp.auto_reply_to_voice` | `false` | Answers a WhatsApp voice note with a voice note as well as text; needs `voice_reply.provider` set to `polly`, a billed AWS service |
| `agent.crew_mode_agent` | `"kirocrew-conductor"` | The agent conductor mode chats run on |
| `auto_update` | `true` | Checks source installs for updates at startup and every twelve hours |
| `instances.enabled` | `false` | Enables remote-crew and multi-instance management |
| `instances.warm_set_cap` | `0` | Fixed warm-tunnel limit; `0` sizes it automatically, capped at 8 |
| `capabilities.publish` | Disabled | Governance capability for public artifact publishing |
| `publish.allowed_destinations` | `[]` | Providers allowed below the publishing governance ceiling |

## Decisions with Jev (Preview)

Enable **Settings → Developer → Feature Previews → Decisions (Jev)** only after reviewing the destination and data categories shown on the card. Consent is stored outside `config.json`, so an agent cannot enable the transfer by editing settings.

Turning on the main switch does not arm every behavior. Choose **Auto (Jev)** in a chat's model picker for per-turn model routing and **Auto (Jev)** on the busy send button for Steer-or-Queue decisions. Automatic skill selection also requires `skills.max_triggered` above zero; that setting globally enables per-message trigger injection, not only Jev. Recalled-memory filtering and the optional tool-risk and compaction measurements each have their own consent switch.

Relevant settings:

| Key | Default | Meaning |
|---|---|---|
| `decisions.bucket` | `100` | Percentage of otherwise-eligible sessions included in the stable sample |
| `decisions.history_budget_chars` | `0` | Maximum prior-conversation characters sent with a decision; `0` sends none |
| `decisions.model_route.simple` | `""` | Model for messages Jev classifies as simple; empty keeps the current model |
| `decisions.model_route.medium` | `""` | Model for medium messages |
| `decisions.model_route.complex` | `""` | Model for complex messages |

A concrete model selection always wins over Auto (Jev). Scheduled jobs, subagents, app requests, and remote-crew turns keep their own model settings.

## Themes, zoom, and language

Choose a theme, typography, and interface language under **Settings → Display**. The interface ships in English, German, Spanish, French, Italian, Portuguese, Russian, Hindi, Bengali, Chinese, Korean, and Japanese. The agent's response language follows your conversation rather than this display setting.

In the desktop app, **Settings → Display → Zoom Level** accepts a typed exact percent, clamped to 50 to 300 percent. A browser tab cannot set the browser's own zoom, so the setting shows the keyboard shortcut hint instead.

In Kiro Crew 0.12.0 or later, **Settings → Display → Theme** adds **Color-blind safe** and **Amethyst OLED** to the built-in themes. Each Settings row shows one short line about its effect; the longer explanation sits behind the row's info tip.

## Compaction threshold

**Settings → Chat → Advanced → Auto-compact threshold** (`session.autocompact_pct`, default `70`) is the context-use percentage at which automatic compaction starts. In Kiro Crew 0.12.0 or later, its **Custom** option takes any exact percent from 5 to 90. It does not apply to Kiro Agent sessions, which compact on their own.

## Notifications

Under **Settings → Notifications**, in Kiro Crew 0.12.0 or later:

- **Push notifications → Notify me even when Kiro Crew is closed** sends alerts to this device after you close the Kiro Crew window or tab, through the dashboard installed as a web app. The gateway must keep running: a gateway the desktop app started stops with the app when **Keep running in the background after closing the window** is off. On iOS, add the dashboard to the Home Screen first. When you turn the switch on, the browser asks to allow notifications; if you refuse, the switch stays off and says so. Regular system notifications stop once Kiro Crew closes; push alerts continue through the installed web app while the gateway runs, and stop when the gateway stops even if the browser permission stays allowed.
- **Custom sounds** takes a short MP3, WAV, or OGG file for any notification category: up to 5 seconds and 256 KB.
- An approval that expires unanswered leaves a bell note naming the tool. A chat that stops on an error you must act on leaves a **Chat errors** bell entry that links to it.

Under **Settings → Notifications**, in Kiro Crew 0.13.0 or later:

- Each source row under **Sources** gains **Deliver to**, which also sends its notes to your own Slack, Discord, Telegram, Webex, or Feishu DM while that channel is connected. Only critical notes go unless you lower the floor.
- **Sound → Mute sounds** silences sounds for an hour, two hours, or until 8:00 the next morning.
- The **App sessions** list under **Sources** mutes the chats an app opens. Every source row's tip says when it fires.

## Display, terminal, and tips

In Kiro Crew 0.13.0 or later:

- **Settings → Display → View** adds **Show tray icon** under **Desktop app** and **Show search in the top bar**, which hides the search box so the CPU, MEM, and DSK readings keep their place.
- **Settings → Display → Terminal** adds **Copy on select**, and the terminal gets bindable keys to close and switch tabs and to toggle the side panel terminal.
- A theme pack can replace the desktop boot splash art and choose the code views' syntax colors. The **Custom** font picker lists the bundled web fonts, such as OpenDyslexic.
- **Settings → Chat → Discovery → All tips** lists every feature tip, including the ones you dismissed.

## Settings → Advanced

In Kiro Crew 0.13.0 or later, **Settings → Advanced** lists every config key. Change a setting there when it has no control of its own. A setting with its own control links to it, and a read-only row explains why it cannot be changed there. **Settings → Security → Safety switches** lets the owner turn `mcp.protect_kiro_permission_rules` (default `false`) and `mcp.honour_auto_approve` on and off.

## Usage data and privacy

In Kiro Crew 0.13.0 or later, `telemetry.enabled` is `true` by default. Usage data is recorded on this machine within disk caps, and the public build sends a reviewed list of product metrics to Kiro telemetry. **Settings → Privacy** shows the switches first. Its collapsed **Details** section explains what is and is never collected, where it goes, and how to control it from the terminal.

Turn it off in **Settings → Privacy**, with `kirocrew telemetry disable`, or with either variable below.

`telemetry.enabled: false`, `KIROCREW_TELEMETRY=0`, `DO_NOT_TRACK=1`, or an earlier opt-out keeps it off.

### Traces

`telemetry.traces_enabled` (default `false`) records OpenTelemetry traces of agent turns. A trace has the model, tokens, and tool calls but never their text. Spans go to local files under `~/.kiro/crew/traces`. `telemetry.traces_otlp_endpoint` also sends them to Langfuse, CloudWatch, or any OTLP collector, with an auth header kept in **Settings → Secrets**. `kirocrew trace show` prints one turn as a waterfall from the local span files.

## Feature Previews

Each switch under **Settings → Developer → Feature Previews** is off by default and is saved on the gateway, so it applies in every browser and in the desktop app. Two previews added in Kiro Crew 0.12.0 have no page of their own:

- **Shared Crew** is an owner-only switch that takes effect after a gateway restart. It turns on a **People** tab, where a two-step card (**Share this machine on Tailscale**, then **Send them the Crew link**) shares this machine over Tailscale and copies an invite message. No config field or agent can turn this preview on; only the owner can. Tailscale decides who gets in, including anyone its access rules let reach this machine, not only the people you invite. Every admitted person can see every session and Crew memory, open and run chats, and has the same application rights; there are no roles or per-session access controls in this release. Approval and question cards stay with the owner, and only the owner can invite or revoke. To stop sharing, revoke the person's invite under **Invites** on the People tab, or remove them from your Tailscale network; their running work continues, and their next request is refused.
- **Remote dispatch** (`work_ledger.remote_dispatch`, default `false`) lets a conductor mode chat run tasks on machines you connected under **Settings → Remote Crew**. Nothing is sent until a machine is connected.

In Kiro Crew 0.13.0 or later, these previews are also under **Settings → Developer → Feature Previews**, each off by default:

- **Secrets vault redesign** turns **Settings → Secrets** into a list with a detail pane. Entries can also be logins or notes, and show where each is used. A browser sign-in card can fill a saved login or save the one you type, without the agent seeing either.
- **MCP sign-in by Kiro Crew** lets Kiro Crew hold the sign-in itself for GitHub, Asana, the Google connections, TickTick, and the MCP servers you add yourself.
- **Agent Harness for worker chats** lets a main chat start each worker chat on another harness, such as Claude Code or Codex.
- **Shared background program for chats** (the runtime-sharing preview) runs the new chats of each harness you switch on in one shared background program to save memory. The chats reply at the same time and never see each other's messages; if the shared program stops, every chat in it restarts.
- **Mark out-of-date Dashboard fields** flags what a Bot has not rewritten for a day, and **Wake bots to update out-of-date fields** asks it to.
- **Send pending approvals to chat apps** tells the chat apps your notes reach when a tool waits for approval. Slack gets **Approve** and **Deny** buttons. In Telegram, Discord, and Webex, you reply to approve or deny, and only you can answer.
- With Shared Crew on, **Let teammates join over AWS SSM** (applied after a restart) adds an **AWS SSM** tab to **Invite**. Its one-time link lets teammates in your AWS account open this Crew.
- **Kiro Memory** is a Preview under **Settings → Agent Harness**, rather than Feature Previews. Turn it on to use memories saved by other Kiro clients in personal chats. Those memories are read-only in Crew, and Crew's learning behavior and each Bot's separate memory do not change. The setting takes effect when you start a new chat.

Conductor mode, called Ultra Mode in Kiro Crew 0.12.0, left Feature Previews in Kiro Crew 0.13.0 and needs no switch. It is described under [Sessions](https://kiro.dev/docs/crew/chat/sessions.md#conductor-mode).

## Channel credentials

Channel credentials live in the encrypted secrets vault or `~/.kiro/crew/.env`, not in `config.json`. Configure them under **Settings → Messaging Channels**. The `.env` file is owner-readable and owner-writable only.

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `KIROCREW_HOME` | `~/.kiro/crew` | Data directory for configuration, memory, logs, and credentials |
| `KIROCREW_PORT` | `5476` | Gateway port |
| `KIROCREW_CREW_LOG` | enabled when unset | Set to `0` before Gateway start to disable the default redacted Crew log and session ledger |

Set these before starting the Gateway. Use `--port` to override `KIROCREW_PORT` for one invocation.

## Data home

Persistent state lives under `~/.kiro/crew/`, unless `KIROCREW_HOME` points elsewhere. See [Installation](https://kiro.dev/docs/crew/installation.md#data-home) for the directory layout.
