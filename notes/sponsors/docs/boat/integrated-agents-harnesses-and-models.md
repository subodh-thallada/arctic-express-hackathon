<!-- Source: https://docs.boat.dev/integrated-agents/harnesses-and-models | fetched 2026-12-02 | verbatim copy -->

# Claude Code, Codex and other harnesses
Source: https://docs.boat.dev/integrated-agents/harnesses-and-models

The eight coding-agent harnesses on every sandbox (Claude Code, Codex, pi, OpenCode, Prime Agent, Kimi Code, Mistral Vibe, Antigravity), their models, fast mode and Ultrafast.

Pick the harness for each prompt with `--provider` (API: `provider`). It is optional. If you omit it, boat uses the default harness that you chose on [Agents & Proxying](https://boat.dev/dashboard?tab=agents).

## Harnesses

| `--provider` | Harness | Models |
| - | - | - |
| `claude` | Claude Code | Anthropic models, or DeepSeek models on a DeepSeek key |
| `codex` | OpenAI Codex | OpenAI models, or DeepSeek models on a DeepSeek key |
| `pi` | pi | Anthropic, OpenAI, Mistral, xAI Grok, OpenCode Go and pay-as-you-go, and OpenRouter or llmgateway-routed models (DeepSeek and Mistral included) |
| `opencode` | OpenCode | same multi-vendor catalog |
| `prime` | Prime Agent | same multi-vendor catalog |
| `kimi` | Kimi Code CLI (Moonshot AI) | Kimi models: K3, Kimi for Coding, K2.7 Code, K2.6 |
| `mistral` | Mistral Vibe (Mistral AI) | Mistral models: Large 4 (default), Medium 3.5, Small 4 |
| `antigravity` | Antigravity CLI (Google) | Gemini models: Gemini 4 Neon (default), Carbon, Hydrogen, Argon, and the 3.x Flash models |

The API also accepts `claude-code` for `claude`, `prime-agent` for `prime` and `agy` for `antigravity`.

pi, OpenCode and Prime Agent also run the Gemini models on a Google AI Studio API key (`google:gemini-4-neon` and the other `google:` ids). Antigravity runs on that key, or on your Google sign-in on the sandbox. Read [Google Gemini and Antigravity](/integrated-agents/keys#google-gemini-and-antigravity).

### Claude Code

Run `boat prompt --provider claude "…"`. It runs on a Claude Pro or Max subscription, an Anthropic API key, DeepSeek or Amazon Bedrock.

### Codex

Run `boat prompt --provider codex "…"`. It runs on a ChatGPT subscription, an OpenAI API key, DeepSeek or Amazon Bedrock.

For the keys each harness needs, read [Keys and subscriptions](/integrated-agents/keys).

## The model catalog

Each model accepts a different set of reasoning levels. The catalog changes often, so boat serves it live. This page does not list it.

* `boat prompt --help` prints the catalog.
* `GET /provider-models` returns it as JSON.

You can change the model or the thinking level on any prompt. The prompt stays in the same conversation.

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat prompt --provider pi --model claude-sonnet-5 --reasoning-effort high "Refactor the billing module"
boat prompt --model gpt-5.6-terra "Same task, second opinion"        # same conversation, other model
```

## Fast mode

Fast mode runs the same model with faster output. The provider bills it at its higher fast rate.

| Harness | Fast mode is | Speed | Billing |
| - | - | - | - |
| Codex | The "Fast" service tier | About 1.5x to 2x faster | Uses ChatGPT plan limits faster |
| Claude Code | Opus fast mode | Up to 2.5x faster | Billed from Claude usage credits |

* Only models with `"fastMode": true` in `GET /provider-models` accept it. Examples are GPT-6.1 Sol, GPT-6 Sol and Opus.
* A prompt without `fast` uses the choice saved on Agents & Proxying.
* `fast: false` forces standard speed.

```bash CLI theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat prompt --provider codex --model gpt-6.1-sol --fast "Fix the failing tests"
```

```bash curl theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
curl -sS -X POST "$BOAT_API_BASE/sandboxes/$BOAT_ID/prompt" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"provider":"codex","model":"gpt-6.1-sol","fast":true,"prompt":"Fix the failing tests"}'
```

```ts TypeScript theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
await sandbox.prompt({ sandboxId, provider: "codex", model: "gpt-6.1-sol", fast: true, prompt: "Fix the failing tests" });
```

```python Python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
sandbox.prompt(sandbox_id, PromptRequest(provider="codex", model="gpt-6.1-sol", fast=True, prompt="Fix the failing tests"))
```

A model without fast mode refuses `fast: true` with `400 fast_mode_not_supported`. The error message lists the models that have fast mode.

## Ultrafast

Ultrafast is the fastest Codex service tier. It uses ChatGPT plan limits faster than fast mode. With an API key, OpenAI bills it above the fast rate.

* Only models with `"ultrafastMode": true` in `GET /provider-models` accept it: GPT-6.2 Sol, GPT-6.2 Astra, GPT-6.1 Sol and GPT-6 Astra.
* OpenAI gives Ultrafast to ChatGPT Pro, and to Enterprise and Edu workspaces where the owner turns on the Ultrafast permission. An API key needs an organization with Ultrafast access.
* Before the turn, the sandbox asks Codex if your sign-in has Ultrafast for the model. If it does not, the prompt fails with a message. Codex itself would run the turn at standard speed and not tell you.
* Pick it on Agents & Proxying, or send `speed: "ultrafast"`. `speed` also takes `standard` and `fast`.

```bash CLI theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat prompt --provider codex --model gpt-6.2-sol --ultrafast "Fix the failing tests"
```

```bash curl theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
curl -sS -X POST "$BOAT_API_BASE/sandboxes/$BOAT_ID/prompt" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"provider":"codex","model":"gpt-6.2-sol","speed":"ultrafast","prompt":"Fix the failing tests"}'
```

A model without Ultrafast refuses `speed: "ultrafast"` with `400 ultrafast_not_supported`. The error message lists the models that have Ultrafast.
