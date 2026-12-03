# Kiro CLI + Kiro Crew quickstart (offline)

Fetched 2026-12-02 from kiro.dev (.md pages listed in https://kiro.dev/llms.txt; no llms-full.txt exists). Full index: [INDEX.md](INDEX.md).

## Install Kiro CLI — [getting-started-installation.md](getting-started-installation.md)
```bash
brew install kiro-cli                                  # macOS
curl -fsSL https://cli.kiro.dev/install | bash         # macOS and Linux
irm 'https://cli.kiro.dev/install.ps1' | iex           # Windows
```
Linux zip install needs glibc 2.34+; Amazon Linux uses the dnf RPM repo (see file).

## Sign in — [getting-started-authentication.md](getting-started-authentication.md)
Run `kiro-cli` or `kiro-cli login` (Builder ID, Google, GitHub, or org). Headless: stored login or `KIRO_API_KEY` env var ([cli-headless.md](cli-headless.md)).

## Use — [cli-setup.md](cli-setup.md), [cli-headless.md](cli-headless.md), [reference-cli-commands.md](reference-cli-commands.md)
```bash
kiro-cli chat --no-interactive "your prompt here"
kiro-cli chat --v3 --no-interactive --trust-all-tools "Write tests for the auth module and run them"
kiro-cli chat --v3 --no-interactive --trust-tools=read_file,grep_search "Find all TODO comments in src/"
```
Chat features: cli-chat-*.md. v3 migration: cli-v3*.md. ACP: cli-acp.md.

## Install Kiro Crew — [crew-installation.md](crew-installation.md)
```bash
curl -fsSL https://download.crew.kiro.dev/cli.sh | sh
kirocrew setup     # interactive wizard: data dir, agent, credentials
kirocrew doctor    # verify everything is wired up
kirocrew gateway   # start the server -> http://localhost:5476
kirocrew update
```
Warning from the page: do not `pip install "kirocrew[...]"` — that is a different PyPI package. Desktop app alternative handles gateway and sign-in itself. Overview: [crew.md](crew.md); features: crew-features-*.md; bots/interfaces: crew-bots*.md, crew-interfaces-*.md.

## Credits / plans — [billing.md](billing.md)
Free 50 credits; Pro 1,000; Pro+ 2,000; Pro Max 5,000; Power 10,000 (add-on credits on paid tiers).
