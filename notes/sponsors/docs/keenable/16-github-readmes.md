<!-- READMEs of keenableai GitHub source repos (non-fork), fetched 2026-12-02 via GitHub API. Verbatim. -->


---

# keenableai/keenable-sdk README
Source: https://github.com/keenableai/keenable-sdk

# Keenable SDK

Official SDKs for [Keenable](https://keenable.ai), a web search API built for AI
agents. Search returns ranked pages with their text already extracted, so one
call gives a model something to reason over; fetch returns any URL as clean
markdown.

**Keyless by default.** Every call works with no account and no key. An optional
`KEENABLE_API_KEY` only lifts the hourly rate limit.

| Language | Package | Source |
|---|---|---|
| Python 3.9+ | [`keenable`](https://pypi.org/project/keenable/) | [`python/`](./python) |
| TypeScript / Node 18+ | [`keenable`](https://www.npmjs.com/package/keenable) | [`typescript/`](./typescript) |
| Go 1.22+ | [`keenable`](https://pkg.go.dev/github.com/keenableai/keenable-sdk/go) | [`go/`](./go) |
| Rust 1.85+ | [`keenable`](https://crates.io/crates/keenable) | [`rust/`](./rust) |

```bash
pip install keenable
npm install keenable
go get github.com/keenableai/keenable-sdk/go@latest
cargo add keenable
```

Straight from GitHub, no registry needed:

```bash
pip install "git+https://github.com/keenableai/keenable-sdk.git#subdirectory=python"
go get github.com/keenableai/keenable-sdk/go@latest
cargo add keenable --git https://github.com/keenableai/keenable-sdk
```

Every [GitHub Release](https://github.com/keenableai/keenable-sdk/releases) also attaches the built package (the Python wheel and sdist, the TypeScript `keenable-<version>.tgz`) and lists the exact install command for that release in its notes. That is the way to install the TypeScript SDK from GitHub, and to pin any SDK to a release.

```python
from keenable import Keenable

keenable = Keenable()
results = keenable.search("fastest inference providers 2026")
print(results.to_context())   # numbered, citable block, ready for a prompt
```

```ts
import { Keenable } from "keenable";

const keenable = new Keenable();
const results = await keenable.search("fastest inference providers 2026");
console.log(results.toContext());
```

```go
package main

import (
	"context"
	"fmt"
	"log"

	"github.com/keenableai/keenable-sdk/go"
)

func main() {
	client, err := keenable.New(nil)
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	results, err := client.Search(context.Background(), "fastest inference providers 2026", nil)
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(results.ToContext(nil))
}
```

```rust
#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    let client = keenable::Client::new()?;
    let results = client.search("fastest inference providers 2026").await?;
    println!("{}", results.to_context());
    Ok(())
}
```

Keep sites out of a search with `exclude_domains` (`excludeDomains` in
TypeScript, `ExcludeDomains` in Go, `exclude_domains` on `SearchOptions` in Rust). Each entry is a host and also covers its
subdomains, up to 1,000 hosts:

```python
results = keenable.search(
    "how to repot a monstera without damaging the roots",
    exclude_domains=["pinterest.com", "quora.com"],
)
```

Each SDK exposes the same surface: search, fetch, billing (prices, and with a
key your balance), the key's identity (its organization and creator), a `to_context()` /
`toContext()` / `ToContext()` / `to_context()` renderer for prompts, and OpenAI-compatible tool
definitions for tool calling. See the per-language READMEs for the full
reference.

## Monitors

A search monitor is a standing search: it watches the web for a topic and
reports every new result that matches, by webhook, in scheduled runs, or when
you poll it. A page monitor watches one page and reports the changes worth
telling. Every SDK has a `monitors` namespace for
`https://api.keenable.ai/v1/monitors` (create, list, get, update, pause,
resume, delete, trigger, runs, results, versions, deliveries, stats, bulk) and a
`verify_webhook` helper for the signed deliveries. Monitors need an API key.

```python
from keenable import Keenable

keenable = Keenable()  # reads KEENABLE_API_KEY
monitor = keenable.monitors.create(search={"query": "new open-weights LLM releases"})
for result in keenable.monitors.results(monitor.id):
    print(result.title, result.url)

pricing = keenable.monitors.create(
    type="page",
    page={"url": "https://example.com/pricing", "watch_for": "plan prices"},
    schedule={"type": "interval", "value": "6h"},
)
for version in keenable.monitors.versions(pricing.id):
    print(version.version, version.summary)
```

See each SDK's README for the full list, and [`examples/monitors`](./examples/monitors).

## Examples

- [`examples/cerebras/`](./examples/cerebras) - grounding a Cerebras model in
  live web results, and letting it call Keenable as a tool. Python and Node.
- [`examples/domain-filters/`](./examples/domain-filters) - keeping sites out
  of the results with `exclude_domains`. Python and TypeScript.
- [`examples/monitors/`](./examples/monitors) - a monitor that reads new results
  and a webhook receiver that verifies deliveries, and a page monitor that
  watches a pricing page (`pricing_page.py`, `pricing_page.ts`). Python and
  TypeScript; Go
  in [`go/example/monitors`](./go/example/monitors), Rust in
  [`rust/examples/monitors.rs`](./rust/examples/monitors.rs).

## Documentation for partners

- [`docs/partners/cerebras/keenable.mdx`](./docs/partners/cerebras/keenable.mdx) -
  integration page written for the Cerebras Inference docs.

## License

MIT


---

# keenableai/keenable-mcp README
Source: https://github.com/keenableai/keenable-mcp

# Keenable MCP

MCP server for live web search and clean-markdown page fetch over the
[Keenable](https://keenable.ai) web index.

- **Hosted endpoint:** `https://api.keenable.ai/mcp` (Streamable HTTP)
- **Tools:** `search_web_pages`, `fetch_page_content`
- **Keyless by default** (1,000 requests/hour). An optional API key lifts the cap.
- **Rate limits:** 10 calls per second per organization with a key (by default;
  raise it from the console), and 10 per second plus 1,000 per hour per IP
  address without one. Searches and fetches share the limit. The server's
  instructions tell agents to send at most 5 calls at once and to wait out the
  `Retry after` a rate-limit error states.

The server is hosted, so most clients just point at the URL. For clients (or
config paths) that only accept a stdio `command` there is a thin npm wrapper
(`@keenable/mcp`) that bridges to the same endpoint.

## Tools

| Tool | Description |
|---|---|
| `search_web_pages` | Live web search. Args: `query` (required), plus optional `mode` (`pro` or `realtime`; not offered on `/mcp-public`), `site`, `exclude_domains`, `published_after` / `published_before`, `acquired_after` / `acquired_before`, `query_time` (point-in-time upper bound, not a recency filter), `max_results` (1-50), `snippet_max_length` (180-10000), `session_id`, `objective` (two or three sentences on what the search is for, at most 1,000 characters), `output_format`, `disable_cards` (plain web pages instead of Keenable-written cards), `moderation` (`moderate` or `strict` to filter unsafe results; leave it out for none). |
| `fetch_page_content` | Read web pages and return clean markdown. Args: `urls` (1-20 URLs; 1-10 without an API key, where each URL counts as one request toward the keyless rate limit; with a key a call counts as one request however many URLs it has), optional `max_chars` (per page; when omitted, 20,000 characters in total, split evenly across the pages), `prompt` (applied to every page, returning only what you ask for; a page too long for a prompt fails with `prompt_input_too_long`, so fetch it again without `prompt`), `max_age_hours` (`-1` or 0-720: how old Keenable's indexed copy may be; `0` reads the page live; `-1` reads only the indexed copy, of any age, and a page with no indexed copy fails), `session_id`, `output_format`. `url` and `live` are deprecated but still accepted (`live: true` means `max_age_hours: 0`). One URL returns the page as before; several pages are separated by `---` in text and come back as `{"results": [...]}` with `output_format: "json"`, where a page that failed carries its error. The call is a tool error only when every page fails, or when a URL is invalid, private or listed twice (then nothing is fetched). Errors say whether a retry can help (`Retryable: yes` or `no`). |
| `get_billing` | What each Keenable call costs and, with an API key, your organization's balance and where to top up. No arguments. Free. |

### `exclude_domains`

Use `site` for one site and `exclude_domains` (array) to drop sites from the
results. This section is the one place the rules are written down; the skill
and `llms-install.md` point here.

- Hosts, such as `example.com`. Each host covers its subdomains
  (`yahoo.com` covers `finance.yahoo.com`). Hosting suffixes such as
  `github.io` or `blogspot.com` are accepted as hosts.
- A public suffix written with a leading dot, such as `.gov` or `.co.uk`,
  excludes every host under it (`*.gov` means the same). The suffix must be on
  the Public Suffix List, and it covers only hosts under it: `.gov` doesn't
  exclude `gov.uk`.
- Up to 1,000 distinct hosts, 2,000 entries as sent, 2,048 bytes per entry.
- The server cleans up surrounding spaces, case, an `http://` or `https://`
  scheme, a leading `www.`, a port, a trailing `/` or `.`, and a query string
  or fragment.
- It rejects anything else with a 400 `invalid_filter` error whose `field`,
  `value` and `reason` name the entry (or the count, for a limit): an empty
  entry, a path, another scheme, a bare suffix such as `com` or `co.uk`, a
  dotted name that isn't a public suffix such as `.example`, a wildcard on a
  host such as `*.un.org`, an IP address, a `user@` prefix, or an invalid
  host.
- If every result is excluded, the response can be empty.

The hosted server is the validator; the npm wrapper passes the list through
unchanged. `src/tools.js` copies the server's own parameter text verbatim, so
it changes only when the server's does.

## Use it

### Remote (recommended)

Clients with remote MCP support connect to the URL directly. Claude Code is
one command:

```sh
claude mcp add keenable --transport http https://api.keenable.ai/mcp --scope user
```

Cursor takes this entry:

```json
{
  "mcpServers": {
    "keenable": {
      "type": "streamable-http",
      "url": "https://api.keenable.ai/mcp"
    }
  }
}
```

Codex takes a table in `~/.codex/config.toml`. Codex has its own web search
turned on by default, and it keeps using that instead of Keenable, so turn it
off with the top-level `web_search` key. Put that key above the
`[mcp_servers.keenable]` line: a key written below a table header belongs to
that table, and Codex ignores it there without an error.

```toml
web_search = "disabled"

[mcp_servers.keenable]
url = "https://api.keenable.ai/mcp-public"
```

Without a key, use `/mcp-public`. On `/mcp`, the OAuth discovery metadata can
make Codex start a browser sign-in. To send a key, see [API key](#api-key-optional).
Restart Codex, then run `/mcp` to check that the server is connected.

Other clients spell it differently:

- **Claude Code**: the command above, or `"type": "http"` in `.mcp.json`
  (`--scope project` writes that file for you).
- **Claude Desktop, claude.ai and the Claude mobile apps**: add **Keenable Web
  Search** from Claude's Connectors Directory, or add a custom connector with
  `https://api.keenable.ai/mcp-oauth`, which signs you in to Keenable. Claude
  Desktop's config file ignores `url` entries; use the
  [stdio wrapper](#stdio-eg-claude-desktops-claude_desktop_configjson) there.
- **Cline** (`cline_mcp_settings.json`): set `"type": "streamableHttp"`. Without
  a type Cline falls back to the legacy SSE transport. See
  [`llms-install.md`](llms-install.md).
- **VS Code** (`.vscode/mcp.json`): the top-level key is `servers`, not
  `mcpServers`, and the type is `"http"`.
- **Clients that fail on OAuth discovery**: use
  `https://api.keenable.ai/mcp-public`. It is the same server without OAuth
  metadata (and without the `mode` parameter).

### Stdio (e.g. Claude Desktop's `claude_desktop_config.json`)

For clients or config paths that only accept a stdio `command`, run the wrapper
with `npx`:

```json
{
  "mcpServers": {
    "keenable": {
      "command": "npx",
      "args": ["-y", "@keenable/mcp"]
    }
  }
}
```

That is all you need for keyless use.

## API key (optional)

Keenable is keyless by default. To lift the hourly rate limit, pass a key.

Claude Code:

```sh
claude mcp add keenable --transport http https://api.keenable.ai/mcp --scope user \
  --header "X-API-Key: YOUR_KEY"
```

Codex (`~/.codex/config.toml`, with the `/mcp` URL):

```toml
web_search = "disabled"

[mcp_servers.keenable]
url = "https://api.keenable.ai/mcp"
http_headers = { "X-API-Key" = "YOUR_KEY" }
```

To keep the key out of the file, replace `http_headers` with
`env_http_headers = { "X-API-Key" = "KEENABLE_API_KEY" }`. Codex then reads the
header value from the `KEENABLE_API_KEY` environment variable.

Remote (JSON):

```json
{
  "mcpServers": {
    "keenable": {
      "type": "streamable-http",
      "url": "https://api.keenable.ai/mcp",
      "headers": { "X-API-Key": "YOUR_KEY" }
    }
  }
}
```

Stdio:

```json
{
  "mcpServers": {
    "keenable": {
      "command": "npx",
      "args": ["-y", "@keenable/mcp"],
      "env": { "KEENABLE_API_KEY": "YOUR_KEY" }
    }
  }
}
```

## Agent stores

Each store has its own listing, and each one tags its traffic with its own
`keenable_title` so calls can be counted per store:

| Store | Listing source | Install |
|---|---|---|
| Claude Code plugins | [`listings/claude-code`](listings/claude-code) via [`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json) | `/plugin marketplace add keenableai/keenable-mcp`, then `/plugin install keenable@keenable` |
| Cursor | [`listings/cursor`](listings/cursor) via [`.cursor-plugin/marketplace.json`](.cursor-plugin/marketplace.json) | From the Cursor marketplace or cursor.directory once listed |
| Cline MCP Marketplace | [`llms-install.md`](llms-install.md) | From Cline's MCP Marketplace once listed |
| skills.sh | [`skills/keenable-web-search`](skills/keenable-web-search) | `npx skills add keenableai/keenable-mcp --skill keenable-web-search` |
| Official MCP Registry | [`server.json`](server.json) | [`ai.keenable/web-search`](https://registry.modelcontextprotocol.io/v0/servers?search=ai.keenable) |

[`listings/SUBMISSION.md`](listings/SUBMISSION.md) tracks where each listing is
submitted and its status.

## Monitor tools

With an API key (or a Keenable sign-in on a remote connection), and with
Monitors on for your organization, the server also lists four
[Monitors](https://docs.keenable.ai/products/monitors) tools:
`create_monitor`, `list_monitors`, `get_monitor_results` and `delete_monitor`.
A monitor watches the web for you, in one of two kinds:

- A **search monitor** is a standing query: every newly crawled page that is
  news about its topic is kept as a result of that monitor.
- A **page monitor** (`"type": "page"` on the Monitors API) watches one public
  page, such as a competitor's pricing page, and reports when it changes in a
  way that matters (`page.watch_for`, `page.sensitivity`), with a summary of
  the change and a word-level diff.

A monitor runs on a schedule: once, at an interval of 10 minutes or more
(a page monitor checks hourly unless told otherwise), or on a cron expression
in a time zone that runs at most every 10 minutes. It can be paused and
resumed; a resumed monitor carries on at its next scheduled time without a
catch-up run. With an `output_schema` (a supported subset of JSON Schema), a
run also returns structured output in that shape.

Monitors is free for now: requests and runs cost nothing. An organization can
have up to 100 active monitors. `create_monitor` creates search monitors, and
`get_monitor_results` returns their results. For everything else (creating a
page monitor and reading its changes and version history, setting a schedule
or an output schema, pausing, resuming, renaming or changing a monitor,
starting a run or reading one), use the
[Monitors API](https://docs.keenable.ai/api-reference/monitors/create), the
SDKs or the CLI.

A remote MCP server cannot push messages to a chat, so news is pulled:
`get_monitor_results` returns the results a reader has not been given yet,
across all monitors or for one, each once, and the server remembers what was
read, so a scheduled task that starts a new chat every hour still gets each
result once. `peek: true` looks without marking results as read, and
`includeSeen: true` with a `monitorId` pages through that monitor's results,
read or not. Pass `reader` to give a second person or task a separate reading
position. Keyless connections list only
`search_web_pages`, `fetch_page_content` and `get_billing`.

`create_monitor` takes `query` (required), `name`, `webhookUrl`,
`includeDomains` and `excludeDomains`. To have each new result pushed to your
server instead of pulled, pass `webhookUrl`, a public HTTPS address. The
response returns the signing secret once, as `webhookSecret`: store it then,
and treat it like any key pasted into a chat, because it sits in the
transcript. Deliveries are signed under
[Standard Webhooks](https://www.standardwebhooks.com); see
[how to verify them](https://docs.keenable.ai/products/monitors#verify-a-webhook).

The wrapper forwards these tools like the others; its built-in copy of the
tools (used when the hosted server can't be reached) holds only the three
keyless tools: `search_web_pages`, `fetch_page_content` and `get_billing`.

## How the wrapper works

`@keenable/mcp` is a small stdio bridge: it connects to the hosted server over
Streamable HTTP and forwards every tool the server exposes. There is no
search logic in this package; the index and tools live behind
`https://api.keenable.ai/mcp`. Environment variables:

- `KEENABLE_API_KEY` — optional API key, sent as `X-API-Key`.
- `KEENABLE_MCP_URL` — override the endpoint (defaults to `https://api.keenable.ai/mcp?keenable_title=npm`). It must be an `https://` URL; plain `http://` is accepted only for `localhost`, `127.0.0.1` and `[::1]`. A URL with a user or password is refused: the key belongs in `KEENABLE_API_KEY`.

The wrapper sends the API key to that address only. If the server answers with
a redirect, the wrapper does not follow it and the call fails with a message
saying so (the target is not shown); set `KEENABLE_MCP_URL` to the final address.

If the hosted server can't be reached when the wrapper starts (no network, a
rejected API key), it still starts: it lists its built-in copy of the tools,
and a tool call returns the reason as a tool error, so the model can report
it. Every call tries the connection again, so nothing needs restarting once
the problem is fixed. The reason is also written to stderr, which most clients
keep in their MCP server log.

The wrapper waits up to 10 seconds for the hosted server before starting
without it. A session started that way does not get the hosted server's usage
instructions; they are back the next time the client launches the wrapper. An
invalid `KEENABLE_MCP_URL` is the one thing that stops it: it prints one line
saying what to change and exits.

Behind an HTTP proxy, Node does not read `HTTPS_PROXY` by default. On Node
22.21 or newer, add `"NODE_USE_ENV_PROXY": "1"` to the `env` block next to your
proxy variables.

## Development

```sh
npm install
npm test
```

`npm test` runs the unit tests and a stdio smoke test of the discovery build
(`src/discovery.js`): `initialize` must advertise the server metadata and
`tools/list` must return the three tools a keyless connection lists. It also runs the bridge (`src/index.js`)
against a local stand-in for the hosted server, so no test needs the network. CI runs it on Node 18, 20 and 22 and on
the oldest MCP SDK the package accepts. The skill script's tests run with
`python3 -I -m unittest discover -s test/skill -p "test_*.py"`, also in CI. They
live outside `skills/` so `npx skills add` does not install them.

## Releasing

The npm version lives only in `package.json`; the bridge reads it at runtime.
`server.json` (the MCP Registry manifest) must repeat it as a literal in
`packages[].version`, so bump both. `npm run check:version` compares them and
runs automatically before `npm publish`. The top-level `server.json` `version`
is the registry entry's own version and is bumped whenever `server.json`
changes. The live registry entry is 0.2.1; the version in `server.json` is
published with the next npm release.

To release a new npm version:

1. Bump `version` in `package.json` and `packages[].version` in `server.json`,
   and merge to `main`.
2. Create a GitHub Release tagged `v` plus the `version` in `package.json` on
   that commit.
3. `publish-npm.yml` checks that the tag matches `package.json`, runs the
   tests, and publishes to npm with Trusted Publishing (OIDC, no token). It
   ignores releases whose tag does not start with `v`.

The MCP Registry entry is still published by hand: bumping
`packages[].version` changes `server.json`, so also bump its top-level
`version` and run `mcp-publisher publish`.

## Links

- Docs: https://docs.keenable.ai/mcp-server
- Site: https://keenable.ai
- Registry: [`ai.keenable/web-search`](https://registry.modelcontextprotocol.io/v0/servers?search=ai.keenable) (Official MCP Registry)
- Glama: [`ai.keenable/web-search`](https://glama.ai/mcp/connectors/ai.keenable/web-search)

## License

MIT


---

# keenableai/keenable-cli README
Source: https://github.com/keenableai/keenable-cli

# Keenable CLI

[![Latest release](https://img.shields.io/github/v/release/keenableai/keenable-cli)](https://github.com/keenableai/keenable-cli/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Web search, page fetch and monitors for AI agents, from your terminal or over MCP.

[Keenable](https://keenable.ai) is a web search engine built for AI agents: fresh results with URLs to cite, and any page as clean markdown. The CLI lets you and your agents:

- **search** the web and **fetch** pages, with no account needed to start,
- add Keenable search to Claude Code, Cursor, Codex and other clients with one command (`configure-mcp`),
- run **monitors** that watch the web for news about a topic.

Output is YAML by default, so agents and scripts can read it, and readable with `-p`. *(next release)* `--json` prints the same data as compact one-line JSON, and `-p` prints its results on stdout (so `-p > file` keeps them), with the header, warnings, hints and errors on stderr. Full reference: **[docs.keenable.ai/cli](https://docs.keenable.ai/cli)**.

**Contributions welcome.** Found a bug or missing a flag? [Open an issue](https://github.com/keenableai/keenable-cli/issues/new/choose). Want to fix it yourself? Pull requests are welcome; [good first issues](https://github.com/keenableai/keenable-cli/issues?q=is%3Aopen+label%3A%22good+first+issue%22) are a place to start, and [CONTRIBUTING.md](CONTRIBUTING.md) has the setup. Follow [@KeenableAI on X](https://x.com/KeenableAI) for releases and news.

## Installation

**Homebrew (macOS + Linux):**

```bash
brew install keenableai/tap/keenable-cli
```

**Shell (macOS + Linux):**

```bash
curl --proto '=https' --tlsv1.2 -LsSf https://github.com/keenableai/keenable-cli/releases/latest/download/keenable-cli-installer.sh | sh
```

**PowerShell (Windows):**

```powershell
irm https://github.com/keenableai/keenable-cli/releases/latest/download/keenable-cli-installer.ps1 | iex
```

**From source:**

```bash
cargo install --git https://github.com/keenableai/keenable-cli
```

### Shell completions

*(next release)* `keenable completion <shell>` prints a completion script for bash, zsh, fish, PowerShell or elvish, so Tab completes subcommands and flags. Load it from your shell's startup file, or save it once:

```bash
eval "$(keenable completion bash)"      # bash: add to ~/.bashrc
source <(keenable completion zsh)       # zsh: add to ~/.zshrc, after compinit
keenable completion fish | source       # fish: add to ~/.config/fish/config.fish
```

Or save it once (bash needs the bash-completion package; for zsh, add `fpath=(~/.zfunc $fpath)` to `~/.zshrc` before `compinit`):

```bash
mkdir -p ~/.local/share/bash-completion/completions && keenable completion bash > ~/.local/share/bash-completion/completions/keenable
mkdir -p ~/.zfunc && keenable completion zsh > ~/.zfunc/_keenable
mkdir -p ~/.config/fish/completions && keenable completion fish > ~/.config/fish/completions/keenable.fish
```

```powershell
keenable completion powershell | Out-String | Invoke-Expression   # PowerShell: add to $PROFILE
```

A saved script lists the commands and flags of the version that wrote it: save it again after updating.

### Man pages

*(next release)* Every archive on the [releases page](https://github.com/keenableai/keenable-cli/releases/latest) includes man pages in `man/man1`: `keenable.1` and one page per subcommand (`keenable-search.1`, `keenable-monitors-create.1`, ...), generated from the same definitions as `--help`. After unpacking an archive:

```bash
man -M "$PWD/man" keenable                    # read them from the unpacked archive
export MANPATH="$PWD/man:$(manpath)"          # or add the folder to MANPATH, then: man keenable-search
sudo cp man/man1/*.1 /usr/local/share/man/man1/   # or install them system-wide
```

Homebrew keeps the archive's man pages in `$(brew --prefix)/share/keenable-cli/man` (read them with `man -M "$(brew --prefix)/share/keenable-cli/man" keenable`). The installer scripts install only the binary.

## Quick start

```bash
# Search the web (works without login)
keenable search "rust async patterns" -p

# Login for higher rate limits
keenable login

# Check which account, key and balance the CLI uses (next release)
keenable status

# Check the whole setup: network, key, daemon, MCP clients (next release)
keenable doctor

# Configure MCP for your AI clients (Claude Code, Cursor, etc.)
keenable configure-mcp --all

# Or teach your coding agents to use the CLI: install the agent skills (next release)
keenable setup skills
```

What a search returns (YAML, the default):

```console
$ keenable search "rust async patterns" --max-results 2
query: rust async patterns
mode: pro
results:
- title: Applying Concurrency with Async - The Rust Programming Language
  url: https://doc.rust-lang.org/book/ch17-02-concurrency-with-async.html
  acquired_at: 2026-11-25T00:07:20Z
  snippet: |-
    The first operation we tackled in the "Creating a New Thread with spawn" section in Chapter 16 was counting up …
- title: async/await - Asynchronous Programming in Rust
  url: https://rust-lang.github.io/async-book/03_async_await/01_chapter.html
  …
```

> This README follows `main`. Flags marked *(next release)* are merged but not released yet; `keenable <command> --help` always shows what your installed version takes.

## Usage

### Search

```bash
keenable search "query"                                    # YAML output (for agents)
keenable search "query" -p                                 # Pretty output (for humans)
keenable search "query" --json                             # Compact one-line JSON (for scripts, e.g. | jq; next release)
keenable search "query" --fields title,url                 # Only these keys of each result, as JSON (next release)
keenable search "query" --jq '.results[].url'              # Built-in jq filter: one URL per line (next release)
echo "rust async" | keenable search -                      # Read the query from stdin (next release)
keenable search "query" --mode realtime                    # Fastest response (pro or realtime; default: pro, deeper retrieval)
keenable search "query" --max-results 25                   # More results (1-50, default 10)
keenable search "AI news" --site techcrunch.com            # Restrict to site
keenable search "query" --exclude-domain spam.com          # Never these domains
keenable search "query" --published-after 2026-01-01       # Date filter
keenable search "query" --acquired-before 2026-05-01       # Date filter
keenable search "query" --snippet-max-length 2000          # Longer snippets (180-10000)
keenable search "query" --query-time 2026-01-01T00:00:00Z  # Point-in-time search
keenable search "query" --session-id agent-run-42          # Group related calls in a session
keenable search "query" --objective "Find the tokio docs page on spawn_blocking"   # Say what the search is for (used in ranking)
keenable search "query" --moderation strict                # Remove unsafe results, moderate or strict (next release)
KEENABLE_API_KEY="$KEY" keenable search "query"            # Use a specific API key (or --api-key)
```

Works without login (free tier). Log in for higher rate limits.

*(next release)* A query of `-` reads the query from stdin: all of it, trimmed,
with its lines joined by single spaces (to search for `-` itself, pipe it in:
`echo - | keenable search -`).
Empty stdin is a usage error (exit 2), and so is `-` when stdin is a terminal,
so the command never waits for typing.

*(next release)* `--moderation moderate` or `--moderation strict` removes results a safety model
judges unsafe at that level; results are removed, never replaced, so a search
can return fewer results or none. An empty value (`--moderation ""`) is the same
as leaving the flag out. It works in the `pro` and `realtime` modes; the API
rejects it (exit 8) for a URL query fetched as-is. When the API reports a deprecated request parameter, YAML (and JSON) output
carries its `warnings` list and each warning also goes to stderr as a
`warning: …` line; `-p` prints each warning on stderr.

#### Picking fields and filtering with jq

*(next release)* `--fields` and `--jq` work on `search`, `fetch` and `monitors`, and both print JSON:

```bash
keenable search "rust async" --fields title,url                      # {"query":…,"results":[{"title":…,"url":…},…],…}
keenable search "rust async" --jq '.results[].url'                   # One URL per line
keenable search "rust async" --fields title,url --jq '.results[] | "\(.title): \(.url)"'
```

`--fields a,b` (comma-separated, repeatable) keeps only those keys in each
result: each search result, the fetched page (each entry of `results` with
several URLs), each monitor, result, run or delivery of a `monitors` list, or
the one object `monitors get`, `create` and the like print. Other top-level keys
(`query`, `usage`, `next_cursor`, ...) stay. A field that no result has prints
`warning: field "x" is not in any result` on stderr. A failed `{url, error}`
entry of a multi-URL fetch is kept whole. `--jq` runs a jq filter
with the built-in jaq interpreter (no `jq` install needed) after `--fields`, and
prints each value on its own line: strings without quotes, like `jq -r`,
everything else as compact JSON. A filter that does not compile, an empty
field name, or either flag with `-p` is a usage error (exit 2) before any
request; a jq error at run time exits 1. Errors print the usual JSON error
object, unfiltered. With `--fields` or `--jq`, `monitors create` and `update`
also print the one-time webhook secret on stderr, so it is never lost.

#### Excluding domains

`--exclude-domain` drops results from a block-list of hosts. It is repeatable
and also takes a comma list, so these are equivalent:

```bash
keenable search "security council vote" --exclude-domain blogs.un.org,reddit.com
keenable search "security council vote" --exclude-domain blogs.un.org --exclude-domain reddit.com
```

- Each entry is a host and covers that host and every subdomain
  (`yahoo.com` also excludes `finance.yahoo.com`). At most 1,000 distinct
  entries per request, 2,000 entries as sent, and 2,048 bytes per entry.
- A public suffix with a leading dot excludes every host under it:
  `--exclude-domain .gov` drops `irs.gov`, `www.nasa.gov` and the rest, and
  `*.gov` means the same. The suffix must be on the
  [Public Suffix List](https://publicsuffix.org/) (`.co.uk` works,
  `.example` doesn't), and `.gov` doesn't cover `gov.uk`: write `.gov.uk` for
  that. A bare `gov` or `com` is rejected, so a typo can't drop a whole TLD.
- The server cleans up harmless noise: scheme, a leading `www.`, case, port,
  a trailing `/` or dot, a query string or `#fragment` and surrounding
  whitespace (`https://WWW.UN.org/` becomes `un.org`); international names
  become punycode.
- Anything else is rejected with an `invalid_filter` error naming the field,
  the entry and the reason, and the command exits 8: paths (`un.org/press`),
  a dot or wildcard on a host that isn't a public suffix (`.un.org`,
  `*.un.org`), a bare suffix (`com`, `co.uk`), IP addresses, `user@host` and
  invalid hosts. Private-suffix hosts such as `github.io` or `blogspot.com`
  are accepted.
- Spaces around comma-separated entries are trimmed. A blank entry, such as
  `--exclude-domain ""` or the trailing piece of `a.com,`, is sent as `""` and
  the server rejects it with `invalid_filter`. When a script builds the flag
  from a variable that may be empty, omit the flag instead.
- If every result is excluded, the response can be empty. Response warnings
  are printed in YAML and shown above the results with `-p`.

### Fetch

```bash
keenable fetch https://example.com      # Fetch page content
keenable fetch https://example.com -p   # Pretty output
keenable fetch https://example.com --json   # Compact one-line JSON (next release)
keenable fetch https://example.com --jq .content   # Just the page text, as plain text (next release)
keenable fetch https://a.com https://b.com   # Several pages in one call (1 to 20 URLs, each once)
printf "https://a.com\nhttps://b.com\n" | keenable fetch -   # URLs from stdin, one per line (next release)
cat urls.txt | keenable fetch - -p                         # Same, pretty output (next release)
keenable fetch https://example.com --max-age-hours 0    # Read the live page
keenable fetch https://example.com --max-age-hours 24   # Re-read the page if the stored copy is older (0 to 720, fractions allowed)
keenable fetch https://example.com --max-age-hours -1   # Stored copy only, of any age, never the live page (next release)
keenable fetch https://example.com --prompt "List all pricing tiers"   # LLM extraction instead of the full page
keenable fetch https://example.com --schema @plans.json   # Typed answer in `structured` (JSON Schema inline or @file, root type object)
keenable fetch https://example.com --links 50 --images 5  # Links (1 to 1000) and images (0 to 25) found on the page
keenable fetch https://example.com --max-chars 200000   # Raise the 50000-char content cap
keenable fetch https://example.com --session-id agent-run-42   # Group with related calls in a session
```

With a key (`keenable login`, `--api-key` or `KEENABLE_API_KEY`), fetch sends one `POST /v1/fetch` for all URLs. The call counts as one request toward the rate limit, and each page is billed at the fetch price. Without a key, fetch sends one `POST /v1/fetch/public` for one URL through the free tier and takes only `--max-chars`, `--prompt` and `--max-age-hours` (0.6.1 and older: only `--max-age-hours 0`); several URLs, `--schema`, `--links` or `--images` stop before any request with `API key required` and exit code 2.

*(next release)* A `-` among the URLs is replaced, in its place, by the URLs read from stdin: one per line, trimmed, with blank lines and lines starting with `#` skipped (`keenable fetch https://a.com -` works). Each URL must be an absolute `http://` or `https://` URL (anything else, from argv or stdin, is a usage error, exit 2, before any request). `-` can appear once, and the total after reading stdin must still be 1 to 20 URLs; anything else, or `-` when stdin is a terminal, is a usage error (exit 2) before any request. Without a key, the one-URL rule applies to the total.

*(next release)* `--live` (removed in 0.6.1) is back as a deprecated alias of `--max-age-hours 0`, so scripts written for 0.6.0 keep working: it prints `warning: --live is deprecated; use --max-age-hours 0` on stderr and is left out of `--help`. Passing both `--live` and `--max-age-hours` is a usage error (exit code 2).

One URL prints the page as before. Several URLs print `results`: one page or `{url, error}` per URL, in the order given; `-p` shows each in turn. A page can also carry `image`, `favicon`, `images`, `links`, `structured`, `answer_error` (why `structured` is missing) and `stale` (an older stored copy, because a fresh read failed). The command fails only when the call fails as a whole or every URL failed; then it exits with the code of the most common page error.

When content is cut at the character cap, it ends with the API's truncation note and the YAML output carries `truncated: true`.

### Monitors

A monitor watches the web for news about a topic: every newly crawled page that is news about it is kept as a result of that monitor, and sent to your webhook or returned in scheduled runs. Monitors need an API key (`keenable login`); they are free for now, with up to 100 active monitors per organization. See [Monitors](https://docs.keenable.ai/products/monitors).

```bash
keenable monitors create "new open-weights LLM releases" --every 1d     # Daily runs
keenable monitors create "Series A rounds in robotics" --cron "0 9 * * 1-5" --timezone Europe/Paris
keenable monitors create "CVE in OpenSSL" --webhook https://example.com/hook   # Each result to a webhook as it is found
keenable monitors list -p                                               # Your organization's monitors
keenable monitors list --json                                           # The same as compact JSON (next release)
keenable monitors list --fields id,name,status                          # Only these keys of each monitor (next release)
keenable monitors results mon_123 --min-importance 4 -p                 # The important results it found
keenable monitors update mon_123 --every 6h                             # Change only what you pass
keenable monitors trigger mon_123                                       # Run now
keenable monitors runs mon_123 --limit 1                                # The latest run
keenable monitors pause mon_123                                         # Stop it for a while (resume to restart)
keenable monitors delete mon_123 --yes                                  # Delete it and its results
```

`create` prints `webhook.secret` (`whsec_...`) once when you pass `--webhook`: store it to check signatures. By default a webhook gets the lifecycle and run events plus `monitor.result.found` and `monitor.result.changed`, and `monitor.page.changed` once a page is attached; `--event` sends only the events you list. `--idempotency-key` makes a retried create return the same monitor. Output is YAML by default, compact JSON with `--json` *(next release)* and readable with `-p`; errors and exit codes are the same as for search and fetch. `delete` asks first, naming the monitor. Without a terminal it refuses with exit code 1 and `code: confirmation_required` unless `--yes` is on the command line; `KEENABLE_YES` does not apply to it (next release), since the delete can't be undone. Agents should confirm with the user before passing `--yes`.

### Errors and exit codes in scripts

On a failed `search`, `fetch` or `monitors` call, YAML mode prints the structured
error on stdout (`error`, `type`, `code`, `message`, `fix`, `retry_after`, `hint`, ...)
and a one-line summary on stderr; `--json` prints the same error object as one
line of JSON *(next release)*. With `-p`, errors go only to stderr; from the next
release the results of a successful call go to stdout (the header, warnings and
hints stay on stderr).

*(next release)* A wait of a minute or more also reads as minutes and hours
(`Retry after 10m 22s (622s)`), in the hint and in the stderr summary of a
`429` (`error: Rate limit exceeded: … Retry after 10m 22s (622s)`). Out of
credits (exit 5) and a keyless rate limit add `billing_url`
(https://keenable.ai/console, or the link the API sent) after `hint`; `-p`
shows it as `Add credits: …` when credits are out. The exit code
says what failed, so a script does not need to parse the output:

| Code | Meaning |
|---|---|
| 0 | Success |
| 1 | Any other error: a local setup problem such as a bad `SSL_CERT_FILE` or an invalid `KEENABLE_API_URL` |
| 2 | Invalid arguments (the CLI's own usage error), such as an invalid `--mode`, an empty search query or a fetch argument that is not a URL |
| 3 | Authentication or permission: the key is invalid, revoked or not allowed this |
| 4 | Rate limited: wait `retry_after` seconds (or until `rate_limit_reset`), then retry |
| 5 | Out of credits: add credits at https://keenable.ai/console |
| 6 | The page or site failed (fetch): not found, blocked, timed out, unreachable |
| 7 | Network: no response from the API (proxy, DNS, TLS) |
| 8 | Invalid request: fix the arguments; retrying unchanged fails the same way |
| 9 | Server error on Keenable's side: retry later |

```bash
keenable search "query" > out.yaml
case $? in
  0) ;;                       # results in out.yaml
  4) sleep 2 ;;               # rate limited: retry later
  5) echo "out of credits" ;; # stop the run
  9) sleep 30 ;;              # Keenable server error: retry later
esac
```

With an API key, each response's `usage.balance` is what the organization has
left after the call, in US dollars (an estimate that can lag a few seconds).
YAML output includes the `usage` object as sent, and `-p` prints the balance
exactly as sent, as `Balance left: $399.996 (https://keenable.ai/console)`.
A fetch of several URLs reports one `usage` for the whole call. Older servers
send `usage.credits_remaining` instead, which `-p` shows as `Credits left: N`.

### API endpoint

Set `KEENABLE_API_URL` to send API calls somewhere other than `https://api.keenable.ai`, e.g. a local gateway that adds credentials. It must be `https://`, except `http://` to `localhost`, `127.0.0.1` or `::1`, and must not contain a user or password. `configure-mcp` still writes the production MCP URL.

```bash
KEENABLE_API_URL=http://127.0.0.1:8080 keenable search "query"
```

A stored API key is only sent to the API it was saved for. `keenable login` saves the key for the current `KEENABLE_API_URL` (production when unset), next to any key you saved for another API, so logging in under an override keeps your production key. A command run against an API with no key of its own stops with exit code 1 instead of sending the production key there. Under an override, pass a key with `KEENABLE_API_KEY` or `--api-key`, or run `keenable login` with the override set. This keeps a `KEENABLE_API_URL` set by a project's environment from redirecting your key to another host.

Redirects are followed only within the same scheme, host and port, so the API key never follows a redirect to another host or to plain http.

### Authentication

```bash
keenable login                          # Device-code login (opens browser)
printenv KEENABLE_API_KEY | keenable login --api-key -
                                        # Save a key from stdin (CI, servers)
keenable login --api-key <KEY>          # Save API key directly
keenable login --non-interactive        # Agents, step 1: print the link and code as JSON, exit
keenable login --complete <DEVICE_CODE> # Agents, step 2: run next_step; waits for approval, saves the key
keenable logout                         # Remove the key for the current API address
keenable status                         # Account, key and balance at a glance (next release)
keenable status --json                  # The same as compact JSON (scripts, agents; next release)
```

Agents that can't keep one command running while a person approves can log in in two steps (next release). `keenable login --non-interactive` requests a device code, prints one line of JSON on stdout and exits without opening a browser:

```json
{"browser_url":"https://app.keenable.ai/link?code=ABCD-EFGH","verification_code":"ABCD-EFGH","expires_in":600,"interval":5,"next_step":["keenable","login","--complete","<DEVICE_CODE>","--interval","5","--expires-at","<UNIX_TIME>"]}
```

Show the person `browser_url` and `verification_code`, then run `next_step` as argv (not through a shell). The device code redeems the key once approved, so it is only in `next_step`, never on stderr. To keep it out of the process list, replace it in `next_step` with `-` and pipe it in: `printf '%s\n' "$DEVICE_CODE" | keenable login --complete - --interval 5 --expires-at <UNIX_TIME>`. `keenable login --complete <DEVICE_CODE>` polls every `--interval` seconds until `--expires-at` (without them: every 5 seconds, at most 10 minutes), saves the key like `keenable login` and prints `{"ok":true}`, plus the `org_id`, `key_id` and `label` of the new key when the API sends them (never the key itself). The device code is short-lived (`expires_in` seconds) and single-use. On failure, both steps print a JSON error with `error`, `message` and `hint` (plus `type`, `code`, `fix` and `docs_url` when the API sent them) on stdout and an `error: …` line on stderr, and exit 1 for an expired, denied or invalid code or a local error, 7 for a network error. `--complete` exits 9 when Keenable's login service keeps failing: the code is still valid, so run the same `--complete` again later. When the API refuses the code request, `--non-interactive` exits with the same codes as search and fetch: 3 authentication, 4 rate limited, 5 out of credits, 6 not found (for example a `KEENABLE_API_URL` with a wrong path), 8 invalid request, 9 server error. Plain `keenable login` still waits for the approval in one command; when stdin isn't a terminal, it points at the two-step flow on stderr. Set `KEENABLE_NON_INTERACTIVE=1` in an agent's environment to make a plain `keenable login` run as `keenable login --non-interactive` (next release); `--api-key` and `--complete` work as before.

Prefer `--api-key -`: a key passed as an argument is visible to other processes on the machine and lands in shell history. The key is stored in `~/.keenable/config.json` (mode 0600, in a 0700 directory). `configure-mcp` also writes it into each configured client's MCP config; `logout` lists those clients, and `keenable reset --all` removes it from them.

#### Checking the login: `keenable status`

*(next release)* `keenable status` shows the key the CLI would use and where it comes from (`--api-key`, `KEENABLE_API_KEY`, or the saved key), the user and organization it belongs to, the organization's balance, the API address and the search mode set with `keenable config` (`default_search_mode`, or `forced_search_mode`, which wins over `--mode`). It calls `GET /v1/auth/user` and `GET /v1/billing`, both free. Keys are shown masked (`keen_…wxyz`): the `keen_` prefix and the last 4 characters.

```console
$ keenable status

👀  keenable status

   ✓  Logged in to Example Inc as dev@example.com
    Key: keen_…wxyz (from ~/.keenable/config.json)
    Balance: $12.34 (https://keenable.ai/console)
    API: https://api.keenable.ai
    Default mode: not set (the server's default applies)
```

The report goes to stdout (so `keenable status > file` keeps it); the header, warnings and hints go to stderr. `--json` prints one line of JSON on stdout instead:

```json
{"authenticated":true,"key_source":"config","key":"keen_…wxyz","api_url":"https://api.keenable.ai","user":{"email":"dev@example.com","display_name":"Ada Lovelace"},"org":{"id":"org_…","name":"Example Inc"},"balance":{"available":"12.34","currency":"usd"},"billing_url":"https://keenable.ai/console","default_search_mode":null,"forced_search_mode":null,"cli_version":"…"}
```

`key_source` is `flag`, `env`, `config`, or `null` without a key. `balance.available` is the API's exact `amount_decimal` string. Without a key, `status` calls no Keenable API and exits 0 with `{"authenticated":false,"key_source":null,"api_url":…,"tier":"keyless",…,"hint":…}` (the text output still runs the hourly update check against GitHub, as every human-facing command does). When keys are saved only for other API addresses (see [API endpoint](#api-endpoint)), it reports `authenticated: false` with `key_saved_for` listing those addresses, and never sends their keys. A rejected key exits 3 with the usual error output (on stdout with `--json`), a network failure exits 7; server text that echoes the key is masked first. An answer from `GET /v1/auth/user` without an organization (not the Keenable API) exits 1. If only the balance can't be read, `balance` is `null`, a warning goes to stderr, and the exit code is 0.

### Checking the setup: `keenable doctor`

*(next release)* `keenable doctor` runs local and remote health checks and reports each as ok (✓), warn (⚠) or fail (✗), with the fix:

| Check | What it looks at |
|---|---|
| `cli_version` | This version; a warning when a newer release is out, or when GitHub can't be asked |
| `api_url` | `KEENABLE_API_URL`, when set, is a valid API address |
| `certificates` | `SSL_CERT_FILE` / `SSL_CERT_DIR` are usable; which CAs are trusted |
| `proxy` | The proxy requests go through (passwords are never shown) |
| `api_reachable` | The API answers: a keyless `GET /v1/billing` (free) |
| `api_key` | Where the key comes from and whether the API accepts it (`GET /v1/auth/user`, free); no key is a warning (free tier) |
| `daemon` | Whether the background daemon runs, and is this binary's version and build |
| `mcp_clients` | Each detected AI client: configured or not, and the issues `configure-mcp` would list (a config file it can't parse is named in the fix, since `configure-mcp` won't rewrite it) |

```console
$ keenable doctor

👀  keenable doctor

   ✓  CLI version: keenable …, the latest version
   ✓  API address: https://api.keenable.ai
   ✓  Certificates: Trusting bundled Mozilla roots; OS certificate store (121 certificates)
   ✓  Proxy: None (direct connection)
   ✓  API reachable: https://api.keenable.ai answered in 87 ms
   ✓  API key: Logged in to Example Inc as dev@example.com (key keen_…wxyz from ~/.keenable/config.json)
   ✓  Daemon: Not running; the next search or fetch starts it
   ⚠  MCP clients: Not configured: Cursor
      - Cursor: not configured (keenable configure-mcp --cursor)
      - Fix: Run keenable configure-mcp --cursor

   ⚠  No failures, 1 warning
```

The text goes to stderr. `--json` prints one line on stdout instead: `{"ok": bool, "checks": [{"name", "status", "message", "fix"?}, ...]}`, where `status` is `ok`, `warn` or `fail`, `fix` appears only on a warning or failure, and `mcp_clients` also has `clients: [{"name", "flag", "configured", "issues"}]`. The exit code is 1 when any check failed, else 0 (warnings don't count). `doctor` changes nothing: it writes no config (not even the update-check cache), and neither starts nor stops the daemon. It takes `--api-key` and `KEENABLE_API_KEY` like `status`, and never sends the saved key to another API address. An invalid `KEENABLE_API_URL` is a failed `api_url` check, and the checks that need the API are skipped.

### Use with coding agents: agent skills *(next release)*

The [`skills/`](skills/) folder holds [Agent Skills](https://agentskills.io) that teach coding agents to search and read the web with `keenable search` and `keenable fetch`:

| Skill | What it does |
|---|---|
| `keenable` | Router for any live-web task: picks the skill below, and holds install, login, cost and error rules |
| `keenable-search` | Web search (`keenable search`): current facts, news, versions, prices, error messages, sources, narrowed by site and date |
| `keenable-fetch` | Page reading (`keenable fetch`): a URL the user gives or a search result, as markdown, with `--prompt`, live reads and several URLs per call |
| `keenable-research` | Multi-source research with a cited report: splits the question, searches in parallel, reads and cross-checks sources |
| `keenable-docs-lookup` | Reads current official docs, changelogs and release notes before writing code against a library or API |

Install them with the CLI. The skills are built into the binary, so the installed skills always match the installed CLI:

```bash
keenable setup                                # Which agents have the skills, and whether they are up to date
keenable setup skills                         # Every detected agent, user level (asks first)
keenable setup skills --agent claude-code,codex   # Only these agents
keenable setup skills --project               # Into this project (.claude/skills, .agents/skills, ...)
keenable setup skills --dry-run               # Show what would change
keenable setup skills --remove                # Remove what it installed
keenable setup mcp --all                      # Same as keenable configure-mcp --all
```

Supported agents and where the skills go (`--agent`, user level, `--project`): Claude Code (`claude-code`, `~/.claude/skills`, `.claude/skills`), Codex (`codex`, `~/.agents/skills`, `.agents/skills`), Cursor (`cursor`, `~/.cursor/skills`, `.agents/skills`), Gemini CLI (`gemini`, `~/.gemini/skills`, `.agents/skills`), OpenCode (`opencode`, `~/.config/opencode/skills`, `.agents/skills`), Windsurf (`windsurf`, `~/.codeium/windsurf/skills`, `.windsurf/skills`), Devin (`devin`, `~/.config/devin/skills`, `.devin/skills`) and GitHub Copilot (`copilot`, `~/.copilot/skills`, `.agents/skills`). An absolute `CLAUDE_CONFIG_DIR` moves Claude Code's user folder, and an absolute `XDG_CONFIG_HOME` moves OpenCode's and Devin's, as in those agents, unless `KEENABLE_HOME` is set; `--project` folders stay in the project. Without `--agent` it installs for every agent whose folder exists.

`setup skills` lists every folder before it writes, and asks first. `--yes` or `KEENABLE_YES=1` skips the question; without a terminal and without either, it exits 1. The skills pre-approve only the read-only `keenable search` and `keenable fetch` in Claude Code (`allowed-tools`; the router also `status` and `doctor`), so run inside Claude Code (`CLAUDECODE=1`) only `--yes` on the command line installs them there. A skill folder that `setup skills` did not install (for example from `npx skills add`) is left alone unless you pass `--force`. It never writes or deletes through a link at or inside a skill folder: such a link, or a folder that now resolves elsewhere than where it was installed, is left alone (with `--force`, in a folder it takes over, a link at a skill file path is replaced by the file, never changing its target; a link in a folder it installed must be removed first). A linked skills folder, such as `~/.claude/skills`, is followed, and the plan shows where it leads. Each skill file it owns (writes, or takes over with `--force`) is recorded in `~/.keenable/config.json`, each file it changes is logged in `~/.keenable/changes.jsonl`, and `--remove` deletes exactly those files, edited or not. After `keenable update`, run the same install command again (same `--agent` and `--project`, from the same project folder) to update the skills.

Without the CLI's installer, `npx skills add keenableai/keenable-cli` installs the same skills from this repository.

### MCP setup

```bash
keenable configure-mcp                  # Show client status
keenable configure-mcp --all            # Configure all detected clients
keenable configure-mcp --cursor         # Configure a specific client
keenable configure-mcp --all --yes --verify   # Configure, then check that a search works (next release)
keenable configure-mcp --claude-code --keep-builtin-tools   # Add Keenable, keep WebSearch/WebFetch on (next release)
keenable reset --all                    # Remove Keenable from all clients
```

`configure-mcp` and `reset` ask before they change a client's config. `--yes` skips the question; so does `KEENABLE_YES=1` in the environment (next release). It does not cover `keenable monitors delete`, which only an explicit `--yes` skips. `KEENABLE_YES` applies in a terminal too, so set it only where nobody should be asked. Without a terminal on stdin and without either, `configure-mcp` and `reset` stop with exit code 1 instead of changing your clients' configs; the one exception is `configure-mcp` after you chose "Proceed and don't ask again" at its prompt, which it remembers (`reset` always asks).

*(next release)* Before it changes anything, `configure-mcp` lists each client with the files it writes, and each project `.claude/settings.local.json` (under `~/dev`, `~/projects`, `~/src`, `~/repos`, `~/work`, `~/code` and `~`) whose allow list loses `WebSearch` / `WebFetch`. It prints that list under `--yes` too. Every file it or `reset` changes gets a line in `~/.keenable/changes.jsonl`: the time, command, client, file, and each key added or removed with its previous value (MCP entries by name only, since they can hold your key). `reset` puts back the allow entries `configure-mcp` removed. A file that is gone is skipped with a warning; one that can't be read or parsed makes `reset` exit 1, and the next `reset` retries it. A file `configure-mcp` fails to write (such as `~/.claude/settings.json`) makes it exit 1.

By default, for Claude Code and OpenCode, `configure-mcp` also turns off the built-in search tools (`WebSearch` / `WebFetch`, OpenCode's `websearch`). *(next release)* `--keep-builtin-tools` adds Keenable and leaves them, and every allow list, alone; status mode then shows "Built-in search tools kept on" instead of an issue.

*(next release)* Run inside Claude Code (`CLAUDECODE=1`), a `configure-mcp` or `reset` run that would change Claude Code's own tool permissions needs `--yes` on the command line, or an answer at the prompt. `reset` lists those permission changes before it asks. `KEENABLE_YES` and "don't ask again" don't count for that run, so an agent can't approve changes to its own tools: it has to ask you first.

Supported clients: Claude Code, Cursor, Devin Desktop (`--devin`, writes `~/.config/devin/mcp_config.json`), Windsurf (`--windsurf`, writes the legacy `~/.codeium/windsurf/mcp_config.json`), Codex, OpenCode.

*(next release)* `--verify` runs one search (`"keenable"`, 1 result) against `https://api.keenable.ai`, the API client configs point at, with the key they get (keyless without one), and prints `Verify: search ok (87 ms)`. A failed search prints the error and its fix, and `configure-mcp` exits 1. `keenable configure-mcp --verify` without client flags checks without configuring anything, with the keys the configured clients hold: one search per distinct key, labeled with the clients that send it (`Verify (Cursor): search ok (87 ms)`; keys are never shown), so a revoked key in any client fails the check with the `keenable login` fix. A client whose entry points at another server, or whose config can't be read, fails the check without its key being sent anywhere. With no client configured, it uses the stored key, the one `configure-mcp` would give them.

### Settings

```bash
keenable config                                   # Show all settings
keenable config set default_search_mode realtime  # Mode when --mode isn't given
keenable config set forced_search_mode pro        # Mode for every search, even with --mode (a different --mode warns on stderr)
keenable config get default_search_mode
keenable config unset default_search_mode
keenable config unset skip_setup_confirmation    # Ask again before configure-mcp changes client configs
```

`skip_setup_confirmation` (`true` / `false`, next release) is what "Proceed and don't ask again" at the `configure-mcp` prompt saves.

Settings live in `~/.keenable/config.json`. An unknown key or a value that isn't allowed is a usage error, exit code 2 (next release; 0.6.1 and older exit 1).

### Behind a proxy

The CLI honors `HTTPS_PROXY` / `HTTP_PROXY` / `NO_PROXY`. It trusts its bundled Mozilla roots plus the OS certificate store; when `SSL_CERT_FILE` or `SSL_CERT_DIR` is set, those replace the OS store. A TLS-intercepting proxy works once its CA is in that bundle:

```bash
export HTTPS_PROXY=http://proxy.internal:3128
export SSL_CERT_FILE=/etc/ssl/certs/ca-bundle-with-proxy-ca.pem
keenable search "query"
```

The background daemon (macOS/Linux) exits after 5 minutes idle. It restarts on its own when the proxy or certificate variables change, so there is nothing to do after changing them. Commands run with `--api-key`, `KEENABLE_API_KEY` or `-v` skip the daemon.

An empty `--api-key` value (for example `--api-key "$UNSET_VAR"`) is an error with exit code 1 on `search`, `fetch` and `login`, so a missing key never silently turns into an anonymous request or replaces your saved key. An empty `KEENABLE_API_KEY` is ignored with a warning on stderr.

### Docs from the terminal *(next release)*

```bash
keenable docs                                     # Open the CLI reference in your browser
keenable docs fetch                               # Open the fetch section
keenable docs errors invalid_api_key              # Open one error code's section
keenable docs errors invalid_api_key --print      # Print the URL instead (scripts, agents)
```

`keenable docs` opens the page when stdout is a terminal. With `--print`, or when stdout is piped, it prints only the URL on stdout. Topics: `cli` (the default), `install`, `login`, `mcp`, `search`, `fetch`, `monitors`, `config`, `status`, `session`, `errors`, `exit-codes`, `update`, `proxy`, `api-url`, `api`, `rate-limits`; an unknown topic exits 2 and lists them. An error code this CLI doesn't know still gets a link, with a warning on stderr.

## Updating

The CLI checks for updates automatically (once per hour). To update manually:

```bash
keenable update                                        # Installer-script installs
brew update && brew upgrade keenable-cli               # Homebrew
```

To see whether a newer version exists without installing anything:

```bash
keenable update --check                                # Current and latest version, and how to update
keenable update --check --json                         # The same as one-line JSON (for scripts)
```

`--check` also says how this binary was installed (`installer`, `homebrew` or
`other`) and which command updates it. It exits 0 whether or not an update
exists, and 7 when the latest version can't be fetched from GitHub (with a
hint about `HTTPS_PROXY` / `NO_PROXY` when the connection failed). The JSON
output looks like:

```json
{"current":"0.6.1","latest":"0.7.0","update_available":true,"install_method":"installer","update_command":"keenable update"}
```

What changed in each version: [CHANGELOG.md](CHANGELOG.md).

## Help and feedback

- Docs: [docs.keenable.ai/cli](https://docs.keenable.ai/cli) (`keenable docs [topic]` opens the right page), and `keenable <command> --help`
- Bugs and feature requests: [GitHub issues](https://github.com/keenableai/keenable-cli/issues/new/choose)
- Account, billing or API questions: support@keenable.ai
- Security: see [SECURITY.md](SECURITY.md)
- News and releases: [@KeenableAI on X](https://x.com/KeenableAI)

## Contributing

Issues and pull requests from anyone are welcome, from a typo fix to a new flag.

1. Look for an open issue, or [open one](https://github.com/keenableai/keenable-cli/issues/new/choose) to talk through a bigger change first.
2. Fork the repo, make the change on a branch, and run `cargo test`.
3. Open a pull request. A maintainer reviews it and runs the live-API tests.

Issues labelled [good first issue](https://github.com/keenableai/keenable-cli/issues?q=is%3Aopen+label%3A%22good+first+issue%22) or [help wanted](https://github.com/keenableai/keenable-cli/issues?q=is%3Aopen+label%3A%22help+wanted%22) are ready to pick up. Setup and conventions: [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)


---

# keenableai/select-showcase README
Source: https://github.com/keenableai/select-showcase

# Keenable SELECT showcase

Selected reports made with [Keenable SELECT](https://app.keenable.ai/select/start), each with the
full agent run behind it: every query, every tool result, and the result sets
the run produced.

**Site: https://keenableai.github.io/select-showcase/**

## Layout

- `reports/<slug>/`: one example:
  - `report.html`: the published report.
  - `trajectory.json`: the full agent transcript: user and assistant
    messages, every tool call with its SQL, and tool results.
  - `meta.json`: report title, question, and timestamps.
  - `result_sets/<id>.json`: the result sets of the run, with full rows
    and notes. Stored in Git LFS.
  - `preview.png`: a full-page screenshot of the report.
- `site_assets/`: brand fonts (SIL OFL) and logos for the site pages.
- `scripts/build_site.py`: generates the site into `_site/`.

## Build

```bash
uv sync
uv run python scripts/build_site.py
```

Every push to main runs the same build in CI and deploys `_site/` to
GitHub Pages.


---

# keenableai/keenable-select-antigravity README
Source: https://github.com/keenableai/keenable-select-antigravity

# Keenable SELECT plugin for Antigravity and Gemini CLI

Ask a question of the live web and get a table back. [Keenable SELECT](https://docs.keenable.ai/select)
answers with one SQL query over live search results: the server runs the
searches, reads the pages, extracts the fields the question needs and returns
rows with their sources. You ask in plain language; the agent writes the query.

The plugin connects your agent to the hosted SELECT MCP server and adds a skill
that tells it when a question is worth a SELECT and how to work with the results.
It needs a Keenable account: you sign in once in the browser, and each query is
billed to that account.

## Install

**Antigravity CLI**

```bash
agy plugin install https://github.com/keenableai/keenable-select-antigravity
```

**Antigravity app and IDE**

Clone the repository into your global plugins folder, or into `.agents/plugins/`
of a workspace to enable it for that project only:

```bash
git clone https://github.com/keenableai/keenable-select-antigravity ~/.gemini/config/plugins/keenable-select
```

**Gemini CLI**

```bash
gemini extensions install https://github.com/keenableai/keenable-select-antigravity
```

On first use, authenticate the `keenable-select` server: a browser sign-in to
your Keenable account opens; approve it and the tools appear. No account yet?
Sign up at [app.keenable.ai/signup](https://app.keenable.ai/signup).

**MCP server only**

To connect the tools without the skill, add this to
`~/.gemini/config/mcp_config.json` (Antigravity):

```json
{
  "mcpServers": {
    "keenable-select": {
      "serverUrl": "https://select.keenable.ai/mcp"
    }
  }
}
```

## Tools

| Tool | What it does |
|---|---|
| `select` | Runs one read-only SQL query over live web search results and returns a table and a result set id. Follow-up queries can read that id instead of searching again. |
| `generate_html_report` | Publishes a report built from named result sets as a web page and returns its link. |
| `revoke_html_report` | Takes a published report down. |

## Skill

| Skill | What it does |
|---|---|
| `keenable-select` | When to use SELECT instead of a single search, how to scope the columns, what to tell the user about time and cost, and when to publish a report. |

## Example prompts

```text
Which open-source vector databases come up most in 2026 comparisons? Give me a
table with license, latest version and a source for each.
```

```text
List AI agent startups that announced a seed round in the last 30 days, with
amount, lead investor and source.
```

```text
Compare the pricing of the main LLM observability tools in one table: free
tier, paid entry price, what is metered.
```

## What to expect

- A query takes from seconds to a few minutes: it searches, reads pages and runs
  an LLM over each one.
- Large tables come back as a preview; the full table stays in the result set,
  kept for 30 days.
- Extraction reports what the pages say and does not fact-check them.

## API key instead of sign-in

To use an API key from the [console](https://app.keenable.ai/console) instead of
the browser sign-in:

```json
{
  "mcpServers": {
    "keenable-select": {
      "serverUrl": "https://select.keenable.ai/mcp",
      "headers": {
        "X-API-Key": "keen_<your_key>"
      }
    }
  }
}
```

## Data and security

The plugin talks only to `https://select.keenable.ai/mcp` over HTTPS. Queries,
and the pages they search and read, are processed by Keenable and billed to the
signed-in account, along with an `X-Keenable-Title` header (`antigravity-select`
or `gemini-cli-select`) that identifies the plugin's traffic. Reports are
published only when you ask for one; anyone with a report's link can open it
until it is revoked. The plugin runs no local code or shell commands and reads
no local files. See the [privacy policy](https://keenable.ai/privacy).

## Resources

- [Keenable SELECT documentation](https://docs.keenable.ai/select)
- [Keenable](https://keenable.ai)
- [Support](https://keenable.ai/contact)

## License

MIT


---

# keenableai/keenable-claude-plugin README
Source: https://github.com/keenableai/keenable-claude-plugin

# Keenable plugin for Claude

Keyless web search and clean page extraction for Claude through
[Keenable](https://keenable.ai)'s hosted MCP server, with skills for everyday
web lookups and cited multi-source research.

The plugin lives in [`plugins/keenable`](./plugins/keenable); its
[README](./plugins/keenable/README.md) covers the tools, skills, rate limits and
data handling.

## Install in Claude Code

```
/plugin marketplace add keenableai/keenable-claude-plugin
/plugin install keenable@keenable
```

## Repository layout

| Path | What it is |
|---|---|
| `plugins/keenable/` | The plugin: manifest, `.mcp.json`, skills, logo. |
| `.claude-plugin/marketplace.json` | Lets Claude Code install the plugin from this repo. |
| `.github/`, `.gitleaks.toml`, `scripts/` | Repository CI (secret scanning). Not part of the plugin. |

## License

MIT


---

# keenableai/needle README
Source: https://github.com/keenableai/needle

# NEEDLE

[![CI](https://github.com/keenableai/needle/actions/workflows/ci.yaml/badge.svg)](https://github.com/keenableai/needle/actions/workflows/ci.yaml)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.22095155.svg)](https://doi.org/10.5281/zenodo.22095155)

Search and retrieval benchmarks from [Keenable.ai](https://keenable.ai). A
benchmark is a query set plus a scoring method. Each one is a module under
`needle` with the same two subcommands:

```bash
needle <benchmark> generate ... --out queries.jsonl   # produce query rows (JSONL)
needle <benchmark> run --queries queries.jsonl ...    # evaluate engines on them (JSON report)
```

| Benchmark | Queries | Scoring |
| --- | --- | --- |
| [`news`](#news) | fresh, time-sensitive queries from live RSS + Google Trends | LLM relevance judge → nDCG@5 |
| [`finance`](#finance) | company and financial fact lookups, gold from public registries and SEC filings | answer-recall@K + MRR@K, deterministic (optional LLM backstop) |
| [`scholar`](#scholar) | known-item paper retrieval: by title vs. by a full-text-only detail | recall@K + MRR@K by paper-id match |
| [`legal`](#legal) | known-item caselaw / CFR retrieval | recall@K + MRR@K by citation/docket/URL identity |
| [`agentic_rare`](#agentic_rare) | English rare-word queries sampled from a filtered query stream | LLM relevance judge → nDCG@5 |

Each bench generates gold on demand from public sources; the repo commits
none of it. `agentic_rare` differs: it is a query producer plus a news-style
eval, with no gold of its own.

## Install

Uses [uv](https://docs.astral.sh/uv/): `uv sync`, then `uv run needle ...`
(or `uv tool install --editable .` for a global `needle`).

## Configuration

The CLI loads `.env` from the working directory (copy
[`.env.example`](.env.example)); exported variables take precedence.

| Variable | Purpose |
| --- | --- |
| `OPENROUTER_API_KEY` | all LLM work — query projection (news, finance `filingdoc`, scholar, legal `code`) and judging |
| `EXA_API_KEY`, `SERPER_API_KEY` (`google`), `SEARCHAPI_API_KEY` (`bing`), `BRAVE_API_KEY`, `PARALLEL_API_KEY`, `TAVILY_API_KEY`, `LINKUP_API_KEY`, `PERPLEXITY_API_KEY`, `OCTEN_API_KEY`, `CERAMIC_API_KEY`, `YOU_API_KEY`, `FIRECRAWL_API_KEY`, `TINYFISH_API_KEY`, `KAGI_API_KEY`, `JINA_API_KEY`, `CONTEXT_DEV_API_KEY` (`context`), `DEEPSEEK_API_KEY`, `SELTZ_API_KEY`, `WEBIQ_API_TOKEN` (`webiq`), `ANTHROPIC_API_KEY` (`claude-search`), `OPENAI_API_KEY` (`chatgpt-search`) | one per engine, required when that engine is in `--engines` |
| `KEENABLE_API_KEY` | optional — without it the CLI uses the keyless, rate-limited endpoint |
| `NEEDLE_LLM_MODEL`, `NEEDLE_JUDGE_MODEL` | both default to `openai/gpt-6-luna`; `--llm-model` / `--judge-model` override |

All `run` commands share one interface:

| Flag | Default | Meaning |
| --- | --- | --- |
| `--queries` | (required) | JSONL query rows, typically from `generate` |
| `--out` | `-` | report path; `-` = stdout |
| `--engines` | `keenable,exa` | comma-separated engine list |
| `--num-results` | `5` | top-K fetched and scored per engine |
| `--snippet-chars` | `2000` | uniform cap on per-result evidence text (`0` = no cap), so engines that return more text get no free evidence; also sent as the snippet-length request budget to engines that accept one (keenable, exa, ceramic), clamped to each API's range; jina has no such parameter, so the client clips the fetched page text to this budget before it reaches the report; brave-llmcontext clips its joined snippets the same way |
| `--limit` / `--sample` / `--seed` | `0` / `stratified` / `0` | deterministic sample of N queries |
| `--judge-model` / `--judge-concurrency` | env / `8` | LLM judge knobs |

Each engine has one request in flight at a time (scholar runs with
`--search-concurrency 2`), so latency samples are comparable across engines.
They time successful requests excluding connection warm-up: the requests that
open an engine's first connections in a run are not timed, since they pay
one-time connection setup and, where a bench queries all engines in parallel,
every engine starting at once. Latency therefore shows performance on repeated
requests. A later request that has to open a new connection is
timed and counted in `latency.reconnects`. Per-engine tuning uses env vars: `TAVILY_DEPTH`, `LINKUP_DEPTH`, `NEEDLE_CLAUDE_SEARCH_MODEL`
(default `claude-sonnet-5`), `NEEDLE_CHATGPT_SEARCH_MODEL` (default `gpt-5.5`); the engine
entry fixes Keenable's, Exa's, Parallel's and Perplexity's modes and Brave's
endpoint (`keenable-realtime` = realtime, `exa` = auto,
`exa-instant` = instant, `exa-lite` = lite,
`parallel` = advanced, `parallel-fast` = fast, `parallel-turbo` = turbo,
`perplexity` = the default `web` search type, `perplexity-fast` = `fast`,
`brave` = `/web/search`, `brave-llmcontext` = `/llm/context`). A failed
search scores zero when the engine's side caused it (timeout, server error,
content filter, a rejected query). The mean skips it only when our own
account or plan caused it: HTTP 401, 402, 403, 429, 432 or 433, or a 400 or
API error that names our credits, quota, usage limit, billing or API key.
Clients pace requests to the vendor's rate limit (`min_interval_s`) and retry
a 429 up to 6 times with exponential backoff, holding their concurrency slot
while they wait. The mean also
skips queries whose judging failed. The report lists `search_errors`, split
into `account_errors` and `service_errors`, and `judge_errors`;
`num_scored` counts the queries in the mean.

`claude-search` and `chatgpt-search` go through a model's server-side web
search tool, since neither vendor exposes the search index directly. The
prompt asks the model to search once and reply with a JSON array of every
result it received, in order, with the snippet copied verbatim (up to 500
characters). Rank is the tool's own result order (Claude's
`web_search_tool_result` blocks, ChatGPT's `web_search_call.action.sources`);
the JSON supplies title and snippet for each URL, and JSON rows whose URL is
not among the tool's hits are dropped. If the JSON fails to parse the hits
still count, with title and page age from Claude and bare URLs from ChatGPT.
Claude runs one search per query (`max_uses=1`); ChatGPT runs `gpt-5.5` at
low reasoning with the search tool forced. Output is capped at 32k tokens.
The prompt also tells the model to pass the query to the search tool
verbatim, operators included, so `site:`/`after:`/`before:` reach the
underlying engine as text; `site:` is additionally set as the tool's domain
allow-list.

## news

Turns what trends right now into keyword queries; the bench scores how well
each engine ranks results for them.

```bash
needle news generate --source rss --out queries.jsonl    # or --source trending
needle news run --queries queries.jsonl --limit 20 --out ndcg.json
```

`generate` builds one cohort from two sources. **RSS**: ~124 curated public
feeds, the newest item per feed within a freshness window (1h for most feeds,
168h for papers); when too few survive, the least-stale items fill the gap.
**Google Trends**: the keyless Trends RSS across all 52 US geos, merged,
fuzzy-deduped, capped by traffic. An LLM projects each item into a query and
refuses evergreen content. `query_id` is deterministic from
`(query_text, hour_ts)`. The feed list lives in
[`feeds.default.toml`](src/needle/news/configs/feeds.default.toml)
(override with `--feeds`; honor each publisher's ToS and rate limits).

`run` judges each engine's results as returned — its own title and snippet —
with an LLM relevance judge (Google "Needs Met" 0–4) and scores nDCG@5 with
a redundancy penalty for duplicate URLs. The ideal ranking is the pooled
`ultimate` ordering — the best rating per deduplicated URL across all
engines, oracle-ranked — so `ultimate` scores exactly 1 and queries where
no engine found anything relevant are excluded.
The judge rates results identical across engines once.
`--snippet-chars` keeps judge evidence uniform across engines. `--queries`
also accepts plain text, one query per line.

## finance

Keyword queries about public companies (`"nvidia ceo"`, `"nvidia q1 fiscal
2026 net income"`) with gold answers from Wikidata, GLEIF, and SEC filings.
The score asks whether top-K results *contain the answer*, not whether they
hit one pinned URL.

```bash
needle finance generate --max-companies 100 --per-company 1 --filingdoc-target 40 --out gold.jsonl
needle finance run --queries gold.jsonl --judge --out report.json
```

Three suites (`--suites`): **`finance`** — registry facts per company
(ceo, ceo_since, ceo_company, founded_year, hq_country, website, employees,
lei, ticker), each asked as a keyword query and, where a template exists, as
a natural-language variant (bucket `finance_nl`); **`filings`** —
single-quarter 10-Q facts (default net income, operating income,
diluted EPS; `--fields` can add revenue) from SEC XBRL, stratified by
market cap; **`filingdoc`** —
known-item filing retrieval, gold = the accession number. ~50% of
`filings`/`filingdoc` queries carry operator syntax (`"quoted"`, `site:`,
`after:`/`before:`), tagged in `query_origin.syntax`.

Registry gold skips deprecated and ended Wikidata statements and prefers
preferred rank; a CEO without preferred rank needs a start date, and every
listed founding year counts.

A deterministic matcher scores each field: nickname-tolerant person names,
a 0.1% band for money, or the source's own rounding when it gives at least
three significant digits and a scale word (`$28.9 million` for $28.857M),
15% for employee counts, country aliases,
registrable-domain match for websites, and required cue words for
low-entropy fields so a stray number cannot score. Money also matches a
bare table figure in thousands or millions (`801` for $801M, `185,808` for
$185.8M) and a parenthesized loss (`(458)`, `$(3.98)`, `$(0.07)`); a year or a
percentage never counts. `--judge` adds an LLM backstop for non-money
fields, consulted only for rejected results ranked ahead of the first
deterministic hit — it can upgrade a miss but never revoke a hit. The report
breaks down by field, suite, syntax, cap tier, and freshness, and splits
misses into system-specific vs universal. Snippet-only checks give a lower
bound, the same for every engine.

## scholar

Known-item paper retrieval. Each paper yields four queries: **`title`**
(degraded title, answerable from metadata), **`body`** (a keyword query on a
full-text-only detail, machine-verified absent from title and abstract),
**`clue`** (the same kind of full-text facts phrased as a natural-language
question), and **`tot`** (a tip-of-the-tongue description: hedged,
half-remembered, with names and exact values banned and machine-verified
absent). The gaps between buckets are the goal: title vs body isolates
full-text indexing, body vs clue isolates keyword-vs-prose handling, and tot
isolates semantic retrieval. A paper stays only if all requested buckets
pass, so buckets remain comparable; `--buckets` selects a subset.

```bash
needle scholar generate --age-buckets 7d,30d,1y --per-cell 10 --out gold.jsonl
needle scholar run --queries gold.jsonl --num-results 10 --search-concurrency 2 --out report.json
```

Gold comes from two suites (`--suites`): `arxiv` and `europepmc`, paired
and balanced over `(domain × age)` cells. Scoring is deterministic: the scorer scans result
URLs and snippets for arXiv ids, DOIs, and PMIDs; a query is a hit when an
id matches the gold paper. The report separates per-bucket recall
(`by_bucket`) and splits misses into system-specific vs universal. Pages
with no inline identifier cannot match, so recall is a lower bound, the
same for every engine.

## legal

Known-item legal retrieval; gold is a document identity from the citation
graph, so it needs no expert annotation. ~50% of queries carry operator
syntax.

```bash
needle legal generate --per-court 4 --per-title 4 --out legal.jsonl
needle legal run --queries legal.jsonl --out legal.json
```

Two suites (`--suites`): **`caselaw`** — recent published opinions from the
CourtListener API across 14 federal courts, one caption-style query per case
(gold: reporter citations, docket + party tokens, cluster id); each court
searches `--months-per-court` (default 3) random months of the last
`--months-back` (18), one request each, to stay under the token's 50
searches/hour; **`code`** —
eCFR sections; an LLM projects each into a query about the section's
substance with one verbatim quoted span, and the bench rejects it if it
leaks the citation (gold: the `title CFR section` citation). `run` scans
result URLs and snippets for reporter citations, docket numbers (scored only
next to a gold party token; `2025-1075`, `25-01075`, and `25-1075P` all read
as `25-1075`), CourtListener/Justia URLs, CFR citations, and CFR section URLs
on Cornell, eCFR, GovInfo, FDA, and FindLaw; it breaks down by suite, syntax,
and court.

## agentic_rare

A query producer plus a news-style eval for English rare-word queries.

```bash
uv run python scripts/agentic_rare_filter.py --out rare_entity.parquet   # refresh the filtered artifact
needle agentic_rare generate --limit 100 --out queries.jsonl
needle agentic_rare run --limit 100 --out report.json
```

`scripts/agentic_rare_filter.py` reads a query stream
(`agentic/queries.parquet` on the HF dataset) and keeps queries with at
least one rare word: a word that BERT WordPiece splits into ≥5 subwords or
maps to `[UNK]`. It drops too-short, too-long, URL-like, and non-Latin
queries, plus VINs, hex hashes, and crypto addresses. fastText language ID
gates language: it rejects confident non-English, accepts confident
English, and otherwise requires that most non-rare words are common English
(wordfreq). An n-gram cap (3-grams, max 2 each) dedups near-copies. Each
kept row carries `length_bucket` (short/medium/long by word count) and its
hard words with their subword splits.

`generate` and `run` sample the filtered artifact
(`agentic/rare_entity.parquet`), stratified by `length_bucket`; `run`
scores exactly like news (LLM relevance judge, nDCG@5). `--queries` reads a
local file instead of the HF artifact; `run --queries-out` also saves the
sampled query rows.

## Shared infrastructure

`needle.shared.search` — a `SearchClient` protocol (errors-as-data
`async search(query, *, num_results) -> (results, error)`) with clients for
every engine above. The client parses out Google-style operators (`site:`,
`after:`, `before:`) and translates each to the engine's best native
mechanism; it drops unsupported ones rather than send them as literal
tokens. To add an engine: subclass `HttpSearchClient`, map its response to
`SearchResult`, add an `EngineSpec` to `ENGINES` in
[`factory.py`](src/needle/shared/search/factory.py), and set the key env
var — reports and the dashboard pick it up automatically.

Pipelines are pure (inputs + clients in, rows/reports out), so a notebook or
scheduler can also drive them: the ranking harness is
`needle.shared.rankeval.run_ndcg`, the recall scorer
`needle.finance.score.run_answers`.

Every bench report carries a synthetic `ultimate` engine: the pooled results
of all engines per query, oracle-ranked — by judge rating on the judged
benches, gold item first on the known-item benches. It is the nDCG ideal
ranking on the judged benches and the score ceiling for any single engine;
the overlap and uniqueness stats exclude it.

## Continuous benchmarks

[`bench.yaml`](.github/workflows/bench.yaml) runs against all registered
engines: news hourly (`--limit 20`); twice daily with fresh gold — finance
00:17/12:17 UTC (`--limit 120 --judge`), agentic_rare 03:17/15:17
(`--limit 100`), scholar 06:17/18:17 (`--per-cell 7`), legal 09:17/21:17. Gold lives on `gh-pages` between runs;
a manual dispatch runs only the benches it selects; a daily bench also runs
at any scheduled hour when its gold file is missing. Each bench is its own job and publishes its
own run, so a slow daily bench never delays the hourly news result. Each
run appends summary rows
(`history.jsonl`), engine-pair URL overlap (`overlap.jsonl`), and per-engine
unique-URL counts (`uniqueness.jsonl`) to `gh-pages`, and rewrites
`independence.json` with their all-runs and last-7-days totals; the dashboard at
<https://keenableai.github.io/needle/> renders `history.jsonl` and
`independence.json`. Raw per-query latency samples (`lat_ms`) stay in
`history.jsonl` for 7 days only; older `overlap.jsonl` and
`uniqueness.jsonl` rows merge into one row per day. Each run also
archives full artifacts to the HF dataset
[`keenable-ai/needle-results`](https://huggingface.co/datasets/keenable-ai/needle-results)
(a slim `<bench>.json` per run plus `<bench>/<engine>.json` with each
engine's per-query results)
and refreshes `daily_queries.jsonl` at the dataset root: a rolling window of
the queries evaluated by runs from the last 24 hours
(`scripts/daily_queries.py`; `backfill` rebuilds it from the archive). The
workflow needs repo secrets `OPENROUTER_API_KEY`, `HF_TOKEN`, `COURTLISTENER_API_TOKEN`, and the
per-engine keys.

The deployed site also serves the results page at
<https://keenableai.github.io/needle/results/> with `results.csv`,
`results.json`, `results.md` and `results.pdf`, rebuilt on every deploy,
plus a `sitemap.xml` that lists the dashboard and the results page.
[`snapshot.yaml`](.github/workflows/snapshot.yaml) runs on the 1st of each
month and saves the month before as it stood at its end (the 7-day mean to
its last day) under `history/` on `gh-pages`:
`needle-results-YYYY-MM.{csv,json,md}` and
`needle-overall-YYYY-MM.{webp,png}`. It renders the gh-pages state from
just before the next month's first run with the browser clock set to the
month's end, and it never overwrites a month that already exists. The
results page lists the months in its History section; add a month's blog
post to [`dashboard/history_posts.json`](dashboard/history_posts.json) as
`{"YYYY-MM": "https://..."}`.

## Development

```bash
uv sync
uv run pytest   # deterministic, no network
```

## Citation

```bibtex
@misc{needle2026,
  author = {Styskin, Andrey and Petri, Matthias and Gusev, Ilya},
  title  = {{NEEDLE}: A Live Open-Source Search Benchmark for {AI} Agents},
  year   = {2026},
  url    = {https://keenableai.github.io/needle/},
  note   = {Contact: andrey@keenable.ai, matthias@keenable.ai, ilya.gusev@keenable.ai}
}
```

## License

Code: MIT — see [LICENSE](LICENSE). Benchmark results data (the dashboard
data, the results page files, the monthly snapshots and the
[`keenable-ai/needle-results`](https://huggingface.co/datasets/keenable-ai/needle-results)
dataset): [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).


---

# keenableai/keenable-s2s README
Source: https://github.com/keenableai/keenable-s2s

<div align="center">
  <div>&nbsp;</div>
  <img src="https://raw.githubusercontent.com/huggingface/speech-to-speech/main/logo.png" width="600"/>

# Speech To Speech: Build voice agents with open-source models

[![PyPI](https://img.shields.io/pypi/v/speech-to-speech)](https://pypi.org/project/speech-to-speech/)
[![Python](https://img.shields.io/pypi/pyversions/speech-to-speech)](https://pypi.org/project/speech-to-speech/)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue)](./LICENSE)

</div>

A low-latency, fully modular voice-agent pipeline: **VAD -> STT -> LLM -> TTS**, exposed through an **OpenAI Realtime-compatible WebSocket API**. Every component is swappable. The LLM slot speaks OpenAI-compatible protocols, so you can point it at a hosted provider, at [HF Inference Providers](https://huggingface.co/inference-providers), or at a vLLM or llama.cpp server on your own hardware for a fully local, fully open stack.

This pipeline runs in production as the conversation backend for thousands of [Reachy Mini](https://huggingface.co/blog/reachy-mini) robots.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/endpoint-swap-dark.gif">
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/endpoint-swap-light.gif">
    <img src="./docs/assets/endpoint-swap-light.gif" alt="Switching an OpenAI Realtime client endpoint from hosted OpenAI to a self-hosted speech-to-speech server" width="640">
  </picture>
</p>

## Quickstart

```bash
pip install speech-to-speech
export OPENAI_API_KEY=...
speech-to-speech
```

This starts an OpenAI Realtime-compatible server at `ws://localhost:8765/v1/realtime` using Parakeet TDT for local STT, an OpenAI-compatible LLM, and Qwen3-TTS for local speech output.

From a source checkout, talk to it from a second terminal:

```bash
python scripts/listen_and_play_realtime.py --host 127.0.0.1 --port 8765
```

Prefer to keep the LLM on your own machine? Serve Gemma 4 with llama.cpp:

```bash
llama-server -hf ggml-org/gemma-4-E4B-it-GGUF -np 2 -c 65536 -fa on --swa-full
```

Then point the OpenAI-compatible LLM backend at it:

```bash
speech-to-speech \
    --model_name "ggml-org/gemma-4-E4B-it-GGUF" \
    --responses_api_base_url "http://127.0.0.1:8080/v1" \
    --responses_api_api_key ""
```

Any OpenAI Realtime-compatible client can connect. See [Realtime API](#realtime-api) for the protocol and [LLM backends](#llm-backends) for provider and local-server options.

## Index

* [How it works](#how-it-works)
* [Installation](#installation)
* [Supported components](#supported-components)
* [Run modes](#run-modes)
* [Realtime API](#realtime-api)
* [LLM backends](#llm-backends)
* [Multi-language support](#multi-language-support)
* [Pocket TTS](#pocket-tts)
* [CLI reference](#cli-reference)
* [Contributing](#contributing)
* [Citations](#citations)

## How it works

The pipeline is a cascade of four components, each running in its own thread and connected by queues:

1. **Voice Activity Detection (VAD)**: [Silero VAD v5](https://github.com/snakers4/silero-vad) detects speech boundaries and turn-taking.
2. **Speech to Text (STT)**: transcribes the user's turn, with optional live partial transcripts.
3. **Language Model (LLM)**: generates the response, streaming text and tool calls.
4. **Text to Speech (TTS)**: synthesizes audio and streams it back to the client.

Every stage has multiple interchangeable backends, selected via CLI flags. The code is designed for easy modification, with a focus on models available through Transformers and the Hugging Face Hub.

## Installation

Requires Python 3.10+.

```bash
pip install speech-to-speech
```

The default install covers the standard realtime path:

- Parakeet TDT for STT
- OpenAI-compatible API for the language model
- Qwen3-TTS for speech output, using the GGML backend by default on non-macOS platforms and `mlx-audio` on Apple Silicon
- local audio and realtime server modes

macOS and non-macOS dependencies are resolved automatically via platform markers in `pyproject.toml`.

### CUDA Note for Qwen3-TTS

On Linux, the Qwen3-TTS GGML backend comes from `faster-qwen3-tts[ggml]`. Its default `qwentts-cpp-python` wheel on PyPI targets CUDA 12.8. If your machine does not have the CUDA 12 runtime that wheel expects, install the matching wheel from the Hugging Face wheelhouse before installing `speech-to-speech`:

```bash
# CUDA 13.x
pip install "qwentts-cpp-python==0.3.0+cu130" \
  -f https://huggingface.co/datasets/andito/qwentts-cpp-python-wheels/tree/main/whl/cu130

# CUDA 12.4
pip install "qwentts-cpp-python==0.3.0+cu124" \
  -f https://huggingface.co/datasets/andito/qwentts-cpp-python-wheels/tree/main/whl/cu124

# CPU-only fallback
pip install "qwentts-cpp-python==0.3.0+cpu" \
  -f https://huggingface.co/datasets/andito/qwentts-cpp-python-wheels/tree/main/whl/cpu

pip install speech-to-speech
```

To use the previous CUDA-graphs implementation instead of GGML, pass `--qwen3_tts_backend torch`.

### Optional Backends

Extra backends are installed with pip extras:

```bash
pip install "speech-to-speech[kokoro]"          # Kokoro-82M TTS on non-macOS
pip install "speech-to-speech[pocket]"          # Pocket TTS
pip install "speech-to-speech[chattts]"         # ChatTTS
pip install "speech-to-speech[facebook-mms]"    # MMS TTS
pip install "speech-to-speech[faster-whisper]"  # Faster Whisper STT
pip install "speech-to-speech[whisper-mlx]"     # Lightning Whisper MLX STT on macOS
pip install "speech-to-speech[paraformer]"      # Paraformer STT through FunASR
pip install "speech-to-speech[mlx-lm]"          # mlx-vlm support for vision models on macOS
```

Deprecated implementations, including MeloTTS, live in [`archive/`](./archive) and are no longer wired into the CLI.

**Note on DeepFilterNet:** DeepFilterNet, used for optional audio enhancement in VAD, requires `numpy<2` and conflicts with Pocket TTS, which requires `numpy>=2`. Install it manually only in environments where you are not using Pocket TTS.

### From Source

```bash
git clone https://github.com/huggingface/speech-to-speech.git
cd speech-to-speech
uv sync
```

This installs the package in editable mode and makes the `speech-to-speech` CLI available.

## Supported Components

| Component | Backend | Platforms | Install |
|---|---|---|---|
| VAD | [Silero VAD v5](https://github.com/snakers4/silero-vad) | all | built-in |
| STT | [Parakeet TDT](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3) (default) | CUDA / CPU through nano-parakeet, Apple Silicon through MLX | built-in |
| STT | [Whisper](https://huggingface.co/docs/transformers/en/model_doc/whisper) through Transformers | CUDA / CPU | built-in |
| STT | [Faster Whisper](https://github.com/SYSTRAN/faster-whisper) | CUDA / CPU | `faster-whisper` |
| STT | [Lightning Whisper MLX](https://github.com/mustafaaljadery/lightning-whisper-mlx) | Apple Silicon | `whisper-mlx` |
| STT | [MLX Audio Whisper](https://github.com/huggingface/mlx-audio) | Apple Silicon | built-in on macOS |
| STT | [Paraformer](https://github.com/modelscope/FunASR) | CUDA / CPU | `paraformer` |
| LLM | OpenAI-compatible API (`responses-api`, `chat-completions`) | hosted providers or self-hosted servers | built-in |
| LLM | [Transformers](https://huggingface.co/models?pipeline_tag=text-generation&sort=trending) | CUDA / CPU | built-in |
| LLM | [mlx-lm](https://github.com/ml-explore/mlx-lm) | Apple Silicon | built-in on macOS |
| TTS | [Qwen3-TTS](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice) (default) | GGML / CUDA on Linux, mlx-audio on macOS | built-in |
| TTS | [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) | CUDA / CPU, Apple Silicon | `kokoro` on non-macOS; built-in on macOS |
| TTS | [Pocket TTS](https://github.com/kyutai-labs/pocket-tts) | CPU / CUDA | `pocket` |
| TTS | [ChatTTS](https://github.com/2noise/ChatTTS) | CUDA / CPU | `chattts` |
| TTS | [MMS TTS](https://huggingface.co/docs/transformers/model_doc/mms) | CUDA / CPU | `facebook-mms` |

Select implementations with `--stt`, `--llm_backend`, and `--tts`. Run `speech-to-speech -h` for exact values and backend-specific flags.

## Run Modes

| Mode | Transport | Use it when |
|---|---|---|
| `realtime` (default) | WebSocket, OpenAI Realtime protocol at `/v1/realtime` | You are building an app or device against a standard voice API. |
| `local` | Your machine's microphone and speakers | You want to talk to the pipeline directly, no client needed. |
| `websocket` | Raw PCM over WebSocket | You want a minimal custom client without the Realtime protocol. |
| `socket` | Raw PCM over TCP | Models run on a remote server, with a simple microphone/playback client. |

### Realtime Server

```bash
export OPENAI_API_KEY=...
speech-to-speech
```

This is equivalent to:

```bash
speech-to-speech \
    --thresh 0.6 \
    --stt parakeet-tdt \
    --llm_backend responses-api \
    --tts qwen3 \
    --qwen3_tts_model_name Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice \
    --qwen3_tts_speaker Aiden \
    --qwen3_tts_language auto \
    --qwen3_tts_backend ggml \
    --qwen3_tts_non_streaming_mode True \
    --qwen3_tts_mlx_quantization 6bit \
    --model_name gpt-5.4-mini \
    --chat_size 30 \
    --responses_api_stream \
    --enable_live_transcription \
    --mode realtime
```

The default model is `gpt-5.4-mini` through the OpenAI Responses API. Override it with `--model_name`, and set `--responses_api_base_url` for another OpenAI-compatible provider or server.

### Local Mac

```bash
speech-to-speech --local_mac_optimal_settings
```

Optionally with a specific LLM:

```bash
speech-to-speech \
    --local_mac_optimal_settings \
    --model_name mlx-community/Qwen3-4B-Instruct-2507-bf16
```

This setting:

- Adds `--device mps` to use MPS for all models.
- Sets Parakeet TDT for STT.
- Sets MLX LM as the LLM backend.
- Sets Qwen3-TTS for TTS, using `mlx-audio` with the `6bit` MLX variant by default.
- Sets `--mode local`.

`--tts pocket` and `--tts kokoro` are also valid on macOS.

To compare the MLX quantization variants locally:

```bash
python scripts/benchmark_tts.py \
    --handlers qwen3 \
    --iterations 3 \
    --qwen3_mlx_quantizations bf16 4bit 6bit 8bit
```

### WebSocket

1. Run the pipeline in WebSocket mode:

   ```bash
   speech-to-speech --mode websocket --ws_host 0.0.0.0 --ws_port 8765
   ```

2. Connect from your client at `ws://<server-ip>:8765`. Send raw audio bytes as 16 kHz, int16, mono PCM and receive generated audio bytes back.

### TCP Socket

TCP socket mode is intentionally minimal. It streams raw PCM audio, but does not provide the full Realtime API feature set, including interruption handling, live transcript events, or tool-call events.

1. Run the pipeline on the server:

   ```bash
   speech-to-speech --mode socket --recv_host 0.0.0.0 --send_host 0.0.0.0
   ```

2. Run the client locally to handle microphone input and playback:

   ```bash
   python scripts/listen_and_play.py --host <IP address of your server>
   ```

### Docker

Install the [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html), then:

```bash
docker compose up
```

The compose file starts a llama.cpp server with Gemma 4, starts the TCP socket server, and exposes ports `8080`, `12345`, and `12346`.

## Realtime API

Realtime mode streams audio over a WebSocket using the OpenAI Realtime protocol, with live transcription and low-latency turn-taking. The server exposes `/v1/realtime`, and any OpenAI Realtime-compatible client can connect:

```python
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:8765/v1",
    websocket_base_url="ws://localhost:8765/v1",
    api_key="not-needed",
)

with client.realtime.connect(model="local") as conn:
    conn.send(
        {
            "type": "session.update",
            "session": {
                "type": "realtime",
                "instructions": "You are a helpful assistant.",
                "audio": {
                    "input": {
                        "turn_detection": {
                            "type": "server_vad",
                            "interrupt_response": True,
                        }
                    }
                },
            },
        }
    )

    for event in conn:
        print(event.type)
```

The server implements the core Realtime event set: `input_audio_buffer.append`, `session.update`, `conversation.item.create`, `response.create`, and `response.cancel` inbound; speech start/stop, streaming transcription, audio deltas, tool calls, and `response.done` outbound. The full event reference, architecture, and design details live in the [Realtime Engine README](./src/speech_to_speech/api/openai_realtime/README.md).

## LLM Backends

The LLM is the most compute-intensive and highest-latency component in the pipeline. A single forward pass through a large model can dominate end-to-end response time, so choosing the right backend for your hardware and latency budget matters. The pipeline supports:

- **Local inference**: `transformers` on CUDA / CPU and `mlx-lm` on Apple Silicon.
- **Self-hosted servers**: `responses-api` and `chat-completions` can point at a local [vLLM](https://github.com/vllm-project/vllm) or [llama.cpp](https://github.com/ggerganov/llama.cpp) server.
- **Provider APIs**: the same backends work with OpenAI, [HF Inference Providers](https://huggingface.co/inference-providers), [OpenRouter](https://openrouter.ai), and other OpenAI-compatible providers.

Two API backends are available, sharing the same `--responses_api_*` connection flags:

- `--llm_backend responses-api` (default) targets `/v1/responses`.
- `--llm_backend chat-completions` targets `/v1/chat/completions`.

The examples below pair Parakeet TDT for local STT and Qwen3-TTS for local TTS with different LLM backends.

### Responses API Backend

Works with any provider or server that implements the OpenAI Responses API. Point `--responses_api_base_url` at the endpoint and set `--model_name` accordingly:

| Provider / server | `--responses_api_base_url` | `--responses_api_api_key` |
|---|---|---|
| OpenAI | omit, uses OpenAI default | `$OPENAI_API_KEY` |
| HF Inference Providers | `https://router.huggingface.co/v1` | `$HF_TOKEN` |
| OpenRouter | `https://openrouter.ai/api/v1` | `$OPENROUTER_API_KEY` |
| vLLM | `http://localhost:8000/v1` | omit or any string |
| llama.cpp | `http://127.0.0.1:8080/v1` | empty string |

```bash
# OpenAI
speech-to-speech \
    --mode local \
    --stt parakeet-tdt \
    --llm_backend responses-api \
    --tts qwen3 \
    --qwen3_tts_mlx_quantization 6bit \
    --model_name "gpt-4o-mini" \
    --responses_api_api_key "$OPENAI_API_KEY" \
    --responses_api_stream \
    --enable_live_transcription
```

```bash
# HF Inference Providers: Qwen3.5-9B via Together
speech-to-speech \
    --mode local \
    --stt parakeet-tdt \
    --llm_backend responses-api \
    --tts qwen3 \
    --qwen3_tts_mlx_quantization 6bit \
    --model_name "Qwen/Qwen3.5-9B:together" \
    --responses_api_base_url "https://router.huggingface.co/v1" \
    --responses_api_api_key "$HF_TOKEN" \
    --responses_api_stream \
    --enable_live_transcription
```

```bash
# HF Inference Providers: GPT-oss-20B via Groq
speech-to-speech \
    --stt parakeet-tdt \
    --llm_backend responses-api \
    --tts qwen3 \
    --qwen3_tts_mlx_quantization 6bit \
    --model_name "openai/gpt-oss-20b:groq" \
    --responses_api_base_url "https://router.huggingface.co/v1" \
    --responses_api_api_key "$HF_TOKEN" \
    --responses_api_stream \
    --enable_live_transcription
```

### Chat Completions Backend

Identical configuration to `responses-api`, reusing the same `--responses_api_*` connection flags, but talks to `/v1/chat/completions` instead of `/v1/responses`. Prefer it when:

- the provider ignores `chat_template_kwargs.enable_thinking` on the Responses path and needs a `reasoning_effort` knob to suppress reasoning, or
- the server's Responses streaming tool-call path is unreliable, while its Chat Completions tool-call streaming is solid. This is useful for some vLLM builds; see [#312](https://github.com/huggingface/speech-to-speech/issues/312).

Add `--responses_api_reasoning_effort none` to disable reasoning on providers where the chat-template flag has no effect:

```bash
# vLLM serving a Qwen model with tool calling
speech-to-speech \
    --mode realtime \
    --stt parakeet-tdt \
    --llm_backend chat-completions \
    --tts qwen3 \
    --model_name "Qwen/Qwen3-4B-Instruct-2507" \
    --responses_api_base_url "http://localhost:8000/v1" \
    --responses_api_stream
```

```bash
# Gemma 4 31B via the HF router on Cerebras, with reasoning disabled for low voice latency
speech-to-speech \
    --mode realtime \
    --stt parakeet-tdt \
    --llm_backend chat-completions \
    --tts qwen3 \
    --model_name "google/gemma-4-31B-it:cerebras" \
    --responses_api_base_url "https://router.huggingface.co/v1" \
    --responses_api_api_key "$HF_TOKEN" \
    --responses_api_reasoning_effort none \
    --responses_api_stream
```

### Live web search with Keenable

The OpenAI-compatible backends (`chat-completions` and `responses-api`) can give the
assistant native access to the live web via [Keenable](https://docs.keenable.ai): the
server advertises `web_search` and `fetch_page` tools to the model and executes them
*inside the pipeline*, feeding results back to the model in the same turn. Clients need
no tool handling — ask about news, weather, sports or prices and the spoken answer is
grounded in a fresh search. Fast inference (e.g. Cerebras) is what makes the extra LLM
round-trip per search comfortable in a voice loop.

```bash
# The Cerebras voice stack, now with live web answers
export KEENABLE_API_KEY="keen_..."   # optional: keyless free tier works too
speech-to-speech \
    --mode realtime \
    --stt parakeet-tdt \
    --llm_backend chat-completions \
    --tts qwen3 \
    --model_name "google/gemma-4-31B-it:cerebras" \
    --responses_api_base_url "https://router.huggingface.co/v1" \
    --responses_api_api_key "$HF_TOKEN" \
    --responses_api_reasoning_effort none \
    --responses_api_stream \
    --keenable_web_search
```

Flags: `--keenable_web_search` enables the tools, `--keenable_api_key` (or the
`KEENABLE_API_KEY` env var) authenticates for higher rate limits, and
`--tool_call_max_rounds` bounds search→answer rounds per turn (default 3, the last
round always forces a spoken answer). A client-registered tool with the same name
takes precedence, so existing clients that implement their own `web_search` keep
working unchanged.

### Fully Local

Run the LLM in a separate llama.cpp process for the lowest-friction fully local setup, as shown in the [Reachy Mini local conversation guide](https://huggingface.co/blog/local-reachy-mini-conversation):

```bash
# Terminal 1: llama.cpp serving Gemma 4
llama-server -hf ggml-org/gemma-4-E4B-it-GGUF -np 2 -c 65536 -fa on --swa-full
```

```bash
# Terminal 2: speech-to-speech using that local LLM server
speech-to-speech \
    --mode realtime \
    --stt parakeet-tdt \
    --llm_backend responses-api \
    --tts qwen3 \
    --model_name "ggml-org/gemma-4-E4B-it-GGUF" \
    --responses_api_base_url "http://127.0.0.1:8080/v1" \
    --responses_api_api_key "" \
    --responses_api_stream \
    --enable_live_transcription
```

You can use `--mode local` instead of `--mode realtime` when you want to talk through the machine running the server directly. In-process local backends are still available with `--llm_backend mlx-lm` on Apple Silicon or `--llm_backend transformers` on CUDA / CPU.

## Multi-Language Support

Language coverage depends on the STT and TTS backends you pick, not on the pipeline itself:

| Component | Backend | Languages |
|---|---|---|
| STT | Parakeet TDT (default) | 25 European languages |
| STT | Whisper / Whisper MLX / Faster Whisper | Broad multilingual coverage, depending on the selected Whisper checkpoint |
| STT | Paraformer | Depends on the selected FunASR checkpoint; the default is Chinese-oriented |
| TTS | Qwen3-TTS (default) | Multilingual, with `--qwen3_tts_language auto` by default |
| TTS | Kokoro | Multiple language/voice mappings, depending on backend availability |
| TTS | ChatTTS | English and Chinese |
| TTS | MMS TTS | Broad multilingual coverage through MMS checkpoints |

Make sure the STT, LLM, and TTS you pair all cover your target language(s). Two usage patterns:

- **Single language**: set `--language` to the target language code. The default is `en`.
- **Language switching**: set `--language auto`. The STT detects the language of each spoken prompt and forwards it to the LLM. Optionally add `--enable_lang_prompt` to append a "Please reply to my message in ..." instruction. It defaults to `False`; large LLMs usually infer the language from context, but the explicit instruction can help smaller models.

Automatic language detection:

```bash
speech-to-speech \
    --stt parakeet-tdt \
    --language auto \
    --llm_backend mlx-lm \
    --model_name "mlx-community/Qwen3-4B-Instruct-2507-bf16"
```

A single non-English language, Chinese in this example:

```bash
speech-to-speech \
    --stt whisper-mlx \
    --stt_model_name large-v3 \
    --language zh \
    --llm_backend mlx-lm \
    --model_name mlx-community/Qwen3-4B-Instruct-2507-bf16
```

Both commands also work on top of `--local_mac_optimal_settings`; explicit `--stt` flags override the defaults it sets.

## Pocket TTS

Pocket TTS from Kyutai Labs provides streaming TTS with voice cloning:

```bash
speech-to-speech \
    --tts pocket \
    --pocket_tts_voice jean \
    --pocket_tts_device cpu
```

Available voice presets: `alba`, `marius`, `javert`, `jean`, `fantine`, `cosette`, `eponine`, `azelma`. Custom voice files and Hugging Face paths also work.

## CLI Reference

References for all CLI arguments live in the [arguments classes](./src/speech_to_speech/arguments_classes) and in `speech-to-speech -h`.

### Module-Level Parameters

See [ModuleArguments](./src/speech_to_speech/arguments_classes/module_arguments.py). It allows setting:

- a common `--device`, if every part should run on the same device
- `--mode`: `realtime` (default), `local`, `socket`, or `websocket`
- STT implementation (`--stt`)
- LLM backend (`--llm_backend`: `transformers`, `mlx-lm`, `responses-api`, or `chat-completions`)
- TTS implementation (`--tts`)
- logging level
- realtime pipeline pool size (`--num_pipelines`)

### VAD Parameters

See [VADHandlerArguments](./src/speech_to_speech/arguments_classes/vad_arguments.py). Notable options:

- `--thresh`: threshold value to trigger voice activity detection.
- `--min_speech_ms`: minimum duration of detected voice activity to be considered speech.
- `--min_speech_continuation_ms`: sustain-bar hysteresis threshold for speech that continues a reopenable soft-ended, uncommitted turn within the reopen window. The default and recommended pairing is `--min_speech_ms 384 --min_speech_continuation_ms 192`.
- `--min_silence_ms`: minimum length of silence intervals for segmenting speech. Default is 64 ms.
- `--short_segment_merge_ms`: optional merge window for stitching adjacent VAD segments that are each shorter than `--min_speech_ms`.
- `--unanswered_reopen_ms`: sanity cap on how long a soft-ended speculative turn that has not yet received any assistant output stays reopenable.

### STT, LLM, and TTS Parameters

`model_name`, `torch_dtype`, and `device` are exposed for each STT, LLM, and TTS implementation. STT and TTS parameters use the handler prefix, for example `--stt_model_name` or `--qwen3_tts_device`. LLM model selection and chat settings are shared across backends via unprefixed flags, for example `--model_name` and `--chat_size`; backend-specific flags use the `responses_api_` prefix for the `responses-api` and `chat-completions` backends and the `llm_` prefix for local backends.

For example:

```bash
# Local transformers/mlx-lm backend
--model_name google/gemma-2b-it

# OpenAI-compatible backend
--llm_backend responses-api --model_name deepseek-chat --responses_api_base_url https://api.deepseek.com
```

### Generation Parameters

Other generation parameters can be set using the handler prefix plus `_gen_`, for example `--stt_gen_max_new_tokens 128` or `--llm_gen_temperature 0.7`. Parameters not yet exposed can be added to the relevant arguments class.

## Contributing

Issues and PRs are welcome. Good starting points are the [open issues](https://github.com/huggingface/speech-to-speech/issues). For larger changes, open an issue first to discuss the approach.

For local development:

```bash
uv sync
pytest
ruff check
```

## Citations

If you use this pipeline, please also cite the component models you run. The defaults are:

### Silero VAD

```bibtex
@misc{SileroVAD,
  author = {Silero Team},
  title = {Silero VAD: pre-trained enterprise-grade Voice Activity Detector (VAD), Number Detector and Language Classifier},
  year = {2021},
  publisher = {GitHub},
  journal = {GitHub repository},
  howpublished = {\url{https://github.com/snakers4/silero-vad}},
  email = {hello@silero.ai}
}
```

### Parakeet TDT

```bibtex
@misc{parakeet-tdt,
  author = {NVIDIA},
  title = {Parakeet TDT 0.6B v3},
  publisher = {Hugging Face},
  howpublished = {\url{https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3}}
}
```

### Qwen3-TTS

```bibtex
@misc{qwen3-tts,
  author = {Qwen Team},
  title = {Qwen3-TTS},
  publisher = {Hugging Face},
  howpublished = {\url{https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice}}
}
```

Citations for optional backends such as Kokoro, Pocket TTS, ChatTTS, Whisper variants, Paraformer, and MMS live in the respective [component READMEs](./src/speech_to_speech).


---

# keenableai/baseten_comparison README
Source: https://github.com/keenableai/baseten_comparison

# baseten-comparison

Compare web-search providers exposed as Baseten server tools (Keenable, Exa, Parallel, You.com)
on SimpleQA-Verified and AA-Omniscience. A Baseten-hosted model answers each question with
search; GPT-5.5 (via OpenRouter) grades the answer against the gold target.

`bench-exa-agent` runs the same benchmarks against [Exa Agent](https://exa.ai/docs/reference/agent-api-guide)
directly (api.exa.ai, no Baseten model) with the same system prompt and grader. `bench-parallel-task`
does the same against the [Parallel Task API](https://docs.parallel.ai/task-api/task-quickstart)
(api.parallel.ai); the Task API has no system prompt, so the prompt goes in as the text output schema.

`bench-native` runs them against a vendor's own model and built-in search tools: Anthropic
(`claude-sonnet-5` with `web_search` + `web_fetch`) or OpenAI (`gpt-5.6-terra` with `web_search`,
whose `open_page` action fetches pages). Same system prompt and grader.

## Setup

```bash
uv sync
cp .env.example .env   # then fill in BASETEN_API_KEY, OPENROUTER_API_KEY (and EXA_API_KEY / PARALLEL_API_KEY
                       # for the agent runners, ANTHROPIC_API_KEY / OPENAI_API_KEY for bench-native)
```

## Run

```bash
uv run bench simpleqa --n 1000 --provider keenable --model deepseek-ai/DeepSeek-V4-Pro --concurrency 3
uv run bench omniscience --n 600 --provider exa --model deepseek-ai/DeepSeek-V4-Flash-0731 --concurrency 3
uv run bench -- --help
uv run bench-exa-agent simpleqa --n 1000 --effort low --concurrency 8
uv run bench-exa-agent -- --help
uv run bench-parallel-task simpleqa --n 1000 --processor base --concurrency 20
uv run bench-parallel-task -- --help
uv run bench-native simpleqa anthropic --n 1000 --effort medium --concurrency 8
uv run bench-native omniscience openai --n 600 --effort medium --concurrency 8
uv run bench-native -- --help
```

Output is one JSONL row per question (`results/<benchmark>_<provider>_<model>.jsonl` by default, tracked with git LFS) with the
grade, full model response, grader response, latency, search calls and cost.

Baseten returns 429s when more than roughly 12 requests are in flight across all runs. Rate-limited
rows are retried with backoff; anything still failing is written with `grade: ERROR`. Fill those
rows with `--resume` on the same output path.

## Prices

Per-token model prices and per-call search prices live in `src/baseten_comparison/harness.py`.

- Model: Baseten serverless $/M tokens, July 2026 list prices (models.dev). DeepSeek-V4-Flash-0731
  and GLM-5.2-Fast have no published Baseten rate; official/Fireworks list prices are used.
  DeepSeek-V4.1-Flash, GLM-5.3 and GLM-5.3-Fast use Baseten model-library list prices, Sep 2026.
- Search, $/1k calls, Aug 2026: Exa $7 search / $1 contents (exa.ai/pricing), Parallel $5
  (docs.parallel.ai), You.com $5 search / $1 contents (you.com/pricing). Keenable has no public
  per-request price; $4/1k is an internal figure applied to search and fetch.

Pass `--model_input_price` / `--model_output_price` to override the table for one run.

Exa Agent has a fixed price per request by `--effort` (low $0.025, medium $0.10, high $0.50; Sep 2026).
The harness records `costDollars` as returned by the API; `usage.searches` and compute units are the
tier's nominal allocation, not the work actually done, so they are constant per request.

Parallel Task has a fixed price per successful run by `--processor` (lite $0.005, base $0.01, core $0.025,
core2x $0.05, pro $0.10, ultra $0.30; Sep 2026). Failed runs are not billed. The API reports no search
counts, so `search_calls` is null and `cost.model_usd` holds the per-run price.

`bench-native` uses vendor list prices, Sep 2026: Sonnet 5 $2/$10 per M tokens, gpt-5.6-terra
$2/$12. Both vendors bill $10 per 1k searches; Anthropic `web_fetch` and OpenAI `open_page` /
`find_in_page` cost tokens only; the ~1% of OpenAI `web_search_call` items that carry no action are
counted as searches. `--effort` maps to Anthropic `output_config.effort` with adaptive
thinking, and to OpenAI `reasoning.effort`. Cache reads bill at $0.20/M and cache writes at $2.50/M
on both; Anthropic reports them outside `input_tokens`, OpenAI inside, and the runner normalises both.

## Single call

```python
import os
from baseten_comparison.client import answer_question, make_client

client = make_client(os.environ["BASETEN_API_KEY"])
predicted, response, latency_s = answer_question(
    client, "zai-org/GLM-5.3-Fast", "keenable", "Who wrote Ys Origin's soundtrack?"
)
```

Prompts live in `src/baseten_comparison/prompts/*.jinja`.

## CLI flags

`uv run bench -- --help` lists them. `--resume` keeps rows whose question, benchmark, provider,
model and grader match the current run; everything else is rerun.

## Results

Keenable vs Exa vs You.com vs Parallel, run 2026-09-14/16. Grader GPT-5.5, seed 0, costs in USD for the full run using
the price table above. Raw rows are in `results/`. Earlier DeepSeek-V4-Pro / V4-Flash results:
https://paste.keenable.ai/simpleqa-keenable-vs-exa-deepseek-v4.

### SimpleQA-Verified (1000 questions per cell)

#### DeepSeek-V4.1-Flash

| | Keenable | Exa | You.com | Parallel |
| --- | --- | --- | --- | --- |
| Accuracy | **96.8%** | **96.5%** | **97.3%** | **93.2%** |
| Correct / Incorrect / Not attempted | 968 / 30 / 2 | 965 / 35 / 0 | 973 / 27 / 0 | 932 / 29 / 39 |
| Search calls (search + fetch) | 1949 + 78 | 1738 + 63 | 1913 + 38 | 1074 + 0 |
| Search cost | $8.11 | $12.23 | $9.60 | $5.37 |
| Model cost | $3.21 | $2.98 | $6.48 | $1.75 |
| Model + search cost | $11.32 | $15.21 | $16.09 | $7.12 |
| Answer latency p50 / p90 | 2.1s / 11.4s | 4.0s / 10.5s | 4.6s / 26.3s | 4.3s / 24.1s |

#### GLM-5.3-Fast

| | Keenable | Exa | You.com | Parallel |
| --- | --- | --- | --- | --- |
| Accuracy | **97.5%** | **96.7%** | **97.6%** | **97.4%** |
| Correct / Incorrect / Not attempted | 975 / 25 / 0 | 967 / 33 / 0 | 976 / 21 / 3 | 974 / 26 / 0 |
| Search calls (search + fetch) | 1394 + 85 | 1257 + 41 | 1258 + 43 | 1085 + 0 |
| Search cost | $5.92 | $8.84 | $6.33 | $5.42 |
| Model cost | $16.68 | $14.11 | $37.02 | $11.08 |
| Model + search cost | $22.60 | $22.95 | $43.35 | $16.51 |
| Answer latency p50 / p90 | 3.1s / 5.0s | 6.2s / 16.1s | 4.1s / 24.6s | 4.0s / 29.1s |

#### GLM-5.3

| | Keenable | Exa | You.com | Parallel |
| --- | --- | --- | --- | --- |
| Accuracy | **97.7%** | **96.8%** | **97.1%** | **97.6%** |
| Correct / Incorrect / Not attempted | 977 / 23 / 0 | 968 / 32 / 0 | 971 / 28 / 1 | 976 / 23 / 1 |
| Search calls (search + fetch) | 1392 + 65 | 1233 + 48 | 1228 + 39 | 1066 + 0 |
| Search cost | $5.83 | $8.68 | $6.18 | $5.33 |
| Model cost | $10.91 | $9.36 | $18.16 | $6.56 |
| Model + search cost | $16.74 | $18.04 | $24.33 | $11.89 |
| Answer latency p50 / p90 | 6.7s / 25.2s | 9.3s / 28.8s | 7.2s / 27.1s | 6.8s / 26.3s |

### AA-Omniscience (600 questions per cell, full public set)

Omniscience index = 100 × (correct − incorrect) / total. Declining costs nothing; a wrong answer costs as much as a right one earns.

#### DeepSeek-V4.1-Flash

| | Keenable | Exa | You.com | Parallel |
| --- | --- | --- | --- | --- |
| Omniscience index | **+76.2** | **+77.0** | **+76.5** | **+72.5** |
| Accuracy | 85.0% | 86.7% | 87.0% | 80.5% |
| Correct / Incorrect / Not attempted | 510 / 53 / 37 | 520 / 58 / 22 | 522 / 63 / 15 | 483 / 48 / 69 |
| Accuracy on attempted | 90.6% | 90.0% | 89.2% | 91.0% |
| Search calls (search + fetch) | 2243 + 457 | 1920 + 268 | 2093 + 249 | 1153 + 0 |
| Search cost | $10.80 | $13.71 | $10.71 | $5.76 |
| Model cost | $4.85 | $6.11 | $8.06 | $2.59 |
| Model + search cost | $15.65 | $19.82 | $18.78 | $8.36 |
| Answer latency p50 / p90 | 5.6s / 30.1s | 8.3s / 36.1s | 9.1s / 39.4s | 6.2s / 36.7s |

| Domain (correct / index) | Keenable | Exa | You.com | Parallel |
| --- | --- | --- | --- | --- |
| Finance | 86 / +77 | 90 / +81 | 90 / +82 | 80 / +70 |
| Health | 83 / +68 | 79 / +61 | 84 / +68 | 77 / +64 |
| Humanities and Social Sciences | 78 / +64 | 84 / +73 | 83 / +68 | 80 / +74 |
| Law | 95 / +94 | 99 / +98 | 96 / +92 | 87 / +84 |
| Science Engineering and Mathematics | 75 / +65 | 72 / +56 | 74 / +59 | 68 / +57 |
| Software Engineering | 93 / +89 | 96 / +93 | 95 / +90 | 91 / +86 |

#### GLM-5.3-Fast

| | Keenable | Exa | You.com | Parallel |
| --- | --- | --- | --- | --- |
| Omniscience index | **+73.7** | **+75.8** | **+74.3** | **+75.2** |
| Accuracy | 85.8% | 87.5% | 85.3% | 86.3% |
| Correct / Incorrect / Not attempted | 515 / 73 / 12 | 525 / 70 / 5 | 512 / 66 / 22 | 518 / 67 / 15 |
| Accuracy on attempted | 87.6% | 88.2% | 88.6% | 88.5% |
| Search calls (search + fetch) | 1689 + 503 | 1294 + 202 | 1507 + 212 | 1100 + 0 |
| Search cost | $8.77 | $9.26 | $7.75 | $5.50 |
| Model cost | $26.79 | $28.40 | $83.72 | $20.20 |
| Model + search cost | $35.56 | $37.66 | $91.47 | $25.70 |
| Answer latency p50 / p90 | 5.1s / 58.7s | 14.8s / 51.4s | 6.2s / 37.0s | 6.0s / 36.0s |

| Domain (correct / index) | Keenable | Exa | You.com | Parallel |
| --- | --- | --- | --- | --- |
| Finance | 90 / +82 | 92 / +85 | 88 / +79 | 91 / +83 |
| Health | 75 / +50 | 77 / +55 | 78 / +58 | 79 / +59 |
| Humanities and Social Sciences | 84 / +71 | 86 / +74 | 78 / +59 | 85 / +72 |
| Law | 93 / +88 | 96 / +92 | 93 / +88 | 90 / +81 |
| Science Engineering and Mathematics | 81 / +66 | 77 / +55 | 80 / +72 | 78 / +66 |
| Software Engineering | 92 / +85 | 97 / +94 | 95 / +90 | 95 / +90 |

#### GLM-5.3

| | Keenable | Exa | You.com | Parallel |
| --- | --- | --- | --- | --- |
| Omniscience index | **+75.0** | **+81.2** | **+72.5** | **+78.7** |
| Accuracy | 86.3% | 90.0% | 85.7% | 88.8% |
| Correct / Incorrect / Not attempted | 518 / 68 / 14 | 540 / 53 / 7 | 514 / 79 / 7 | 533 / 61 / 6 |
| Accuracy on attempted | 88.4% | 91.1% | 86.7% | 89.7% |
| Search calls (search + fetch) | 1694 + 454 | 1273 + 205 | 1536 + 206 | 1107 + 0 |
| Search cost | $8.59 | $9.12 | $7.89 | $5.54 |
| Model cost | $17.90 | $18.95 | $25.97 | $8.57 |
| Model + search cost | $26.49 | $28.07 | $33.85 | $14.10 |
| Answer latency p50 / p90 | 7.8s / 68.3s | 16.4s / 62.8s | 8.0s / 44.1s | 6.7s / 33.0s |

| Domain (correct / index) | Keenable | Exa | You.com | Parallel |
| --- | --- | --- | --- | --- |
| Finance | 93 / +89 | 92 / +85 | 89 / +79 | 90 / +82 |
| Health | 74 / +49 | 77 / +56 | 76 / +52 | 80 / +60 |
| Humanities and Social Sciences | 81 / +65 | 91 / +84 | 84 / +71 | 90 / +81 |
| Law | 93 / +88 | 98 / +96 | 88 / +77 | 96 / +92 |
| Science Engineering and Mathematics | 83 / +71 | 84 / +70 | 81 / +64 | 81 / +65 |
| Software Engineering | 94 / +88 | 98 / +96 | 96 / +92 | 96 / +92 |

### Exa Agent (standalone, no Baseten model)

Run 2026-09-15 with `bench-exa-agent`, same questions (seed 0), same system prompt and grader.
Effort is Exa's fixed-price tier; cost is `costDollars` summed over the run. Raw rows are in
`results/` (LFS). Reference cells from the tables above are repeated for comparison.

#### SimpleQA-Verified (1000 questions)

| | Exa Agent low | Exa Agent medium | Exa Agent high | Keenable + GLM-5.3-Fast | Exa + GLM-5.3-Fast |
| --- | --- | --- | --- | --- | --- |
| Accuracy | **97.0%** | **96.3%** | **96.8%** | **97.5%** | **96.7%** |
| Correct / Incorrect / Not attempted | 970 / 29 / 1 | 963 / 36 / 1 | 968 / 31 / 1 | 975 / 25 / 0 | 967 / 33 / 0 |
| Cost | $25.00 | $100.00 | $500.00 | $22.60 | $22.95 |
| Answer latency p50 / p90 | 9.1s / 15.7s | 13.6s / 22.4s | 11.4s / 18.1s | 3.1s / 5.0s | 6.2s / 16.1s |

#### AA-Omniscience (600 questions)

| | Exa Agent low | Exa Agent medium | Exa Agent high | Keenable + V4.1-Flash | Exa + V4.1-Flash |
| --- | --- | --- | --- | --- | --- |
| Omniscience index | **+73.0** | **+78.0** | **+80.8** | **+76.2** | **+77.0** |
| Accuracy | 86.2% | 88.8% | 90.2% | 85.0% | 86.7% |
| Correct / Incorrect / Not attempted | 517 / 79 / 4 | 533 / 65 / 2 | 541 / 56 / 2 | 510 / 53 / 37 | 520 / 58 / 22 |
| Accuracy on attempted | 86.7% | 89.1% | 90.6% | 90.6% | 90.0% |
| Cost | $15.00 | $60.00 | $300.00 | $15.65 | $19.82 |
| Answer latency p50 / p90 | 11.3s / 20.3s | 17.9s / 35.9s | 15.8s / 51.4s | 5.6s / 30.1s | 8.3s / 36.1s |

| Domain (correct / index) | Exa Agent low | Exa Agent medium | Exa Agent high |
| --- | --- | --- | --- |
| Finance | 90 / +80 | 93 / +86 | 92 / +85 |
| Health | 78 / +57 | 80 / +60 | 87 / +75 |
| Humanities and Social Sciences | 85 / +70 | 89 / +79 | 85 / +71 |
| Law | 94 / +89 | 94 / +89 | 98 / +96 |
| Science, Engineering and Mathematics | 72 / +46 | 78 / +56 | 80 / +60 |
| Software Engineering | 98 / +96 | 99 / +98 | 99 / +98 |

Exa returned 500s for about 15% of medium-tier requests during one window on 2026-09-15; those rows
were rerun with `--resume`. Low and high had no agent errors. One high-tier Omniscience row is
`GRADER_ERROR` in the raw data: GPT-5.5's content filter refused the grading prompt. The answer
(72) matches the target; it is not counted as correct above.

### Parallel Task API (standalone, no Baseten model)

Run 2026-09-15 with `bench-parallel-task`, same questions (seed 0), same grader. The system prompt
is passed as the text output-schema description because the Task API has no system prompt. Cost is
the processor's fixed per-run price times successful runs. Raw rows are in `results/` (LFS).
Reference cells from the tables above are repeated for comparison.

#### SimpleQA-Verified (1000 questions)

| | Parallel Task base | Parallel Task core | Exa Agent low | Parallel + GLM-5.3-Fast | Keenable + GLM-5.3-Fast |
| --- | --- | --- | --- | --- | --- |
| Accuracy | **97.1%** | **96.8%** | **97.0%** | **97.4%** | **97.5%** |
| Correct / Incorrect / Not attempted | 971 / 27 / 2 | 968 / 31 / 1 | 970 / 29 / 1 | 974 / 26 / 0 | 975 / 25 / 0 |
| Cost | $10.00 | $25.00 | $25.00 | $16.51 | $22.60 |
| Answer latency p50 / p90 | 19.7s / 32.7s | 19.6s / 35.1s | 9.1s / 15.7s | 4.0s / 29.1s | 3.1s / 5.0s |

#### AA-Omniscience (600 questions)

| | Parallel Task base | Parallel Task core | Exa Agent low | Parallel + V4.1-Flash | Keenable + V4.1-Flash |
| --- | --- | --- | --- | --- | --- |
| Omniscience index | **+68.8** | **+70.8** | **+73.0** | **+72.5** | **+76.2** |
| Accuracy | 84.0% | 85.0% | 86.2% | 80.5% | 85.0% |
| Correct / Incorrect / Not attempted | 504 / 91 / 5 | 510 / 85 / 5 | 517 / 79 / 4 | 483 / 48 / 69 | 510 / 53 / 37 |
| Accuracy on attempted | 84.7% | 85.7% | 86.7% | 91.0% | 90.6% |
| Cost | $6.00 | $15.00 | $15.00 | $8.36 | $15.65 |
| Answer latency p50 / p90 | 25.0s / 56.1s | 23.3s / 59.4s | 11.3s / 20.3s | 6.2s / 36.7s | 5.6s / 30.1s |

| Domain (correct / index) | Parallel Task base | Parallel Task core |
| --- | --- | --- |
| Finance | 82 / +64 | 83 / +68 |
| Health | 73 / +46 | 73 / +46 |
| Humanities and Social Sciences | 82 / +65 | 84 / +69 |
| Law | 94 / +89 | 94 / +89 |
| Science, Engineering and Mathematics | 79 / +61 | 80 / +61 |
| Software Engineering | 94 / +88 | 96 / +92 |

Parallel Task almost never declines (5 of 600 not attempted), so on Omniscience it trades index for
accuracy: about the same correct count as Keenable + V4.1-Flash, with roughly 1.7x the wrong answers.
Runs had no agent errors apart from one dropped connection on the blocking result call (core,
Omniscience), rerun with `--resume`; the runner now retries transport errors while a run is active.

### Vendor-native search (Sonnet 5, gpt-5.6-terra)

Run 2026-09-15 with `bench-native --effort medium`, same questions (seed 0), same system prompt and
grader. Sonnet 5 uses Anthropic's `web_search` + `web_fetch` server tools with adaptive thinking;
gpt-5.6-terra uses OpenAI's `web_search` tool (its `open_page` action is the fetch) with reasoning
effort medium. Cost is model tokens + billed searches at the vendor list prices above. Raw rows are
in `results/` (LFS).

#### SimpleQA-Verified (1000 questions)

| | gpt-5.6-terra | Sonnet 5 | Exa Agent medium | Keenable + GLM-5.3-Fast |
| --- | --- | --- | --- | --- |
| Accuracy | **96.5%** | **94.2%** | **96.3%** | **97.5%** |
| Correct / Incorrect / Not attempted | 965 / 34 / 1 | 942 / 53 / 5 | 963 / 36 / 1 | 975 / 25 / 0 |
| Search calls (search + fetch) | 1057 + 35 | 2500 + 244 | n/a | 1394 + 85 |
| Search cost | $10.57 | $25.00 | n/a | $5.92 |
| Model cost | $14.61 | $91.63 | n/a | $16.68 |
| Model + search cost | $25.18 | $116.63 | $100.00 | $22.60 |
| Answer latency p50 / p90 | 4.6s / 6.9s | 17.0s / 25.9s | 13.6s / 22.4s | 3.1s / 5.0s |

#### AA-Omniscience (600 questions)

| | gpt-5.6-terra | Sonnet 5 | Exa Agent medium | Keenable + V4.1-Flash |
| --- | --- | --- | --- | --- |
| Omniscience index | **+81.3** | **+69.2** | **+78.0** | **+76.2** |
| Accuracy | 90.5% | 82.8% | 88.8% | 85.0% |
| Correct / Incorrect / Not attempted | 543 / 55 / 2 | 497 / 82 / 21 | 533 / 65 / 2 | 510 / 53 / 37 |
| Accuracy on attempted | 90.8% | 85.8% | 89.1% | 90.6% |
| Search calls (search + fetch) | 791 + 113 | 2503 + 578 | n/a | 2243 + 457 |
| Search cost | $7.91 | $25.03 | n/a | $10.80 |
| Model cost | $14.54 | $133.10 | n/a | $4.85 |
| Model + search cost | $22.45 | $158.13 | $60.00 | $15.65 |
| Answer latency p50 / p90 | 5.3s / 12.9s | 18.0s / 82.8s | 17.9s / 35.9s | 5.6s / 30.1s |

| Domain (correct / index) | gpt-5.6-terra | Sonnet 5 |
| --- | --- | --- |
| Finance | 86 / +74 | 83 / +71 |
| Health | 82 / +64 | 74 / +50 |
| Humanities and Social Sciences | 94 / +88 | 77 / +61 |
| Law | 97 / +94 | 91 / +84 |
| Science, Engineering and Mathematics | 88 / +76 | 79 / +63 |
| Software Engineering | 96 / +92 | 93 / +86 |

gpt-5.6-terra fetch counts are `open_page` + `find_in_page` (96 + 17 on Omniscience, 32 + 3 on
SimpleQA); the search count includes 9 Omniscience `web_search_call` items that carried no action.
42% of gpt-5.6-terra's SimpleQA input tokens and 30% on Omniscience were cache reads; Sonnet 5 had
none. No run had an API error.

Sonnet 5's model cost is dominated by input tokens: each server-tool round trip re-reads the whole
context, so a 25-search answer bills ~65M input tokens per 600 questions. Six Sonnet 5 Omniscience
rows were rerun: four stopped with `pause_turn` (Anthropic pauses long tool loops and expects the
client to resend the turn, which the runner now does) and two spent the whole 8192-token output cap
on thinking (the cap is now 16384). One SimpleQA row spent 32 minutes in SDK retries before answering.


---

# keenableai/langchain-keenable README
Source: https://github.com/keenableai/langchain-keenable

# langchain-keenable

This package contains the LangChain integration with [Keenable](https://keenable.ai), a web search
and page-fetch API built for AI agents.

Guide with an agent example and MCP setup: [docs.keenable.ai/integrations/langchain](https://docs.keenable.ai/integrations/langchain).

## Installation

```bash
pip install -U langchain-keenable
```

Optionally set a `KEENABLE_API_KEY` environment variable to use the authenticated endpoints. Without a
key, both search and fetch transparently fall back to their keyless public endpoints.

```bash
export KEENABLE_API_KEY="your-api-key"  # optional; create one at https://app.keenable.ai/console/api-keys
```

The API endpoint defaults to `https://api.keenable.ai` and can be overridden (e.g. for staging) with the
`KEENABLE_API_URL` environment variable. It must be an `https://` URL.

## Tools

### `KeenableSearch`

Queries the Keenable search API and returns a list of result dictionaries. All filters are
**per-invocation**, so an agent can vary them per query:

```python
from langchain_keenable import KeenableSearch

# Works with no key (keyless public endpoint) or with KEENABLE_API_KEY set.
tool = KeenableSearch()

results = tool.invoke({
    "query": "typescript best practices",
    "site": "github.com",          # optional: restrict to a domain
    "published_after": "2026-01-01",  # optional: YYYY-MM-DD date filters
    # "published_before" / "acquired_after" / "acquired_before" also supported
})
for result in results:
    print(result["title"], result["url"])
```

`objective` (optional, at most 1,000 characters) says what the search is for: what the query leaves out and what earlier searches found. Pass it for multi-step or ambiguous questions, not every search.
Keenable ranks results by `query` and `objective` together; retrieval reads only `query`, so put the words that matter in `query`.
Blank values are not sent.

```python
tool.invoke({
    "query": "Q3 2026 revenue",
    "objective": "I need Acme Corp's reported Q3 2026 revenue in USD from its own investor relations page, not press speculation.",
})
```

`mode` defaults to `"pro"` (deeper retrieval). It can be set as a class default and overridden per call.

### `KeenableFetch`

Fetches a page via Keenable and returns its main content as markdown — pair it with `KeenableSearch` so
an agent can read the pages it discovers:

```python
from langchain_keenable import KeenableFetch

tool = KeenableFetch()
page = tool.invoke({"url": "https://example.com/article"})
print(page["title"], page["content"])
```

## Error handling

Both tools set `handle_tool_error = True`: rate limits (429), auth (401) and credit (402) errors, network
timeouts and malformed responses are surfaced to the agent as an error **string** (carrying the backend's
message) rather than raising and crashing the agent loop.

## Async

Both tools implement `_arun`, so `await tool.ainvoke({...})` works (the request runs in a worker thread).

The tools can be bound to any LangChain chat model that supports tool calling and used within an agent.
