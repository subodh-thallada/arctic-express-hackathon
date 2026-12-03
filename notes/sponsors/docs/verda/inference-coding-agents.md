<!-- Source: https://docs.verda.com/inference/coding-agents/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "Use Verda Inference models as the model provider in coding agents such as Claude Code, OpenCode, Pi Coder and Codex."
revision_date: 19.11.2026
---

# Coding Agents

Coding agents that speak the OpenAI Chat Completions API, the OpenAI Responses API or the Anthropic Messages API can use Verda models. The Console gives you a ready-made config for OpenCode and Pi Coder for each model: open the model's page and pick your client in the code sample.

The examples below use [Kimi K3.1 Pro](https://docs.verda.com/inference/models/kimi-k3-1-pro/). They read your key from the `VERDA_INFERENCE_API_KEY` environment variable, so export it first:

```bash
export VERDA_INFERENCE_API_KEY=<your key>
```

## Claude Code

Claude Code uses the [Anthropic Messages API](https://docs.verda.com/inference/anthropic-compatibility/). Set these variables, then start `claude`:

```bash
export ANTHROPIC_BASE_URL=https://inference.verda.com
export ANTHROPIC_AUTH_TOKEN=$VERDA_INFERENCE_API_KEY
export ANTHROPIC_MODEL=kimi-k3-1-pro
export ANTHROPIC_DEFAULT_HAIKU_MODEL=kimi-k3-1-pro
```

- The base URL has no `/v1` at the end.
- `ANTHROPIC_AUTH_TOKEN` sends your key as a bearer token. Leave `ANTHROPIC_API_KEY` unset, so Claude Code doesn't ask which key to use.
- `ANTHROPIC_MODEL` is the model that does the work. `ANTHROPIC_DEFAULT_HAIKU_MODEL` is the model for background tasks, such as naming a session. Set both to a Verda [model ID](https://docs.verda.com/inference/models/#model-ids), or the background tasks ask for an Anthropic model that Verda doesn't serve.

You can also name the model when you start (`claude --model kimi-k3-1-pro`) or inside a session (`/model kimi-k3-1-pro`). Claude Code may warn that it doesn't recognize the model. It still works.

Web search and other tools that Anthropic runs on its servers aren't available. Tools that run on your machine, such as reading and editing files or running commands, work as usual.

### Show Verda models in the model picker

This step is optional. The `/model` picker can list the models your key can call:

```bash
export CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY=1
export ANTHROPIC_CUSTOM_HEADERS='x-maas-model-namespace: anthropic'
```

Claude Code then reads the model list from Verda and shows each model under its plain model ID. The header makes Verda list the models under IDs Claude Code keeps. See [Model IDs for Claude Code](https://docs.verda.com/inference/anthropic-compatibility/#model-ids-for-claude-code).

In the Claude desktop app, add the same header under **Developer > Configure Third-Party Inference > Custom inference headers**.

## OpenCode

```json
// Save to ~/.config/opencode/opencode.jsonc
// Export VERDA_INFERENCE_API_KEY, then run: opencode service restart
{
  "$schema": "https://opencode.ai/config.json",
  "model": "verda/kimi-k3-1-pro",
  "provider": {
    "verda": {
      "npm": "@ai-sdk/openai-compatible",
      "options": {
        "baseURL": "https://inference.verda.com/v1",
        "apiKey": "{env:VERDA_INFERENCE_API_KEY}"
      },
      "models": {
        "kimi-k3-1-pro": {
          "modalities": {
            "input": [
              "text",
              "image"
            ],
            "output": [
              "text"
            ]
          }
        }
      }
    }
  }
}
```

## Pi Coder

Save this to `~/.pi/agent/models.json`:

```json
{
  "providers": {
    "verda": {
      "name": "Verda",
      "baseUrl": "https://inference.verda.com/v1",
      "api": "openai-completions",
      "apiKey": "$VERDA_INFERENCE_API_KEY",
      "authHeader": true,
      "models": [
        {
          "id": "kimi-k3-1-pro",
          "name": "Kimi K3.1 Pro",
          "reasoning": true,
          "thinkingLevelMap": {
            "off": null,
            "minimal": null,
            "low": "low",
            "high": "high",
            "xhigh": "max"
          },
          "compat": {
            "supportsDeveloperRole": false,
            "supportsReasoningEffort": true
          },
          "input": ["text", "image"],
          "contextWindow": 1048576,
          "maxTokens": 32768
        }
      ]
    }
  }
}
```

`thinkingLevelMap` maps Pi's thinking levels to the model's `reasoning_effort` values, so Pi's `xhigh` uses `max`.

## Codex

Codex uses the Responses API. Add this to `~/.codex/config.toml`:

```toml
web_search = "disabled"
model = "kimi-k3-1-pro"
model_provider = "verda"
model_reasoning_effort = "high"

[model_providers.verda]
name = "Verda"
base_url = "https://inference.verda.com/v1"
env_key = "VERDA_INFERENCE_API_KEY"
wire_api = "responses"
```

## Use another model

Copy the config from the model's page in the Console. It already states what the model supports, such as tool calling, image input or reasoning, in the form each client expects.
