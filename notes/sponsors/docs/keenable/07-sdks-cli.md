<!-- Verbatim pages from https://docs.keenable.ai/llms-full.txt, fetched 2026-12-02. Pages: cli, sdks, sdks/go, sdks/python, sdks/rust, sdks/typescript -->

# Keenable CLI
Source: https://docs.keenable.ai/cli

Install the Keenable CLI, sign in once, add Keenable to Claude Code, Cursor and Codex over MCP, and search, fetch and run monitors from the terminal.

With [`keenable-cli`](https://github.com/keenableai/keenable-cli), you search the web, fetch pages, run [monitors](/products/monitors) and add Keenable to your AI clients, all from the terminal. The CLI ships as a single binary.

Search and fetch work without an account. Monitors needs an API key. To use your key, run `keenable login` once. The CLI saves it and reuses it for every command. See [Rate limits](/rate-limits) for the limits with and without a key.

## Installation

Install the CLI with one of these methods:

```bash Homebrew theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
brew install keenableai/tap/keenable-cli
```

```bash macOS / Linux theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl --proto '=https' --tlsv1.2 -LsSf \
  https://github.com/keenableai/keenable-cli/releases/latest/download/keenable-cli-installer.sh \
  | sh
```

```powershell PowerShell theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
irm https://github.com/keenableai/keenable-cli/releases/latest/download/keenable-cli-installer.ps1 | iex
```

```bash Source theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
cargo install --git https://github.com/keenableai/keenable-cli
```

The macOS and Linux installer downloads a `.tar.xz` archive, so the machine needs `xz` (the `xz-utils` package on Debian and Ubuntu, `xz` on Fedora and Alpine). On a minimal image or container where `xz` is missing, the installer fails while it unpacks the archive. Install `xz` and run it again, or use Homebrew or `cargo install` instead.

Run `keenable --version` to check the install. It prints the installed version.

### Shell completions

`keenable completion <shell>` prints a completion script for bash, zsh, fish, PowerShell or elvish. Once your shell loads it, Tab completes the CLI's subcommands and flags. It needs CLI 0.11.0 or later, and no login or network. Run `keenable --version` to check your version, and see [Updating](#updating).

Load the script each time the shell starts, or save it once. A saved script loads faster, but lists only the commands and flags of the version that wrote it, so save it again after `keenable update`.

```bash bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# Load at startup: add this line to ~/.bashrc
eval "$(keenable completion bash)"

# Or save it once (needs the bash-completion package)
mkdir -p ~/.local/share/bash-completion/completions
keenable completion bash > ~/.local/share/bash-completion/completions/keenable
```

```bash zsh theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# If ~/.zshrc doesn't run compinit yet, add this line to it
autoload -Uz compinit && compinit

# Load at startup: add this line to ~/.zshrc, after compinit
source <(keenable completion zsh)

# Or save it once
mkdir -p ~/.zfunc && keenable completion zsh > ~/.zfunc/_keenable
# and add this line to ~/.zshrc, before compinit
fpath=(~/.zfunc $fpath)
```

```bash fish theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# Load at startup: add this line to ~/.config/fish/config.fish
keenable completion fish | source

# Or save it once
mkdir -p ~/.config/fish/completions
keenable completion fish > ~/.config/fish/completions/keenable.fish
```

```powershell PowerShell theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# Load at startup: add this line to your $PROFILE
keenable completion powershell | Out-String | Invoke-Expression
```

```bash elvish theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# Load at startup: add this line to ~/.config/elvish/rc.elv
eval (keenable completion elvish | slurp)
```

To check it works, start a new shell, type `keenable sear` and press Tab. The shell completes it to `keenable search`. Hidden flags, such as the deprecated `--live`, aren't offered.

### Man pages

Read the CLI's reference offline with `man`. Man pages need CLI 0.11.0 or later: the release archives of 0.11.0 and later include them, earlier archives don't. Each archive on the [releases page](https://github.com/keenableai/keenable-cli/releases/latest) has them in `man/man1`, next to the binary. You get `keenable.1` and subcommand pages such as `keenable-search.1`, `keenable-monitors-create.1` and `keenable-config-set.1`. They come from the same definitions as `--help`. `keenable help` has no page.

In an unpacked archive, open a page by its name with an absolute `-M` path, or by its absolute file path:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
man -M "$PWD/man" keenable-search
man "$PWD/man/man1/keenable-search.1"
```

You see the `keenable-search` page with its synopsis and options. To read the pages from anywhere with `man keenable-search`, add the archive's `man` folder to `MANPATH`, or copy `man/man1/*.1` into a `man1` folder that `man` already searches.

The installer scripts install only the binary, not the man pages. Homebrew keeps the archive's man pages in `$(brew --prefix)/share/keenable-cli/man`. Read them with `man -M "$(brew --prefix)/share/keenable-cli/man" keenable`.

## Quick start

These commands sign you in, add Keenable to your AI clients and run a search:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# Log in with your Keenable account
keenable login

# Configure MCP for your AI clients (Claude Code, Cursor, etc.)
keenable configure-mcp --all

# Search the web
keenable search "rust async patterns" -p
```

`configure-mcp --all` shows what it will change and asks you to confirm. The search prints ranked results with titles, URLs and excerpts.

## Authentication

`keenable login` signs you in with a device code. The CLI prints a code and a link, and tries to open the link in your browser. On a remote machine, open the link in any browser and enter the code. After you approve, the CLI saves an API key to `~/.keenable/config.json`. On a server or in CI, save an API key instead:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# Device-code login (opens browser)
keenable login

# Save an API key from stdin (CI, servers)
printenv KEENABLE_API_KEY | keenable login --api-key -

# Save an API key given as an argument
keenable login --api-key <KEY>

# Clear stored credentials
keenable logout
```

`keenable login --api-key` checks the key with the API before it saves the key. If the API rejects the key, the CLI doesn't save it and exits with code `1`.

Prefer `--api-key -`, which reads the key from stdin. A key passed as an argument shows up in your shell history and in the process list that other users on the machine can see.

### Log in from an agent in two steps

An agent that can't keep one command running while a person approves can split the login in two. The two-step login needs CLI 0.10.0 or later. The first command prints the link and the code as JSON and exits:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable login --non-interactive
```

You get one line of JSON on stdout:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{"browser_url":"https://app.keenable.ai/link?code=ABCD-EFGH","verification_code":"ABCD-EFGH","expires_in":600,"interval":5,"next_step":["keenable","login","--complete","<DEVICE_CODE>","--interval","5","--expires-at","<UNIX_TIME>"]}
```

The command doesn't open a browser or wait. Show the person `browser_url` and `verification_code`. The device code appears only in `next_step`, never on stderr: it redeems the key once the person approves, and stderr often ends up in shared logs. The hint on stderr points at `next_step`.

Then run `next_step` as an argument list, not through a shell:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable login --complete <DEVICE_CODE> --interval 5 --expires-at <UNIX_TIME>
```

It polls every `--interval` seconds until `--expires-at`, a time in Unix seconds. Without them, it polls every 5 seconds for up to 10 minutes. To keep the device code out of the process list, pass `-` in its place and pipe the code in:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
printf '%s\n' "$DEVICE_CODE" | keenable login --complete - --interval 5 --expires-at <UNIX_TIME>
```

After the approval, it saves the API key the same way `keenable login` does and prints `{"ok":true}`. When the API sends the new key's `org_id`, `key_id` and `label`, the JSON has them too, but never the key itself:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{"ok":true,"org_id":"...","key_id":"...","label":"..."}
```

The device code is valid for `expires_in` seconds and works once. For a code that expired, run `keenable login --non-interactive` again. A code that was already used has already issued a key: if that run saved it, use it. If you lost it, revoke it in the [console](https://app.keenable.ai/console/api-keys) before you start a new login.

When a step fails after the CLI has parsed its arguments, it prints a JSON error on stdout and an `error: …` line on stderr. The JSON has `error` and `hint`, plus `message`, `type`, `code`, `fix` and `docs_url` when there are any. When the API refuses the code request, `message` gives its reason. Exit codes:

* `1`: the code expired, was denied, was already used or is invalid, the wait ran out, or a local error such as a config file that can't be written. For an expired code, run `keenable login --non-interactive` for a new one. For a denied code, ask the person before you request a new one. For an already-used code, see above.
* `7`: a network error. Check the network, then run the same command again. A device code that `--complete` was waiting on is still valid until it expires.
* `9`: from `--complete`, Keenable's login service kept failing. The device code is still valid, so run the same command again later, before the code expires.
* When the API refuses the code request, `--non-interactive` exits with the [exit codes](#exit-codes) of search and fetch, such as `4` when rate limited, or `6` when the endpoint isn't found because `KEENABLE_API_URL` has a wrong path.

`--non-interactive`, `--complete` and `--api-key` don't work together: combining them is a usage error with exit code `2`. A usage error prints no JSON: read the message on stderr. Plain `keenable login` waits for the approval in one command, unless `KEENABLE_NON_INTERACTIVE=1` is set, which makes it run as `keenable login --non-interactive`. When stdin isn't a terminal, it prints a hint about the two-step login on stderr.

The CLI keeps the key in `~/.keenable/config.json`, readable only by you. `keenable configure-mcp` also writes the key into each client's MCP config. `keenable logout` removes the saved key for the current base URL and lists the clients that still hold one. To remove it from them too, run `keenable reset --all`.

To use a key without saving it, set `KEENABLE_API_KEY` or pass `--api-key` to `keenable search` or `keenable fetch`. The flag overrides the variable, and both override the saved key.

### Check your login

`keenable status` shows which account the CLI calls the API as: where the key comes from, the user and organization it belongs to, and your organization's balance. It needs the next CLI release.

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# Account, key and balance (for people)
keenable status

# The same as one line of JSON (for scripts and agents)
keenable status --json
```

The report goes to stdout, so `keenable status > status.txt` keeps it. The header, warnings and hints go to stderr:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
👀  keenable status

   ✓  Logged in to Example Inc as dev@example.com
    Key: keen_…wxyz (from ~/.keenable/config.json)
    Balance: $12.34 (https://keenable.ai/console)
    API: https://api.keenable.ai
    Default mode: not set (the server's default applies)
```

With `--json`, the CLI prints the same facts on stdout:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{"authenticated":true,"key_source":"config","key":"keen_…wxyz","api_url":"https://api.keenable.ai","user":{"email":"dev@example.com","display_name":"Ada Lovelace"},"org":{"id":"...","name":"Example Inc"},"balance":{"available":"12.34","currency":"usd"},"billing_url":"https://keenable.ai/console","default_search_mode":null,"forced_search_mode":null,"cli_version":"..."}
```

The CLI reads the user and organization from [`GET /v1/auth/user`](/api-reference/auth-user) and the balance from [`GET /v1/billing`](/api-reference/billing). Both calls are free. `balance.available` is the API's exact `amount_decimal` string. `default_search_mode` and `forced_search_mode` are the [search mode settings](#search-mode), or `null` when they aren't set. A forced mode wins over `--mode` on every search, and the text output says so.

The key is never printed in full. The CLI shows its `keen_` prefix and its last 4 characters. `key_source` says where the key comes from:

| `key_source` | Where the key comes from |
| - | - |
| `flag` | `--api-key` |
| `env` | `KEENABLE_API_KEY` |
| `config` | The key `keenable login` saved |
| `null` | No key |

Without a key, `keenable status` doesn't call the Keenable API. It prints `"authenticated":false` and `"tier":"keyless"`, and exits with code `0`. If keys are saved only for other base URLs, it prints `"authenticated":false` and lists those base URLs in `key_saved_for`. The CLI never sends those keys to the current base URL.

If the API rejects the key, the command prints the error like `keenable search` does and exits with code `3`. If the error text contains the key, the CLI masks it first. If the base URL answers without an organization, it isn't the Keenable API: the command exits with code `1`. If the config file can't be read or isn't valid JSON, the command says so and exits with code `1` instead of reporting no key. If the request fails before the API answers, it exits with code `7`. See [Errors](#errors). If only the balance can't be read, `balance` is `null`, a warning goes to stderr, and the command exits with code `0`.

## MCP setup

These commands show which AI clients have Keenable configured, add it to them or remove it:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# Show client status
keenable configure-mcp

# Configure all detected clients
keenable configure-mcp --all

# Configure specific clients
keenable configure-mcp --claude-code --cursor

# Configure without the confirmation prompt (CI, or an agent after you agreed)
keenable configure-mcp --all --yes

# Add Keenable but keep the client's own web search on
keenable configure-mcp --claude-code --keep-builtin-tools

# Show which clients have Keenable configured
keenable reset

# Remove Keenable from all clients
keenable reset --all
```

`configure-mcp` and `reset` take the same client flags. `--all` selects every client the CLI detects on the machine:

| Client | Flag | File the CLI edits |
| - | - | - |
| Claude Code | `--claude-code` | `~/.claude.json` and `~/.claude/settings.json` |
| Cursor | `--cursor` | `~/.cursor/mcp.json` |
| Devin Desktop | `--devin` | `~/.config/devin/mcp_config.json` |
| Devin Desktop, legacy Windsurf install | `--windsurf` | `~/.codeium/windsurf/mcp_config.json` |
| Codex | `--codex` | `~/.codex/config.toml` |
| OpenCode | `--opencode` | `~/.config/opencode/opencode.json` |

`configure-mcp` adds a `keenable` entry that points at `https://api.keenable.ai/mcp`. If you're logged in, the entry carries your API key in the `X-API-Key` header. If you aren't, the entry has no key and the client runs on the public tier. A keyless Codex or Devin Desktop entry points at the keyless endpoint, `https://api.keenable.ai/mcp-public`, instead, because `/mcp` publishes OAuth discovery, which can make Codex start a browser sign-in. To add your key later, run `keenable login`, then `configure-mcp` again.

`configure-mcp` also turns off the client's own web search, so the agent uses Keenable:

* In Claude Code, it adds `WebSearch` and `WebFetch` to `permissions.deny` in `~/.claude/settings.json`. Claude Code reads denies only from that file, so the CLI removes the denies an older version wrote to `~/.claude.json`. It also removes both tools from the allow lists in `~/.claude.json`, `~/.claude/settings.json` and the project `.claude/settings.local.json` files it finds. It looks in your home directory and its direct subfolders, and up to three levels deep under `~/dev`, `~/projects`, `~/src`, `~/repos`, `~/work` and `~/code`. It skips hidden folders, `node_modules`, `target` and `vendor`.
* In OpenCode, it sets `permission.websearch` to `deny`.

In every client it configures, `configure-mcp` also removes entries under other names that point at `api.keenable.ai` or `api-test.keenable.ai`. It replaces a `keenable` entry that runs `npx mcp-remote` with a direct HTTP entry, which needs no Node.js. It warns about other search MCP servers whose names contain `brave-search`, `tavily`, `bing`, `exa`, `perplexity`, `serper`, `firecrawl` or `browserbase`, and leaves them in place.

To keep the client's own web search, pass `--keep-builtin-tools`. The CLI then adds the `keenable` entry and leaves the deny lists and allow lists alone. `keenable configure-mcp` with no flags and `keenable doctor` show `Built-in search tools kept on` for that client instead of a problem. `keenable doctor --json` adds `"builtin_tools_kept": true` to that client in `clients`. `reset` leaves any deny you set yourself.

`keenable reset` removes the `keenable` entry and turns those tools back on. It also puts back the `WebSearch` and `WebFetch` allow entries that `configure-mcp` removed and recorded, in `~/.claude.json`, `~/.claude/settings.json` and project `.claude/settings.local.json` files. An older `configure-mcp` recorded none, so restore entries it removed from a backup or by hand. If a file it removed them from is gone, `reset` skips it and prints a warning. If the file can't be read or isn't valid JSON, `reset` exits with code `1`; fix the file and run the same command again, such as `keenable reset --claude-code`. That run puts the entries back even when the `keenable` entry is already gone. `reset` doesn't restore MCP entries that `configure-mcp` replaced or removed as duplicates. For Codex and Cursor, and for a routing rule, see [Make Keenable the default web tool](/default-web-tool).

In Claude Code, `reset` removes only the denies that `configure-mcp` recorded as its own, in `managed_deny_tools` in `~/.keenable/config.json`, and any denies left in `~/.claude.json`. Without that record, which an older CLI didn't write, it removes both `WebSearch` and `WebFetch`. In OpenCode, it leaves the `websearch` deny alone if the deny was there before `configure-mcp` ran. For Codex, it also deletes the files in `~/.codex/cache/codex_apps_tools` that mention Keenable.

From CLI 0.12.0, before it changes anything, `configure-mcp` lists each client and the files it writes. It names up to ten project `.claude/settings.local.json` files whose allow list it changes, then counts the rest (`and 3 more`); it changes all of them. It prints the list with `--yes` too. Without `--yes`, it then asks `Make the changes above?`. A project settings file that can't be read or isn't valid JSON is named in the list and left alone. If a write fails, for example to `~/.claude/settings.json`, or a project settings file can't be read, it prints `Some clients could not be configured` and exits with code `1`. Older versions can exit with `0` when `~/.claude/settings.json` can't be written.

`configure-mcp` and `reset` add one line to `~/.keenable/changes.jsonl` for each file they change. Each line has `unix_time`, `command`, `client`, `file` and `changes`. Each change has an `op` (`add`, `remove` or `set`) and a `key` such as `permissions.deny`, and, where it applies, a `value` and a `previous` value. A removed list item has only `value`, such as `{"op":"remove","key":"permissions.allow","value":"WebFetch"}`. The log names MCP entries, such as `mcpServers.keenable`, without their contents, so your API key never goes in it. Logging is best effort: the CLI writes the client file first, and if it can't add the line, it prints a warning and the command still succeeds. A failed write to a client file is an error.

`configure-mcp` and `reset` ask you to confirm before they write. Without client flags they only show status and never ask. If stdin isn't a terminal, they exit with code `1` unless you pass `--yes` (`-y`) or set `KEENABLE_YES=1`. From CLI 0.12.0, the hint then says to confirm the listed changes with the user before running the command again with `--yes`. `configure-mcp` also skips the question if you chose **Proceed and don't ask again** at its prompt; `reset` always asks. The CLI saves that choice as `skip_setup_confirmation` in `~/.keenable/config.json`. From CLI 0.12.0, `keenable config` shows it, and `keenable config unset skip_setup_confirmation` brings the question back. The CLI prints that command when you choose **Proceed and don't ask again**. With an older version, delete the key from the file by hand.

From CLI 0.12.0, inside Claude Code, a run that would change Claude Code's own tool permissions ignores `KEENABLE_YES` and the saved choice. Answer the prompt, or pass `--yes` on the command line, which a run without a terminal needs. For `configure-mcp`, that's a run that would add a deny or remove an allow entry, or that can't tell because a permission or project settings file can't be read. For `reset`, it's a run that would remove a deny or put an allow entry back. `reset` lists those changes by file before it asks, and with `--yes` too. The CLI only checks that `--yes` is on the command line. Whether Claude Code shows you the command before it runs depends on its permission settings, so an agent should ask you before it passes `--yes`.

The change list, the log, `--keep-builtin-tools` and restoring allow entries need CLI 0.12.0 or later.

For an agent with no MCP client, install the CLI's [agent skills](#agent-skills), or the keyless [agent skill](/agent-skill).

## Agent skills

From the next CLI release, the CLI installs five [agent skills](https://agentskills.io) that teach coding agents to search and read the web with `keenable search` and `keenable fetch`:

| Skill | What it does |
| - | - |
| `keenable` | Routes any live-web task to the skill below, and holds the install, login, cost and error rules. |
| `keenable-search` | Searches the web with `keenable search`, for current facts, news, versions, prices, error messages and sources. |
| `keenable-fetch` | Reads pages as markdown with `keenable fetch`, such as a URL you give or a search result to read in full. |
| `keenable-research` | Multi-source research with a cited report. It splits the question, searches in parallel, and reads and cross-checks sources. |
| `keenable-docs-lookup` | Reads current official docs, changelogs and release notes before it writes code against a library or API. |

The skills are built into the CLI, so the installed skills match the installed CLI version:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# Show which agents have the skills and whether they're up to date
keenable setup

# Install for every detected agent, for your user account
keenable setup skills

# Install for named agents only
keenable setup skills --agent claude-code,codex

# Install into the current project
keenable setup skills --project

# Show what would change, and change nothing
keenable setup skills --dry-run

# Remove the skills this command installed
keenable setup skills --remove
```

Without `--agent`, `setup skills` installs for every agent whose folder exists on the machine. If `CLAUDE_CONFIG_DIR` is an absolute path, Claude Code's folder and its user skills folder move with it. An absolute `XDG_CONFIG_HOME` moves the OpenCode and Devin folders the same way. Neither applies when `KEENABLE_HOME` is set, and `--project` folders stay as listed:

| Agent | `--agent` | User folder | `--project` folder |
| - | - | - | - |
| Claude Code | `claude-code` | `~/.claude/skills` | `.claude/skills` |
| Codex | `codex` | `~/.agents/skills` | `.agents/skills` |
| Cursor | `cursor` | `~/.cursor/skills` | `.agents/skills` |
| Gemini CLI | `gemini` | `~/.gemini/skills` | `.agents/skills` |
| OpenCode | `opencode` | `~/.config/opencode/skills` | `.agents/skills` |
| Windsurf | `windsurf` | `~/.codeium/windsurf/skills` | `.windsurf/skills` |
| Devin | `devin` | `~/.config/devin/skills` | `.devin/skills` |
| GitHub Copilot | `copilot` | `~/.copilot/skills` | `.agents/skills` |

`setup skills` lists each folder it writes, then asks you to confirm. If there are changes to apply and it isn't a dry run, it needs a terminal on stdin and stderr for the question. Without one, it exits with code `1` unless you pass `--yes` (`-y`) or set `KEENABLE_YES=1`. The skills pre-approve the read-only `keenable search` and `keenable fetch` commands in Claude Code (`allowed-tools`). The `keenable` skill also pre-approves `keenable status`, `keenable doctor` and `keenable --version`. So inside Claude Code, installing into Claude Code ignores `KEENABLE_YES`: answer the prompt, or pass `--yes` on the command line. An agent should ask you before it passes `--yes`.

If a skill folder exists that `setup skills` didn't install, for example one from `npx skills add`, the command leaves it alone. Pass `--force` to replace it: the command then takes over the skill's file paths in that folder. It overwrites them, or keeps a file whose content already matches, and replaces a link at one of those paths with a plain file without changing what the link pointed to. Other files in the folder are kept.

The command never writes or deletes through a link at or inside a skill folder. It leaves alone a link inside a skill folder it installed, and a folder that now resolves to another place than where it was installed. The skills folder itself, such as `~/.claude/skills`, can be a link: the command follows it, and the plan shows where it leads, so check that destination before you confirm.

The command records each skill file path it owns in `~/.keenable/config.json`, and adds a line to `~/.keenable/changes.jsonl` for each folder whose files it changes. `--remove` deletes the recorded paths, including a recorded file you edited, and keeps files at other paths. After `keenable update`, run your install command again, with the same `--agent` and `--project` options, from the same project folder for a project install. Skills that are already up to date aren't rewritten.

`keenable setup` also lists each project the command installed into, and whether those skills are up to date. `keenable docs skills` opens this section.

Start a new agent session after you install, so the agent loads the skills. `keenable setup mcp` is the same command as `keenable configure-mcp`, with the same flags.

To install the same skills without the CLI's installer, run `npx skills add keenableai/keenable-cli`. The skills' source is the [`skills` folder](https://github.com/keenableai/keenable-cli/tree/main/skills) of the CLI repository.

## Search

`keenable search` prints YAML for agents by default. These examples show each flag:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# YAML output (for agents)
keenable search "AI news"

# Compact one-line JSON (for scripts)
keenable search "AI news" --json

# Pretty output (for humans)
keenable search "AI news" -p

# Only results from one site
keenable search "AI news" --site techcrunch.com

# Leave these hosts and their subdomains out (repeatable, or comma-separated)
keenable search "AI news" --exclude-domain pinterest.com,quora.com

# Pages published on or after 1 January 2026
keenable search "AI news" --published-after 2026-01-01

# Pages acquired on or before 1 May 2026
keenable search "AI news" --acquired-before 2026-05-01

# Longer snippets, in characters (180-10000)
keenable search "rust async" --snippet-max-length 2000

# More results (1-50, default 10)
keenable search "rust async" --max-results 25

# Point-in-time search: the index as it stood then
keenable search "AI news" --query-time 2026-01-01T00:00:00Z

# Fastest results instead of the pro default
keenable search "AI news" --mode realtime

# Group related calls under one session ID
keenable search "AI news" --session-id agent-run-42

# Say what the search is for; Keenable ranks results by the query and the objective
keenable search "spawn_blocking" --objective "Find the tokio docs page on spawn_blocking"

# Remove results judged unsafe (moderate or strict)
keenable search "AI news" --moderation strict

# Use a specific API key for one call (or pass --api-key)
KEENABLE_API_KEY="$KEY" keenable search "AI news"
```

### Read the query from stdin

Pass `-` as the query to read it from stdin, such as the output of another command. The CLI trims the input and joins its lines with single spaces:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
echo "rust async" | keenable search -
```

You get the same output as `keenable search "rust async"`. To search for a lone `-`, pipe it in: `echo - | keenable search -`. Empty input exits with code `2`. So does `-` when stdin is a terminal, so the command never waits for you to type. Reading the query from stdin needs the next CLI release.

### Exclude domains

`--exclude-domain` leaves hosts out of the results. Repeat the flag or separate hosts with commas. These two commands send the same list:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable search "security council vote" --exclude-domain blogs.un.org,reddit.com
keenable search "security council vote" --exclude-domain blogs.un.org --exclude-domain reddit.com
```

Each host also excludes its subdomains. To leave out every host under a public suffix, write the suffix with a leading dot: `--exclude-domain .gov` drops `irs.gov`, `www.nasa.gov` and every other host that ends in `.gov`. The CLI trims spaces around each entry and sends a blank entry, such as the end of `a.com,`, as `""`, which the API rejects. When a script builds the flag from a variable that can be empty, leave the flag out instead. A rejected entry prints the `invalid_filter` error with the entry and the reason, and the command exits with code `8`. The rules and limits are on [Exclude domains](/api-reference/search#exclude-domains).

### Search mode

`--mode` takes `pro` or `realtime`; any other value is a usage error with exit code `2`, before any request (CLI 0.7.2 and older exit with `1`). If you leave it out, the API uses your organization's default mode, or `pro` if the organization has none. To set the mode for every search, save it with `keenable config`:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# Show both settings and their allowed values
keenable config

# Use realtime for a search that has no --mode
keenable config set default_search_mode realtime

# Use pro for every search, even one that passes --mode
keenable config set forced_search_mode pro

# Print one setting, or remove it
keenable config get default_search_mode
keenable config unset default_search_mode

# Ask again before configure-mcp changes your clients (next CLI release)
keenable config unset skip_setup_confirmation
```

`keenable config get` prints the value. If the setting has no value, it prints nothing and exits with code `1`. An unknown key, or a value that isn't allowed, is a usage error with exit code `2` (CLI 0.6.1 and older exit with `1`). The CLI keeps these settings in `~/.keenable/config.json`. `skip_setup_confirmation` (`true` or `false`) is what **Proceed and don't ask again** saves at the `configure-mcp` prompt. `keenable config` shows it from the next CLI release.

When `forced_search_mode` overrides a different `--mode`, the search still runs with the forced mode, and the CLI prints one line to stderr, such as `warning: --mode realtime ignored: forced_search_mode is pro (keenable config unset forced_search_mode)`. stdout and the exit code don't change. This warning needs the next CLI release.

### Moderation

`--moderation` takes `moderate` or `strict` and removes results that a safety model judges unsafe at that level. Removed results aren't replaced, so a search can return fewer results, or none. Without the flag, or with an empty value (`--moderation ""`), results aren't moderated. Any other value is a usage error with exit code `2`. The API rejects the flag with exit code `8` for a URL query that is fetched as is. See [Moderation replaces safety_mode](/changelog/2026-11-moderation).

If the API reports a deprecated request parameter, the YAML output carries its `warnings` list and each warning also goes to stderr as a `warning: …` line. `-p` prints each warning. `--moderation` and the warnings need the next CLI release.

### Date and time filters

`--acquired-after`, `--acquired-before`, `--published-after` and `--published-before` each accept one of these formats:

* A date in RFC 3339 `full-date` form (`YYYY-MM-DD`). It covers that whole day in UTC. An `--*-after` flag resolves to `00:00:00` on that date, and a `--*-before` flag resolves to `23:59:59.999`, so pages from the named day are kept at either end. To cut at an exact instant, pass a timestamp instead.
* A timestamp in ISO 8601 form (`YYYY-MM-DDTHH:MM:SS[.sss][±HH:MM]`). If you leave out the timezone offset, the timestamp is read as UTC.
* A relative delta (`<number><unit>`, such as `7d` or `30min`). It resolves to the request time minus the delta, truncated to the minute, even if you set [`--query-time`](#point-in-time-search). The units are `min` (minutes), `h` (hours), `d` (days), `w` (weeks), `mo` (30 days) and `y` (365 days).

These commands show what each format resolves to:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# Resolves to 2026-01-15T00:00:00Z
keenable search "AI news" --published-after 2026-01-15

# Resolves to 2026-01-15T23:59:59.999Z, so the 15th is kept
keenable search "AI news" --published-before 2026-01-15

# No offset, so read as UTC
keenable search "AI news" --published-after 2026-01-15T10:30:00

# Explicit offset of UTC-5
keenable search "AI news" --published-after 2026-01-15T10:30:00.500-05:00

# 7 days before request time
keenable search "AI news" --acquired-after 7d

# 30 minutes before request time
keenable search "AI news" --acquired-after 30min
```

You can mix relative and absolute values in the two bounds of a window:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable search "AI news" --published-after 1y --published-before 6mo
keenable search "AI news" --acquired-after 2024-01-01 --acquired-before 30d
```

Deltas are truncated to the minute. At request time `2026-05-18T14:23:45Z`, `--acquired-after 2h` resolves to `2026-05-18T12:23:00Z`. A page acquired at `12:22:59Z` is dropped, and a page acquired at `12:23:00Z` is kept.

### Point-in-time search

`--query-time` runs the search against the index as it stood at one instant. Pages acquired after that instant are left out, so you get the results the index would have returned then. The flag takes the same formats as the filters above.

This command searches the index as it stood on 30 May 2025:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable search "champions league final" --query-time 2025-05-30T00:00:00Z
```

Relative deltas still count back from the time you run the command, not from `--query-time`. To bound results around a past instant, use dates. This command returns pages published in the 30 days before 13 June 2026, as the index stood then:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable search "cloud computing" --query-time 2026-06-13T00:00:00Z --published-after 2026-05-14
```

A date-only `--query-time` resolves to `00:00:00` UTC, the start of the day. A date-only `--*-before` flag resolves to the end of the day. So `--query-time 2026-06-13` cuts at the start of 13 June, and `--acquired-before 2026-06-13` keeps all of 13 June.

## Fetch

`keenable fetch` prints a page's content as YAML by default:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# Fetch page content (YAML)
keenable fetch https://example.com

# Compact one-line JSON
keenable fetch https://example.com --json

# Pretty output
keenable fetch https://example.com -p

# Read several pages in one call, up to 20 (needs an API key)
keenable fetch https://example.com https://example.org

# Read the live page instead of Keenable's indexed copy
keenable fetch https://example.com --max-age-hours 0

# Re-read the page if Keenable's copy is more than a day old
keenable fetch https://example.com --max-age-hours 24

# Read only Keenable's indexed copy, of any age, never the live page
keenable fetch https://example.com --max-age-hours -1

# Raise the content cap above the default 50000 characters
keenable fetch https://example.com --max-chars 200000

# Return only the answer to a prompt instead of the full page
keenable fetch https://example.com --prompt "List all pricing tiers with their monthly prices"

# Group related calls under one session ID
keenable fetch https://example.com --session-id agent-run-42
```

With an API key, the CLI calls [`POST /v1/fetch`](/api-reference/fetch-post), so it also takes `--schema` (a JSON Schema, inline or `@file`, for a typed answer in `structured`), `--links N` and `--images N`. One call counts as one request toward the rate limit, and each page is billed as one fetch. With several URLs, the YAML output is `results`: one page or `{url, error}` per URL, in request order. The command fails only when every URL failed. Without a key, the CLI calls [`POST /v1/fetch/public`](/api-reference/fetch-public) with one URL, and takes `--max-chars`, `--prompt`, any `--max-age-hours` and `--session-id`. Several URLs, `--schema`, `--links` and `--images` need a key: without one, the command stops with `API key required` and exit code `2`, and sends no request. That limit is the CLI's own. The keyless API takes up to 10 URLs per call, with `schema`, `links` and `images`, and each URL counts toward the [keyless rate limit](/rate-limits). To use that from code without a key, call the endpoint or use an [SDK](/sdks). These options need the next CLI release; earlier versions take `--live` instead of `--max-age-hours 0`.

`--max-age-hours -1` reads only Keenable's indexed copy and never the live page, as `max_age_hours: -1` does on the API. See [Where pages come from](/api-reference/fetch-post#where-pages-come-from). If Keenable has no indexed copy of the page, the command fails with `not_stored` and exits with code `8`. Any other negative value is a usage error with exit code `2`.

Each URL, from the command line or from stdin, must be an absolute `http://` or `https://` URL. Anything else, such as `example.com/page`, is a usage error with exit code `2`, and the CLI sends no request. The error suggests the fix, such as `did you mean https://example.com/page?`. The same goes for an empty search query. This check needs the next CLI release; older versions send the request, and the API rejects it with exit code `8`.

Scripts written for CLI 0.6.0 can keep `--live`: it's a hidden, deprecated alias of `--max-age-hours 0` and prints `warning: --live is deprecated; use --max-age-hours 0` on stderr. Passing `--live` together with `--max-age-hours` is a usage error with exit code `2`.

In the output, `published_at` and `acquired_at` are RFC 3339 timestamps in UTC, such as `2026-11-03T19:34:43Z`. Search results use the same format.

### Read URLs from stdin

Pass `-` among the URLs to read more URLs from stdin, one per line. The CLI trims each line and skips blank lines and lines that start with `#`:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# URLs from another command
printf "https://example.com\nhttps://example.org\n" | keenable fetch -

# URLs from a file, pretty output
cat urls.txt | keenable fetch - -p

# One URL from the command line, the rest from stdin
cat urls.txt | keenable fetch https://example.com -
```

The URLs from stdin take the place of `-`, so `results` lists them in that position, and `-` itself doesn't count as a URL. `-` can appear once. The total must still be 1 to 20 URLs, and more than one URL needs an API key. Otherwise the command exits with code `2` before it sends a request. It also exits with `2` when stdin is a terminal, isn't UTF-8 text, or holds more than 1 MiB. A byte-order mark at the start, as some Windows editors save, is skipped. Reading URLs from stdin needs the next CLI release.

### Truncated content

If the page is longer than `--max-chars`, the API cuts the content. The YAML output has `total_chars`, the length of the full page content, and `truncated`, which is `true` when the content was cut. This command caps the content at 100 characters:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable fetch https://example.com --max-chars 100
```

The output flags the cut content:

```yaml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
url: https://example.com/
title: Example Domain
content: This domain is for use in documentation examples without needing permission. This is not a servic...
total_chars: 156
truncated: true
```

To get the rest of the page, run the command again with a larger `--max-chars`. With `-p`, the CLI prints that hint below the content. If the content isn't cut, the output has `truncated: false`.

## Monitors

`keenable monitors` creates [monitors](/products/monitors) and reads their results. A monitor is a standing query: each newly crawled page that is news about its topic becomes one of its results. Monitors needs an API key, so run `keenable login` first. Without a key, the command stops with exit code `3`.

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# Create a monitor that runs every day
keenable monitors create "new open-weights LLM releases" --every 1d

# Run on weekday mornings in your time zone
keenable monitors create "Series A rounds in robotics" --cron "0 9 * * 1-5" --timezone Europe/Paris

# Send each new result to a webhook as it's found
keenable monitors create "CVE in OpenSSL" --webhook https://example.com/hook --event monitor.result.found

# List your organization's monitors
keenable monitors list -p

# Read a monitor's results, only the important ones
keenable monitors results mon_123 --min-importance 4 -p

# Change the schedule; flags you leave out stay as they are
keenable monitors update mon_123 --every 6h

# Run it now, then check the run
keenable monitors trigger mon_123
keenable monitors runs mon_123 --limit 1

# Pause it, and resume it later
keenable monitors pause mon_123
keenable monitors resume mon_123

# Delete it and all its results
keenable monitors delete mon_123 --yes
```

`create` and `update` take these flags:

* `--every <INTERVAL>`, such as `6h` or `1d`, runs the monitor at that interval.
* `--cron <EXPR>` runs it on a five-field cron expression. `--timezone <TZ>` sets an IANA time zone for it (default UTC). `--timezone` without `--cron` is a usage error with exit code `2`.
* `--once <WHEN>` runs it once: `now`, after a delay such as `2h`, or at a time such as `2026-12-01T12:00:00Z`.
* `--name <NAME>` names the monitor.
* `--max-results <N>` caps the results of one run, from 1 to 100 (default 10).
* `--include-domain` and `--exclude-domain` keep results to these sites, or keep these sites out. Repeat the flag or pass a comma-separated list.
* `--text` also returns each result's page text: the first 6,000 characters, kept for 3 days.
* `--webhook <URL>` sends events to a public HTTPS address, and `--event <EVENT>` picks which ones.
* `--metadata key=value` adds your own tag to every webhook. Repeat it for more tags.

Pass at most one of `--every`, `--cron` and `--once`. Without a schedule, the monitor runs only when you `trigger` it. The API checks the schedule's limits: see [Schedules](/products/monitors#schedules). `update` changes only the flags you pass, and also takes `--query` for a new topic, `--no-schedule` and `--no-webhook`. `update` with no flags is a usage error with exit code `2`.

`list` takes `--status` (`active`, `paused`, `disabled` or `completed`), `--name` (monitors whose name contains the text), `--limit` (1 to 100, default 50) and `--cursor` (the `next_cursor` of the previous page).

Monitors are free for now, and an organization can have up to 100 active monitors. See [Limits](/products/monitors#limits).

If you pass `--webhook`, `create` prints `webhook.secret` (`whsec_...`) once. Store it: you need it to [verify webhook signatures](/products/monitors#verify-a-webhook). `--idempotency-key <KEY>` makes a retry safe: the same key with the same flags returns the monitor the first call created. `delete` asks before it deletes. Without a terminal it needs `--yes`, or `KEENABLE_YES=1` in the environment. From CLI 0.12.0, only `--yes` on the command line counts, because a delete can't be undone. The prompt and the refusal name the monitor, such as `"EU AI Act enforcement" (mon_123)`. If your agent runs the CLI, it should ask you before it passes `--yes`.

The other subcommands are [`get`](/api-reference/monitors/get), [`run`](/api-reference/monitors/run) (one run and its results), [`deliveries`](/api-reference/monitors/deliveries) (webhook attempts of the last 7 days) and [`stats`](/api-reference/monitors/stats). [Bulk actions](/api-reference/monitors/bulk) have no subcommand: use the API or an SDK. Run `keenable monitors <subcommand> --help` for each one's flags. Output, errors and exit codes work as they do for search and fetch.

## Session IDs

`--session-id <ID>` tags a search or fetch with your own ID. Pass the same ID on every call in one agent run to group those calls. The CLI sends the ID as the API's `session_id` parameter. The API keeps the first 128 characters of the ID.

These commands group a search and a fetch under one session:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable search "rust async" --session-id agent-run-42
keenable fetch https://example.com --session-id agent-run-42
```

Each command prints its usual output. The session ID doesn't appear in it.

## Output formats

`keenable search`, `keenable fetch` and `keenable monitors` print YAML on stdout by default. `--json` prints the same fields as compact one-line JSON on stdout instead. `-p` prints a readable view of the results on stdout, so `keenable search "AI news" -p > results.txt` keeps them. The header, warnings, hints and errors go to stderr. The CLI styles stdout only when it's a terminal and `NO_COLOR` isn't set. `--json` and `-p` can't be used together: the command exits with code `2`. `--json`, and `-p` printing to stdout, need the next CLI release. Earlier versions print `-p` results to stderr.

### Pick fields and filter with jq

`--fields` and `--jq` trim the output to what your script needs. Both work on `keenable search`, `keenable fetch` and `keenable monitors`, and both print JSON, so you don't need `--json` with them. They need the next CLI release.

`--fields` takes a comma-separated list of keys and keeps only those keys in each result. You can repeat the flag. This command keeps the title and URL of each search result:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable search "rust async" --fields title,url
```

You get one line of JSON. Each entry in `results` has only `title` and `url`, and the other top-level keys, such as `query`, stay as the API sent them.

What counts as a result depends on the command:

| Command | `--fields` keeps the keys of |
| - | - |
| `keenable search` | Each entry in `results` |
| `keenable fetch` with one URL | The page |
| `keenable fetch` with several URLs | Each page in `results`. A URL that failed stays a whole `{url, error}` entry. |
| `keenable monitors list`, `results`, `runs`, `deliveries` | Each entry in `data` |
| Other `keenable monitors` subcommands | The object the subcommand prints, such as the monitor for `get` or `create` |

The keys come out in the order you list them. If no result has a key you asked for, the CLI prints `warning: field "<name>" is not in any result` to stderr and still exits with code `0`.

`--jq` runs a [jq](https://jqlang.org/manual/) filter over the JSON output. The CLI has a jq interpreter built in, so you don't need `jq` installed. It prints each value the filter returns on its own line, as soon as the filter returns it. Strings print without quotes, as `jq -r` prints them, and other values print as compact JSON. When stdout is a terminal, the CLI drops control characters from those strings, so page text can't restyle your terminal. This command prints the URL of each search result, one per line:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable search "rust async" --jq '.results[].url'
```

When you pass both flags, `--fields` runs first and `--jq` reads its output:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable search "rust async" --fields title,url --jq '.results[] | "\(.title): \(.url)"'
```

Each line of the output reads `<title>: <url>`.

`keenable fetch https://example.com --jq .content` prints only the page text. `keenable monitors list --jq '.data[].id'` prints the ID of each monitor.

These cases stop the command:

* A filter that doesn't compile or imports a file (`import`, `include`), an empty key name such as `--fields title,,url`, or either flag with `-p` exits with code `2` before the CLI sends a request.
* A filter that fails while it runs, such as `keys` on a string, or that returns a value JSON can't hold, such as an object with a number as a key, prints the lines it produced so far, then `error: jq: <message>` to stderr, and exits with code `1`.
* If the command fails with an error, such as a rate limit or a page that failed when you fetch one URL, the CLI ignores both flags and prints the JSON error described in [Errors](#errors).

When you fetch several URLs, a page that failed is an entry in `results` with `url` and `error` keys. `--fields` keeps that entry whole, and `--jq` sees it whole. If every URL failed, the CLI ignores both flags, prints the full `results` as JSON, then `error: all <count> URLs failed` to stderr, and exits with the code of the most common error.

`keenable monitors create` and `keenable monitors update` with `--webhook` return the webhook secret only once. With either flag, the CLI also prints it to stderr as `warning: webhook secret: <secret>`, so it isn't lost when your filter leaves it out.

## Errors

If a command fails, it exits with a nonzero code. Without `-p`, `keenable search`, `keenable fetch` and `keenable monitors` print the error to stdout as YAML, or as one line of JSON with `--json`, so your agent can parse it like a result. The JSON error has the same keys as the YAML one. They also print a one-line summary to stderr.

This command asks for an out-of-range number of results:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable search "rust async" --max-results 0
```

The API rejects the request, and the CLI prints the error:

```yaml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
error: Invalid parameter
type: invalid_request_error
code: invalid_parameter
message: '"max_results": must be an integer between 1 and 50'
fix: Correct the "max_results" parameter (must be an integer between 1 and 50) and retry.
docs_url: https://docs.keenable.ai/errors#invalid-parameter
request_id: 01a1c54e-7039-7486-bc8a-42a491955843
hint: Fix the request (the message says what was rejected); retrying unchanged fails the same way.
```

The error can have these keys. Each key appears only when it has a value:

| Key | When it's set | What it means |
| - | - | - |
| `error` | Every error | Short error title, such as `Invalid parameter`. |
| `type` | If the API sends it | The error category, one of the [error types](/errors#error-types). |
| `code` | If the API sends it | Stable machine code, such as `invalid_api_key`. See [error codes](/errors#error-codes). |
| `message` | If the API sends it | What went wrong, in words. |
| `fix` | If the API sends it | The API's next step for this error. |
| `retry_after` | If the API sends a retry time | Seconds to wait before retrying, from the `Retry-After` header or the error body. |
| `rate_limit_reset` | On a `429` with an `X-RateLimit-Reset` header | When the rate limit window resets, as the header sent it. |
| `docs_url` | If the API sends it | The section of the [errors page](/errors) for the `code`. |
| `request_id` | If the API sends an `X-Request-Id` header | The ID of the failed request. Include it when you [report a problem](/errors#report-a-problem). |
| `cause` | If the request failed before the API answered | The underlying network error, such as `client error (Connect) → invalid peer certificate: UnknownIssuer`. See [Proxies and corporate networks](#proxies-and-corporate-networks). |
| `hint` | If the CLI or the API has a next step | What to do next, in CLI terms, such as running `keenable login` after a `401`. |
| `billing_url` | On a `402` with `insufficient_credits`, or a `429` on a call without a key | Where to add credits or get an API key: the `billing_url` the API sent when it's an `https` link, otherwise `https://keenable.ai/console`. A `429` from Keenable's side (`search_rate_limited`, `fetch_rate_limited`) or from the fetched site doesn't set it. |

Branch on `type` and `code` when they're present, not on the text of `error` or `message`. To read the section for a `code`, open the error's `docs_url`, or run `keenable docs errors <code>` with CLI 0.11.0 or later. See [Open the docs](#open-the-docs).

On a `429`, the hint starts with when to retry. A wait of a minute or more also shows in minutes and hours, followed by the exact seconds. This keyless search hit the hourly limit and must wait 622 seconds:

```yaml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
error: Rate limit exceeded
type: rate_limit_error
code: public_rate_limit_hourly
message: …
fix: …
retry_after: 622
docs_url: https://docs.keenable.ai/errors#public-rate-limit-hourly
request_id: …
hint: Retry after 10m 22s (622s), or run `keenable login` for a higher limit.
billing_url: https://keenable.ai/console
```

The one-line summary on stderr ends with the same retry time: `error: Rate limit exceeded: … Retry after 10m 22s (622s)`. A wait under a minute reads `Retry after 2s`. With a key, the hint reads ``Rate limit reached for your API key. Retry after …, or run `keenable login` to switch accounts.`` instead. `retry_after` stays the number of seconds.

With `-p`, the CLI prints the error and the hint to stderr. It adds a `Docs:` line with the `docs_url` and a `Request ID:` line when the API sent them. When your credits are used up, it also prints `Add credits:` with the `billing_url`.

`billing_url`, the minutes-and-hours retry time and the retry time in the stderr summary need the next CLI release. Earlier versions end the keyless `429` hint with ``or run `keenable login` to authenticate and increase your limits.``

### Exit codes

`keenable search`, `keenable fetch` and `keenable monitors` exit with a code for each kind of failure, so a script can branch without reading the output. Search and fetch do so from CLI 0.5.1. Earlier versions exit with `1` for every failure. See [Updating](#updating).

The codes:

| Code | Meaning |
| - | - |
| `0` | Success. |
| `1` | Any other error: a local setup problem such as an unusable `SSL_CERT_FILE` or an invalid `KEENABLE_API_URL`. |
| `2` | Invalid command-line arguments, such as an empty search query or a fetch argument that isn't an `http` or `https` URL. The CLI sends no request. |
| `3` | Authentication or permission: the key is invalid, revoked or not allowed this. |
| `4` | Rate limited. Wait `retry_after` seconds, then retry. See [Rate limits](/rate-limits). |
| `5` | Out of funds: the allowance and the prepaid balance are used up. See [Balance and usage](/credits). |
| `6` | The page or site failed, such as a page that doesn't exist or a site that blocked the fetch. |
| `7` | Network: the request failed before the API answered. |
| `8` | Invalid request. Fix the arguments; retrying unchanged fails the same way. |
| `9` | Server error on Keenable's side. Retry later. |

When the API sends an error `type`, it sets the code: for example, every `rate_limit_error` exits with `4`. `keenable status` uses the same codes, and with `--json` it prints its error as one line of JSON on stdout. It needs the next CLI release. Other commands exit with `1` on any error, except `keenable update --check`, which exits with `7` when it can't get the latest version (see [Updating](#updating)), and the two-step agent login (see [Log in from an agent in two steps](#log-in-from-an-agent-in-two-steps)). Arguments the CLI can't parse, such as an unknown flag or an unknown `keenable docs` topic, exit with `2` in every command.

`keenable monitors` has two cases of its own:

* Without an API key, it exits with `3` before it sends a request.
* `keenable monitors delete` without `--yes` exits with `1` and deletes nothing when it can't ask you to confirm, for example when stdin isn't a terminal. Before CLI 0.12.0, `KEENABLE_YES=1` in the environment counts as `--yes` here too. From CLI 0.12.0, the error has `code: confirmation_required`, so an agent can tell it needs your OK, and its hint says to confirm with you first. If you answer no at the prompt, it exits with `0`.

### Balance left

With an API key, a billed search or fetch response carries a `usage` object that says what your organization has left after the call. YAML and `--json` output include it as the API sends it. With `-p`, the CLI prints it on one line on stderr:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Balance left: $396.48 (https://keenable.ai/console)
```

The amount is `usage.balance` in US dollars, exactly as the API sends it in `amount_decimal`. If the response has no `usage.balance` but has `usage.credits_remaining`, the line shows that instead, in credits of \$0.004 each, as `Credits left: N (https://keenable.ai/console)`. If it has neither, for example when the balance couldn't be read, the CLI prints no line. A fetch of several URLs prints one line, with the lowest balance any of its pages reports. Keyless calls report no usage and print no line. `Balance left` needs CLI 0.10.0 or later. CLI 0.5.1 to 0.9.0 print `Credits left` when the response has `usage.credits_remaining`, and older versions print no line. See [Balance and usage](/credits#reading-usage-per-call).

## Open the docs

`keenable docs` opens the page of these docs for a topic in your browser, so you can read about a command or an error without searching:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# The CLI reference, this page
keenable docs

# The section on one command
keenable docs fetch

# The section for one error code
keenable docs errors invalid_api_key

# Print the URL instead of opening it
keenable docs errors invalid_api_key --print
```

At a terminal, the CLI opens the page and prints `Opened <url>` to stderr. With `--print`, or when stdout isn't a terminal, it opens nothing and prints only the URL on stdout, so a script or an agent can read it. If the browser doesn't open, the CLI prints `Could not open a browser. Open this link:` to stderr and the URL on stdout. The command makes no API call and needs no key. `keenable docs` needs CLI 0.11.0 or later.

Each topic opens one page or section. Topics and aliases ignore case. The `skills` topic needs CLI 0.12.0 or later:

| Topic | Aliases | Opens |
| - | - | - |
| `cli` | | This page (the default) |
| `install` | | [Installation](#installation) |
| `login` | `auth`, `logout` | [Authentication](#authentication) |
| `mcp` | `configure-mcp`, `reset` | [MCP setup](#mcp-setup) |
| `skills` | `setup` | [Agent skills](#agent-skills) |
| `search` | | [Search](#search) |
| `fetch` | | [Fetch](#fetch) |
| `monitors` | | [Monitors](#monitors) |
| `config` | | [Search mode](#search-mode) |
| `status` | | [Check your login](#check-your-login) |
| `session` | `session-id` | [Session IDs](#session-ids) |
| `errors` | | The [errors page](/errors) |
| `exit-codes` | | [Exit codes](#exit-codes) |
| `update` | | [Updating](#updating) |
| `proxy` | `network` | [Proxies and corporate networks](#proxies-and-corporate-networks) |
| `api-url` | | [API base URL](#api-base-url) |
| `api` | | The [API reference](/api-reference) |
| `rate-limits` | | [Rate limits](/rate-limits) |

An unknown topic is a usage error: the CLI exits with code `2` and lists the topics.

After `errors`, an error code opens its section under [Error codes](/errors#error-codes), the same address as the error's `docs_url`. The CLI trims spaces around the code and ignores its case. `-` works in place of `_`, so `invalid-api-key` opens the same section. A code the CLI doesn't know still gets a link of the same form, with a warning on stderr that the page may have no section for it. A code after any other topic exits with code `2`, and so does a code that is empty after trimming or has any character other than ASCII letters, digits, `_` and `-`.

## Updating

The CLI checks for updates once per hour. When a newer version is out, commands with human-readable output (`search`, `fetch` and `monitors` with `-p`, and `login`, `config`, `configure-mcp` and the like) end with a notice that names the version and the command to update with. From version 0.7.2 the notice also links the [latest release notes](https://github.com/keenableai/keenable-cli/releases/latest). `search`, `fetch` and `monitors` without `-p` print YAML and never check, so scripts and agents that read YAML see no notice.

To update a Homebrew install, run:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
brew update && brew upgrade keenable-cli
```

If you installed with an installer script, run `keenable update` instead. The [CLI changelog](https://github.com/keenableai/keenable-cli/blob/main/CHANGELOG.md) lists what changed in each version, and marks changes that can break a script.

To see whether a newer version exists without installing it, run:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable update --check
```

The CLI asks GitHub for the latest release. It prints your version, the latest version, how this copy was installed and the command that updates it, on a line of its own so you can copy it. It installs nothing.

Add `--json` to get the same report as one line of JSON on stdout:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable update --check --json
```

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{"current":"0.8.0","latest":"0.9.0","update_available":true,"install_method":"installer","update_command":"keenable update"}
```

`install_method` is `installer` for an install made with an installer script, `homebrew` for Homebrew, and `other` for anything else. An `other` install can't update itself, so `update_command` is the installer command. The installer puts the latest version in `$CARGO_HOME/bin` (usually `~/.cargo/bin`). If the copy you checked is somewhere else, remove it or put that directory first on your `PATH`.

The command exits with `0` whether or not an update exists. If it can't get a usable version from GitHub, it exits with `7` and prints the error and a hint. For a connection problem the hint is about `HTTPS_PROXY` or `NO_PROXY`; when GitHub's per-address limit is hit, it says to retry later. `--json` works only with `--check`. `--check` and `--json` need CLI 0.9.0 or later.

## Proxies and corporate networks

The CLI trusts its bundled root certificates and your operating system's certificate store, so a company root CA installed on the machine works without setup. If your network inspects TLS and the CA isn't in the system store, point `SSL_CERT_FILE` at a PEM bundle that contains it:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export SSL_CERT_FILE=/path/to/company-ca.pem
```

`SSL_CERT_DIR` works too. When either is set, the CLI uses it instead of the system store and keeps its bundled roots. If the file is missing or isn't valid PEM, every command stops with `Invalid SSL_CERT_FILE: <path>: <reason>`.

To send requests through a proxy, set `HTTPS_PROXY` or `ALL_PROXY`. Put a proxy login in the URL. Hosts in `NO_PROXY` are reached directly, and lowercase names work too. Without these variables, the CLI uses the macOS or Windows system proxy settings. PAC files aren't supported.

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export HTTPS_PROXY=http://user:password@proxy.example.com:8080
```

Changes to these variables take effect on the next command.

When a request fails on the network, the error says why and suggests a fix. The hint names the host the CLI called: with `KEENABLE_API_URL` set, that is your API host, and that is the host to add to `NO_PROXY` (an IPv6 address without brackets, such as `::1`). CLI 0.8.0 and older always name `api.keenable.ai`. In YAML output, the error adds `cause` and `hint`:

```yaml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
error: Request failed
message: error sending request for url (https://api.keenable.ai/v1/search/public)
cause: 'client error (Connect) → invalid peer certificate: UnknownIssuer'
hint: The server's certificate isn't trusted. If you're behind a TLS-inspecting proxy, set SSL_CERT_FILE to your company's CA bundle (PEM), or add that CA to your OS certificate store.
```

Add `-v` (`--verbose`) to any command to see the proxy in use, the certificate sources the CLI loaded and the full error chain:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable search "rust async patterns" -p -v
```

## API base URL

To send the CLI's API calls to another address, such as a local gateway, set `KEENABLE_API_URL` to its base URL. Without it, the CLI calls `https://api.keenable.ai`. This command sends a search to a gateway on port 8080:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
KEENABLE_API_URL=http://127.0.0.1:8080 keenable search "rust async"
```

The CLI sends the search to `http://127.0.0.1:8080/v1/search`, or to `/v1/search/public` if no API key is set. The value must follow these rules:

* It starts with `https://`. Plain `http://` works only for `localhost`, `127.0.0.1` and `::1`.
* It has no query string and no fragment.
* It has no user name or password.
* The CLI keeps a path prefix. With `https://gateway.example.com/keenable`, searches go to `https://gateway.example.com/keenable/v1/search`.
* The CLI removes trailing slashes.

Search, fetch, `login` and the API key check in `configure-mcp` all use this URL. `configure-mcp` still writes the production MCP URL, `https://api.keenable.ai/mcp`, into your clients. The [SDKs](/sdks#configuration) read the same variable.

If the value breaks a rule, the command exits with code `1` before it sends a request. This is the YAML output for `KEENABLE_API_URL=http://example.com keenable search "rust async"`:

```yaml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
error: Invalid KEENABLE_API_URL
message: KEENABLE_API_URL must be an https:// URL (http is allowed only for localhost, 127.0.0.1 and ::1), got "http://example.com"
hint: Fix KEENABLE_API_URL or unset it to use https://api.keenable.ai.
```

With `-p`, and for `login` and `configure-mcp`, the CLI prints the same message and hint to stderr.

### Saved keys and other base URLs

The CLI sends a saved API key only to the base URL it was saved for. `keenable login` saves the key for the current `KEENABLE_API_URL`, or for `https://api.keenable.ai` when the variable isn't set, and keeps the keys you saved for other base URLs. `keenable logout` removes only the key for the current base URL. When you have a key saved for `https://api.keenable.ai` but none for the current base URL, a search or fetch stops with exit code `1` and sends nothing, so a `KEENABLE_API_URL` set by a project's environment can't send your key to another host:

```yaml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
error: Stored API key not used
message: The stored API key was saved for https://api.keenable.ai and is not sent to http://127.0.0.1:8080.
hint: Pass a key for http://127.0.0.1:8080 with KEENABLE_API_KEY or --api-key, or run `keenable login` with KEENABLE_API_URL set to save one for it. Unset KEENABLE_API_URL to use https://api.keenable.ai.
```

To use a gateway, pass its key with `KEENABLE_API_KEY` or `--api-key`, or run `keenable login` with `KEENABLE_API_URL` set.

The CLI follows a redirect only to the same scheme, host and port. A redirect to another host, or from `https` to `http`, fails with exit code `7`, and the API key isn't sent.

## Related pages

> [card] [Connect your agent (MCP)](/mcp-server)
>
> Connect the Keenable MCP server to Claude Code, Cursor, Codex and other clients for web search and fetch with no key. Sign in for higher limits and Monitors.

> [card] [Claude](/integrations/claude)
>
> Add Keenable web search to Claude from the Connectors Directory, or to Claude Code with one command, and keep Claude's own web search from competing.

> [card] [Quickstart](/index)
>
> Give your agent web search in under two minutes, with no account or API key. Paste one prompt into your coding agent, or install the SDK and search.

> [card] [Keyless access](/guides/keyless-access)
>
> How to call search and fetch with no API key: the /public paths, the X-Keenable-Title header, /mcp-public, and the 1,000 per hour keyless limit per IP.


---

# Keenable SDKs for Python, TypeScript, Go and Rust
Source: https://docs.keenable.ai/sdks

Install the official Keenable SDK for Python, TypeScript, Go or Rust with one command, search with no key, then add fetch, tool calling and Monitors.

The official SDKs give your code web search, page fetch and [Monitors](/products/monitors) in Python, TypeScript, Go and Rust. Search results come back ready to paste into a prompt.

Each language has its own page with install, authentication, search, fetch, Monitors, webhook verification and error classes: [TypeScript](/sdks/typescript), [Python](/sdks/python), [Go](/sdks/go) and [Rust](/sdks/rust).

## What you get

* `search` returns ranked pages with their text extracted. `fetch` takes a list of up to 20 URLs and returns each page as markdown, in the same order.
* `to_context()` renders results as numbered `[n] Title (url)` sources a model can cite.
* `TOOLS` holds OpenAI-format definitions for `keenable_search` and `keenable_fetch`. A helper runs whichever tool the model calls. See [Tool calling](/tool-calling), with complete loops for [Anthropic](/tool-calling/anthropic), [OpenAI](/tool-calling/openai), [Gemini](/tool-calling/gemini), [Mistral](/tool-calling/mistral) and [Ollama or vLLM](/tool-calling/open-models).
* In Python, `AsyncKeenable` has the same methods as the sync client. See [Async](#async). The Rust client is async and runs on Tokio.
* Search and fetch work with no account and no key. Monitors needs an API key. A key also raises your rate limit, and lets one fetch read 20 URLs instead of 10.

## Install

Install the package for your language:

```bash TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install keenable
```

```bash Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install keenable
```

```bash Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
go get github.com/keenableai/keenable-sdk/go@latest
```

```bash Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
cargo add keenable
```

The SDKs need Python 3.9, Node 18, Go 1.22 or Rust 1.85, or newer. The TypeScript SDK has no runtime dependencies.

Keenable has no official SDK for other languages, such as Java, Ruby, PHP or C#. From those languages, call the HTTP API. See the [API reference](/api-reference).

On macOS and many Linux distributions, system Python refuses a global `pip install`. If it does, install the package into a virtual environment: run `python3 -m venv .venv`, then `source .venv/bin/activate`. In an empty folder, run `go mod init example.com/demo` before `go get`. The Rust samples also need an async runtime: `cargo add tokio --features macros,rt-multi-thread`.

## Versions

These pages describe the SDKs as they are in the [SDK repository](https://github.com/keenableai/keenable-sdk). A package registry can hold an older release, and the install commands above take the latest one there. This table shows both versions for each language, and the command that prints the version you have:

| Language | Package | Latest release | SDK repository | Check your version |
| - | - | - | - | - |
| [TypeScript](/sdks/typescript) | [npm](https://www.npmjs.com/package/keenable) | 0.5.0 | 0.5.0 | `npm ls keenable` |
| [Python](/sdks/python) | [PyPI](https://pypi.org/project/keenable/) | 0.5.0 | 0.5.0 | `pip show keenable` |
| [Go](/sdks/go) | [pkg.go.dev](https://pkg.go.dev/github.com/keenableai/keenable-sdk/go) | 0.5.0 | 0.5.0 | `go list -m github.com/keenableai/keenable-sdk/go` |
| [Rust](/sdks/rust) | [crates.io](https://crates.io/crates/keenable) | 0.5.0 | 0.5.0 | `cargo tree -p keenable --depth 0` |

Release versions checked on 2026-11-27.

On an older release, a method marked "Needs SDK" doesn't exist, so the call fails. An option marked that way behaves differently in each language. Python raises a `TypeError` on the unknown keyword argument. In TypeScript it's a type error, but the npm package ignores an option it doesn't know, so plain JavaScript, or code TypeScript doesn't check, runs the call without it and raises no error. A search then comes back without the filter, and a fetch without the option. Until a newer release is out, call the [API](/api-reference) over HTTP for it. To check a webhook signature without the SDK, follow [Verify a webhook](/products/monitors#verify-a-webhook).

## Run a keyless search

This program runs one search without a key and prints the top 3 results as a citable block:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const results = await client.search("fastest inference providers 2026", { maxResults: 3 });
  console.log(results.toContext());
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # keyless: no API key needed to try it
results = client.search("fastest inference providers 2026", max_results=3)
print(results.to_context())
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"fmt"
	"log"

	"github.com/keenableai/keenable-sdk/go"
)

func main() {
	client, err := keenable.New(nil) // keyless: no API key needed to try it
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	results, err := client.Search(context.Background(), "fastest inference providers 2026",
		&keenable.SearchOptions{MaxResults: 3})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(results.ToContext(nil))
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, SearchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // keyless: no API key needed to try it
    let results = client
        .search_with(
            "fastest inference providers 2026",
            &SearchOptions {
                max_results: Some(3),
                ..Default::default()
            },
        )
        .await?;
    println!("{}", results.to_context());
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My App" \
  -d '{"query": "fastest inference providers 2026", "max_results": 3}'
```

Save it in the directory where you installed the SDK and run it. In a new TypeScript project, `npx tsx index.ts` works as is: `npx` downloads `tsx` the first time, so you don't install it. To run the file with plain `node`, name it `index.mjs` or add `"type": "module"` to `package.json`, because the program uses a top-level `import`.

| Language | Save as | Run |
| - | - | - |
| TypeScript | `index.ts` | `npx tsx index.ts` |
| Python | `main.py` | `python main.py` |
| Go | `main.go` | `go run .` |
| Rust | `src/main.rs` | `cargo run` |
| curl | | Paste the command into a terminal. |

You see one `[n] Title (url)` header per result, followed by the page text:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
[1] Hugging Face Inference Providers · Supported Models (https://huggingface.co/inference)
…

[2] Fastest LLM Inference Provider 2026: TTFT, tok/s, p99 (https://openbenchmarks.com/inference/fastest-inference-provider) - published 2026-09-03T00:00:00Z
Baseten recorded the lowest end-to-end p99 latency at 3.23 seconds on this run, with a median of 331 ms…

[3] Best LLM Inference Providers Compared for 2026 - SiliconFlow (https://siliconflow.com/articles/the-best-inference-provider-for-llms)
…
```

Each result has `title`, `url` and `snippet`, the page text extracted for the query, which is the field to put in a prompt. It also has `published_at` (`publishedAt` in TypeScript, `PublishedAt` in Go) and `acquired_at`, each an ISO 8601 UTC timestamp when the API has one. Results come back ranked, most relevant first. `description` is always empty and is deprecated, so read `snippet`.

To raise your limit, [create an API key](/api-keys) and set `KEENABLE_API_KEY`. The code stays the same.

## Search with an API key, several at once

This program creates one client with your [API key](/api-keys), runs 4 searches with at most 2 in flight, and prints each query's result count and top URL. It stops before any request when `KEENABLE_API_KEY` isn't set:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

const QUERIES = [
  "official Postgres documentation on logical replication slots",
  "release notes for the latest PostgreSQL major version",
  "guide to monitoring Postgres replication lag",
  "Postgres documentation on the max_slot_wal_keep_size setting",
];
const IN_FLIGHT = 2; // at most 2 calls in flight at once

async function main() {
  const apiKey = process.env.KEENABLE_API_KEY;
  if (!apiKey) throw new Error("Set KEENABLE_API_KEY");
  // One client for every call: it reuses its connections.
  const client = new Keenable({ apiKey });

  const lines: string[] = new Array(QUERIES.length);
  let next = 0;
  async function worker() {
    while (next < QUERIES.length) {
      const i = next++;
      const results = await client.search(QUERIES[i], { maxResults: 3 });
      lines[i] = `${results.length} results, top: ${results.results[0]?.url ?? "-"}`;
    }
  }
  await Promise.all(Array.from({ length: IN_FLIGHT }, worker));

  QUERIES.forEach((query, i) => console.log(`${query.slice(0, 40).padEnd(40)}  ${lines[i]}`));
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import asyncio
import os

from keenable import AsyncKeenable

QUERIES = [
    "official Postgres documentation on logical replication slots",
    "release notes for the latest PostgreSQL major version",
    "guide to monitoring Postgres replication lag",
    "Postgres documentation on the max_slot_wal_keep_size setting",
]
IN_FLIGHT = 2  # at most 2 calls in flight at once


def summary(outcome):
    if isinstance(outcome, Exception):
        return f"error: {outcome}"
    return f"{len(outcome)} results, top: {outcome[0].url if outcome else '-'}"


async def main():
    api_key = os.environ["KEENABLE_API_KEY"]  # stops here when the key isn't set
    limit = asyncio.Semaphore(IN_FLIGHT)
    # One client for every call: it reuses its connections.
    async with AsyncKeenable(api_key=api_key) as client:

        async def search(query):
            async with limit:
                return await client.search(query, max_results=3)

        # return_exceptions: every search finishes before the client closes,
        # and one failed search doesn't stop the others.
        outcomes = await asyncio.gather(*(search(q) for q in QUERIES), return_exceptions=True)

    for query, outcome in zip(QUERIES, outcomes):
        print(f"{query[:40]:<40}  {summary(outcome)}")


asyncio.run(main())
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"fmt"
	"log"
	"os"
	"sync"

	"github.com/keenableai/keenable-sdk/go"
)

var queries = []string{
	"official Postgres documentation on logical replication slots",
	"release notes for the latest PostgreSQL major version",
	"guide to monitoring Postgres replication lag",
	"Postgres documentation on the max_slot_wal_keep_size setting",
}

const inFlight = 2 // at most 2 calls in flight at once

func main() {
	apiKey := os.Getenv("KEENABLE_API_KEY")
	if apiKey == "" {
		log.Fatal("set KEENABLE_API_KEY")
	}
	// One client for every call: it reuses its connections.
	client, err := keenable.New(&keenable.Options{APIKey: &apiKey})
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	lines := make([]string, len(queries))
	slots := make(chan struct{}, inFlight)
	var wg sync.WaitGroup
	for i, query := range queries {
		wg.Add(1)
		go func(i int, query string) {
			defer wg.Done()
			slots <- struct{}{}
			defer func() { <-slots }()

			results, err := client.Search(context.Background(), query, &keenable.SearchOptions{MaxResults: 3})
			switch {
			case err != nil:
				lines[i] = "error: " + err.Error()
			case len(results.Results) == 0:
				lines[i] = "0 results"
			default:
				lines[i] = fmt.Sprintf("%d results, top: %s", len(results.Results), results.Results[0].URL)
			}
		}(i, query)
	}
	wg.Wait()

	for i, query := range queries {
		if len(query) > 40 {
			query = query[:40]
		}
		fmt.Printf("%-40s  %s\n", query, lines[i])
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, Error, Options, SearchOptions, SearchResponse};
use tokio::task::JoinSet;

static QUERIES: [&str; 4] = [
    "official Postgres documentation on logical replication slots",
    "release notes for the latest PostgreSQL major version",
    "guide to monitoring Postgres replication lag",
    "Postgres documentation on the max_slot_wal_keep_size setting",
];
const IN_FLIGHT: usize = 2; // at most 2 calls in flight at once

fn summary(results: &SearchResponse) -> String {
    match results.results.first() {
        Some(top) => format!("{} results, top: {}", results.results.len(), top.url),
        None => "0 results".into(),
    }
}

#[tokio::main]
async fn main() -> Result<(), Error> {
    let api_key = std::env::var("KEENABLE_API_KEY").expect("set KEENABLE_API_KEY");
    // One client for every call. A clone shares its connections.
    let client = Client::with_options(Options { api_key: Some(api_key), ..Default::default() })?;

    let mut lines = vec![String::new(); QUERIES.len()];
    let mut set = JoinSet::new();
    for (i, query) in QUERIES.iter().enumerate() {
        // A slot frees up when a search finishes, so at most IN_FLIGHT run at once.
        if set.len() == IN_FLIGHT {
            let (j, outcome) = set.join_next().await.expect("a search is running").expect("search task panicked");
            lines[j] = summary(&outcome?);
        }
        let client = client.clone();
        let opts = SearchOptions { max_results: Some(3), ..Default::default() };
        set.spawn(async move { (i, client.search_with(query, &opts).await) });
    }
    while let Some(joined) = set.join_next().await {
        let (j, outcome) = joined.expect("search task panicked");
        lines[j] = summary(&outcome?);
    }

    for (query, line) in QUERIES.iter().zip(&lines) {
        let short: String = query.chars().take(40).collect();
        println!("{short:<40}  {line}");
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# 4 searches, at most 2 at once (-P 2), with an API key. Each prints one line when it finishes.
# --retry retries a 429 and waits for its Retry-After header (curl 7.66.0 or later).
# -f makes an HTTP error fail the search, so xargs exits non-zero.
: "${KEENABLE_API_KEY:?Set KEENABLE_API_KEY}" # stops here when the key isn't set
search='
  body=$(curl -fsS --retry 3 -X POST https://api.keenable.ai/v1/search \
    -H "Content-Type: application/json" \
    -H "X-API-Key: $KEENABLE_API_KEY" \
    -d "{\"query\": \"$1\", \"max_results\": 3}") || exit 1
  printf "%s\n" "$body" | jq -r --arg q "$1" "$2"'
summary='"\(($q[:40] + " " * 40)[:40])  \(.results | length) results, top: \(.results[0].url // "-")"'
printf '%s\n' \
  "official Postgres documentation on logical replication slots" \
  "release notes for the latest PostgreSQL major version" \
  "guide to monitoring Postgres replication lag" \
  "Postgres documentation on the max_slot_wal_keep_size setting" |
  xargs -P 2 -I {} sh -c "$search" _ {} "$summary"
```

You see one line per query, in the order of the list, whichever search finished first. The curl tab prints each line as its search finishes, so the order can change. A search that fails prints curl's error on stderr instead of its line, the other searches still run, and the command exits non-zero.

Two habits keep a parallel run fast and inside your [rate limit](/rate-limits):

* **Create one client and share it.** Every call on a client reuses its connections. In Go, call `Close` when you're done. In Python, `async with` closes the client. In Rust, a `clone()` of the client shares its connection pool, so clone it into each task.
* **Cap the calls in flight.** No SDK limits how many calls run at once, and starting hundreds at once with `asyncio.gather` or `Promise.all` turns most of them into `429`s. Each SDK retries a `429` after `Retry-After`, up to 2 times by default.

| Language | Cap calls in flight with |
| - | - |
| Python | `AsyncKeenable` and an `asyncio.Semaphore` |
| TypeScript | A fixed number of worker loops under one `Promise.all` |
| Go | A buffered channel as a semaphore, with a `sync.WaitGroup` |
| Rust | A `tokio::task::JoinSet` that waits for one search to finish before it starts another |

With an API key, searches and fetches share your organization's limit of 10 requests per second by default. A cap of calls in flight isn't a cap per second: fast calls can still pass it, and the SDK's retries then slow the run down. [High-volume research](/guides/high-volume-research) covers sizing the cap, the `429` you still get after the retries, and grouping a run with a session ID.

### What the SDKs don't cover

[Time Machine](/api-reference/time-machine) (`/v1/time-machine/search`, `/fetch` and `/versions`) has no method in any SDK. Call it over HTTP, as its page shows with curl. The SDKs' `query_time` search filter is a normal search, not a Time Machine call.

## Configuration

Every SDK reads two environment variables:

| Variable | Default | Purpose |
| - | - | - |
| `KEENABLE_API_KEY` | unset | Your API key. Unset means keyless. |
| `KEENABLE_API_URL` | `https://api.keenable.ai` | The API base URL. |

You can also pass settings to the constructor:

| Setting | Python | TypeScript | Go (`keenable.Options`) | Rust (`keenable::Options`) |
| - | - | - | - | - |
| API key | `api_key` | `apiKey` | `APIKey` (pointer) | `api_key` |
| Base URL | `base_url` | `baseUrl` | `BaseURL` (pointer) | `base_url` |
| Timeout | `timeout`, in seconds (default 30) | `timeoutMs` (default 30000) | `Timeout` (default 30s) | `timeout`, a `Duration` (default 30s) |
| Client source | `client_source` | `clientSource` | `ClientSource` | `client_source` |
| Your own HTTP client, for a proxy or custom transport | `client` (an `httpx.Client`) | `fetch` | `HTTPClient` (an `*http.Client`) | `http_client` (a `reqwest::ClientBuilder`) |

The SDK sends the client source as the `X-Keenable-Title` header. It defaults to `Keenable SDK`. If you build an integration on top of an SDK, set it to your product's name, so Keenable attributes the traffic to your product.

## Methods

| What it does | Python | TypeScript | Go | Rust |
| - | - | - | - | - |
| Search the web | `search(query, **filters)` | `search(query, options)` | `Search(ctx, query, *SearchOptions)` | `search(query)`, `search_with(query, &SearchOptions)` |
| Fetch up to 20 pages | `fetch(urls, **options)` | `fetch(urls, options)` | `Fetch(ctx, urls)`, `FetchWithOptions(ctx, urls, *FetchOptions)` | `fetch(urls)`, `fetch_with(urls, &FetchOptions)` |
| Render a citable block | `to_context()` | `toContext()` | `ToContext(nil)` | `to_context()` |
| List the results a block cites | `cited()` | `cited()` | `Cited(nil)` | `cited()` |
| Tool definitions | `TOOLS` | `TOOLS` | `Tools` | `tools()` |
| Run a tool call | `run_tool_call` (`arun_tool_call` for async) | `runToolCall` | `RunToolCall` | `run_tool_call` |
| [Check who an API key belongs to](#check-an-api-key) | `identity()` | `identity()` | `Identity(ctx, *RequestOptions)` | `identity()`, `identity_with(&RequestOptions)` |

Search takes the [Search parameters](/products/search#key-parameters), named in each language's style: `published_after` in Python and Rust, `publishedAfter` in TypeScript, `PublishedAfter` in Go. In Rust they are fields on `SearchOptions`. The same pattern holds for every parameter:

| Parameter | Python and Rust | TypeScript | Go | What it does |
| - | - | - | - | - |
| [Exclude domains](/api-reference/search#exclude-domains) | `exclude_domains` | `excludeDomains` | `ExcludeDomains` | Leaves out these hosts. |
| Objective | `objective` | `objective` | `Objective` | Says what the search is for. Sent only when set. |
| Disable cards | `disable_cards` | `disableCards` | `DisableCards` | Returns ordinary web pages in place of cards. Sent only when true. |
| [Moderation](/api-reference/search#request) | `moderation` | `moderation` | `Moderation` | `moderate` or `strict` removes unsafe results. Sent only when set. |
| Mode | `mode` | `mode` | `Mode` | `pro` or `realtime`. Sent only when set. |

Without `mode`, your organization's default mode applies, which is `pro` unless Keenable set another for your organization. Releases before 0.5.0 send `pro` when you don't set a mode. `disable_cards` and `moderation` work only in `pro` and `realtime`, so with `mode` unset the API checks them against your organization's default and returns `400` if it's another mode. Set `mode` to be sure.

The `keenable_search` tool offers `objective`, `disable_cards` and `moderation` to the model too.

The search response has `warnings`: a list of `SearchWarning` entries, each with `code`, `path` and `message`, that names what a request should change, such as a [deprecated parameter](/api-reference/search#deprecation-warnings). In Go it's `Warnings`, with `Code`, `Path` and `Message`.

`fetch` sends one [`POST /v1/fetch`](/api-reference/fetch-post) call for the whole list. Without a key, it calls `POST /v1/fetch/public`, which reads up to 10 URLs per call, each counting toward the [keyless rate limit](/rate-limits). `results[i]` is the page for `urls[i]`. A URL that failed has `error` set (a `FetchError`), and the other URLs still come back. In Python a lone string counts as one URL. Each option is sent only when you set it:

| Option | Python and Rust | TypeScript | Go | What it does |
| - | - | - | - | - |
| [Max characters](/api-reference/fetch-post#what-each-page-returns) | `max_chars` | `maxChars` | `MaxChars` | Caps each page's `content`. |
| [Prompt](/api-reference/fetch-post#what-each-page-returns) | `prompt` | `prompt` | `Prompt` | Turns each page's `content` into a model's answer to it. |
| [Schema](/api-reference/fetch-post#what-each-page-returns) | `schema` | `schema` | `Schema` | A JSON Schema. Each page's answer is in `structured`. |
| Links | `links` | `links` | `Links` | The most links per page to return. |
| Images | `images` | `images` | `Images` | The most images per page to return. |
| [Max age](/api-reference/fetch-post#where-pages-come-from) | `max_age_hours` | `maxAgeHours` | `MaxAgeHours` | Uses Keenable's indexed copy only if it's younger than this. `0` reads every page live. `-1` reads only the indexed copy, never the live page. |

The `live` option of the earlier single-URL `fetch` is gone: send `max_age_hours=0` for a live read.

Search and fetch both take a session ID that groups the calls of one run: `session_id` in Python and Rust, `sessionId` in TypeScript, `SessionID` in Go. The SDK sends it as the `X-Keenable-Session-Id` header, with or without a key, and a nonblank value replaces a header of that name from the client's default headers. An empty or spaces-only value counts as unset, so it can't clear a default session ID. It takes printable ASCII only: anything else fails with the SDK's invalid-request error and sends nothing. The API keeps the first 128 characters. With a release before 0.5.0, send the header through the client's default headers (TypeScript from `keenable` 0.3.0, the first release on npm with `defaultHeaders`). See [Group a run with a session ID](/guides/high-volume-research#group-a-run-with-a-session-id).

### Check an API key

`identity()` calls [`GET /v1/auth/user`](/api-reference/auth-user) and returns the organization the key's calls draw on and the user who created the key. The call is free. Call it once at startup to catch a mistyped or revoked key before your first search. This program prints both:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  // reads KEENABLE_API_KEY from the environment
  const client = new Keenable();
  const me = await client.identity();
  console.log("Organization:", me.orgId, me.orgName);
  console.log("Created by:", me.userId, me.email);
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

# reads KEENABLE_API_KEY from the environment
client = Keenable()
me = client.identity()
print("Organization:", me.org_id, me.org_name)
print("Created by:", me.user_id, me.email)
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"fmt"
	"log"

	"github.com/keenableai/keenable-sdk/go"
)

func main() {
	// reads KEENABLE_API_KEY from the environment
	client, err := keenable.New(nil)
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	me, err := client.Identity(context.Background(), nil)
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println("Organization:", me.OrgID)
	if me.OrgName != nil { // nil when the API has no name
		fmt.Println("Name:", *me.OrgName)
	}
	fmt.Println("Created by:", me.UserID)
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::Client;

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    // reads KEENABLE_API_KEY from the environment
    let client = Client::new()?;
    let me = client.identity().await?;
    println!("Organization: {} {:?}", me.org_id, me.org_name);
    println!("Created by: {} {:?}", me.user_id, me.email);
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl https://api.keenable.ai/v1/auth/user \
  -H "X-API-Key: $KEENABLE_API_KEY"
```

`email`, `display_name` and `org_name` are empty (`None`, `null` or `nil`) when Keenable has no value for them. Without a key, `identity()` sends no request and fails with the SDK's authentication error, code `missing_api_key`. A key the API rejects fails with the same error class.

### Read prices and your balance

`billing()` calls [`GET /v1/billing`](/api-reference/billing) and returns the price of each SKU and, with a key, your organization's available balance. The call is free and works without a key, which returns list prices and no account. Each amount is in US dollars, with `amount` for display and `amount_decimal` as an exact string to add amounts up. This program prints your balance and each price:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  // reads KEENABLE_API_KEY from the environment
  const client = new Keenable();
  const billing = await client.billing();
  if (billing.account) {
    const available = billing.account.balance.available;
    console.log("Available:", available.amount, available.currency);
  }
  for (const price of billing.prices) {
    console.log(price.sku, price.unitPrice.amount, "per", price.unit);
  }
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

# reads KEENABLE_API_KEY from the environment
client = Keenable()
billing = client.billing()
if billing.account:
    available = billing.account.balance.available
    print("Available:", available.amount, available.currency)
for price in billing.prices:
    print(price.sku, price.unit_price.amount, "per", price.unit)
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"fmt"
	"log"

	"github.com/keenableai/keenable-sdk/go"
)

func main() {
	// reads KEENABLE_API_KEY from the environment
	client, err := keenable.New(nil)
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	billing, err := client.Billing(context.Background(), nil)
	if err != nil {
		log.Fatal(err)
	}
	if billing.Account != nil {
		available := billing.Account.Balance.Available
		fmt.Println("Available:", available.Amount, available.Currency)
	}
	for _, price := range billing.Prices {
		fmt.Println(price.SKU, price.UnitPrice.Amount, "per", price.Unit)
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::Client;

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    // reads KEENABLE_API_KEY from the environment
    let client = Client::new()?;
    let billing = client.billing().await?;
    if let Some(account) = &billing.account {
        let available = &account.balance.available;
        println!("Available: {} {}", available.amount, available.currency);
    }
    for price in &billing.prices {
        println!("{} {} per {}", price.sku, price.unit_price.amount, price.unit);
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl https://api.keenable.ai/v1/billing \
  -H "X-API-Key: $KEENABLE_API_KEY"
```

### Context size

`to_context()` keeps a prompt small. It cleans each result's text first: it drops images, resolves relative links and flattens tables. It then cuts each result's text at a word boundary near 2,000 characters, ending it with "…", so one long page can't take the whole block. Last, it adds whole results in rank order. If a result would take the block past 12,000 characters, `to_context()` leaves out that result and every result after it, so the block never ends in the middle of a result. The first result is always kept, even if it's longer than the limit on its own.

`cited()` returns the results that `to_context()` kept, in the same order. Index 0 is the source the model cites as `[1]`.

You can change each limit per call:

| Limit | Default | Python | TypeScript | Go (`keenable.ContextOptions`) | Rust (`keenable::ContextOptions`) |
| - | - | - | - | - | - |
| Characters for the block | 12,000 | `max_chars` | `maxChars` | `MaxChars` | `max_chars` |
| Characters for each result | 2,000 | `max_snippet_chars` | `maxSnippetChars` | `MaxSnippetChars` | `max_snippet_chars` |
| Results to consider, from the top | All | `max_results` | `maxResults` | `MaxResults` (pointer) | `max_results` |
| Publication date in each header | Shown | `include_dates` | `includeDates` | `IncludeDates` (pointer) | `include_dates` |

To turn off the per-result cap, pass `None` in Python, `null` in TypeScript, a negative number in Go or `None` in Rust. In Go, `0` means the default.

The limits apply only to the rendered block. Each result's `snippet` keeps the full text. To get shorter text for each result from the API, pass `snippet_max_length` to search, from 180 to 10000 characters.

On a fetched page, `to_context()` takes only the character limit and cuts the page content at it.

### Monitors

Every SDK has the [Monitors](/products/monitors) API under `monitors`: `client.monitors` in Python and TypeScript, `client.Monitors` in Go, `client.monitors()` in Rust. It needs SDK version 0.2.0 or newer. On an older version there is no `monitors` property, so upgrade, or call the [Monitors API](/api-reference/monitors/create) over HTTP with curl. Monitors needs an API key. Without one, a call fails with the SDK's authentication error and sends no request.

| What it does | Python | TypeScript | Go | Rust |
| - | - | - | - | - |
| [Create a search or page monitor](/api-reference/monitors/create) | `create(search=..., ...)`, `create(type="page", page=..., ...)` | `create({ search, ... })`, `create({ type: "page", page, ... })` | `Create(ctx, *MonitorCreateParams)` | `create(&MonitorCreateParams)` |
| [List monitors](/api-reference/monitors/list) | `list()`, `list_all()` | `list()`, `listAll()` | `List`, `ListAll` | `list`, `list_all` |
| [Get](/api-reference/monitors/get), [update](/api-reference/monitors/update), [delete](/api-reference/monitors/delete) | `get`, `update`, `delete` | `get`, `update`, `delete` | `Get`, `Update`, `Delete` | `get`, `update`, `delete` |
| [Pause, resume](/api-reference/monitors/update) | `pause`, `resume` | `pause`, `resume` | `Pause`, `Resume` | `pause`, `resume` |
| [Start a run](/api-reference/monitors/trigger), [read runs](/api-reference/monitors/runs) and [one run](/api-reference/monitors/run) | `trigger`, `runs`, `run` | `trigger`, `runs`, `run` | `Trigger`, `Runs`, `Run` | `trigger`, `runs`, `run` |
| [Read a monitor's results](/api-reference/monitors/results) | `results` | `results` | `Results` | `results` |
| [Read a page monitor's versions](/api-reference/monitors/versions) | `versions` | `versions` | `Versions` | `versions` |
| [Webhook deliveries](/api-reference/monitors/deliveries), [counts](/api-reference/monitors/stats), [bulk actions](/api-reference/monitors/bulk) | `deliveries`, `stats`, `bulk` | `deliveries`, `stats`, `bulk` | `Deliveries`, `Stats`, `Bulk` | `deliveries`, `stats`, `bulk` |

`create` always sends an `Idempotency-Key`, either yours or a new one for each call, so the SDK can retry it safely. `update`, `pause`, `resume`, `trigger` and `bulk` are retried only after a `429`.

To verify a webhook delivery, call the package-level function, not a client method: `keenable.verify_webhook(...)` in Python, `verifyWebhook(...)` imported from `"keenable"` in TypeScript (it returns a promise), `keenable.VerifyWebhook(...)` in Go and `keenable::verify_webhook(...)` in Rust. It needs no client or API key. A failed check raises `WebhookVerificationError` (a `*WebhookVerificationError` in Go, `Error::WebhookVerification` in Rust). See [Verify a webhook](/products/monitors#verify-a-webhook).

## Async

In Python, use `AsyncKeenable` when your code already runs on `asyncio`. It takes the same constructor settings as `Keenable`, and you `await` its `search` and `fetch`. If you pass your own HTTP client, pass an `httpx.AsyncClient`.

This program opens the client with `async with`, awaits one keyless search and prints each result's title and URL:

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import asyncio

from keenable import AsyncKeenable

async def main():
    async with AsyncKeenable() as client:
        results = await client.search("httpx AsyncClient connection pooling", max_results=3)
        for result in results:
            print(result.title, result.url)

asyncio.run(main())
```

You see one line per result:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Python & HTTPX: How does httpx client's connection pooling work? https://stackoverflow.com/questions/69916682/python-httpx-how-does-httpx-clients-connection-pooling-work
Configuring httpx Limits and Pool Timeouts https://async-concurrency.com/network-io-protocol-handling/connection-pooling-and-keepalive/configuring-httpx-limits-and-pool-timeouts
Connection pooling with httpx.Client https://stackoverflow.com/questions/79595835/connection-pooling-with-httpx-client
```

The `async with` block closes the connection pool when it ends. If you create the client without `async with`, call `await client.aclose()` when you finish.

To run several searches at once with a cap on how many are in flight, see [Search with an API key, several at once](#search-with-an-api-key-several-at-once) and [Split a broad question into parallel searches](/best-practices#split-a-broad-question-into-parallel-searches).

TypeScript, Go and Rust have one client each. In TypeScript, `search` and `fetch` return promises. In Go, `Search` and `Fetch` take a `context.Context` as their first argument. In Rust, `search` and `fetch` are `async` and need a Tokio runtime, such as `#[tokio::main]`.

## Errors

Every SDK raises typed errors that share one base class. In Rust, every call returns `keenable::Error`, an enum with one variant per case. See [Errors](/errors) for what each status code means and how to fix it. The SDKs retry retryable errors and connection failures for you, up to 2 times by default. Monitor `update`, `pause`, `resume`, `trigger` and `bulk` are the exception: they're retried only after a `429`, as [Monitors](#monitors) says. See [Retry rules](/errors#retry-rules) for the waits and how to turn retries off. Each language page says which errors the SDK retries on its own, for example [Python errors](/sdks/python#errors).

| When | Python | TypeScript | Go | Rust |
| - | - | - | - | - |
| Base class | `KeenableError` | `KeenableError` | `keenable.Error` interface | `keenable::Error` enum |
| HTTP 429, rate limit exceeded | `KeenableRateLimitError` | `KeenableRateLimitError` | `RateLimitError` | `Error::RateLimit` |
| HTTP 401 or 403, key rejected | `KeenableAuthError` | `KeenableAuthError` | `AuthError` | `Error::Auth` |
| Any other non-2xx response | `KeenableAPIError` (`status_code`) | `KeenableAPIError` (`statusCode`) | `APIError` (`StatusCode`) | `Error::Api` (`status_code`) |
| HTTP 402, out of funds | `KeenableInsufficientCreditsError` | `KeenableInsufficientCreditsError` | `InsufficientCreditsError` | `Error::InsufficientCredits` |
| API could not be reached | `KeenableConnectionError` | `KeenableConnectionError` | `ConnectionError` | `Error::Connection` |
| Bad arguments, no request sent | `KeenableInvalidRequestError` | `KeenableInvalidRequestError` | `InvalidRequestError` | `Error::InvalidRequest` |

When the API rejects an `exclude_domains` entry, the API error carries `param` (`exclude_domains`), `value` (the rejected entry, or the list size for a size limit) and `reason`. They are `value` and `reason` in Python and TypeScript, `Value` and `Reason` on an `APIError` in Go, and `value` and `reason` on the `ApiError` in Rust (`err.api_error()`). Both are unset on every other error.

A 402 means the organization has used its allowance and its prepaid balance. Retrying fails the same way until someone tops up in the console. The SDKs don't pay per request: if the API offers a per-request payment, set `KEENABLE_API_KEY` instead. In Python and TypeScript, a timed-out request raises `KeenableTimeoutError`, a subclass of `KeenableConnectionError`.

## Source, packages and changelogs

| Language | README | Package | Changelog |
| - | - | - | - |
| Python | [python/README.md](https://github.com/keenableai/keenable-sdk/blob/main/python/README.md) | [PyPI](https://pypi.org/project/keenable/) | [python/CHANGELOG.md](https://github.com/keenableai/keenable-sdk/blob/main/python/CHANGELOG.md) |
| TypeScript | [typescript/README.md](https://github.com/keenableai/keenable-sdk/blob/main/typescript/README.md) | [npm](https://www.npmjs.com/package/keenable) | [typescript/CHANGELOG.md](https://github.com/keenableai/keenable-sdk/blob/main/typescript/CHANGELOG.md) |
| Go | [go/README.md](https://github.com/keenableai/keenable-sdk/blob/main/go/README.md) | [pkg.go.dev](https://pkg.go.dev/github.com/keenableai/keenable-sdk/go) | [go/CHANGELOG.md](https://github.com/keenableai/keenable-sdk/blob/main/go/CHANGELOG.md) |
| Rust | [rust/README.md](https://github.com/keenableai/keenable-sdk/blob/main/rust/README.md) | [crates.io](https://crates.io/crates/keenable) | [rust/CHANGELOG.md](https://github.com/keenableai/keenable-sdk/blob/main/rust/CHANGELOG.md) |

## Related pages

> [card] [Connect your agent (MCP)](/mcp-server)
>
> Connect the Keenable MCP server to Claude Code, Cursor, Codex and other clients for web search and fetch with no key. Sign in for higher limits and Monitors.

> [card] [CLI](/cli)
>
> Install the Keenable CLI, sign in once, add Keenable to Claude Code, Cursor and Codex over MCP, and search, fetch and run monitors from the terminal.

> [card] [LangChain](/integrations/langchain)
>
> Give LangChain agents web search and page fetch with langchain-keenable: the KeenableSearch and KeenableFetch tools, keyless or with an API key.


---

# Go SDK for web search and fetch
Source: https://docs.keenable.ai/sdks/go

Add the Keenable Go module, run a keyless web search, fetch pages, create Monitors, verify webhooks and handle typed errors with errors.As.

The Keenable Go SDK gives your code web search, page fetch and [Monitors](/products/monitors). This page covers version 0.5.0, the latest release on the Go module proxy. For the other languages, see [TypeScript](/sdks/typescript), [Python](/sdks/python) and [Rust](/sdks/rust). For what all four SDKs share, see [SDKs](/sdks).

## Install

Install the package. The SDK needs Go 1.22 or newer:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
go get github.com/keenableai/keenable-sdk/go@latest
```

Run it inside a Go module. In an empty folder, run `go mod init example.com/demo` first. The package name is `keenable`.

To see which version you have, run `go list -m github.com/keenableai/keenable-sdk/go`.

## Authenticate

Search and fetch work without an API key. Monitors needs an [API key](/api-keys). A key also raises your rate limit, and lets one fetch read 20 URLs instead of 10. Set `KEENABLE_API_KEY` and create the client with `keenable.New(nil)`, which reads the variable. To pass the key in code, use `keenable.New(&keenable.Options{APIKey: &key})`. `APIKey` is a pointer, so unset and empty differ. `nil` reads `KEENABLE_API_KEY`. A pointer to an empty string forces the keyless endpoints even when the variable is set.

The constructor takes these settings:

| Setting | Go | Default |
| - | - | - |
| API key, a pointer | `APIKey` | `KEENABLE_API_KEY` |
| Base URL, a pointer | `BaseURL` | `KEENABLE_API_URL`, else `https://api.keenable.ai` |
| Timeout for each attempt | `Timeout` | `30s` |
| Retries after a failed request, a pointer | `MaxRetries` | `2` |
| Headers on every request | `Headers` | none |
| Traffic source, sent as `X-Keenable-Title` | `ClientSource` | `Keenable SDK` |
| Your own `*http.Client`, for a proxy or custom transport | `HTTPClient` | one the SDK creates |

`SearchOptions`, `FetchOptions` and every Monitors params struct embed `RequestOptions`, which sets `Timeout`, `MaxRetries` and `Headers` for one call. Call `client.Close()` when you finish if the SDK created the HTTP client.

## Search

This program runs one keyless search and prints the top 3 results as a citable block:

```go main.go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"fmt"
	"log"

	"github.com/keenableai/keenable-sdk/go"
)

func main() {
	client, err := keenable.New(nil) // keyless: no API key needed to try it
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	results, err := client.Search(context.Background(), "fastest inference providers 2026",
		&keenable.SearchOptions{MaxResults: 3})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(results.ToContext(nil))
}
```

Save it as `main.go` and run `go run .`. You see one `[n] Title (url)` header per result, followed by the page text.

| What it does | Go |
| - | - |
| Search the web | `Search(ctx, query, *SearchOptions)` |
| Render results as a citable block | `ToContext(nil)` |
| List the results the block cites | `Cited(nil)` |

Search options are fields on `keenable.SearchOptions`: `ExcludeDomains`, `PublishedAfter`, `PublishedBefore`, `AcquiredAfter`, `AcquiredBefore`, `SnippetMaxLength`, `MaxResults`, `QueryTime`, `Objective`, `DisableCards`, `Moderation`, `Site` and `Mode`. Each one is described under [Search parameters](/products/search#key-parameters). To change how much text the citable block holds, see [Context size](/sdks#context-size).

## Fetch

`fetch` takes a list of up to 20 URLs and calls [`POST /v1/fetch`](/api-reference/fetch-post). Without a key it calls `POST /v1/fetch/public`, which takes up to 10. This program fetches one page and prints its title and the first 300 characters of its markdown:

```go main.go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"fmt"
	"log"

	"github.com/keenableai/keenable-sdk/go"
)

func main() {
	client, err := keenable.New(nil) // reads KEENABLE_API_KEY from the environment
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	resp, err := client.Fetch(context.Background(), []string{"https://keenable.ai"})
	if err != nil {
		log.Fatal(err)
	}
	page := resp.Results[0] // Results[i] is for urls[i]
	if page.Error != nil {
		log.Fatal("failed: ", page.Error.Code, " ", page.Error.Message)
	}
	fmt.Println(page.Title)

	content := []rune(page.Content)
	if len(content) > 300 {
		content = content[:300]
	}
	fmt.Println(string(content))
}
```

| What it does | Go |
| - | - |
| Fetch up to 20 pages in one call | `Fetch(ctx, urls)` |
| Fetch with options | `FetchWithOptions(ctx, urls, *FetchOptions)` |
| Render one page as a citable block | `ToContext(nil)` |

Pass the fetch options through `FetchWithOptions` and the `MaxChars`, `Prompt`, `Schema`, `Links`, `Images` and `MaxAgeHours` fields of `keenable.FetchOptions`. Each one is described under [Fetch (POST) request](/api-reference/fetch-post#request).

## Monitors

A monitor watches the web for a topic and keeps every new page that matches. The Monitors API is under `client.Monitors`. It needs an API key: without one, a call fails with the SDK's authentication error and sends no request. This program creates a monitor with a webhook, then prints its ID, status and webhook signing secret:

```go main.go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"fmt"
	"log"

	"github.com/keenableai/keenable-sdk/go"
)

func main() {
	// reads KEENABLE_API_KEY from the environment
	client, err := keenable.New(nil)
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	monitor, err := client.Monitors.Create(context.Background(), &keenable.MonitorCreateParams{
		Name:   "Open-weights LLM releases",
		Search: keenable.MonitorSearchParams{Query: "new open-weights LLM releases"},
		Webhook: &keenable.MonitorWebhookParams{
			URL:    "https://hooks.example.com/keenable",
			Events: []string{"monitor.result.found", "monitor.disabled"},
		},
	})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(monitor.ID, monitor.Status)
	if monitor.Webhook != nil && monitor.Webhook.Secret != nil {
		fmt.Println(*monitor.Webhook.Secret) // shown once: store it
	}
}
```

Set `KEENABLE_API_KEY` before you run it. Keep the secret: the API returns it only here and in an update that adds the first webhook, and you need it to verify each delivery. Store it where your webhook handler can read it, and keep it out of logs.

| What it does | Go |
| - | - |
| Create a monitor | `Create(ctx, *MonitorCreateParams)` |
| List monitors | `List, ListAll` |
| Read, change or delete one monitor | `Get, Update, Delete` |
| Pause or resume | `Pause, Resume` |
| Start a run, read runs | `Trigger, Runs, Run` |
| Read a monitor's results | `Results` |
| Webhook deliveries, counts, bulk actions | `Deliveries, Stats, Bulk` |

`ListAll` returns a `*MonitorIterator`. In `MonitorUpdateParams`, `RemoveName`, `RemoveSchedule`, `RemoveOutputSchema`, `RemoveWebhook` and `RemoveMetadata` clear a field. `Create` always sends an `Idempotency-Key`, so the SDK can retry it without creating a second monitor. For queries, schedules and result fields, see [Monitors](/products/monitors).

## Verify webhooks

Check each webhook delivery's signature before you act on it. Call `keenable.VerifyWebhook(payload, headers, secret, *WebhookOptions)`, in package `keenable`. It needs no client and no API key.

| Item | Go |
| - | - |
| Function | `keenable.VerifyWebhook(payload, headers, secret, *WebhookOptions)` |
| Returns | a `*WebhookEvent` and an error |
| Failed check | `*WebhookVerificationError` |
| Clock tolerance, 5 minutes by default | `WebhookOptions.Tolerance` |

Pass the raw body as `[]byte` and the request's `http.Header`. Pass `nil` for the options to keep the 5-minute tolerance. Answer a failed check with `400` and don't act on the delivery. Drop repeated deliveries by the event's ID, which stays the same across retries. For a complete handler, see [Verify a webhook](/products/monitors#verify-a-webhook).

## Errors

The Go SDK returns typed errors. Before an error reaches your code, the SDK retries the request, by default up to 2 times, when the Retryable column says yes. If the API's error body sets `retryable`, that value decides instead of the status code. The Monitors update, trigger and bulk calls are retried only on a 429, which the API sends before it changes anything, because repeating them after another error could apply the change twice. For what each status code means and how to fix it, see [Errors](/errors).

| Error | When | Retryable |
| - | - | - |
| `keenable.Error` | The interface every error below implements. `Code()` returns the SDK's code | Depends on the error |
| `*APIError` | A non-2xx response with no more specific type. Read `StatusCode`, `APICode`, `Fix` and `RequestID` | Yes for 408 and 5xx, no for other codes |
| `*AuthError` | HTTP 401 or 403, the API key was rejected | No |
| `*InsufficientCreditsError` | HTTP 402, out of funds. Alias `CreditsError` | No |
| `*RateLimitError` | HTTP 429, rate limit exceeded. Read `RetryAfter` and `RateLimit` on the wrapped `*APIError` | Yes, unless `Retry-After` is over 60 seconds |
| `*ConnectionError` | The API could not be reached. `Timeout()` reports a deadline | Yes |
| `*InvalidRequestError` | Bad arguments. No request was sent | No |
| `*WebhookVerificationError` | A webhook delivery failed `VerifyWebhook` | Not a request |

`*AuthError`, `*RateLimitError` and `*InsufficientCreditsError` wrap an `*APIError`, so `errors.As(err, &apiErr)` matches every non-2xx response.

An API error carries what the API said about the failure: `StatusCode`, `APICode`, `Type`, `Fix`, `Retryable`, `RetryAfter`, `RequestID`, `Param`, `Value` and `Reason`. Branch on the code, not on the message. This program sends a search that the API rejects with `400` and prints what the error carries:

```go main.go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"errors"
	"fmt"
	"log"

	"github.com/keenableai/keenable-sdk/go"
)

func main() {
	client, err := keenable.New(nil) // keyless: no API key needed to try it
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	// A path is not a valid ExcludeDomains entry, so the API returns 400.
	_, err = client.Search(context.Background(), "postmortem template",
		&keenable.SearchOptions{ExcludeDomains: []string{"example.com/blog"}})
	if err == nil {
		return
	}

	var apiErr *keenable.APIError
	if !errors.As(err, &apiErr) {
		log.Fatal(err)
	}
	fmt.Println(apiErr.StatusCode, apiErr.APICode)
	fmt.Println(apiErr.Param, apiErr.Value)
	if apiErr.Retryable != nil {
		fmt.Println("retryable:", *apiErr.Retryable)
	}
	fmt.Println(apiErr.Fix)
}
```

You see the status, the code, the rejected parameter and value, and the fix:

```text Output theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
400 invalid_parameter
exclude_domains example.com/blog
retryable: false
Fix "exclude_domains" and retry: paths are not supported; give only the host, such as example.com.
```

## Notes

* The Go SDK has no separate async client. `Search`, `Fetch` and every Monitors method take a `context.Context` as their first argument. Cancel the context to stop a call, including the wait between retries.
* To give a model web search as a tool, pass `keenable.Tools` to your chat completions client and run each call with `keenable.RunToolCall(ctx, client, name, arguments)`. See [Tool calling](/tool-calling).
* Reuse one `Client` for the whole process.
* For several calls at once, share one `Client` and cap the calls in flight with a buffered channel as a semaphore and a `sync.WaitGroup`. The SDK doesn't limit how many calls run at once. See [Search with an API key, several at once](/sdks#search-with-an-api-key-several-at-once) and [High-volume research](/guides/high-volume-research).
* The SDK has no Time Machine method. See [What the SDKs don't cover](/sdks#what-the-sdks-dont-cover).
* `Identity(ctx, opts)` [checks who an API key belongs to](/sdks#check-an-api-key), and `Billing(ctx, opts)` [reads your prices and balance](/sdks#read-prices-and-your-balance). Search responses carry `Warnings`, which name what a request should change, such as a deprecated parameter. `SessionID` on `SearchOptions` and `FetchOptions` sends a session ID as the `X-Keenable-Session-Id` header, and a search without `Mode` uses your organization's default mode instead of sending `pro`.
* Monitors and webhook verification arrived in version 0.2.0. To see what the version you installed includes, read the [Go changelog](https://github.com/keenableai/keenable-sdk/blob/main/go/CHANGELOG.md).
* Source and package: [README](https://github.com/keenableai/keenable-sdk/blob/main/go/README.md), [pkg.go.dev](https://pkg.go.dev/github.com/keenableai/keenable-sdk/go).


---

# Python SDK for web search and fetch
Source: https://docs.keenable.ai/sdks/python

Install the keenable package with pip, run a keyless web search, fetch pages, create Monitors, verify webhooks and use AsyncKeenable from Python.

The Keenable Python SDK gives your code web search, page fetch and [Monitors](/products/monitors). This page covers version 0.5.0, the latest release on PyPI. For the other languages, see [TypeScript](/sdks/typescript), [Go](/sdks/go) and [Rust](/sdks/rust). For what all four SDKs share, see [SDKs](/sdks).

## Install

Install the package. The SDK needs Python 3.9 or newer:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install keenable
```

The package depends on `httpx` and `httpcore`. On macOS and many Linux distributions, system Python refuses a global `pip install`. If it does, run `python3 -m venv .venv` and `source .venv/bin/activate` first.

To see which version you have, run `pip show keenable`.

## Authenticate

Search and fetch work without an API key. Monitors needs an [API key](/api-keys). A key also raises your rate limit, and lets one fetch read 20 URLs instead of 10. Set `KEENABLE_API_KEY` and create the client with `Keenable()`, which reads the variable. To pass the key in code, use `Keenable(api_key=...)`. If you pass no `api_key` and `KEENABLE_API_KEY` is unset, the client calls the keyless endpoints.

The constructor takes these settings:

| Setting | Python | Default |
| - | - | - |
| API key | `api_key` | `KEENABLE_API_KEY` |
| Base URL | `base_url` | `KEENABLE_API_URL`, else `https://api.keenable.ai` |
| Timeout for each attempt, in seconds, or an `httpx.Timeout` | `timeout` | `30` |
| Retries after a failed request | `max_retries` | `2` |
| Headers on every request | `default_headers` | none |
| Traffic source, sent as `X-Keenable-Title` | `client_source` | `Keenable SDK` |
| Your own `httpx.Client`, for a proxy or custom transport | `client` | one the SDK creates |

Every call also takes `timeout`, `max_retries` and `extra_headers` as keyword arguments. They override the client's settings for that call.

## Search

This program runs one keyless search and prints the top 3 results as a citable block:

```python main.py theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # keyless: no API key needed to try it
results = client.search("fastest inference providers 2026", max_results=3)
print(results.to_context())
```

Save it as `main.py` and run `python main.py`. You see one `[n] Title (url)` header per result, followed by the page text.

| What it does | Python |
| - | - |
| Search the web | `search(query, **filters)` |
| Render results as a citable block | `to_context()` |
| List the results the block cites | `cited()` |

Search filters are keyword arguments: `exclude_domains`, `published_after`, `published_before`, `acquired_after`, `acquired_before`, `snippet_max_length`, `max_results`, `query_time`, `objective`, `disable_cards`, `moderation`, `site` and `mode`. Each one is described under [Search parameters](/products/search#key-parameters). To change how much text the citable block holds, see [Context size](/sdks#context-size).

## Fetch

`fetch` takes a list of up to 20 URLs and calls [`POST /v1/fetch`](/api-reference/fetch-post). Without a key it calls `POST /v1/fetch/public`, which takes up to 10. This program fetches one page and prints its title and the first 300 characters of its markdown:

```python main.py theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

client = Keenable()  # reads KEENABLE_API_KEY from the environment
response = client.fetch(["https://keenable.ai"])
page = response.results[0]  # results[i] is for urls[i]
if page.error:
    print("failed:", page.error.code, page.error.message)
else:
    print(page.title)
    print(page.content[:300])
```

| What it does | Python |
| - | - |
| Fetch up to 20 pages in one call | `fetch(urls, **options)` |
| Render one page as a citable block | `to_context()` |

Pass the fetch options as keyword arguments: `fetch(urls, max_chars=..., prompt=..., schema=..., links=..., images=..., max_age_hours=...)`. Each one is described under [Fetch (POST) request](/api-reference/fetch-post#request).

## Monitors

A monitor watches the web for a topic and keeps every new page that matches. The Monitors API is under `client.monitors`. It needs an API key: without one, a call fails with the SDK's authentication error and sends no request. This program creates a monitor with a webhook, then prints its ID, status and webhook signing secret:

```python main.py theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

# reads KEENABLE_API_KEY from the environment
client = Keenable()
monitor = client.monitors.create(
    name="Open-weights LLM releases",
    search={"query": "new open-weights LLM releases"},
    webhook={
        "url": "https://hooks.example.com/keenable",
        "events": ["monitor.result.found", "monitor.disabled"],
    },
)
print(monitor.id, monitor.status)
print(monitor.webhook.secret)  # shown once: store it
```

Set `KEENABLE_API_KEY` before you run it. Keep the secret: the API returns it only here and in an update that adds the first webhook, and you need it to verify each delivery. Store it where your webhook handler can read it, and keep it out of logs.

| What it does | Python |
| - | - |
| Create a monitor | `create(search=..., ...)` |
| List monitors | `list(), list_all()` |
| Read, change or delete one monitor | `get, update, delete` |
| Pause or resume | `pause, resume` |
| Start a run, read runs | `trigger, runs, run` |
| Read a monitor's results | `results` |
| Webhook deliveries, counts, bulk actions | `deliveries, stats, bulk` |

`AsyncKeenable().monitors` has the same methods, and you `await` each one. Its `list_all()` is an async iterator. `create` always sends an `Idempotency-Key`, so the SDK can retry it without creating a second monitor. For queries, schedules and result fields, see [Monitors](/products/monitors).

## Verify webhooks

Check each webhook delivery's signature before you act on it. Call `verify_webhook(payload, headers, secret, *, tolerance=300)`, imported from `keenable`. It needs no client and no API key.

| Item | Python |
| - | - |
| Function | `verify_webhook(payload, headers, secret, *, tolerance=300)` |
| Returns | a `WebhookEvent` |
| Failed check | `WebhookVerificationError` |
| Clock tolerance, 5 minutes by default | `tolerance`, in seconds |

Pass the request body exactly as received, as `bytes` or `str`. Parsing and re-encoding the JSON changes the bytes and breaks the signature. Answer a failed check with `400` and don't act on the delivery. Drop repeated deliveries by the event's ID, which stays the same across retries. For a complete handler, see [Verify a webhook](/products/monitors#verify-a-webhook).

## Errors

The Python SDK raises typed errors. Before an error reaches your code, the SDK retries the request, by default up to 2 times, when the Retryable column says yes. If the API's error body sets `retryable`, that value decides instead of the status code. The Monitors update, trigger and bulk calls are retried only on a 429, which the API sends before it changes anything, because repeating them after another error could apply the change twice. For what each status code means and how to fix it, see [Errors](/errors).

| Error | When | Retryable |
| - | - | - |
| `KeenableError` | Base class of every error below | Depends on the error |
| `KeenableAPIError` | A non-2xx response with no more specific class. Read `status_code`, `code`, `fix` and `request_id` | Yes for 408 and 5xx, no for other codes |
| `KeenableAuthError` | HTTP 401 or 403, the API key was rejected | No |
| `KeenableInsufficientCreditsError` | HTTP 402, out of funds. Alias `KeenableCreditsError` | No |
| `KeenableRateLimitError` | HTTP 429, rate limit exceeded. Read `retry_after_seconds` and `limit` | Yes, unless `Retry-After` is over 60 seconds |
| `KeenableConnectionError` | The API could not be reached | Yes |
| `KeenableTimeoutError` | No answer within `timeout`. A subclass of `KeenableConnectionError` | Yes |
| `KeenableInvalidRequestError` | Bad arguments. No request was sent | No |
| `WebhookVerificationError` | A webhook delivery failed `verify_webhook` | Not a request |

An API error carries what the API said about the failure: `status_code`, `code`, `type`, `fix`, `retryable`, `retry_after_seconds`, `request_id`, `param`, `value` and `reason`. Branch on the code, not on the message. This program sends a search that the API rejects with `400` and prints what the error carries:

```python main.py theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable, KeenableAPIError

client = Keenable()  # keyless: no API key needed to try it
try:
    # A path is not a valid exclude_domains entry, so the API returns 400.
    client.search("postmortem template", exclude_domains=["example.com/blog"])
except KeenableAPIError as err:
    print(err.status_code, err.code)
    print(err.param, err.value)
    print("retryable:", err.retryable)
    print(err.fix)
```

You see the status, the code, the rejected parameter and value, and the fix:

```text Output theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
400 invalid_parameter
exclude_domains example.com/blog
retryable: False
Fix "exclude_domains" and retry: paths are not supported; give only the host, such as example.com.
```

## Async

Use `AsyncKeenable` when your code already runs on `asyncio`. It takes the same constructor settings as `Keenable`, and you `await` its `search`, `fetch` and `monitors` methods. To run a model's tool call with it, use `arun_tool_call` in place of `run_tool_call`.

If you pass your own HTTP client to `AsyncKeenable`, pass an `httpx.AsyncClient`. Open the client with `async with`, or call `await client.aclose()` when you finish, so the connection pool closes. For a complete program, see [Async](/sdks#async) on the SDKs page.

## Notes

* To give a model web search as a tool, pass `TOOLS` to your chat completions client and run each call with `run_tool_call`. See [Tool calling](/tool-calling).
* `Keenable` keeps a connection pool. Use it as a context manager, or call `close()` when you finish.
* Before version 0.2.0, a number passed as `timeout` limits each httpx phase, such as connecting or one read, not the whole attempt.
* For several calls at once, share one `AsyncKeenable` client and cap the calls in flight with an `asyncio.Semaphore`. The SDK doesn't limit how many calls run at once. See [Search with an API key, several at once](/sdks#search-with-an-api-key-several-at-once) and [High-volume research](/guides/high-volume-research).
* The SDK has no Time Machine method. See [What the SDKs don't cover](/sdks#what-the-sdks-dont-cover).
* `identity()` [checks who an API key belongs to](/sdks#check-an-api-key), and `billing()` [reads your prices and balance](/sdks#read-prices-and-your-balance). Search responses carry `warnings`, which name what a request should change, such as a deprecated parameter. `session_id` on search and fetch sends a session ID as the `X-Keenable-Session-Id` header, and a search without `mode` uses your organization's default mode instead of sending `pro`.
* Monitors and webhook verification arrived in version 0.2.0. To see what the version you installed includes, read the [Python changelog](https://github.com/keenableai/keenable-sdk/blob/main/python/CHANGELOG.md).
* Source and package: [README](https://github.com/keenableai/keenable-sdk/blob/main/python/README.md), [PyPI](https://pypi.org/project/keenable/).


---

# Rust SDK for web search and fetch
Source: https://docs.keenable.ai/sdks/rust

Add the keenable crate, run a keyless web search on Tokio, fetch pages, create Monitors, verify webhooks and match on keenable::Error variants.

The Keenable Rust SDK gives your code web search, page fetch and [Monitors](/products/monitors). This page covers version 0.5.0, the latest release on crates.io. For the other languages, see [TypeScript](/sdks/typescript), [Python](/sdks/python) and [Go](/sdks/go). For what all four SDKs share, see [SDKs](/sdks).

## Install

Install the package. The SDK needs Rust 1.85 or newer:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
cargo add keenable
```

The SDK is async: the samples also need `cargo add tokio --features macros,rt-multi-thread`. TLS goes through rustls by default, so no system library is needed. To use the platform's TLS library, turn off default features and turn on `native-tls`.

To see which version you have, run `cargo tree -p keenable --depth 0`.

## Authenticate

Search and fetch work without an API key. Monitors needs an [API key](/api-keys). A key also raises your rate limit, and lets one fetch read 20 URLs instead of 10. Set `KEENABLE_API_KEY` and create the client with `Client::new()`, which reads the variable. To pass the key in code, use `Client::with_options(Options { api_key: Some(key), ..Default::default() })`. `api_key: None` reads `KEENABLE_API_KEY`. `Some(String::new())` forces the keyless endpoints even when the variable is set.

The constructor takes these settings:

| Setting | Rust | Default |
| - | - | - |
| API key | `api_key` | `KEENABLE_API_KEY` |
| Base URL | `base_url` | `KEENABLE_API_URL`, else `https://api.keenable.ai` |
| Timeout for each attempt, a `Duration` | `timeout` | 30 seconds |
| Retries after a failed request | `max_retries` | `2` |
| Headers on every request | `headers` | none |
| Traffic source, sent as `X-Keenable-Title` | `client_source` | `Keenable SDK` |
| Your own `reqwest::ClientBuilder`, for a proxy or custom TLS | `http_client` | one the SDK creates |

`SearchOptions` and `FetchOptions` carry a `request: RequestOptions` field that sets `timeout`, `max_retries` and `headers` for one call. For Monitors, `client.monitors().with_request(RequestOptions { .. })` does the same.

## Search

This program runs one keyless search and prints the top 3 results as a citable block:

```rust main.rs theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, SearchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // keyless: no API key needed to try it
    let results = client
        .search_with(
            "fastest inference providers 2026",
            &SearchOptions {
                max_results: Some(3),
                ..Default::default()
            },
        )
        .await?;
    println!("{}", results.to_context());
    Ok(())
}
```

Save it as `src/main.rs` and run `cargo run`. You see one `[n] Title (url)` header per result, followed by the page text.

| What it does | Rust |
| - | - |
| Search the web | `search(query), search_with(query, &SearchOptions)` |
| Render results as a citable block | `to_context(), to_context_with(&ContextOptions)` |
| List the results the block cites | `cited(), cited_with(&ContextOptions)` |

Search options are fields on `keenable::SearchOptions`: `exclude_domains`, `published_after`, `published_before`, `acquired_after`, `acquired_before`, `snippet_max_length`, `max_results`, `query_time`, `objective`, `disable_cards`, `moderation`, `site` and `mode`. Fill the ones you need and end with `..Default::default()`. Each one is described under [Search parameters](/products/search#key-parameters). To change how much text the citable block holds, see [Context size](/sdks#context-size).

## Fetch

`fetch` takes a list of up to 20 URLs and calls [`POST /v1/fetch`](/api-reference/fetch-post). Without a key it calls `POST /v1/fetch/public`, which takes up to 10. This program fetches one page and prints its title and the first 300 characters of its markdown:

```rust main.rs theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::Client;

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // reads KEENABLE_API_KEY from the environment
    let response = client.fetch(["https://keenable.ai"]).await?;
    let page = &response.results[0]; // results[i] is for urls[i]
    if let Some(error) = &page.error {
        println!(
            "failed: {} {}",
            error.code.as_deref().unwrap_or_default(),
            error.message.as_deref().unwrap_or_default()
        );
        return Ok(());
    }
    println!("{}", page.title);

    let content: String = page.content.chars().take(300).collect();
    println!("{}", content);
    Ok(())
}
```

| What it does | Rust |
| - | - |
| Fetch up to 20 pages in one call | `fetch(urls)` |
| Fetch with options | `fetch_with(urls, &FetchOptions)` |
| Render one page as a citable block | `to_context()` |

Pass the fetch options through `fetch_with` and the `max_chars`, `prompt`, `schema`, `links`, `images` and `max_age_hours` fields of `keenable::FetchOptions`. Each one is described under [Fetch (POST) request](/api-reference/fetch-post#request).

## Monitors

A monitor watches the web for a topic and keeps every new page that matches. The Monitors API is under `client.monitors()`. It needs an API key: without one, a call fails with the SDK's authentication error and sends no request. This program creates a monitor with a webhook, then prints its ID, status and webhook signing secret:

```rust main.rs theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, MonitorCreateParams, MonitorSearchParams, MonitorWebhookParams};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    // reads KEENABLE_API_KEY from the environment
    let client = Client::new()?;
    let monitor = client
        .monitors()
        .create(&MonitorCreateParams {
            name: Some("Open-weights LLM releases".into()),
            search: MonitorSearchParams::new("new open-weights LLM releases"),
            webhook: Some(MonitorWebhookParams {
                url: Some("https://hooks.example.com/keenable".into()),
                events: Some(vec!["monitor.result.found".into(), "monitor.disabled".into()]),
            }),
            ..Default::default()
        })
        .await?;
    println!("{} {}", monitor.id, monitor.status);
    if let Some(webhook) = monitor.webhook {
        println!("{}", webhook.secret.unwrap_or_default()); // shown once: store it
    }
    Ok(())
}
```

Set `KEENABLE_API_KEY` before you run it. Keep the secret: the API returns it only here and in an update that adds the first webhook, and you need it to verify each delivery. Store it where your webhook handler can read it, and keep it out of logs.

| What it does | Rust |
| - | - |
| Create a monitor | `create(&MonitorCreateParams)` |
| List monitors | `list, list_all` |
| Read, change or delete one monitor | `get, update, delete` |
| Pause or resume | `pause, resume` |
| Start a run, read runs | `trigger, runs, run` |
| Read a monitor's results | `results` |
| Webhook deliveries, counts, bulk actions | `deliveries, stats, bulk` |

`list_all` returns a `MonitorPager`. In `MonitorUpdateParams`, `Some(None)` removes the name, schedule, webhook, output schema or metadata. `create` always sends an `Idempotency-Key`, so the SDK can retry it without creating a second monitor. For queries, schedules and result fields, see [Monitors](/products/monitors).

## Verify webhooks

Check each webhook delivery's signature before you act on it. Call `keenable::verify_webhook(payload, &headers, secret)`, in crate `keenable`. It needs no client and no API key.

| Item | Rust |
| - | - |
| Function | `keenable::verify_webhook(payload, &headers, secret)` |
| Returns | `Result<WebhookEvent>` |
| Failed check | `Error::WebhookVerification` |
| Clock tolerance, 5 minutes by default | `verify_webhook_with` and `WebhookOptions` |

Pass the raw body as `&[u8]` and the headers as a `keenable::reqwest::header::HeaderMap`. Answer a failed check with `400` and don't act on the delivery. Drop repeated deliveries by the event's ID, which stays the same across retries. For a complete handler, see [Verify a webhook](/products/monitors#verify-a-webhook).

## Errors

The Rust SDK returns typed errors. Before an error reaches your code, the SDK retries the request, by default up to 2 times, when the Retryable column says yes. If the API's error body sets `retryable`, that value decides instead of the status code. The Monitors update, trigger and bulk calls are retried only on a 429, which the API sends before it changes anything, because repeating them after another error could apply the change twice. For what each status code means and how to fix it, see [Errors](/errors).

| Error | When | Retryable |
| - | - | - |
| `keenable::Error` | The enum every call returns. Match on the variant | Depends on the error |
| `Error::Api` | A non-2xx response with no more specific variant. Read `err.api_error()` | Yes for 408 and 5xx, no for other codes |
| `Error::Auth` | HTTP 401 or 403, the API key was rejected | No |
| `Error::InsufficientCredits` | HTTP 402, out of funds | No |
| `Error::RateLimit` | HTTP 429, rate limit exceeded. Read `retry_after` and `limit` on `err.api_error()` | Yes, unless `Retry-After` is over 60 seconds |
| `Error::Connection` | The API could not be reached. `err.is_timeout()` reports a deadline | Yes |
| `Error::InvalidRequest` | Bad arguments. No request was sent | No |
| `Error::WebhookVerification` | A webhook delivery failed `verify_webhook` | Not a request |

`err.api_error()` returns the `ApiError` behind `Auth`, `RateLimit`, `InsufficientCredits` and `Api`, so one branch reads every non-2xx response.

An API error carries what the API said about the failure: `status_code`, `code`, `error_type`, `fix`, `retryable`, `retry_after`, `request_id`, `param`, `value` and `reason`. Branch on the code, not on the message. This program sends a search that the API rejects with `400` and prints what the error carries:

```rust main.rs theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, SearchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = Client::new()?; // keyless: no API key needed to try it
    let opts = SearchOptions {
        // A path is not a valid exclude_domains entry, so the API returns 400.
        exclude_domains: Some(vec!["example.com/blog".into()]),
        ..Default::default()
    };

    let err = match client.search_with("postmortem template", &opts).await {
        Ok(_) => return Ok(()),
        Err(err) => err,
    };
    let Some(api) = err.api_error() else {
        return Err(err);
    };
    println!("{} {}", api.status_code, api.code.as_deref().unwrap_or_default());
    println!("{} {}", api.param.as_deref().unwrap_or_default(), api.value.as_deref().unwrap_or_default());
    if let Some(retryable) = api.retryable {
        println!("retryable: {retryable}");
    }
    println!("{}", api.fix.as_deref().unwrap_or_default());
    Ok(())
}
```

You see the status, the code, the rejected parameter and value, and the fix:

```text Output theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
400 invalid_parameter
exclude_domains example.com/blog
retryable: false
Fix "exclude_domains" and retry: paths are not supported; give only the host, such as example.com.
```

## Async

The Rust client is async only. `search`, `fetch`, `run_tool_call` and every Monitors method are `async fn`s, so you `.await` them inside a Tokio runtime, such as a `#[tokio::main]` function.

Add Tokio with the `macros` and `rt-multi-thread` features, as in [Install](#install). `verify_webhook` is a plain function and needs no runtime.

## Notes

* To give a model web search as a tool, pass `keenable::tools()` to your chat completions client and run each call with `client.run_tool_call(name, arguments).await`. See [Tool calling](/tool-calling).
* The crate re-exports `reqwest`, so you can build a `HeaderMap` or a `ClientBuilder` without adding it yourself.
* Build one `Client` and `clone()` it into each task: a clone shares the connection pool. The SDK doesn't limit how many calls run at once, so cap the calls in flight, for example with a `tokio::task::JoinSet` that waits for one search to finish before it starts another. See [Search with an API key, several at once](/sdks#search-with-an-api-key-several-at-once) and [High-volume research](/guides/high-volume-research).
* The SDK has no Time Machine method. See [What the SDKs don't cover](/sdks#what-the-sdks-dont-cover).
* `identity()` [checks who an API key belongs to](/sdks#check-an-api-key), and `billing()` [reads your prices and balance](/sdks#read-prices-and-your-balance). Search responses carry `warnings`, which name what a request should change, such as a deprecated parameter. `session_id` on `SearchOptions` and `FetchOptions` sends a session ID as the `X-Keenable-Session-Id` header, and a search without `mode` uses your organization's default mode instead of sending `pro`.
* Monitors and webhook verification arrived in version 0.2.0. To see what the version you installed includes, read the [Rust changelog](https://github.com/keenableai/keenable-sdk/blob/main/rust/CHANGELOG.md).
* Source and package: [README](https://github.com/keenableai/keenable-sdk/blob/main/rust/README.md), [crates.io](https://crates.io/crates/keenable).


---

# TypeScript SDK for web search and fetch
Source: https://docs.keenable.ai/sdks/typescript

Install the keenable npm package, run a keyless web search, fetch pages, create Monitors, verify webhooks and handle typed errors from TypeScript.

The Keenable TypeScript SDK gives your code web search, page fetch and [Monitors](/products/monitors). This page covers version 0.5.0, the latest release on npm. For the other languages, see [Python](/sdks/python), [Go](/sdks/go) and [Rust](/sdks/rust). For what all four SDKs share, see [SDKs](/sdks).

## Install

Install the package. The SDK needs Node 18 or newer:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install keenable
```

The package has no runtime dependencies. It ships ES module and CommonJS builds.

To see which version you have, run `npm ls keenable`.

## Authenticate

Search and fetch work without an API key. Monitors needs an [API key](/api-keys). A key also raises your rate limit, and lets one fetch read 20 URLs instead of 10. Set `KEENABLE_API_KEY` and create the client with `new Keenable()`, which reads the variable. To pass the key in code, use `new Keenable({ apiKey })`. If you pass no `apiKey` and `KEENABLE_API_KEY` is unset, the client calls the keyless endpoints.

The constructor takes these settings:

| Setting | TypeScript | Default |
| - | - | - |
| API key | `apiKey` | `KEENABLE_API_KEY` |
| Base URL | `baseUrl` | `KEENABLE_API_URL`, else `https://api.keenable.ai` |
| Timeout for each attempt | `timeoutMs` | `30000` |
| Retries after a failed request | `maxRetries` | `2` |
| Headers on every request | `defaultHeaders` | none |
| Traffic source, sent as `X-Keenable-Title` | `clientSource` | `Keenable SDK` |
| Your own `fetch` function, for a proxy or custom transport | `fetch` | `globalThis.fetch` |

Every call also takes `signal`, `timeoutMs`, `maxRetries` and `headers` in its options object. They override the client's settings for that call.

## Search

This program runs one keyless search and prints the top 3 results as a citable block:

```typescript index.ts theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  const results = await client.search("fastest inference providers 2026", { maxResults: 3 });
  console.log(results.toContext());
}

main();
```

Save it as `index.ts` and run `npx tsx index.ts`. You see one `[n] Title (url)` header per result, followed by the page text.

| What it does | TypeScript |
| - | - |
| Search the web | `search(query, options)` |
| Render results as a citable block | `toContext()` |
| List the results the block cites | `cited()` |

Search options use camelCase: `excludeDomains`, `publishedAfter`, `publishedBefore`, `acquiredAfter`, `acquiredBefore`, `snippetMaxLength`, `maxResults`, `queryTime`, `objective`, `disableCards`, `moderation`, `site` and `mode`. Each one is described under [Search parameters](/products/search#key-parameters). To change how much text the citable block holds, see [Context size](/sdks#context-size).

## Fetch

`fetch` takes a list of up to 20 URLs and calls [`POST /v1/fetch`](/api-reference/fetch-post). Without a key it calls `POST /v1/fetch/public`, which takes up to 10. This program fetches one page and prints its title and the first 300 characters of its markdown:

```typescript index.ts theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  const client = new Keenable(); // reads KEENABLE_API_KEY from the environment
  const response = await client.fetch(["https://keenable.ai"]);
  const page = response.results[0]; // results[i] is for urls[i]
  if (page.error) {
    console.log("failed:", page.error.code, page.error.message);
    return;
  }
  console.log(page.title);
  console.log(page.content.slice(0, 300));
}

main();
```

| What it does | TypeScript |
| - | - |
| Fetch up to 20 pages in one call | `fetch(urls, options)` |
| Render one page as a citable block | `toContext()` |

Pass the fetch options as `fetch(urls, { maxChars, prompt, schema, links, images, maxAgeHours })`. Each one is described under [Fetch (POST) request](/api-reference/fetch-post#request).

## Monitors

A monitor watches the web for a topic and keeps every new page that matches. The Monitors API is under `client.monitors`. It needs an API key: without one, a call fails with the SDK's authentication error and sends no request. This program creates a monitor with a webhook, then prints its ID, status and webhook signing secret:

```typescript index.ts theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  // reads KEENABLE_API_KEY from the environment
  const client = new Keenable();
  const monitor = await client.monitors.create({
    name: "Open-weights LLM releases",
    search: { query: "new open-weights LLM releases" },
    webhook: {
      url: "https://hooks.example.com/keenable",
      events: ["monitor.result.found", "monitor.disabled"],
    },
  });
  console.log(monitor.id, monitor.status);
  console.log(monitor.webhook?.secret); // shown once: store it
}

main();
```

Set `KEENABLE_API_KEY` before you run it. Keep the secret: the API returns it only here and in an update that adds the first webhook, and you need it to verify each delivery. Store it where your webhook handler can read it, and keep it out of logs.

| What it does | TypeScript |
| - | - |
| Create a monitor | `create({ search, ... })` |
| List monitors | `list(), listAll()` |
| Read, change or delete one monitor | `get, update, delete` |
| Pause or resume | `pause, resume` |
| Start a run, read runs | `trigger, runs, run` |
| Read a monitor's results | `results` |
| Webhook deliveries, counts, bulk actions | `deliveries, stats, bulk` |

`listAll()` is an async iterator over every monitor. `create` always sends an `Idempotency-Key`, so the SDK can retry it without creating a second monitor. For queries, schedules and result fields, see [Monitors](/products/monitors).

## Verify webhooks

Check each webhook delivery's signature before you act on it. Call `verifyWebhook(payload, headers, secret, options)`, imported from `"keenable"`. It needs no client and no API key.

| Item | TypeScript |
| - | - |
| Function | `verifyWebhook(payload, headers, secret, options)` |
| Returns | a promise of a `WebhookEvent` |
| Failed check | `WebhookVerificationError` |
| Clock tolerance, 5 minutes by default | `toleranceSeconds` in the options object |

`verifyWebhook` is async because it uses Web Crypto. `await` it before you read the event. Answer a failed check with `400` and don't act on the delivery. Drop repeated deliveries by the event's ID, which stays the same across retries. For a complete handler, see [Verify a webhook](/products/monitors#verify-a-webhook).

## Errors

The TypeScript SDK throws typed errors. Before an error reaches your code, the SDK retries the request, by default up to 2 times, when the Retryable column says yes. If the API's error body sets `retryable`, that value decides instead of the status code. The Monitors update, trigger and bulk calls are retried only on a 429, which the API sends before it changes anything, because repeating them after another error could apply the change twice. For what each status code means and how to fix it, see [Errors](/errors).

| Error | When | Retryable |
| - | - | - |
| `KeenableError` | Base class of every error below | Depends on the error |
| `KeenableAPIError` | A non-2xx response with no more specific class. Read `statusCode`, `code`, `fix` and `requestId` | Yes for 408 and 5xx, no for other codes |
| `KeenableAuthError` | HTTP 401 or 403, the API key was rejected | No |
| `KeenableInsufficientCreditsError` | HTTP 402, out of funds. Alias `KeenableCreditsError` | No |
| `KeenableRateLimitError` | HTTP 429, rate limit exceeded. Read `retryAfterSeconds` and `limit` | Yes, unless `Retry-After` is over 60 seconds |
| `KeenableConnectionError` | The API could not be reached | Yes |
| `KeenableTimeoutError` | No answer within `timeoutMs`. A subclass of `KeenableConnectionError` | Yes |
| `KeenableInvalidRequestError` | Bad arguments. No request was sent | No |
| `WebhookVerificationError` | A webhook delivery failed `verifyWebhook` | Not a request |

An API error carries what the API said about the failure: `statusCode`, `code`, `type`, `fix`, `retryable`, `retryAfterSeconds`, `requestId`, `param`, `value` and `reason`. Branch on the code, not on the message. This program sends a search that the API rejects with `400` and prints what the error carries:

```typescript index.ts theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable, KeenableAPIError } from "keenable";

async function main() {
  const client = new Keenable(); // keyless: no API key needed to try it
  try {
    // A path is not a valid excludeDomains entry, so the API returns 400.
    await client.search("postmortem template", { excludeDomains: ["example.com/blog"] });
  } catch (err) {
    if (!(err instanceof KeenableAPIError)) throw err;
    console.log(err.statusCode, err.code);
    console.log(err.param, err.value);
    console.log("retryable:", err.retryable);
    console.log(err.fix);
  }
}

main();
```

You see the status, the code, the rejected parameter and value, and the fix:

```text Output theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
400 invalid_parameter
exclude_domains example.com/blog
retryable: false
Fix "exclude_domains" and retry: paths are not supported; give only the host, such as example.com.
```

## Async

The TypeScript client has one interface, and every network call returns a promise: `search`, `fetch`, `runToolCall`, every `monitors` method and `verifyWebhook`.

To cancel a call, pass an `AbortSignal` as `signal` in the call's options. The SDK also stops waiting between retries when the signal aborts.

## Notes

* To give a model web search as a tool, pass `TOOLS` to your chat completions client and run each call with `runToolCall`. See [Tool calling](/tool-calling).
* The SDK never follows a redirect, so your API key goes only to the configured host. If you pass your own `fetch`, it must honour `redirect: "manual"`.
* Create one `Keenable` client and share it across calls. The SDK doesn't limit how many calls run at once, so cap the calls in flight yourself, for example with a fixed number of worker loops under one `Promise.all`. See [Search with an API key, several at once](/sdks#search-with-an-api-key-several-at-once) and [High-volume research](/guides/high-volume-research).
* The SDK has no Time Machine method. See [What the SDKs don't cover](/sdks#what-the-sdks-dont-cover).
* `identity()` [checks who an API key belongs to](/sdks#check-an-api-key), and `billing()` [reads your prices and balance](/sdks#read-prices-and-your-balance). Search responses carry `warnings`, which name what a request should change, such as a deprecated parameter. `sessionId` on search and fetch sends a session ID as the `X-Keenable-Session-Id` header, and a search without `mode` uses your organization's default mode instead of sending `pro`.
* Monitors and webhook verification arrived in version 0.2.0. To see what the version you installed includes, read the [TypeScript changelog](https://github.com/keenableai/keenable-sdk/blob/main/typescript/CHANGELOG.md).
* Source and package: [README](https://github.com/keenableai/keenable-sdk/blob/main/typescript/README.md), [npm](https://www.npmjs.com/package/keenable).
