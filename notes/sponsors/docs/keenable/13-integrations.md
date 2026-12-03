<!-- Verbatim pages from https://docs.keenable.ai/llms-full.txt, fetched 2026-12-02. Pages: integrations, integrations/ag2, integrations/agentfield, integrations/agno, integrations/antigravity, integrations/anythingllm, integrations/baseten, integrations/career-ops, integrations/cerebras, integrations/chatgpt, integrations/claude-octopus, integrations/codex, integrations/cognee, integrations/composio, integrations/convex, integrations/cowagent, integrations/crewai, integrations/cursor, integrations/de-anthropocentric-research-engine, integrations/deepseek-harness, integrations/devin-desktop, integrations/dify, integrations/directories, integrations/frontier-agent, integrations/gajae-code, integrations/gemini, integrations/google-adk, integrations/gpt-researcher, integrations/haystack, integrations/hermes-agent, integrations/hyperresearch, integrations/ketch, integrations/langchain, integrations/langflow, integrations/lazyllm, integrations/librechat, integrations/lightpanda, integrations/llamaindex, integrations/mastra, integrations/mcporter, integrations/n8n, integrations/nanobot, integrations/nemo-agent-toolkit, integrations/npcpy, integrations/obscura, integrations/octotools, integrations/oh-my-pi, integrations/omnigent, integrations/omniroute, integrations/openclaude, integrations/openclaw, integrations/opencode, integrations/openrouter, integrations/pi, integrations/pipecat, integrations/pipeshub, integrations/praisonai, integrations/qwen-audio-agent, integrations/qwen-mm-plugins, integrations/ragflow, integrations/rakazo, integrations/replit, integrations/rl-eval-environments, integrations/scalekit, integrations/searxng, integrations/spider, integrations/tavus, integrations/tgpt, integrations/tines, integrations/tooluniverse, integrations/vellum-assistant, integrations/vercel, integrations/web-search-plus, integrations/weknora, integrations/zeroclaw -->

# Keenable integrations for agents and AI tools
Source: https://docs.keenable.ai/integrations

Connect Keenable web search and page fetch to Claude Code, Cursor, Codex, LangChain, the Vercel AI SDK and other agent tools. Many work without an API key.

Add Keenable web search and page fetch to the agents and AI tools you already use. Many integrations work without a key. The ones that take a key all use the same Keenable API key, so one key covers your whole stack. See [Authentication](/authentication).

> [!NOTE]
>
> To have your agent install Keenable itself, send it this prompt: `Read https://app.keenable.ai/SKILL.md and install this skill.`

## MCP server

Point any MCP-compatible client at `https://api.keenable.ai/mcp` for web search and page-fetch tools. See the [MCP server reference](/mcp-server) for one-click install links (Cursor, VS Code) and per-client setup (Claude Code, Codex, Claude Desktop, Claude connectors).

