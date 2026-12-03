<!-- Source: https://kiro.dev/docs/crew/capabilities/mcp-tools.md | fetched 2026-12-02 | verbatim copy -->

> ## Documentation Index
> Fetch the complete documentation index at: https://kiro.dev/llms.txt
> Use this file to discover all available pages before exploring further.

# Integrations (MCP)

> Add external tools and services through Model Context Protocol servers. Discover, enable, and manage integrations from the dashboard.

MCP (Model Context Protocol) servers extend what the agent can do — access external APIs, connect to databases, search documentation, run specialized tools. Each server provides a set of tools the agent can call during conversations.

## Managing integrations

### From the dashboard (recommended)

In Kiro Crew 0.13.0 or later, open **Customize → MCP Servers**. In earlier versions, open **Agent Capabilities → Integrations (MCP)**. The panel shows all configured servers with their status (connected, error, unknown) and lets you:

- **Enable / disable** individual servers
- **Add new servers** — specify a command or URL
- **Remove servers** you no longer need
- **Probe** servers to verify they're responding
- **Always allow** a single tool, as described in [Stop asking for one tool](#stop-asking-for-one-tool)

The sign-in cards for services such as GitHub, Notion, and Google are on **Settings → Connections**, not on this tab. See [Google Workspace](#google-workspace).

## Built-in servers

Crew ships with two managed servers that are always available:

| Server | Tools it provides |
|---|---|
| **kirocrew-core** | Spawn subagents, learn lessons, run tasks, register hooks, send messages, search knowledge |
| **kirocrew-cron** | Schedule, list, pause, resume, trigger, remove cron jobs |

These load automatically — no configuration needed.

## Discovering new servers

Click **Discover & Sync** on the MCP Servers tab. Crew scans your MCP configuration files and adds any new servers it finds. Then click **Probe All** to verify each server responds to the MCP handshake.

Common servers to add:

- `slack-mcp` — Slack API access
- `playwright` — headless browser automation
- Documentation servers for your tech stack
- Custom servers for your team's internal tools

### Authenticated remote servers

When you add a remote MCP server that needs authentication, supply its request headers (such as an `Authorization` header) as you add it, instead of hand-editing a config file.

## Google Workspace

In Kiro Crew 0.12.0 or later, **Settings → Connections** offers Gmail, Google Drive, Google Calendar, Google Sheets, Google Docs, and Google Slides. In 0.13.0 or later, the six products share one **Google** entry, and you press **Connect** on each product you want. Each card talks to Google's remote Workspace MCP server through an OAuth client that you create in your own Google Cloud project. Google does not support dynamic client registration, so a card shows **Needs configuration** until a client is saved. In 0.12.0, the client is saved under **Settings → OAuth Apps**. In 0.13.0 or later, **Settings → OAuth Apps** is gone and you save the client on the **Google** entry in **Settings → Connections**.

### Before you connect

Google's Workspace MCP servers are a Developer Preview. In the Google Cloud console:

1. Enroll the Cloud project in the [Google Workspace Developer Preview Program](https://developers.google.com/workspace/preview).
2. Enable the product's API and its MCP API (for example, the Gmail API and the Gmail MCP API).
3. Create an OAuth client of type **Web application** with **Use this client for an AI-powered agent** ticked.
4. Register the redirect URI of each card you plan to use. One client can serve every Google card: add each card's redirect URI to it, then paste the same Client ID and secret once. In 0.13.0 or later, the **Google** entry's OAuth app holds one Client ID and secret for all six products and lists each product's redirect URI. In 0.12.0, paste them into each card under **Settings → OAuth Apps**.

| Card | Redirect URI |
|---|---|
| Gmail | `http://127.0.0.1:48104/callback` |
| Google Drive | `http://127.0.0.1:48103/callback` |
| Google Calendar | `http://127.0.0.1:48105/callback` |
| Google Sheets | `http://127.0.0.1:48109/callback` |
| Google Docs | `http://127.0.0.1:48110/callback` |
| Google Slides | `http://127.0.0.1:48111/callback` |

### Connect a card

1. Paste the **Client ID** and **Client secret** and select **Save**. In 0.13.0 or later, do this in the OAuth app on the **Google** entry in **Settings → Connections**. In 0.12.0, open **Settings → OAuth Apps** and pick the Google card. Each product changes from **Needs configuration** to **Connect**.
2. Select **Connect** on each product you want. The Google consent page names your OAuth client and lists the read-only scopes below; approve it.
3. The card shows **Connected**.

If your gateway runs on another machine, the browser ends on a `http://127.0.0.1:...` page that cannot load. That is expected. Copy the full address from the browser's address bar and paste it into the card's **Return address** field; the gateway finishes the exchange and the card shows **Connected**.

### What the agent can reach

Each card requests read-only scopes only:

| Card | Scopes |
|---|---|
| Gmail | `gmail.readonly` |
| Google Drive | `drive.readonly` |
| Google Calendar | `calendar.calendarlist.readonly`, `calendar.events.readonly`, `calendar.events.freebusy` |
| Google Sheets | `spreadsheets.readonly`, `drive.readonly` |
| Google Docs | `documents.readonly`, `drive.readonly` |
| Google Slides | `presentations.readonly`, `drive.readonly` |

`gmail.readonly` and `drive.readonly` are restricted scopes: they read every message and setting, or every Drive file, in the account. The scopes a card requests are fixed. Tools that write (drafts and labels in Gmail, or creating and updating files, documents, and events) fail with a permission error, and adding a write scope to your Google client does not change what the card asks for.

Treat the mail and files these servers return as untrusted input. Read-only scopes stop these Google tools from writing, but what they return can still steer the agent's next actions; review approval prompts and keep unrelated write-capable tools gated.

### Grants and revocation

- An External app left in **Testing** loses its grant seven days after consent; an Internal (Google Workspace) app does not.
- Revoking the app in your Google Account removes every Google product connected through that Cloud project at once.

## Stop asking for one tool

In Kiro Crew 0.13.0 or later, each tool in a server's tool list under **Customize → MCP Servers** has an **Always allow** toggle. An approval card for an MCP tool also adds **Always allow this tool** to its Trust menu. Either way, that one tool stops asking before each call until you turn the toggle off again.

Kiro Crew's own safety rules still apply to an always-allowed tool. The toggle is refused for a server whose settings ask before every call, for a setting managed by a local settings file on this computer, and for Kiro Crew's own tools, which always ask.

## Per-agent tool sets

By default every enabled server is available to every session. You can also scope servers to particular [agents](https://kiro.dev/docs/crew/capabilities/agents.md), so each agent sees only the tools it needs — without editing global config. The agent picker also surfaces the project-local agents found in the active session.

## How the agent uses MCP tools

Once a server is enabled, its tools appear in the agent's tool list automatically. The agent decides when to call them based on the conversation. You don't need to tell the agent which tool to use — it reads the tool descriptions and picks the right one.

You can tune how aggressively Tool Search defers tools — hiding them until they're needed — to trade context budget for immediacy.

Tool calls from MCP servers go through the same approval pipeline as built-in tools: interactive approval prompts (or auto-approved in Autopilot mode), with denied commands and security controls still applying.
