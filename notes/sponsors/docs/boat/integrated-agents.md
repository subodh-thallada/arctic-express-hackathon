<!-- Source: https://docs.boat.dev/integrated-agents | fetched 2026-12-02 | verbatim copy -->

# Integrated agents
Source: https://docs.boat.dev/integrated-agents

Run Claude Code, Codex and five other coding agents inside a sandbox with boat prompt. boat keeps memory, streams events and runs tasks in parallel.

Every sandbox has seven coding-agent harnesses, installed and ready: **Claude Code, Codex, pi, OpenCode, Prime Agent, Kimi Code, and Mistral Vibe**. Run `boat prompt` to give one of them a task.

**1. Connect a key or a subscription**

Open [Agents & Proxying](https://boat.dev/dashboard?tab=agents) and sign in to Claude or ChatGPT, or paste an API key. Do this one time. Without it, a prompt fails with `409 provider_not_configured`. Read [Keys and subscriptions](/integrated-agents/keys).

**2. Give the agent a task**

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat new
boat prompt <id> "Add tests for the billing module"
```

The command prints the work of the agent until the turn ends.

To run the agent on your own GitHub repository, read [Run a coding agent on your repo](/recipes/agent-on-repo). To run many agents at once, read [Run many agents in parallel](/recipes/parallel-agents).

boat does these things for you:

* It streams back what the agent does.
* It keeps the memory of the agent.
* It runs many tasks at the same time.
* It keeps the tasks when the sandbox stops and resumes.
* It lets you change the model or the harness during a task.

Nothing here is hidden. It is the code you would write if you put an agent on a bare cloud computer. This page shows that code, how boat does it, and where you add your own instructions, tools, keys or harness.

## What boat builds for you

| You would have to build | boat does it with |
| - | - |
| Install the harness, keep it updated | Seven harnesses, installed and updated on every sandbox |
| Give it API keys, or the keys of your user | Your keys from [Agents & Proxying](https://boat.dev/dashboard?tab=agents), or per-sandbox keys with `boat new -e`. Read [Keys and subscriptions](/integrated-agents/keys) |
| Keep real keys out of a sandbox that other people use | Placeholder keys through the AI credentials proxy. Read [AI credentials](/ai-credentials) |
| Start the harness with a prompt in the right directory | `boat prompt "…"` / `POST /prompt`. It runs in `/home/user` |
| Capture stdout, parse tool calls, stream them to your UI | `boat events --follow` / `GET /events`: structured prompt, response, and tool-call events. Read [Stream events](/integrated-agents/conversations#stream-events) |
| Keep the session id, so the next prompt continues the thread | A **conversation**. boat keeps the history and the harness session |
| Run two tasks at once without a session collision | Many parallel conversations per sandbox, each with its own harness process |
| Send SIGINT to the right process | `boat interrupt --convo <id>`. To change the task without a stop, use `boat steer` |
| Type to the agent while it works, for each harness | `boat steer "…"` / `POST /steer`. Read [Steer a running turn](/integrated-agents/steering) |
| Save sessions to disk, so a reboot loses nothing | Conversations survive `boat stop`, `boat resume`, `boat fork` |
| Let the user pick a model or a thinking level | `--model`, `--reasoning-effort`, `--fast` and `--ultrafast` on every prompt |
| Let the user pick a harness, and keep the context when they change it | `--provider` on every prompt. The conversation history carries across |
| Add house rules, MCP servers, skills, tools | Ordinary harness config files in the sandbox home. Read [Customize the harness](/integrated-agents/customize) |
| Attach a screenshot or a file | `boat prompt --attach` |
| Let the agent see and use a real screen | The `computer` tools, on every harness. Read [Computer use](/integrated-agents/computer-use) |

You can still do each of these by hand. boat never stops you. Run `boat ssh` and run what you want. Read [Bring your own harness](/integrated-agents/customize#bring-your-own-harness).

## How it fits together

```mermaid theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
%%{init: {"theme": "base", "fontFamily": "IBM Plex Mono", "themeVariables": {"fontFamily": "IBM Plex Mono", "fontSize": "14px", "primaryColor": "#F1F3F9", "primaryBorderColor": "#263FA9", "primaryTextColor": "#060606", "secondaryColor": "#E0E3F2", "tertiaryColor": "#FEFEFE", "lineColor": "#060606", "textColor": "#060606", "mainBkg": "#F1F3F9", "nodeBorder": "#263FA9", "clusterBkg": "#FEFEFE", "clusterBorder": "#C4C4C4", "edgeLabelBackground": "#FEFEFE", "actorBkg": "#F1F3F9", "actorBorder": "#263FA9", "actorTextColor": "#060606", "actorLineColor": "#9E9E9E", "signalColor": "#060606", "signalTextColor": "#060606", "labelBoxBkgColor": "#F1F3F9", "labelBoxBorderColor": "#263FA9", "noteBkgColor": "#E0E3F2", "noteBorderColor": "#E0E3F2", "noteTextColor": "#060606", "sectionBkgColor": "#F1F3F9", "altSectionBkgColor": "#FEFEFE", "taskBkgColor": "#263FA9", "taskBorderColor": "#263FA9", "taskTextColor": "#FEFEFE", "gridColor": "#E0E0E0"}, "flowchart": {"padding": 16, "nodeSpacing": 48, "rankSpacing": 48, "curve": "linear"}, "sequence": {"boxMargin": 16, "actorMargin": 48, "noteMargin": 16, "messageMargin": 32, "mirrorActors": false}, "state": {"padding": 16}, "gantt": {"barHeight": 24, "barGap": 8, "fontSize": 14, "sectionFontSize": 14}}}%%
flowchart TD
  You["You: CLI, API, SDK"]
  subgraph Backend["boat backend"]
    Q["Queue prompts<br/>pick harness + model"]
    E["Collect events"]
  end
  subgraph boat["Your Sandbox"]
    AS["Agent server<br/>(always on)"]
    A["Conversation A<br/>claude process"]
    B["Conversation B<br/>pi process"]
    C["Conversation C<br/>codex process"]
    D[("/home/user<br/>files, config, sessions")]
  end
  You -- "boat prompt" --> Q --> AS
  AS --> A & B & C
  A & B & C --> D
  AS -- "events" --> E -- "boat events" --> You
```

* Every sandbox runs a small agent server. It is always on.
* Each **conversation** has one harness process and one history.
* The harnesses are ordinary processes. They run as `user` in `/home/user`.
* They read ordinary config files and credentials. So you can look at all of it and replace all of it.

## Learn more

> [card] [Harnesses and models](/integrated-agents/harnesses-and-models)
>
> The seven harnesses, their models, the live model catalog, and fast mode.

> [card] [Keys and subscriptions](/integrated-agents/keys)
>
> Your keys or the keys of your users. Subscriptions, DeepSeek, Amazon Bedrock and Mistral.

> [card] [AI credentials and proxy](/ai-credentials)
>
> Credential profiles, a second account when one runs out, and placeholder keys for shared sandboxes.

> [card] [Conversations](/integrated-agents/conversations)
>
> Agent memory, parallel conversations, the prompt lifecycle, and a change of harness.

> [card] [Steer a running turn](/integrated-agents/steering)
>
> Send a new message to an agent while it works, without a stop.

> [card] [Computer use](/integrated-agents/computer-use)
>
> The agent sees and uses the sandbox desktop. Tools, config files and checks.

> [card] [Customize the harness](/integrated-agents/customize)
>
> House rules, MCP servers, skills, tools, and your own harness.

## Reference

* CLI flags: [`boat prompt`](/cli-reference#boat-prompt-id), [`boat conversations`](/cli-reference#boat-conversations-id), `boat steer`, `boat events --follow --convo`, `boat interrupt --convo`. All are in the [CLI reference](/cli-reference).
* API: [Prompt](/api/reference/agent/prompt-sandbox-agent), [Conversations](/api/reference/agent/list-sandbox-conversations), [Events](/api/reference/agent/list-sandbox-events), [Steer](/api/reference/agent/steer-a-running-turn), [Interrupt](/api/reference/agent/interrupt-running-agent-work), with the same `new`, `conversationId`, and `conversation` fields. `provider` is optional on a prompt. Without it, boat uses the default harness from Agents & Proxying.
* SDKs: [Python](/sdks/python), [TypeScript](/sdks/typescript)
* Build a product on top: [SDKs](/sdks/overview), [Sandbox per user](/platform-guide)
* Drive boat from Claude Code, Codex or Cursor on your computer: [Use boat from your coding agent](/ai-tools)
