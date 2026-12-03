<!-- Source: https://kiro.dev/docs/crew/interfaces/webex.md | fetched 2026-12-02 | verbatim copy -->

> ## Documentation Index
> Fetch the complete documentation index at: https://kiro.dev/llms.txt
> Use this file to discover all available pages before exploring further.

# Webex

> Chat with Crew from Cisco Webex. One bot token, outbound WebSocket, no public URL needed. Deny-by-default email allowlist, direct messages by default with opt-in group spaces, typed or card-based tool approval.

Crew connects to Webex over an outbound WebSocket — no public URL, no webhooks. Create a bot on the Webex developer portal, paste one token, and you're talking. Replies land with a live status placeholder while the agent works.

## Setup

### From the dashboard (recommended)

1. Create a bot at [developer.webex.com](https://developer.webex.com) — My Webex Apps → Create a New App → Create a Bot. Copy the **Bot access token**.
2. Open **Settings → Messaging Channels → Webex** in the dashboard
3. Paste the bot token
4. Add your Webex email to the **Allowed emails** list
5. Click **Save** — the gateway restarts and connects

The status badge turns green when connected. Search for your bot's username in Webex and send it a direct message.

### From the CLI

```bash
# Save token to ~/.kiro/crew/.env
echo "WEBEX_BOT_TOKEN=YmFzZTY0…" >> ~/.kiro/crew/.env
```

In `~/.kiro/crew/config.json`:

```json
{
  "webex": {
    "enabled": true,
    "allowed_emails": ["you@example.com"]
  }
}
```

Then: `kirocrew restart`

## Who can reach it

- **Deny-by-default** — an empty `allowed_emails` list rejects everyone. Anyone in an org can message a Webex bot, so add only your own email(s).
- **Direct messages by default** — group spaces are ignored until you opt in (below)
- Every denied message is recorded in the security event log with the sender and the room ID

### Group spaces

Set `webex.allow_group_rooms` to `true` and list the space IDs in `webex.allowed_room_ids`. Both are required: turning the switch on alone grants nothing, and the sender must still be on the email allowlist. A reply in a space is visible to every member, including people not on the allowlist, which is why spaces are off by default.

A Webex bot only sees messages that @mention it in a space, so put the @mention before any command (`@Crew /new`). Replies attach to the message's thread when `webex.reply_in_thread` is on (the default). A Webex space ID is not shown anywhere in the client; add the bot to the space, send it one message, and read the ID out of the denial recorded in the security event log.

## Commands

| Command | Effect |
|---|---|
| `/new` (or `/start`) | Start a fresh conversation |
| `/compact` | Compress the context when it gets long |
| `/model` (or `/models`) | List the models this account can use, and pick one |
| `/sessions` (or `/session`) | List this conversation's earlier sessions |
| `/yolo on\|off\|renew` | Auto-approve every tool for a while; bare `/yolo` shows the status |
| `/link` / `/unlink` | Resume or stop mirroring dashboard replies into this conversation (on by default) |
| `/stop` (or `/cancel`) | Stop the current reply and clear the queue |
| `/kirocrew dashboard [<N>h\|<N>m]` | Presigned dashboard login link — direct messages only, never in a space |
| `/help` | Show the command list |

A message that arrives while a reply is running is handled per `messaging.queue_mode` (`steer` folds it into the running turn, `queue` runs it afterwards). Prefix one message with `/steer <msg>` or `/queue <msg>` to override the mode for that message alone.

Only a leading `/word` token is a command; a pasted path like `/usr/bin/python3 -V` is ordinary chat. An unknown `/word` is answered with "unknown command" rather than sent to the agent.

## Files

Files attached to a message (images, audio, documents) are downloaded and handed to the agent as attachments; audio is transcribed. The same size and count caps apply as on the other messaging channels.

## Tool approval

When a tool needs approval, the bot posts "Approve `tool`? Reply **1** to approve or **2** to deny" together with an Adaptive Card carrying the same two buttons. The typed reply is the primary path: Webex cannot edit a message once it carries a card, so a card's buttons stay visible after the decision, and a press on a stale card is ignored rather than answering a newer prompt. No answer within 5 minutes denies the tool.

`/yolo on` arms the same process-wide auto-approve grant as the dashboard toggle and the other channels, so a grant taken here shows up (and expires) everywhere. Tools denied by policy stay blocked under YOLO.

## Configuration

| Key | Default | Purpose |
|---|---|---|
| `webex.enabled` | `false` | Turns the channel on |
| `webex.bot_token` | `""` | Token fallback if `WEBEX_BOT_TOKEN` isn't set |
| `webex.allowed_emails` | `[]` | Webex emails allowed to message the bot (empty = nobody) |
| `webex.allow_group_rooms` | `false` | Answer in group spaces as well as direct messages |
| `webex.allowed_room_ids` | `[]` | Space IDs the bot may answer in when group spaces are on (empty = none) |
| `webex.reply_in_thread` | `true` | Reply under the message's thread when it has one |
| `webex.wdm_base` | `""` | Pin a regional Webex Device Manager host for the inbound WebSocket; empty discovers the org's own host. Must be an `https` Webex host (`*.wbx2.com`, `*.webex.com`, `*.ciscospark.com`); an outbound proxy belongs in `HTTPS_PROXY` instead |
| `webex.soft_threshold_pct` | `80` | Suggest `/compact` past this usage |
| `webex.hard_threshold_pct` | `95` | Force-compact past this |
| `webex.session_folder` | `""` | Sidebar folder for sessions that start on Webex; created on save, marked with the Webex brand |
| `messaging.queue_mode` | `steer` | How a message that arrives mid-turn is handled (shared across messaging channels) |

Prefer the `WEBEX_BOT_TOKEN` env var over `bot_token`.

## Troubleshooting

| Problem | Fix |
|---|---|
| No reply | Your email isn't in `allowed_emails` or `enabled` is `false` |
| No `Webex channel started` in logs | Token isn't set or is invalid |
| Group-space messages ignored | Set `allow_group_rooms: true` **and** add the space ID to `allowed_room_ids`; @mention the bot in the space |
| `/kirocrew dashboard` refused in a space | By design — a login link is only sent in a direct message |
| WebSocket never connects from a non-US org | Leave `wdm_base` empty so the regional host is discovered; set it only to pin a host your network can reach |
