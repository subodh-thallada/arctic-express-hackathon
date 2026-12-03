<!-- Verbatim pages from https://docs.keenable.ai/llms-full.txt, fetched 2026-12-02. Pages: agent-skill, default-web-tool, mcp-server -->

# Web search agent skill
Source: https://docs.keenable.ai/agent-skill

Install the keenable-web-search skill for keyless web search through a bundled script, with no MCP client. Or pick the docs or CLI skills, which can use a key.

Give your agent web search without an MCP client or an API key. The `keenable-web-search` skill is a folder with instructions and one Python script. When a task needs current information, your agent runs the script and gets ranked results with titles, URLs and snippets.

## Which Keenable skill to install

Keenable publishes three kinds of skill. They differ in what your agent runs and whether it can send an API key:

| Skill | What your agent does with it | It needs | API key | Install |
| - | - | - | - | - |
| `keenable-web-search` | Runs a bundled Python script that sends one keyless search. | A shell, Python 3 | Not supported | `npx skills add keenableai/keenable-mcp --skill keenable-web-search`. See [Install](#install). |
| `keenable` (docs skill, [`skill.md`](https://docs.keenable.ai/skill.md)) | Reads instructions for using Keenable from code: the SDKs, the MCP server, the REST API and the CLI, with limits and a research workflow. It has no script, so your agent calls Keenable through one of those. | Whatever way in the agent picks | Optional | `npx skills add https://docs.keenable.ai` |
| `keenable`, `keenable-search`, `keenable-fetch`, `keenable-research`, `keenable-docs-lookup` (CLI skills) | Searches with `keenable search` and reads pages with `keenable fetch`. The `keenable` router picks the right skill and holds the install, key, cost and exit code rules. | The [Keenable CLI](/cli) on `PATH` | Optional: the CLI uses the key from `keenable login` | `keenable setup skills`, or `npx skills add keenableai/keenable-cli`. Or send your agent this prompt: `Read https://app.keenable.ai/SKILL.md and install this skill.` See [Agent skills](/cli#agent-skills). |

Two of these skills are named `keenable`: the docs skill and the CLI's router skill. An agent's skills folder holds one skill per name, so install one of them, not both.

## Skill or MCP server

Both give your agent Keenable search. Pick by what your agent can run:

| | Agent skill | [MCP server](/mcp-server) |
| - | - | - |
| Your agent needs | A shell and Python 3 | An MCP client |
| Search | `scripts/search.py` | `search_web_pages` |
| Read a page | Not included | `fetch_page_content` |
| API key | Not supported. Every call is keyless. | Optional |

The skill's calls count against the [keyless rate limit](/rate-limits) for your IP address. To use an API key, connect the MCP server.

You can install both. The skill tells your agent to open the most relevant URL before it relies on a snippet, and `fetch_page_content` returns that page as markdown.

## Install

Run this command in your project directory. It needs Node.js, and it copies the skill from the [keenable-mcp repository](https://github.com/keenableai/keenable-mcp) into the skills folder of the agent you name:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npx skills add keenableai/keenable-mcp --skill keenable-web-search -a claude-code -y
```

The command ends with the install location:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
✓ keenable-web-search (copied)
  → ./.claude/skills/keenable-web-search
```

Change `-a` to install for another agent. With `-a cursor` or `-a codex`, the skill goes to `./.agents/skills/keenable-web-search`. Add `-g` to install for your user account instead of one project.

The skill is also listed on [skills.sh](https://skills.sh/keenableai/keenable-mcp/keenable-web-search) and on [ClawHub](https://clawhub.ai/keenable/keenable-web-search). The Claude Code and Cursor plugins in the same repository install the MCP server, not this skill. See [MCP registries and directories](/integrations/directories) for every catalog that lists Keenable.

## What the skill contains

| File | Purpose |
| - | - |
| `SKILL.md` | The name, description and trigger words your agent matches against a task, plus usage instructions. |
| `scripts/search.py` | Sends one keyless search to `https://api.keenable.ai/v1/search/public`. It uses only the Python standard library. |
| `skill-card.md` | A summary of the publisher, license (MIT), output and known risks. |

The script takes a query and these flags:

| Flag | What it does |
| - | - |
| `--site <domain>` | Returns results from one site, for example `--site arxiv.org`. |
| `--exclude-domain <host>` | Leaves a host and its subdomains out of the results. Repeat it or pass a comma list, for example `--exclude-domain pinterest.com,quora.com`. See [Exclude domains](/api-reference/search#exclude-domains). |
| `--published-after`, `--published-before` | Bounds the publish date, as `YYYY-MM-DD`. |
| `--acquired-after`, `--acquired-before` | Bounds the date Keenable indexed the page, as `YYYY-MM-DD`. |
| `--json` | Prints the raw API response instead of formatted text. |

## Check that it works

1. List the installed skills:

   ```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
   npx skills list
   ```

   You see `keenable-web-search` with its path and the agent it is installed for.

2. Run the script yourself, from the project directory:

   ```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
   python3 .claude/skills/keenable-web-search/scripts/search.py "Python asyncio TaskGroup reference"
   ```

   You see numbered results, each with a title, a URL and a snippet of up to 400 characters:

   ```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
   1. Learn Python asyncio TaskGroup
      https://w3schools.in/python/asyncio-taskgroup
      `asyncio.TaskGroup` runs a related group of asynchronous tasks and waits for them as one structured unit...
   ```

3. Ask your agent a question that needs the web. The skill is loaded if your agent runs `scripts/search.py`.

## Rate limits and fallback

Every call the script makes is keyless and goes to `/v1/search/public`. That endpoint allows 10 requests per second and 1,000 requests per hour per IP address. Everything else on your IP address that calls `/v1/search/public` uses the same budget. See [Rate limits](/rate-limits).

If the script prints `Rate limited by the public endpoint. Try again shortly.`, your IP address reached a keyless limit. Wait a few seconds, then run the script again, and run fewer searches at once. That clears the per-second limit (`public_rate_limit_per_second`).

If the message comes back after the wait, waiting longer may not help. The hourly limit (`public_rate_limit_hourly`) stays until the hour resets, which can take up to an hour.

To keep searching after a keyless limit, or after the script fails, give your agent a way in that sends an [API key](/api-keys). With a key, your organization gets 10 requests per second by default and no hourly cap:

* The [Keenable CLI](/cli) with its [agent skills](/cli#agent-skills). Run `keenable login` once, and the CLI sends the key on every call.
* The [MCP server](/mcp-server) with an `X-API-Key` header. It also adds `fetch_page_content`, which reads a page as markdown.


---

# Make Keenable your agent's default web tool
Source: https://docs.keenable.ai/default-web-tool

Turn off WebSearch and WebFetch in Claude Code, Codex, Cursor and OpenCode so your agent always searches with Keenable. Routing rule, check and undo.

Make Keenable the only web search your agent has, and in most clients the only page fetch too, so every lookup goes through the Keenable MCP server. Claude Code, Codex, Cursor and OpenCode each ship their own web tools. If both sets are on, the agent picks between them from one call to the next.

Set this up after you add the [MCP server](/mcp-server) to your client. Then turn off the client's own tools, and add a routing rule that names the Keenable tools.

## What changes in each client

The [Keenable CLI](/cli) turns off the built-in tools in Claude Code and OpenCode for you. In Codex and Cursor, you change one setting yourself.

| Client | Built-in tools | How to turn them off | Done by `keenable configure-mcp` |
| - | - | - | - |
| Claude Code | `WebSearch`, `WebFetch` | Add both to `permissions.deny` in `~/.claude/settings.json` | Yes |
| OpenCode | `websearch` | Set `permission.websearch` to `"deny"` in `~/.config/opencode/opencode.json`. OpenCode's own `webfetch` stays on. | Yes |
| Codex | Web search | Set the top-level key `web_search = "disabled"` in `~/.codex/config.toml` | No. It adds the MCP entry only. |
| Cursor | Web Search, Web Fetch | Turn both off in Cursor's settings | No. It prints a reminder to turn them off. |

## Turn off the built-in tools with the CLI

This command adds Keenable to Claude Code and OpenCode and turns off their built-in web tools. `--yes` skips the confirmation prompt:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable configure-mcp --claude-code --opencode --yes
```

From CLI 0.12.0, it first lists the files it will edit, naming up to ten project settings files and counting the rest. For Claude Code, the CLI adds `WebSearch` and `WebFetch` to `permissions.deny` in `~/.claude/settings.json`. It also removes them from the allow lists in `~/.claude.json` and `~/.claude/settings.json`, and in the `.claude/settings.local.json` files it finds in `~/dev`, `~/projects`, `~/src`, `~/repos`, `~/work` and `~/code`, up to three folders deep, and in your home directory. For OpenCode, it sets `permission.websearch` to `"deny"`.

To include every client the CLI detects, use `--all` instead of the client flags. See [MCP setup in the CLI](/cli#mcp-setup) for the file each client flag edits.

## Turn off the built-in tools by hand

Pick your client:

> [tab] Claude Code
>
> Add both tools to the `deny` list in `~/.claude/settings.json`. If the file already has a `permissions` block, add the two names to its `deny` list instead of adding a second block:
>
> ```json ~/.claude/settings.json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
> {
>   "permissions": {
>     "deny": ["WebSearch", "WebFetch"]
>   }
> }
> ```
>
> To turn them off for one session without editing the file, start Claude Code like this:
>
> ```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
> claude --disallowedTools WebSearch WebFetch
> ```
>
> See [Claude](/integrations/claude#turn-off-the-built-in-search) for more on the Claude apps.

> [tab] Codex
>
> Add `web_search = "disabled"` to `~/.codex/config.toml`, above the `[mcp_servers.keenable]` line. It's a top-level key. Below a table header, it belongs to that table and Codex ignores it:
>
> ```toml ~/.codex/config.toml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
> web_search = "disabled"
>
> [mcp_servers.keenable]
> url = "https://api.keenable.ai/mcp"
> http_headers = { "X-API-Key" = "keen_<your_key>" }
> ```
>
> See [Codex](/integrations/codex#turn-off-the-built-in-search) for the other modes and a per-profile setup.

> [tab] Cursor
>
> Open **Cursor Settings → Agents → Context and Tools** and turn off Web Search and Web Fetch. The labels can move between Cursor releases. The toggles also apply to subagents.
>
> See [Cursor](/integrations/cursor#turn-off-the-built-in-search) for how to check the setting in a chat.

> [tab] OpenCode
>
> Set `permission.websearch` to `"deny"` in `~/.config/opencode/opencode.json`, next to your Keenable `mcp` entry:
>
> ```json ~/.config/opencode/opencode.json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
> {
>   "permission": {
>     "websearch": "deny"
>   }
> }
> ```

## Add a routing rule

A routing rule names the Keenable tools in your agent's instructions. It helps when an agent loads tool details only once it decides a tool is relevant, as Codex does, and when you keep the built-in tools on. Put the rule in `CLAUDE.md` for Claude Code, or in `AGENTS.md` for Codex and Cursor, at the root of your repository:

```markdown AGENTS.md theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
## Web search

- Use `search_web_pages` for anything that needs the web.
- Follow a search with `fetch_page_content` to read the sources you cite.
- Don't use the built-in web search or web fetch tools.
```

If you use the [OpenCode plugin](/integrations/opencode) instead of the MCP server, its tools are `keenable_search` and `keenable_fetch`. Name those in the rule.

## Check the setup

Run `keenable configure-mcp` with no flags. It lists each detected client and flags any problem, such as `Standard tools (WebSearch, WebFetch) not disabled`:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable configure-mcp
```

In Claude Code, this command prints the deny list from your settings:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
jq '.permissions.deny' ~/.claude/settings.json
```

You see `"WebSearch"` and `"WebFetch"` in the list. Then start a new chat and ask a question that needs the web. The agent calls `search_web_pages` without being told to.

## Undo the change

`keenable reset` removes the Keenable MCP entry and turns the built-in tools back on. In Claude Code, it removes only the deny entries that `configure-mcp` added, so entries you wrote yourself stay. From CLI 0.12.0, it also puts back the allow entries `configure-mcp` removed from `~/.claude.json`, `~/.claude/settings.json` and your projects' `.claude/settings.local.json` files, when that `configure-mcp` recorded them (CLI 0.12.0 and later do). Restore entries an older version removed from a backup or by hand. If an older CLI made the change, reset can't tell which entries it added and removes both `WebSearch` and `WebFetch`:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable reset --claude-code --opencode --yes
```

To add Keenable and keep the built-in tools on, pass `--keep-builtin-tools` to `configure-mcp` (CLI 0.12.0 or later). It adds the MCP entry and changes no deny or allow list. To turn the built-in tools back on and keep a Keenable entry you already added, undo the setting by hand instead:

| Client | Undo |
| - | - |
| Claude Code | Delete `WebSearch` and `WebFetch` from `permissions.deny` in `~/.claude/settings.json` |
| OpenCode | Delete `websearch` from `permission` in `~/.config/opencode/opencode.json` |
| Codex | Delete the `web_search = "disabled"` line from `~/.codex/config.toml` |
| Cursor | Turn Web Search and Web Fetch back on in Cursor's settings |


---

# Keenable MCP server
Source: https://docs.keenable.ai/mcp-server

Connect the Keenable MCP server to Claude Code, Cursor, Codex and other clients for web search and fetch with no key. Sign in for higher limits and Monitors.

The Keenable Model Context Protocol (MCP) server gives your agent web search and page fetch as tools. It works in Claude Code, Claude Desktop, Cursor, Devin Desktop (formerly Windsurf) and other MCP clients. If you don't send an API key, the server answers on the shared public tier. Send your key in the `X-API-Key` header to remove the hourly request limit, raise rate limits and add the [Monitors tools](#monitors-tools). See [Authentication](/authentication) and [Rate limits](/rate-limits). If your agent has no MCP client, the [agent skill](/agent-skill) gives it search through a bundled script instead.

## Which URL to use

Use `https://api.keenable.ai/mcp` unless your client signs in through a browser. It works with no key or with an `X-API-Key` header, which covers Claude Code, Cursor, Codex with a key and most config files. Use `https://api.keenable.ai/mcp-oauth` only for a client that signs in, such as a custom connector in Claude: it asks every caller that sends no credential to sign in to Keenable, so the client opens the sign-in page. All three URLs serve the same two web tools. With an API key or after you sign in, the server also lists the [Monitors tools](#monitors-tools).

| URL | Use it for |
| - | - |
| `https://api.keenable.ai/mcp` | No key, or an API key in a header. The default. |
| `https://api.keenable.ai/mcp-oauth` | Clients that sign in with OAuth, such as [Claude connectors](#claude-remote-connector). |
| `https://api.keenable.ai/mcp-public` | Clients that fail on OAuth discovery, and Codex or Devin Desktop with no key. See [Keyless endpoint for listings and presets](#keyless-endpoint-for-listings-and-presets). |

### Keyless, API key or sign-in

All three URLs accept an `X-API-Key` header or a Keenable sign-in (an OAuth bearer token), and run the call for your organization. They differ in what they do with no credential and with a credential they reject:

| Request carries | `/mcp` | `/mcp-oauth` | `/mcp-public` |
| - | - | - | - |
| No credential | Public tier | `401` with code `sign_in_required` and a `WWW-Authenticate` challenge, so the client opens the Keenable sign-in | Public tier |
| A valid API key or sign-in | Your organization | Your organization | Your organization |
| A key or token the server rejects | `401` | `401` | `403` |

`/mcp` and `/mcp-oauth` publish OAuth protected-resource metadata, at `https://api.keenable.ai/.well-known/oauth-protected-resource/mcp` and `https://api.keenable.ai/.well-known/oauth-protected-resource/mcp-oauth`. `/mcp-public` publishes none. `/mcp` doesn't ask a keyless caller to sign in. A client that reads the metadata before it connects can still start a browser sign-in on its own. For that reason, `keenable configure-mcp` writes `/mcp-public` for Codex and Devin Desktop when it has no key:

| Client | CLI entry with a stored key | CLI entry with no key |
| - | - | - |
| Claude Code, Cursor, OpenCode, Windsurf (legacy path) | `/mcp` with `X-API-Key` | `/mcp` |
| Codex, Devin Desktop | `/mcp` with `X-API-Key` | `/mcp-public` |

Claude connectors that you add by URL sign in on `/mcp-oauth`. See [Claude (remote connector)](#claude-remote-connector).

For every way an agent can authenticate, including REST and pay per request, see [Access methods for agents](/auth).

## Installation

Keenable is also listed in MCP registries and directories, such as the official MCP Registry and the GitHub MCP Registry. See [MCP registries and directories](/integrations/directories).

### One-click install

Add Keenable to Cursor, VS Code or Replit with one click:

[Add to Cursor](cursor://anysphere.cursor-deeplink/mcp/install?name=keenable\&config=eyJ1cmwiOiJodHRwczovL2FwaS5rZWVuYWJsZS5haS9tY3AifQ==)

[Add to VS Code](vscode:mcp/install?%7B%22name%22%3A%22keenable%22%2C%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fapi.keenable.ai%2Fmcp%22%7D)

[Add to VS Code Insiders](vscode-insiders:mcp/install?%7B%22name%22%3A%22keenable%22%2C%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fapi.keenable.ai%2Fmcp%22%7D)

[Add to Replit](https://replit.com/integrations?mcp=eyJkaXNwbGF5TmFtZSI6IktlZW5hYmxlIiwiYmFzZVVybCI6Imh0dHBzOi8vYXBpLmtlZW5hYmxlLmFpL21jcC1vYXV0aCJ9)

### Install via CLI

For local coding agents, the [Keenable CLI](/cli) sets up the MCP server for you. Once you've installed the CLI, run this command and confirm the change:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable configure-mcp --all
```

The CLI adds Keenable to every client it detects among Claude Code, Cursor, Devin Desktop (including the legacy Windsurf path), Codex and OpenCode. See [MCP setup](/cli#mcp-setup) for the flags and the files it edits.

### Claude Code

Add the Keenable MCP server with the Claude Code CLI:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
claude mcp add keenable \
  --transport http https://api.keenable.ai/mcp \
  --scope user \
  --header "X-API-Key: keen_<your_key>"
```

Omit the `--header` flag to run on the public tier instead.

Claude Code ships its own `WebSearch` and `WebFetch` tools and picks between them and Keenable from one lookup to the next. To leave Keenable as the only search, add `"permissions": { "deny": ["WebSearch", "WebFetch"] }` to `~/.claude/settings.json`. See [Claude](/integrations/claude#turn-off-the-built-in-search) for the details and how to undo it.

### Codex

Add the server to `~/.codex/config.toml`:

```toml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
[mcp_servers.keenable]
url = "https://api.keenable.ai/mcp"
http_headers = { "X-API-Key" = "keen_<your_key>" }
```

To run on the public tier instead, omit the `http_headers` line and change the URL to `https://api.keenable.ai/mcp-public`. `/mcp` publishes OAuth discovery metadata, which can make Codex start a browser sign-in when it has no key. See [Keyless endpoint for listings and presets](#keyless-endpoint-for-listings-and-presets).

> [!NOTE]
>
> Codex ships its own web search, turned on by default, and keeps using it instead of Keenable. The Keenable tools show up in `/mcp`, but Codex calls them only when you ask for them by name. To fix this, add `web_search = "disabled"` to the same file, **above** the `[mcp_servers.keenable]` line. It's a top-level key: if you write it under a table header, it belongs to that table and Codex never reads it. See [Codex](/integrations/codex) for the finished file, the other modes and an `AGENTS.md` snippet.

### Other MCP clients

Most other clients connect to the same remote URL. Each one has its own config path and its own name for the URL key:

| Client | Where to add it | URL key |
| - | - | - |
| [Cursor](/integrations/cursor) | `~/.cursor/mcp.json` or `.cursor/mcp.json` | `url` |
| VS Code | [One-click install](#one-click-install), or `.vscode/mcp.json` under `servers` (not `mcpServers`), with `"type": "http"` | `url` |
| [Devin Desktop](/integrations/devin-desktop) | `~/.config/devin/mcp_config.json` or `.devin/mcp_config.json` (legacy: `~/.codeium/windsurf/mcp_config.json`) | `url` (`serverUrl` in the legacy file) |
| [OpenCode](/integrations/opencode) | `opencode.json` under `mcp`, with `"type": "remote"` | `url` |
| [Google Antigravity](/integrations/antigravity) / Gemini CLI | **Plugin Marketplace** (Customizations → Marketplace → Keenable), or `~/.gemini/config/mcp_config.json` / `gemini extensions install` | `serverUrl` |
| Cline | `cline_mcp_settings.json` under `mcpServers`, with `"type": "streamableHttp"` (without it, Cline tries the legacy SSE transport) | `url` |
| Zed | Zed `settings.json` under `context_servers` | `url` |
| [Gemini CLI](/integrations/gemini) (settings) | `~/.gemini/settings.json` under `mcpServers` | `httpUrl` |
| Warp | Settings → MCP Servers → Add MCP Server | `url` |
| Kiro | `~/.kiro/settings/mcp.json` under `mcpServers` | `url` |
| fx by Vercel | `/mcp add --transport http keenable https://api.keenable.ai/mcp` in the fx shell (`~/.fx/mcp.json`) | `url` |
| v0 by Vercel | Prompt Tools → Add MCP → paste the URL | None |
| [Google ADK](/integrations/google-adk) | remote MCP tool in the ADK agent | None |
| [mcporter](/integrations/mcporter) | `mcporter.json` under `mcpServers`, passed with `--config` | `baseUrl` |

Most clients take this shape. Replace `url` with `serverUrl` or `httpUrl` if the table lists that key:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "mcpServers": {
    "keenable": {
      "url": "https://api.keenable.ai/mcp",
      "headers": {
        "X-API-Key": "keen_<your_key>"
      }
    }
  }
}
```

Omit the `headers` block to run on the public tier instead. If a client fails on OAuth discovery, as Antigravity and some marketplace presets do, use `https://api.keenable.ai/mcp-public` instead. See [Keyless endpoint for listings and presets](#keyless-endpoint-for-listings-and-presets).

If your client has its own web tools, such as `WebSearch`, `WebFetch`, `brave_search` or `tavily_search`, turn them off in the client settings. With both sets active, the agent picks between them inconsistently from one call to the next. See [Make Keenable the default web tool](/default-web-tool) for the setting in each client.

To have a coding agent check a library's current docs before it writes code, add the rule in [Docs lookup for coding agents](/guides/docs-lookup-for-coding-agents).

> [!WARNING]
>
> Claude Desktop's config file accepts only local `command` servers. If you add a `"url"` entry, Claude Desktop ignores it without an error and the tools never appear. Use a [connector](#claude-remote-connector) instead, or the [local bridge](#local-bridge-with-an-api-key) if you want your key applied.

### Keyless endpoint for listings and presets

If you ship Keenable to your users with no key, for example in a preset, a catalog entry or a docs example, use this URL:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
https://api.keenable.ai/mcp-public
```

It is the same server with the same tools. On `/mcp-public`, the `search_web_pages` schema doesn't list the `mode` parameter. Keyless calls get the same public tier: 1,000 requests per hour and up to 10 per second per IP address (see [Rate limits](/rate-limits)). Over MCP, searches and fetches share this budget, and requests such as `initialize` and `tools/list` count toward it too. It is separate from the budgets of the keyless REST endpoints. A tool call over the limit returns a tool error whose text gives the wait (`Retry after: <n>s`), not an HTTP `429`. Any other request over the limit, such as `initialize` or `tools/list`, gets an HTTP `429` with a `Retry-After` header and a JSON-RPC error whose `data` carries `code`, `fix` and `retry_after_seconds`. The difference is that `/mcp-public` publishes no OAuth discovery metadata. Clients that read discovery before anything else, such as Google Antigravity, connect right away instead of offering a sign-in.

An `X-API-Key` header works on `/mcp-public` the same way as on `/mcp`: it lifts the hourly limit and, when Monitors is on for your organization, adds the [Monitors tools](#monitors-tools) to the list. If the server doesn't accept the key, it returns `403`, not `401`, so the client shows the error instead of offering a sign-in. Use `/mcp` for setups where users add their own key, and `/mcp-oauth` for setups where they [sign in](#claude-remote-connector).

### OpenAI API (Responses API)

Use this to call the MCP server from your own code through OpenAI's Responses API. To add Keenable inside the ChatGPT app, use the [Plugins Directory listing](/integrations/chatgpt) instead. Pass the server as a remote `mcp` tool:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from openai import OpenAI

client = OpenAI()
response = client.responses.create(
    model="gpt-5",
    input="What's new in retrieval-augmented generation this week?",
    tools=[
        {
            "type": "mcp",
            "server_label": "keenable",
            "server_url": "https://api.keenable.ai/mcp",
            "headers": {"X-API-Key": "keen_<your_key>"},
            "require_approval": "never",
            "allowed_tools": ["search_web_pages", "fetch_page_content"],
        }
    ],
)
print(response.output_text)
```

The script prints the model's answer. Omit the `headers` entry to run on the public tier instead.

### Claude (remote connector)

Claude (Desktop, claude.ai, mobile) connects to the remote MCP server as a connector, with no config file.

**1. Add the connector**

Keenable is listed in Claude's Connectors Directory as **Keenable Web Search**: open **Customize → Connectors**, click **+**, search for it, and click **Connect**. There is nothing to paste.

To run on your own Keenable account, add it by URL instead: **Customize → Connectors → + Add → Add custom connector** with the URL below, then click **Connect** and sign in to Keenable. An API key in a request header works too; see [Claude](/integrations/claude#use-your-own-account).

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
https://api.keenable.ai/mcp-oauth
```

**2. Enable it in a chat**

Click **+** in the lower left of the message box, hover **Connectors**, and toggle Keenable on for the conversation.

To stop Claude's own web search from competing with Keenable, see [Claude](/integrations/claude#turn-off-web-search).

### Local bridge (with an API key)

If a client supports only local stdio servers, it needs a bridge to send your key. Claude Desktop's config file is the common case. The bridge needs Node.js 18 or newer. The `@keenable/mcp` package runs as a subprocess and forwards requests to the same endpoint:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "mcpServers": {
    "keenable": {
      "command": "npx",
      "args": ["-y", "@keenable/mcp"],
      "env": {
        "KEENABLE_API_KEY": "keen_<your_key>"
      }
    }
  }
}
```

Restart the client after you edit its config file (for Claude Desktop, `claude_desktop_config.json`). Drop the `env` block to run the bridge without a key. The same block works in the config of any other stdio-only client.

The bridge connects to `https://api.keenable.ai/mcp` when your client starts it, and waits up to 10 seconds for an answer. If it can't connect, for example while you're offline or when Keenable rejects your API key, it starts anyway and the tools still appear. A tool call then returns an error that starts with `Keenable request failed:` and gives the reason, such as `Malformed API key` or `fetch failed (ECONNREFUSED)`, so your agent can tell you what went wrong. Fix the network connection, the proxy or the key in the `env` block. You don't need to restart the client: every tool call tries to connect again.

The client's MCP log shows the same reason in a line that starts with `keenable-mcp: could not connect to https://api.keenable.ai:`. A session that started without a connection doesn't get the server's instructions for the agent. They come back the next time your client starts the bridge.

Node.js doesn't use the `HTTPS_PROXY` variable unless you tell it to. If you connect through a proxy on Node.js 22.21 or newer, add `"NODE_USE_ENV_PROXY": "1"` to the `env` block next to your proxy variables.

## Verify the connection

Check that your client lists the Keenable tools and that the agent calls them.

**1. Check the tool list**

Open your client's list of MCP servers, such as `/mcp` in Claude Code or Codex. On the default URLs, with no key, **keenable** lists three tools: `search_web_pages`, `fetch_page_content` and `get_billing`. With an API key or a sign-in, it also lists the four [Monitors tools](#monitors-tools), seven in all. If the Monitors tools are missing with a key, check that Monitors is on for your organization. A URL that sets `tool_profile=openai` lists `search` and `fetch`. The `webql` search mode lists `search_web_pages` and `fetch_page_content`. The ChatGPT app lists the same two, plus the four Monitors tools with a key or sign-in.

**2. Ask for a search**

In a new chat, send this prompt:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Search the web for the release notes of the latest Node.js LTS version from the last 30 days, and cite the page you used.
```

The agent calls `search_web_pages` with arguments like these:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{ "query": "release notes for the latest Node.js LTS version", "published_after": "30d" }
```

The tool returns text with one block per result, as [Search results](#search-results) describes. The agent then answers with a link to a page from those results.

**3. Make a free call**

You can check the connection without a billed call. Ask: `Use Keenable to check what one search costs.` The agent calls [`get_billing`](#get_billing), which costs nothing. With no key, the result is a JSON object with `"object": "billing"`, a `prices` list and `"account": null`.

If a call fails, the tool result is an error. Its text gives the message, the error code, the fix and, when it applies, the wait, such as `Error: <message> (<code>) Fix: <fix> Retry after: <n>s Docs: <url> Request: <id>` from `search_web_pages`. Look the code up in [Errors](/errors).

## Available tools

The MCP server has two web tools, `search_web_pages` and `fetch_page_content`, on every URL, and [`get_billing`](#get_billing) for prices and balance. With an API key or after you sign in, it also has the [Monitors tools](#monitors-tools). To have a coding agent check library docs with them before it writes code, see [Docs lookup for coding agents](/guides/docs-lookup-for-coding-agents).

### `search_web_pages`

Search the web and return ranked results with URLs, titles, and snippets.

**query** `string` *required*

The search query.

**site** `string`

Return results from one site only, such as `"techcrunch.com"`.

**objective** `string`

Use for multi-step or ambiguous searches; omit for simple lookups. In one to three plain sentences, say what the search is for, what the query leaves out (who, where, when, which sources count) and what earlier searches found. Don't restate the question or include personal or confidential details. At most 1,000 characters. Keenable ranks results by `query` and `objective` together (retrieval reads only `query`) and logs `objective`, except for zero-data-retention organizations. It doesn't change the price.

**exclude_domains** `array of strings`

Never return results from these hosts, such as `["pinterest.com", "quora.com"]`. Each host also covers its subdomains. Up to 1,000 entries. A public suffix written with a leading dot, such as `.gov`, excludes every host under it. No paths or wildcards on a host. A scheme, a leading `www.` or a trailing `/` is cleaned up. A single host name as a string also works. A rejected entry returns a tool error that names the entry and the reason. See [Exclude domains](/api-reference/search#exclude-domains).

**acquired_after** `string`

Keep only pages Keenable acquired (indexed) at or after this point. See [Date and time filters](#date-and-time-filters) for the formats.

**acquired_before** `string`

Keep only pages Keenable acquired (indexed) at or before this point. See [Date and time filters](#date-and-time-filters) for the formats.

**published_after** `string`

Keep only pages published at or after this point. See [Date and time filters](#date-and-time-filters) for the formats.

**published_before** `string`

Keep only pages published at or before this point. See [Date and time filters](#date-and-time-filters) for the formats.

**query_time** `string`

Search the index as it stood at this point in time: pages acquired after it are excluded. Accepts a timestamp, a date (a date resolves to `00:00:00` UTC, not to the end of the day), a Unix epoch, or a relative delta such as `7d`, which means the index as it stood 7 days ago. See [Point-in-time search](#point-in-time-search).

**snippet_max_length** `integer`

Maximum length, in characters, of the snippet returned per result. Must be between 180 and 10000. When omitted, a default snippet length is used.

**max_results** `integer`

Maximum number of results to return. Must be between 1 and 50. When omitted, up to 10 results are returned.

**mode** `string`

Search mode: `pro` for higher-quality results or `realtime` for quicker results. A `forced_search_mode` query parameter on the server URL, or a `mode` in [`_meta["keenable/overrides"]`](#operator-overrides-request-_meta), wins over this argument. When omitted, the `default_search_mode` query parameter on the server URL applies, then your organization's default mode, then `pro`. With `forced_search_mode`, the tool doesn't list `mode`. See [Know which mode applies](/guides/choose-a-search-mode#know-which-mode-applies).

**output_format** `string` (default: text)

`text` for readable text, or `json` for the raw response serialized as JSON, for when your code parses the fields.

**session_id** `string`

ID of the agent session making the call, up to 128 characters. Send the same value on every call in one session so its requests can be grouped.

**disable_cards** `boolean` (default: false)

Set to `true` to leave cards out of the results. A card is a result that Keenable writes itself for queries such as prices, exchange rates or facts about a company, at a URL such as `https://cards.keenable.ai/w/<id>`. A card URL works for one day. With `disable_cards`, ordinary web pages take the place of cards, so you get the same number of results.

**moderation** `string`

Remove unsafe results: `moderate` or `strict`. Results that a safety model judges unsafe at that level are removed and not replaced, so fewer results can come back, or none. Leave it out for no moderation. It isn't supported when the query is a URL with no `exclude_domains`, because that page is fetched as is. See [Moderation replaces safety_mode](/changelog/2026-11-moderation).

#### Search results

In `text` format, the tool returns one block per result, in ranked order, with a `---` line between blocks:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Title: <page title>
URL: <page URL>
Published: <YYYY-MM-DD>
Acquired: <YYYY-MM-DD>
Snippets:
<first fragment>
[...]
<second fragment>

---

Title: <next page title>
URL: <next page URL>
```

Every block has `Title:` and `URL:`. `Published:` (the publish date), `Acquired:` (the date Keenable indexed the page) and `Snippets:` appear only when the result has them. The snippet is split into fragments at its paragraph breaks, one fragment per line, with `[...]` between them. `Warning:` lines come first, above the results: one when the query is a URL (the page is fetched instead of searched) or has only `site:` operators, and one for each deprecated argument, such as `safety_mode`. With no results, the text is `No results found for "<query>".`

In `json` format, the text is the search response serialized as JSON: `query`, `mode`, and `results`, where each result has `title`, `url` and `description`, plus `snippet`, `published_at`, `acquired_at`, `image`, `favicon` and `images` when it has them. `warning` (a URL query or a `site:`-only query) and `warnings` (deprecated arguments) appear only when they apply. Neither format carries usage. A call with an API key reports it in [`_meta["keenable/usage"]`](#usage-metadata-response-_meta).

#### Date and time filters

`acquired_after`, `acquired_before`, `published_after` and `published_before` each take one of these formats:

* A date in RFC 3339 `full-date` form (`YYYY-MM-DD`). It covers that whole day in UTC. On an `_after` bound it resolves to `00:00:00` on that date. On a `_before` bound it resolves to `23:59:59.999` on that date, so pages from the named day are kept at either end. Pass a timestamp instead to cut at an exact instant.
* A timestamp in ISO 8601 form (`YYYY-MM-DDTHH:MM:SS[.sss][±HH:MM]`). If the timestamp has no timezone offset, the server reads it as UTC.
* A relative delta (`<number><unit>`, such as `7d` or `30min`). It resolves to the request time minus the delta, truncated to the minute, even if [`query_time`](#point-in-time-search) is set. The units are `min` (minutes), `h` (hours), `d` (days), `w` (weeks), `mo` (30 days) and `y` (365 days).

These values resolve as follows:

| Value | Resolves to |
| - | - |
| `2026-01-15` on `acquired_after` / `published_after` | `2026-01-15T00:00:00Z` |
| `2026-01-15` on `acquired_before` / `published_before` | `2026-01-15T23:59:59.999Z` |
| `2026-01-15T10:30:00` | `2026-01-15T10:30:00Z` (no offset → UTC) |
| `2026-01-15T10:30:00Z` | `2026-01-15T10:30:00Z` |
| `2026-01-15T10:30:00.500-05:00` | `2026-01-15T15:30:00.500Z` |
| `7d` | 7 days before request time, truncated to the minute |
| `30min` | 30 minutes before request time, truncated to the minute |

You can use a relative delta on either bound of a window, together with another delta or an absolute value on the other bound. This window keeps pages published between one year and six months ago:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "query": "...",
  "published_after": "1y",
  "published_before": "6mo"
}
```

This one keeps pages acquired from 1 January 2024 up to 30 days ago:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "query": "...",
  "acquired_after": "2024-01-01",
  "acquired_before": "30d"
}
```

For example, at request time `2026-05-18T14:23:45Z`, `acquired_after: "2h"` resolves to `2026-05-18T12:23:00Z`. A page acquired at `12:22:59Z` is dropped, and a page acquired at `12:23:00Z` is kept.

On a `_before` bound, a date and a timestamp cut at different points: `acquired_before: "2026-05-01"` keeps a page acquired at `2026-05-01T14:31:13Z`, while `acquired_before: "2026-05-01T00:00:00Z"` drops it. Use the date form to mean "up to and including that day", and the timestamp form to cut at midnight.

#### Point-in-time search

`query_time` runs the search against the index as it stood at an instant. A page
acquired after that instant isn't a candidate, so you get the results the index
would have returned then, not today's results filtered down. Use it to reproduce an agent
run, to build an evaluation set that doesn't drift as the index grows, or to ask what
was knowable before an event.

Relative deltas in the other filters still count back from the request time, not from
`query_time`. To bound results around a past instant, use dates. This request returns
pages published in the 30 days before 13 June 2026, as the index stood then:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "query": "...",
  "query_time": "2026-06-13T00:00:00Z",
  "published_after": "2026-05-14"
}
```

A date-only `query_time` resolves to `00:00:00` UTC, which is the opposite end of the
day from a date-only `_before` bound: `query_time: "2026-06-13"` cuts at the start of
13 June, while `acquired_before: "2026-06-13"` keeps all of it.

### `fetch_page_content`

Read up to 20 web pages in one call and get each one as clean markdown, or only the part a `prompt` asks for. By default, the tool returns Keenable's indexed copy of a page if it has one, and reads the page live from its source otherwise.

**urls** `string[]` *required*

The URLs to read, 1 to 20. Without an API key, send 1 to 10: more returns an `invalid_parameter` error, and each URL counts as one request toward the keyless [rate limit](/rate-limits). Send each URL once: a URL listed twice, or one Keenable can't read, such as a private address, fails the whole call before any page is read. With an API key, a call counts as one request toward your [rate limit](/rate-limits), however many URLs it has. With an API key, each page read is billed at the fetch price.

**max_chars** `integer`

The most characters of content to return for each page, 1 or more. Longer content is cut and ends with `...`, unless `max_chars` is 3 or less. When you leave it out, 20,000 characters in total are split evenly across the pages (1,000 each for 20 pages), so the result fits in an agent's context; for one detail from a long page, use `prompt` instead.

**prompt** `string`

An instruction for what to pull from each page, at most 2,000 characters. If you set it, an LLM reads every page and the tool returns only its answer for each one, not the full page. Example: `List all pricing tiers with their monthly prices`.

**max_age_hours** `number`

How old Keenable's indexed copy may be, in hours, from 0 to 720. An older copy is read again from the source. `0` always reads the page live. Leave it out to use an indexed copy of any age, or a live read when there is none.

`-1` reads only the latest indexed copy, whatever its age, and never the live page. Use it when your agent must never touch the live web, such as during [reinforcement learning training](/guides/rl-training). `prompt` works with `-1`: Keenable answers it from the indexed copy and doesn't contact the page's site. A page with no indexed copy fails with [`not_stored`](/errors#not-stored), and the other pages in the call still come back. Any other negative value returns an `invalid_parameter` error.

**output_format** `string` (default: text)

`text` for readable text, or `json` for the raw response serialized as JSON, for when your code parses the fields.

**session_id** `string`

ID of the agent session making the call, up to 128 characters. Send the same value on every call in one session so its requests can be grouped.

With one URL, in `text` format, the tool returns a `Title:` line, a `URL:` line, a `Published:` line when the date is known and, if the content is cut at `max_chars`, a `Truncated:` line that gives the full length. Then come a blank line and the content as markdown. In `json` format, it returns the page object. If the page fails, the call returns a tool error.

With several URLs, the pages come back in the order of `urls`. In `text` format, a `---` line separates them. In `json` format, the tool returns `{"results": [...]}`, with one entry per URL in the shape the [Fetch (POST) reference](/api-reference/fetch-post#response) describes. A page that fails shows as an error block in its place, and the other pages still come back. If every page fails, the call returns a tool error.

### `get_billing`

Returns what each call costs and, with an API key or after you sign in, your organization's balance. It takes no arguments, is read-only and costs nothing. Without a key, it returns the public list prices and `account: null`. The result is the same object as [`GET /v1/billing`](/api-reference/billing). The tool is in beta, so its fields can change. The server lists it on every URL unless the URL sets `tool_profile=openai` or the `webql` search mode.

### Monitors tools

With these tools, your agent can create [monitors](/products/monitors), which watch the web for new pages about a topic, and read their results. The server lists the tools only if the connection carries an API key or a Keenable sign-in. The tools act on the monitors of your organization, the same ones the [Monitors API](/api-reference/monitors/create) shows, under the same [limits](/products/monitors#limits).

The server lists four Monitors tools, in this order:

| Tool | What it does | Arguments |
| - | - | - |
| `create_monitor` | Creates a monitor. The monitor starts empty: it matches only pages crawled after you create it, so results arrive over the next minutes to hours. | `query` (required), `name`, `webhookUrl`, `includeDomains`, `excludeDomains` |
| `list_monitors` | Lists your monitors, newest first, with id, name, status and query. | `status` (`active` or `paused`), `name` (part of a name) |
| `get_monitor_results` | Returns the results this reader hasn't been given yet, across all monitors or for one, oldest first. Each result comes back once. With `includeSeen` and a `monitorId`, returns that monitor's results newest first, read or not, 50 to a page (follow `nextCursor` for more). | `monitorId`, `minImportance` (1 to 5), `limit` (1 to 50, default 20), `reader`, `peek`, `includeSeen`, `cursor` |
| `delete_monitor` | Deletes a monitor and every result it found. This can't be undone. | `id` (required) |

In the ChatGPT app, where the server lists them, the tools carry MCP annotations: `list_monitors` and `get_monitor_results` are marked read-only, and `delete_monitor` is marked destructive, so a client that reads annotations can ask you before it deletes. If the Monitors service can't run a call, the tool returns an error whose text starts with `Keenable Monitors:` or `Error:`.

The tools take their own argument names, in camelCase, not the HTTP API's fields. `create_monitor` creates search monitors. To create a [page monitor](/products/monitors#create-a-page-monitor), set a schedule or an `output_schema`, pause, resume, rename or change a monitor, start a run outside its schedule, or read a run, use the [Monitors API](/api-reference/monitors/create), an [SDK](/sdks) or the [CLI](/cli). If a prompt or scheduled task still names `whats_new` or `monitor_pages`, see [Four Monitors tools over MCP](/changelog/2026-11-mcp-monitors-tools) for the new names. For full builds, see the [News monitor to Slack](/recipes/news-monitor-to-slack) and [Competitor watch](/recipes/competitor-watch) recipes.

`get_monitor_results` keeps track of what each reader was given on Keenable's side, not in the chat. A new chat continues where the last one stopped. The first call for a monitor returns its results from the last 24 hours. Each result has `url`, `title`, `summary`, `importance` (1 to 5), `publishedDate` and the monitor it belongs to. `peek: true` returns the results without marking them as read. If several people or scheduled tasks in one organization should each get every result, give each a different `reader` name of up to 40 characters. Without `reader`, they share one reader and split the results between them. If the response has `hasMore: true`, more results are waiting: call the tool again. An empty response means nothing new arrived.

To look back over results already read, pass `includeSeen: true` with a `monitorId`. You get that monitor's last 500 results, newest first, a page at a time. Pass the response's `nextCursor` as `cursor` to get the next page. `includeSeen` without `monitorId` returns the error `includeSeen needs monitorId`, and `cursor` without `includeSeen` returns `cursor needs includeSeen`.

The MCP server can't start a conversation, so your agent learns about new results only when it calls `get_monitor_results`. To be told about them, give the agent a scheduled task, in Claude or ChatGPT, with a prompt like this:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Every hour: call get_monitor_results on Keenable. If it returns results, tell me about them
in a few lines, the most important first, with links. If it returns none, say nothing.
```

To have each new result pushed to your server instead, pass `webhookUrl` to `create_monitor`: a public HTTPS address. The monitor sends each new result to it as soon as it is found, without waiting for `get_monitor_results`. The response has the signing secret once, as `webhookSecret`. Store it then: no later response shows it. The secret also sits in the chat transcript, so treat it like any key you paste into a chat. Without `webhookUrl`, the response has no `webhookSecret`. Deliveries are signed under the [Standard Webhooks](https://www.standardwebhooks.com) scheme, so verify each one as [Monitors](/products/monitors#verify-a-webhook) describes, with the secret in place of `webhook.secret`. A secret looks like `whsec_example`.

To change or add a webhook later, use the [Monitors API](/api-reference/monitors/update). See [Monitors](/products/monitors#webhook-events) for the events.

## Search these docs over MCP

These docs are a separate MCP server at `https://docs.keenable.ai/mcp`, so your coding agent can look up Keenable parameters and errors while it writes code. It needs no key. Add it to Claude Code:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
claude mcp add --transport http keenable-docs https://docs.keenable.ai/mcp
```

Other clients take the same URL as a remote server. The docs server lists these tools:

| Tool | What it does |
| - | - |
| `search_keenable` | Searches these docs and returns matching sections with links. |
| `query_docs_filesystem_keenable` | Reads a docs page or the OpenAPI spec in full, with read-only shell commands such as `cat` and `head`. |
| `submit_feedback` | Reports a page that is wrong or confusing. |

## Server info

The `initialize` response describes the server for client UIs and MCP directories. Besides `name` and `version`, `serverInfo` carries:

| Field | Value |
| - | - |
| `title` | `Keenable Web Search` |
| `description` | What the server helps an agent do |
| `websiteUrl` | `https://docs.keenable.ai/mcp-server` |
| `icons` | An SVG at `https://api.keenable.ai/favicon.svg` (`sizes: ["any"]`) |

## Metadata for integrators

If your platform embeds Keenable's MCP tools, you can read billing usage and control tool behaviour through the MCP `_meta` field. `_meta` travels next to the tool result or request, outside the `content` the model sees, so none of it enters the agent's context. [Baseten](/integrations/baseten) uses both channels to run the tools as hosted tools on its Model APIs.

### Usage metadata (response `_meta`)

Every billed (authenticated) tool call returns usage under `_meta["keenable/usage"]`, so you can attribute cost per call without parsing the tool's text output. If a call has no API key, it isn't billed and the result has no `keenable/usage`.

**sku** `string`

Billing SKU for the operation, such as `search.realtime`, `search.pro`, `fetch` or `fetch.live`. A `fetch_page_content` call that read pages both ways lists both, joined by a comma: `fetch,fetch.live`.

**amount** `integer`

Number of billed operations: `1` for a search, and one per page returned for `fetch_page_content`.

**credits** `number`

What this call cost, in credits, at your organization's price. One credit is \$0.004.

**paid** `boolean`

`true` when drawn from your prepaid balance; `false` while still on the free monthly allowance. See [Balance and usage](/credits).

**credits_remaining** `number`

Credits your organization has left after the call: the unused part of the free allowance for the current billing period plus your prepaid balance, in credits of \$0.004. An estimate that can lag your other calls by a few seconds. Left out if the balance couldn't be read.

**cost** `object`

What this call cost, a [`Money`](/api-reference/billing) object in US dollars. For `fetch_page_content`, the total for the pages returned.

**balance** `object`

What your organization has left after the call, a [`Money`](/api-reference/billing) object in US dollars. For `fetch_page_content`, one figure for the whole call that counts every page's cost. Your other calls running at the same time can still lower the real balance below it. An estimate that can lag your other calls by a few seconds. Left out if the balance couldn't be read. It isn't added to the tool's text output.

A billed tool result looks like this:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "content": [{ "type": "text", "text": "..." }],
  "_meta": {
    "keenable/usage": { "sku": "search.realtime", "amount": 1, "credits": 1, "paid": true, "credits_remaining": 99120, "cost": { "amount": 0.004, "amount_decimal": "0.004", "currency": "usd" }, "balance": { "amount": 396.48, "amount_decimal": "396.48", "currency": "usd" } }
  }
}
```

### Operator overrides (request `_meta`)

To control tool behaviour yourself instead of letting the model decide, send overrides under `_meta["keenable/overrides"]` on a `tools/call` request. They take precedence over the arguments the model generated.

**mode** `string`

Force the search mode: `realtime` or `pro`. Overrides any `mode` the model chose.

**skip_cache** `boolean`

Bypass cached results for this call.

This request forces `realtime` mode and skips the cache:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "method": "tools/call",
  "params": {
    "name": "search_web_pages",
    "arguments": { "query": "..." },
    "_meta": { "keenable/overrides": { "mode": "realtime", "skip_cache": true } }
  }
}
```

If an override value is invalid or unknown, the server ignores it and runs the call.

## Related pages

> [card] [Tool calling](/tool-calling)
>
> Give an LLM web search and page fetch as tools. Pass the SDK's TOOLS to any OpenAI-compatible chat completions client and run each call with run_tool_call.

> [card] [Integrations](/integrations)
>
> Connect Keenable web search and page fetch to Claude Code, Cursor, Codex, LangChain, the Vercel AI SDK and other agent tools. Many work without an API key.

> [card] [Choose a product](/choose)
>
> Pick Search, Fetch, SELECT, Monitors or pay per request by the job your agent has to do: what each returns, the access it needs and its price.

> [card] [Production checklist](/production)
>
> Ship Keenable search and fetch to production: keys, rate limits, retries with backoff, stopping on 402, timeouts, request IDs in logs and monitoring.
