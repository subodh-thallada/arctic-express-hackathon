<!-- Source: https://docs.boat.dev/integrated-agents/keys | fetched 2026-12-02 | verbatim copy -->

# Keys and subscriptions
Source: https://docs.boat.dev/integrated-agents/keys

Connect a Claude or ChatGPT subscription or an API key before the first prompt, or run on the keys of your users. DeepSeek, Amazon Bedrock and Mistral setup.

Connect a key or a subscription before the first prompt. Without one, `boat prompt` fails with `409 provider_not_configured`.

The harness reads its credentials from the environment and the auth files of the sandbox. boat fills them from one of these sources:

| Source | How | Who sees the keys |
| - | - | - |
| **Your account** | Connect keys or subscriptions on [Agents & Proxying](https://boat.dev/dashboard?tab=agents) one time. Every sandbox gets them | Anyone with a shell in the sandbox |
| **Your account, through the proxy** | Turn on the [AI credentials proxy](/ai-credentials#the-ai-credentials-proxy). The sandbox gets placeholder keys | Nobody. The real keys stay with boat |
| **Per sandbox, from your user** | `boat new --no-env -e ANTHROPIC_API_KEY=… -e OPENAI_API_KEY=…` (API: `noEnv: true` plus `env`) | Only that sandbox. Your account keys never go on it |

To share keys with a team, switch to a second account when one runs out of credits, or keep keys out of shared sandboxes, read [AI credentials](/ai-credentials).

> [!WARNING]
>
> Your account keys go on a sandbox only if its [environment](/environments) lets them in. If you chose the platform option at onboarding (the preselected option), your first environment is **Safe for third parties**. This setting withholds all your secrets: variables, secret files, GitHub access and AI credentials.
>
> A prompt then fails with `409 provider_not_configured` or a "no credential" error, even when Agents & Proxying shows you as connected. Pick one fix:
>
> * **Only you use these sandboxes.** Open [Dashboard > Environment](https://boat.dev/dashboard?tab=environment). Turn off **Safe for third parties**. Keep **Agents credentials** on.
> * **Other people use these sandboxes.** Keep **Safe for third parties** on. Turn on AI credentials proxying for that environment. The sandbox then gets placeholder keys only. Read [Safe for third parties, with AI credentials](/ai-credentials#safe-for-third-parties-with-ai-credentials).
>
> New sandboxes get the change at once. For running sandboxes, press the upgrade button on that page. Agents & Proxying warns you when an environment blocks your keys.

## Connect a subscription

Agents & Proxying connects subscriptions the same way for all five vendors:

| Subscription | Plans |
| - | - |
| **Claude** | Pro or Max |
| **ChatGPT** | Plus, Pro or Team |
| **Kimi** | Kimi Code |
| **Mistral** | Le Chat Pro or Team, for Mistral Vibe |
| **Grok** | SuperGrok or X Premium+, for pi, OpenCode and Prime Agent |

1. Click **Sign in**.
2. Approve on the page of the vendor. ChatGPT, Kimi and Grok show a short code to confirm. Mistral needs no code.
3. The dashboard shows the subscription as connected.

The Mistral sign-in gives boat a Mistral API key. This key bills against the Vibe quota of your plan, not against paid API credits. It does not expire.

boat keeps the sign-in alive for you. The server refreshes the token before every prompt and every sandbox start. So a sandbox never starts on an expired token.

To remove a subscription from every sandbox, click **Sign out** on the same row.

## Where to get each key or plan

Agents & Proxying shows **Get a key** or **Get a plan** beside each row that is not connected. `boat ai profile set-key` and `boat ai add-account` print the same link before they ask for the key.

| Credential | Get it at | Then |
| - | - | - |
| Claude subscription | [claude.ai/upgrade](https://claude.ai/upgrade) | Buy Pro or Max, then click **Sign in** |
| ChatGPT subscription | [chatgpt.com/#pricing](https://chatgpt.com/#pricing) | Buy Plus or Pro, then click **Sign in** |
| Kimi Code subscription | [kimi.ai/membership/pricing](https://www.kimi.ai/membership/pricing) | Buy a Kimi Code plan, then click **Sign in**. For a kimi.com account (mainland China), click **Sign in (China)** |
| Mistral Vibe subscription | [mistral.ai/pricing](https://mistral.ai/pricing) | Buy Le Chat Pro, then click **Sign in** |
| Grok subscription | [grok.com/supergrok](https://grok.com/supergrok) | Buy SuperGrok (or X Premium+), then click **Sign in** |
| Anthropic API key | [platform.claude.com/settings/keys](https://platform.claude.com/settings/keys) | Click **Create Key** |
| OpenAI API key | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) | Click **Create new secret key** |
| OpenRouter API key | [openrouter.ai/settings/keys](https://openrouter.ai/settings/keys) | Click **Create API Key** |
| LLM Gateway API key | [llmgateway.io/dashboard](https://llmgateway.io/dashboard) | Open your project, then **API Keys**, then **Create API Key** |
| DeepSeek API key | [platform.deepseek.com/api_keys](https://platform.deepseek.com/api_keys) | Add balance, then click **Create new API key** |
| Kimi (Moonshot) API key | [platform.kimi.ai/console/api-keys](https://platform.kimi.ai/console/api-keys) | Click **Create API Key** |
| Mistral API key | [console.mistral.ai/api-keys](https://console.mistral.ai/api-keys) | Click **Create new key** |
| xAI API key | [console.x.ai](https://console.x.ai/team/default/api-keys) | Click **Create API Key** |
| OpenCode key | [opencode.ai/console](https://opencode.ai/console) | **Billing**: subscribe to Go. **Service accounts**: add one, then add an **Inference only** key |
| Google AI Studio API key | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) | Click **Create API key**. See [Google Gemini and Antigravity](#google-gemini-and-antigravity) |
| Amazon Bedrock | [Bedrock console, API keys](https://console.aws.amazon.com/bedrock/home#/api-keys) | Enable the models, then create a Bedrock API key. See [Amazon Bedrock](#amazon-bedrock) |

## Use the keys of your users

`--no-env` keeps every one of your credentials out of the sandbox. The `-e` values are the only credentials the sandbox has. Use this for a product where each end user brings their own key or subscription and picks a harness in a selector:

```mermaid theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
%%{init: {"theme": "base", "fontFamily": "IBM Plex Mono", "themeVariables": {"fontFamily": "IBM Plex Mono", "fontSize": "14px", "primaryColor": "#F1F3F9", "primaryBorderColor": "#263FA9", "primaryTextColor": "#060606", "secondaryColor": "#E0E3F2", "tertiaryColor": "#FEFEFE", "lineColor": "#060606", "textColor": "#060606", "mainBkg": "#F1F3F9", "nodeBorder": "#263FA9", "clusterBkg": "#FEFEFE", "clusterBorder": "#C4C4C4", "edgeLabelBackground": "#FEFEFE", "actorBkg": "#F1F3F9", "actorBorder": "#263FA9", "actorTextColor": "#060606", "actorLineColor": "#9E9E9E", "signalColor": "#060606", "signalTextColor": "#060606", "labelBoxBkgColor": "#F1F3F9", "labelBoxBorderColor": "#263FA9", "noteBkgColor": "#E0E3F2", "noteBorderColor": "#E0E3F2", "noteTextColor": "#060606", "sectionBkgColor": "#F1F3F9", "altSectionBkgColor": "#FEFEFE", "taskBkgColor": "#263FA9", "taskBorderColor": "#263FA9", "taskTextColor": "#FEFEFE", "gridColor": "#E0E0E0"}, "flowchart": {"padding": 16, "nodeSpacing": 48, "rankSpacing": 48, "curve": "linear"}, "sequence": {"boxMargin": 16, "actorMargin": 48, "noteMargin": 16, "messageMargin": 32, "mirrorActors": false}, "state": {"padding": 16}, "gantt": {"barHeight": 24, "barGap": 8, "fontSize": 14, "sectionFontSize": 14}}}%%
sequenceDiagram
  participant U as Your user
  participant App as Your app
  participant API as boat API
  U->>App: pastes key, picks Claude Code
  App->>API: POST /sandboxes {noEnv: true, env: {ANTHROPIC_API_KEY}}
  API-->>App: sandbox id
  App->>API: POST /prompt {provider: "claude", prompt}
  API-->>App: events (streamed)
  App-->>U: live output
```

A subscription works the same way. For a Claude Pro or Max subscription, make a token with `claude setup-token` on your computer. Then pass it:

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat new --no-env -e CLAUDE_CODE_OAUTH_TOKEN=…
boat prompt <id> --provider claude "Summarize this repo"
```

Check what the sandbox got:

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat exec <id> 'echo ${ANTHROPIC_API_KEY:+set} ${CLAUDE_CODE_OAUTH_TOKEN:+set}'
```

Keys are per sandbox, not per conversation. A sandbox that several users share runs on one set of credentials.

* When the keys of each paying user must stay apart, give each user their own sandbox.
* When the keys are yours, share one sandbox across conversations.

## Environment variables

The harnesses read these variables. Any subset works. If the vendor key of a harness is missing, that harness refuses the prompt with a credential error. The other harnesses keep working.

| Variable | Used by |
| - | - |
| `ANTHROPIC_API_KEY` | Claude Code, pi, OpenCode, Prime Agent |
| `OPENAI_API_KEY` | Codex, pi, OpenCode, Prime Agent |
| `OPENROUTER_API_KEY` | pi, OpenCode, Prime Agent |
| `LLMGATEWAY_API_KEY` | pi, OpenCode, Prime Agent |
| `CLAUDE_CODE_OAUTH_TOKEN` | Claude Code. A Claude Pro or Max subscription token from `claude setup-token` |
| `MOONSHOT_API_KEY` | Kimi Code. A Kimi open platform key (api.moonshot.ai) |
| `MISTRAL_API_KEY` | Mistral Vibe, pi, OpenCode, Prime Agent. A [Mistral API key](https://console.mistral.ai/api-keys), or the key the Mistral Vibe sign-in made |
| `XAI_API_KEY` | pi, OpenCode, Prime Agent. An [xAI API key](https://console.x.ai) for the Grok models |
| `OPENCODE_API_KEY` | pi, OpenCode, Prime Agent. An [OpenCode key](https://opencode.ai/console): the Go plan and pay-as-you-go credits |
| `GEMINI_API_KEY` | Antigravity, pi, Prime Agent. A [Google AI Studio API key](https://aistudio.google.com/apikey) |
| `GOOGLE_GENERATIVE_AI_API_KEY` | OpenCode. The same Google AI Studio API key |
| `KIMI_CODE_ACCESS_TOKEN`, `KIMI_CODE_REFRESH_TOKEN` | Kimi Code. A Kimi Code subscription token pair: the `access_token` and `refresh_token` that `kimi login` stores in `~/.kimi-code/credentials/kimi-code.json` |
| `KIMI_CODE_REGION` | Kimi Code. Set `global` for a kimi.ai login. Unset means a kimi.com login |
| `DEEPSEEK_API_KEY` | Claude Code and Codex. A [DeepSeek platform key](https://platform.deepseek.com/api_keys). Read [DeepSeek](#deepseek) |
| `AWS_BEARER_TOKEN_BEDROCK` + `AWS_REGION` | Claude Code (with `CLAUDE_CODE_USE_BEDROCK=1`) and Codex (with `OPENAI_BASE_URL`). Read [Amazon Bedrock](#amazon-bedrock) |

Kimi Code does not read a credential from the environment itself. Before the first prompt, the sandbox writes these values into `~/.kimi-code/config.toml` and the token file. After that, the CLI refreshes the subscription token by itself.

## DeepSeek

Claude Code and Codex can run on the models of DeepSeek instead of Anthropic or OpenAI. One credential covers both: a [DeepSeek platform key](https://platform.deepseek.com/api_keys). It is a single string that starts with `sk-`.

DeepSeek publishes an Anthropic-shaped endpoint and an OpenAI-shaped endpoint for the same key. So boat does not change either harness, and neither harness needs a gateway in front of it.

| Source | How |
| - | - |
| **Your account** | Agents & Proxying, the DeepSeek API key row. Paste the key one time. Then point Claude Code or Codex (or both) at it and pick a DeepSeek model |
| **Per sandbox, from your user** | `boat new --no-env -e DEEPSEEK_API_KEY=sk-…`. This one variable sets up both harnesses. If you also pass the key of another vendor, that harness keeps its own credential |

What the sandbox gives each harness, and the model ids to pass:

| Harness | Environment | Model ids |
| - | - | - |
| Claude Code | `ANTHROPIC_BASE_URL=https://api.deepseek.com/anthropic`, `ANTHROPIC_AUTH_TOKEN` = the key, `ANTHROPIC_API_KEY` empty. If it is not empty, Claude Code sends an `x-api-key` header that the endpoint rejects | `deepseek-flash`, `deepseek-v4-pro`. DeepSeek also maps the Claude model names onto these. So the small, fast and subagent models of the harness work by themselves |
| Codex | `OPENAI_BASE_URL=https://api.deepseek.com/v1` and the key. Codex ignores `OPENAI_BASE_URL` itself, so the agent server writes a `model_providers.deepseek` block that points at `https://api.deepseek.com/` with `wire_api = "responses"`. Web search is off | `deepseek-flash`, `deepseek-v4-pro`. Reasoning levels are `low` and `high`, the two levels that both Codex and DeepSeek accept |

```bash CLI theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat new --no-env -e DEEPSEEK_API_KEY=sk-…
boat prompt --provider claude --model deepseek-flash "Summarize this repo"
boat prompt --provider codex --model deepseek-v4-pro --reasoning-effort high "Now review the diff"
```

```bash curl theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
curl -sS -X POST "$BOAT_API_BASE/sandboxes" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"noEnv":true,"env":{"DEEPSEEK_API_KEY":"sk-…"}}'
curl -sS -X POST "$BOAT_API_BASE/sandboxes/$BOAT_ID/prompt" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"provider":"claude","model":"deepseek-flash","prompt":"Summarize this repo"}'
```

```ts TypeScript theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
const created = await sandbox.create({ noEnv: true, env: { DEEPSEEK_API_KEY: "sk-…" } });
await sandbox.prompt({
  sandboxId: created.sandbox.id,
  provider: "claude", model: "deepseek-flash", prompt: "Summarize this repo",
});
```

```python Python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
created = sandbox.create(create_sandbox_request=CreateSandboxRequest(no_env=True, env={"DEEPSEEK_API_KEY": "sk-…"}))
sandbox.prompt(created.sandbox.id, PromptRequest(provider="claude", model="deepseek-flash", prompt="Summarize this repo"))
```

pi, OpenCode and Prime Agent get DeepSeek in a different way. They use your OpenRouter key, with no DeepSeek account. They need only `OPENROUTER_API_KEY`. The models are:

* `openrouter:deepseek/deepseek-v4.1-flash`
* `openrouter:deepseek/deepseek-v4-flash-0731`
* `openrouter:deepseek/deepseek-v4-pro-0813`

## Amazon Bedrock

Claude Code and Codex can run on models that your AWS account serves, instead of the Anthropic or OpenAI API.

The simplest credential is a [Bedrock API key](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys.html):

* It is one string that starts with `ABSK`.
* You make it in the Bedrock console, under API keys.
* It is valid in every region.

IAM access keys also work: access key id, secret, and an optional session token.

| Source | How |
| - | - |
| **Your account** | Agents & Proxying, the Bedrock row under Claude Code or Codex. Set the region, then the API key or the IAM keys. Point the harness at it and pick a Bedrock model |
| **Per sandbox, from your user** | `boat new --no-env -e AWS_BEARER_TOKEN_BEDROCK=ABSK… -e AWS_REGION=us-east-1 -e CLAUDE_CODE_USE_BEDROCK=1` |

### Claude Code on Bedrock

The sandbox gives Claude Code `CLAUDE_CODE_USE_BEDROCK=1`, `AWS_REGION`, and the key (or `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY`).

The model ids are Bedrock cross-region inference profiles on the Anthropic line:

* `us.anthropic.claude-sonnet-4-6`
* `us.anthropic.claude-opus-4-6-v1`
* `us.anthropic.claude-sonnet-4-5-20250929-v1:0`
* `us.anthropic.claude-opus-4-5-20251101-v1:0`
* `us.anthropic.claude-haiku-4-5-20251001-v1:0`
* `us.anthropic.claude-sonnet-5`
* `us.anthropic.claude-opus-5`
* `us.anthropic.claude-fable-5-2`
* `us.anthropic.claude-fable-5-1`
* `us.anthropic.claude-fable-5`
* `us.anthropic.claude-opus-4-8`
* `us.anthropic.claude-opus-4-7`

When you use the Bedrock credential, these are the only Claude Code models that boat offers. The default becomes Sonnet 4.6. The reason: inside Claude Code, the plain `sonnet` and `opus` aliases point to model ids that many AWS accounts have not enabled.

### Codex on Bedrock

The sandbox gives Codex `OPENAI_BASE_URL=https://bedrock-mantle.<region>.api.aws/v1` and the key. Codex ignores `OPENAI_BASE_URL` itself. So the agent server selects the built-in `amazon-bedrock` provider of Codex for that region. It uses the OpenAI-compatible [Mantle endpoint](https://docs.aws.amazon.com/bedrock/latest/userguide/bedrock-mantle.html) of Bedrock. Web search is off.

The model ids are the OpenAI line on Mantle:

* `openai.gpt-5.6-terra`
* `openai.gpt-5.6-sol`
* `openai.gpt-5.6-luna`
* `openai.gpt-5.5`
* `openai.gpt-5.5-2026-04-23`
* `openai.gpt-5.4`
* `openai.gpt-5.4-2026-03-05`

Codex on Bedrock needs the API key. IAM keys alone do not authenticate the OpenAI-compatible endpoint.

The list does not include the open-weight `gpt-oss` models. It also does not include the third-party models on Mantle (Kimi, MiniMax, Qwen, DeepSeek, GLM, Mistral). These models answer the `/v1` routes of Mantle, but not the `/openai/v1/responses` route that Codex calls.

### Example

```bash CLI theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat new --no-env -e AWS_BEARER_TOKEN_BEDROCK=ABSK… -e AWS_REGION=us-east-1 -e CLAUDE_CODE_USE_BEDROCK=1
boat prompt --provider claude --model us.anthropic.claude-sonnet-4-6 "Summarize this repo"
```

```bash curl theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
curl -sS -X POST "$BOAT_API_BASE/sandboxes" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"noEnv":true,"env":{"AWS_BEARER_TOKEN_BEDROCK":"ABSK…","AWS_REGION":"us-east-1","CLAUDE_CODE_USE_BEDROCK":"1"}}'
curl -sS -X POST "$BOAT_API_BASE/sandboxes/$BOAT_ID/prompt" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"provider":"claude","model":"us.anthropic.claude-sonnet-4-6","prompt":"Summarize this repo"}'
```

```ts TypeScript theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
const created = await sandbox.create({
  noEnv: true, env: { AWS_BEARER_TOKEN_BEDROCK: "ABSK…", AWS_REGION: "us-east-1", CLAUDE_CODE_USE_BEDROCK: "1" },
});
await sandbox.prompt({
  sandboxId: created.sandbox.id,
  provider: "claude", model: "us.anthropic.claude-sonnet-4-6", prompt: "Summarize this repo",
});
```

```python Python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
created = sandbox.create(create_sandbox_request=CreateSandboxRequest(no_env=True, env={"AWS_BEARER_TOKEN_BEDROCK": "ABSK…", "AWS_REGION": "us-east-1", "CLAUDE_CODE_USE_BEDROCK": "1"}))
sandbox.prompt(created.sandbox.id, PromptRequest(provider="claude", model="us.anthropic.claude-sonnet-4-6", prompt="Summarize this repo"))
```

### Model access is granted per AWS account and region

The lists above show what Amazon Bedrock offers for each harness. They do not show what your account can call today. Bedrock grants model access per AWS account and per region. boat lists a model as soon as Bedrock serves it, including frontier models that AWS has not granted to you yet. Your access to a model is between your account and AWS.

To request access:

1. Open the [Amazon Bedrock console](https://console.aws.amazon.com/bedrock/) in the region that your credential uses.
2. Go to **Model catalog**.
3. Find the model.
4. Choose **Request model access**.

Some models ask for a short use case form. AWS approves these, so the approval is not instant. Access in one region does not carry to another region.

If you pick a model that your account cannot use, the prompt fails. The error names the model, the reason and the fix. For example:

```text theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
Amazon Bedrock has not granted this AWS account access to anthropic.claude-opus-5. Bedrock grants
model access per AWS account and per region, so a model in the sandbox catalog still has to be enabled
on your side: open the Amazon Bedrock console in the region this sandbox's credential uses, find
anthropic.claude-opus-5 in the Model catalog, request access, and retry once AWS approves it. Pick a
model you already have access to in the meantime.
```

Two related failures show different errors:

| Cause | What you see |
| - | - |
| AWS rejects the key | An authentication error. The harness names the endpoint it called |
| The region prefix of the model id does not match the region of your credential | `The provided model identifier is invalid` |

The `us.` profiles above work only from US regions. From `eu-west-1`, pass `eu.anthropic.claude-sonnet-4-6` instead. The same applies to `au.` and `jp.`. A `global.` prefix works from any supported source region. It needs a wider IAM policy. Read [global cross-region inference](https://docs.aws.amazon.com/bedrock/latest/userguide/global-cross-region-inference.html).

## Mistral

Mistral Vibe runs the models of Mistral. pi, OpenCode and Prime Agent run the same models on the same credential. They also run them through OpenRouter or LLM Gateway, on those keys.

| Source | How |
| - | - |
| **Your account** | Agents & Proxying: the Mistral Vibe subscription row (Sign in) or the Mistral API key row |
| **Per sandbox, from your user** | `boat new --no-env -e MISTRAL_API_KEY=…` |

| Harness | Model ids |
| - | - |
| Mistral Vibe | `mistral-large-4` (default), `mistral-medium-3.5`, `mistral-small-4`. Reasoning levels are `none` and `high`, the two levels the Mistral API accepts |
| pi, OpenCode, Prime Agent | The same ids plus `mistral-large-3` on the Mistral credential. `openrouter:mistralai/mistral-large-4-0` and the other OpenRouter ids on an OpenRouter key. `llmgateway:mistral-large-4` and the other LLM Gateway ids on an LLM Gateway key |

When both Mistral credentials are on, boat uses the subscription key. So usage goes to the Vibe quota of your plan first.

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat prompt --provider mistral "Summarize this repo"
boat prompt --provider pi --model mistral-large-4 "Now review the diff"
```

## Grok (xAI)

pi, OpenCode and Prime Agent run the Grok models of xAI with their built-in xAI provider. Claude Code and Codex do not: xAI has no endpoint that either harness can call as it is.

| Source | How |
| - | - |
| **Your account** | Agents & Proxying: the Grok subscription row (Sign in, then confirm the code on accounts.x.ai) or the xAI API key row |
| **Per sandbox, from your user** | `boat new --no-env -e XAI_API_KEY=…` |

Model ids: `grok-4.7`, `grok-4.6`, `grok-build-0.1`. When both xAI credentials are on, boat uses the subscription. boat renews the sign-in. The sandbox gets the access token only, never the renew token.

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat prompt --provider opencode --model grok-4.7 "Summarize this repo"
```

## OpenCode Go and pay-as-you-go

One [OpenCode key](https://opencode.ai/console) (`oc_sk_…`) covers the [Go plan](https://opencode.ai/go) and pay-as-you-go credits. pi, OpenCode and Prime Agent use it.

| Plan | Model ids |
| - | - |
| Go (pi and OpenCode only: Go refuses Prime Agent, which does not send the session header Go requires) | `opencode-go:kimi-k3`, `opencode-go:glm-5.3`, `opencode-go:qwen3.8-max`, `opencode-go:deepseek-v4-pro`, `opencode-go:minimax-m3`, `opencode-go:mimo-v2.6-pro`, `opencode-go:grok-4.7`, `opencode-go:gpt-6-luna` |
| Pay-as-you-go | `opencode:claude-opus-5-5`, `opencode:claude-sonnet-5-5`, `opencode:gpt-6.1-sol`, `opencode:gemini-4-argon`, `opencode:gemini-4-neon`, `opencode:gemini-4-carbon`, `opencode:gemini-4-hydrogen` |

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat new --no-env -e OPENCODE_API_KEY=oc_sk_…
boat prompt --provider pi --model opencode-go:kimi-k3 "Summarize this repo"
```

## Google Gemini and Antigravity

Two harness groups run the Gemini models of Google:

| Harness | Credential | Model ids |
| - | - | - |
| pi, OpenCode, Prime Agent | Google AI Studio API key | `google:gemini-4-neon`, `google:gemini-4-carbon`, `google:gemini-4-hydrogen`, `google:gemini-4-argon`, `google:gemini-3.8-flash`, `google:gemini-3.5-flash-lite` |
| Antigravity (the Antigravity CLI of Google, `agy`) | Google AI Studio API key, or your Google sign-in on the sandbox | `gemini-4-neon` (default), `gemini-4-carbon`, `gemini-4-hydrogen`, `gemini-4-argon`, `gemini-3.8-flash`, `gemini-3.7-flash`, `gemini-3.6-flash` |

pi, OpenCode and Prime Agent also reach Gemini models on an OpenRouter, LLM Gateway or OpenCode key. `boat prompt --help` lists the ids.

### With a Google AI Studio API key

| Source | How |
| - | - |
| **Your account** | Agents & Proxying, the Google AI Studio API key row. Or `boat ai profile set-key <profile> gemini-api-key` |
| **Per sandbox, from your user** | `boat new --no-env -e GEMINI_API_KEY=… -e GOOGLE_GENERATIVE_AI_API_KEY=…` |

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat prompt --provider antigravity "Summarize this repo"
boat prompt --provider pi --model google:gemini-4-neon "Now review the diff"
```

The [AI credentials proxy](/ai-credentials#the-ai-credentials-proxy) does not carry this key. While the proxy is on, boat withholds the key from sandboxes.

### With your Google AI Pro or Ultra subscription

The Antigravity harness can use the Google sign-in that you make on the sandbox. boat has no **Sign in** button for Google, and this is on purpose.

1. Open a terminal on the sandbox: `boat ssh <id>`.
2. Run `agy acp --login`. Open the link, sign in with Google, then paste the code.
3. On Agents & Proxying, turn off the Google AI Studio API key for the Antigravity harness, if you have one. With a key, Antigravity uses the key.
4. Run `boat prompt --provider antigravity "…"`.

What to know:

* boat runs the official `agy` binary and talks to it as a client. boat does not change it.
* Antigravity keeps the sign-in in the keyring of that sandbox. boat never reads, copies or stores your Google token.
* The sign-in is for one sandbox. Sign in again on each new sandbox. A fork or a restored sandbox can ask you to sign in again.
* Without a key and without a sign-in, the prompt fails with `Authentication required`.
* pi, OpenCode and Prime Agent cannot use the subscription. Google permits third-party agents on an API key only.

> [!WARNING]
>
> Use the subscription only for your own interactive work, with your own Google account. The [Antigravity FAQ](https://antigravity.google/docs/faq) says that Google does not support `agy` inside other applications on consumer plans, and that Google can suspend an account. For unattended work, a team or a product, use the Google AI Studio API key.