The server is also listed in the [Antigravity Plugin Marketplace](/integrations/antigravity), [OpenAI Plugins Directory](/integrations/chatgpt), [Claude Connectors Directory](/integrations/claude), the [official MCP Registry](https://registry.modelcontextprotocol.io/v0/servers?search=ai.keenable), the GitHub MCP Registry, Glama, PulseMCP and others. See [MCP registries and directories](/integrations/directories) for every listing and its install command.

## Featured

> [card] [Claude Code](/integrations/claude#claude-code)
>
> One `claude mcp add` command, plus the setting that turns off Claude Code's own web search.

> [card] [Codex](/integrations/codex)
>
> `config.toml` or the plugin listing, plus the line that turns off Codex's own web search.

> [card] [Cursor](/integrations/cursor)
>
> One-click MCP install, plus the setting that turns off Cursor's own search.

> [card] [Vercel AI SDK](/integrations/vercel)
>
> `@keenable/ai-sdk`: keyless search and fetch for `generateText` and `streamText`.

> [card] [LangChain](/integrations/langchain)
>
> `langchain-keenable` tools, listed next to Exa and Tavily in LangChain's docs.

> [card] [CrewAI](/integrations/crewai)
>
> Official SDK as a CrewAI tool. Keyless by default.

> [card] [LlamaIndex](/integrations/llamaindex)
>
> `KeenableToolSpec` for search and read in LlamaIndex agents.

> [card] [OpenRouter](/integrations/openrouter)
>
> Search and fetch for any OpenRouter model, from Python, the AI SDK or MCP.

> [card] [Google Antigravity](/integrations/antigravity)
>
> Day-one plugin in Antigravity's Plugin Marketplace. Keyless search, fetch and skill.

> [card] [ChatGPT](/integrations/chatgpt)
>
> Published in OpenAI's Plugins Directory for ChatGPT and Codex.

## Available now

### Inference providers

| Integration | Description |
| - | - |
| [Baseten](/integrations/baseten) | Server-side tools on Baseten Model APIs, with no client and no key. |
| [OpenRouter](/integrations/openrouter) | Search and fetch tools for any OpenRouter model, from Python, the AI SDK or the Agent SDK over MCP. |
| [Cerebras](/integrations/cerebras) | Keenable SDK with Cerebras Inference: cited answers from one search, or tool calling with `TOOLS`. |
| [OmniRoute](/integrations/omniroute) | Self-hosted AI gateway: `provider: "keenable-search"` on its `/v1/search` and `/v1/web/fetch`. No key needed. |

### Frameworks & SDKs

| Integration | Description |
| - | - |
| [Vercel AI SDK](/integrations/vercel) | `@keenable/ai-sdk`: keyless search and fetch for `generateText` and `streamText`, plus Vercel Connect. |
| [Agno](/integrations/agno) | `KeenableTools` built into Agno: search and read, no key required. |
| [AG2](/integrations/ag2) | `KeenableSearchToolkit` built into AG2: `keenable_search` and `keenable_fetch`, no key required. |
| [Composio](/integrations/composio) | Keenable toolkit in Composio: search and fetch next to your agent's other apps, with the user's key or keyless. |
| [CrewAI](/integrations/crewai) | Official SDK as a CrewAI tool. Keyless by default. |
| [Google ADK](/integrations/google-adk) | Remote MCP toolset for Google's Agent Development Kit. |
| [Haystack](/integrations/haystack) | Listed in the Haystack integrations catalog. |
| [LangChain](/integrations/langchain) | `langchain-keenable`, listed in the LangChain docs. |
| [LazyLLM](/integrations/lazyllm) | `KeenableSearch` search tool in LazyLLM, no key required. |
| [LlamaIndex](/integrations/llamaindex) | `KeenableToolSpec` for search and read. |
| [Mastra](/integrations/mastra) | `@keenable/mastra` search and fetch tools. |
| [mcporter](/integrations/mcporter) | MCP CLI and runtime: a `keenable` server entry in `mcporter.json`, no key required. |
| [NVIDIA NeMo Agent Toolkit](/integrations/nemo-agent-toolkit) | `keenable__search` / `keenable__fetch`. |
| [OctoTools](/integrations/octotools) | `Keenable_Search_Tool` in the OctoTools toolbox, with site and date filters and no key. |
| [PraisonAI](/integrations/praisonai) | `keenable_search` in `praisonai-tools`, no key required. |
| [Scalekit](/integrations/scalekit) | Keenable MCP connector in AgentKit: users sign in to Keenable once, Scalekit keeps the tokens. |
| [Spider](/integrations/spider) | `KeenableProvider` in the Spider Rust crawler, behind the `search_keenable` feature. No key required. |
| [ToolUniverse](/integrations/tooluniverse) | `backend="keenable"` on the `web_search` tool, no key required. |
| [RL and eval environments](/integrations/rl-eval-environments) | SkillOpt OfficeQA (`env.search_mode=keenable`) and Halo GRPO search environments (`search_backend: keenable`). |
| [AgentField](/integrations/agentfield) | Deep research agent example: `SEARCH_PROVIDER=keenable`. No account or key needed. |
| [npcpy](/integrations/npcpy) | Python agent library: `search_web(provider="keenable")` and `search_keenable`. No key needed. |

### Coding agents

| Integration | Description |
| - | - |
| [Codex](/integrations/codex) | Setup through `config.toml` or the plugin listing, plus the one line that stops the built-in search from taking over. |
| [Cursor](/integrations/cursor) | One-click link, `mcp.json` or `keenable configure-mcp --cursor`, plus the setting that turns off Cursor's own web search. |
| [DeepSeek Harness](/integrations/deepseek-harness) | Plugin for the built-in `web_search` and `web_fetch`, with any model and no key. |
| [Google Antigravity](/integrations/antigravity) | Day-one listing in the [Plugin Marketplace](https://antigravity.google/docs/marketplace): search, page fetch and a web lookup skill, no key. |
| [OpenCode](/integrations/opencode) | Native tools, no CLI or login step. |
| [Pi](/integrations/pi) | Web search and page fetch for the Pi coding agent. |
| [Devin Desktop](/integrations/devin-desktop) | Formerly Windsurf. MCP via `mcp_config.json` or `keenable configure-mcp --devin`. |
| [oh-my-pi](/integrations/oh-my-pi) | Terminal coding agent: `web/keenable` as the `web` model role for its `web_search` tool. |
| [OpenClaude](/integrations/openclaude) | Open-source coding agent CLI: `/search keenable` or `WEB_SEARCH_PROVIDER=keenable`. No key needed. |
| [FrontierAgent](/integrations/frontier-agent) | Terminal agent: `WEB_SEARCH_PROVIDER=keenable` for its `web_search` tool, up to 50 results. No key needed. |
| [Claude Octopus](/integrations/claude-octopus) | Claude Code plugin: `OCTOPUS_RESEARCH_WEB_SEARCH=keenable` gives every research perspective the top results. |
| [Gajae-Code](/integrations/gajae-code) | Coding-agent harness (`gjc`): `providers.webSearch` set to `keenable`. No key needed. |

### Chat apps

| Integration | Description |
| - | - |
| [AnythingLLM](/integrations/anythingllm) | Built-in web search provider for agents, no key required. |
| [ChatGPT](/integrations/chatgpt) | Published in OpenAI's Plugins Directory, and how to keep ChatGPT's own web search out of the way. |
| [Claude](/integrations/claude) | Listed in Claude's connector directory, plus Claude Code, and how to keep Claude's own web search out of the way. |
| [Gemini](/integrations/gemini) | Add Keenable to the Gemini app and Gemini CLI, and keep Gemini CLI's own web search from competing with it. |
| [CowAgent](/integrations/cowagent) | Built-in `web_search` provider, keyless once you add it in the console. |
| [LibreChat](/integrations/librechat) | Built-in search provider and scraper, so the whole web-search stack runs without a key. |
| [tgpt](/integrations/tgpt) | Terminal chat: `--search-provider keenable` for find mode, or the `web_search_keenable` tool. No key needed. |

### Low-code builders

| Integration | Description |
| - | - |
| [Convex](/integrations/convex) | `@keenable/convex`: `search` and `fetch` component actions. |
| [Dify](/integrations/dify) | Search and page fetch in the Dify marketplace. |
| [Langflow](/integrations/langflow) | Drag-and-drop search component. |
| [n8n](/integrations/n8n) | Community node with Search and Fetch Page operations. |
| [RAGFlow](/integrations/ragflow) | Built into the visual agent builder. |
| [Replit](/integrations/replit) | One-click MCP server for Replit Agent, signed in to your Keenable account. |
| [Tines](/integrations/tines) | HTTP Request actions for search and page fetch in Tines stories, no key to start. |

### Search & RAG

| Integration | Description |
| - | - |
| [de-anthropocentric research engine](/integrations/de-anthropocentric-research-engine) | Listed among the engine's recommended MCP servers; you add the entry yourself. |
| [GPT Researcher](/integrations/gpt-researcher) | `gpt-researcher-keenable` retriever plugin, `RETRIEVER=keenable`. |
| [Hermes Agent](/integrations/hermes-agent) | Built-in web backend for `web_search` and `web_extract`, keyless. |
| [ketch](/integrations/ketch) | Built into the Go CLI, zero-config. |
| [Lightpanda](/integrations/lightpanda) | The keyless engine behind the headless browser's `search` tool. |
| [Nanobot](/integrations/nanobot) | Built-in search provider, no key required. |
| [Omnigent](/integrations/omnigent) | Built-in backend for the `web_search` tool. |
| [OpenClaw](/integrations/openclaw) | Installable from ClawHub or npm. |
| [PipesHub](/integrations/pipeshub) | Web search provider for PipesHub assistants, set in workspace settings or the admin API. No key required. |
| [Rakazo](/integrations/rakazo) | Built-in provider for the `web_search` and `web_fetch` bot tools, no key needed. |
| [SearXNG](/integrations/searxng) | Core engine, shortcut `!keen`. |
| [Vellum Assistant](/integrations/vellum-assistant) | Built-in provider, selected in `config.json`. |
| [web-search-plus (Hermes)](/integrations/web-search-plus) | Community plugin for the Hermes agent. |
| [WeKnora (Tencent)](/integrations/weknora) | Built into Tencent WeKnora. |
| [ZeroClaw](/integrations/zeroclaw) | Built-in provider for `web_search_tool`, selected in `config.toml`. |
| [career-ops](/integrations/career-ops) | Job search pipeline: plugin that finds postings on employers' ATS pages, as a command or a `portals.yml` provider. |
| [Obscura](/integrations/obscura) | Headless browser MCP server: `OBSCURA_WEB_SEARCH=keenable` adds a `web_search` tool. No key needed. |
| [hyperresearch](/integrations/hyperresearch) | Deep-research pipeline for Claude Code and Codex: `[web] provider = "keenable"` for search and fetch. |
| [Qwen-MM-Plugins](/integrations/qwen-mm-plugins) | Qwen's multimodal plugins: `QWEN_MM_SEARCH_BACKEND=keenable` for `web_search` and `web_extractor`. |

### Memory

| Integration | Description |
| - | - |
| [cognee](/integrations/cognee) | Web-fetch backend for URL ingestion into graph memory, built into cognee 1.5+. |

### Voice agents

| Integration | Description |
| - | - |
| [Pipecat](/integrations/pipecat) | `KeenableWebSearch`, tuned for voice latency. |
| [Tavus](/integrations/tavus) | One API tool gives a video PAL live web search, no key to start. |
| [Qwen Audio Agent](/integrations/qwen-audio-agent) | Realtime voice assistant: `QWEN_AUDIO_WEB_SEARCH_PROVIDER=keenable`, the Keenable MCP preset. No key needed. |

## Also works with

Keenable is built into these projects too. Each one sets up Keenable in its own settings, so there is no separate page here.

| Integration | Description |
| - | - |
| [Codexia](https://github.com/milisp/codexia/pull/153) | Desktop app for Codex and Claude Code. Add Keenable under **Plugins → Connectors**, no key needed. Since v0.58.0. |
| [Fly.io Sprites](https://fly.io/sprites/ecosystem/) | Search from Sprites through Fly's connector gateway, so the key never sits on the VM. Uses your API key. |
| [pi-web-access](https://github.com/nicobailon/pi-web-access#configuration) | Web search extension for Pi. Set `provider: "keenable"` in `web-search.json`, no key needed. Since 0.36.0. |
| [DeepChat](https://github.com/ThinkInAIXYZ/deepchat/pull/2437) | Desktop chat app. `keenable-search` is in the built-in MCP server list, off until you turn it on, no key needed. Since v1.1.4. |
| [DB-GPT](https://github.com/eosphoros-ai/DB-GPT/blob/main/docs/docs/application/mcp_connectors.md) | **Keenable Search** connector template on the **Connectors** page: activate it with `https://api.keenable.ai/mcp`, no key needed. Since v0.8.3. |
| [LocalAI](https://github.com/mudler/LocalAI/blob/master/docs/content/features/chats-and-agents/web.md) | Search provider in LocalAI's Web add-on. An administrator adds Keenable to the provider order; a key is optional. Since v5.0.0. |
| [genoffice](https://github.com/genspark-ai/genoffice) | Office suite with AI. Keenable is a web search provider under AI Media & Search in its settings, no key needed. |
| [OpenFilm](https://github.com/openfilm/openfilm/pull/312) | AI film studio. Keenable is a web search and fetch provider under More in Settings > Providers, no key needed. |
| [trueforge](https://github.com/truefoundry/trueforge/pull/1133) | Keenable is a keyless remote server in trueforge's MCP catalog. Add an `X-API-Key` header for higher limits. |
| [Raven](https://github.com/EverMind-AI/Raven/pull/1088) | Multi-agent harness. Set `tools.web.search.provider` and `tools.web.fetch.provider` to `keenable` in its settings. No key needed. |
| [Coral](https://github.com/withcoral/coral/tree/main/apps/reef/recipes/keenable) | Keenable recipe in Coral's catalog: the hosted MCP server with public access by default, or an API key. Since v1.4.0. |
| [weft](https://github.com/WeaveMindAI/weft/pull/85) | Workflow nodes `KeenableSearch` and `KeenableFetchPage`, keyless unless a `KeenableAccess` node is wired. |

## Request an integration

Zed, Warp, Kiro, fx and v0 connect over MCP. Their config keys are in the [MCP server](/mcp-server#other-mcp-clients) client table.

To request an integration, [get in touch](https://keenable.ai/contact).


---

# AG2 web search toolkit
Source: https://docs.keenable.ai/integrations/ag2

Give AG2 agents web search and page fetch with KeenableSearchToolkit, built into AG2 1.2.2 and later, with no API key required.

*Toolkit in AG2*

`KeenableSearchToolkit` gives AG2 agents two tools: `keenable_search` for web search and `keenable_fetch` for reading a page as markdown. It ships in [AG2](https://github.com/ag2ai/ag2) itself and talks to the Keenable REST API over `httpx`, which AG2 already depends on, so there is no extra package. It runs without an API key.

→ [KeenableSearchToolkit in the AG2 repository](https://github.com/ag2ai/ag2/blob/main/ag2/extensions/tools/search/keenable.py) · [AG2's Keenable Search page](https://docs.ag2.ai/docs/user-guide/extensions/tools/search/keenable/)

## Install

`KeenableSearchToolkit` ships in AG2 1.2.2 and later. Install AG2 with the extra for your model provider. The example uses OpenAI:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install -U "ag2[openai]>=1.2.2"
```

Current AG2 releases need Python 3.11 or later. Set `OPENAI_API_KEY` for the model, or pass another provider's config to `Agent(config=...)`.

## Give it to an agent

Add `KeenableSearchToolkit()` to the agent's tools. It registers both `keenable_search` and `keenable_fetch`:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import asyncio

from ag2 import Agent
from ag2.config import OpenAICompletionsConfig
from ag2.extensions.tools.search import KeenableSearchToolkit

agent = Agent(
    "researcher",
    prompt="Answer with the URLs of the pages you used.",
    config=OpenAICompletionsConfig(model="gpt-4o-mini"),
    tools=[KeenableSearchToolkit()],
)


async def main() -> None:
    reply = await agent.ask("What changed in the latest Python release?")
    print(reply.body)


asyncio.run(main())
```

The reply cites the pages the agent found. Each `keenable_search` result has `title`, `url`, `snippet` and `acquired_at`, the time Keenable last indexed the page. `keenable_fetch` returns the page's `url`, `title`, `content` as markdown, `author` and `published_at`. The last two are empty when unknown.

## Give it search only

Each tool is a factory method on the toolkit. Pass only `toolkit.search()` to keep the agent to one site and a set number of results:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
toolkit = KeenableSearchToolkit()

agent = Agent(
    "researcher",
    config=OpenAICompletionsConfig(model="gpt-4o-mini"),
    tools=[toolkit.search(site="docs.python.org", max_results=10)],
)
```

`toolkit.fetch()` returns the fetch tool on its own. Both methods also take `name` and `description` to rename the registered tool.

## Options

| Parameter | Default | What it does |
| - | - | - |
| `api_key` | `None` | Keenable API key, sent as `X-API-Key`. If unset, the toolkit reads `KEENABLE_API_KEY` at call time. If neither is set, it calls the keyless `/v1/search/public` and `/v1/fetch/public` endpoints. |
| `max_results` | API default, `10` | Number of search results, from 1 to 50. |
| `site` | `None` | Domain to restrict search results to, such as `"docs.python.org"`. |
| `published_after` | `None` | Only pages published on or after this date, as `YYYY-MM-DD`. |
| `snippet_max_length` | `1000` | Approximate characters of page text per result. Use `keenable_fetch` to read a whole page. |
| `base_url` | `"https://api.keenable.ai"` | API root, for routing through your own gateway. |
| `timeout` | `60.0` | Request timeout in seconds. |
| `proxy` | `None` | Proxy URL for the outgoing connection. |
| `verify` | `True` | Verify the server's TLS certificate. |

If Keenable returns an error, the tool raises `httpx.HTTPStatusError` with Keenable's error message. On `429`, the message includes the `Retry-After` value. See [Errors](/errors).

> [!NOTE]
>
> Without a key, calls run on the shared public tier at [lower rate limits](/rate-limits). Set `KEENABLE_API_KEY`, or pass `KeenableSearchToolkit(api_key=...)`, to use your organization's limits and remove the hourly cap. See [API keys](/api-keys).

## Related pages

> [card] [Composio](/integrations/composio)
>
> Keenable as a Composio toolkit: your agent searches the web and reads pages through Composio, next to the other apps it uses there.

> [card] [Agno](/integrations/agno)
>
> Give Agno agents web search and page reading with KeenableTools, a toolkit built into Agno, with no API key required.

> [card] [CrewAI](/integrations/crewai)
>
> Give CrewAI agents Keenable web search with a small tool that wraps the official Python SDK. It runs without an API key, or with your key's limits.

> [card] [Overview](/sdks)
>
> Install the official Keenable SDK for Python, TypeScript, Go or Rust with one command, search with no key, then add fetch, tool calling and Monitors.


---

# AgentField deep research agent with Keenable
Source: https://docs.keenable.ai/integrations/agentfield

Run AgentField's deep research example on Keenable web search with SEARCH_PROVIDER=keenable. No account or API key needed.

*Search backend in an AgentField example*

AgentField's [deep research agent](https://github.com/Agent-Field/agentfield/tree/main/examples/python_agent_nodes/deep_research) breaks a research question into subtasks, searches the web for each leaf task and writes a report. Set `SEARCH_PROVIDER=keenable` and its searches go to Keenable. Tavily stays the default. Keenable needs no account or API key.

→ [Deep research agent README](https://github.com/Agent-Field/agentfield/blob/main/examples/python_agent_nodes/deep_research/README.md)

## Install

The example lives in the AgentField repository. From a clone, install its requirements:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
git clone https://github.com/Agent-Field/agentfield.git
cd agentfield
pip install -r examples/python_agent_nodes/deep_research/requirements.txt
```

## Run the agent on Keenable

Select Keenable and start the agent:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export SEARCH_PROVIDER=keenable
python examples/python_agent_nodes/deep_research/main.py
```

In a second terminal, send a research question:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST http://localhost:8080/reasoners/planning_execute_deep_research \
  -H "Content-Type: application/json" \
  -d '{
    "research_question": "What changed in the EU AI Act this year?",
    "max_depth": 3,
    "max_tasks_per_level": 5
  }'
```

The agent plans its subtasks, runs one Keenable search per leaf task and returns the synthesized report.

## Settings

| Variable | Values | Default |
| - | - | - |
| `SEARCH_PROVIDER` | `tavily`, `parallel`, `serply`, `keenable`, `outcrawl` | `tavily` |
| `KEENABLE_API_KEY` | Your Keenable API key. Optional: it lifts the keyless rate limit. | unset |

> [!NOTE]
>
> Without a key, searches run on the shared public tier at [lower rate limits](/rate-limits). A deep research run makes many searches, so export `KEENABLE_API_KEY` for larger questions. See [API keys](/api-keys).

## Related pages

> [card] [npcpy](/integrations/npcpy)
>
> Search the web from npcpy with the keenable provider for search_web, or call search_keenable directly. No API key needed, in npcpy 2.1.28 and later.

> [card] [RL and eval environments](/integrations/rl-eval-environments)
>
> Use Keenable as the search backend in SkillOpt OfficeQA rollouts and Halo GRPO search environments: one config value, opt-in, never a default.

> [card] [Vercel AI SDK](/integrations/vercel)
>
> Keyless web search and page fetch for the Vercel AI SDK (`@keenable/ai-sdk`), plus Vercel Connect to keep the API key out of environment variables.

> [card] [Tool calling](/tool-calling)
>
> Give an LLM web search and page fetch as tools. Pass the SDK's TOOLS to any OpenAI-compatible chat completions client and run each call with run_tool_call.


---

# Agno web search toolkit
Source: https://docs.keenable.ai/integrations/agno

Give Agno agents web search and page reading with KeenableTools, a toolkit built into Agno, with no API key required.

*Toolkit in Agno*

`KeenableTools` gives Agno agents Keenable web search and page reading. It ships in [Agno](https://github.com/agno-agi/agno) itself, so there is nothing extra to install, and it runs without an API key.

→ [KeenableTools in the Agno repository](https://github.com/agno-agi/agno/blob/main/libs/agno/agno/tools/keenable.py)

## Install

`KeenableTools` ships in Agno 3.1.5 and later:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install -U "agno>=3.1.5" openai
```

The examples use Agno's default OpenAI model, so set `OPENAI_API_KEY`, or pass any other model to `Agent(model=...)`.

## Give it to an agent

Add `KeenableTools()` to the agent's tools:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from agno.agent import Agent
from agno.tools.keenable import KeenableTools

agent = Agent(tools=[KeenableTools()], markdown=True)
agent.print_response("What changed in the latest Python release?")
```

`KeenableTools()` registers the `web_search` tool. Each result has its title, URL and the first 500 characters of the page text. Results come back as markdown, or as JSON if you pass `format="json"`.

## Search and read pages

Pass `all=True` to let the agent read pages too:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
agent = Agent(tools=[KeenableTools(all=True)], markdown=True)
agent.print_response("Find the Agno docs page on toolkits and summarize it, with the link")
```

`all=True` adds `fetch_url_content`, which returns a page's main content as markdown under its title. Requests to private and internal addresses are refused. Async variants are registered under the same names, so `agent.arun()` and `agent.aprint_response()` work unchanged.

## Options

| Parameter | Default | What it does |
| - | - | - |
| `api_key` | `None` | Keenable API key. If unset, the toolkit reads `KEENABLE_API_KEY`. If neither is set, it uses the keyless public endpoints. |
| `enable_search` | `True` | Register `web_search`. |
| `enable_fetch` | `False` | Register `fetch_url_content`. |
| `all` | `False` | Register both. |
| `max_results` | `5` | Default number of search results. The agent can ask for a different number per call. |
| `max_snippet_chars` | `500` | Page text kept per result. `0` keeps it all. |
| `format` | `"markdown"` | `"markdown"` or `"json"` for search results. |
| `timeout` | `30` | Request timeout in seconds. |

> [!NOTE]
>
> Without a key, calls run on the shared public tier at [lower rate limits](/rate-limits). Set `KEENABLE_API_KEY`, or pass `KeenableTools(api_key=...)`, to use your organization's limits and remove the hourly cap.

## Related pages

> [card] [AG2](/integrations/ag2)
>
> Give AG2 agents web search and page fetch with KeenableSearchToolkit, built into AG2 1.2.2 and later, with no API key required.

> [card] [Vercel AI SDK](/integrations/vercel)
>
> Keyless web search and page fetch for the Vercel AI SDK (`@keenable/ai-sdk`), plus Vercel Connect to keep the API key out of environment variables.

> [card] [Composio](/integrations/composio)
>
> Keenable as a Composio toolkit: your agent searches the web and reads pages through Composio, next to the other apps it uses there.

> [card] [Tool calling](/tool-calling)
>
> Give an LLM web search and page fetch as tools. Pass the SDK's TOOLS to any OpenAI-compatible chat completions client and run each call with run_tool_call.


---

# Google Antigravity web search plugin
Source: https://docs.keenable.ai/integrations/antigravity

Install Keenable from the Plugin Marketplace in Antigravity: web search, page fetch and a web lookup skill, with no API key.

*Plugin marketplace listing*

Give Antigravity's agents web search, page fetch and a skill for everyday web lookups. Install the Keenable plugin from **Customizations → Marketplace** in the Antigravity app, with no config file, no account and no API key. The plugin connects your agents to Keenable's hosted MCP server. It also works in the Antigravity CLI and as a Gemini CLI extension.

→ [Plugin Marketplace in Antigravity](https://antigravity.google/docs/marketplace) · [keenableai/keenable-antigravity on GitHub](https://github.com/keenableai/keenable-antigravity)

## Install from the marketplace

**1. Open the Marketplace**

In the Antigravity app, open the **Customizations** tab in the left sidebar (below **Automations**), then open the **Marketplace** tab.

**2. Find Keenable**

Search for **Keenable**, or browse **Developer Tools**.

**3. Install**

Click **+** on the card. The plugin appears under **Customizations → Installed**, where a toggle turns it off and **Uninstall** removes it. A plugin installed in the app also shows up in the Antigravity CLI.

Then ask your agent a question that needs the live web, such as:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Find the release notes for the libraries in this project since our pinned
versions and list the breaking changes.
```

The agent calls `search_web_pages` and reads the pages it finds.

> [!NOTE]
>
> Antigravity may show an **Authenticate** button next to the Keenable server. You don't need it: the tools work without signing in, on the shared public tier.

## What you get

| Tool or skill | What it does |
| - | - |
| `search_web_pages` | Ranked web results with an excerpt of each page, narrowed by site or publication date when needed. |
| `fetch_page_content` | Up to 20 URLs as clean markdown in one call, or only the part an extraction prompt asks for. |
| `keenable-web` skill | When to search, when to read a page, how to cite. |

## Other ways to install

### Antigravity CLI

Install the plugin from its repository URL:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
agy plugin install https://github.com/keenableai/keenable-antigravity
```

### From the repository

Clone the repository into your global plugins folder, or into `.agents/plugins/` of a workspace to enable the plugin for that project only:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
git clone https://github.com/keenableai/keenable-antigravity ~/.gemini/config/plugins/keenable
```

### Gemini CLI

The same repository works as a Gemini CLI extension:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
gemini extensions install https://github.com/keenableai/keenable-antigravity
```

### MCP server only

To add the two tools without the skill, put this in `~/.gemini/config/mcp_config.json` and restart Antigravity, which reads the file at startup:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "mcpServers": {
    "keenable": {
      "serverUrl": "https://api.keenable.ai/mcp-public"
    }
  }
}
```

## Higher rate limits

The plugin sends no credentials, so it runs on the shared public tier at [lower rate limits](/rate-limits). To search on your own account, create an API key in the [console](https://app.keenable.ai/console?utm_source=docs\&utm_medium=cta\&utm_campaign=antigravity\&utm_content=console) and add a second server with it in `~/.gemini/config/mcp_config.json`:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "mcpServers": {
    "keenable-account": {
      "serverUrl": "https://api.keenable.ai/mcp-public",
      "headers": {
        "X-API-Key": "keen_<your_key>"
      }
    }
  }
}
```

The skill works with either server. See [Authentication](/authentication).

## Data

The plugin connects only to `https://api.keenable.ai/mcp-public` over HTTPS. It sends search queries and requested URLs to Keenable with an `X-Keenable-Title: antigravity` header, which identifies the plugin's traffic. It sends no credentials, runs no local code or shell commands and reads no local files.

→ [Full MCP server reference](/mcp-server)

## Related pages

> [card] [OpenCode](/integrations/opencode)
>
> Give OpenCode agents web search and page fetch as native tools with the opencode-keenable plugin. Add one line to opencode.json, with no CLI or login.

> [card] [DeepSeek Harness](/integrations/deepseek-harness)
>
> Keenable web search and page fetch for DeepSeek Harness's built-in web_search and web_fetch tools, with any model and no API key.

> [card] [Pi](/integrations/pi)
>
> Give the Pi coding agent web search and page fetch with the @keenable/pi-search package, or pick Keenable in pi-web-access.

> [card] [Agent skill](/agent-skill)
>
> Install the keenable-web-search skill for keyless web search through a bundled script, with no MCP client. Or pick the docs or CLI skills, which can use a key.


---

# AnythingLLM web search provider
Source: https://docs.keenable.ai/integrations/anythingllm

Turn on Keenable, the built-in web search provider for AnythingLLM agents since v1.16.2. Pick it under Agent Skills and leave the API key empty.

*Built-in search provider*

Give your AnythingLLM agents web search with Keenable, a built-in web search provider since AnythingLLM v1.16.2. It works without an API key.

→ [The Keenable provider in AnythingLLM](https://github.com/Mintplex-Labs/anything-llm/pull/6336)

## Turn on Keenable

**1. Open the web search skill**

Open **Settings → Agent Skills** and select **Web Search**.

**2. Pick Keenable**

Switch the skill on and choose **Keenable** as the provider. Leave **API Key** empty to use the public tier, then save.

**3. Ask an agent**

In a workspace chat, start your message with `@agent` and ask something that needs the web.

## Use your API key

Paste your key (`keen_<your_key>`, from the [console](https://app.keenable.ai/console)) into **API Key (optional)** in the same panel. If you run AnythingLLM in Docker, you can set the key as an environment variable instead:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
AGENT_KEENABLE_API_KEY=keen_<your_key>
```

**Base URL** defaults to `https://api.keenable.ai`. Change it only if you route requests through a proxy.

> [!NOTE]
>
> If you don't set a key, searches run on the shared public tier at [lower rate limits](/rate-limits). A key moves them to your organization's limits and removes the hourly cap.

## Related pages

> [card] [ChatGPT](/integrations/chatgpt)
>
> Install Keenable from OpenAI's Plugins Directory to give ChatGPT web search and page fetch, and keep ChatGPT's own web search from competing with it.

> [card] [tgpt](/integrations/tgpt)
>
> Use Keenable as the web search provider in tgpt, the terminal AI chat, with SEARCH_PROVIDER=keenable. No API key needed, in tgpt 2.16.0 and later.

> [card] [Claude](/integrations/claude)
>
> Add Keenable web search to Claude from the Connectors Directory, or to Claude Code with one command, and keep Claude's own web search from competing.

> [card] [Connect your agent (MCP)](/mcp-server)
>
> Connect the Keenable MCP server to Claude Code, Cursor, Codex and other clients for web search and fetch with no key. Sign in for higher limits and Monitors.


---

# Baseten server-side web search tools
Source: https://docs.keenable.ai/integrations/baseten

Keenable web search and page fetch as server-side tools on Baseten Model APIs, called by the model inside the inference loop.

*Server-side tools*

Send one chat request to Baseten Model APIs that names Keenable's tools, and the model searches, reads the pages it picked and answers from what it read. Baseten runs the tools on its side. You don't need an MCP client, a tool loop or a Keenable API key, because Baseten meters the calls and bills them with your inference.

→ [Baseten Model APIs](https://docs.baseten.co/inference/model-apis/overview)

## Install

### Enable server tools

Server tools are in early access. Ask Baseten to enable them for your workspace, then send the `x-baseten-server-tools: true` header with each request.

### Name the tools in a request

Add the two tool types to the `tools` array of a Messages request:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -sS -X POST https://inference.baseten.co/v1/messages \
  -H "Authorization: Bearer ${BASETEN_API_KEY}" \
  -H "Content-Type: application/json" \
  -H "x-baseten-server-tools: true" \
  -d '{
    "model": "deepseek-ai/DeepSeek-V4.1-Flash",
    "max_tokens": 4096,
    "messages": [
      {"role": "user", "content": "What shipped in the latest Bun release? Cite the pages you used."}
    ],
    "tools": [
      {"type": "baseten__keenable__search_web_pages"},
      {"type": "baseten__keenable__fetch_page_content"}
    ]
  }'
```

Each tool entry has only a `type`. Baseten holds the schemas, so there's no Keenable JSON schema to paste and no arguments to declare.

### Or use an SDK

The endpoint implements the Anthropic Messages API, so an Anthropic SDK client can reach it through `base_url`. The SDK sends the key as `x-api-key`, which Baseten doesn't read, so set both headers yourself:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import os

from anthropic import Anthropic

api_key = os.environ["BASETEN_API_KEY"]

client = Anthropic(
    api_key=api_key,
    base_url="https://inference.baseten.co",
    default_headers={
        "Authorization": f"Bearer {api_key}",
        "x-baseten-server-tools": "true",
    },
)

answer = client.messages.create(
    model="deepseek-ai/DeepSeek-V4.1-Flash",
    max_tokens=4096,
    messages=[{"role": "user", "content": "What shipped in the latest Bun release?"}],
    tools=[
        {"type": "baseten__keenable__search_web_pages"},
        {"type": "baseten__keenable__fetch_page_content"},
    ],
)
```

The tools also work on `/v1/chat/completions` and on `/v1/responses`. Prefer Messages. On Messages it's straightforward to send the assistant, tool-call and tool-result blocks back byte for byte, which keeps the KV cache warm across turns.

## The two tools

| Tool | What it does |
| - | - |
| `baseten__keenable__search_web_pages` | Searches the web and returns ranked results with URLs, titles and snippets. |
| `baseten__keenable__fetch_page_content` | Reads one URL and returns the page as clean markdown. |

They're two of the [MCP server](/mcp-server)'s tools, with the same names and the same arguments. The `baseten__keenable__` prefix is Baseten's namespace for hosted tools. The model fills in every argument it sees.

## What comes back

The response contains the whole loop. Each tool round is a `tool_use` block, whose `name` is the full tool type and whose `input` holds the arguments the model wrote. The `tool_result` block with Keenable's answer follows it. The last `text` block is the final answer. Baseten runs tool calls that the model emits together at the same time, so independent lookups overlap instead of running one after another.

Handle these three cases:

* **The iteration cap.** Baseten limits how many tool rounds one request may run. If a turn hits the cap, the response has `stop_reason: "pause_turn"` and can end on a tool result with no answer. To continue with a fresh budget, send the message history back in a new request.
* **Failed tool calls.** Baseten marks a failed call as an error for the model, which usually retries or works around it. Failed calls aren't billed.
* **`max_tokens`.** The budget covers the reasoning and commentary between the tool rounds, not the answer alone, so a grounded answer needs more of it than the same question asked without tools. If the value is too low, the response has `stop_reason: "max_tokens"` and the answer stops mid-word.

## Read your usage

Alongside the content, the response carries a `baseten` object with one entry per tool call: the `provider` and tool `name`, its `status`, whether it was `billable`, and the Keenable [SKU](/credits#what-a-call-costs) and quantity it was metered as. Failed calls show `billable: false` and no SKU. Use it to attribute cost per call. Treat the shape as informational: it's Baseten's extension field, not a stable protocol.

## Models

Baseten enables server tools per model. Check Baseten's model list for the current set, which includes DeepSeek V4.1 Flash, DeepSeek V4 Pro, GLM 5.3 and 5.3 Fast, and Kimi K3.

## Billing

No Keenable account is involved, and Keenable doesn't bill you directly. For each successful call, Keenable reports one of the [four SKUs](/credits#what-a-call-costs) and an amount, and Baseten puts that usage on your Baseten invoice. Failed calls are not billed. Per-model tool usage is at the bottom of the model's metrics page in the Baseten console.

## When to call Keenable directly

The hosted tools trade control for having nothing to run. Bring your own key and use the [MCP server](/mcp-server) or the [REST API](/api-reference) instead when you want to pick the search mode, filter by site or date, search the index as it stood at [a past instant](/mcp-server#point-in-time-search), or extract a page with a [prompt](/api-reference/fetch-post).

## Related pages

> [card] [OpenRouter](/integrations/openrouter)
>
> Web search and page fetch for any OpenRouter model, as tools it calls itself: from Python, the AI SDK, or the Agent SDK over MCP. No Keenable key needed.

> [card] [Tool calling](/tool-calling)
>
> Give an LLM web search and page fetch as tools. Pass the SDK's TOOLS to any OpenAI-compatible chat completions client and run each call with run_tool_call.

> [card] [Overview](/sdks)
>
> Install the official Keenable SDK for Python, TypeScript, Go or Rust with one command, search with no key, then add fetch, tool calling and Monitors.

> [card] [OmniRoute](/integrations/omniroute)
>
> Route web search and page fetch through Keenable in the OmniRoute AI gateway with provider keenable-search. No key needed, in OmniRoute 3.8.54 and later.


---

# career-ops job search plugin for Keenable
Source: https://docs.keenable.ai/integrations/career-ops

Find job postings on employers' own ATS pages from career-ops with the Keenable plugin: a search command and a portals.yml provider. No key needed.

*Plugin in career-ops*

The Keenable plugin for [career-ops](https://github.com/career-ops-hq/career-ops), the open-source job search pipeline, finds postings on employers' own applicant tracking pages, such as Greenhouse, Lever and Ashby. You run it as a command or as a provider in `portals.yml`. It works without an API key, and Keenable maintains it.

→ [career-ops-plugin-keenable on GitHub](https://github.com/keenableai/career-ops-plugin-keenable)

## Install

The plugin is listed in the career-ops plugin registry. From your career-ops folder, add it, then enable it:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
node plugins.mjs add keenable
node plugins.mjs enable keenable            # shows the capability card
node plugins.mjs enable keenable --confirm  # grants it
```

The plugin's registry entry allows one host, `api.keenable.ai`, and needs no environment variables.

## Search for postings

Preview the postings for a query with `--dry-run`:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
node plugins.mjs run keenable search "remote machine learning engineer" --dry-run
```

Without `--dry-run`, the command appends the new postings to `data/pipeline.md`. A query keeps its operators as written, so a `search_queries` line from `portals.yml` works too:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
node plugins.mjs run keenable search 'site:jobs.ashbyhq.com OR site:jobs.lever.co "Product Designer" remote'
```

## Scan with portals.yml

Set `provider: keenable` and a `scan_query` on an entry in `portals.yml`. `node scan.mjs` then runs that query with the plugin, without spending model tokens:

```yaml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
job_boards:
  - name: Remote ML roles (Keenable)
    provider: keenable
    scan_query: '"machine learning engineer" remote'
    max_results: 30          # optional, 1-50

tracked_companies:
  - name: Reddit
    provider: keenable
    scan_query: 'site:job-boards.greenhouse.io/reddit "machine learning"'
```

career-ops applies `data/blacklist.md`, `title_filter` and `location_filter` to the results and records what it adds in `data/scan-history.tsv`.

## Settings

Optional settings go in `config/plugins.yml`:

```yaml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
plugins:
  keenable:
    enabled: true
    max_results: 20        # results per query, 1-50
    days_back: 30          # only pages published in the last N days
    sites:                 # replaces the default ATS hosts
      - job-boards.greenhouse.io
      - jobs.ashbyhq.com
```

| Setting | Where | What it does |
| - | - | - |
| `max_results` | `config/plugins.yml` or a `portals.yml` entry | Results per query, 1 to 50. |
| `days_back` | `config/plugins.yml` | Keeps only pages published in the last N days. |
| `sites` | `config/plugins.yml` | Replaces the default hosts: `job-boards.greenhouse.io`, `boards.greenhouse.io`, `jobs.lever.co`, `jobs.ashbyhq.com`, `apply.workable.com`, `jobs.smartrecruiters.com`, `myworkdayjobs.com`. |
| `KEENABLE_API_KEY` | `.env` | Optional. Sends searches with your key instead of the keyless endpoint. |

The plugin keeps single postings only. A board's index page, a hit on another site or a duplicate is dropped, and every result links to the employer's own posting. Each request carries the query text, the result count, an `X-Keenable-Title: career-ops` header and your key if you set one. Nothing from your CV, tracker or pipeline is sent.

> [!NOTE]
>
> Without a key, searches run on the shared public tier at [lower rate limits](/rate-limits). If the hourly limit is reached, the run stops with a message that says so. Add `KEENABLE_API_KEY` to `.env` to use your organization's limits. See [API keys](/api-keys).

## Related pages

> [card] [Obscura](/integrations/obscura)
>
> Add a web_search tool to Obscura's MCP server with OBSCURA_WEB_SEARCH=keenable, so the agent finds pages before it browses them. No key needed.

> [card] [ZeroClaw](/integrations/zeroclaw)
>
> Select Keenable as the web search provider in ZeroClaw, the Rust agent runtime, in v0.8.6 and later. Set one line in config.toml. It needs no API key.

> [card] [hyperresearch](/integrations/hyperresearch)
>
> Use Keenable as the web provider in hyperresearch, the deep-research pipeline, for search and page fetch. No key or extra install, 0.13.1 and later.

> [card] [Search quickstart](/products/search)
>
> Give your agent ranked web pages with excerpts ready to cite. Try it with no API key. Code, cost per mode, filters by site, date and domain, and gotchas.


---

# Keenable SDK with Cerebras inference
Source: https://docs.keenable.ai/integrations/cerebras

Ground Cerebras Inference models in live web results with the Keenable SDK: one search for cited answers, or tool calling with TOOLS, in Python and Node.

*Keenable SDK with Cerebras*

Ground answers from [Cerebras Inference](https://inference-docs.cerebras.ai) models in current web pages with the Keenable SDK. Each search result already carries the page text, so a cited answer takes one search and one chat completion. For agents that decide when to search, the SDK ships OpenAI-compatible tool definitions that go straight into a Cerebras request.

→ [Cerebras examples in the Keenable SDK repository](https://github.com/keenableai/keenable-sdk/tree/main/examples/cerebras)

## Install

Install the Keenable SDK and the Cerebras SDK, then set your Cerebras key:

```bash Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install keenable cerebras_cloud_sdk
export CEREBRAS_API_KEY="your-cerebras-key"
```

```bash Node.js theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install keenable @cerebras/cerebras_cloud_sdk
export CEREBRAS_API_KEY="your-cerebras-key"
```

The Keenable SDK runs without a key. To use your organization's limits, also export `KEENABLE_API_KEY`: the SDK reads it from the environment. See [API keys](/api-keys).

## Answer from search results

Search once, render the results as a numbered context block with `to_context()`, and ask the model to cite by number:

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from cerebras.cloud.sdk import Cerebras
from keenable import Keenable

question = "What did Cerebras announce most recently, and when?"

keenable = Keenable()
cerebras = Cerebras()

results = keenable.search(question, published_after="2026-01-01")

completion = cerebras.chat.completions.create(
    model="gpt-oss-120b",
    messages=[
        {"role": "system", "content": "Answer using only the sources provided. Cite them by number, like [1]."},
        {"role": "user", "content": f"{results.to_context()}\n\nQuestion: {question}"},
    ],
)

print(completion.choices[0].message.content)
for index, result in enumerate(results.cited(), start=1):
    print(f"[{index}] {result.title} - {result.url}")
```

```javascript Node.js theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import Cerebras from '@cerebras/cerebras_cloud_sdk';
import { Keenable } from 'keenable';

const question = 'What did Cerebras announce most recently, and when?';

const keenable = new Keenable();
const cerebras = new Cerebras();

const results = await keenable.search(question, { publishedAfter: '2026-01-01' });

const completion = await cerebras.chat.completions.create({
  model: 'gpt-oss-120b',
  messages: [
    { role: 'system', content: 'Answer using only the sources provided. Cite them by number, like [1].' },
    { role: 'user', content: `${results.toContext()}\n\nQuestion: ${question}` },
  ],
});

console.log(completion.choices[0].message.content);
results.cited().forEach((result, index) => {
  console.log(`[${index + 1}] ${result.title} - ${result.url}`);
});
```

The answer cites sources as `[1]`, `[2]` and so on. `cited()` lists the results that made it into the context, in the same numbering, so the source list matches the citations. A result that did not fit the context's character budget is not listed.

## Let the model search

`TOOLS` holds definitions for `keenable_search` and `keenable_fetch`. `run_tool_call` runs the tool the model picked and returns text to hand back:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from cerebras.cloud.sdk import Cerebras
from keenable import TOOLS, Keenable, KeenableError, run_tool_call

keenable = Keenable()
cerebras = Cerebras()

messages = [
    {"role": "system", "content": "Use the web tools when the answer depends on recent information, and cite the URLs you used."},
    {"role": "user", "content": "What did Cerebras announce most recently, and when?"},
]

while True:
    completion = cerebras.chat.completions.create(model="gpt-oss-120b", messages=messages, tools=TOOLS)
    message = completion.choices[0].message
    if not getattr(message, "tool_calls", None):
        print(message.content)
        break

    messages.append(message.model_dump())
    for call in message.tool_calls:
        try:
            output = run_tool_call(keenable, call.function.name, call.function.arguments)
        except KeenableError as exc:
            output = f"Tool call failed: {exc}"
        messages.append({"role": "tool", "tool_call_id": call.id, "content": output})
```

The loop ends when the model answers without calling a tool. A failed call goes back to the model as the tool result, so it can try another source. The Node SDK exports the same `TOOLS` and a `runToolCall` function. See the [Node example](https://github.com/keenableai/keenable-sdk/blob/main/examples/cerebras/tool_calling.mjs).

## SDK pieces used

| Python | Node.js | What it does |
| - | - | - |
| `keenable.search(q, published_after=...)` | `keenable.search(q, { publishedAfter })` | Web search. Each result includes page text in `snippet`. |
| `results.to_context()` | `results.toContext()` | Renders results as a numbered block for a prompt. |
| `results.cited()` | `results.cited()` | The results that fit in the context, in citation order. |
| `TOOLS` | `TOOLS` | Tool definitions for `keenable_search` and `keenable_fetch`. |
| `run_tool_call(client, name, args)` | `runToolCall(client, name, args)` | Runs one tool call and returns its text output. |

See the [Python](https://github.com/keenableai/keenable-sdk/tree/main/python) and [TypeScript](https://github.com/keenableai/keenable-sdk/tree/main/typescript) SDK READMEs for every search filter.

> [!NOTE]
>
> Without `KEENABLE_API_KEY`, searches run on the shared public tier at [lower rate limits](/rate-limits). Set the key to use your organization's limits and remove the hourly cap.

## Related pages

> [card] [OmniRoute](/integrations/omniroute)
>
> Route web search and page fetch through Keenable in the OmniRoute AI gateway with provider keenable-search. No key needed, in OmniRoute 3.8.54 and later.

> [card] [OpenRouter](/integrations/openrouter)
>
> Web search and page fetch for any OpenRouter model, as tools it calls itself: from Python, the AI SDK, or the Agent SDK over MCP. No Keenable key needed.

> [card] [Baseten](/integrations/baseten)
>
> Keenable web search and page fetch as server-side tools on Baseten Model APIs, called by the model inside the inference loop.

> [card] [Tool calling](/tool-calling)
>
> Give an LLM web search and page fetch as tools. Pass the SDK's TOOLS to any OpenAI-compatible chat completions client and run each call with run_tool_call.


---

# ChatGPT web search plugin
Source: https://docs.keenable.ai/integrations/chatgpt

Install Keenable from OpenAI's Plugins Directory to give ChatGPT web search and page fetch, and keep ChatGPT's own web search from competing with it.

*Plugin directory listing*

Install Keenable from OpenAI's Plugins Directory to give ChatGPT web search and page fetch, plus two skills: one for focused lookups and one for multi-source research with citations. The plugin works in ChatGPT chats, ChatGPT Work and Codex, which share the directory. There's no config file, developer mode or MCP URL to set up. ChatGPT also searches the web on its own. If both are available, ChatGPT picks between them for each lookup, so [turn its search off](#turn-off-web-search) if you want it to use Keenable.

→ [Keenable in the OpenAI Plugins Directory](https://chatgpt.com/plugins/plugin_asdk_app_6984a0b396708191a7856354b86ce047)

## Install

**1. Find the plugin**

Open the [listing](https://chatgpt.com/plugins/plugin_asdk_app_6984a0b396708191a7856354b86ce047), or search for **Keenable** in the directory: **Plugins** in the sidebar of ChatGPT web or desktop, or **Settings → Plugins**.

**2. Connect**

Select **Connect** and sign in to your Keenable account. There's no API key to paste. Keenable meters usage against the organization of the account you connect, so it shares the [rate limits](/rate-limits) and [pricing](/pricing) of that organization's API keys: 100,000 free requests a month, then \$4 per 1,000.

**3. Use it in a chat**

Mention **@Keenable** in your prompt, or click **+**, then **More**, and pick Keenable. Two tools become available: `search_web_pages` for ranked results, and `fetch_page_content` to read any URL as clean markdown.

> [!NOTE]
>
> On Enterprise and Edu workspaces, plugins are off until an admin enables them. An admin turns Keenable on under **Workspace settings → Plugins**, and setting it to **Installed** for a role adds it for everyone in that role, with nothing for members to install. On Business, plugins are on by default. If **Connect** says **Disabled by admin**, ask your workspace admin.

## What to ask

The plugin gives ChatGPT two tools and two skills that tell it how to combine them.

> [card] Search
>
> Ranked results with an excerpt of each page's text, narrowed to one site or a date range when the question calls for it.

> [card] Read
>
> Any URL as clean markdown: documentation, changelogs, issues, papers, pricing pages.

> [card] Research
>
> Several searches, the pages worth reading, and an answer that cites them.

Ask for the result you want, and say which sources count:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
@Keenable What changed in the EU AI Act guidance this month? Use the official
pages and cite each one.
```

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
@Keenable Read https://docs.keenable.ai/rate-limits and tell me which limits
apply without an API key.
```

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
@Keenable Compare the entry-level plans of three managed Postgres providers
from their own pricing pages, in a table with a link next to every price.
```

The last one makes a good task for ChatGPT Work, which can hand the table back as a spreadsheet.

## Turn off web search

**On Enterprise and Edu**, a workspace owner or admin turns off ChatGPT's web search once for everyone: open **[Admin settings](https://chatgpt.com/admin/settings)**, find **Web search**, and switch it off. ChatGPT then can't search the web in that workspace even when someone asks it to, and Keenable is the only search left. Switch it back on in the same place.

**For your own account**, open **Settings → Personalization**, and under **Additional ChatGPT settings** switch **Web search** off. ChatGPT stops searching on its own. You can still start one of its searches by hand from **+ → Web search**. Switch it back on to undo.

To steer ChatGPT toward Keenable whether or not its own search is on, add a line to **Settings → Personalization → Custom instructions**:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
For web searches and reading web pages, use the Keenable plugin (search_web_pages and fetch_page_content).
```

## More from Keenable

**Keenable SELECT** is a second Keenable plugin in the same directory. It's a separate server that answers a question with one SQL query over live web results and returns a table. See [SELECT](/select).

To use the MCP server directly, point any MCP client at `https://api.keenable.ai/mcp` with your API key in the `X-API-Key` header. See the [MCP server reference](/mcp-server).

> [!NOTE]
>
> Codex installs Keenable from the same directory, but Codex also has its own web search, on by default, and keeps using it unless you turn it off. To use your own API key in Codex, add Keenable through `config.toml`. See [Codex](/integrations/codex).

## Related pages

> [card] [Claude](/integrations/claude)
>
> Add Keenable web search to Claude from the Connectors Directory, or to Claude Code with one command, and keep Claude's own web search from competing.

> [card] [AnythingLLM](/integrations/anythingllm)
>
> Turn on Keenable, the built-in web search provider for AnythingLLM agents since v1.16.2. Pick it under Agent Skills and leave the API key empty.

> [card] [Web search in Gemini and Gemini CLI](/integrations/gemini)
>
> Add Keenable to the Gemini app as a custom MCP app, or to Gemini CLI with one command, and keep Gemini CLI's own web search from competing with it.

> [card] [Agent skill](/agent-skill)
>
> Install the keenable-web-search skill for keyless web search through a bundled script, with no MCP client. Or pick the docs or CLI skills, which can use a key.


---

# Claude Octopus research with Keenable search
Source: https://docs.keenable.ai/integrations/claude-octopus

Set OCTOPUS_RESEARCH_WEB_SEARCH=keenable so Claude Octopus research runs one Keenable search and hands every perspective the top results. No key needed.

*Research source in Claude Octopus*

[Claude Octopus](https://github.com/nyldn/claude-octopus) runs research as several model perspectives in parallel. With `OCTOPUS_RESEARCH_WEB_SEARCH=keenable`, it first runs one Keenable search for the research question and gives every perspective the top five results as leads. It works without an API key.

→ [Optional web search suggestions in Claude Octopus's research docs](https://github.com/nyldn/claude-octopus/blob/main/docs/RESEARCH-EVIDENCE.md#optional-web-search-suggestions)

## Install

The option ships in Claude Octopus 11.26.0, the current release on 19 November 2026. Install the plugin in Claude Code:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
claude plugin marketplace add https://github.com/nyldn/plugins.git
claude plugin install octo@nyldn-plugins
```

## Turn on the search

Export the variable, then start a research run:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export OCTOPUS_RESEARCH_WEB_SEARCH=keenable
"$HOME/.claude-octopus/plugin/scripts/orchestrate.sh" discover \
  --intensity standard "Compare current approaches to signed webhooks"
```

Before `probe_discover` dispatches its perspectives, Claude Octopus sends the question to Keenable. Each perspective gets up to five titles, URLs and 500-character excerpts, wrapped as untrusted content. They are leads, not verified claims: the perspectives still open and cite the pages, and the usual citation checks apply.

## Behaviour

| Case | What happens |
| - | - |
| Default run, dry run, cache hit or resumed run | No lookup. |
| Intensity `quick`, `standard` or `deep` | One lookup. Keenable adds no model seat. |
| Search fails, is empty or malformed | One fixed warning, then research continues with the original prompts. |
| A provider allowlist is set | Add `keenable` to it next to the model providers, or no lookup runs. |
| `KEENABLE_API_KEY` set | Calls `/v1/search` with `X-API-Key`. Without it, calls `/v1/search/public` with an `X-Keenable-Title` header. |

One lookup has a 15-second deadline and doesn't retry or follow redirects. Python's standard library makes the request, so there is nothing else to install. The key, if you set one, is kept out of model child processes and prompts.

> [!NOTE]
>
> Without a key, lookups run on the shared public tier at [lower rate limits](/rate-limits), shared by everyone behind your IP address. Export `KEENABLE_API_KEY` to use your organization's limits. See [API keys](/api-keys).

## Related pages

> [card] [Gajae-Code](/integrations/gajae-code)
>
> Use Keenable as the web search provider in Gajae-Code (gjc), the coding-agent harness, with providers.webSearch set to keenable. No key needed.

> [card] [FrontierAgent](/integrations/frontier-agent)
>
> Set WEB_SEARCH_PROVIDER=keenable to send FrontierAgent's web_search tool to Keenable, up to 50 results per query. Works without an API key.

> [card] [Codex](/integrations/codex)
>
> Add Keenable to Codex over MCP or the Plugins Directory, and turn off Codex's built-in web search so the agent calls Keenable.

> [card] [CLI](/cli)
>
> Install the Keenable CLI, sign in once, add Keenable to Claude Code, Cursor and Codex over MCP, and search, fetch and run monitors from the terminal.


---

# Web search in Codex over MCP
Source: https://docs.keenable.ai/integrations/codex

Add Keenable to Codex over MCP or the Plugins Directory, and turn off Codex's built-in web search so the agent calls Keenable.

*MCP server*

Connect Codex to Keenable with an MCP entry in `config.toml`, or with the plugin listing Codex shares with ChatGPT. The MCP route takes your own API key, so use it on a paid tier. It also needs a second step: turning off the built-in search.

> [!WARNING]
>
> **Turn off Codex's built-in web search after you add the server.** Codex ships its own web search, enabled by default, and keeps using it instead of Keenable. The Keenable tools look connected in `/mcp` but Codex never calls them unless you name them in the prompt. [Turn the built-in search off](#turn-off-the-built-in-search) to fix this.

## Install

### Add the server

Add the following to `~/.codex/config.toml`:

```toml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
[mcp_servers.keenable]
url = "https://api.keenable.ai/mcp"
http_headers = { "X-API-Key" = "keen_<your_key>" }
```

The key travels in the `X-API-Key` header. Create one in the [console](https://app.keenable.ai/console); see [Authentication](/authentication).

To keep the key out of the file, replace the `http_headers` line with `env_http_headers`. It maps the header to the name of an environment variable, and Codex reads the value from that variable when it connects:

```toml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
[mcp_servers.keenable]
url = "https://api.keenable.ai/mcp"
env_http_headers = { "X-API-Key" = "KEENABLE_API_KEY" }
```

Set `KEENABLE_API_KEY` in the shell that starts Codex.

To try Keenable in Codex with no key, use the keyless URL and leave out the `http_headers` line:

```toml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
[mcp_servers.keenable]
url = "https://api.keenable.ai/mcp-public"
```

This runs on the shared public tier at [lower rate limits](/rate-limits). Don't remove the header and keep the `/mcp` URL. `/mcp` publishes OAuth discovery metadata, which can make Codex start a browser sign-in instead of connecting. `/mcp-public` publishes none. See [Keyless endpoint for listings and presets](/mcp-server#keyless-endpoint-for-listings-and-presets).

### Turn off the built-in search

Codex enables web search by default for local chats, in `cached` mode, where results come from an index OpenAI maintains rather than a live fetch. Set `web_search` to `disabled` to remove that tool. Codex then uses `search_web_pages` for every lookup.

`web_search` is a **top-level** key, so put it above the `[mcp_servers.keenable]` line. A bare key written after a table header belongs to that table. Below the header, it becomes `mcp_servers.keenable.web_search`, which Codex ignores without an error. The finished file:

```toml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
web_search = "disabled"

[mcp_servers.keenable]
url = "https://api.keenable.ai/mcp"
http_headers = { "X-API-Key" = "keen_<your_key>" }
```

> [!NOTE]
>
> The mode key takes four values: `cached` (the default), `indexed`, `live`, and `disabled`. A full-access sandbox (`--yolo` or `danger-full-access`) upgrades `cached` to `live` without telling you, so a permissive session searches the live web whether or not you asked for it.
>
> Don't confuse the mode with the `[tools.web_search]` table, which carries settings like `allowed_domains` and `context_size` and does **not** switch the tool off. Older releases used `[tools] web_search = true` and then `[features] web_search_request = true`; both are deprecated in favour of the top-level key.

To keep the built-in tool for other work, scope the change to a profile instead and start Codex with `codex --profile research`. A profile is its own file, `~/.codex/research.config.toml`, which Codex layers over `config.toml`. The key stays top-level there:

```toml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
web_search = "disabled"
```

### Tell the agent which tool to use

Codex reads `AGENTS.md` for project instructions, and `~/.codex/AGENTS.md` applies everywhere. Name the tools there even with the built-in search disabled. Codex loads MCP tool schemas on demand: it sees only a tool's name and description until it decides the tool is relevant. Add this rule to `AGENTS.md`:

```markdown theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
## Web search

- Use `search_web_pages` for anything that needs the web.
- Follow a search with `fetch_page_content` to read the sources you cite.
```

To make Codex check a library's current docs before it writes code against it, add the rule in [Docs lookup for coding agents](/guides/docs-lookup-for-coding-agents).

### Verify

Run `/mcp` in the TUI to confirm the server connected. It lists `search_web_pages`, `fetch_page_content` and `get_billing`, plus the Monitors tools with a key when Monitors is on for your organization. Then send this prompt:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Search the web for the release notes of the latest Node.js LTS version from the last 30 days, and cite the page you used.
```

Codex should call `search_web_pages` without being told to, typically with a query like `release notes for the latest Node.js LTS version` and a `published_after` such as `30d`. The model picks the arguments, so yours may differ. The tool returns one `Title:` / `URL:` block per result, and Codex should answer with a link to one of those pages. See [Verify the connection](/mcp-server#verify-the-connection) for the full result format.

If Codex still doesn't call Keenable, check `codex --version`. Releases before v0.121.0 registered on-demand tool names in a format their own lookup table didn't match, so Codex never called any MCP server's tools. Update Codex to fix it.

## Plugins Directory

Keenable is also published in OpenAI's Plugins Directory, the catalog Codex shares with ChatGPT. Install it from the [listing](https://chatgpt.com/plugins/plugin_asdk_app_6984a0b396708191a7856354b86ce047) and sign in through OAuth. There's no key to paste. Keenable meters usage against the organization of the account you connect, so it shares the [rate limits](/rate-limits) and [pricing](/pricing) of every API key the organization has issued: 100,000 free requests a month, then \$4 per 1,000. The same listing covers [ChatGPT](/integrations/chatgpt).

The built-in search competes with the plugin exactly as it does with the MCP server, so the `web_search` change above is worth making on either route.

**Keenable SELECT** is a second Keenable plugin in the same directory. It's a separate server that answers a question with one SQL query over live web results and returns a table. See [SELECT](/select) for both routes into it.

→ [Full MCP server reference](/mcp-server)

## Related pages

> [card] [Cursor](/integrations/cursor)
>
> Add Keenable to Cursor over MCP with one click, an mcp.json entry or the Keenable CLI, and turn off Cursor's own web search.

> [card] [Gajae-Code](/integrations/gajae-code)
>
> Use Keenable as the web search provider in Gajae-Code (gjc), the coding-agent harness, with providers.webSearch set to keenable. No key needed.

> [card] [DeepSeek Harness](/integrations/deepseek-harness)
>
> Keenable web search and page fetch for DeepSeek Harness's built-in web_search and web_fetch tools, with any model and no API key.

> [card] [Claude](/integrations/claude)
>
> Add Keenable web search to Claude from the Connectors Directory, or to Claude Code with one command, and keep Claude's own web search from competing.


---

# cognee web fetch backend
Source: https://docs.keenable.ai/integrations/cognee

Give cognee clean Markdown pages: Keenable is the web-fetch backend behind cognee's URL ingestion and scheduled scraper.

*Fetch backend*

From version 1.5.0, cognee can fetch URLs through Keenable, so pages enter its graph memory as clean Markdown. Pass a URL to `remember()` or `add()`, and cognee asks Keenable for the page as Markdown instead of crawling the HTML itself. The rest of the pipeline (chunking, embeddings, entity extraction, recall) doesn't change.

→ [View the change on GitHub](https://github.com/topoteretes/cognee/pull/4421) · [cognee's URL-ingestion guide](https://docs.cognee.ai/guides/web-url-ingestion)

## Install

### Install cognee

The Keenable backend is part of cognee, so there's no Keenable package to add:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install "cognee>=1.5.0"
```

### Set the key

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export KEENABLE_API_KEY="keen_..."
```

> [!NOTE]
>
> cognee needs the key. It picks Keenable only if `KEENABLE_API_KEY` is set, and it calls the keyed `/v1/fetch` endpoint. If the key is missing, cognee uses a different backend instead of calling Keenable without a key. Create a key at [app.keenable.ai/console](https://app.keenable.ai/console).

### Check the precedence

cognee chooses a fetch backend from the environment, in this order:

1. Tavily, if `TAVILY_API_KEY` is set
2. Keenable, if `KEENABLE_API_KEY` is set
3. The built-in crawler

If both keys are set, cognee uses Tavily. To route URL ingestion through Keenable, unset `TAVILY_API_KEY` or [select the backend explicitly](#select-the-backend-explicitly).

## Use

### Give cognee a URL

Pass the URL to `remember()`, then query what cognee learned:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import cognee

await cognee.remember("https://docs.example.com/pricing")
await cognee.recall("what does the enterprise tier cost?")
```

`remember()` fetches the page through Keenable, ingests the Markdown, and builds the graph. `recall()` answers from the graph without fetching the page again.

### Fetch the current version of a page

By default Keenable returns its indexed copy of a page when it has one, and fetches the page from the source when it doesn't. To fetch every page from the source, turn on live fetching:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export KEENABLE_LIVE_FETCH="true"
```

With live fetching on, every request goes to the source page. Leave it off when the indexed copy is recent enough and you want the faster cached path. A fetch from the source is billed as `fetch.live`. See [what each call costs](/pricing#what-each-call-costs).

### Select the backend explicitly

If you call cognee's fetch layer directly, pass the backend as a parameter. The environment precedence doesn't apply:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from cognee.tasks.web_scraper import fetch_page_content

pages = await fetch_page_content(urls, preferred_tool="keenable")
```

### Narrow the page with an extraction prompt

`KeenableConfig` carries the per-call options. `prompt` makes Keenable return only the part of the page you ask for instead of the whole document:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from cognee.tasks.web_scraper import fetch_page_content
from cognee.tasks.web_scraper.config import KeenableConfig

cfg = KeenableConfig(live=True, prompt="Extract the pricing table and plan limits only.")
pages = await fetch_page_content(url, preferred_tool="keenable", keenable_config=cfg)
```

### Track a page over time

cognee's scheduled scraper runs through the same fetch path (it needs `apscheduler`):

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from cognee.tasks.web_scraper import cron_web_scraper_task
from cognee.tasks.web_scraper.config import KeenableConfig

await cron_web_scraper_task(
    url=["https://docs.example.com/changelog"],
    schedule="0 6 * * *",
    job_name="daily_changelog",
    keenable_config=KeenableConfig(live=True),
    tavily_api_key=None,  # defaults to TAVILY_API_KEY, which would win
)
```

Each run writes `WebPage` nodes into the graph, linked `is_part_of` to a `WebSite`. The `ScrapingJob` links to the `WebSite` with `is_scraping`. Every page carries a SHA-256 `content_hash`, so the job can tell whether a page changed between runs. Unlike `remember()`, this path indexes the nodes directly and skips chunking and entity extraction.

## Fetch behavior

* cognee sends `GET /v1/fetch?url=...` with `X-API-Key`, plus `live=true` and `prompt=...` when set, and keeps the `content` field of the response.
* Up to 5 URLs are in flight at once (`KeenableConfig.concurrency`), with a 30-second timeout per request (`timeout`, 1 to 120).
* If a URL fails, cognee logs a warning, skips it and continues with the rest of the batch. If every URL fails, cognee raises the first error instead of returning an empty result, so a bad key shows up as an authentication error.
* Warnings identify a failed URL by its position in the batch and the exception class, never by the URL, so credentials in query strings can't leak into logs.

## Configuration

| Setting | Environment variable | `KeenableConfig` field | Default |
| - | - | - | - |
| API key | `KEENABLE_API_KEY` | `api_key` | none (required) |
| Base URL | `KEENABLE_BASE_URL` | `base_url` | `https://api.keenable.ai` |
| Live fetch | `KEENABLE_LIVE_FETCH` | `live` | `false` |
| Extraction prompt | None | `prompt` | none (max 2000 chars) |
| Concurrency | None | `concurrency` | `5` |
| Timeout (s) | None | `timeout` | `30` |

The environment variables cover the memory path (`remember()`, `add()`). The `KeenableConfig` fields cover direct calls to `fetch_page_content`, `web_scraper_task` and `cron_web_scraper_task`, and override the environment for that call.

## Related pages

> [card] [Fetch quickstart](/products/fetch)
>
> Turn any URL into clean markdown your model can read, or get only the part a prompt asks for. Try it with no API key. Code, cost per call and gotchas.

> [card] [LlamaIndex](/integrations/llamaindex)
>
> Give LlamaIndex agents web search and page fetch with KeenableToolSpec. Results come back as documents with source URLs, and no API key is needed.

> [card] [Haystack](/integrations/haystack)
>
> Add web search and page fetch to Haystack pipelines with the KeenableWebSearch and KeenableFetcher components. They work without an API key.

> [card] [GPT Researcher](/integrations/gpt-researcher)
>
> Give GPT Researcher keyless web search with the gpt-researcher-keenable retriever plugin. Install it and set RETRIEVER=keenable, with no code changes.


---

# Composio web search toolkit
Source: https://docs.keenable.ai/integrations/composio

Keenable as a Composio toolkit: your agent searches the web and reads pages through Composio, next to the other apps it uses there.

*Toolkit in Composio*

[Composio](https://composio.dev) connects agents to apps and services through one SDK and handles auth for each of your users. Its **Keenable** toolkit (`keenable`) gives your agent web search and page fetch, next to the other tools it already uses through Composio, such as saving results to Notion or Slack.

→ [Keenable toolkit in the Composio docs](https://docs.composio.dev/toolkits/keenable)

## Tools

| Tool | What it does |
| - | - |
| `KEENABLE_SEARCH_WEB` | Ranked web results with page excerpts, optionally limited to one site or a publication date range. Runs on the user's Keenable API key. |
| `KEENABLE_FETCH_URL` | Any URL as clean markdown, optionally with an extraction prompt. Runs on the user's Keenable API key. |
| `KEENABLE_SEARCH_WEB_PUBLIC` | The same search without a key, on Keenable's public rate-limited pool. Takes a required `keenable_title`, your application's name. |
| `KEENABLE_FETCH_URL_PUBLIC` | The same fetch without a key, on the public pool. Takes a required `keenable_title`. |

## Set it up

**1. Create a session with the toolkit**

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from composio import Composio

composio = Composio()  # reads COMPOSIO_API_KEY
session = composio.create(user_id="user_123", toolkits=["keenable"])
```

**2. Connect the user's Keenable key**

Send the user to the connection link once. They enter an API key from the [Keenable dashboard](https://keenable.ai), and Composio stores it for that user.

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
request = session.authorize("keenable")
print(request.redirect_url)
request.wait_for_connection()
```

The `_PUBLIC` tools need no key and no connection, only a `keenable_title` argument with your application's name.

**3. Call the tools**

Pass `session.tools()` to your agent, or call a tool directly:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
result = session.execute(
    "KEENABLE_SEARCH_WEB",
    arguments={"query": "latest Model Context Protocol release", "published_after": "7d"},
)

# keyless
result = session.execute(
    "KEENABLE_SEARCH_WEB_PUBLIC",
    arguments={"query": "latest Model Context Protocol release", "keenable_title": "my-app"},
)
```

The keyed tools run on the user's Keenable organization, against its [rate limits](/rate-limits), and are billed at its [prices](/pricing): 100,000 free requests a month, then \$4 per 1,000. The public tools call Keenable from Composio's servers, so they share one per-IP pool of 1,000 requests an hour with every other Composio user of those tools. Use them to try the toolkit and connect a key for real traffic. Composio's TypeScript SDK works the same way; see the [Composio docs](https://docs.composio.dev/docs/configuring-sessions).

## Related pages

> [card] [CrewAI](/integrations/crewai)
>
> Give CrewAI agents Keenable web search with a small tool that wraps the official Python SDK. It runs without an API key, or with your key's limits.

> [card] [AG2](/integrations/ag2)
>
> Give AG2 agents web search and page fetch with KeenableSearchToolkit, built into AG2 1.2.2 and later, with no API key required.

> [card] [Google ADK](/integrations/google-adk)
>
> Give Google ADK agents Keenable web search and page fetch by adding the hosted MCP server as an McpToolset. No ADK-specific package or API key needed.

> [card] [Tool calling](/tool-calling)
>
> Give an LLM web search and page fetch as tools. Pass the SDK's TOOLS to any OpenAI-compatible chat completions client and run each call with run_tool_call.


---

# Convex web search component
Source: https://docs.keenable.ai/integrations/convex

Add Keenable search and fetch to a Convex app with the @keenable/convex component, with or without an API key.

*Convex component*

`@keenable/convex` installs into a Convex app's `convex.config.ts` and exposes `search` and `fetch` as component actions behind a typed client. Both environment variables are optional, so registering the component is the whole setup. You don't need a key or any environment variables before the first call.

→ [@keenable/convex on npm](https://www.npmjs.com/package/@keenable/convex)

## Install

### Install the package

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install @keenable/convex
```

### Register the component

Add the component to your app's config:

```typescript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
// convex/convex.config.ts
import { defineApp } from "convex/server";
import keenable from "@keenable/convex/convex.config";

const app = defineApp();
app.use(keenable);
export default app;
```

### Call it from your own action

Wrap the component in an action your app owns rather than exposing it directly. Put your auth and rate limiting in that wrapper. This action searches and returns the results as numbered sources:

```typescript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
// convex/search.ts
import { KeenableClient, toContext } from "@keenable/convex";
import { v } from "convex/values";
import { action } from "./_generated/server";
import { components } from "./_generated/api";

const keenable = new KeenableClient(components.keenable);

export const searchWeb = action({
  args: { query: v.string() },
  handler: async (ctx, args) => {
    const { results } = await keenable.search(ctx, { query: args.query, maxResults: 5 });
    return toContext(results);   // numbered, citable sources for a prompt
  },
});
```

`toContext` renders results as numbered sources and drops whole sources at the budget rather than cutting one mid-page. `keenable.fetch(ctx, { url })` returns the page as markdown with a `truncated` flag, so a caller can tell a whole page from a truncated one.

### Add a key to lift the rate limit

The component can't read `process.env`. Convex passes environment variables in through the app, so declare the key on the app and bind it to the component. Replace `convex/convex.config.ts` with this version:

```typescript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
// convex/convex.config.ts
import { defineApp } from "convex/server";
import { v } from "convex/values";
import keenable from "@keenable/convex/convex.config";

const app = defineApp({ env: { KEENABLE_API_KEY: v.string() } });
app.use(keenable, { env: { KEENABLE_API_KEY: app.env.KEENABLE_API_KEY } });
export default app;
```

Then set the key in your Convex deployment:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npx convex env set KEENABLE_API_KEY keen_...
```

> [!NOTE]
>
> Binding a key removes the hourly request cap. Without one, calls run on the shared public tier at [lower rate limits](/rate-limits).

## Parameters

`search` takes `site`, `publishedAfter` / `publishedBefore`, `acquiredAfter` / `acquiredBefore`, `snippetMaxLength` (default 1000) and `maxResults`. `fetch` takes `contentMaxLength` (default 10000).

## Related pages

> [card] [Dify](/integrations/dify)
>
> Add web search and page fetch to Dify agents and workflows with the Keenable plugin from the Dify Marketplace. Works without an API key.

> [card] [Tines](/integrations/tines)
>
> Call Keenable web search and page fetch from Tines stories with the HTTP Request action, with no key to start.

> [card] [Langflow](/integrations/langflow)
>
> Add web search and page fetch to the Langflow canvas with the Keenable Search and Keenable Fetch components. Works without an API key.

> [card] [Search](/api-reference/search)
>
> Search the web with POST /v1/search: ranked results with titles, URLs and snippets, filtered by site, excluded domains, publish date or index date.


---

# CowAgent web search provider
Source: https://docs.keenable.ai/integrations/cowagent

Turn on Keenable in CowAgent's built-in web_search tool, in CowAgent 2.1.8 and later. Add the provider in the web console and leave the API key empty.

*Search provider*

[CowAgent](https://github.com/zhayujie/CowAgent) is an open-source AI assistant that plans tasks, runs Skills, and works from a web console and the major IM platforms. Keenable is one of the backends of its built-in `web_search` tool. If you turn it on with an empty key field, searches go to Keenable's public endpoint, with no account needed.

→ [The Keenable provider in CowAgent](https://github.com/zhayujie/CowAgent/pull/3122)

> [!NOTE]
>
> Keenable ships with CowAgent **2.1.8** and later. Install CowAgent with the [quick start](https://docs.cowagent.ai/guide/quick-start), or bring an existing install up to date with `cow update` ([upgrade guide](https://docs.cowagent.ai/guide/upgrade)).

## Turn it on

**1. Open the search settings**

In the [web console](https://docs.cowagent.ai/channels/web) (`http://localhost:9899` by default), open **Config**, switch to the **Models** tab, and find the **Web Search** card.

**2. Add Keenable**

Click **Add provider** and pick **Keenable**. Leave **API Key** empty and click **Save**. The card now lists **Keenable · anonymous**.

**3. Ask the agent**

Ask something that needs the web. The agent calls its `web_search` tool, which answers from Keenable when no other search provider is set up.

The console saves this to `config.json` (`~/CowAgent/config.json` for a script install, `~/.cow/config.json` for the desktop app). To set it by hand, add this block and run `cow restart`:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "tools": {
    "web_search": {
      "keenable_anonymous": true
    }
  }
}
```

## Which provider answers

The search strategy defaults to `auto`, which uses the first configured provider in this order: DeepSeek, Bocha, Baidu Qianfan, Zhipu, LinkAI, AnySearch, Serply, Tavily, Outcrawl, Firecrawl, SpecStream, SearXNG, Keenable. Keenable comes last, so a provider you already set up keeps answering. With two or more providers configured, the agent can still pick Keenable for a single call. To always search with Keenable, set **Strategy** to **Pinned** and **Provider** to **Keenable** in the same card and click **Save**, or in `config.json`:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "tools": {
    "web_search": {
      "strategy": "fixed",
      "provider": "keenable",
      "keenable_anonymous": true
    }
  }
}
```

## What the tool returns

Each call returns up to 50 results (10 by default), each with a `title`, `url`, `snippet`, and `datePublished`. Snippets run about 300 characters, or about 1,000 when the agent asks for summaries. The tool's `freshness` filter (`oneDay`, `oneWeek`, `oneMonth`, `oneYear`, or a range such as `2025-01-01..2025-02-01`) limits results by publish date.

## Use your API key

Paste your key (`keen_<your_key>`, from the [console](https://app.keenable.ai/console)) into **API Key** in the same dialog, or set `tools.web_search.keenable_api_key` in `config.json`. If that value is empty, CowAgent reads the `KEENABLE_API_KEY` environment variable instead. With a key, Keenable counts as configured without `keenable_anonymous`.

> [!NOTE]
>
> Without a key, searches run on the shared public tier at [lower rate limits](/rate-limits). A key moves them to the authenticated endpoint and your organization's limits, and removes the hourly cap.

## Related pages

> [card] [LibreChat](/integrations/librechat)
>
> Turn on LibreChat web search with no signup. Keenable is built in as both search provider and content scraper, the only keyless option for either.

> [card] [Web search in Gemini and Gemini CLI](/integrations/gemini)
>
> Add Keenable to the Gemini app as a custom MCP app, or to Gemini CLI with one command, and keep Gemini CLI's own web search from competing with it.

> [card] [tgpt](/integrations/tgpt)
>
> Use Keenable as the web search provider in tgpt, the terminal AI chat, with SEARCH_PROVIDER=keenable. No API key needed, in tgpt 2.16.0 and later.

> [card] [Connect your agent (MCP)](/mcp-server)
>
> Connect the Keenable MCP server to Claude Code, Cursor, Codex and other clients for web search and fetch with no key. Sign in for higher limits and Monitors.


---

# CrewAI web search tool
Source: https://docs.keenable.ai/integrations/crewai

Give CrewAI agents Keenable web search with a small tool that wraps the official Python SDK. It runs without an API key, or with your key's limits.

*Agent framework*

Give CrewAI agents Keenable web search with a small tool that wraps the official Python SDK. You can try it without an API key. Set `KEENABLE_API_KEY` to use your organization's limits.

CrewAI's own `KeenableSearchTool` is in review upstream ([PR #7570](https://github.com/crewAIInc/crewAI/pull/7570)). Until it ships, this page wraps the SDK.

## Install

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install keenable 'crewai[tools]'
```

## Add search to a crew

Define a tool that calls the SDK, then give it to an agent:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from crewai import Agent, Task, Crew
from crewai.tools import tool
from keenable import Keenable

client = Keenable()  # keyless by default; reads KEENABLE_API_KEY when set


@tool("Keenable Web Search")
def keenable_search(query: str) -> str:
    """Search the web and return cited results for the agent."""
    return client.search(query, max_results=5).to_context()


researcher = Agent(
    role="Researcher",
    goal="Answer with live web sources",
    backstory="You search before you claim a fact.",
    tools=[keenable_search],
)

task = Task(
    description="What changed in the latest Python release? Cite sources.",
    expected_output="A short answer with numbered source URLs.",
    agent=researcher,
)

Crew(agents=[researcher], tasks=[task]).kickoff()
```

`to_context()` returns a numbered block of `[n] Title (url)` entries that the model can cite. To read a single page, add a tool that calls `page = client.fetch(url)` and returns `page.content`.

> [!NOTE]
>
> Set `KEENABLE_API_KEY` to remove the hourly request cap. If you don't set a key, calls run on the shared keyless tier, which allows 1,000 requests per hour per IP address. See [Rate limits](/rate-limits).

## Related pages

> [card] [Google ADK](/integrations/google-adk)
>
> Give Google ADK agents Keenable web search and page fetch by adding the hosted MCP server as an McpToolset. No ADK-specific package or API key needed.

> [card] [Composio](/integrations/composio)
>
> Keenable as a Composio toolkit: your agent searches the web and reads pages through Composio, next to the other apps it uses there.

> [card] [Haystack](/integrations/haystack)
>
> Add web search and page fetch to Haystack pipelines with the KeenableWebSearch and KeenableFetcher components. They work without an API key.

> [card] [Overview](/sdks)
>
> Install the official Keenable SDK for Python, TypeScript, Go or Rust with one command, search with no key, then add fetch, tool calling and Monitors.


---

# Web search in Cursor over MCP
Source: https://docs.keenable.ai/integrations/cursor

Add Keenable to Cursor over MCP with one click, an mcp.json entry or the Keenable CLI, and turn off Cursor's own web search.

*MCP server*

Cursor connects to Keenable as a remote MCP server at `https://api.keenable.ai/mcp`. Add it with a one-click link, an entry in `mcp.json`, or one command with the [Keenable CLI](/cli). Cursor's agent also has its own Web Search and Web Fetch tools. If both sets of tools are on, the agent picks between them on each lookup. [Turn Cursor's tools off](#turn-off-the-built-in-search) and Keenable handles every search.

## Install

### One click

[Add to Cursor](cursor://anysphere.cursor-deeplink/mcp/install?name=keenable\&config=eyJ1cmwiOiJodHRwczovL2FwaS5rZWVuYWJsZS5haS9tY3AifQ==)

The link opens Cursor and adds the server with no key, so it runs on the shared public tier: 1,000 requests per hour and up to 10 per second per IP (see [Rate limits](/rate-limits)). To use your own key, add it to `mcp.json` as below, or use the CLI.

### mcp.json

Add the server to `~/.cursor/mcp.json` to use it in every project, or to `.cursor/mcp.json` in a repository to share it with that project only:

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

The key travels in the `X-API-Key` header. Create one in the [console](https://app.keenable.ai/console); see [Authentication](/authentication). If the file already has an `mcpServers` object, add the `keenable` entry to it rather than adding a second one. Omit the `headers` block to run on the public tier.

Don't put a project-level `.cursor/mcp.json` that holds your key under version control. Keep the key in the global file, or leave the header out of the shared one.

### Keenable CLI

These commands install the CLI, sign you in and add Keenable to Cursor:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
brew install keenableai/tap/keenable-cli
keenable login
keenable configure-mcp --cursor --yes
```

`keenable login` opens a browser device-code flow and stores the credentials locally. `configure-mcp --cursor` then writes the same entry to `~/.cursor/mcp.json`, with the stored key in its `headers` and `"type": "streamable-http"`. It leaves your other servers in the file as they are.

For CI or headless hosts, `keenable login --api-key <KEY>` works too, but the key lands in shell history. On a developer machine, use the browser flow. Run `keenable reset --cursor` to remove the entry. Other install methods are on the [CLI](/cli#installation) page.

## Turn off the built-in search

Cursor's agent ships Web Search and Web Fetch tools, enabled by default. Open **Cursor Settings → Agents → Context and Tools** and turn both off (the labels and the exact submenu can move between Cursor releases). Keenable's `search_web_pages` and `fetch_page_content` are then the only search and fetch tools the agent has. Keep Web Fetch on if you want Cursor's own page reader for other work.

Those toggles also apply to subagents. If the settings path above doesn't match your build, open a new Agent chat and check the tools list: when Cursor's own Web Search / Web Fetch are gone and the Keenable tools remain, the switch worked. To turn the built-in search back on, switch the toggles on again.

### Tell the agent which tool to use

A rule makes the choice explicit, which helps when you keep Cursor's tools on. Add it under **Customize → Rules** as a user rule to apply it everywhere, or put it in `AGENTS.md` at the root of a repository:

```markdown theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
## Web search

- Use `search_web_pages` for anything that needs the web.
- Follow a search with `fetch_page_content` to read the sources you cite.
```

To make the agent check a library's current docs before it writes code against it, add the rule in [Docs lookup for coding agents](/guides/docs-lookup-for-coding-agents).

## Verify

Open **Customize** in the sidebar and check that **keenable** is listed and switched on, with its tools: `search_web_pages`, `fetch_page_content` and `get_billing`, plus the Monitors tools with a key when Monitors is on for your organization. Then start a new Agent chat and send this prompt:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Search the web for the release notes of the latest Node.js LTS version from the last 30 days, and cite the page you used.
```

The agent should call `search_web_pages` without being told to, typically with a query like `release notes for the latest Node.js LTS version` and a `published_after` such as `30d`. The model picks the arguments, so yours may differ. The tool returns one `Title:` / `URL:` block per result, and the agent should answer with a link to one of those pages. See [Verify the connection](/mcp-server#verify-the-connection) for the full result format.

> [!NOTE]
>
> If the server is listed but the agent never calls it, start a new chat after adding the server or changing the toggles. If it still searches with its own tool, confirm Web Search is off in settings, or check the chat's tools list as described [above](#turn-off-the-built-in-search).

## Keenable SELECT

**Keenable SELECT** is a second Keenable server that answers a question with one SQL query over live web results and returns a table. It has its own Add to Cursor link; see [SELECT](/select).

→ [Full MCP server reference](/mcp-server)

## Related pages

> [card] [DeepSeek Harness](/integrations/deepseek-harness)
>
> Keenable web search and page fetch for DeepSeek Harness's built-in web_search and web_fetch tools, with any model and no API key.

> [card] [Codex](/integrations/codex)
>
> Add Keenable to Codex over MCP or the Plugins Directory, and turn off Codex's built-in web search so the agent calls Keenable.

> [card] [Google Antigravity](/integrations/antigravity)
>
> Install Keenable from the Plugin Marketplace in Antigravity: web search, page fetch and a web lookup skill, with no API key.

> [card] [Agent skill](/agent-skill)
>
> Install the keenable-web-search skill for keyless web search through a bundled script, with no MCP client. Or pick the docs or CLI skills, which can use a key.


---

# de-anthropocentric research engine web retrieval
Source: https://docs.keenable.ai/integrations/de-anthropocentric-research-engine

Keenable is one of the MCP servers the de-anthropocentric research engine recommends for web retrieval, with no install and no key.

*Recommended MCP server*

Give your de-anthropocentric research engine (DARE) runs Keenable web search and page fetch. DARE is a library of agent skills that binds to no retrieval tool: a run searches with whatever MCP servers your coding agent already has. Its README lists Keenable among the recommended servers because it needs no install and no key.

→ [View the change on GitHub](https://github.com/yogsoth-ai/de-anthropocentric-research-engine/pull/29)

## Install the engine

Run this in your own project directory, not in a clone of the DARE repository:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npx skills add yogsoth-ai/de-anthropocentric-research-engine --skill '*'
```

## Add Keenable to your agent

DARE ships no MCP config file. Add Keenable to the coding agent that runs DARE instead. In Claude Code, put this in `.mcp.json` at the root of your project:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "mcpServers": {
    "keenable": { "type": "http", "url": "https://api.keenable.ai/mcp" }
  }
}
```

For other agents, see [MCP server](/mcp-server#installation).

## Use it in a research run

Start a run with `/dare` and give it a research direction. When a step needs the web, the agent can call `search_web_pages` and `fetch_page_content`. See the [MCP server reference](/mcp-server) for the full tool list.

> [!NOTE]
>
> This entry sends no key, so calls run on the shared public tier at [lower rate limits](/rate-limits). To remove the hourly request cap, add `"headers": { "X-API-Key": "keen_<your_key>" }` to the `keenable` entry in `.mcp.json`.

## Related pages

> [card] [GPT Researcher](/integrations/gpt-researcher)
>
> Give GPT Researcher keyless web search with the gpt-researcher-keenable retriever plugin. Install it and set RETRIEVER=keenable, with no code changes.

> [card] [Qwen-MM-Plugins](/integrations/qwen-mm-plugins)
>
> Use Keenable for web_search and web_extractor in the Qwen-MM-Plugins search plugin with QWEN_MM_SEARCH_BACKEND=keenable. Works without an API key.

> [card] [Hermes Agent](/integrations/hermes-agent)
>
> Keenable ships inside Hermes Agent as a web backend for web_search and web_extract. There's no plugin to install, and no API key or account to create.

> [card] [Search quickstart](/products/search)
>
> Give your agent ranked web pages with excerpts ready to cite. Try it with no API key. Code, cost per mode, filters by site, date and domain, and gotchas.


---

# DeepSeek Harness web search and fetch
Source: https://docs.keenable.ai/integrations/deepseek-harness

Keenable web search and page fetch for DeepSeek Harness's built-in web_search and web_fetch tools, with any model and no API key.

*Plugin*

Give DeepSeek Harness web search and page fetch that work with any model, local models included, with no API key. The `@keenable/dsh-keenable` plugin answers Harness's built-in `web_search` and `web_fetch` tools through Keenable. The search provider Harness ships with needs a DeepSeek account or API key.

→ [@keenable/dsh-keenable on npm](https://www.npmjs.com/package/@keenable/dsh-keenable)

## Install

You need DeepSeek Harness 0.2.0-rc.2 or newer (below 0.4) and Node.js 22.12 or newer. On a 0.1.x Harness, install `@keenable/dsh-keenable@0.1.0` instead.

### Install the plugin

In Harness, open **Plugins → Add plugin**, enter `@keenable/dsh-keenable`, then choose **Install → Enable now**.

If you use the [dsh-market](https://github.com/dsh-market/dsh-market) plugin market, search its catalog for Keenable and install it from there.

Or install from the terminal into the profile you run, then restart Harness:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npx @deepseek-ai/dsh plugin --profile web add @keenable/dsh-keenable
npx @deepseek-ai/dsh web
```

Each profile (`web`, `tui` and `headless`) needs its own install.

### Use it

The plugin points both web tools at Keenable, with nothing to configure. Ask the model to search the web or read a URL.

`web_search` returns a title, URL, excerpt and publication date (when known) for each result. `web_fetch` returns the page as markdown. Keenable's servers fetch each page, so the machine running Harness never requests a URL the model chose. Requests to private or internal hosts are refused.

### Add a key (optional)

If you don't add a key, both tools run on the shared public tier at [lower rate limits](/rate-limits). To remove the hourly cap, create a key in the [console](https://app.keenable.ai/console), then either set `KEENABLE_API_KEY` in the environment Harness starts in, or open **Plugins → @keenable/dsh-keenable** and save the key with the **Configure** control on the `keenable` row. A key saved on the page wins over the environment variable. The `headless` profile doesn't read keys saved on the page, so set the environment variable there.

To keep Harness's local fetch provider and use Keenable for search only, see the [plugin README](https://github.com/keenableai/dsh-keenable#keeping-the-local-fetch-provider).

## Related pages

> [card] [Google Antigravity](/integrations/antigravity)
>
> Install Keenable from the Plugin Marketplace in Antigravity: web search, page fetch and a web lookup skill, with no API key.

> [card] [Cursor](/integrations/cursor)
>
> Add Keenable to Cursor over MCP with one click, an mcp.json entry or the Keenable CLI, and turn off Cursor's own web search.

> [card] [OpenCode](/integrations/opencode)
>
> Give OpenCode agents web search and page fetch as native tools with the opencode-keenable plugin. Add one line to opencode.json, with no CLI or login.

> [card] [CLI](/cli)
>
> Install the Keenable CLI, sign in once, add Keenable to Claude Code, Cursor and Codex over MCP, and search, fetch and run monitors from the terminal.


---

# Web search in Devin Desktop over MCP
Source: https://docs.keenable.ai/integrations/devin-desktop

Add Keenable to Devin Desktop (formerly Windsurf) over MCP. Config paths for Devin Local and the legacy Windsurf data directory.

*MCP server*

Give [Devin Desktop](https://devin.ai/), Cognition's editor formerly called Windsurf, web search and page fetch through the Keenable MCP server at `https://api.keenable.ai/mcp`. Add the server in an `mcp_config.json` file, or with one command from the [Keenable CLI](/cli).

## Install

### mcp_config.json

Devin Local reads MCP servers from these files. Use the user-scope file to make Keenable available in every project:

| Scope | Path |
| - | - |
| User | `~/.config/devin/mcp_config.json` (Windows: `%APPDATA%\devin\mcp_config.json`) |
| Project | `.devin/mcp_config.json` |
| Local (gitignored) | `.devin/mcp_config.local.json` |

Add this entry to one of them:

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

Devin Local reads the address from `url`. Create a key in the [console](https://app.keenable.ai/console?utm_source=docs\&utm_medium=cta\&utm_campaign=devin_desktop\&utm_content=console), and see [Authentication](/authentication) for details. To run on the public tier, omit the `headers` block and point `url` at the keyless endpoint, `https://api.keenable.ai/mcp-public`. The public tier allows 1,000 requests per hour and up to 10 per second per IP address (see [Rate limits](/rate-limits)).

Don't commit a config file that holds your key. Put the key in `.devin/mcp_config.local.json` or the user-scope file.

### Legacy Windsurf path

A pre-rebrand install reads `~/.codeium/windsurf/mcp_config.json` instead. Use the same JSON there, with the key `serverUrl` in place of `url`.

### Keenable CLI

Install the CLI, sign in, and write the entry to the user-scope file:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
brew install keenableai/tap/keenable-cli
keenable login
keenable configure-mcp --devin --yes
```

`keenable login` opens a browser device-code sign-in and stores your credentials locally. `configure-mcp --devin` writes the entry, with `url` and the stored key, to `~/.config/devin/mcp_config.json`. With no stored key, it writes `https://api.keenable.ai/mcp-public` and no headers. The command does nothing unless the `~/.config/devin` directory exists. To remove the entry, run `keenable reset --devin`. For other ways to install the CLI, see [CLI](/cli#installation).

For a pre-rebrand install, `configure-mcp --windsurf` writes the entry with `serverUrl` to the legacy `~/.codeium/windsurf/mcp_config.json` instead.

## Use it

Check that Devin Desktop lists the **keenable** server with `search_web_pages`, `fetch_page_content` and `get_billing`, plus the Monitors tools with a key when Monitors is on for your organization. Then send this prompt:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Search the web for the release notes of the latest Node.js LTS version from the last 30 days, and cite the page you used.
```

Devin Desktop should call `search_web_pages`, typically with a query like `release notes for the latest Node.js LTS version` and a `published_after` such as `30d`. The model picks the arguments, so yours may differ. The tool returns one `Title:` / `URL:` block per result, and Devin Desktop should answer with a link to one of those pages. For a known URL, ask it to read the page with `fetch_page_content`. See [Verify the connection](/mcp-server#verify-the-connection) for the full result format.

See [MCP server](/mcp-server) for the tool list and every other client.

## Related pages

> [card] [oh-my-pi](/integrations/oh-my-pi)
>
> Use Keenable as the web search engine in oh-my-pi (omp), the coding agent, with the web/keenable model role. Works without an API key.

> [card] [Pi](/integrations/pi)
>
> Give the Pi coding agent web search and page fetch with the @keenable/pi-search package, or pick Keenable in pi-web-access.

> [card] [OpenClaude](/integrations/openclaude)
>
> Make Keenable the web search backend in OpenClaude with /search keenable or WEB_SEARCH_PROVIDER=keenable. No key needed, in OpenClaude 0.34.0 and later.

> [card] [Agent skill](/agent-skill)
>
> Install the keenable-web-search skill for keyless web search through a bundled script, with no MCP client. Or pick the docs or CLI skills, which can use a key.


---

# Dify web search plugin
Source: https://docs.keenable.ai/integrations/dify

Add web search and page fetch to Dify agents and workflows with the Keenable plugin from the Dify Marketplace. Works without an API key.

*Marketplace plugin*

Give your Dify agents and workflows web search and page fetch with the `keenable` tool plugin. It adds two tools, **Keenable Search** and **Keenable Fetch**, and runs without an API key.

→ [keenable on Dify Marketplace](https://marketplace.dify.ai/plugin/keenable/keenable) · [plugin source](https://github.com/keenableai/dify-plugin-keenable)

## Install

The plugin needs Dify 1.2.0 or later, on Dify Cloud or a self-hosted instance.

**1. Find the plugin**

Open the [Dify Marketplace](https://marketplace.dify.ai/plugin/keenable/keenable), or search for "Keenable" in your workspace's plugin marketplace.

**2. Install it**

Select **Install**. Dify adds the **Keenable** tool provider to your workspace.

**3. Authorize the provider**

Open **Integrations** → **Tools** → **Tool Plugin**, select **Keenable**, and save. Leave **Keenable API key (optional)** empty to run on the keyless tier, or paste a `keen_…` key from the [console](https://app.keenable.ai/console/api-keys).

If you paste a key, Dify checks it with one search when you save. An invalid key fails at that point, not on the first agent run.

## Add the tools

Add **Keenable Search** or **Keenable Fetch** to an Agent app or to a Workflow tool node.

* **In an Agent app**, add both tools. The model calls Keenable Search to find pages, then Keenable Fetch to read the most relevant one.
* **In a Workflow**, add a Tool node and set its inputs. Each tool returns a `json` output for later nodes and a `text` output for an LLM node.

| Tool | Input | Required | What it does |
| - | - | - | - |
| Keenable Search | `query` | Yes | The search query. |
| Keenable Search | `mode` | No | `pro` (default) or `realtime`. |
| Keenable Search | `site` | No | Keep results from one domain, such as `github.com`. |
| Keenable Search | `published_after` | No | Keep pages published on or after a date, as `YYYY-MM-DD`. |
| Keenable Search | `published_before` | No | Keep pages published on or before a date, as `YYYY-MM-DD`. |
| Keenable Fetch | `url` | Yes | An absolute `http` or `https` URL to read. |

Keenable Search returns `{"results": [...]}` in `json`, with each result's `title`, `url`, `snippet` and `published_at`. Its `text` output lists the results with the first 500 characters of each snippet. Keenable Fetch returns the page fields in `json` and the page as markdown in `text`.

The model sets every input per call, so an agent can narrow a search to one site or a date range on its own.

## Check the connection

From the machine that hosts Dify, run a keyless search like the one the plugin sends. A self-hosted Dify behind an egress firewall needs outbound HTTPS to `api.keenable.ai` on port 443, and this request tests it:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -sS -X POST "https://api.keenable.ai/v1/search/public" \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My Dify app" \
  -d '{ "query": "Dify plugin development guide", "mode": "pro", "site": "docs.dify.ai" }'
```

You get a JSON object with a `results` array. If the request times out, allow `api.keenable.ai` in your egress rules. The plugin calls no other host, unless `KEENABLE_API_URL` is set on the plugin runtime.

## Troubleshooting

The plugin returns errors as a `text` message, so an agent run continues and the model sees what went wrong.

| Message | Cause | Fix |
| - | - | - |
| `Keenable rate limit exceeded (429)` | The keyless tier allows 1,000 requests per hour per IP address. | Add an API key to the provider. See [Rate limits](/rate-limits). |
| `Keenable authentication failed (401)` | The saved key is wrong or incomplete. | Copy the key again from the console and save the provider. See [Errors](/errors#401-invalid-key). |
| `Keenable: insufficient credits (402)` | Your organization is out of funds. | Add funds in the console. See [Errors](/errors#402). |
| `Keenable API error (422)` | Keenable couldn't extract text from the page, often a JavaScript-only app. | Fetch a different URL. |
| `Refusing to fetch a private/internal address` | The URL points at a loopback, private or cloud metadata address. | Pass a public URL. The plugin blocks these before sending a request. |
| `No results found for '…'` | The search matched nothing. | Remove the `site` or date filters, or rephrase the query. |

For the same tools in other visual builders, see [Langflow](/integrations/langflow) and [n8n](/integrations/n8n).

> [!NOTE]
>
> Without a key, calls run on the shared keyless tier at [lower rate limits](/rate-limits). Paste a `keen_…` key into **Keenable API key (optional)** to use your organization's limits and remove the hourly cap.

## Related pages

> [card] [Convex](/integrations/convex)
>
> Add Keenable search and fetch to a Convex app with the @keenable/convex component, with or without an API key.

> [card] [Tines](/integrations/tines)
>
> Call Keenable web search and page fetch from Tines stories with the HTTP Request action, with no key to start.

> [card] [RAGFlow](/integrations/ragflow)
>
> Give RAGFlow agents web search with the Keenable tool built into RAGFlow's visual agent builder. Works without an API key.

> [card] [Fetch (POST)](/api-reference/fetch-post)
>
> Read up to 20 web pages in one call with POST /v1/fetch: markdown, an answer to a prompt, typed JSON, links and images for each URL.


---

# Keenable in MCP registries and directories
Source: https://docs.keenable.ai/integrations/directories

Every MCP registry, connector directory and skill catalog that lists Keenable, with a link to each listing and the install command it uses.

Install Keenable from the catalog you already use. Every listing on this page points at Keenable's hosted MCP server or at the `keenable-web-search` skill. The MCP server listings give you the same tools wherever you find them: `search_web_pages` and `fetch_page_content`. The skill listings give your agent search through a Python script, with no MCP client and no page fetch tool. All listings but the OpenAI plugin work with no API key to start. See the [MCP server](/mcp-server) reference for per-client setup.

## Listings

| Listing | What it lists | How you install from it |
| - | - | - |
| [Claude Connectors Directory](/integrations/claude) | Keenable Web Search connector | **Customize → Connectors**, then search for **Keenable Web Search**. |
| [OpenAI Plugins Directory](/integrations/chatgpt) | Keenable plugin for ChatGPT and Codex | **Plugins** in ChatGPT, then search for **Keenable**. |
| [Antigravity Plugin Marketplace](/integrations/antigravity) | Keenable plugin with search, fetch and the skill | **Customizations → Marketplace → Keenable**. |
| [Official MCP Registry](https://registry.modelcontextprotocol.io/v0/servers?search=ai.keenable) | Server `ai.keenable/web-search`: the remote endpoint and the `@keenable/mcp` npm package | Clients that read the registry install it by that name. See [Read the registry entry](#read-the-registry-entry). |
| [GitHub MCP Registry](https://github.com/mcp/ai.keenable/web-search) | Server `ai.keenable/web-search` | **Install** on the listing, then pick VS Code. See [VS Code from the GitHub MCP Registry](#vs-code-from-the-github-mcp-registry). |
| [Glama](https://glama.ai/mcp/connectors/ai.keenable.api/keenable-web-search) | Keenable Web Search connector | Add the connector in Glama. It connects to the hosted server. |
| [PulseMCP](https://www.pulsemcp.com/servers/keenable-web-search) | Server `ai.keenable/web-search`, marked official | Copy the remote URL into your client. No account or key. |
| [mcp.so](https://mcp.so/servers/keenable-mcp) | Keenable Web Search | The `npx -y @keenable/mcp` config. See [Local bridge from npm](#local-bridge-from-npm). |
| [LobeHub](https://lobehub.com/mcp/keenableai-keenable-mcp) | Keenable MCP (`keenableai-keenable-mcp`) | The remote URL, or the same npm bridge. |
| [Official MCP servers list](https://github.com/VoltAgent/official-mcp-servers) | Keenable, under Emerging and Independent | Links to the [keenable-mcp repository](https://github.com/keenableai/keenable-mcp). |
| [skills.sh](https://skills.sh/keenableai/keenable-mcp/keenable-web-search) | The `keenable-web-search` agent skill | `npx skills add`. See [Agent skill from skills.sh](#install-the-agent-skill). |
| [ClawHub](https://clawhub.ai/keenable/keenable-web-search) | The `keenable-web-search` agent skill | Install it from ClawHub. The skill has no dependencies. |

If a listing shows a setup that differs from the [MCP server](/mcp-server) page, follow the MCP server page.

## Read the registry entry

The Official MCP Registry serves each published version of `ai.keenable/web-search` as JSON. To see the latest manifest, with its remote URL and npm package:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -s "https://registry.modelcontextprotocol.io/v0/servers?search=ai.keenable"
```

The entry with `"isLatest": true` is the current one. Its `remotes` list holds a Streamable HTTP endpoint with an optional `X-API-Key` header, and its `packages` list holds `@keenable/mcp` with an optional `KEENABLE_API_KEY` variable.

## VS Code from the GitHub MCP Registry

The GitHub MCP Registry backs one-click MCP installs in VS Code. It reads the same `server.json` as the Official MCP Registry, so **Install** on the listing adds the registry's remote: the keyless endpoint `https://api.keenable.ai/mcp-public?keenable_title=mcp-registry`. That endpoint publishes no OAuth discovery, and it accepts an optional `X-API-Key` header. See [Keyless endpoint for listings and presets](/mcp-server#keyless-endpoint-for-listings-and-presets).

To write the entry by hand, for example because you will add your own key, point it at `/mcp`:

```json .vscode/mcp.json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "servers": {
    "keenable": {
      "type": "http",
      "url": "https://api.keenable.ai/mcp",
      "headers": { "X-API-Key": "keen_<your_key>" }
    }
  }
}
```

Leave out `headers` to run on the public tier. VS Code uses the top-level key `servers`, not `mcpServers`. Open Copilot Chat in agent mode: the tools picker lists `search_web_pages` and `fetch_page_content`.

## Local bridge from npm

mcp.so, LobeHub and the registry's npm entry use the stdio bridge, which runs locally and forwards to the hosted server. This is the shape for clients that take only local commands, such as Claude Desktop's config file:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "mcpServers": {
    "keenable": {
      "command": "npx",
      "args": ["-y", "@keenable/mcp"]
    }
  }
}
```

Add `"env": { "KEENABLE_API_KEY": "keen_<your_key>" }` to the entry to use your key. See [Local bridge (with an API key)](/mcp-server#local-bridge-with-an-api-key).

## Install the agent skill

The skill gives agents web search through a Python script, with no MCP client. Install it into a project for Claude Code:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npx skills add keenableai/keenable-mcp --skill keenable-web-search -a claude-code -y
```

The command prints where it copied the skill. Change `-a` for another agent. See [Agent skill](/agent-skill).

> [!NOTE]
>
> Most listings start keyless, on the shared public tier at [lower rate limits](/rate-limits). For the registry entries, Glama, PulseMCP, mcp.so and LobeHub, add an [API key](/api-keys) in the `X-API-Key` header, or as `KEENABLE_API_KEY` for the npm bridge, to use your organization's limits. The skill takes no key. The Claude connector and the Antigravity plugin take no key either, and their pages show how to add Keenable on your own account. The OpenAI plugin is the exception: you sign in to a Keenable account, and usage counts against that organization's limits and pricing. See [ChatGPT and Codex](/integrations/chatgpt).

## Related pages

> [card] [Integrations](/integrations)
>
> Connect Keenable web search and page fetch to Claude Code, Cursor, Codex, LangChain, the Vercel AI SDK and other agent tools. Many work without an API key.

> [card] [Cursor](/integrations/cursor)
>
> Add Keenable to Cursor over MCP with one click, an mcp.json entry or the Keenable CLI, and turn off Cursor's own web search.

> [card] [CLI](/cli)
>
> Install the Keenable CLI, sign in once, add Keenable to Claude Code, Cursor and Codex over MCP, and search, fetch and run monitors from the terminal.


---

# FrontierAgent web search with Keenable
Source: https://docs.keenable.ai/integrations/frontier-agent

Set WEB_SEARCH_PROVIDER=keenable to send FrontierAgent's web_search tool to Keenable, up to 50 results per query. Works without an API key.

*Search provider in FrontierAgent*

Keenable is a search provider for the `web_search` tool in [FrontierAgent](https://github.com/ApodexAI/FrontierAgent), the terminal agent you launch in any project. Serper stays the default. Set one variable and `web_search` sends its queries to Keenable instead, without an API key.

→ [Global install guide in the FrontierAgent repository](https://github.com/ApodexAI/FrontierAgent/blob/main/docs/install/global-install.md)

## Install

FrontierAgent has no releases yet, so it ships from its `main` branch. Install it as a tool with [uv](https://docs.astral.sh/uv/):

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
uv tool install --python 3.12 git+https://github.com/ApodexAI/FrontierAgent.git
```

This installs `frontier-agent` and its alias `apodex`.

## Select Keenable

A global install reads settings from `~/.config/apodex/env` (or `$XDG_CONFIG_HOME/apodex/env`), next to your model settings. Add the provider line:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
config_dir="${XDG_CONFIG_HOME:-$HOME/.config}/apodex"
mkdir -p "$config_dir"
echo "WEB_SEARCH_PROVIDER=keenable" >> "$config_dir/env"
chmod 600 "$config_dir/env"
```

Open a terminal in a project and run `frontier-agent`. When the agent calls `web_search`, the query goes to Keenable. For a clone run with `uv sync`, put the same line in the repository's `.env`, or export it in the shell.

## Settings

| Setting | What it does |
| - | - |
| `WEB_SEARCH_PROVIDER=keenable` | Sends `web_search` to Keenable, up to 50 results per query. `serper` is the default. |
| `KEENABLE_API_KEY` | Optional. With a key, searches go through your Keenable account at its higher limits and use its credits. |

The setting changes `web_search` only. `web_fetch` keeps its own provider.

The env file takes plain `KEY=value` lines and reads values literally: `${VAR}` is not expanded. `APODEX_ENV_FILE=/path/to/file` points FrontierAgent at a different file.

> [!NOTE]
>
> Without a key, searches run on the shared public tier at [lower rate limits](/rate-limits). Add `KEENABLE_API_KEY` to the same env file to use your organization's limits. See [API keys](/api-keys).

## Related pages

> [card] [Claude Octopus](/integrations/claude-octopus)
>
> Set OCTOPUS_RESEARCH_WEB_SEARCH=keenable so Claude Octopus research runs one Keenable search and hands every perspective the top results. No key needed.

> [card] [OpenClaude](/integrations/openclaude)
>
> Make Keenable the web search backend in OpenClaude with /search keenable or WEB_SEARCH_PROVIDER=keenable. No key needed, in OpenClaude 0.34.0 and later.

> [card] [Gajae-Code](/integrations/gajae-code)
>
> Use Keenable as the web search provider in Gajae-Code (gjc), the coding-agent harness, with providers.webSearch set to keenable. No key needed.

> [card] [Connect your agent (MCP)](/mcp-server)
>
> Connect the Keenable MCP server to Claude Code, Cursor, Codex and other clients for web search and fetch with no key. Sign in for higher limits and Monitors.


---

# Gajae-Code web search with Keenable
Source: https://docs.keenable.ai/integrations/gajae-code

Use Keenable as the web search provider in Gajae-Code (gjc), the coding-agent harness, with providers.webSearch set to keenable. No key needed.

*Search provider in Gajae-Code*

Keenable is a web search provider in [Gajae-Code](https://github.com/Yeachan-Heo/gajae-code) (`gjc`), the coding-agent harness you drop into any repository. Select it and the agent's `web_search` tool sends queries to Keenable. It works without an API key.

→ [web_search in Gajae-Code's docs](https://github.com/Yeachan-Heo/gajae-code/blob/main/docs/tools/web_search.md)

## Install

Keenable is in Gajae-Code 0.21.1, the current release on 19 November 2026. Gajae-Code's README has the install script for each platform, for example on Linux and macOS:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -fsSL https://raw.githubusercontent.com/Yeachan-Heo/gajae-code/main/scripts/install.sh | sh
```

The README also shows how to download the script at a release tag and read it before you run it.

## Select Keenable

Set the search provider from the shell:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
gjc config set providers.webSearch keenable
```

The setting is saved in the global `config.yml` of the agent directory, `~/.gjc/agent/` by default. `gjc config path` prints the directory in use. Start `gjc` and ask a question that needs the web: the agent's `web_search` calls go to Keenable.

To keep another provider first and fall back to Keenable, list it in `web_search.fallback` instead.

## Settings

| Setting | What it does |
| - | - |
| `providers.webSearch: keenable` | Uses Keenable for `web_search`. Keenable is never picked in `auto` mode. |
| `web_search.fallback` | A list of providers to try after the selected one. Keenable can be one of them. |
| `KEENABLE_API_KEY` | Optional. With a key, or a stored `keenable` credential, gjc calls `/v1/search` with `X-API-Key` instead of the keyless `/v1/search/public`. |

Each request carries `query`, `max_results` and an `X-Keenable-Title` header. Gajae-Code asks for 10 results by default and up to 50.

> [!NOTE]
>
> Without a key, searches run on the shared public tier at [lower rate limits](/rate-limits). Export `KEENABLE_API_KEY`, or add it to `~/.gjc/agent/.env`, to use your organization's limits. See [API keys](/api-keys).

## Related pages

> [card] [Codex](/integrations/codex)
>
> Add Keenable to Codex over MCP or the Plugins Directory, and turn off Codex's built-in web search so the agent calls Keenable.

> [card] [Claude Octopus](/integrations/claude-octopus)
>
> Set OCTOPUS_RESEARCH_WEB_SEARCH=keenable so Claude Octopus research runs one Keenable search and hands every perspective the top results. No key needed.

> [card] [Cursor](/integrations/cursor)
>
> Add Keenable to Cursor over MCP with one click, an mcp.json entry or the Keenable CLI, and turn off Cursor's own web search.

> [card] [Agent skill](/agent-skill)
>
> Install the keenable-web-search skill for keyless web search through a bundled script, with no MCP client. Or pick the docs or CLI skills, which can use a key.


---

# Web search in Gemini and Gemini CLI
Source: https://docs.keenable.ai/integrations/gemini

Add Keenable to the Gemini app as a custom MCP app, or to Gemini CLI with one command, and keep Gemini CLI's own web search from competing with it.

*MCP custom app*

Give Gemini web search and page reading through Keenable. In the Gemini app, you add Keenable as a custom app by pasting its MCP server URL and signing in to your Keenable account. In Gemini CLI, you add the same server with one command. Gemini also searches the web with Google. In Gemini CLI you can turn that search off. In the Gemini app, you pick Keenable for a prompt with `@`.

## Gemini app

### Add the custom app

You add the app once in the web app at [gemini.google.com](https://gemini.google.com). After that, it works in both the Gemini web app and the Gemini mobile app.

**1. Open Connected Apps**

On your computer, open [gemini.google.com](https://gemini.google.com), click **Settings** at the bottom, then **Connected Apps**. If you don't see **Connected Apps**, click **Personal Intelligence** first, then **Connected Apps**.

**2. Add the server URL**

Under **Custom apps**, click **Add a custom app**, enter this URL, and click **Next**:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
https://api.keenable.ai/mcp-oauth
```

Leave **Advanced features** as it is. Keenable supports Dynamic Client Registration, so Gemini registers itself and there are no credentials to enter.

**3. Sign in**

Follow the on-screen instructions, sign in to Keenable, and allow access.

Searches then count against your current organization in Keenable, with its [rate limits](/rate-limits) and [pricing](/pricing). Signing in also adds the [Monitors tools](/mcp-server#monitors-tools).

> [!NOTE]
>
> Google limits custom apps to personal Google Accounts, so you can't add one if you sign in to Gemini with a work or school account. You also need to be 18 or over, be in the US, and have Gemini's **History** setting on. See Google's [Connect & manage custom apps](https://support.google.com/gemini/answer/17209137) for the current requirements.

### Use it in a chat

If a connected app fits the prompt, Gemini can call it on its own, but Gemini also searches with Google. Google documents no setting that turns that search off in the Gemini app. To make sure Gemini uses Keenable for a prompt, type `@` in the message box and select the Keenable app.

To turn Keenable off, open **Settings → Connected Apps** again and switch it off under **Custom apps**. To remove it, click **More details → Remove app**, which also unlinks Keenable from your Google Account.

## Gemini CLI

### Add the server

Run this command with your own key in place of `keen_<your_key>`:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
gemini mcp add --transport http --scope user keenable https://api.keenable.ai/mcp \
  --header "X-API-Key: keen_<your_key>"
```

`--scope user` makes it available in every project. Without it, Gemini CLI adds the server to the current project only. The key also adds the [Monitors tools](/mcp-server#monitors-tools) when Monitors is on for your organization. Omit the `--header` flag to run on the public tier at [lower rate limits](/rate-limits), with the two web tools and `get_billing` but no Monitors tools.

### Turn off the built-in search

Gemini CLI ships its own `google_web_search` and `web_fetch` tools. Deny them with a policy file. Create `~/.gemini/policies/keenable.toml`:

```toml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
[[rule]]
toolName = ["google_web_search", "web_fetch"]
decision = "deny"
priority = 100
```

Gemini CLI loads every `.toml` file in `~/.gemini/policies`. A deny rule that names a whole tool removes it from the model's context, so Keenable's `search_web_pages` and `fetch_page_content` are the only search and fetch tools it has left. Drop `"web_fetch"` if you want to keep Gemini's own page reader.

To turn the built-in search back on, delete the file.

### Verify

Run `/mcp` in Gemini CLI to confirm **keenable** is connected, or run `gemini mcp list` from your shell. `/mcp` lists `search_web_pages`, `fetch_page_content` and `get_billing`, plus the Monitors tools with a key when Monitors is on for your organization. Then send this prompt:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Search the web for the release notes of the latest Node.js LTS version from the last 30 days, and cite the page you used.
```

Gemini should call `search_web_pages` without being told to, typically with a query like `release notes for the latest Node.js LTS version` and a `published_after` such as `30d`. The model picks the arguments, so yours may differ. The tool returns one `Title:` / `URL:` block per result, and Gemini should answer with a link to one of those pages. See [Verify the connection](/mcp-server#verify-the-connection) for the full result format.

## What to ask

Keenable gives Gemini two web tools, and Gemini combines them across a longer task.

> [card] Search
>
> Ranked results with an excerpt of each page's text, narrowed to one site or a date range when the question calls for it.

> [card] Read
>
> Any URL as clean markdown: documentation, changelogs, issues, papers, pricing pages.

> [card] Research
>
> Several searches, the pages worth reading, and an answer that cites them.

Ask for the result you want, and say which sources count. In the Gemini app, start with `@` and the Keenable app:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
What changed in the EU AI Act guidance this month? Use the official
pages and cite each one.
```

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Find the release notes for every version of zod between the one in package.json
and the latest, list the breaking changes, and update our schemas to match.
```

The first suits the Gemini app. The second suits Gemini CLI, where Gemini can act on what it finds in your repository.

## More from Keenable

Gemini CLI also installs Keenable as an extension, with a skill for web lookups. See [Google Antigravity](/integrations/antigravity#gemini-cli).

→ [Full MCP server reference](/mcp-server)

## Related pages

> [card] [CowAgent](/integrations/cowagent)
>
> Turn on Keenable in CowAgent's built-in web_search tool, in CowAgent 2.1.8 and later. Add the provider in the web console and leave the API key empty.

> [card] [Claude](/integrations/claude)
>
> Add Keenable web search to Claude from the Connectors Directory, or to Claude Code with one command, and keep Claude's own web search from competing.

> [card] [LibreChat](/integrations/librechat)
>
> Turn on LibreChat web search with no signup. Keenable is built in as both search provider and content scraper, the only keyless option for either.

> [card] [Agent skill](/agent-skill)
>
> Install the keenable-web-search skill for keyless web search through a bundled script, with no MCP client. Or pick the docs or CLI skills, which can use a key.


---

# Google ADK web search over MCP
Source: https://docs.keenable.ai/integrations/google-adk

Give Google ADK agents Keenable web search and page fetch by adding the hosted MCP server as an McpToolset. No ADK-specific package or API key needed.

*Agent framework · MCP*

Give [Google Agent Development Kit](https://adk.dev/) (ADK) agents web search and page fetch by adding the Keenable MCP server as a remote MCP toolset. You don't need an ADK-specific package.

## Install

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install "google-adk[mcp]"
```

The `mcp` extra installs the MCP client that `McpToolset` needs. Without it, the import below fails.

## Connect the MCP server

Add Keenable to your agent as an `McpToolset`:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from google.adk.agents import LlmAgent
from google.adk.tools.mcp_tool import McpToolset
from google.adk.tools.mcp_tool.mcp_session_manager import StreamableHTTPConnectionParams

root_agent = LlmAgent(
    model="gemini-2.5-flash",
    name="keenable_research_agent",
    instruction="Search the web with Keenable before you answer. Cite source URLs.",
    tools=[
        McpToolset(
            connection_params=StreamableHTTPConnectionParams(
                url="https://api.keenable.ai/mcp",
                headers={"X-API-Key": "keen_<your_key>"},
            )
        )
    ],
)
```

The key travels in the `X-API-Key` header. Create one in the [console](https://app.keenable.ai/console). To run without a key, omit the `headers` argument: calls then run on the shared public tier at [lower rate limits](/rate-limits). If your client reads OAuth discovery before it connects, use `https://api.keenable.ai/mcp-public` instead. See [MCP server](/mcp-server#keyless-endpoint-for-listings-and-presets).

The agent gets the `search_web_pages` and `fetch_page_content` tools. Ask it a question that needs the web. It calls the tools and answers with sources.

## Related pages

> [card] [Haystack](/integrations/haystack)
>
> Add web search and page fetch to Haystack pipelines with the KeenableWebSearch and KeenableFetcher components. They work without an API key.

> [card] [CrewAI](/integrations/crewai)
>
> Give CrewAI agents Keenable web search with a small tool that wraps the official Python SDK. It runs without an API key, or with your key's limits.

> [card] [LangChain](/integrations/langchain)
>
> Give LangChain agents web search and page fetch with langchain-keenable: the KeenableSearch and KeenableFetch tools, keyless or with an API key.

> [card] [Tool calling](/tool-calling)
>
> Give an LLM web search and page fetch as tools. Pass the SDK's TOOLS to any OpenAI-compatible chat completions client and run each call with run_tool_call.


---

# GPT Researcher web search retriever
Source: https://docs.keenable.ai/integrations/gpt-researcher

Give GPT Researcher keyless web search with the gpt-researcher-keenable retriever plugin. Install it and set RETRIEVER=keenable, with no code changes.

*Retriever plugin*

Give [GPT Researcher](https://github.com/assafelovic/gpt-researcher) Keenable web search with the `gpt-researcher-keenable` retriever plugin. It works without an API key. GPT Researcher finds the plugin through its plugin entry point, so you don't change any GPT Researcher code.

→ [gpt-researcher-keenable on PyPI](https://pypi.org/project/gpt-researcher-keenable/)

## Install

You need GPT Researcher 0.16.1 or later. Install the plugin:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install gpt-researcher-keenable
```

## Select Keenable

Set the `RETRIEVER` environment variable:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export RETRIEVER=keenable
```

To use Keenable alongside the built-in retrievers, separate the names with commas, for example `RETRIEVER=keenable,arxiv`.

## Retriever behavior

* Each result gives GPT Researcher a title, a URL and a short preview of the page. GPT Researcher then scrapes the pages it keeps, as it does with its built-in web retrievers.
* `MAX_SEARCH_RESULTS_PER_QUERY` sets the number of results, from 1 to 50.
* If you set `query_domains`, the plugin searches only the first domain you list.
* If a network or API call fails, the plugin logs the error and returns no results, so the research run continues.

> [!NOTE]
>
> If you don't set a key, searches run on the shared public tier at [lower rate limits](/rate-limits). Set `KEENABLE_API_KEY` to use your organization's limits and remove the hourly cap.

## Related pages

> [card] [Hermes Agent](/integrations/hermes-agent)
>
> Keenable ships inside Hermes Agent as a web backend for web_search and web_extract. There's no plugin to install, and no API key or account to create.

> [card] [de-anthropocentric research engine](/integrations/de-anthropocentric-research-engine)
>
> Keenable is one of the MCP servers the de-anthropocentric research engine recommends for web retrieval, with no install and no key.

> [card] [ketch](/integrations/ketch)
>
> Search the web from ketch, the agent CLI written in Go, with its built-in Keenable backend. Install ketch 0.14.1 or later with Homebrew. No key needed.

> [card] [Fetch quickstart](/products/fetch)
>
> Turn any URL into clean markdown your model can read, or get only the part a prompt asks for. Try it with no API key. Code, cost per call and gotchas.


---

# Haystack web search components
Source: https://docs.keenable.ai/integrations/haystack

Add web search and page fetch to Haystack pipelines with the KeenableWebSearch and KeenableFetcher components. They work without an API key.

*Pipeline components*

Add web search and page fetch to your Haystack pipelines with two Keenable components, `KeenableWebSearch` and `KeenableFetcher`.

→ [keenable in the Haystack integrations catalog](https://haystack.deepset.ai/integrations/keenable)

<video alt="Demo: Keenable web search running in Haystack" aria-label="Demo: Keenable web search running in Haystack" />

The demo installs the package with pip, then calls `KeenableWebSearch().run`, which returns ranked links.

## Install

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install keenable-haystack
```

## Use the components

Search the web, then fetch the first two results:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from haystack_integrations.components.websearch.keenable import KeenableWebSearch
from haystack_integrations.components.fetchers.keenable import KeenableFetcher

hits = KeenableWebSearch(top_k=5).run(query="latest AI agents")
pages = KeenableFetcher().run(urls=hits["links"][:2])   # -> {"documents": [...]}
```

`hits["links"]` holds the result URLs, and `pages["documents"]` holds the fetched pages.

> [!NOTE]
>
> Set `KEENABLE_API_KEY` or pass `api_key=Secret.from_token(…)` to remove the hourly request cap. If you don't set a key, calls run on the shared public tier at [lower rate limits](/rate-limits).

## Related pages

> [card] [LangChain](/integrations/langchain)
>
> Give LangChain agents web search and page fetch with langchain-keenable: the KeenableSearch and KeenableFetch tools, keyless or with an API key.

> [card] [LlamaIndex](/integrations/llamaindex)
>
> Give LlamaIndex agents web search and page fetch with KeenableToolSpec. Results come back as documents with source URLs, and no API key is needed.

> [card] [Google ADK](/integrations/google-adk)
>
> Give Google ADK agents Keenable web search and page fetch by adding the hosted MCP server as an McpToolset. No ADK-specific package or API key needed.

> [card] [Overview](/sdks)
>
> Install the official Keenable SDK for Python, TypeScript, Go or Rust with one command, search with no key, then add fetch, tool calling and Monitors.


---

# Hermes Agent web search backend
Source: https://docs.keenable.ai/integrations/hermes-agent

Keenable ships inside Hermes Agent as a web backend for web_search and web_extract. There's no plugin to install, and no API key or account to create.

*Built-in web backend*

Keenable ships inside [Hermes Agent](https://hermes-agent.nousresearch.com/) as a bundled web backend. It serves both of Hermes's web tools, `web_search` and `web_extract`, with no plugin to install and no account to create.

→ [View the provider on GitHub](https://github.com/NousResearch/hermes-agent/tree/main/plugins/web/keenable)

A fresh install with no web credentials already reaches Keenable some of the time: Hermes rotates keyless requests across the public free tiers of Exa, Parallel, Firecrawl and Keenable, and moves to the next vendor when one is rate-limited. With a Nous Portal sign-in, including the desktop app's free guest tier, `web_search` goes to Nous's managed search instead. If you select Keenable, every call goes to Keenable, so results stay consistent from one run to the next, with or without a key.

## Install

### Install Hermes Agent

On Linux, macOS, WSL2 or Termux:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -fsSL https://hermes-agent.nousresearch.com/install.sh | bash
```

On native Windows, in PowerShell:

```powershell theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
iex (irm https://hermes-agent.nousresearch.com/install.ps1)
```

You don't install anything Keenable-specific: the backend is part of Hermes itself.

### Select Keenable

Run `hermes tools` and pick **Keenable · Free (keyless)** for web search and extract, or set it directly:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
hermes config set web.backend keenable
```

A backend you select always wins over the rotation and over the managed search. To use Keenable for only one of the two tools, set `web.search_backend` or `web.extract_backend` instead of `web.backend`.

### Add an API key (optional)

Create a key in the [console](https://app.keenable.ai/console) (see [Authentication](/authentication)), then save it in Hermes:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
hermes config set KEENABLE_API_KEY keen_<your_key>
```

Hermes keeps the key in `~/.hermes/.env` and sends it to Keenable's authenticated endpoint. If no backend was ever selected, the key alone makes Hermes pick Keenable, unless a Tavily, Perplexity, Exa or Parallel key is set too.

In `hermes tools`, **Keenable · Paid (API key)** pins the keyed path. If the key is missing, calls fail with an error instead of dropping to the free tier. **Free (keyless)** stays keyless even after you add a key.

### Check it

These commands check the web tools and show the selected backend:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
hermes doctor
hermes config get web.backend
```

`hermes doctor` reports whether `web_search` and `web_extract` are ready. Then start `hermes` and ask something that needs the web.

> [!NOTE]
>
> Set `KEENABLE_API_KEY` to remove the hourly request cap. If you don't set a key, calls run on the shared keyless tier, which allows 1,000 requests per hour per IP address. See [Rate limits](/rate-limits).

## The `hermes-keenable-web` plugin

Before Keenable was bundled, this page pointed to a standalone PyPI plugin, `hermes-keenable-web`. The built-in backend replaces it. If you installed the plugin, uninstall it from the environment Hermes runs in (`pip uninstall hermes-keenable-web`), or delete `~/.hermes/plugins/web/keenable/` if you copied it there by hand: it registers under the same name, `keenable`, and takes the built-in backend's place.

## Related pages

> [card] [web-search-plus (Hermes)](/integrations/web-search-plus)
>
> Add Keenable web search and page extraction to the Hermes agent with web-search-plus, a community plugin. Install it and pin Keenable as the default.

> [card] [ketch](/integrations/ketch)
>
> Search the web from ketch, the agent CLI written in Go, with its built-in Keenable backend. Install ketch 0.14.1 or later with Homebrew. No key needed.

> [card] [GPT Researcher](/integrations/gpt-researcher)
>
> Give GPT Researcher keyless web search with the gpt-researcher-keenable retriever plugin. Install it and set RETRIEVER=keenable, with no code changes.

> [card] [Integrations](/integrations)
>
> Connect Keenable web search and page fetch to Claude Code, Cursor, Codex, LangChain, the Vercel AI SDK and other agent tools. Many work without an API key.


---

# hyperresearch web provider with Keenable
Source: https://docs.keenable.ai/integrations/hyperresearch

Use Keenable as the web provider in hyperresearch, the deep-research pipeline, for search and page fetch. No key or extra install, 0.13.1 and later.

*Web provider in hyperresearch*

Keenable is a web provider in [hyperresearch](https://github.com/jordan-gibbs/hyperresearch), the deep-research pipeline for Claude Code and Codex. It handles both halves of the pipeline's web work: searching, and fetching pages into the research vault. Search results already carry page text, so there is no extra fetch per result. It works without an API key and needs no extra package.

→ [Web providers in the hyperresearch README](https://github.com/jordan-gibbs/hyperresearch#web-providers)

## Install

The `keenable` provider ships in hyperresearch 0.13.1 and later. Install it, then add it to your coding agent from the project folder:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install -U hyperresearch
hyperresearch install                    # Claude Code
hyperresearch install . --target codex   # OpenAI Codex
```

## Select Keenable

Set the provider in the project's `.hyperresearch/config.toml`:

```toml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
[web]
provider = "keenable"
```

Run a research task as usual, with `/hyperresearch <question>` in Claude Code or `$hyperresearch <question>` in Codex. Searches and page fetches now go to Keenable, and every fetched source lands in the vault under `research/notes/`.

## Providers compared

| `[web] provider` | Search | Fetch | Key | Extra install |
| - | - | - | - | - |
| `builtin` (default) | No | Plain HTTP | No | No |
| `keenable` | Yes, with page text | Yes | Optional | No |

The README lists the other providers (crawl4ai, Exa, Tavily, Parallel, Serply) and what each needs.

The provider caps each request at 50 results. To lift the keyless rate limits, export a key before you run the agent:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export KEENABLE_API_KEY="your-keenable-api-key"
```

> [!NOTE]
>
> Without a key, requests run on the shared public tier at [lower rate limits](/rate-limits), which a deep research run can reach. See [API keys](/api-keys).

## Related pages

> [card] [Qwen-MM-Plugins](/integrations/qwen-mm-plugins)
>
> Use Keenable for web_search and web_extractor in the Qwen-MM-Plugins search plugin with QWEN_MM_SEARCH_BACKEND=keenable. Works without an API key.

> [card] [Obscura](/integrations/obscura)
>
> Add a web_search tool to Obscura's MCP server with OBSCURA_WEB_SEARCH=keenable, so the agent finds pages before it browses them. No key needed.

> [card] [de-anthropocentric research engine](/integrations/de-anthropocentric-research-engine)
>
> Keenable is one of the MCP servers the de-anthropocentric research engine recommends for web retrieval, with no install and no key.

> [card] [Integrations](/integrations)
>
> Connect Keenable web search and page fetch to Claude Code, Cursor, Codex, LangChain, the Vercel AI SDK and other agent tools. Many work without an API key.


---

# ketch web search backend
Source: https://docs.keenable.ai/integrations/ketch

Search the web from ketch, the agent CLI written in Go, with its built-in Keenable backend. Install ketch 0.14.1 or later with Homebrew. No key needed.

*Search backend*

Search the web with Keenable from ketch, an agent CLI written in Go, where Keenable is a built-in search backend.

→ [View the change on GitHub](https://github.com/1broseidon/ketch/pull/20)

<video alt="Installing ketch with Homebrew, running a Keenable search and making Keenable the default backend" aria-label="Installing ketch with Homebrew, running a Keenable search and making Keenable the default backend" />

Install the CLI with Homebrew, run a search, then make Keenable the default backend.

## Install

### Install ketch

Keenable is a built-in backend in ketch, so you install only the CLI. Use ketch v0.14.1 or later: earlier versions return results without page text.

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
brew install ketch
# or: go install github.com/1broseidon/ketch@latest
```

### Use it

Search with Keenable, then make it the default backend. Neither step needs a key:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
ketch search "golang error handling" -b keenable
ketch config set backend keenable            # make it the default, then -b is unnecessary
```

Add `--json` for machine-readable output, or `--scrape` to pull the full page content for each result.

### Add a key (optional)

Without a key, calls run on the shared public tier at [lower rate limits](/rate-limits). To remove the hourly request cap, save your key:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
ketch config set keenable_api_key keen_<your_key>
```

## Related pages

> [card] [Lightpanda](/integrations/lightpanda)
>
> Keenable is the search engine behind the search tool in the Lightpanda headless browser, built in since 0.4.0, and the one engine there with no key.

> [card] [Hermes Agent](/integrations/hermes-agent)
>
> Keenable ships inside Hermes Agent as a web backend for web_search and web_extract. There's no plugin to install, and no API key or account to create.

> [card] [Nanobot](/integrations/nanobot)
>
> Switch Nanobot's built-in web search from DuckDuckGo to Keenable with one config setting. There's nothing to install, and it needs no API key.

> [card] [Search quickstart](/products/search)
>
> Give your agent ranked web pages with excerpts ready to cite. Try it with no API key. Code, cost per mode, filters by site, date and domain, and gotchas.


---

# LangChain web search tool
Source: https://docs.keenable.ai/integrations/langchain

Give LangChain agents web search and page fetch with langchain-keenable: the KeenableSearch and KeenableFetch tools, keyless or with an API key.

This guide shows how to get started with the Keenable [tools](https://docs.langchain.com/oss/python/langchain/tools) for LangChain Python. For all Keenable features and settings, see the rest of these docs.

[Keenable](https://keenable.ai) is web search infrastructure for AI labs and agents, built on its own crawler and an independent index of over 100 billion documents. Search and fetch run over REST, MCP and a CLI.

<video alt="Demo: Keenable search running in LangChain" aria-label="Demo: Keenable search running in LangChain" />

## Overview

### Details

| Class | Package | JS support | Downloads | Version |
| :- | :- | :-: | :-: | :-: |
| `KeenableSearch` | [`langchain-keenable`](https://pypi.org/project/langchain-keenable/) | ❌ | ![PyPI - Downloads](https://img.shields.io/pypi/dm/langchain-keenable?style=flat-square\&label=%20) | ![PyPI - Version](https://img.shields.io/pypi/v/langchain-keenable?style=flat-square\&label=%20) |
| `KeenableFetch` | [`langchain-keenable`](https://pypi.org/project/langchain-keenable/) | ❌ | ![PyPI - Downloads](https://img.shields.io/pypi/dm/langchain-keenable?style=flat-square\&label=%20) | ![PyPI - Version](https://img.shields.io/pypi/v/langchain-keenable?style=flat-square\&label=%20) |

### Features

* `KeenableSearch` queries the Keenable search API and returns a list of result dictionaries, 10 per search.
* `KeenableFetch` fetches a page and returns its main content as markdown.
* Pricing: with an API key, 100,000 free requests a month, no card required, then \$4 per 1,000. One search or fetch is one request. Calls without a key and failed calls aren't billed. See [pricing](/pricing).
* Without an API key, both tools use Keenable's keyless public endpoints: 1,000 requests an hour and 10 a second per IP address. With a key, the limit is 10 requests per second per organization by default. See [rate limits](/rate-limits).
* All search filters are per call, so an agent can vary them per query.
* Rate limit (`429`), auth (`401`) and credit (`402`) errors, network timeouts and malformed responses reach the agent as an error string instead of crashing the agent loop.
* Both tools support `await tool.ainvoke({...})`; the request runs in a worker thread.

## Setup

Install the `langchain-keenable` package. An API key is optional.

### Credentials

Create a key under [API keys](https://app.keenable.ai/console/api-keys) in the console and set it as `KEENABLE_API_KEY`:

```python Set API key icon="key" theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import getpass
import os

if "KEENABLE_API_KEY" not in os.environ:
    os.environ["KEENABLE_API_KEY"] = getpass.getpass("Enter your Keenable API key: ")
```

Without `KEENABLE_API_KEY`, the tools call the keyless endpoints.

### Installation

The Keenable tools live in the `langchain-keenable` package:

```bash pip theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install -U langchain-keenable
```

```bash uv theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
uv add langchain-keenable
```

## Instantiation

```python Initialize tool instance icon="robot" theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from langchain_keenable import KeenableFetch, KeenableSearch

search = KeenableSearch()
fetch = KeenableFetch()
```

`mode` defaults to `"pro"` (deeper retrieval). It can be set as a class default and overridden per call.

## Invocation

### Directly

`KeenableSearch` takes `query` and optional filters: `site` (restrict to a domain), `published_after` and `published_before` (`YYYY-MM-DD`), and `acquired_after` and `acquired_before`, bounds on the date Keenable indexed the page (`YYYY-MM-DD`). `objective` (optional, at most 1,000 characters) says what the search is for: what the query leaves out and what earlier searches found. Keenable ranks results by `query` and `objective` together, but retrieval reads only `query`, so put the words that matter in `query`. Pass `objective` for multi-step or ambiguous questions, not every search. `KeenableFetch` takes `url`.

```python Call tool icon="rocket" theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
results = search.invoke({
    "query": "typescript best practices",
    "site": "github.com",
    "published_after": "2026-01-01",
})
for result in results:
    print(result["title"], result["url"])

page = fetch.invoke({"url": results[0]["url"]})
print(page["title"], page["content"])
```

```text Output theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
TypeScript Best Practices for Maintainable Production Code https://github.com/microsoft/TypeScript/issues/63707
Official guidelines to build complex types https://github.com/microsoft/TypeScript/issues/63979
`typescript-best-practices` · Issue #105 · vercel-labs/agent-skills · GitHub https://github.com/vercel-labs/agent-skills/issues/105
Tighten TypeScript safety: strict flags, typed linting, public-API type tests https://github.com/TanStack/ai/issues/564
...
TypeScript Best Practices for Maintainable Production Code Based on official TypeScript documentation and security best practices: ## TypeScript Best Practices for Maintainable Production Code ### Core Principles 1. **Enable Strict Mode**: Always enable `"strict": true` in tsconfig.json ...
```

Each search result has `title`, `url`, `description`, `snippet`, `published_at` and `acquired_at`. The fetched page has `url`, `title`, `content`, `description`, `author`, `published_at`, `image`, `favicon`, `truncated` and `total_chars`.

### As a ToolCall

```python ToolCall icon="briefcase" theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# This is usually generated by a model, but we'll create a tool call directly for demo purposes.
model_generated_tool_call = {
    "args": {"query": "typescript best practices", "site": "github.com"},
    "id": "1",
    "name": search.name,
    "type": "tool_call",
}
search.invoke(model_generated_tool_call)
```

Called with a tool call, the tool returns a `ToolMessage` whose `content` is the results as a JSON string.

### Within an agent

```python Agent with tool icon="robot" theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# pip install -qU "langchain[openai]" to call the model
from langchain.agents import create_agent

agent = create_agent(
    model="openai:gpt-5",
    tools=[search, fetch],
)

result = agent.invoke(
    {"messages": [{"role": "user", "content": "Which Rust releases were announced on blog.rust-lang.org since October 1, 2026? Give each version with its date and link."}]}
)
print(result["messages"][-1].content)
```

The agent sets `site` and `published_after` on its own. Its first tool call:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{"query": "site:blog.rust-lang.org Rust release 2026", "site": "blog.rust-lang.org", "published_after": "2026-10-01", "mode": "pro"}
```

After a few more searches, it fetches each release post and answers:

```text Output theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
- Rust 1.99.0 — 2026-10-01 — https://blog.rust-lang.org/2026/10/01/Rust-1.99.0/
- Rust 1.99.1 — 2026-10-15 — https://blog.rust-lang.org/2026/10/15/Rust-1.99.1/
- Rust 1.100.0 — 2026-11-12 — https://blog.rust-lang.org/2026/11/12/Rust-1.100.0/
- Rust 1.100.1 — 2026-11-27 — https://blog.rust-lang.org/2026/11/27/Rust-1.100.1/
```

## Use through MCP

LangChain's `MCPAdapter` turns an MCP server's tools into LangChain tools. Keenable's hosted MCP server gives the agent `search_web_pages` and `fetch_page_content`:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from langchain.agents import create_agent
from langchain.mcp import MCPAdapter

async with MCPAdapter("https://api.keenable.ai/mcp") as adapter:
    tools = await adapter.list_tools()
    agent = create_agent("openai:gpt-5", tools)
```

The `langchain.mcp` namespace requires `langchain[mcp]>=1.4.0` and is in beta. See [MCP server](/mcp-server) for the tools and their parameters.

## API reference

For all Keenable features and settings, see the rest of these docs: [rate limits](/rate-limits), [errors](/errors) and the [search API](/api-reference/search). Moving from another search tool? See the [migration guides](/migrate).

## Related pages

> [card] [LlamaIndex](/integrations/llamaindex)
>
> Give LlamaIndex agents web search and page fetch with KeenableToolSpec. Results come back as documents with source URLs, and no API key is needed.

> [card] [Haystack](/integrations/haystack)
>
> Add web search and page fetch to Haystack pipelines with the KeenableWebSearch and KeenableFetcher components. They work without an API key.

> [card] [LazyLLM](/integrations/lazyllm)
>
> Search the web from LazyLLM with KeenableSearch, a built-in search tool that works without an API key. Install LazyLLM from its main branch.

> [card] [Tool calling](/tool-calling)
>
> Give an LLM web search and page fetch as tools. Pass the SDK's TOOLS to any OpenAI-compatible chat completions client and run each call with run_tool_call.


---

# Langflow web search components
Source: https://docs.keenable.ai/integrations/langflow

Add web search and page fetch to the Langflow canvas with the Keenable Search and Keenable Fetch components. Works without an API key.

*Visual component*

Add web search and page fetch to your Langflow flows with two components, **Keenable Search** and **Keenable Fetch**. They ship in the `lfx-keenable` extension bundle, run without an API key, and work as tools for a Langflow agent.

→ [lfx-keenable on PyPI](https://pypi.org/project/lfx-keenable/) · [source](https://github.com/keenableai/lfx-keenable)

## Install

Install the package into the same Python environment as Langflow. It needs Python 3.10 or later and works with `lfx` 1.10 and later 1.x releases:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install lfx-keenable
```

## Restart Langflow

Restart the Langflow server. To use your API key for every component, set it in the environment first:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export KEENABLE_API_KEY=keen_<your_key>
langflow run
```

The Keenable components appear in the palette under the **keenable** group.

## Use the components

Drag **Keenable Search** or **Keenable Fetch** onto the canvas. To give them to an agent, turn on **Tool Mode** in the component's header menu, then connect its **Toolset** port to the **Agent** component's **Tools** port. In Tool Mode, the model fills **Search Query**, **URL**, **Site** and the date inputs per call.

| Component | Input | Default | What it does |
| - | - | - | - |
| Keenable Search | Search Query | Empty | The search query. |
| Keenable Search | Site | Empty | Keep results from one domain, such as `github.com`. |
| Keenable Search | Published After, Published Before | Empty | Publication date bounds, as `YYYY-MM-DD`. |
| Keenable Search | Indexed After, Indexed Before | Empty | Bounds on the date Keenable indexed the page, as `YYYY-MM-DD`. |
| Keenable Search | Search Mode | `pro` | The search mode. `pro` is the only option. |
| Both | Keenable API Key | Empty | Optional. Falls back to `KEENABLE_API_KEY`, then to the keyless tier. |
| Both | Timeout (s) | `30` | Request timeout in seconds. |
| Keenable Fetch | URL | Empty | The `http` or `https` page to read. Required. |

Keenable Search outputs a **Results** table with one row per result: `title`, `url`, `description`, `snippet`, `published_at` and `acquired_at`. Keenable Fetch outputs a **Page** table with one row: the page `content` as markdown, plus `title`, `description`, `author` and `published_at` when the page has them.

`KEENABLE_API_URL` overrides the API address, for example to route calls through a proxy. It must be an `https://` URL. No component input sets it.

## Verify

Add **Keenable Search** to a new flow, type a query into **Search Query** and run the component. The **Results** output lists the pages it found. If the table has a single `error` column instead, read the message and check the table below.

## Troubleshooting

The components catch errors and return one row with an `error` field, so the rest of the flow keeps running.

| Error | Cause | Fix |
| - | - | - |
| No **keenable** group in the palette | The package is in a different Python environment, or Langflow wasn't restarted. | Run `pip install lfx-keenable` with the Python that runs Langflow, then restart it. |
| `Keenable rate limit exceeded (429)` | The keyless tier allows 1,000 requests per hour per IP address. | Set an API key. See [Rate limits](/rate-limits). |
| `Keenable authentication failed (401)` | The key is wrong or incomplete. | Copy the key again from the [console](https://app.keenable.ai/console/api-keys). |
| `Keenable: insufficient credits (402)` | Your organization is out of funds. | Add funds in the console. See [Errors](/errors#402). |
| `Refusing to fetch a private/internal address` | The URL points at a loopback, private or cloud metadata address. | Pass a public URL. |

For the same tools in other visual builders, see [Dify](/integrations/dify) and [n8n](/integrations/n8n).

> [!NOTE]
>
> Set `KEENABLE_API_KEY` as an environment variable, or set the key on the component input, to remove the hourly request cap. If you don't set a key, calls run on the shared keyless tier at [lower rate limits](/rate-limits).

## Related pages

> [card] [RAGFlow](/integrations/ragflow)
>
> Give RAGFlow agents web search with the Keenable tool built into RAGFlow's visual agent builder. Works without an API key.

> [card] [Convex](/integrations/convex)
>
> Add Keenable search and fetch to a Convex app with the @keenable/convex component, with or without an API key.

> [card] [Replit](/integrations/replit)
>
> Give Replit Agent web search and page fetch through the Keenable MCP server: one click, then sign in to Keenable.

> [card] [Connect your agent (MCP)](/mcp-server)
>
> Connect the Keenable MCP server to Claude Code, Cursor, Codex and other clients for web search and fetch with no key. Sign in for higher limits and Monitors.


---

# LazyLLM web search tool
Source: https://docs.keenable.ai/integrations/lazyllm

Search the web from LazyLLM with KeenableSearch, a built-in search tool that works without an API key. Install LazyLLM from its main branch.

*Search tool in LazyLLM*

`KeenableSearch` gives [LazyLLM](https://github.com/LazyAGI/LazyLLM) apps and agents Keenable web search. It sits next to LazyLLM's other search tools, such as `TavilySearch` and `BingSearch`, returns results in the same shape, and works without an API key.

→ [KeenableSearch in the LazyLLM repository](https://github.com/LazyAGI/LazyLLM/blob/main/lazyllm/tools/tools/search/keenable_search.py)

## Install

`KeenableSearch` was merged into LazyLLM's main branch on 2026-11-18. LazyLLM 1.5.2, the latest release on PyPI, does not include it yet, so install from GitHub:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install "lazyllm @ git+https://github.com/LazyAGI/LazyLLM.git@b1458ec"
```

`b1458ec` is the commit that added `KeenableSearch`. LazyLLM builds a C++ extension when you install from source, so you need a C++ compiler, such as Xcode Command Line Tools on macOS or `build-essential` on Debian and Ubuntu. The build fetches CMake and pybind11 itself. The wheels on PyPI are prebuilt and need no compiler.

Once a later LazyLLM release includes it, `pip install -U lazyllm` works too.

## Search the web

Create the tool and call it with a query:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from lazyllm.tools.tools import KeenableSearch

keenable = KeenableSearch()  # no API key required
results = keenable("open-source vector databases compared", max_results=5)

for item in results:
    print(item["title"], item["url"])
```

You get a list of dictionaries, one per result, each with `title`, `url`, `snippet` and `source`. `source` is `"keenable"`. Results without a URL are dropped.

Calling the tool runs `keenable.search(...)`. If the request fails, the call logs the error and returns an empty list. Pass `raise_on_error=True` to get the exception instead:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
results = keenable("open-source vector databases compared", raise_on_error=True)
```

## Give it to an agent

`search` is registered as a function-calling tool, so an agent can call it with a `query` and an optional `max_results`. The tool also inherits `get_content` and `get_contents` from LazyLLM's `SearchBase`. Those read a result's page with a direct HTTP request from your machine, not through the Keenable [Fetch API](/api-reference/fetch-post).

## Options

| Parameter | Default | What it does |
| - | - | - |
| `api_key` | `None` | Keenable API key, sent as `X-API-Key` to `/v1/search`. Without one, the tool calls the keyless `/v1/search/public`. |
| `base_url` | `"https://api.keenable.ai"` | API root, for routing through your own gateway. |
| `timeout` | `30` | Request timeout in seconds. |
| `source_name` | `"keenable"` | Value of `source` on each result. |
| `max_results` | `10` | Argument of `search`. Values above 50 are sent as 50. |

Each `snippet` is Keenable's `snippet` field, cut to 700 characters by LazyLLM. Long snippets get `extra.truncated` set to `True`.

> [!NOTE]
>
> Without a key, calls run on the shared public tier at [lower rate limits](/rate-limits). Pass `KeenableSearch(api_key=...)` to use your organization's limits and remove the hourly cap. See [API keys](/api-keys).

## Related pages

> [card] [LlamaIndex](/integrations/llamaindex)
>
> Give LlamaIndex agents web search and page fetch with KeenableToolSpec. Results come back as documents with source URLs, and no API key is needed.

> [card] [LangChain](/integrations/langchain)
>
> Give LangChain agents web search and page fetch with langchain-keenable: the KeenableSearch and KeenableFetch tools, keyless or with an API key.

> [card] [Mastra](/integrations/mastra)
>
> Give Mastra agents web search and page fetch with the @keenable/mastra package: the keenable-search and keenable-fetch tools.

> [card] [Overview](/sdks)
>
> Install the official Keenable SDK for Python, TypeScript, Go or Rust with one command, search with no key, then add fetch, tool calling and Monitors.


---

# LibreChat web search provider
Source: https://docs.keenable.ai/integrations/librechat

Turn on LibreChat web search with no signup. Keenable is built in as both search provider and content scraper, the only keyless option for either.

*Search provider and content scraper*

Turn on web search in [LibreChat](https://github.com/danny-avila/LibreChat) with no signup or API key. Keenable is built into LibreChat's web search as both a search provider and a content scraper. It's the only option in either category that needs no key.

→ [View the change on GitHub](https://github.com/danny-avila/LibreChat/pull/15288)

LibreChat's web search needs three components: a search provider, a scraper and a reranker. Every reranker needs a key, so choose `None` for the reranker. With Keenable as the provider and the scraper, web search works on a fresh LibreChat install with no signup.

Keenable is in LibreChat v0.8.8-rc2 and later.

## Set it up

### Pin the keyless stack for every user

To use Keenable for every user, add this to `librechat.yaml`:

```yaml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
webSearch:
  searchProvider: keenable
  scraperProvider: keenable
  rerankerType: none          # rerankers all require a key; 'none' skips reranking
  keenableSearchOptions:
    maxResults: 5             # 1-20 (default 8)
    # site: example.com       # restrict search to a single domain
```

No category needs a key. To raise the rate limit, set `KEENABLE_API_KEY` in `.env`. To point LibreChat at different endpoints, set `KEENABLE_API_URL` and `KEENABLE_FETCH_URL`.

### Let each user pick it

If you leave the providers out of `librechat.yaml`, each user can choose them. In the agent search dialog, choose **Keenable** as the search provider and the scraper, and **None** as the reranker. LibreChat saves the selection without a key.

### Mix providers

You configure each component separately. You can pair Keenable search with another scraper, such as Firecrawl, or another provider's search with the Keenable scraper. This example uses SearXNG for search and Keenable for scraping:

```yaml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
webSearch:
  searchProvider: searxng
  searxngInstanceUrl: '${SEARXNG_INSTANCE_URL}'
  scraperProvider: keenable
  rerankerType: none
```

> [!NOTE]
>
> Set `KEENABLE_API_KEY` to remove the hourly request cap. If you don't set a key, calls run on the shared keyless tier, which allows 1,000 requests per hour per IP address. See [Rate limits](/rate-limits).

## Related pages

> [card] [tgpt](/integrations/tgpt)
>
> Use Keenable as the web search provider in tgpt, the terminal AI chat, with SEARCH_PROVIDER=keenable. No API key needed, in tgpt 2.16.0 and later.

> [card] [CowAgent](/integrations/cowagent)
>
> Turn on Keenable in CowAgent's built-in web_search tool, in CowAgent 2.1.8 and later. Add the provider in the web console and leave the API key empty.

> [card] [AnythingLLM](/integrations/anythingllm)
>
> Turn on Keenable, the built-in web search provider for AnythingLLM agents since v1.16.2. Pick it under Agent Skills and leave the API key empty.

> [card] [Agent skill](/agent-skill)
>
> Install the keenable-web-search skill for keyless web search through a bundled script, with no MCP client. Or pick the docs or CLI skills, which can use a key.


---

# Lightpanda browser web search
Source: https://docs.keenable.ai/integrations/lightpanda

Keenable is the search engine behind the search tool in the Lightpanda headless browser, built in since 0.4.0, and the one engine there with no key.

*Search engine*

Keenable is the search engine behind the `search` tool in [Lightpanda](https://github.com/lightpanda-io/browser), the headless browser built for AI agents. It's the one engine there that answers without a key.

→ [View the change on GitHub](https://github.com/lightpanda-io/browser/pull/3252)

Lightpanda's agent REPL and its native MCP server share a single `search` tool. Its default `auto` mode tries Brave, Tavily, Exa and Parallel in order, each only when that vendor's API key is in the environment, and then Keenable, which works with or without a key. So a Lightpanda binary in an empty environment still returns real `{title, url, snippet}` results instead of failing.

## Install

### Install Lightpanda

You don't install anything Keenable-specific: the engine ships in Lightpanda's core, in Lightpanda 0.4.0 and later.

Install with Homebrew:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
brew install lightpanda-io/browser/lightpanda
```

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# or take the latest release binary directly (aarch64-macos here; Linux builds are published too)
curl -L -o lightpanda https://github.com/lightpanda-io/browser/releases/latest/download/lightpanda-aarch64-macos
chmod a+x lightpanda
```

Homebrew puts `lightpanda` on your `PATH`. The direct download leaves it in the working directory instead, so run it as `./lightpanda` below.

### Search from the agent

The REPL takes tools as slash commands, so searching needs no model key either: `--no-llm` is enough. Quote a multi-word query, because the tool takes one positional argument. This session pins Keenable and runs a search:

```console theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
$ lightpanda agent --no-llm
> /searchEngine keenable
searchEngine: keenable
KEENABLE_API_KEY is not set; using the keyless endpoint (rate-limited per client IP)
> /search "zig 0.16 release notes"
1. **0.16.0 Release Notes ⚡ The Zig Programming Language** — https://ziglang.org/download/0.16.0/release-notes.html
   0.16.0 Release Notes  Zig is a general-purpose programming language and toolchain …
```

`/searchEngine keenable` pins the engine and is remembered in `.lp-agent.zon`, so later sessions skip the keyed engines entirely. If you leave the setting on its `auto` default instead, Lightpanda uses Keenable whenever no other engine's key is set.

### Or drive it over MCP

Add Lightpanda to your MCP client's config:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "mcpServers": {
    "lightpanda": {
      "command": "/path/to/lightpanda",
      "args": ["mcp"]
    }
  }
}
```

`tools/call search` returns the same numbered markdown to whichever model is driving the browser. The browser doesn't navigate on a search. Pass a result's URL to the `goto` tool to open it.

> [!NOTE]
>
> Set `KEENABLE_API_KEY` to remove the hourly request cap. If you don't set a key, calls run on the shared keyless tier, which allows 1,000 requests per hour per IP address. See [Rate limits](/rate-limits).

## Related pages

> [card] [Nanobot](/integrations/nanobot)
>
> Switch Nanobot's built-in web search from DuckDuckGo to Keenable with one config setting. There's nothing to install, and it needs no API key.

> [card] [ketch](/integrations/ketch)
>
> Search the web from ketch, the agent CLI written in Go, with its built-in Keenable backend. Install ketch 0.14.1 or later with Homebrew. No key needed.

> [card] [Omnigent](/integrations/omnigent)
>
> Select Keenable as the backend of Omnigent's built-in web_search tool with the search_provider setting. No separate package, and no API key needed.

> [card] [Fetch quickstart](/products/fetch)
>
> Turn any URL into clean markdown your model can read, or get only the part a prompt asks for. Try it with no API key. Code, cost per call and gotchas.


---

# LlamaIndex web search tool
Source: https://docs.keenable.ai/integrations/llamaindex

Give LlamaIndex agents web search and page fetch with KeenableToolSpec. Results come back as documents with source URLs, and no API key is needed.

*Tool spec*

Give your LlamaIndex agents web search and page fetch with `KeenableToolSpec`.

→ [llama-index-tools-keenable on PyPI](https://pypi.org/project/llama-index-tools-keenable/)

<video alt="Demo: Keenable search running in LlamaIndex" aria-label="Demo: Keenable search running in LlamaIndex" />

The demo installs the package with pip, then calls `KeenableToolSpec().search`, which returns documents with source URLs.

## Install

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install llama-index-tools-keenable
```

## Use the tool spec

Create the tool spec, search the web, then fetch the first result:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from llama_index.tools.keenable import KeenableToolSpec

spec = KeenableToolSpec()               # or KeenableToolSpec(api_key="keen_...")
docs = spec.search("typescript best practices")
page = spec.fetch(docs[0].metadata["url"])
```

`search` returns documents with the source URL in `metadata["url"]`.

> [!NOTE]
>
> Pass `api_key=…` or set `KEENABLE_API_KEY` to remove the hourly request cap. If you don't set a key, calls run on the shared public tier at [lower rate limits](/rate-limits).

## Related pages

> [card] [LangChain](/integrations/langchain)
>
> Give LangChain agents web search and page fetch with langchain-keenable: the KeenableSearch and KeenableFetch tools, keyless or with an API key.

> [card] [Haystack](/integrations/haystack)
>
> Add web search and page fetch to Haystack pipelines with the KeenableWebSearch and KeenableFetcher components. They work without an API key.

> [card] [cognee](/integrations/cognee)
>
> Give cognee clean Markdown pages: Keenable is the web-fetch backend behind cognee's URL ingestion and scheduled scraper.

> [card] [Mastra](/integrations/mastra)
>
> Give Mastra agents web search and page fetch with the @keenable/mastra package: the keenable-search and keenable-fetch tools.


---

# Mastra web search tool
Source: https://docs.keenable.ai/integrations/mastra

Give Mastra agents web search and page fetch with the @keenable/mastra package: the keenable-search and keenable-fetch tools.

*Tool package*

Give any Mastra agent web search and page fetch with the `keenable-search` and `keenable-fetch` tools from `@keenable/mastra`.

→ [@keenable/mastra on npm](https://www.npmjs.com/package/@keenable/mastra)

<video alt="Demo: Keenable search running in a Mastra project" aria-label="Demo: Keenable search running in a Mastra project" />

The demo installs the package with npm, then calls `createKeenableTools().keenableSearch`, which returns live web results in Node.

## Install

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install @keenable/mastra
```

The package needs `@mastra/core` and `zod` as peer dependencies. A Mastra project already has both.

## Use the tools

Create the tools and give them to an agent:

```typescript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Agent } from "@mastra/core/agent";
import { createKeenableTools } from "@keenable/mastra";

const tools = createKeenableTools(); // keyless; reads KEENABLE_API_KEY when set, or pass { apiKey: "keen_..." }

const agent = new Agent({
  id: "web-research-agent",
  name: "Web Research Agent",
  instructions: "Search the web for sources, then read the most relevant pages.",
  model: "anthropic/claude-sonnet-5-5",
  tools,
});
```

`tools` holds `keenable-search` and `keenable-fetch`. Ask the agent a question that needs the web, and it calls them.

For filters such as `excludeDomains` and `queryTime`, calling the tools from your own code, and connecting the remote MCP server instead, see [Build a Mastra agent with web search](/guides/build-a-mastra-agent).

> [!NOTE]
>
> Set `KEENABLE_API_KEY` or pass `{ apiKey }` to remove the hourly request cap. If you don't set a key, calls run on the shared public tier at [lower rate limits](/rate-limits).

## Related pages

> [card] [Vercel AI SDK](/integrations/vercel)
>
> Keyless web search and page fetch for the Vercel AI SDK (`@keenable/ai-sdk`), plus Vercel Connect to keep the API key out of environment variables.

> [card] [mcporter](/integrations/mcporter)
>
> Call Keenable web search and page fetch from the mcporter CLI and runtime: one keenable entry in mcporter.json, with no API key required.

> [card] [LlamaIndex](/integrations/llamaindex)
>
> Give LlamaIndex agents web search and page fetch with KeenableToolSpec. Results come back as documents with source URLs, and no API key is needed.

> [card] [Overview](/sdks)
>
> Install the official Keenable SDK for Python, TypeScript, Go or Rust with one command, search with no key, then add fetch, tool calling and Monitors.


---

# mcporter web search over MCP
Source: https://docs.keenable.ai/integrations/mcporter

Call Keenable web search and page fetch from the mcporter CLI and runtime: one keenable entry in mcporter.json, with no API key required.

*MCP server in mcporter*

[mcporter](https://github.com/openclaw/mcporter) is a CLI and TypeScript runtime for calling MCP servers. Add the Keenable [MCP server](/mcp-server) to its config and you can call `search_web_pages` and `fetch_page_content` from the terminal or a script, with no API key. mcporter ships a ready-made Keenable config in its repository.

→ [mcporter's Keenable guide](https://github.com/openclaw/mcporter/blob/main/docs/keenable-search.md) · [The example config](https://github.com/openclaw/mcporter/blob/main/examples/keenable-search/mcporter.json)

## Install

mcporter needs Node 24 or newer for npm installs:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install -g mcporter
```

To try it without installing, put `npx` in front of each `mcporter` command below. On macOS, `brew install steipete/tap/mcporter` also works.

## Add the server

Save this as `mcporter.json`. It registers a server named `keenable` at `https://api.keenable.ai/mcp`, and `imports: []` keeps mcporter from pulling in servers from your editors' configs:

```json mcporter.json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "mcpServers": {
    "keenable": {
      "description": "Keenable web search and page fetching without an API key.",
      "baseUrl": "https://api.keenable.ai/mcp",
      "headers": {
        "X-Keenable-Title": "mcporter"
      }
    }
  },
  "imports": []
}
```

The `X-Keenable-Title` header names the calling app. To use Keenable next to other servers, copy the `keenable` entry into your existing `mcpServers` map instead, and keep your own `imports` setting.

List the tools to check the connection:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
mcporter --config mcporter.json list keenable --schema
```

You see `search_web_pages` and `fetch_page_content` with their arguments, such as `site` and `published_after`.

## Search and fetch

Search for sources, then fetch one page as markdown:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
mcporter --config mcporter.json call keenable.search_web_pages \
  --args '{"query":"Model Context Protocol official documentation","max_results":5}'

mcporter --config mcporter.json call keenable.fetch_page_content \
  --args '{"urls":["https://modelcontextprotocol.io/"]}'
```

The search prints a title, URL and snippet for each result. The fetch prints the page as markdown. Add `--output json` when a script reads the results. Every argument is in the [tool reference](/mcp-server#search_web_pages).

## Add an API key

A key removes the hourly cap. Add it as an environment variable placeholder. mcporter fills it in when it connects, and stops with the variable's name if it's unset:

```json mcporter.json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "mcpServers": {
    "keenable": {
      "baseUrl": "https://api.keenable.ai/mcp",
      "headers": {
        "X-Keenable-Title": "mcporter",
        "X-API-Key": "${KEENABLE_API_KEY}"
      }
    }
  }
}
```

| Key in the `keenable` entry | Value | What it does |
| - | - | - |
| `baseUrl` | `https://api.keenable.ai/mcp` | The Keenable MCP server. |
| `headers.X-Keenable-Title` | `mcporter` | Names the calling app. |
| `headers.X-API-Key` | `${KEENABLE_API_KEY}` | Optional. Your [API key](/api-keys), read from the environment. With a key, the server also lists the [Monitors tools](/mcp-server#monitors-tools). |

> [!NOTE]
>
> Without a key, calls run on the shared public tier at [lower rate limits](/rate-limits).

## Related pages

> [card] [NVIDIA NeMo Agent Toolkit](/integrations/nemo-agent-toolkit)
>
> Give NVIDIA NeMo Agent Toolkit agents web search and page fetch with the Keenable function group (keenable__search, keenable__fetch).

> [card] [Mastra](/integrations/mastra)
>
> Give Mastra agents web search and page fetch with the @keenable/mastra package: the keenable-search and keenable-fetch tools.

> [card] [OctoTools](/integrations/octotools)
>
> Give OctoTools solvers web search with Keenable_Search_Tool, a tool card in the OctoTools toolbox, with site and date filters and no API key.

> [card] [Tool calling](/tool-calling)
>
> Give an LLM web search and page fetch as tools. Pass the SDK's TOOLS to any OpenAI-compatible chat completions client and run each call with run_tool_call.


---

# n8n web search node
Source: https://docs.keenable.ai/integrations/n8n

Search the web and fetch pages in n8n workflows and AI Agent tools with the Keenable community node. Works without an API key.

*Workflow node*

Add web search and page fetch to your n8n workflows with the Keenable community node. It works as a workflow step and as a tool for the n8n AI Agent, and it runs without an API key.

→ [n8n-nodes-keenable on npm](https://www.npmjs.com/package/n8n-nodes-keenable) · [source](https://github.com/keenableai/n8n-nodes-keenable)

## Install

Community nodes install on a self-hosted n8n. In n8n, open **Settings** → **Community Nodes** → **Install**, enter the package name, accept the risk notice and select **Install**:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
n8n-nodes-keenable
```

To install from the command line instead, for example in Docker, add the package to `~/.n8n/nodes` and restart n8n:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
docker exec -it n8n sh
mkdir -p ~/.n8n/nodes
cd ~/.n8n/nodes
npm install n8n-nodes-keenable
```

## Add the node

Add the **Keenable** node to a workflow and choose an operation.

| Operation | Parameter | Required | What it does |
| - | - | - | - |
| Search | Query | Yes | The search query. |
| Search | Mode | No | `Pro` (default) or `Realtime`. |
| Search | Additional Filters → Site | No | Keep results from one domain, such as `example.com`. |
| Search | Additional Filters → Published After, Published Before | No | Publication date bounds, as `YYYY-MM-DD`. |
| Fetch Page | URL | Yes | The `http` or `https` page to read. |

**Search** returns one item per result, with fields such as `title`, `url`, `snippet` and `published_at`. **Fetch Page** returns one item with the page `content` and its `title`, `author` and `published_at` when the page has them.

To give the node to an AI Agent, connect it to the agent's **Tool** input. n8n registers a tool version of the node for this, so the agent can call Search and Fetch Page itself.

## Add your API key

**1. Create a credential**

In the node, open **Credential to connect with** and create a **Keenable API** credential.

**2. Paste the key**

Paste your `keen_…` key into **API Key**. Leave **Base URL** as `https://api.keenable.ai`.

**3. Save**

Save the credential. n8n tests it with one search against the keyed endpoint.

**Base URL** must be an `https://` address. Change it only if you route calls through a proxy.

## Verify

Add a **Manual Trigger** and a **Keenable** node with the **Search** operation, enter a query and select **Execute workflow**. The Keenable node's output shows one item per result. Switch the operation to **Fetch Page**, paste one of the result URLs and run it again to see the page content.

## Troubleshooting

| Error | Cause | Fix |
| - | - | - |
| `Keenable keyless requests hit their rate limit` | The keyless tier allows 1,000 requests per hour per IP address. | Attach a **Keenable API** credential. See [Rate limits](/rate-limits). |
| `Refusing to fetch a private/internal host` | The URL points at a loopback, private or cloud metadata address. | Pass a public URL. |
| `Keenable base URL must be an https:// URL with a host` | **Base URL** in the credential is a plain `http` URL or isn't a URL. | Set it back to `https://api.keenable.ai`. |
| The node isn't in the node panel | Community nodes aren't installed or allowed on this instance. | Install on a self-hosted n8n, then restart it. |

For the same tools in other visual builders, see [Dify](/integrations/dify) and [Langflow](/integrations/langflow).

> [!NOTE]
>
> Attach a **Keenable API** credential with your key to remove the hourly request cap. If you don't attach one, calls run on the shared keyless tier at [lower rate limits](/rate-limits).

## Related pages

> [card] [RAGFlow](/integrations/ragflow)
>
> Give RAGFlow agents web search with the Keenable tool built into RAGFlow's visual agent builder. Works without an API key.

> [card] [Replit](/integrations/replit)
>
> Give Replit Agent web search and page fetch through the Keenable MCP server: one click, then sign in to Keenable.

> [card] [Tines](/integrations/tines)
>
> Call Keenable web search and page fetch from Tines stories with the HTTP Request action, with no key to start.

> [card] [Search](/api-reference/search)
>
> Search the web with POST /v1/search: ranked results with titles, URLs and snippets, filtered by site, excluded domains, publish date or index date.


---

# Nanobot web search provider
Source: https://docs.keenable.ai/integrations/nanobot

Switch Nanobot's built-in web search from DuckDuckGo to Keenable with one config setting. There's nothing to install, and it needs no API key.

*Search provider*

Give your Nanobot agent Keenable web search. Keenable is a built-in search provider in Nanobot, so there's nothing to install, and it works without an API key.

→ [View the change on GitHub](https://github.com/HKUDS/nanobot/pull/4350)

## Select Keenable

Nanobot's default search provider is DuckDuckGo. Set `tools.web.search.provider` to `keenable` in `~/.nanobot/config.json`:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "tools": {
    "web": {
      "search": { "provider": "keenable" }
    }
  }
}
```

Ask your agent something that needs the web. Its web searches now go to Keenable.

## Use your API key

Set `KEENABLE_API_KEY` in the environment Nanobot starts in, or put the key (`keen_<your_key>`, from the [console](https://app.keenable.ai/console)) in `tools.web.search.apiKey`. If you write `"apiKey": "${KEENABLE_API_KEY}"` in the config, the variable must be set, or Nanobot stops at startup with a missing-variable error.

> [!NOTE]
>
> If you don't set a key, searches run on the shared public tier at [lower rate limits](/rate-limits). A key removes the hourly request cap.

## Related pages

> [card] [Omnigent](/integrations/omnigent)
>
> Select Keenable as the backend of Omnigent's built-in web_search tool with the search_provider setting. No separate package, and no API key needed.

> [card] [Lightpanda](/integrations/lightpanda)
>
> Keenable is the search engine behind the search tool in the Lightpanda headless browser, built in since 0.4.0, and the one engine there with no key.

> [card] [OpenClaw](/integrations/openclaw)
>
> Add Keenable web search to OpenClaw with the @keenable/openclaw-search provider plugin from npm or ClawHub. Needs OpenClaw 2026.6.1 or later, no key.

> [card] [Integrations](/integrations)
>
> Connect Keenable web search and page fetch to Claude Code, Cursor, Codex, LangChain, the Vercel AI SDK and other agent tools. Many work without an API key.


---

# NVIDIA NeMo Agent Toolkit web search
Source: https://docs.keenable.ai/integrations/nemo-agent-toolkit

Give NVIDIA NeMo Agent Toolkit agents web search and page fetch with the Keenable function group (keenable__search, keenable__fetch).

*Function group*

Give your NVIDIA NeMo Agent Toolkit workflows web search and page fetch with the `keenable` function group, which exposes `keenable__search` and `keenable__fetch`.

→ [nemo-agent-toolkit-keenable on PyPI](https://pypi.org/project/nemo-agent-toolkit-keenable/)

## Install

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install nemo-agent-toolkit-keenable
```

## Enable it in your workflow config

The package registers the `keenable` function group through an entry point, so you don't import anything. Enable the group in your workflow config and list the tools to expose:

```yaml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
function_groups:
  keenable:
    _type: keenable          # reads api_key, or KEENABLE_API_KEY from the environment
    include: [search, fetch]
```

Your workflow's agents can then call `keenable__search` and `keenable__fetch`.

> [!NOTE]
>
> Set `KEENABLE_API_KEY` or `api_key` to remove the hourly request cap. If you don't set a key, calls run on the shared public tier at [lower rate limits](/rate-limits).

## Related pages

> [card] [OctoTools](/integrations/octotools)
>
> Give OctoTools solvers web search with Keenable_Search_Tool, a tool card in the OctoTools toolbox, with site and date filters and no API key.

> [card] [mcporter](/integrations/mcporter)
>
> Call Keenable web search and page fetch from the mcporter CLI and runtime: one keenable entry in mcporter.json, with no API key required.

> [card] [PraisonAI](/integrations/praisonai)
>
> Give PraisonAI agents web search with keenable_search, a tool in the official praisonai-tools package. Pass it in the agent's tools list, with no key.

> [card] [Overview](/sdks)
>
> Install the official Keenable SDK for Python, TypeScript, Go or Rust with one command, search with no key, then add fetch, tool calling and Monitors.


---

# npcpy web search with Keenable
Source: https://docs.keenable.ai/integrations/npcpy

Search the web from npcpy with the keenable provider for search_web, or call search_keenable directly. No API key needed, in npcpy 2.1.28 and later.

*Search provider in npcpy*

Keenable is a provider for `search_web` in [npcpy](https://github.com/NPC-Worldwide/npcpy), the Python library for building LLM agents. Pass `provider="keenable"` and the search goes to Keenable. It works without an API key.

→ [npcpy/data/web.py in the npcpy repository](https://github.com/NPC-Worldwide/npcpy/blob/main/npcpy/data/web.py)

## Install

The Keenable provider is in npcpy 2.1.28, the current release on PyPI on 19 November 2026. Install or update npcpy:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install -U npcpy
```

## Search the web

Call `search_web` with the provider:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from npcpy.data.web import search_web

content, links = search_web("open-source speech recognition models", num_results=5, provider="keenable")

print(content)  # each result's text, followed by "Citation: <url>"
print(links)    # one URL per line
```

`search_web` returns two strings: the results' text with a citation line after each, ready to put in a prompt, and the list of URLs.

For the results as data, call `search_keenable` from the same module:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from npcpy.data.web import search_keenable

results = search_keenable("open-source speech recognition models", num_results=5)

for r in results:
    print(r["title"], r["link"])
```

You get a list of dictionaries with `title`, `link` and `content`. `content` is Keenable's `snippet`, the page text, cut to 500 characters. If the request fails, npcpy prints the error and returns an empty list.

## Options

| Argument | Default | What it does |
| - | - | - |
| `provider` | `"startpage"` | `"keenable"` selects Keenable. |
| `num_results` | `5` | Number of results. Values above 50 are sent as 50. |
| `api_key` | `None` | Keenable API key. If `None`, npcpy reads `KEENABLE_API_KEY`. With a key, it calls `/v1/search` with `X-API-Key`; without one, the keyless `/v1/search/public`. |

Every request carries an `X-Keenable-Title: npcpy` header and a 10-second timeout.

> [!NOTE]
>
> Without a key, searches run on the shared public tier at [lower rate limits](/rate-limits). Export `KEENABLE_API_KEY` to use your organization's limits. See [API keys](/api-keys).

## Related pages

> [card] [Vercel AI SDK](/integrations/vercel)
>
> Keyless web search and page fetch for the Vercel AI SDK (`@keenable/ai-sdk`), plus Vercel Connect to keep the API key out of environment variables.

> [card] [AgentField](/integrations/agentfield)
>
> Run AgentField's deep research example on Keenable web search with SEARCH_PROVIDER=keenable. No account or API key needed.

> [card] [Agno](/integrations/agno)
>
> Give Agno agents web search and page reading with KeenableTools, a toolkit built into Agno, with no API key required.

> [card] [Overview](/sdks)
>
> Install the official Keenable SDK for Python, TypeScript, Go or Rust with one command, search with no key, then add fetch, tool calling and Monitors.


---

# Obscura browser MCP server with Keenable search
Source: https://docs.keenable.ai/integrations/obscura

Add a web_search tool to Obscura's MCP server with OBSCURA_WEB_SEARCH=keenable, so the agent finds pages before it browses them. No key needed.

*Search tool in Obscura's MCP server*

[Obscura](https://github.com/h4ckf0r0day/obscura) is a headless browser with an MCP server, `obscura mcp`. Its browser tools act on pages the agent already has a URL for. Set `OBSCURA_WEB_SEARCH=keenable` and the server also lists a `web_search` tool backed by Keenable, so the agent can find pages first. It works without an API key.

→ [Web search in Obscura's MCP server guide](https://github.com/h4ckf0r0day/obscura/blob/main/docs/Use-the-MCP-server.md#web-search-optional)

## Install

The `web_search` tool ships in Obscura 0.2.7 and later. Download the latest release binary, for example on Linux x86_64:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -LO https://github.com/h4ckf0r0day/obscura/releases/latest/download/obscura-x86_64-linux.tar.gz
tar xzf obscura-x86_64-linux.tar.gz
```

Obscura's README lists the archives for other platforms, Scoop on Windows and the source build.

## Turn on web search

Add the variable to the server's environment in your MCP client config. For Claude Desktop, edit `claude_desktop_config.json`:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "mcpServers": {
    "obscura": {
      "command": "/path/to/obscura",
      "args": ["mcp"],
      "env": { "OBSCURA_WEB_SEARCH": "keenable" }
    }
  }
}
```

Restart the client. The tool list now has `web_search` next to Obscura's browser tools. In Claude Code, pass the variable with `-e`:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
claude mcp add obscura -e OBSCURA_WEB_SEARCH=keenable -- /path/to/obscura mcp
```

## The web_search tool

| Argument | Default | What it does |
| - | - | - |
| `query` | required | The search query. |
| `limit` | `5` | Number of results, up to 50. |

The tool returns one JSON object per line, each with `title`, `url` and `snippet`. A response larger than 1 MiB after decompression returns a tool error. Each call goes from Obscura's own HTTP client to `api.keenable.ai`, through the proxy you configured for Obscura.

| Variable | What it does |
| - | - |
| `OBSCURA_WEB_SEARCH=keenable` | Lists the `web_search` tool. Without it, the tool doesn't exist. |
| `KEENABLE_API_KEY` | Optional. With a key, Obscura calls `/v1/search` with `X-API-Key` instead of the keyless `/v1/search/public`. Calls are billed to your organization's [monthly allowance, then its balance](/credits). |

> [!NOTE]
>
> Without a key, searches run on the shared public tier at [lower rate limits](/rate-limits). Add `KEENABLE_API_KEY` to the server's `env` block to use your organization's limits. See [API keys](/api-keys).

## Related pages

> [card] [hyperresearch](/integrations/hyperresearch)
>
> Use Keenable as the web provider in hyperresearch, the deep-research pipeline, for search and page fetch. No key or extra install, 0.13.1 and later.

> [card] [career-ops](/integrations/career-ops)
>
> Find job postings on employers' own ATS pages from career-ops with the Keenable plugin: a search command and a portals.yml provider. No key needed.

> [card] [Qwen-MM-Plugins](/integrations/qwen-mm-plugins)
>
> Use Keenable for web_search and web_extractor in the Qwen-MM-Plugins search plugin with QWEN_MM_SEARCH_BACKEND=keenable. Works without an API key.

> [card] [Fetch quickstart](/products/fetch)
>
> Turn any URL into clean markdown your model can read, or get only the part a prompt asks for. Try it with no API key. Code, cost per call and gotchas.


---

# OctoTools web search tool
Source: https://docs.keenable.ai/integrations/octotools

Give OctoTools solvers web search with Keenable_Search_Tool, a tool card in the OctoTools toolbox, with site and date filters and no API key.

*Tool card in OctoTools*

`Keenable_Search_Tool` gives an OctoTools solver web search, with an optional site filter and publication date range. It is a tool card in [OctoTools](https://github.com/octotools/octotools), next to the Google, Exa, Parallel and Serply cards, and it runs without an API key.

→ [Keenable_Search_Tool in the OctoTools repository](https://github.com/octotools/octotools/blob/main/octotools/tools/keenable_search/tool.py)

## Install

The tool card ships in the `octotoolkit` package 0.3.7 and later:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install -U "octotoolkit>=0.3.7"
```

The solver example uses OctoTools' default `gpt-4o` engine, so put `OPENAI_API_KEY` in a `.env` file or the environment.

## Add it to a solver

Name `Keenable_Search_Tool` in `enabled_tools`. The default `enabled_tools=["all"]` leaves it out, so the solver only calls Keenable when you ask for it:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from octotools.solver import construct_solver

solver = construct_solver(
    llm_engine_name="gpt-4o",
    enabled_tools=["Generalist_Solution_Generator_Tool", "Keenable_Search_Tool"],
)

output = solver.solve("What did the latest Python release change?")
print(output["direct_output"])
```

The solver plans with the tools you named, calls `Keenable_Search_Tool` when the question needs the web, and prints its answer with the intermediate steps above it.

## Call the tool directly

Run the tool card on its own to check results or to use it outside a solver:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from octotools.tools.keenable_search.tool import Keenable_Search_Tool

tool = Keenable_Search_Tool()
results = tool.execute(
    query="protein structure prediction",
    num_results=5,
    site="arxiv.org",
    published_after="2025-01-01",
)
for r in results:
    print(r["title"], r["link"])
```

Each result has `title`, `link` and `snippet`, cut to 2,000 characters, plus `published_date` when Keenable knows it. If the call fails, the list holds one item with an `error` key instead.

## Inputs

| Input | Default | What it does |
| - | - | - |
| `query` | Required | The search query. |
| `num_results` | `10` | Number of results, from 1 to 50. |
| `site` | `None` | Domain to restrict results to, such as `"arxiv.org"`. |
| `published_after` | `None` | Only pages published on or after this date, as `YYYY-MM-DD`. |
| `published_before` | `None` | Only pages published on or before this date, as `YYYY-MM-DD`. |

> [!NOTE]
>
> If `KEENABLE_API_KEY` isn't set, the tool calls `/v1/search/public` on the shared public tier at [lower rate limits](/rate-limits). Add `KEENABLE_API_KEY` to `.env` to use your organization's limits and remove the hourly cap. See [API keys](/api-keys).

## Related pages

> [card] [PraisonAI](/integrations/praisonai)
>
> Give PraisonAI agents web search with keenable_search, a tool in the official praisonai-tools package. Pass it in the agent's tools list, with no key.

> [card] [NVIDIA NeMo Agent Toolkit](/integrations/nemo-agent-toolkit)
>
> Give NVIDIA NeMo Agent Toolkit agents web search and page fetch with the Keenable function group (keenable__search, keenable__fetch).

> [card] [Scalekit](/integrations/scalekit)
>
> Keenable MCP as a built-in connector in Scalekit AgentKit: each of your users signs in to Keenable once, and your agent calls search and fetch through Scalekit.

> [card] [Tool calling](/tool-calling)
>
> Give an LLM web search and page fetch as tools. Pass the SDK's TOOLS to any OpenAI-compatible chat completions client and run each call with run_tool_call.


---

# oh-my-pi web search with Keenable
Source: https://docs.keenable.ai/integrations/oh-my-pi

Use Keenable as the web search engine in oh-my-pi (omp), the coding agent, with the web/keenable model role. Works without an API key.

*Search engine in oh-my-pi*

Keenable is a web search engine in [oh-my-pi](https://github.com/can1357/oh-my-pi) (`omp`), the terminal coding agent. Select `web/keenable` and the agent's `web_search` tool sends its queries to Keenable. With no key, an explicit selection uses Keenable's keyless endpoint.

→ [web_search in oh-my-pi's docs](https://github.com/can1357/oh-my-pi/blob/main/docs/tools/web_search.md)

## Install

Keenable is in oh-my-pi 19.0.0, the current release on 19 November 2026. Install or update omp with Bun:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
bun install -g @oh-my-pi/pi-coding-agent
```

oh-my-pi's README also lists an install script and Homebrew (`brew install can1357/tap/omp`).

## Make Keenable the search engine

Search provider choice is the `web` model role. Set it in `~/.omp/agent/config.yml`, or in `<repo>/.omp/config.yml` for one project:

```yaml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
modelRoles:
  web: web/keenable
```

The agent's `web_search` calls now go to Keenable first. A role you set is an explicit selection, so it runs without a key. To try Keenable for one query without changing settings, pass it as the model:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
omp q --model web/keenable "latest Bun release notes"
```

## What omp sends

| Query part | Sent to Keenable as |
| - | - |
| The query text, with quoted phrases kept | `query` |
| `limit` or `num_search_results` | `max_results`, default 10, clamped to 1 to 50 |
| A single `site:` host | `site` |
| `after:` and `before:` | `published_after` and `published_before` |
| `recency` (`day`, `week`, `month`, `year`) | A relative `published_after`: `1d`, `7d`, `1mo`, `1y` |

Other directives, such as `intitle:` or `filetype:`, are applied by omp's own post-filter. A query made only of a date filter is rejected.

## Keys and the automatic chain

| Setup | Behaviour |
| - | - |
| `web/keenable` selected, no key | Calls the keyless `/v1/search/public` with `X-Keenable-Title: oh-my-pi`, rate limited per IP. |
| `KEENABLE_API_KEY` set, or a stored `keenable` credential | Calls `/v1/search` with the key in `X-API-Key`. A credential that fails to resolve returns an error instead of falling back to the keyless endpoint. |
| No role set | The default `web` chain doesn't list Keenable. Add it to `modelRoles.web` or `retry.fallbackChains.web` to use it. |
| `providers.webKeyless: false` | Keenable without a key is skipped, except for a per-request `--model web/keenable`. |

> [!NOTE]
>
> Without a key, searches run on the shared public tier at [lower rate limits](/rate-limits). Export `KEENABLE_API_KEY` to use your organization's limits. See [API keys](/api-keys).

## Related pages

> [card] [OpenClaude](/integrations/openclaude)
>
> Make Keenable the web search backend in OpenClaude with /search keenable or WEB_SEARCH_PROVIDER=keenable. No key needed, in OpenClaude 0.34.0 and later.

> [card] [Devin Desktop](/integrations/devin-desktop)
>
> Add Keenable to Devin Desktop (formerly Windsurf) over MCP. Config paths for Devin Local and the legacy Windsurf data directory.

> [card] [FrontierAgent](/integrations/frontier-agent)
>
> Set WEB_SEARCH_PROVIDER=keenable to send FrontierAgent's web_search tool to Keenable, up to 50 results per query. Works without an API key.

> [card] [Agent skill](/agent-skill)
>
> Install the keenable-web-search skill for keyless web search through a bundled script, with no MCP client. Or pick the docs or CLI skills, which can use a key.


---

# Omnigent web search backend
Source: https://docs.keenable.ai/integrations/omnigent

Select Keenable as the backend of Omnigent's built-in web_search tool with the search_provider setting. No separate package, and no API key needed.

*web_search backend*

Keenable is a built-in backend of Omnigent's `web_search` tool. Select it with the tool's `search_provider` setting.

→ [View the change on GitHub](https://github.com/omnigent-ai/omnigent/pull/1722)

<video alt="Omnigent's web_search tool running on the Keenable backend" aria-label="Omnigent's web_search tool running on the Keenable backend" />

The video shows `pip install omnigent`, then the built-in `web_search` tool on the `keenable` backend.

## Install

### No separate install

Keenable ships as a built-in `web_search` backend in Omnigent (merged upstream). You install Omnigent itself, with no separate Keenable package.

### Select Keenable in the agentspec

Set `search_provider` on the `web_search` tool. Omnigent never picks an engine for you. If `search_provider` is missing, the tool returns an error that lists the options.

```yaml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
tools:
  builtins:
    - name: web_search
      search_provider: keenable
      api_key: keen_...           # removes the hourly request cap
      # max_results: 5            # 1-20, default 5
```

### Or drive the tool directly

`invoke` takes a JSON argument string and a `ToolContext`:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import json
from omnigent.tools.base import ToolContext
from omnigent.tools.builtins.web_search import WebSearchTool

tool = WebSearchTool(config={
    "search_provider": "keenable",
    "api_key": "keen_...",
    "max_results": "3",
})
args = json.dumps({"query": "retrieval augmented generation"})
print(tool.invoke(args, ToolContext("demo", "demo")))
```

If results reach the model as titles and links with no page text, upgrade to Omnigent v0.12.0 or later.

> [!NOTE]
>
> Add `"api_key": "keen_…"` to the config to authenticate. A key removes the hourly request cap. If you leave it out, the backend calls `/v1/search/public` instead, on the shared public tier at [lower rate limits](/rate-limits).

## Related pages

> [card] [OpenClaw](/integrations/openclaw)
>
> Add Keenable web search to OpenClaw with the @keenable/openclaw-search provider plugin from npm or ClawHub. Needs OpenClaw 2026.6.1 or later, no key.

> [card] [Nanobot](/integrations/nanobot)
>
> Switch Nanobot's built-in web search from DuckDuckGo to Keenable with one config setting. There's nothing to install, and it needs no API key.

> [card] [PipesHub](/integrations/pipeshub)
>
> Use Keenable as the web search provider for PipesHub assistants, from workspace settings or the admin API. No API key needed, in PipesHub 1.1.0 and later.

> [card] [Search quickstart](/products/search)
>
> Give your agent ranked web pages with excerpts ready to cite. Try it with no API key. Code, cost per mode, filters by site, date and domain, and gotchas.


---

# OmniRoute web search and fetch with Keenable
Source: https://docs.keenable.ai/integrations/omniroute

Route web search and page fetch through Keenable in the OmniRoute AI gateway with provider keenable-search. No key needed, in OmniRoute 3.8.54 and later.

*Search and fetch provider in OmniRoute*

Keenable is a search and page-fetch provider in [OmniRoute](https://github.com/cheaper-inference/OmniRoute), the self-hosted AI gateway. Name `keenable-search` in a request to OmniRoute's search or fetch endpoint and the gateway calls Keenable for you. It works without a Keenable API key.

→ [Search API in OmniRoute's API reference](https://github.com/cheaper-inference/OmniRoute/blob/main/docs/reference/API_REFERENCE.md)

## Install

Keenable ships in OmniRoute 3.8.54 and later. Install or update the gateway from npm, then start it:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install -g omniroute
omniroute
```

The gateway and its dashboard listen on `localhost:20128`. Copy an OmniRoute API key from the dashboard's **Endpoints** page: every call below sends it as a bearer token.

## Search the web

Send a query to OmniRoute's `/v1/search` with `provider` set to `keenable-search`:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl http://localhost:20128/v1/search \
  -H "Authorization: Bearer $OMNIROUTE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"query": "rust async runtime comparison", "provider": "keenable-search", "max_results": 5}'
```

OmniRoute returns its own search response, with the provider that answered. Each result's text comes from Keenable's `snippet` field, which carries page text, cut to 300 characters by OmniRoute.

## Fetch a page

The same provider name works on `/v1/web/fetch`. Keenable returns the page as Markdown:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl http://localhost:20128/v1/web/fetch \
  -H "Authorization: Bearer $OMNIROUTE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com", "provider": "keenable-search", "format": "markdown"}'
```

Keenable fetch accepts only `"format": "markdown"`. Any other format returns `400`. OmniRoute caps the content at 100,000 characters.

## How OmniRoute picks Keenable

| Request | What happens |
| - | - |
| `"provider": "keenable-search"` with no Keenable connection | OmniRoute calls Keenable's keyless endpoint, rate limited per IP. |
| `"provider": "keenable-search"` with a Keenable key saved in OmniRoute | OmniRoute sends the key in `X-API-Key` to the keyed endpoint. Calls use your organization's limits and are billed to its [monthly allowance, then its balance](/credits). |
| No `provider` and no `model` | Auto-select. Keenable is `fallbackOnly`: it never displaces a configured paid provider, and on fetch it joins the automatic pool only when a key is configured. |
| `"model": "<combo>"` | A saved combo can list Keenable as one of its targets. |

`max_results` defaults to 5 for Keenable and goes up to 50. OmniRoute sends one `site` domain and a `published_after` date when the request asks for them.

> [!NOTE]
>
> Without a key, searches run on the shared public tier at [lower rate limits](/rate-limits). Save a Keenable API key in OmniRoute's provider settings to use your organization's limits. See [API keys](/api-keys).

## Related pages

> [card] [Baseten](/integrations/baseten)
>
> Keenable web search and page fetch as server-side tools on Baseten Model APIs, called by the model inside the inference loop.

> [card] [Cerebras](/integrations/cerebras)
>
> Ground Cerebras Inference models in live web results with the Keenable SDK: one search for cited answers, or tool calling with TOOLS, in Python and Node.

> [card] [OpenRouter](/integrations/openrouter)
>
> Web search and page fetch for any OpenRouter model, as tools it calls itself: from Python, the AI SDK, or the Agent SDK over MCP. No Keenable key needed.

> [card] [Overview](/sdks)
>
> Install the official Keenable SDK for Python, TypeScript, Go or Rust with one command, search with no key, then add fetch, tool calling and Monitors.


---

# OpenClaude web search with Keenable
Source: https://docs.keenable.ai/integrations/openclaude

Make Keenable the web search backend in OpenClaude with /search keenable or WEB_SEARCH_PROVIDER=keenable. No key needed, in OpenClaude 0.34.0 and later.

*Search backend in OpenClaude*

Keenable is a web search backend in [OpenClaude](https://github.com/Twigpine/openclaude), the open-source coding agent CLI. Select it and OpenClaude's web search tool sends every query to Keenable. It works without an API key.

→ [Keenable in OpenClaude's search provider guide](https://github.com/Twigpine/openclaude/blob/main/src/tools/WebSearchTool/README_SEARCH_PROVIDERS.md#keenable)

## Install

Keenable ships in OpenClaude 0.34.0 and later. Install or update OpenClaude from npm. It needs Node.js 24.22.1 or later:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install -g @twigpine/openclaude@latest
```

## Select Keenable

Inside an OpenClaude session, pick the backend:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
/search keenable
```

To select it from the shell instead, set the variable before you start OpenClaude:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export WEB_SEARCH_PROVIDER=keenable
openclaude
```

`/search status` shows which backend handles searches, and `/search test` runs a test search.

## What OpenClaude sends

Each search is one request with `query` and `max_results` set to 10:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{"query": "search terms", "max_results": 10}
```

Without a key, it goes to `POST https://api.keenable.ai/v1/search/public` with an `X-Keenable-Title: OpenClaude` header. With a key, the same body goes to `POST https://api.keenable.ai/v1/search` with the key in `X-API-Key`. OpenClaude reads each result's text from `snippet`, flattens it to one line and cuts it at 800 characters. Domain filters are applied to the returned results.

## Settings

| Setting | Where | What it does |
| - | - | - |
| `/search keenable` | Session command | Uses only Keenable. A failed search returns an error instead of switching backends. |
| `WEB_SEARCH_PROVIDER=keenable` | Environment | Same, from the shell. |
| `KEENABLE_API_KEY` | Environment or `settings.json` | Optional. Sends searches to the keyed endpoint. |
| `/search key keenable` | Session command | Saves a key through hidden input. `/search remove-key keenable` removes it. |
| `WEB_SEARCH_TIMEOUT_SEC` | Environment | Timeout for built-in search backends, in seconds. Default `15`. |

Keenable is explicit-only: it never joins OpenClaude's `auto` chain, so selecting it doesn't change what `auto` does.

> [!NOTE]
>
> Without a key, searches run on the shared public tier at [lower rate limits](/rate-limits). Add a key with `/search key keenable` to use your organization's limits. See [API keys](/api-keys).

## Related pages

> [card] [FrontierAgent](/integrations/frontier-agent)
>
> Set WEB_SEARCH_PROVIDER=keenable to send FrontierAgent's web_search tool to Keenable, up to 50 results per query. Works without an API key.

> [card] [oh-my-pi](/integrations/oh-my-pi)
>
> Use Keenable as the web search engine in oh-my-pi (omp), the coding agent, with the web/keenable model role. Works without an API key.

> [card] [Claude Octopus](/integrations/claude-octopus)
>
> Set OCTOPUS_RESEARCH_WEB_SEARCH=keenable so Claude Octopus research runs one Keenable search and hands every perspective the top results. No key needed.

> [card] [Claude](/integrations/claude)
>
> Add Keenable web search to Claude from the Connectors Directory, or to Claude Code with one command, and keep Claude's own web search from competing.


---

# OpenClaw web search provider
Source: https://docs.keenable.ai/integrations/openclaw

Add Keenable web search to OpenClaw with the @keenable/openclaw-search provider plugin from npm or ClawHub. Needs OpenClaw 2026.6.1 or later, no key.

*Search provider plugin*

Give your OpenClaw agent Keenable web search. The `@keenable/openclaw-search` plugin adds Keenable as a web-search provider next to OpenClaw's built-in providers. Install it from npm or ClawHub.

→ [@keenable/openclaw-search on npm](https://www.npmjs.com/package/@keenable/openclaw-search)

<video alt="Installing and enabling the Keenable plugin in OpenClaw, then running a first search" aria-label="Installing and enabling the Keenable plugin in OpenClaw, then running a first search" />

Plugin install, enable, and a first search.

<video alt="An OpenClaw agent answering a question with web search routed through Keenable" aria-label="An OpenClaw agent answering a question with web search routed through Keenable" />

A live agent turn: `web_search` routes through Keenable and the answer cites its sources.

## Install

You need OpenClaw 2026.6.1 or newer.

### Install the plugin

Install from npm:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
openclaw plugins install @keenable/openclaw-search
```

Or install from ClawHub:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
openclaw plugins install clawhub:keenable/openclaw-search
```

The install enables the plugin. If `openclaw plugins list` shows it disabled, enable it:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
openclaw plugins enable keenable
```

### Select Keenable

After the plugin is installed, set Keenable as the web-search provider:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
openclaw config set tools.web.search.provider keenable
```

The plugin works without a key. To add one, run `openclaw configure --section web`, or set `KEENABLE_API_KEY` in the Gateway environment.

### Use it

Ask your agent a question that needs the web. Its `web_search` calls go through Keenable, and the answer cites its sources.

> [!NOTE]
>
> Set `KEENABLE_API_KEY` to remove the hourly request cap. If you don't set a key, calls run on the shared keyless tier, which allows 1,000 requests per hour per IP address. See [Rate limits](/rate-limits).

## Related pages

> [card] [PipesHub](/integrations/pipeshub)
>
> Use Keenable as the web search provider for PipesHub assistants, from workspace settings or the admin API. No API key needed, in PipesHub 1.1.0 and later.

> [card] [Omnigent](/integrations/omnigent)
>
> Select Keenable as the backend of Omnigent's built-in web_search tool with the search_provider setting. No separate package, and no API key needed.

> [card] [Rakazo](/integrations/rakazo)
>
> Keenable as a built-in web provider in Rakazo, the open source self-hosted AI agent. Serves web_search and web_fetch, no key needed.

> [card] [Fetch quickstart](/products/fetch)
>
> Turn any URL into clean markdown your model can read, or get only the part a prompt asks for. Try it with no API key. Code, cost per call and gotchas.


---

# OpenCode web search plugin
Source: https://docs.keenable.ai/integrations/opencode

Give OpenCode agents web search and page fetch as native tools with the opencode-keenable plugin. Add one line to opencode.json, with no CLI or login.

*Coding-agent plugin*

Give your OpenCode agents web search and page fetch as native tools with the `opencode-keenable` plugin. You don't install a CLI or log in.

→ [opencode-keenable on npm](https://www.npmjs.com/package/opencode-keenable)

## Add the plugin

Add one line to `opencode.json`:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "$schema": "https://opencode.ai/config.json",
  "plugin": ["opencode-keenable"]
}
```

OpenCode installs the plugin with Bun on startup. The tools register on the next launch.

## Use the tools

The plugin registers two tools:

* `keenable_search` takes a natural-language `query`, plus optional `site` and date filters.
* `keenable_fetch` takes one `http(s)` URL and returns the page as clean markdown.

To check that the tools work, send this prompt:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Search the web for the release notes of the latest Node.js LTS version from the last 30 days, and cite the page you used.
```

You'll see the agent call `keenable_search` and cite the pages it read.

> [!NOTE]
>
> Set `KEENABLE_API_KEY` to remove the hourly request cap. If you don't set a key, calls run on the shared keyless tier, which allows 1,000 requests per hour per IP address. See [Rate limits](/rate-limits).

## Related pages

> [card] [Pi](/integrations/pi)
>
> Give the Pi coding agent web search and page fetch with the @keenable/pi-search package, or pick Keenable in pi-web-access.

> [card] [Google Antigravity](/integrations/antigravity)
>
> Install Keenable from the Plugin Marketplace in Antigravity: web search, page fetch and a web lookup skill, with no API key.

> [card] [Devin Desktop](/integrations/devin-desktop)
>
> Add Keenable to Devin Desktop (formerly Windsurf) over MCP. Config paths for Devin Local and the legacy Windsurf data directory.

> [card] [Claude](/integrations/claude)
>
> Add Keenable web search to Claude from the Connectors Directory, or to Claude Code with one command, and keep Claude's own web search from competing.


---

# Web search tools for OpenRouter models
Source: https://docs.keenable.ai/integrations/openrouter

Web search and page fetch for any OpenRouter model, as tools it calls itself: from Python, the AI SDK, or the Agent SDK over MCP. No Keenable key needed.

*Tools for any OpenRouter model*

Give any OpenRouter model web search and page fetch as tools. The model decides when to search, your code runs the call, and each result comes back with the page text already extracted. You don't need a Keenable key to start, so each example below runs with only an OpenRouter key.

| Stack | Packages | The model sees |
| - | - | - |
| [Python](#python) | `keenable` with the OpenAI SDK | `keenable_search`, `keenable_fetch` |
| [TypeScript, AI SDK](#typescript-ai-sdk) | `@keenable/ai-sdk` with `@openrouter/ai-sdk-provider` | `keenable_search`, `keenable_fetch` |
| [OpenRouter Agent SDK](#openrouter-agent-sdk-mcp) | `@openrouter/mcp` with the [Keenable MCP server](/mcp-server) | `search_web_pages`, `fetch_page_content` |

The examples use `deepseek/deepseek-v4.1-flash`. Any OpenRouter model that supports tool calling works. Set `OPENROUTER_API_KEY` first.

## Python

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install keenable openai
```

This loop sends the question, runs each tool call the model makes, and prints the answer once the model stops calling tools:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import os

from keenable import Keenable, KeenableError, TOOLS, run_tool_call
from openai import OpenAI

openrouter = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.environ["OPENROUTER_API_KEY"],
)
keenable = Keenable()  # reads KEENABLE_API_KEY if set, works without it

messages = [
    {
        "role": "system",
        "content": "Use the web tools when the answer depends on recent information, and cite the URLs you used.",
    },
    {"role": "user", "content": "What changed in the latest Python release?"},
]

while True:
    completion = openrouter.chat.completions.create(
        model="deepseek/deepseek-v4.1-flash", messages=messages, tools=TOOLS
    )
    message = completion.choices[0].message

    if not message.tool_calls:
        print(message.content)
        break

    messages.append(message.model_dump(exclude_none=True))
    for call in message.tool_calls:
        try:
            output = run_tool_call(keenable, call.function.name, call.function.arguments)
        except KeenableError as exc:
            # Hand the failure back so the model can try another source.
            output = f"Tool call failed: {exc}"
        messages.append({"role": "tool", "tool_call_id": call.id, "content": output})
```

`TOOLS` holds OpenAI-format definitions for `keenable_search` and `keenable_fetch`. `run_tool_call` runs whichever one the model picked and returns a numbered, citable block for the `tool` message, so the model can cite a fetched page the same way it cites a search result. Filters, async and errors are in the [SDK reference](https://github.com/keenableai/keenable-sdk).

## TypeScript, AI SDK

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install @keenable/ai-sdk @openrouter/ai-sdk-provider ai zod
```

Pass `keenableTools()` to `generateText` with an OpenRouter model:

```typescript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { generateText, stepCountIs } from "ai";
import { keenableTools } from "@keenable/ai-sdk";

const openrouter = createOpenRouter({ apiKey: process.env.OPENROUTER_API_KEY });

const { text } = await generateText({
  model: openrouter("deepseek/deepseek-v4.1-flash"),
  tools: keenableTools(),
  stopWhen: stepCountIs(5),
  prompt: "What changed in the latest Bun release? Cite the pages you used.",
});

console.log(text);
```

`stopWhen` lets the model search, read the results and then answer. Without it, `generateText` stops after the first step and returns only the tool call. The same tools work in `streamText`. To keep the key out of environment variables on Vercel, see [Vercel](/integrations/vercel).

## OpenRouter Agent SDK, MCP

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install @openrouter/agent @openrouter/mcp
```

Connect to the Keenable MCP server and pass its tools to `callModel`:

```typescript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { OpenRouter } from "@openrouter/agent";
import { callModel } from "@openrouter/agent/call-model";
import { createMCPTools } from "@openrouter/mcp";

const client = new OpenRouter({ apiKey: process.env.OPENROUTER_API_KEY });

const keenable = await createMCPTools({ url: "https://api.keenable.ai/mcp" });

const result = callModel(client, {
  model: "deepseek/deepseek-v4.1-flash",
  input: "What changed in the latest Bun release? Cite the pages you used.",
  tools: keenable.tools,
});

console.log(await result.getText());
await keenable.close();
```

`createMCPTools` reads the tool list from the [Keenable MCP server](/mcp-server) and runs the calls, so there is no tool code to write. To use your key, pass it as a header:

```typescript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
const keenable = await createMCPTools({
  url: "https://api.keenable.ai/mcp",
  auth: { kind: "headers", headers: { "X-API-Key": process.env.KEENABLE_API_KEY! } },
});
```

## Use your API key

> [!NOTE]
>
> Set `KEENABLE_API_KEY` to remove the hourly request cap. If you don't set a key, calls run on the shared keyless tier, which allows 1,000 requests per hour per IP address. See [Rate limits](/rate-limits).

The Python SDK and `@keenable/ai-sdk` read `KEENABLE_API_KEY` from the environment. The MCP client takes it as the header above. Create a key in the [Keenable console](https://app.keenable.ai/console).

## Billing

OpenRouter bills the model's tokens, including the search results the model reads. Keenable bills its calls separately to your Keenable organization: 100,000 free requests a month, then \$4 per 1,000. See [Pricing](/pricing). Without a key, the calls run on the public tier. This setup is separate from OpenRouter's own `openrouter:web_search` server tool: Keenable runs as your tool, so it behaves the same on every model and every call goes through your code.

## Related pages

> [card] [Baseten](/integrations/baseten)
>
> Keenable web search and page fetch as server-side tools on Baseten Model APIs, called by the model inside the inference loop.

> [card] [Tool calling](/tool-calling)
>
> Give an LLM web search and page fetch as tools. Pass the SDK's TOOLS to any OpenAI-compatible chat completions client and run each call with run_tool_call.

> [card] [Overview](/sdks)
>
> Install the official Keenable SDK for Python, TypeScript, Go or Rust with one command, search with no key, then add fetch, tool calling and Monitors.

> [card] [Cerebras](/integrations/cerebras)
>
> Ground Cerebras Inference models in live web results with the Keenable SDK: one search for cited answers, or tool calling with TOOLS, in Python and Node.


---

# Pi coding agent web search package
Source: https://docs.keenable.ai/integrations/pi

Give the Pi coding agent web search and page fetch with the @keenable/pi-search package, or pick Keenable in pi-web-access.

*Coding-agent package*

Give the Pi coding agent web search and page fetch with the `@keenable/pi-search` package. Pi ships with no web tools, and this package adds `keenable_search` and `keenable_fetch` plus a skill that tells the agent when to use them.

→ [@keenable/pi-search on Pi](https://pi.dev/packages/@keenable/pi-search)

<video alt="Demo: a Pi agent answering with Keenable search" aria-label="Demo: a Pi agent answering with Keenable search" />

In this live `pi -p` agent turn, `keenable_search` is the only web tool, and the answer cites its sources.

## Install

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pi install npm:@keenable/pi-search
```

The tools and the `keenable-web-search` skill load the next time Pi starts. To try the package for one run without installing it, pass it with `-e`:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pi -e npm:@keenable/pi-search
```

## Use the tools

The tools register automatically. Run Pi and ask a question that needs the web. You'll see it call `keenable_search`, read promising results with `keenable_fetch`, and cite its sources.

| Tool | Parameter | What it does |
| - | - | - |
| `keenable_search` | `query` | Required. A description of the ideal page in plain words. |
| `keenable_search` | `site` | Keep results from one domain, such as `arxiv.org`. |
| `keenable_search` | `published_after`, `published_before` | Publication date bounds, as `YYYY-MM-DD`. |
| `keenable_search` | `acquired_after`, `acquired_before` | Bounds on the date Keenable indexed the page, as `YYYY-MM-DD`. |
| `keenable_search` | `mode` | `pro`, the only option and the default. |
| `keenable_fetch` | `url` | Required. The `http` or `https` page to read. |

`keenable_search` returns a JSON list of results with `title`, `url`, `description` and dates. `keenable_fetch` returns the page as markdown with its `title`, `description`, `author` and `published_at`.

| Environment variable | What it does |
| - | - |
| `KEENABLE_API_KEY` | Optional. Your `keen_…` key, which removes the hourly cap. |
| `KEENABLE_API_URL` | Optional. Overrides `https://api.keenable.ai`. Must be an `https://` URL; plain `http://` works only for a loopback address. |

## Use Keenable in pi-web-access

If you already run [pi-web-access](https://github.com/nicobailon/pi-web-access), Keenable is one of its built-in search providers in version 0.36.0 and later. Pi-web-access doesn't pick Keenable on its own, so select it in `~/.pi/agent/web-search.json`:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "provider": "keenable",
  "keenableApiKey": "$KEENABLE_API_KEY"
}
```

The `keenableApiKey` line is optional. `$KEENABLE_API_KEY` reads the key from that environment variable when a search runs. Leave the line out to search on the keyless tier. One call can also ask for Keenable with `provider: "keenable"` in its `web_search` arguments.

Use either `@keenable/pi-search` or the pi-web-access provider. Both give the agent web search, under different tool names.

## Troubleshooting

| Symptom | Cause | Fix |
| - | - | - |
| Pi doesn't call `keenable_search` | Pi started before the install, so the package isn't loaded. | Restart Pi. |
| The tool returns a rate limit error | The keyless tier allows 1,000 requests per hour per IP address. | Set `KEENABLE_API_KEY`. See [Rate limits](/rate-limits). |
| The tool returns an authentication error | `KEENABLE_API_KEY` holds a wrong or incomplete key. | Copy the key again from the [console](https://app.keenable.ai/console/api-keys). See [Errors](/errors#401-invalid-key). |
| pi-web-access still uses another provider | `web-search.json` has no `"provider": "keenable"`. | Add the line and restart Pi. |

For other coding agents, see [OpenCode](/integrations/opencode) and [Claude Code](/integrations/claude).

> [!NOTE]
>
> Set `KEENABLE_API_KEY` to remove the hourly request cap. If you don't set a key, calls run on the shared keyless tier, which allows 1,000 requests per hour per IP address. See [Rate limits](/rate-limits).

## Related pages

> [card] [Devin Desktop](/integrations/devin-desktop)
>
> Add Keenable to Devin Desktop (formerly Windsurf) over MCP. Config paths for Devin Local and the legacy Windsurf data directory.

> [card] [oh-my-pi](/integrations/oh-my-pi)
>
> Use Keenable as the web search engine in oh-my-pi (omp), the coding agent, with the web/keenable model role. Works without an API key.

> [card] [Google Antigravity](/integrations/antigravity)
>
> Install Keenable from the Plugin Marketplace in Antigravity: web search, page fetch and a web lookup skill, with no API key.

> [card] [Connect your agent (MCP)](/mcp-server)
>
> Connect the Keenable MCP server to Claude Code, Cursor, Codex and other clients for web search and fetch with no key. Sign in for higher limits and Monitors.


---

# Pipecat web search for voice agents
Source: https://docs.keenable.ai/integrations/pipecat

KeenableWebSearch gives Pipecat voice agents web search and page fetch as function-call tools, tuned for spoken conversation. In Pipecat 1.8.0 and later.

*Voice-agent service*

`KeenableWebSearch` gives Pipecat voice agents web search and page fetch as function-call tools, tuned for the latency budget of a spoken conversation. It ships in Pipecat itself. It wraps `MCPClient` and points it at the hosted Keenable MCP server, so the tools register themselves on the LLM context.

→ [View the change on GitHub](https://github.com/pipecat-ai/pipecat/pull/4942)

## Install

### Install the extra

`KeenableWebSearch` needs Pipecat 1.8.0 or later. Install the extra:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install "pipecat-ai[keenable]"
```

### Add it to the context

Build the LLM context with the Keenable tools:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from pipecat.processors.aggregators.llm_context import LLMContext
from pipecat.services.keenable.search import KeenableWebSearch


async def run_bot(transport):
    search = KeenableWebSearch()
    context = LLMContext(messages=[...], tools=await search.tools())
    ...
```

`tools()` is a coroutine, so call it inside your bot's async entry point. On first use it connects to the server and returns the tool schemas with their handlers attached, so the LLM registers `search_web_pages` and `fetch_page_content` automatically. The connection closes when the pipeline tears down. Call `close()` only to release it earlier.

### Pick a search mode

Keyless calls run in `pro` mode on the shared public tier, at [lower rate limits](/rate-limits). Pass an API key to raise the limits and turn on `realtime`, the lower-latency mode built for voice:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
search = KeenableWebSearch(api_key="keen_<your_key>", mode="realtime")
```

The mode is pinned per call, and the model can't see or change it. See [Choose a search mode](/guides/choose-a-search-mode) to compare the two. If you pass a key and no `mode`, the default is `realtime`. If your account doesn't have `realtime` enabled, pass `mode="pro"`, or every search fails.

→ [Full example in the Pipecat repo](https://github.com/pipecat-ai/pipecat/blob/main/examples/features/features-keenable-web-search.py)

## Related pages

> [card] [Tavus](/integrations/tavus)
>
> Give a Tavus PAL live web search with one API tool that calls Keenable, so it can answer questions about current events mid-conversation.

> [card] [Search quickstart](/products/search)
>
> Give your agent ranked web pages with excerpts ready to cite. Try it with no API key. Code, cost per mode, filters by site, date and domain, and gotchas.

> [card] [Tool calling](/tool-calling)
>
> Give an LLM web search and page fetch as tools. Pass the SDK's TOOLS to any OpenAI-compatible chat completions client and run each call with run_tool_call.

> [card] [Qwen Audio Agent](/integrations/qwen-audio-agent)
>
> Give Qwen Audio Agent's voice assistant Keenable web search with QWEN_AUDIO_WEB_SEARCH_PROVIDER=keenable. No key needed, in release 2.1.0 and later.


---

# PipesHub web search provider
Source: https://docs.keenable.ai/integrations/pipeshub

Use Keenable as the web search provider for PipesHub assistants, from workspace settings or the admin API. No API key needed, in PipesHub 1.1.0 and later.

*Web search provider in PipesHub*

Keenable answers the web searches of assistants in [PipesHub](https://github.com/pipeshub-ai/pipeshub-ai), the open-source workplace search platform, when you add it as a web search provider. It works without an API key. A key raises the rate limits.

→ [Keenable provider in the PipesHub repository](https://github.com/pipeshub-ai/pipeshub-ai/blob/main/backend/python/app/web/search/keenable.py)

## Requirements

* PipesHub 1.1.0 or later. Earlier releases don't list Keenable.
* An admin account in your PipesHub workspace. Only admins can change web search providers.

## Add Keenable in settings

Go to **Workspace settings → Web search** and select the configure button on the **Keenable** row. Leave the API key field empty to search without a key, or paste a Keenable API key. When you save, PipesHub runs one real search through Keenable and saves the provider only if the search succeeds. If no other search provider is the default yet, Keenable becomes the default. Otherwise select **Set as default** on its row.

## Add Keenable with the API

The same change through PipesHub's admin API. Replace the instance URL and send an admin access token:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST "https://pipeshub.example.com/api/v1/configurationManager/web-search/providers" \
  -H "Authorization: Bearer $PIPESHUB_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"provider": "keenable", "configuration": {}, "isDefault": true}'
```

A `200` response returns `"status": "success"` and a `details` object with the new `providerKey`, `provider` and `isDefault`. To use a key, send `"configuration": {"apiKey": "keen_<your_key>"}`. A failed test search returns its own status code with a `WebSearchHealthCheckError` body, and nothing is stored.

## What PipesHub sends

| Setting | Value |
| - | - |
| `provider` | `keenable` |
| `configuration.apiKey` | Optional. With a key, PipesHub calls `/v1/search` with `X-API-Key`. Without one, it calls the keyless `/v1/search/public`. |
| `isDefault` | `true` makes Keenable the provider assistants use. Default `false`. |
| Results per search | 10 |
| Snippet | Keenable's `description` when it is set, otherwise the first 500 characters of `snippet`. |

> [!NOTE]
>
> Without a key, searches run on the shared public tier at [lower rate limits](/rate-limits), counted for your PipesHub server's IP address. Add an API key to use your organization's limits and remove the hourly cap. See [API keys](/api-keys).

## Related pages

> [card] [Rakazo](/integrations/rakazo)
>
> Keenable as a built-in web provider in Rakazo, the open source self-hosted AI agent. Serves web_search and web_fetch, no key needed.

> [card] [OpenClaw](/integrations/openclaw)
>
> Add Keenable web search to OpenClaw with the @keenable/openclaw-search provider plugin from npm or ClawHub. Needs OpenClaw 2026.6.1 or later, no key.

> [card] [SearXNG](/integrations/searxng)
>
> Add Keenable results to a SearXNG instance with the built-in keenable engine (shortcut !keen), enabled in settings.yml.

> [card] [Integrations](/integrations)
>
> Connect Keenable web search and page fetch to Claude Code, Cursor, Codex, LangChain, the Vercel AI SDK and other agent tools. Many work without an API key.


---

# PraisonAI web search tool
Source: https://docs.keenable.ai/integrations/praisonai

Give PraisonAI agents web search with keenable_search, a tool in the official praisonai-tools package. Pass it in the agent's tools list, with no key.

*Tool in praisonai-tools*

`keenable_search` gives PraisonAI agents Keenable web search. It ships in [praisonai-tools](https://github.com/MervinPraison/PraisonAI-Tools), the official tools package for PraisonAI, and runs without an API key.

→ [praisonai-tools on PyPI](https://pypi.org/project/praisonai-tools/)

## Install

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install "praisonai-tools>=0.2.45" praisonaiagents
```

## Give it to an agent

`keenable_search` is a plain function, so pass it in the agent's `tools` list:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from praisonaiagents import Agent
from praisonai_tools import keenable_search

agent = Agent(
    instructions="You are a research assistant. Cite the pages you use.",
    tools=[keenable_search],
)

agent.start("What changed in the latest Python release?")
```

Each result is a dict with `title`, `url` and `snippet`, a short excerpt of the page text. The agent picks `max_results` itself (5 by default, up to 50).

## Call it directly

To search outside an agent, use the tool class:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from praisonai_tools import KeenableSearchTool

results = KeenableSearchTool().search("vector database benchmarks", max_results=5)
for r in results:
    print(r["title"], r["url"])
```

If a search fails, the tool returns a single `{"error": "..."}` item instead of raising an exception, so an agent can read the error and continue.

> [!NOTE]
>
> Without a key, calls run on the shared public tier at [lower rate limits](/rate-limits). Set `KEENABLE_API_KEY`, or pass `KeenableSearchTool(api_key=...)`, to use your organization's limits and remove the hourly cap.

## Related pages

> [card] [Scalekit](/integrations/scalekit)
>
> Keenable MCP as a built-in connector in Scalekit AgentKit: each of your users signs in to Keenable once, and your agent calls search and fetch through Scalekit.

> [card] [OctoTools](/integrations/octotools)
>
> Give OctoTools solvers web search with Keenable_Search_Tool, a tool card in the OctoTools toolbox, with site and date filters and no API key.

> [card] [Spider](/integrations/spider)
>
> Search the web from the Spider Rust crawler with KeenableProvider, behind the search_keenable feature. Works without an API key.

> [card] [Overview](/sdks)
>
> Install the official Keenable SDK for Python, TypeScript, Go or Rust with one command, search with no key, then add fetch, tool calling and Monitors.


---

# Qwen Audio Agent web search with Keenable
Source: https://docs.keenable.ai/integrations/qwen-audio-agent

Give Qwen Audio Agent's voice assistant Keenable web search with QWEN_AUDIO_WEB_SEARCH_PROVIDER=keenable. No key needed, in release 2.1.0 and later.

*Search provider in Qwen Audio Agent*

Keenable is a built-in web search provider in [Qwen Audio Agent](https://github.com/QwenAudio/qwen-audio-agent), the realtime voice assistant. When you ask it to search for something, the assistant's `web_search` tool queries Keenable, and the titles, snippets and links enter the voice model's context as sources. It works without an API key.

→ [Web search in Qwen Audio Agent's docs](https://github.com/QwenAudio/qwen-audio-agent/blob/main/docs/guides/web-search.md)

## Install

The Keenable preset is in Qwen Audio Agent 2.1.0 and later. Install or update it from npm. It needs Node.js 22.22.2 or later, or 24.15.0 or later:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install -g qwen-audio-agent
```

## Select Keenable

Open your configuration:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
qwenaudio config
```

Add the provider next to your voice model key:

```dotenv theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
QWEN_AUDIO_WEB_SEARCH_PROVIDER=keenable
# KEENABLE_API_KEY=your-key
```

Restart the Gateway (`qwenaudio`), then open the TUI with `qwenaudio tui` or the browser UI with `qwenaudio webui`. Ask "Search for today's weather in Hangzhou" and the answer comes back with source links underneath.

## How the preset works

The preset connects to the Keenable MCP server at `https://api.keenable.ai/mcp` and calls its `search_web_pages` tool. It always uses that endpoint and tool, and ignores the `QWEN_AUDIO_WEB_SEARCH_MCP_*` settings, which are for custom MCP search services.

| `QWEN_AUDIO_WEB_SEARCH_PROVIDER` | What it does |
| - | - |
| `so360` (default) | A key-free adapter that parses one public results page. Qwen Audio Agent's docs call it experimental. |
| `keenable` | The Keenable MCP preset. No account or key. |
| `bailian` | Model Studio's Web Search MCP, with `DASHSCOPE_API_KEY`. |
| `bing`, `mcp` | Bing, or your own MCP search service. |
| `none` | Turns off search. Page fetching stays on. |

`KEENABLE_API_KEY` is optional. With a key, calls use your organization's limits and are billed to its [monthly allowance, then its balance](/credits).

> [!NOTE]
>
> Without a key, searches run on the shared public tier at [lower rate limits](/rate-limits). Uncomment `KEENABLE_API_KEY` in your configuration to use your organization's limits. See [API keys](/api-keys) and the [MCP server reference](/mcp-server).

## Related pages

> [card] [Pipecat](/integrations/pipecat)
>
> KeenableWebSearch gives Pipecat voice agents web search and page fetch as function-call tools, tuned for spoken conversation. In Pipecat 1.8.0 and later.

> [card] [Tavus](/integrations/tavus)
>
> Give a Tavus PAL live web search with one API tool that calls Keenable, so it can answer questions about current events mid-conversation.

> [card] [Search quickstart](/products/search)
>
> Give your agent ranked web pages with excerpts ready to cite. Try it with no API key. Code, cost per mode, filters by site, date and domain, and gotchas.


---

# Qwen-MM-Plugins search with Keenable
Source: https://docs.keenable.ai/integrations/qwen-mm-plugins

Use Keenable for web_search and web_extractor in the Qwen-MM-Plugins search plugin with QWEN_MM_SEARCH_BACKEND=keenable. Works without an API key.

*Search backend in Qwen-MM-Plugins*

Keenable is a text search backend in the `search` plugin of [Qwen-MM-Plugins](https://github.com/QwenLM/Qwen-MM-Plugins), Qwen's multimodal plugins for coding agents such as Claude Code, Codex and Qwen Code. Pin it and the plugin's `web_search` and `web_extractor` tools call Keenable. Pinned, it works without an API key.

→ [Search selection in Qwen-MM-Plugins' configuration docs](https://github.com/QwenLM/Qwen-MM-Plugins/blob/main/docs/en/configuration.md#search-selection)

## Install

The Keenable backend is on Qwen-MM-Plugins' `main` branch. The latest search release, `qwen-mm-plugins-search-v1.2.0`, came out before it, so install the search plugin from a checkout. `install.sh local` installs the current checkout:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
git clone https://github.com/QwenLM/Qwen-MM-Plugins.git
cd Qwen-MM-Plugins
bash install.sh local --plugin core --plugin search --harness claude
```

Use `--harness codex` or `--harness qwen-code` for the other agents. Once a search release includes Keenable, `bash install.sh install` works too.

## Pin Keenable

Write the setting to the shared config file, `~/.qwen-mm-plugins/config`:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
bash install.sh configure QWEN_MM_SEARCH_BACKEND=keenable
```

Every Qwen-MM-Plugins component reads that file on its next operation. Ask your agent a question that needs the web: its `web_search` calls now go to Keenable.

## Settings

| Setting | Default | What it does |
| - | - | - |
| `QWEN_MM_SEARCH_BACKEND` | `auto` | `keenable` pins Keenable. `auto` picks the first configured key in this order: Serper, Tavily, Exa, Serply, Keenable. |
| `KEENABLE_API_KEY` | unset | Optional. Raises the keyless rate limits. In `auto` mode, Keenable is picked only when it is the only key set. |

`image_search` doesn't use Keenable: it always uses Serper Lens and needs `SERPER_API_KEY`. A process environment variable overrides the same key in the config file.

> [!NOTE]
>
> Without a key, searches run on the shared public tier at [lower rate limits](/rate-limits). Run `bash install.sh configure KEENABLE_API_KEY="$KEENABLE_API_KEY"` to use your organization's limits. See [API keys](/api-keys).

## Related pages

> [card] [de-anthropocentric research engine](/integrations/de-anthropocentric-research-engine)
>
> Keenable is one of the MCP servers the de-anthropocentric research engine recommends for web retrieval, with no install and no key.

> [card] [hyperresearch](/integrations/hyperresearch)
>
> Use Keenable as the web provider in hyperresearch, the deep-research pipeline, for search and page fetch. No key or extra install, 0.13.1 and later.

> [card] [GPT Researcher](/integrations/gpt-researcher)
>
> Give GPT Researcher keyless web search with the gpt-researcher-keenable retriever plugin. Install it and set RETRIEVER=keenable, with no code changes.

> [card] [Search quickstart](/products/search)
>
> Give your agent ranked web pages with excerpts ready to cite. Try it with no API key. Code, cost per mode, filters by site, date and domain, and gotchas.


---

# RAGFlow web search tool
Source: https://docs.keenable.ai/integrations/ragflow

Give RAGFlow agents web search with the Keenable tool built into RAGFlow's visual agent builder. Works without an API key.

*Agent tool*

Give your RAGFlow agents web search with the **Keenable** tool in the visual agent builder. The tool is built into RAGFlow, so there's nothing to install, and it runs without an API key.

→ [The Keenable tool in RAGFlow's docs](https://github.com/infiniflow/ragflow/blob/main/docs/guides/agent/agent_workflow/tool_components.md#keenable) · [the change on GitHub](https://github.com/infiniflow/ragflow/pull/16233)

## Versions

| RAGFlow release | What you get |
| - | - |
| v0.26.2 and later | The **Keenable** tool in the agent builder |
| v0.27.0 and later | Retrieval chunks carry each result's page text, not only the title and URL |
| v1.0.0 and later | The tool runs in RAGFlow's Go backend instead of the Python one. Each result's text is capped at 10,000 characters, and error messages changed (see [Troubleshooting](#troubleshooting)) |

Use v0.27.0 or later. In earlier releases, each Keenable result reached the agent with an empty content field.

## Add the tool to a workflow

**1. Open an agent**

In RAGFlow, open an agent in the visual agent builder, or create one.

**2. Add Keenable**

Add **Keenable** as a tool on an Agent component, or as its own component on the canvas.

**3. Fill in the form**

Leave **API Key** empty for the keyless tier. Set the fields below, then save the agent.

| Field | Default | What it does |
| - | - | - |
| Query | `{sys.query}` | The search keywords. The default passes the user's message. |
| Site | Empty | Keep results from one domain, such as `github.com`. The model can also set it per call. |
| API Key | Empty | Optional in `pro` mode. Required in `realtime` mode. |
| Search mode | `pro` | `pro` or `realtime`. The tool refuses `realtime` without an API key. |
| Top N | `10` | The most results the tool keeps from each search. |

The tool has two outputs. `formalized_content` holds the results as text for an LLM prompt, and `json` holds the raw result list. Each result in `formalized_content` looks like this:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
ID: <reference ID>
├── Title: <result title>
├── URL: <result URL>
└── Content:
<the result's snippet text>
```

From v1.0.0, the tool caps each result's text at 10,000 characters and drops results with no text. v0.27.x keeps the whole snippet.

RAGFlow removes the API key from an agent when you export its DSL, so you can share an exported agent without leaking the key.

## Check the connection

Run the request the tool sends, from the machine that hosts RAGFlow. It confirms the server can reach `api.keenable.ai` over HTTPS:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -sS -X POST "https://api.keenable.ai/v1/search/public" \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: My RAGFlow app" \
  -d '{ "query": "RAGFlow agent workflow", "mode": "pro", "site": "github.com" }'
```

You get a JSON object with a `results` array. In the agent, ask a question that needs the web and open the run log. You'll see the Keenable call and the pages it returned.

## Troubleshooting

The error text depends on the release. v0.26.2 to v0.27.x run the Python tool, and v1.0.0 and later run the Go tool.

| Symptom | Message in v0.26.2 to v0.27.x | Message in v1.0.0 and later | Fix |
| - | - | - | - |
| **Search mode** is `realtime` and **API Key** is empty | `Keenable 'realtime' mode requires an API key` | `keenable: 'realtime' mode requires a configured api_key` | Set **Search mode** to `pro`, or paste a `keen_…` key. |
| The keyless tier allows 1,000 requests per hour per IP address, and you went over it | `429 Client Error: Too Many Requests` | `keenable: upstream returned 429` | Paste a key into **API Key**. See [Rate limits](/rate-limits). |
| The key is wrong or incomplete | `401 Client Error: Unauthorized` | `keenable: upstream returned 401` | Copy the key again from the [console](https://app.keenable.ai/console/api-keys). |
| The server's `KEENABLE_API_URL` is a plain `http` URL to a host other than `localhost` | `KEENABLE_API_URL must be an https:// URL with a host` | `keenable: KEENABLE_API_URL must be https://` | Unset it, or point it at an `https://` proxy. The default is `https://api.keenable.ai`. |
| Results have a title and URL but no content | None | None | RAGFlow is older than v0.27.0. Upgrade RAGFlow. |

For another RAG platform with Keenable built in, see [WeKnora](/integrations/weknora).

> [!NOTE]
>
> Paste a `keen_…` key in the tool's **API Key** field to remove the hourly request cap. If you leave the field empty, calls run on the shared keyless tier at [lower rate limits](/rate-limits). RAGFlow doesn't read `KEENABLE_API_KEY` from the environment.

## Related pages

> [card] [Replit](/integrations/replit)
>
> Give Replit Agent web search and page fetch through the Keenable MCP server: one click, then sign in to Keenable.

> [card] [n8n](/integrations/n8n)
>
> Search the web and fetch pages in n8n workflows and AI Agent tools with the Keenable community node. Works without an API key.

> [card] [Tines](/integrations/tines)
>
> Call Keenable web search and page fetch from Tines stories with the HTTP Request action, with no key to start.

> [card] [Fetch (POST)](/api-reference/fetch-post)
>
> Read up to 20 web pages in one call with POST /v1/fetch: markdown, an answer to a prompt, typed JSON, links and images for each URL.


---

# Rakazo web search provider
Source: https://docs.keenable.ai/integrations/rakazo

Keenable as a built-in web provider in Rakazo, the open source self-hosted AI agent. Serves web_search and web_fetch, no key needed.

*Built-in web provider*

Give your [Rakazo](https://rakazo.com) bots web search and page reading with Keenable, a built-in web provider that needs no key. Rakazo is an open source AI agent for persistent teammates that you can self-host. Keenable serves both of Rakazo's built-in web tools: `web_search` returns titles, URLs and snippets, and `web_fetch` returns a page as readable text.

→ [View the change on GitHub](https://github.com/elie222/rakazo/pull/1522)

## Install

### No separate install

Keenable ships with Rakazo v0.3.3 and later. There is no Keenable package to install.

### Select Keenable

Rakazo's default web provider is keyless HTTP search (DuckDuckGo HTML) with local Readability extraction. To switch to Keenable, set these in the deployment's `.env`:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
WEB_PROVIDER=keenable
# Optional; omit to run keyless.
KEENABLE_API_KEY=keen_...
```

Restart both the API and the worker, because each one builds its own web provider.

If you don't set a key, requests are anonymous and Keenable limits them per IP address. If `KEENABLE_API_KEY` is set on both the API and the worker, Rakazo sends it to Keenable and the per-IP limit no longer applies. To go back to the default, set `WEB_PROVIDER=keyless-http` or remove the line.

### Use it

Ask a bot something that needs the web. The thread shows `Searching the web: ...` while `web_search` runs and `Reading page: ...` while `web_fetch` reads a page.

## How it works

* `web_search` calls Keenable's `search_web_pages` tool on the hosted MCP server at `https://api.keenable.ai/mcp`. It returns 5 results by default and up to 10.
* `web_fetch` calls `fetch_page_content` on the same server. It returns 8,000 characters by default, up to 50,000 when the bot asks for more, and marks longer pages as truncated. Rakazo checks that the URL points to a public address before the request leaves your deployment.
* Keenable receives search queries and the page URLs a bot asks to read, plus an `X-Keenable-Title: rakazo` header that names the app. Rakazo sends no user, bot or conversation identifiers.
* Rate-limit and other provider errors go back to the bot as tool errors. Rakazo doesn't fall back to another provider.
* A bot's **Disabled tools** setting still turns either tool off.

## Related pages

> [card] [SearXNG](/integrations/searxng)
>
> Add Keenable results to a SearXNG instance with the built-in keenable engine (shortcut !keen), enabled in settings.yml.

> [card] [PipesHub](/integrations/pipeshub)
>
> Use Keenable as the web search provider for PipesHub assistants, from workspace settings or the admin API. No API key needed, in PipesHub 1.1.0 and later.

> [card] [Vellum Assistant](/integrations/vellum-assistant)
>
> Keenable as a built-in web-search provider in Vellum Assistant, alongside Brave, Perplexity, Tavily and Firecrawl.

> [card] [Search quickstart](/products/search)
>
> Give your agent ranked web pages with excerpts ready to cite. Try it with no API key. Code, cost per mode, filters by site, date and domain, and gotchas.


---

# Web search for Replit Agent over MCP
Source: https://docs.keenable.ai/integrations/replit

Give Replit Agent web search and page fetch through the Keenable MCP server: one click, then sign in to Keenable.

*MCP server*

Add Keenable to Replit once, and Replit Agent can search the web and read pages in every app and chat on your Replit account. `search_web_pages` returns live results with site and date filters, and `fetch_page_content` returns a page as clean markdown.

## Add Keenable

[Add to Replit](https://replit.com/integrations?mcp=eyJkaXNwbGF5TmFtZSI6IktlZW5hYmxlIiwiYmFzZVVybCI6Imh0dHBzOi8vYXBpLmtlZW5hYmxlLmFpL21jcC1vYXV0aCJ9)

**1. Open the install link**

Click **Add to Replit**. Replit opens its Integrations page with the Keenable server filled in.

**2. Sign in to Keenable**

Click **Test & save**, then sign in to Keenable and allow access. Replit discovers Keenable's sign-in page, so you don't paste a key.

**3. Ask Agent to use it**

Keenable now appears under **MCP Servers** with its status, and Agent loads its tools in every project. To make Agent use Keenable, name it in your request:

> Use Keenable to find this week's releases of the libraries this app depends on and list what changed.

Searches count against your current organization in Keenable, with its [rate limits](/rate-limits) and [pricing](/pricing): 100,000 free requests a month, then \$4 per 1,000.

To add the server by hand, open [replit.com/integrations](https://replit.com/integrations) and scroll to **MCP Servers for Replit Agent**. Click **+ Add MCP server**, name it **Keenable**, enter this URL and click **Test & save**:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
https://api.keenable.ai/mcp-oauth
```

### With an API key

To use a key instead of signing in, add `https://api.keenable.ai/mcp`, open **Advanced settings**, and add the header `X-API-Key` with your key (`keen_<your_key>`, from the [console](https://app.keenable.ai/console)).

> [!NOTE]
>
> If you add `https://api.keenable.ai/mcp` with no key, it runs on the shared public tier. Replit Agent calls MCP servers from Replit's cloud, so it shares that tier's per-IP hourly limit with other Replit traffic, and the limit can run out in the middle of a task. Sign in or use a key for anything past a first try.

## Search inside the app you build

To give the app itself web search for its users, have Agent call Keenable from the app's backend with the SDK (`npm install keenable` or `pip install keenable`). The MCP server above only gives Agent a tool for its own work.

Put your key in the app's **Secrets** as `KEENABLE_API_KEY` first. A published app serves all its users from one server, so without a key they would all share one per-IP hourly limit.

> Add web search to this app with the Keenable SDK (the `keenable` package). Call it from the server, read the key from the `KEENABLE_API_KEY` secret, and show each result's title, URL and snippet.

Endpoints and parameters are in the [API reference](/api-reference).

## Related pages

> [card] [Tines](/integrations/tines)
>
> Call Keenable web search and page fetch from Tines stories with the HTTP Request action, with no key to start.

> [card] [RAGFlow](/integrations/ragflow)
>
> Give RAGFlow agents web search with the Keenable tool built into RAGFlow's visual agent builder. Works without an API key.

> [card] [Convex](/integrations/convex)
>
> Add Keenable search and fetch to a Convex app with the @keenable/convex component, with or without an API key.

> [card] [Connect your agent (MCP)](/mcp-server)
>
> Connect the Keenable MCP server to Claude Code, Cursor, Codex and other clients for web search and fetch with no key. Sign in for higher limits and Monitors.


---

# Keenable search in RL and eval environments
Source: https://docs.keenable.ai/integrations/rl-eval-environments

Use Keenable as the search backend in SkillOpt OfficeQA rollouts and Halo GRPO search environments: one config value, opt-in, never a default.

*Search backend in training and evaluation environments*

Two research frameworks can send their environment's web searches to Keenable: [SkillOpt](https://github.com/microsoft/SkillOpt) from Microsoft, for OfficeQA rollouts, and [Halo](https://github.com/whitecircle/halo) from White Circle, for async-GRPO search environments. In both, Keenable is opt-in. You select it with one config value, and the default backend doesn't change.

| Framework | Setting | Key | Where it is |
| - | - | - | - |
| SkillOpt | `env.search_mode=keenable` | Optional | `main` branch, after release 0.2.0 |
| Halo | `search_backend: keenable` | Required | `main` branch, after release 1.2.0 |

Both run from a checkout of the repository's `main` branch. To keep a training run off the live web, or to read pages as of a fixed date, see [RL training runs](/guides/rl-training).

## SkillOpt OfficeQA

SkillOpt trains an agent's skill document against benchmarks. In OfficeQA, `env.search_mode` decides how a rollout gathers evidence. The default, `offline`, searches only the local document corpus. Set it to `keenable` on the command line:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
python scripts/train.py \
  --config configs/officeqa/default.yaml \
  --cfg-options env.search_mode=keenable \
  --out_root outputs/officeqa_keenable
```

Each round sends each query from the model's `<search_queries>` to Keenable, one `POST` per query. A request carries the query text, `max_results`, an `X-Keenable-Title: SkillOpt` header and, only if you set `KEENABLE_API_KEY`, your key in `X-API-Key`. SkillOpt doesn't send the task question or the OfficeQA corpus. A generated query is model output, though, so it can repeat text from them.

| Setting | Default | What it does |
| - | - | - |
| `env.search_mode` | `offline` | `keenable` selects Keenable. It needs the `openai_chat` or `qwen_chat` backend, and no extra package. |
| `env.search_max_num_results` | `4` | Keenable results per query. |
| `env.max_queries_per_turn` | `4` | Queries per round, so a round can carry up to 16 results with the defaults. |
| `env.search_timeout_seconds` | `20` | Deadline for all queries of one round. |
| `KEENABLE_API_KEY` | unset | Optional. Without it, requests go to the keyless `/v1/search/public`. |

Keenable doesn't need the local OfficeQA corpus. Rate-limit and other service errors fail the rollout with a search diagnostic: SkillOpt never falls back to another provider. SkillOpt's docs note that scores with Keenable aren't directly comparable to the paper's Google-backed search setting.

## Halo search environments

In Halo, the `qa_search` environment (and `exam_qa` with `open_book`) gives the policy a web search tool. Set the backend in the environment's config:

```yaml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
environment_type: qa_search
max_turns: 10
environment_kwargs:
  search_backend: keenable
```

Export your key in the training environment:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export KEENABLE_API_KEY="your-keenable-api-key"
```

Halo calls `POST https://api.keenable.ai/v1/search` with your key in `X-API-Key`. Each result's `snippet` is collapsed to one line and cut to 500 characters, because Keenable's snippet is page text where other backends return a sentence or two.

| `search_backend` | What happens |
| - | - |
| unset (auto) | The first backend with a key, in this order: Serper, Brave, Tavily, Keenable, then keyless DuckDuckGo. |
| `keenable` | Uses Keenable. Needs `KEENABLE_API_KEY`. |
| `duckduckgo` | The keyless default when no key is set. |

> [!WARNING]
>
> Halo's Keenable backend calls only the keyed endpoint. Without `KEENABLE_API_KEY`, every search returns `401` with the error code `missing_api_key`. Create a key in the [console](https://app.keenable.ai/console). See [API keys](/api-keys).

> [!NOTE]
>
> SkillOpt without a key runs on the shared public tier at [lower rate limits](/rate-limits), which a long training run can reach. Set `KEENABLE_API_KEY` for sustained runs.

## Related pages

> [card] [AgentField](/integrations/agentfield)
>
> Run AgentField's deep research example on Keenable web search with SEARCH_PROVIDER=keenable. No account or API key needed.

> [card] [ToolUniverse](/integrations/tooluniverse)
>
> Select Keenable as the backend of ToolUniverse's web_search tool with backend="keenable", in ToolUniverse 1.5.9 and later. No API key required.

> [card] [npcpy](/integrations/npcpy)
>
> Search the web from npcpy with the keenable provider for search_web, or call search_keenable directly. No API key needed, in npcpy 2.1.28 and later.

> [card] [Overview](/sdks)
>
> Install the official Keenable SDK for Python, TypeScript, Go or Rust with one command, search with no key, then add fetch, tool calling and Monitors.


---

# Scalekit AgentKit web search connector
Source: https://docs.keenable.ai/integrations/scalekit

Keenable MCP as a built-in connector in Scalekit AgentKit: each of your users signs in to Keenable once, and your agent calls search and fetch through Scalekit.

*Connector in Scalekit AgentKit*

Let each of your users connect their own Keenable account to your agent through [Scalekit AgentKit](https://www.scalekit.com). Its **Keenable MCP** connector (`keenablemcp`) routes your agent's tool calls to Keenable's MCP server. Each user signs in to Keenable once, and Scalekit stores and refreshes their tokens, so your agent never handles a Keenable key.

→ [Keenable MCP connector in the Scalekit docs](https://docs.scalekit.com/agentkit/connectors/keenablemcp/)

## Tools

| Tool | What it does |
| - | - |
| `keenablemcp_search_web_pages` | Ranked web results with each page's text, optionally limited to one site or a publication date range. |
| `keenablemcp_fetch_page_content` | Any URL as clean markdown. |

## Set it up

**1. Create the connection**

In the Scalekit dashboard, open **AgentKit → Connections** and add **Keenable MCP**. Follow the [connector guide](https://docs.scalekit.com/agentkit/connectors/keenablemcp/) for the connection settings.

**2. Let a user sign in**

Generate an authorization link for the user and send them to it. They sign in to Keenable and allow access.

**3. Call the tools**

Call a tool for that user from your agent. This example runs a search:

```typescript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { ScalekitClient } from '@scalekit-sdk/node'

const scalekit = new ScalekitClient(
  process.env.SCALEKIT_ENVIRONMENT_URL!,
  process.env.SCALEKIT_CLIENT_ID!,
  process.env.SCALEKIT_CLIENT_SECRET!,
)

const result = await scalekit.actions.executeTool({
  connector: 'keenablemcp',
  identifier: 'user_123',
  toolName: 'keenablemcp_search_web_pages',
  toolInput: { query: 'latest Model Context Protocol release' },
})
```

Searches run on each user's own Keenable account. They count against that user's organization's [rate limits](/rate-limits) and [pricing](/pricing): 100,000 free requests a month, then \$4 per 1,000.

Scalekit's Python SDK works the same way. See the connector guide.

## Related pages

> [card] [Spider](/integrations/spider)
>
> Search the web from the Spider Rust crawler with KeenableProvider, behind the search_keenable feature. Works without an API key.

> [card] [PraisonAI](/integrations/praisonai)
>
> Give PraisonAI agents web search with keenable_search, a tool in the official praisonai-tools package. Pass it in the agent's tools list, with no key.

> [card] [ToolUniverse](/integrations/tooluniverse)
>
> Select Keenable as the backend of ToolUniverse's web_search tool with backend="keenable", in ToolUniverse 1.5.9 and later. No API key required.

> [card] [Tool calling](/tool-calling)
>
> Give an LLM web search and page fetch as tools. Pass the SDK's TOOLS to any OpenAI-compatible chat completions client and run each call with run_tool_call.


---

# Keenable engine for SearXNG
Source: https://docs.keenable.ai/integrations/searxng

Add Keenable results to a SearXNG instance with the built-in keenable engine (shortcut !keen), enabled in settings.yml.

*Search engine*

Add Keenable results to your SearXNG instance with the built-in `keenable` engine, then search with the `!keen` shortcut.

→ [View the change on GitHub](https://github.com/searxng/searxng/pull/6412)

## Install

### No separate install

Keenable ships as a core SearXNG engine (`searx/engines/keenable.py`), so there is no package to install. SearXNG is a rolling release, and every build since July 30, 2026 includes the engine.

### Enable it in settings.yml

SearXNG registers every new engine as `disabled: true` and `inactive: true`, so the instance operator turns it on in `settings.yml`:

```yaml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
engines:
  - name: keenable
    engine: keenable
    shortcut: keen
    inactive: false
    disabled: false
    api_key: keen_...       # removes the hourly request cap
    # keenable_mode: pro    # search mode, defaults to pro
```

### Use it

Restart the instance, then type the `!keen` bang before a query, or select Keenable in the engine list.

> [!NOTE]
>
> Add `api_key` to the engine settings to remove the hourly request cap. If you leave it out, the engine runs on the shared public tier at [lower rate limits](/rate-limits). On a multi-user instance, everyone behind the instance's egress address shares that limit.

## Related pages

> [card] [Vellum Assistant](/integrations/vellum-assistant)
>
> Keenable as a built-in web-search provider in Vellum Assistant, alongside Brave, Perplexity, Tavily and Firecrawl.

> [card] [Rakazo](/integrations/rakazo)
>
> Keenable as a built-in web provider in Rakazo, the open source self-hosted AI agent. Serves web_search and web_fetch, no key needed.

> [card] [web-search-plus (Hermes)](/integrations/web-search-plus)
>
> Add Keenable web search and page extraction to the Hermes agent with web-search-plus, a community plugin. Install it and pin Keenable as the default.

> [card] [Fetch quickstart](/products/fetch)
>
> Turn any URL into clean markdown your model can read, or get only the part a prompt asks for. Try it with no API key. Code, cost per call and gotchas.


---

# Spider web search provider for Rust
Source: https://docs.keenable.ai/integrations/spider

Search the web from the Spider Rust crawler with KeenableProvider, behind the search_keenable feature. Works without an API key.

*Search provider in Spider*

`KeenableProvider` adds Keenable web search to [Spider](https://github.com/spider-rs/spider), the Rust web crawler. It implements Spider's `SearchProvider` trait next to the Serper, Brave, Bing and Tavily providers, so you can find URLs with Keenable and hand them to Spider to crawl. It works without an API key.

→ [KeenableProvider in the Spider repository](https://github.com/spider-rs/spider/blob/main/spider/src/features/search_providers/keenable.rs)

## Install

The provider was merged into Spider's main branch on 2026-11-05, behind the `search_keenable` Cargo feature. Spider 2.53.9, the latest release on crates.io, does not include it yet, so depend on the Git repository:

```toml Cargo.toml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
[dependencies]
spider = { git = "https://github.com/spider-rs/spider", rev = "774412f", features = ["search_keenable"] }
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }
```

`rev` pins the commit that added the provider, so the build doesn't move with `main`. Once a later Spider release includes it, replace `git` and `rev` with that version number.

## Search the web

Create the provider and call `search` with a query and `SearchOptions`:

```rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use spider::features::search::{SearchOptions, SearchProvider};
use spider::features::search_providers::KeenableProvider;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let provider = KeenableProvider::new(); // no API key required
    let options = SearchOptions::new().with_limit(5);
    let results = provider.search("rust async runtime comparison", &options, None).await?;

    for result in &results.results {
        println!("{}. {} {}", result.position, result.title, result.url);
    }
    Ok(())
}
```

The program prints one numbered line per result. Each `SearchResult` has `title`, `url`, `position` (from 1) and `snippet`. Results without a URL are skipped. `results.metadata` holds Keenable's full JSON response. The third argument of `search` takes an existing `reqwest::Client`. With `None`, the provider builds one with a 30-second timeout.

## Constructors and options

| Item | What it does |
| - | - |
| `KeenableProvider::new()` | Keyless. Sends searches to `https://api.keenable.ai/v1/search/public`. |
| `KeenableProvider::with_api_key(key)` | Sends searches to `/v1/search` with your key in `X-API-Key`. An empty key falls back to the keyless endpoint. |
| `.with_api_url(url)` | Sends searches to a URL you choose, such as your own gateway. |
| `SearchOptions::with_limit(n)` | Sent as `max_results`. Keenable accepts 1 to 50. |

The other `SearchOptions` fields (`country`, `language`, `site_filter`, `exclude_domains`, `time_range`, `include_keywords`) are not sent to Keenable. The provider reads only `limit`.

Each `snippet` is Keenable's `description` when it is set, otherwise the first 1,000 characters of Keenable's `snippet`. An HTTP `401` or `403` returns `SearchError::AuthenticationFailed`, and `429` returns `SearchError::RateLimited`. See [Errors](/errors).

> [!NOTE]
>
> Without a key, searches run on the shared public tier at [lower rate limits](/rate-limits). Use `KeenableProvider::with_api_key(...)` to use your organization's limits and remove the hourly cap. See [API keys](/api-keys).

## Related pages

> [card] [ToolUniverse](/integrations/tooluniverse)
>
> Select Keenable as the backend of ToolUniverse's web_search tool with backend="keenable", in ToolUniverse 1.5.9 and later. No API key required.

> [card] [Scalekit](/integrations/scalekit)
>
> Keenable MCP as a built-in connector in Scalekit AgentKit: each of your users signs in to Keenable once, and your agent calls search and fetch through Scalekit.

> [card] [RL and eval environments](/integrations/rl-eval-environments)
>
> Use Keenable as the search backend in SkillOpt OfficeQA rollouts and Halo GRPO search environments: one config value, opt-in, never a default.

> [card] [Overview](/sdks)
>
> Install the official Keenable SDK for Python, TypeScript, Go or Rust with one command, search with no key, then add fetch, tool calling and Monitors.


---

# Live web search for Tavus PALs
Source: https://docs.keenable.ai/integrations/tavus

Give a Tavus PAL live web search with one API tool that calls Keenable, so it can answer questions about current events mid-conversation.

*API tool*

A Tavus [API tool](https://docs.tavus.io/sections/conversational-video-interface/pal/llm-tool) lets a PAL call Keenable while it talks. The PAL says a short line such as "let me check", searches the web and answers from the results in the same turn. You don't need any code, and you don't need a key to try it.

## Create the tool

In the [PAL Maker](https://maker.tavus.io), open **Connectors & Tools**, choose **New Tool → API tool**, and paste this into the JSON editor:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "name": "search_web",
  "description": "Search the web for current information: news, prices, people, companies, documentation, anything recent or outside your training data. Use it whenever the user asks about something you are not sure is up to date.",
  "parameters": {
    "type": "object",
    "properties": {
      "query": {
        "type": "string",
        "description": "What to search for, in plain words"
      }
    },
    "required": ["query"]
  },
  "origin": "llm",
  "on_call": "generate_filler",
  "on_resolve": "generate_response",
  "delivery": {
    "api": {
      "url": "https://api.keenable.ai/v1/search/public",
      "method": "POST",
      "headers": {
        "X-Keenable-Title": "Tavus"
      },
      "body_template": {
        "query": "{query}",
        "max_results": 5
      },
      "timeout": 10
    }
  }
}
```

* `on_call: generate_filler` has the PAL say a short line while the search runs. `on_resolve: generate_response` has it answer in its own words from the results.
* Without a key, the `X-Keenable-Title` header is required. Set it to your app's name.
* `body_template` sends only `query` and `max_results`. Without it, Tavus also sends the filler line it adds to the arguments.
* Five results are enough for a spoken answer. More results give the model more text to read and make the reply slower.

The same tool can be created with [`POST /v2/tools`](https://docs.tavus.io/api-reference/tools/create-tool).

## Attach it to a PAL

Add the tool to your PAL in the PAL Maker, or with the API:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://tavusapi.com/v2/pals/$PAL_ID/tools \
  -H "x-api-key: $TAVUS_API_KEY" -H "Content-Type: application/json" \
  -d '{"tool_ids": ["<tool_id>"]}'
```

If the PAL also has Tavus's built-in **Web Search** capability (`internet_search`), turn it off, so the PAL uses one search instead of two:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X DELETE https://tavusapi.com/v2/pals/$PAL_ID/skills/internet_search \
  -H "x-api-key: $TAVUS_API_KEY"
```

Changes apply from the PAL's next conversation. To check, ask about something from this week.

## Use an API key

Tavus calls Keenable from its own servers, so without a key every Tavus customer shares the same per-IP limit on the public endpoint. Use a key for anything beyond a demo:

1. Create a key in the [Keenable console](https://app.keenable.ai/console).
2. In the tool, drop `/public` from the URL, remove the `X-Keenable-Title` header, and add `auth`:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
"delivery": {
  "api": {
    "url": "https://api.keenable.ai/v1/search",
    "method": "POST",
    "auth": {
      "type": "api_key",
      "location": "header",
      "name": "X-API-Key",
      "value": "<your Keenable key>"
    },
    "body_template": {
      "query": "{query}",
      "max_results": 5
    },
    "timeout": 10
  }
}
```

Tavus stores the key with the tool and shows it masked afterwards. Once you add the key, don't share or commit this JSON. If a key leaks, revoke it in the [console](https://app.keenable.ai/console) and create a new one.

Keyed calls are billed to your organization: 100,000 free requests a month, then \$4 per 1,000. See [Pricing](/pricing). [Rate limits](/rate-limits) lists the limits for both tiers.

## Or connect the MCP server

Tavus [MCP connectors](https://docs.tavus.io/sections/conversational-video-interface/pal/mcp-connectors) also accept the [Keenable MCP server](/mcp-server), which adds page fetch to search. Register `https://api.keenable.ai/mcp-public` with auth `none`, or `https://api.keenable.ai/mcp` with auth `api_key` (header `X-API-Key`), and add the connector to `layers.mcp.connectors` on the PAL. A connector runs as a background task: the PAL acknowledges the request and reports the result when it lands. For an answer in the same turn, use the API tool above.

## Related pages

> [card] [Pipecat](/integrations/pipecat)
>
> KeenableWebSearch gives Pipecat voice agents web search and page fetch as function-call tools, tuned for spoken conversation. In Pipecat 1.8.0 and later.

> [card] [Search quickstart](/products/search)
>
> Give your agent ranked web pages with excerpts ready to cite. Try it with no API key. Code, cost per mode, filters by site, date and domain, and gotchas.

> [card] [Search](/api-reference/search)
>
> Search the web with POST /v1/search: ranked results with titles, URLs and snippets, filtered by site, excluded domains, publish date or index date.

> [card] [Qwen Audio Agent](/integrations/qwen-audio-agent)
>
> Give Qwen Audio Agent's voice assistant Keenable web search with QWEN_AUDIO_WEB_SEARCH_PROVIDER=keenable. No key needed, in release 2.1.0 and later.


---

# tgpt terminal web search
Source: https://docs.keenable.ai/integrations/tgpt

Use Keenable as the web search provider in tgpt, the terminal AI chat, with SEARCH_PROVIDER=keenable. No API key needed, in tgpt 2.16.0 and later.

*Search provider in tgpt*

Keenable answers the web searches in [tgpt](https://github.com/aandrew-me/tgpt), the AI chat for the terminal, when you select it as the search provider. It works without an API key and needs neither a search engine ID nor the `is-fast` page extractor: each result comes with a long page excerpt, which tgpt passes to the model as is.

→ [Keenable in tgpt's search setup guide](https://github.com/aandrew-me/tgpt/blob/main/SEARCH_SETUP.md)

## Install

Keenable is a search provider in tgpt 2.16.0 and later. Install or update tgpt with Homebrew, or with Go:

> [tab] Homebrew
>
> ```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
> brew install tgpt
> ```

> [tab] Go
>
> ```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
> go install github.com/aandrew-me/tgpt/v2@latest
> ```

Run `tgpt -v` to check the version. tgpt's README lists the other install paths, including an install script, Scoop and Chocolatey.

## Search from find mode

Select Keenable, then ask a question in find mode (`-f`):

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export SEARCH_PROVIDER="keenable"
tgpt -f "latest Go release notes"
```

tgpt searches with Keenable, gives the results to the model and prints its answer. To use Keenable for one command only, pass the flag instead of the variable:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
tgpt -f --search-provider keenable "latest Go release notes"
```

`-if` starts interactive find mode with the same provider. Add `-vb` to see each request: tgpt prints a `Calling Keenable:` line with the endpoint and the query it sent.

## Use it as a tool

Keenable is also a built-in tool, `web_search_keenable`, for models that call tools. Enable it with `-t`:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
tgpt -t web_search_keenable "What did the Go team announce this week?"
```

The model decides when to call `web_search_keenable` and passes it a `query`.

## Settings

| Setting | Where | What it does |
| - | - | - |
| `SEARCH_PROVIDER=keenable` | Environment | Selects Keenable for find mode. |
| `--search-provider keenable` | Flag | Same, for one command. The flag wins over the variable. |
| `KEENABLE_API_KEY` | Environment | Optional. If set, tgpt calls `/v1/search` with your key instead of the keyless `/v1/search/public`. |
| `-t web_search_keenable` | Flag | Registers Keenable as a tool the model can call. |

> [!NOTE]
>
> Without `KEENABLE_API_KEY`, searches run on the shared public tier at [lower rate limits](/rate-limits). Export `KEENABLE_API_KEY` to use your organization's limits and remove the hourly cap. See [API keys](/api-keys).

## Related pages

> [card] [AnythingLLM](/integrations/anythingllm)
>
> Turn on Keenable, the built-in web search provider for AnythingLLM agents since v1.16.2. Pick it under Agent Skills and leave the API key empty.

> [card] [LibreChat](/integrations/librechat)
>
> Turn on LibreChat web search with no signup. Keenable is built in as both search provider and content scraper, the only keyless option for either.

> [card] [ChatGPT](/integrations/chatgpt)
>
> Install Keenable from OpenAI's Plugins Directory to give ChatGPT web search and page fetch, and keep ChatGPT's own web search from competing with it.

> [card] [Connect your agent (MCP)](/mcp-server)
>
> Connect the Keenable MCP server to Claude Code, Cursor, Codex and other clients for web search and fetch with no key. Sign in for higher limits and Monitors.


---

# Web search in Tines stories
Source: https://docs.keenable.ai/integrations/tines

Call Keenable web search and page fetch from Tines stories with the HTTP Request action, with no key to start.

*HTTP Request action*

Point a Tines [HTTP Request action](https://www.tines.com/docs/actions/types/http-request/) at Keenable, and your story can search the web for an alert, an indicator or a vendor, read a page as markdown, and pass the result to the next action. There's nothing to install, and you don't need a key or credential to start.

## Search the web

Add an **HTTP Request** action and paste this configuration. If you don't send a key, the `X-Keenable-Title` header is required. Set it to your app's name.

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "url": "https://api.keenable.ai/v1/search/public",
  "method": "post",
  "content_type": "json",
  "headers": {
    "X-Keenable-Title": "Tines"
  },
  "payload": {
    "query": "<<receive_event.body.query>>",
    "max_results": 5
  }
}
```

Replace `<<receive_event.body.query>>` with a field from an upstream action. The action emits the results in `body.results`, each with `title`, `url`, `snippet` (text from the page) and, when known, `published_at`. Read `snippet`, because `description` comes back empty.

To keep a search to one site and a time window, add `site` and a date filter to `payload`:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
"payload": {
  "query": "phishing campaign targeting Microsoft 365",
  "site": "bleepingcomputer.com",
  "published_after": "30d",
  "max_results": 5
}
```

Date filters accept `YYYY-MM-DD`, a timestamp or a relative window such as `7d` ([date filters](/api-reference/search#date-and-time-filters)). Each result carries a few thousand characters of page text. To keep events smaller, set `snippet_max_length` (180 to 10000).

## Read a page

Fetch is a POST request with a JSON body, like search:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "url": "https://api.keenable.ai/v1/fetch/public",
  "method": "post",
  "content_type": "json",
  "headers": {
    "X-Keenable-Title": "Tines"
  },
  "payload": {
    "urls": ["<<search_the_web.body.results[0].url>>"]
  }
}
```

Here `search_the_web` is the name of the search action. The page comes back as markdown in `body.results[0].content`, with `title` and `published_at` (an ISO 8601 timestamp) when known. Keenable returns its indexed copy when it has one. To fetch the page from the source every time, add `"retrieval": {"max_age_hours": 0}` to `payload` ([fetch reference](/api-reference/fetch-post)). The keyless endpoint takes up to 10 URLs per call, each counting toward the keyless limit.

## Use an API key

Keenable limits the public endpoints per IP address, and every client on that address shares the limit. For stories that run on a schedule or at volume, use a key to lift the hourly limit:

1. Create a key in the [Keenable console](https://app.keenable.ai/console).
2. In Tines, open **Credentials**, create a **Text** credential named `keenable` and paste the key.
3. Drop `/public` from the action URLs and send the key instead of the title header:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "url": "https://api.keenable.ai/v1/search",
  "method": "post",
  "content_type": "json",
  "headers": {
    "X-API-Key": "<<CREDENTIAL.keenable>>"
  },
  "payload": {
    "query": "<<receive_event.body.query>>",
    "max_results": 5
  }
}
```

The fetch action changes the same way, to `https://api.keenable.ai/v1/fetch` with the `X-API-Key` header. Keyed calls are billed to your organization: 100,000 free requests a month, then \$4 per 1,000. See [Pricing](/pricing). [Rate limits](/rate-limits) lists the limits for both tiers.

## Related pages

> [card] [Convex](/integrations/convex)
>
> Add Keenable search and fetch to a Convex app with the @keenable/convex component, with or without an API key.

> [card] [Replit](/integrations/replit)
>
> Give Replit Agent web search and page fetch through the Keenable MCP server: one click, then sign in to Keenable.

> [card] [Dify](/integrations/dify)
>
> Add web search and page fetch to Dify agents and workflows with the Keenable plugin from the Dify Marketplace. Works without an API key.

> [card] [Connect your agent (MCP)](/mcp-server)
>
> Connect the Keenable MCP server to Claude Code, Cursor, Codex and other clients for web search and fetch with no key. Sign in for higher limits and Monitors.


---

# ToolUniverse web search backend
Source: https://docs.keenable.ai/integrations/tooluniverse

Select Keenable as the backend of ToolUniverse's web_search tool with backend="keenable", in ToolUniverse 1.5.9 and later. No API key required.

*web_search backend*

ToolUniverse's `web_search` tool can send its queries to Keenable: pass `backend="keenable"` in the call. [ToolUniverse](https://github.com/mims-harvard/ToolUniverse) builds AI scientist systems from 2,700+ tools, and Keenable is one of its opt-in hosted search backends. It runs without an API key. The default `auto` chain doesn't use Keenable, so nothing changes until you select it.

→ [The Keenable backend in the ToolUniverse repository](https://github.com/mims-harvard/ToolUniverse/blob/main/src/tooluniverse/web_search_tool.py)

## Install

The Keenable backend ships in ToolUniverse 1.5.9 and later. ToolUniverse recommends installing with `uv`:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
uv venv --python 3.12 && source .venv/bin/activate
uv pip install "tooluniverse>=1.5.9"
```

## Search with Keenable

Load the web search tools, then call `web_search` with `backend` set to `"keenable"`:

```python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from tooluniverse import ToolUniverse

tu = ToolUniverse()
tu.load_tools(categories=["web_search_tools"])

result = tu.run({
    "name": "web_search",
    "arguments": {
        "query": "AlphaFold 3 protein structure prediction",
        "backend": "keenable",
        "max_results": 5,
    },
})
print(result["data"]["results"])
```

The response has `status` and a `data` object. `data["results"]` is the ranked result list, where each result has `title`, `url`, `snippet` and `rank`, and `data["backend_used"]` says which engine answered. Each snippet is Keenable's short page summary, or the first 500 characters of the page text when there is none.

`web_api_documentation_search`, the second tool in the same category, takes `backend="keenable"` too.

## Arguments

| Argument | Default | What it does |
| - | - | - |
| `query` | Required | The search query. |
| `backend` | `"auto"` | Set to `"keenable"` to search with Keenable. |
| `max_results` | `10` | Number of results, from 1 to 50. |
| `region` | `"us-en"` | Leave it at the default. With the Keenable backend, any other value returns a `status: "error"` response. |
| `safesearch` | `"moderate"` | Leave it at the default. With the Keenable backend, any other value returns a `status: "error"` response. |

If Keenable fails or returns nothing, ToolUniverse falls back to its `auto` chain, and `data["provider_errors"]` holds Keenable's error. With the Keenable backend, the query goes to `https://api.keenable.ai`, so don't send sensitive or patient-identifying information. See [Data privacy](/data-privacy).

> [!NOTE]
>
> If `KEENABLE_API_KEY` isn't set, the backend calls `/v1/search/public` on the shared public tier at [lower rate limits](/rate-limits). Set `KEENABLE_API_KEY` to use your organization's limits and remove the hourly cap. See [API keys](/api-keys).

## Related pages

> [card] [RL and eval environments](/integrations/rl-eval-environments)
>
> Use Keenable as the search backend in SkillOpt OfficeQA rollouts and Halo GRPO search environments: one config value, opt-in, never a default.

> [card] [Spider](/integrations/spider)
>
> Search the web from the Spider Rust crawler with KeenableProvider, behind the search_keenable feature. Works without an API key.

> [card] [AgentField](/integrations/agentfield)
>
> Run AgentField's deep research example on Keenable web search with SEARCH_PROVIDER=keenable. No account or API key needed.

> [card] [Tool calling](/tool-calling)
>
> Give an LLM web search and page fetch as tools. Pass the SDK's TOOLS to any OpenAI-compatible chat completions client and run each call with run_tool_call.


---

# Vellum Assistant web search provider
Source: https://docs.keenable.ai/integrations/vellum-assistant

Keenable as a built-in web-search provider in Vellum Assistant, alongside Brave, Perplexity, Tavily and Firecrawl.

*Search provider*

Give Vellum Assistant Keenable web search. Keenable is a built-in web-search provider in Vellum Assistant, alongside Brave, Perplexity, Tavily and Firecrawl.

→ [View the change on GitHub](https://github.com/vellum-ai/vellum-assistant/pull/39431)

## Install

### No separate install

The provider is part of Vellum Assistant, so there is no package to install. Use Vellum Assistant v0.11.5 or later.

### Point the web-search service at Keenable

Set the provider in `~/.vellum/workspace/config.json`. If `VELLUM_WORKSPACE_DIR` is set, edit the `config.json` in that directory instead:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "services": {
    "web-search": { "provider": "keenable" }
  }
}
```

From v0.11.6, you can also select Keenable in the web-search provider picker in **Settings**.

### Start the assistant

Export your key and start the assistant. The CLI reads `KEENABLE_API_KEY` from the environment and forwards it into self-hosted containers and VMs.

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export KEENABLE_API_KEY=keen_...
vellum wake
```

> [!NOTE]
>
> Set `KEENABLE_API_KEY` to remove the hourly request cap. If you don't set a key, calls run on the shared keyless tier, which allows 1,000 requests per hour per IP address. See [Rate limits](/rate-limits).

## Related pages

> [card] [web-search-plus (Hermes)](/integrations/web-search-plus)
>
> Add Keenable web search and page extraction to the Hermes agent with web-search-plus, a community plugin. Install it and pin Keenable as the default.

> [card] [SearXNG](/integrations/searxng)
>
> Add Keenable results to a SearXNG instance with the built-in keenable engine (shortcut !keen), enabled in settings.yml.

> [card] [WeKnora (Tencent)](/integrations/weknora)
>
> Use Keenable as a built-in web search provider in Tencent WeKnora, set up in the settings or over the API. Works without an API key.

> [card] [Integrations](/integrations)
>
> Connect Keenable web search and page fetch to Claude Code, Cursor, Codex, LangChain, the Vercel AI SDK and other agent tools. Many work without an API key.


---

# Vercel AI SDK web search tools
Source: https://docs.keenable.ai/integrations/vercel

Keyless web search and page fetch for the Vercel AI SDK (`@keenable/ai-sdk`), plus Vercel Connect to keep the API key out of environment variables.

*Vercel AI SDK tools and Vercel Connect*

Give any AI SDK call web search and page fetch, and keep your Keenable API key out of environment variables. Use these two pieces together or on their own:

* **`@keenable/ai-sdk`** gives any `generateText` or `streamText` call web search and page fetch as AI SDK tools. It works without a key, so the first snippet below runs as-is.
* **Vercel Connect** lists Keenable in its catalog. Connect keeps your API key at the team level and hands it to your code at runtime with `getToken`, so the key never sits in an environment variable.

→ [@keenable/ai-sdk on npm](https://www.npmjs.com/package/@keenable/ai-sdk) · [Keenable on Vercel Connect](https://vercel.com/connect/keenable)

## Vercel AI SDK tools

### Install

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install @keenable/ai-sdk ai zod
```

`ai` and `zod` are peer dependencies, already present in an AI SDK project. The package works with `ai` v5, v6 and v7, and with zod v3 and v4. The examples use `@ai-sdk/openai`, but any model provider works.

### Add the tools

Pass `keenableTools()` to `generateText`:

```typescript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { openai } from "@ai-sdk/openai";
import { generateText, stepCountIs } from "ai";
import { keenableTools } from "@keenable/ai-sdk";

const { text } = await generateText({
  model: openai("gpt-5.6-sol"),
  tools: keenableTools(),
  stopWhen: stepCountIs(6),
  prompt: "What changed in the latest Bun release? Cite the pages you used.",
});
```

`stopWhen` lets the model search, read the results and then answer. Without it, `generateText` stops after the first step and returns only the tool call. The model sees the tools as `keenable_search` and `keenable_fetch`. To add only one tool, import `keenableSearch` or `keenableFetch` instead of the pair.

> [!NOTE]
>
> Set `KEENABLE_API_KEY` to remove the hourly request cap. If you don't set a key, calls run on the shared keyless tier, which allows 1,000 requests per hour per IP address. See [Rate limits](/rate-limits).

Or pass the key directly: `keenableTools({ apiKey: "keen_<your_key>" })`. On Vercel, [keep the key in Vercel Connect](#keep-the-key-in-vercel-connect) instead of an environment variable.

## Keep the key in Vercel Connect

You don't need Connect, or a key, to start. A key lifts the [request limits](/rate-limits), and Connect is where a Vercel project keeps it.

### Get a key

Create an API key in the [Keenable console](https://app.keenable.ai/console).

### Create the connector

In the Vercel dashboard, open **Connect** for your project, select **Create Connector** and choose Keenable. A connector created from the project page is linked to that project. Or, from a directory linked to the project:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
vercel connect create keenable --name keenable
vercel connect attach keenable/keenable
```

The CLI asks for the connection method and the key. Choose **API key**. An API key works for both the REST API and the MCP server, and it needs no signed-in user, so backends and cron jobs can use it.

### Fetch the key at runtime

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install @vercel/connect
```

Fetch the key with `getToken` and pass it to `keenableTools`:

```typescript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { getToken } from "@vercel/connect";
import { openai } from "@ai-sdk/openai";
import { generateText, stepCountIs } from "ai";
import { keenableTools } from "@keenable/ai-sdk";

export async function answer(prompt: string) {
  const apiKey = await getToken("keenable/keenable", {
    subject: { type: "app" },
  });

  const { text } = await generateText({
    model: openai("gpt-5.6-sol"),
    tools: keenableTools({ apiKey }),
    stopWhen: stepCountIs(6),
    prompt,
  });
  return text;
}
```

`keenable/keenable` is the connector's UID: the service, then the name you gave it. On Vercel, `getToken` authenticates with the deployment's OIDC token. Locally, run `vercel env pull` first. Call `getToken` per request rather than once at startup. The SDK caches the key in process.

Without the AI SDK package, send the same value to the [REST API](/api-reference) as `X-API-Key` or `Authorization: Bearer`:

```typescript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
const res = await fetch("https://api.keenable.ai/v1/search", {
  method: "POST",
  headers: { "X-API-Key": apiKey, "Content-Type": "application/json" },
  body: JSON.stringify({ query: "latest Bun release" }),
});
```

### OAuth for MCP

The connector also offers OAuth for the [MCP server](/mcp-server). With Connect's OAuth method, each user signs in to Keenable once and Connect stores their token. Their calls then run on their own Keenable account with no key to copy, as in the [ChatGPT](/integrations/chatgpt) install. The OAuth method issues user tokens only (`subject: { type: "user", id }`), so use the API key method for anything that runs without a signed-in user.

## Billing

Connect stores the credential and nothing else. Keenable bills the calls to the organization that owns the key, at 100,000 free requests a month, then \$4 per 1,000. See [Pricing](/pricing). Vercel doesn't charge for them.

## Related pages

> [card] [Mastra](/integrations/mastra)
>
> Give Mastra agents web search and page fetch with the @keenable/mastra package: the keenable-search and keenable-fetch tools.

> [card] [OpenRouter](/integrations/openrouter)
>
> Web search and page fetch for any OpenRouter model, as tools it calls itself: from Python, the AI SDK, or the Agent SDK over MCP. No Keenable key needed.

> [card] [Agno](/integrations/agno)
>
> Give Agno agents web search and page reading with KeenableTools, a toolkit built into Agno, with no API key required.

> [card] [npcpy](/integrations/npcpy)
>
> Search the web from npcpy with the keenable provider for search_web, or call search_keenable directly. No API key needed, in npcpy 2.1.28 and later.


---

# web-search-plus provider for Hermes
Source: https://docs.keenable.ai/integrations/web-search-plus

Add Keenable web search and page extraction to the Hermes agent with web-search-plus, a community plugin. Install it and pin Keenable as the default.

*Search provider plugin*

Give your Hermes agent Keenable web search and page extraction through web-search-plus, a community plugin that adds Keenable as a provider.

→ [View the change on GitHub](https://github.com/robbyczgw-cla/hermes-web-search-plus/pull/56)

<video alt="Installing web-search-plus in Hermes, pinning Keenable as the default provider and running a first search" aria-label="Installing web-search-plus in Hermes, pinning Keenable as the default provider and running a first search" />

Install the plugin, pin Keenable as the default provider, and run a first search.

## Install

### Install and enable the plugin

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
hermes plugins install robbyczgw-cla/hermes-web-search-plus --enable
```

After the first install, restart Hermes once so the tools register.

### Pin Keenable as the default provider

Run `set-default` to send every search through Keenable. This also turns off the plugin's auto-routing. After that, both the `web_search_plus` agent tool and the standalone `search.py` (when you run it without `--provider`) use Keenable.

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
python3 ~/.hermes/plugins/web-search-plus/setup.py config set-default keenable
```

### Authenticate

Since version 5.1, the plugin reads provider keys from your Hermes profile. Store the key there:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
hermes config set KEENABLE_API_KEY keen_...
```

In the interactive Hermes CLI, run `/reload` to apply it.

> [!NOTE]
>
> Set `KEENABLE_API_KEY` to remove the hourly request cap. To run without a key, turn on the plugin's public-tier flag, which is off by default: run `hermes config set KEENABLE_ALLOW_PUBLIC 1`. Under Hermes, the plugin ignores `keenable.allow_public` in `config.json`. Without a key, searches run on the shared public tier at [lower rate limits](/rate-limits).

### Check the pin

Run `setup.py config show` and check that the default provider is `keenable`.

## Related pages

> [card] [Hermes Agent](/integrations/hermes-agent)
>
> Keenable ships inside Hermes Agent as a web backend for web_search and web_extract. There's no plugin to install, and no API key or account to create.

> [card] [WeKnora (Tencent)](/integrations/weknora)
>
> Use Keenable as a built-in web search provider in Tencent WeKnora, set up in the settings or over the API. Works without an API key.

> [card] [Vellum Assistant](/integrations/vellum-assistant)
>
> Keenable as a built-in web-search provider in Vellum Assistant, alongside Brave, Perplexity, Tavily and Firecrawl.

> [card] [Search quickstart](/products/search)
>
> Give your agent ranked web pages with excerpts ready to cite. Try it with no API key. Code, cost per mode, filters by site, date and domain, and gotchas.


---

# WeKnora web search provider
Source: https://docs.keenable.ai/integrations/weknora

Use Keenable as a built-in web search provider in Tencent WeKnora, set up in the settings or over the API. Works without an API key.

*Search provider*

Give your WeKnora agents Keenable web search. Keenable is a built-in web search provider in Tencent WeKnora v0.7.0 and later, so there's nothing to install, and it runs without an API key.

→ [WeKnora web search docs](https://github.com/Tencent/WeKnora/blob/main/website-docs/03-features/11-web-search.md) · [the change on GitHub](https://github.com/Tencent/WeKnora/pull/1946)

## Add the provider

**1. Open the web search settings**

In WeKnora, open **Settings** → **Web Search** and select **Add Provider**.

**2. Choose Keenable**

Set **Provider Type** to **Keenable** and give the provider a **Name**. Leave **API Key (optional)** empty for the keyless tier, or paste a `keen_…` key.

**3. Test and save**

Select **Test Connection**, then save. Turn on **Set as default** to use Keenable for every agent that has no search engine of its own.

**4. Give an agent web search**

In the agent's settings, turn on **Web Search** and pick the Keenable provider under **Search Engine**, or leave it on the default.

Adding a provider and testing it need the Admin role in the workspace.

| Setting | Required | What it does |
| - | - | - |
| Name | Yes | A label agents and admins see, such as `Keenable`. |
| Provider Type | Yes | `Keenable`. Its API type is `keenable`. |
| API Key (optional) | No | A `keen_…` key. WeKnora stores it encrypted and never returns it in a response. |
| HTTP proxy | No | An outbound `http` or `https` proxy for calls to Keenable. If empty, WeKnora uses `HTTP_PROXY` and `HTTPS_PROXY`. |
| Set as default | No | Use this provider for agents that don't name one. |
| Max Search Results (agent) | No | How many results the agent keeps, up to 20. |

WeKnora calls `https://api.keenable.ai` in `pro` mode, and tenants can't change that address. Keenable supplies the search results. Agents read the pages themselves with WeKnora's built-in page reader, `web_fetch`.

## Add the provider with the API

You can create the same provider over WeKnora's REST API. Set `BASE` to your WeKnora API root and `TOKEN` to an admin token, then run:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST "$BASE/api/v1/web-search-providers" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "name": "Keenable", "provider": "keenable", "is_default": true }'
```

WeKnora returns `201` with the new provider. To test the settings before saving them, send `{"provider": "keenable"}` to `POST $BASE/api/v1/web-search-providers/test`. The response is `{"success": true}` when WeKnora reaches Keenable. To add a key, use WeKnora's `/credentials` route for the provider, so the key isn't stored in `parameters` as plain text.

## Verify

Ask an agent with web search turned on a question about something recent. The agent calls `web_search`, and the run shows the results it got, each with its title, domain and date when Keenable has one.

## Troubleshooting

| Symptom | Cause | Fix |
| - | - | - |
| **Test Connection** fails on a server with no direct internet access | WeKnora can't reach `api.keenable.ai`. | Set **HTTP proxy**, or allow `api.keenable.ai` in your egress rules. |
| **Test Connection** fails with `SSRF_DNS_WHITELIST_ONLY` turned on | Only hosts in `SSRF_WHITELIST` are reachable. | Add `api.keenable.ai` to `SSRF_WHITELIST`. |
| Searches start failing after many calls | The keyless tier allows 1,000 requests per hour per IP address. | Add an API key to the provider. See [Rate limits](/rate-limits). |
| The agent never searches | **Web Search** is off for the agent, or no default search engine is set. | Turn on **Web Search** for the agent and pick a provider. |
| A `country` or `freshness` filter returns an error | WeKnora supports those filters only for Brave, Serply and SearchApi. | Put the place or time range in the query. |

For another RAG platform with Keenable built in, see [RAGFlow](/integrations/ragflow).

> [!NOTE]
>
> Paste a `keen_…` key in the provider settings to remove the hourly request cap. If you leave the field empty, calls run on the shared keyless tier at [lower rate limits](/rate-limits).

## Related pages

> [card] [ZeroClaw](/integrations/zeroclaw)
>
> Select Keenable as the web search provider in ZeroClaw, the Rust agent runtime, in v0.8.6 and later. Set one line in config.toml. It needs no API key.

> [card] [web-search-plus (Hermes)](/integrations/web-search-plus)
>
> Add Keenable web search and page extraction to the Hermes agent with web-search-plus, a community plugin. Install it and pin Keenable as the default.

> [card] [career-ops](/integrations/career-ops)
>
> Find job postings on employers' own ATS pages from career-ops with the Keenable plugin: a search command and a portals.yml provider. No key needed.

> [card] [Fetch quickstart](/products/fetch)
>
> Turn any URL into clean markdown your model can read, or get only the part a prompt asks for. Try it with no API key. Code, cost per call and gotchas.


---

# ZeroClaw web search provider
Source: https://docs.keenable.ai/integrations/zeroclaw

Select Keenable as the web search provider in ZeroClaw, the Rust agent runtime, in v0.8.6 and later. Set one line in config.toml. It needs no API key.

*Search provider*

Keenable is a built-in web search provider in ZeroClaw, the Rust agent runtime. It needs no API key, so it works as soon as you select it.

→ [View the change on GitHub](https://github.com/zeroclaw-labs/zeroclaw/pull/10679)

## Install

### No separate install

Keenable ships as a provider of ZeroClaw's `web_search_tool` in ZeroClaw v0.8.6 and later. You install ZeroClaw itself, with no separate Keenable package.

### Select Keenable

ZeroClaw's default provider is DuckDuckGo. Switch it to Keenable in `~/.zeroclaw/config.toml`:

```toml theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
[web_search]
search_provider = "keenable"
# Optional; omit to run keyless on the public endpoint.
keenable_api_key = "keen_..."
```

Without a key, searches go to Keenable's public endpoint. With a key, they go to the authenticated endpoint and the per-IP rate limits no longer apply. ZeroClaw reads the key from `config.toml` on every call, so adding, rotating, or removing it takes effect without a restart.

### Or set the key from the environment

ZeroClaw's schema-mirror variables override any field at startup:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export ZEROCLAW_web_search__keenable_api_key=keen_...
```

A non-empty value overrides the key stored in `config.toml`. An empty value forces keyless search.

### Try it

Ask ZeroClaw something that needs the web:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
> search the web for what changed in Rust 1.95
```

The tool reports `Search results for: ... (via Keenable)` with a title, URL, and a text snippet per result, so the model can answer from the snippets without fetching every page.

> [!NOTE]
>
> ZeroClaw doesn't read `KEENABLE_API_KEY`. Set the key in `config.toml` or in `ZEROCLAW_web_search__keenable_api_key` to remove the hourly request cap. If you don't set a key, calls run on the shared public tier at [lower rate limits](/rate-limits).

## Related pages

> [card] [career-ops](/integrations/career-ops)
>
> Find job postings on employers' own ATS pages from career-ops with the Keenable plugin: a search command and a portals.yml provider. No key needed.

> [card] [WeKnora (Tencent)](/integrations/weknora)
>
> Use Keenable as a built-in web search provider in Tencent WeKnora, set up in the settings or over the API. Works without an API key.

> [card] [Obscura](/integrations/obscura)
>
> Add a web_search tool to Obscura's MCP server with OBSCURA_WEB_SEARCH=keenable, so the agent finds pages before it browses them. No key needed.

> [card] [Integrations](/integrations)
>
> Connect Keenable web search and page fetch to Claude Code, Cursor, Codex, LangChain, the Vercel AI SDK and other agent tools. Many work without an API key.
