<!-- Verbatim pages from https://docs.keenable.ai/llms-full.txt, fetched 2026-12-02. Pages: integrations/claude, tool-calling, tool-calling/anthropic, tool-calling/gemini, tool-calling/mistral, tool-calling/open-models, tool-calling/openai -->

# Web search in Claude and Claude Code
Source: https://docs.keenable.ai/integrations/claude

Add Keenable web search to Claude from the Connectors Directory, or to Claude Code with one command, and keep Claude's own web search from competing.

*MCP connector*

Give Claude web search and page reading through Keenable. On claude.ai, Claude Desktop, Cowork and mobile, you add Keenable from Claude's Connectors Directory, where it's listed as **Keenable Web Search**, in a few clicks and with no config file. In Claude Code, you add the same server with one command. Claude also has its own web search. If both are available, Claude picks between them for each lookup, so each section below also shows how to turn Claude's search off and back on.

## Claude (web, Desktop, mobile)

### Add the connector

**1. Find it in the directory**

Open **Customize → Connectors**, click **+**, and search for **Keenable Web Search**. From a chat you get to the same place through **+ → Connectors → Manage connectors**.

**2. Connect**

Click **Connect**. There is no sign-in and nothing to paste.

**3. Turn it on in the chat**

Click **+** in the lower left of the message box, hover **Connectors**, and toggle **Keenable Web Search** on. You switch connectors on per conversation. If Claude answers without calling Keenable, check that this toggle is on.

The listed connector runs on the shared public tier at [lower rate limits](/rate-limits). It also works in Cowork tasks, so a longer task can search and read pages alongside your files and other connectors.

### Use your own account

To run on your own Keenable account, with its rate limits and billing, add Keenable by URL instead of from the directory and sign in:

1. **Customize → Connectors → + Add → Add custom connector**.

2. Name it **Keenable**, enter this URL, and click **Add**:

   ```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
   https://api.keenable.ai/mcp-oauth
   ```

3. Click **Connect**, sign in to Keenable, and allow access.

Searches then count against your current organization in Keenable. On Team and Enterprise plans, an Owner adds the connector once under **Organization settings → Connectors**, and each member connects it and signs in to their own account.

> [!NOTE]
>
> You can pass an API key instead of signing in: add `https://api.keenable.ai/mcp`, choose **No sign-in** under **Authentication**, and under **Request headers** pick `x-api-key` with your key (`keen_<your_key>`, from the [console](https://app.keenable.ai/console)). Request headers are in beta for a limited set of organizations. You can't edit a connector's authentication after you add it, so to change the key, remove the connector and add it again.

### Turn off web search

**On a Team or Enterprise plan**, an Owner turns off Claude's web search once for everyone: open **Organization settings → Capabilities** and switch **Web search** off under **Data sources**. Claude then has Keenable as its only way to search in every chat. Switch it back on in the same place.

**On a Pro or Max plan**, it depends on which version of the Claude interface your account has.

If your message box offers **Chat** and **Cowork** options, web search is a switch in each chat. Click **+** in the lower left of the message box, then click **Web search** so its checkmark disappears. Click it again to turn it back on.

If it doesn't, your account has the newer interface. It has no web search switch, and Claude decides when to search. You can still tell Claude which tool to use: open **Settings → General**, and add this to **Instructions for Claude**:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
For web searches and reading web pages, use the Keenable Web Search connector (search_web_pages and fetch_page_content) instead of the built-in web search.
```

Delete the line to go back. If Claude still doesn't call Keenable, open **+ → Connectors → Tool access** in the chat and choose **Always available**, which loads every connector's tools at the start of the conversation.

## Claude Code

### Add the server

Run this command with your own key in place of `keen_<your_key>`:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
claude mcp add --transport http --scope user keenable https://api.keenable.ai/mcp \
  --header "X-API-Key: keen_<your_key>"
```

`--scope user` makes it available in every project. Omit the `--header` flag to run on the public tier.

To run on the public tier with no key, you can install Keenable as a plugin instead. Run these two commands in a Claude Code session:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
/plugin marketplace add keenableai/keenable-mcp
/plugin install keenable@keenable
```

The plugin adds the same web tools with no sign-in. In `/mcp` it shows as **plugin:keenable:keenable**, and its tools are named `mcp__plugin_keenable_keenable__search_web_pages` and `mcp__plugin_keenable_keenable__fetch_page_content`. To use your own key later, uninstall the plugin and add the server with the command above.

### Turn off the built-in search

Claude Code ships its own `WebSearch` and `WebFetch` tools. Deny them in `~/.claude/settings.json`:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "permissions": {
    "deny": ["WebSearch", "WebFetch"]
  }
}
```

A rule that names a whole tool removes it from Claude's context, so Keenable's `search_web_pages` and `fetch_page_content` are the only search and fetch tools it has left. If the file already has a `permissions` block, add the two names to its `deny` list rather than adding a second block. Drop `"WebFetch"` if you want to keep Claude's own page reader.

To turn the built-in search back on, delete the entries. To turn the built-in tools off for a single session without editing the file, start Claude Code like this:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
claude --disallowedTools WebSearch WebFetch
```

### Verify

Run `/mcp` to confirm **keenable** is connected. It lists `search_web_pages`, `fetch_page_content` and `get_billing`, plus the Monitors tools with a key when Monitors is on for your organization. Then send this prompt:

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Search the web for the release notes of the latest Node.js LTS version from the last 30 days, and cite the page you used.
```

Claude should call `mcp__keenable__search_web_pages` without being told to, typically with a query like `release notes for the latest Node.js LTS version` and a `published_after` such as `30d`. The model picks the arguments, so yours may differ. The tool returns one `Title:` / `URL:` block per result, and Claude should answer with a link to one of those pages. See [Verify the connection](/mcp-server#verify-the-connection) for the full result format. With the plugin, look for **plugin:keenable:keenable** and `mcp__plugin_keenable_keenable__search_web_pages` instead.

## What to ask

Keenable gives Claude two tools, and Claude combines them across a longer task.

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
Find the release notes for every version of zod between the one in package.json
and the latest, list the breaking changes, and update our schemas to match.
```

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Before you change anything, look for reports of this error on github.com from
the last 30 days and tell me whether there is a known fix.
```

```text theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Check each price in this comparison table against the vendor's own pricing page
today, fix what is out of date, and link the page next to every number.
```

The first two suit Claude Code, where Claude can act on what it finds in your repository. The third works in a chat or a Cowork task with the table attached.

## Keenable SELECT

**Keenable SELECT** is listed in the same directory as a second connector. It is a separate server that answers a question with one SQL query over live web results and returns a table. See [SELECT](/select).

→ [Full MCP server reference](/mcp-server)

## Related pages

> [card] [Web search in Gemini and Gemini CLI](/integrations/gemini)
>
> Add Keenable to the Gemini app as a custom MCP app, or to Gemini CLI with one command, and keep Gemini CLI's own web search from competing with it.

> [card] [ChatGPT](/integrations/chatgpt)
>
> Install Keenable from OpenAI's Plugins Directory to give ChatGPT web search and page fetch, and keep ChatGPT's own web search from competing with it.

> [card] [CowAgent](/integrations/cowagent)
>
> Turn on Keenable in CowAgent's built-in web_search tool, in CowAgent 2.1.8 and later. Add the provider in the web console and leave the API key empty.

> [card] [Agent skill](/agent-skill)
>
> Install the keenable-web-search skill for keyless web search through a bundled script, with no MCP client. Or pick the docs or CLI skills, which can use a key.


---

# Web search and fetch as LLM tools
Source: https://docs.keenable.ai/tool-calling

Give an LLM web search and page fetch as tools. Pass the SDK's TOOLS to any OpenAI-compatible chat completions client and run each call with run_tool_call.

Your model decides when to search the web or read a page, and your code runs the call with one helper. The SDKs ship the tool definitions and the helper, so you write only the loop.

## What you get

`TOOLS` is a list of two tool definitions in OpenAI function-calling format. Pass it as `tools` to any chat completions client that accepts that format.

| Tool | What the model can do | Arguments |
| - | - | - |
| `keenable_search` | Search the web. The model gets ranked pages with title, URL and extracted page text. | `query` (required) and optional filters, listed in [Tool arguments](#tool-arguments) |
| `keenable_fetch` | Read 1 to 20 pages as markdown. | `urls` (required) and optional arguments, listed in [Tool arguments](#tool-arguments) |

`run_tool_call` runs whichever of the two tools the model picked and returns the text to send back. Each SDK names the pieces in its own style:

| | TypeScript | Python | Go (package `keenable`) | Rust (crate `keenable`) |
| - | - | - | - | - |
| Both definitions | `TOOLS` | `TOOLS` | `Tools` | `tools()` |
| One definition | `SEARCH_TOOL`, `FETCH_TOOL` | `SEARCH_TOOL`, `FETCH_TOOL` | `SearchTool`, `FetchTool` | `search_tool()`, `fetch_tool()` |
| Run a tool call | `runToolCall` | `run_tool_call` (`arun_tool_call` with `AsyncKeenable`) | `RunToolCall` | `client.run_tool_call` |

The programs on this page are in TypeScript and Python. In Go, `keenable.RunToolCall(ctx, client, name, arguments)` returns `(string, error)` and takes the same tool names and arguments. In Rust, `client.run_tool_call(name, arguments).await` returns `Result<String, keenable::Error>`, where `arguments` is the JSON text the model sent. For each SDK's client settings and error classes, see the [TypeScript](/sdks/typescript), [Python](/sdks/python), [Go](/sdks/go) and [Rust](/sdks/rust) pages.

## Provider pages

Each provider page has the tool definitions in that provider's own format and a complete loop in TypeScript and Python with the provider's official SDK:

| Provider | API on the page | Tool format |
| - | - | - |
| [Anthropic](/tool-calling/anthropic) | Messages API | `name`, `description`, `input_schema` |
| [OpenAI](/tool-calling/openai) | Responses API | Flat `type: "function"` tools |
| [Gemini](/tool-calling/gemini) | Interactions API | Flat `type: "function"` tools |
| [Mistral](/tool-calling/mistral) | Chat completion | The SDK's `TOOLS`, unchanged |
| [Open models](/tool-calling/open-models) | Ollama, and vLLM's OpenAI-compatible server | The SDK's `TOOLS`, unchanged |

For any other provider with an OpenAI-compatible Chat Completions endpoint, use the loop below. For the Vercel AI SDK, see [Vercel AI SDK](/integrations/vercel). For a TypeScript agent built on Mastra, see [Build a Mastra agent with web search](/guides/build-a-mastra-agent).

## Run the tool-calling loop

The program below asks a question, lets the model call the Keenable tools as often as it needs, and prints the final answer. It uses the official `openai` client, which works with any provider that has an OpenAI-compatible chat completions endpoint. Keenable needs no API key here.

**1. Install the packages**

Install the Keenable SDK and the `openai` client:

```bash TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install keenable openai
```

```bash Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install keenable openai
```

**2. Point the client at your LLM provider**

The `openai` client reads the key and the base URL from the environment. The program reads the model name from `OPENAI_MODEL`. Use your provider's values:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export OPENAI_API_KEY=<your_provider_key>
export OPENAI_BASE_URL=<your_provider_base_url>
export OPENAI_MODEL=<a_model_that_supports_tool_calling>
```

To call OpenAI itself, leave `OPENAI_BASE_URL` unset. For Cerebras's own Python and Node clients, see [Cerebras](/integrations/cerebras).

**3. Save the program**

Save this program as `tool-calling.mts` or `tool_calling.py`:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable, KeenableError, TOOLS, runToolCall } from "keenable";
import OpenAI from "openai";

const keenable = new Keenable();
const llm = new OpenAI(); // reads OPENAI_API_KEY and OPENAI_BASE_URL

const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
  {
    role: "system",
    content:
      "Use the web tools when the answer depends on recent information. " +
      "Cite sources by their number, like [1].",
  },
  { role: "user", content: "What is the latest version of the Model Context Protocol specification?" },
];

while (true) {
  const completion = await llm.chat.completions.create({
    model: process.env.OPENAI_MODEL!,
    messages,
    tools: TOOLS,
  });
  const message = completion.choices[0].message;
  if (!message.tool_calls?.length) {
    console.log(message.content);
    break;
  }

  messages.push(message);
  for (const call of message.tool_calls) {
    if (call.type !== "function") continue;
    let output: string;
    try {
      output = await runToolCall(keenable, call.function.name, call.function.arguments);
    } catch (error) {
      output = `Tool call failed: ${error instanceof KeenableError ? error.message : error}`;
    }
    messages.push({ role: "tool", tool_call_id: call.id, content: output });
  }
}
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import os

from keenable import TOOLS, Keenable, KeenableError, run_tool_call
from openai import OpenAI

keenable = Keenable()
llm = OpenAI()  # reads OPENAI_API_KEY and OPENAI_BASE_URL

messages = [
    {
        "role": "system",
        "content": "Use the web tools when the answer depends on recent "
        "information. Cite sources by their number, like [1].",
    },
    {"role": "user", "content": "What is the latest version of the Model Context Protocol specification?"},
]

while True:
    completion = llm.chat.completions.create(
        model=os.environ["OPENAI_MODEL"], messages=messages, tools=TOOLS
    )
    message = completion.choices[0].message
    if not message.tool_calls:
        print(message.content)
        break

    messages.append(message)
    for call in message.tool_calls:
        try:
            output = run_tool_call(keenable, call.function.name, call.function.arguments)
        except KeenableError as exc:
            output = f"Tool call failed: {exc}"
        messages.append({"role": "tool", "tool_call_id": call.id, "content": output})
```

Each pass of the loop does three things:

1. Sends the conversation and `TOOLS` to the model.
2. If the model answers without a tool call, prints the answer and stops.
3. Otherwise runs every tool call with `run_tool_call` and appends each result as a `role: "tool"` message with the matching `tool_call_id`.

**4. Run it**

```bash TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npx tsx tool-calling.mts
```

```bash Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
python tool_calling.py
```

The program prints the model's final message. The system prompt asks the model to cite the tool results by number, such as `[1]`.

## What a tool call returns

`run_tool_call` takes the client, the tool name and the arguments, and returns one string. The arguments can be the raw JSON string from the model or an already-decoded object.

This program runs a search tool call by hand, with no model and no key:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable, runToolCall } from "keenable";

const output = await runToolCall(
  new Keenable(),
  "keenable_search",
  '{"query": "Model Context Protocol specification", "site": "modelcontextprotocol.io"}',
);
console.log(output);
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable, run_tool_call

output = run_tool_call(
    Keenable(),
    "keenable_search",
    '{"query": "Model Context Protocol specification", "site": "modelcontextprotocol.io"}',
)
print(output)
```

You see the same numbered block that `to_context()` renders, one `[n] Title (url)` header per result followed by the page text:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
[1] Specification (https://modelcontextprotocol.io/specification/2025-03-26) - published 2025-03-26T00:00:00Z
[Model Context Protocol](https://modelcontextprotocol.io) (MCP) is an open protocol that…

[2] Overview (https://modelcontextprotocol.io/specification/2025-03-26/basic) - published 2025-03-26T00:00:00Z
The Model Context Protocol consists of several key components that work together: …

[3] Tools (https://modelcontextprotocol.io/specification/2025-11-25/server/tools) - published 2025-11-25T00:00:00Z
…
```

A `keenable_fetch` call returns the same shape, one numbered `[n] Title (url)` entry per page, so the model cites a fetched page the way it cites a search result. A page that failed while others were read becomes a `[n] url - failed: message` entry. If every URL failed, the call raises the first page's error; a request-level error, such as an invalid argument, a missing key or a rate limit, raises before any page is read. A search block is limited to 12,000 characters. A fetch block gives each page an equal share of 12,000 characters, but never less than 1,000, so a call of more than 12 pages can return more than 12,000. With `max_chars`, each page gets `max_chars` plus room for its header. See [Context size](/sdks#context-size).

For `keenable_search`, the helper passes on only the arguments its own `TOOLS` lists. It drops any other argument the model sends.

## Tool arguments

These are the arguments the SDK's definitions offer the model. The SDK column is the first SDK version whose `TOOLS` and `run_tool_call` include the argument:

| Tool | Argument | Type | Required | SDK | Description the model sees |
| - | - | - | - | - | - |
| `keenable_search` | `query` | string | Yes | 0.1.0 or later | What to look for, described in natural language rather than keywords. |
| `keenable_search` | `site` | string | No | 0.1.0 or later | Optional. Restrict results to one domain, e.g. 'arxiv.org'. |
| `keenable_search` | `exclude_domains` | array of string | No | 0.1.5 or later | Optional. Never return results from these hosts or their subdomains, e.g. 'pinterest.com'. Hosts only, no paths or wildcards. Up to 1,000. |
| `keenable_search` | `published_after` | string | No | 0.1.0 or later | Optional. Only pages published on or after this date (YYYY-MM-DD). |
| `keenable_search` | `objective` | string | No | 0.2.0 or later | Optional. Use for multi-step or ambiguous searches; omit for simple lookups. In one to three plain sentences, say what the search is for, what the query leaves out (who, where, when, which sources count) and what earlier searches found. Don't restate the question or include personal or confidential details. At most 1,000 characters. |
| `keenable_search` | `disable_cards` | boolean | No | 0.1.5 or later | Optional. true returns ordinary web pages in place of Keenable's cards (results Keenable writes for prices, exchange rates or company facts, whose URLs expire after one day). Default false. |
| `keenable_search` | `moderation` | string | No | 0.4.0 or later | Filter unsafe results: 'moderate' or 'strict'. Leave it out for no moderation. Not supported for a URL query unless exclude_domains is set. |
| `keenable_fetch` | `urls` | array of string | Yes | 0.2.0 or later | The URLs of the pages to read, 1 to 20. |
| `keenable_fetch` | `max_chars` | integer | No | 0.2.0 or later | The most characters of content to return for each page. |
| `keenable_fetch` | `prompt` | string | No | 0.2.0 or later | An instruction applied to every page; each page's content is then only the answer to it. Use it to get one detail from long pages. |
| `keenable_fetch` | `max_age_hours` | number | No | 0.2.0 or later | How old Keenable's stored copy may be, in hours; an older copy is read again from the source. 0 reads every page live. -1 reads only the stored copy, never the live page; other negative values are refused. |

Copy these definitions with SDK 0.2.0 or later. Earlier versions define `keenable_fetch` with a single `url`, so their `run_tool_call` can't run a call that sends `urls`.

## Errors inside a tool call

`run_tool_call` raises a `KeenableError` instead of returning an error string. The loop above catches it and sends the message back as the tool result, so the model can retry with other arguments or other URLs.

| When | Error | Example message (Python) |
| - | - | - |
| The model names a tool other than the two | `KeenableInvalidRequestError` | `unknown Keenable tool: 'web_search'` |
| The arguments are not a JSON object | `KeenableInvalidRequestError` | `tool call arguments are not valid JSON: 'not json'` |
| `query` or `urls` is missing or empty, or `urls` has more than 20 entries | `KeenableInvalidRequestError` | `keenable_search needs a 'query'` |
| The API returns an error, such as a page that can't be fetched | `KeenableAPIError` and the other [SDK error classes](/sdks#errors) | `Keenable API error (502): …` |

In the first three cases the SDK sends no request. If the API returns `429`, see [Rate limits](/rate-limits). An [API key](/api-keys) removes the keyless hourly cap.

## Ground an answer without tool calling

If your model has no tool calling, or you want one search per question, search first and put the `to_context()` block in the prompt. For questions about recent events, see [RAG with fresh web results](/recipes/rag-with-fresh-web-results). This program uses the same environment variables as the tool-calling loop:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";
import OpenAI from "openai";

const question = "What is the latest version of the Model Context Protocol specification?";

const results = await new Keenable().search(question);
const llm = new OpenAI(); // reads OPENAI_API_KEY and OPENAI_BASE_URL

const completion = await llm.chat.completions.create({
  model: process.env.OPENAI_MODEL!,
  messages: [
    {
      role: "system",
      content:
        "Answer using only the sources provided. Cite them by their number, " +
        "like [1]. If the sources do not answer the question, say so.",
    },
    { role: "user", content: `${results.toContext()}\n\nQuestion: ${question}` },
  ],
});
console.log(completion.choices[0].message.content);

console.log("\nSources:");
results.cited().forEach((result, index) => {
  console.log(`[${index + 1}] ${result.title} - ${result.url}`);
});
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import os

from keenable import Keenable
from openai import OpenAI

question = "What is the latest version of the Model Context Protocol specification?"

results = Keenable().search(question)
llm = OpenAI()  # reads OPENAI_API_KEY and OPENAI_BASE_URL

completion = llm.chat.completions.create(
    model=os.environ["OPENAI_MODEL"],
    messages=[
        {
            "role": "system",
            "content": "Answer using only the sources provided. Cite them by "
            "their number, like [1]. If the sources do not answer the "
            "question, say so.",
        },
        {"role": "user", "content": f"{results.to_context()}\n\nQuestion: {question}"},
    ],
)
print(completion.choices[0].message.content)

print("\nSources:")
for index, result in enumerate(results.cited(), start=1):
    print(f"[{index}] {result.title} - {result.url}")
```

The program prints the model's answer, then the sources behind each `[n]` marker:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
<the model's answer>

Sources:
[1] Specification - https://modelcontextprotocol.info/specification
[2] The New MCP Roadmap - https://blog.modelcontextprotocol.io/posts/mcp-roadmap
[3] Model Context Protocol Blog - https://blog.modelcontextprotocol.io
…
```

`cited()` returns the results that `to_context()` kept, in the same order, so the list always matches the numbers the model saw. To narrow the search, pass the [Search parameters](/products/search#key-parameters) to `search`.

## Related pages

> [card] [Tavus](/integrations/tavus)
>
> Give a Tavus PAL live web search with one API tool that calls Keenable, so it can answer questions about current events mid-conversation.

> [card] [Fetch quickstart](/products/fetch)
>
> Turn any URL into clean markdown your model can read, or get only the part a prompt asks for. Try it with no API key. Code, cost per call and gotchas.

> [card] [Connect your agent (MCP)](/mcp-server)
>
> Connect the Keenable MCP server to Claude Code, Cursor, Codex and other clients for web search and fetch with no key. Sign in for higher limits and Monitors.

> [card] [LangChain](/integrations/langchain)
>
> Give LangChain agents web search and page fetch with langchain-keenable: the KeenableSearch and KeenableFetch tools, keyless or with an API key.


---

# Web search tools for Claude with the Anthropic API
Source: https://docs.keenable.ai/tool-calling/anthropic

Give Claude web search and page fetch as tools on the Messages API: Keenable's tool definitions in Anthropic's format and a loop in Python and TypeScript.

Claude decides when to search the web or read a page, and your code runs each call with the Keenable SDK. This page gives you the two tool definitions in Anthropic's format and a complete loop for the Messages API.

## How the loop works

1. Your code sends the conversation and the Keenable tools to `client.messages.create`.
2. If Claude wants the web, the response has `stop_reason: "tool_use"` and one `tool_use` block per call, each with a `name`, an `id` and a decoded `input` object.
3. Your code runs each call with `run_tool_call` and sends every result back in one `user` message, as `tool_result` blocks with the matching `tool_use_id`.
4. When `stop_reason` is anything other than `tool_use`, the text blocks hold Claude's answer.

## Prerequisites

* An Anthropic API key in `ANTHROPIC_API_KEY`.
* Python 3 or Node.js with `tsx` to run the program.
* No Keenable key. The SDK searches without one. To raise the rate limit, set `KEENABLE_API_KEY` to an [API key](/api-keys).

## Tool definition (copy verbatim)

Anthropic's Messages API takes each tool as `name`, `description` and `input_schema`. These are the Keenable SDK's definitions in that shape:

```json Anthropic Messages format theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
[
  {
    "name": "keenable_search",
    "description": "Search the web for current information. Returns ranked pages with their title, URL and extracted page text. Use this whenever the answer depends on recent events or facts you are unsure about.",
    "input_schema": {
      "type": "object",
      "properties": {
        "query": {
          "type": "string",
          "description": "What to look for, described in natural language rather than keywords."
        },
        "site": {
          "type": "string",
          "description": "Optional. Restrict results to one domain, e.g. 'arxiv.org'."
        },
        "exclude_domains": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Optional. Never return results from these hosts or their subdomains, e.g. 'pinterest.com'. Hosts only, no paths or wildcards. Up to 1,000."
        },
        "published_after": {
          "type": "string",
          "description": "Optional. Only pages published on or after this date (YYYY-MM-DD)."
        },
        "objective": {
          "type": "string",
          "description": "Optional. Use for multi-step or ambiguous searches; omit for simple lookups. In one to three plain sentences, say what the search is for, what the query leaves out (who, where, when, which sources count) and what earlier searches found. Don't restate the question or include personal or confidential details. At most 1,000 characters."
        },
        "disable_cards": {
          "type": "boolean",
          "description": "Optional. true returns ordinary web pages in place of Keenable's cards (results Keenable writes for prices, exchange rates or company facts, whose URLs expire after one day). Default false."
        },
        "moderation": {
          "type": "string",
          "enum": [
            "moderate",
            "strict"
          ],
          "description": "Filter unsafe results: 'moderate' or 'strict'. Leave it out for no moderation. Not supported for a URL query unless exclude_domains is set."
        }
      },
      "required": [
        "query"
      ]
    }
  },
  {
    "name": "keenable_fetch",
    "description": "Fetch up to 20 web pages and return each one's main content as markdown. Use after keenable_search when a search snippet is not enough. Add a prompt to get back only the part you need from long pages.",
    "input_schema": {
      "type": "object",
      "properties": {
        "urls": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "minItems": 1,
          "maxItems": 20,
          "description": "The URLs of the pages to read, 1 to 20."
        },
        "max_chars": {
          "type": "integer",
          "minimum": 1,
          "description": "The most characters of content to return for each page."
        },
        "prompt": {
          "type": "string",
          "description": "An instruction applied to every page; each page's content is then only the answer to it. Use it to get one detail from long pages."
        },
        "max_age_hours": {
          "type": "number",
          "minimum": -1,
          "maximum": 720,
          "description": "How old Keenable's stored copy may be, in hours; an older copy is read again from the source. 0 reads every page live. -1 reads only the stored copy, never the live page; other negative values are refused."
        }
      },
      "required": [
        "urls"
      ]
    }
  }
]
```

The loop below builds this list from the SDK's `TOOLS` at run time, so the definitions always match the SDK version you installed. If you paste the JSON instead, check the SDK column of the [arguments table](/tool-calling#tool-arguments): an older `run_tool_call` drops any argument its version doesn't offer.

## Run the loop

Install the Keenable SDK and Anthropic's SDK:

```bash TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install keenable @anthropic-ai/sdk
```

```bash Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install keenable anthropic
```

Save this program as `claude-tools.mts` or `claude_tools.py`. It asks a question, runs every tool call Claude makes, and prints the answer:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import Anthropic from "@anthropic-ai/sdk";
import { Keenable, KeenableError, TOOLS, runToolCall } from "keenable";

const keenable = new Keenable();
const client = new Anthropic(); // reads ANTHROPIC_API_KEY

// Build Anthropic tool definitions from the SDK's OpenAI-format TOOLS.
const tools: Anthropic.Tool[] = TOOLS.map((tool) => ({
  name: tool.function.name,
  description: tool.function.description,
  input_schema: tool.function.parameters as Anthropic.Tool.InputSchema,
}));

const messages: Anthropic.MessageParam[] = [
  { role: "user", content: "What changed in the latest Node.js LTS release? Cite your sources." },
];

while (true) {
  const response = await client.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    tools,
    messages,
  });
  if (response.stop_reason !== "tool_use") {
    for (const block of response.content) {
      if (block.type === "text") console.log(block.text);
    }
    break;
  }

  messages.push({ role: "assistant", content: response.content });
  const results: Anthropic.ToolResultBlockParam[] = [];
  for (const block of response.content) {
    if (block.type !== "tool_use") continue;
    try {
      const content = await runToolCall(keenable, block.name, block.input as Record<string, unknown>);
      results.push({ type: "tool_result", tool_use_id: block.id, content });
    } catch (error) {
      const content = `Tool call failed: ${error instanceof KeenableError ? error.message : error}`;
      results.push({ type: "tool_result", tool_use_id: block.id, content, is_error: true });
    }
  }
  // All results for one turn go back in a single user message.
  messages.push({ role: "user", content: results });
}
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import anthropic
from keenable import TOOLS, Keenable, KeenableError, run_tool_call

keenable = Keenable()
client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY

# Build Anthropic tool definitions from the SDK's OpenAI-format TOOLS.
tools = [
    {
        "name": tool["function"]["name"],
        "description": tool["function"]["description"],
        "input_schema": tool["function"]["parameters"],
    }
    for tool in TOOLS
]

messages = [
    {"role": "user", "content": "What changed in the latest Node.js LTS release? Cite your sources."}
]

while True:
    response = client.messages.create(
        model="claude-opus-5-5", max_tokens=16000, tools=tools, messages=messages
    )
    if response.stop_reason != "tool_use":
        for block in response.content:
            if block.type == "text":
                print(block.text)
        break

    messages.append({"role": "assistant", "content": response.content})
    results = []
    for block in response.content:
        if block.type != "tool_use":
            continue
        result = {"type": "tool_result", "tool_use_id": block.id}
        try:
            result["content"] = run_tool_call(keenable, block.name, block.input)
        except KeenableError as exc:
            result["content"] = f"Tool call failed: {exc}"
            result["is_error"] = True
        results.append(result)
    # All results for one turn go back in a single user message.
    messages.append({"role": "user", "content": results})
```

Run it with `npx tsx claude-tools.mts` or `python claude_tools.py`. The program prints Claude's final answer. The question asks for sources, so the answer names the pages Claude read.

If a tool call fails, for example on a page that can't be fetched, the `tool_result` block carries `is_error: true` and the error message, so Claude can try another URL or query. [Errors inside a tool call](/tool-calling#errors-inside-a-tool-call) lists what `run_tool_call` raises.

## Differences from other providers

| Compared with | What changes on the Anthropic API |
| - | - |
| [OpenAI](/tool-calling/openai) | The schema goes under `input_schema`, not `parameters`. Claude's arguments arrive decoded as `block.input`, not as a JSON string. You resend the whole conversation on every call instead of passing a previous response ID. |
| [Gemini](/tool-calling/gemini) | Results go back as `tool_result` blocks inside a `user` message, not as standalone `function_result` items. Both flag a failed call with `is_error`. |
| [Mistral](/tool-calling/mistral) | You can't pass the SDK's `TOOLS` as is: each definition needs mapping to `name`, `description` and `input_schema`. All results of one turn go in a single `user` message, not one `tool` message per call. |
| [Open models](/tool-calling/open-models) | `max_tokens` is required on every request. Ollama and vLLM take the SDK's `TOOLS` unchanged. |


---

# Gemini web search tools with the Interactions API
Source: https://docs.keenable.ai/tool-calling/gemini

Give Gemini web search and page fetch as function tools on the Interactions API: Keenable's definitions in Gemini's format and a loop in Python and TypeScript.

Gemini decides when to search the web or read a page, and your code runs each call with the Keenable SDK. This page uses the Interactions API in Google's Gen AI SDKs, `google-genai` for Python and `@google/genai` for TypeScript.

## How the loop works

1. Your code sends the question and the Keenable tools to `client.interactions.create`.
2. If Gemini wants the web, `interaction.steps` holds one `function_call` step per call, each with a `name`, an `id` and an `arguments` object.
3. Your code runs each call with `run_tool_call` and sends one `function_result` item per call, with `call_id` set to the step's `id`, in a new request that sets `previous_interaction_id`.
4. When the steps hold no `function_call`, `interaction.output_text` is the answer.

## Prerequisites

* A Gemini API key in `GEMINI_API_KEY`.
* Python 3 or Node.js with `tsx` to run the program.
* No Keenable key. The SDK searches without one. To raise the rate limit, set `KEENABLE_API_KEY` to an [API key](/api-keys).

## Tool definition (copy verbatim)

Interactions API function tools are flat: `name`, `description` and `parameters` sit next to `type: "function"`. These are the Keenable SDK's definitions in that shape:

```json Gemini Interactions format theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
[
  {
    "type": "function",
    "name": "keenable_search",
    "description": "Search the web for current information. Returns ranked pages with their title, URL and extracted page text. Use this whenever the answer depends on recent events or facts you are unsure about.",
    "parameters": {
      "type": "object",
      "properties": {
        "query": {
          "type": "string",
          "description": "What to look for, described in natural language rather than keywords."
        },
        "site": {
          "type": "string",
          "description": "Optional. Restrict results to one domain, e.g. 'arxiv.org'."
        },
        "exclude_domains": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Optional. Never return results from these hosts or their subdomains, e.g. 'pinterest.com'. Hosts only, no paths or wildcards. Up to 1,000."
        },
        "published_after": {
          "type": "string",
          "description": "Optional. Only pages published on or after this date (YYYY-MM-DD)."
        },
        "objective": {
          "type": "string",
          "description": "Optional. Use for multi-step or ambiguous searches; omit for simple lookups. In one to three plain sentences, say what the search is for, what the query leaves out (who, where, when, which sources count) and what earlier searches found. Don't restate the question or include personal or confidential details. At most 1,000 characters."
        },
        "disable_cards": {
          "type": "boolean",
          "description": "Optional. true returns ordinary web pages in place of Keenable's cards (results Keenable writes for prices, exchange rates or company facts, whose URLs expire after one day). Default false."
        },
        "moderation": {
          "type": "string",
          "enum": [
            "moderate",
            "strict"
          ],
          "description": "Filter unsafe results: 'moderate' or 'strict'. Leave it out for no moderation. Not supported for a URL query unless exclude_domains is set."
        }
      },
      "required": [
        "query"
      ]
    }
  },
  {
    "type": "function",
    "name": "keenable_fetch",
    "description": "Fetch up to 20 web pages and return each one's main content as markdown. Use after keenable_search when a search snippet is not enough. Add a prompt to get back only the part you need from long pages.",
    "parameters": {
      "type": "object",
      "properties": {
        "urls": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "minItems": 1,
          "maxItems": 20,
          "description": "The URLs of the pages to read, 1 to 20."
        },
        "max_chars": {
          "type": "integer",
          "minimum": 1,
          "description": "The most characters of content to return for each page."
        },
        "prompt": {
          "type": "string",
          "description": "An instruction applied to every page; each page's content is then only the answer to it. Use it to get one detail from long pages."
        },
        "max_age_hours": {
          "type": "number",
          "minimum": -1,
          "maximum": 720,
          "description": "How old Keenable's stored copy may be, in hours; an older copy is read again from the source. 0 reads every page live. -1 reads only the stored copy, never the live page; other negative values are refused."
        }
      },
      "required": [
        "urls"
      ]
    }
  }
]
```

The loop below builds this list from the SDK's `TOOLS` at run time, so the definitions always match the SDK version you installed. If you paste the JSON instead, check the SDK column of the [arguments table](/tool-calling#tool-arguments): an older `run_tool_call` drops any argument its version doesn't offer.

## Run the loop

Install the Keenable SDK and Google's Gen AI SDK:

```bash TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install keenable @google/genai
```

```bash Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install keenable google-genai
```

Save this program as `gemini-tools.mts` or `gemini_tools.py`. It asks a question, runs every tool call Gemini makes, and prints the answer:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { GoogleGenAI } from "@google/genai";
import { Keenable, KeenableError, TOOLS, runToolCall } from "keenable";

const keenable = new Keenable();
const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const model = "gemini-4-hydrogen";

// Interactions API function tools are flat: no nested "function" object.
const tools = TOOLS.map((tool) => ({
  type: "function" as const,
  name: tool.function.name,
  description: tool.function.description,
  parameters: tool.function.parameters,
}));

let interaction = await client.interactions.create({
  model,
  tools,
  input: "What changed in the latest Node.js LTS release? Cite your sources.",
});

while (true) {
  const calls = (interaction.steps ?? []).filter((step) => step.type === "function_call");
  if (calls.length === 0) {
    console.log(interaction.output_text);
    break;
  }

  const results = [];
  for (const call of calls) {
    try {
      const text = await runToolCall(keenable, call.name, call.arguments);
      results.push({ type: "function_result" as const, name: call.name, call_id: call.id, result: [{ type: "text" as const, text }] });
    } catch (error) {
      const text = `Tool call failed: ${error instanceof KeenableError ? error.message : error}`;
      results.push({ type: "function_result" as const, name: call.name, call_id: call.id, result: [{ type: "text" as const, text }], is_error: true });
    }
  }
  // The server keeps the conversation: send only the results and the previous interaction's ID.
  interaction = await client.interactions.create({
    model,
    tools,
    input: results,
    previous_interaction_id: interaction.id,
  });
}
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import os

from google import genai
from keenable import TOOLS, Keenable, KeenableError, run_tool_call

keenable = Keenable()
client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
model = "gemini-4-hydrogen"

# Interactions API function tools are flat: no nested "function" object.
tools = [
    {
        "type": "function",
        "name": tool["function"]["name"],
        "description": tool["function"]["description"],
        "parameters": tool["function"]["parameters"],
    }
    for tool in TOOLS
]

interaction = client.interactions.create(
    model=model,
    tools=tools,
    input="What changed in the latest Node.js LTS release? Cite your sources.",
)

while True:
    calls = [step for step in (interaction.steps or []) if step.type == "function_call"]
    if not calls:
        print(interaction.output_text)
        break

    results = []
    for call in calls:
        result = {"type": "function_result", "name": call.name, "call_id": call.id}
        try:
            text = run_tool_call(keenable, call.name, call.arguments)
        except KeenableError as exc:
            text = f"Tool call failed: {exc}"
            result["is_error"] = True
        result["result"] = [{"type": "text", "text": text}]
        results.append(result)
    # The server keeps the conversation: send only the results and the previous interaction's ID.
    interaction = client.interactions.create(
        model=model,
        tools=tools,
        input=results,
        previous_interaction_id=interaction.id,
    )
```

Run it with `npx tsx gemini-tools.mts` or `python gemini_tools.py`. The program prints Gemini's final answer. The question asks for sources, so the answer names the pages Gemini read.

Each `function_result` carries the Keenable text as a single `text` part. If a tool call fails, the loop sets `is_error: true` and sends the error message, so Gemini can try another query or URL. [Errors inside a tool call](/tool-calling#errors-inside-a-tool-call) lists what `run_tool_call` raises.

## Differences from other providers

| Compared with | What changes on the Interactions API |
| - | - |
| [Anthropic](/tool-calling/anthropic) | The schema goes under `parameters`. Gemini keeps the conversation through `previous_interaction_id`, so you send only the new results. |
| [OpenAI](/tool-calling/openai) | Same flat tool shape. Arguments arrive as an object rather than a JSON string, a result is a list of content parts rather than one string, and a failed call can carry `is_error`. |
| [Mistral](/tool-calling/mistral) | Mistral takes the SDK's `TOOLS` unchanged. Gemini needs the flat shape above, and results go back as `function_result` items, not `tool` messages. |
| [Open models](/tool-calling/open-models) | Ollama and vLLM run on your own machine and take the SDK's `TOOLS` unchanged. You keep the whole conversation on your side. |


---

# Web search tools for Mistral models
Source: https://docs.keenable.ai/tool-calling/mistral

Give Mistral models web search and page fetch as function tools: pass the Keenable SDK's TOOLS to chat.complete and run each call, in Python and TypeScript.

A Mistral model decides when to search the web or read a page, and your code runs each call with the Keenable SDK. Mistral's chat API takes tools in the same format the SDK exports, so you pass `TOOLS` as is.

## How the loop works

1. Your code sends the conversation and `TOOLS` to `client.chat.complete`.
2. If the model wants the web, the assistant message holds `tool_calls` (`toolCalls` in TypeScript), each with an `id` and a `function` with `name` and `arguments`.
3. Your code appends the assistant message, runs each call with `run_tool_call`, and appends one `role: "tool"` message per call with the tool `name`, the call `id` and the result.
4. When the assistant message has no tool calls, its `content` is the answer.

## Prerequisites

* A Mistral API key in `MISTRAL_API_KEY`.
* Python 3 or Node.js with `tsx` to run the program.
* No Keenable key. The SDK searches without one. To raise the rate limit, set `KEENABLE_API_KEY` to an [API key](/api-keys).

## Tool definition (copy verbatim)

Mistral takes each tool as `type: "function"` with a nested `function` object holding `name`, `description` and `parameters`. That is the format of the Keenable SDK's `TOOLS`:

```json Chat Completions format theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
[
  {
    "type": "function",
    "function": {
      "name": "keenable_search",
      "description": "Search the web for current information. Returns ranked pages with their title, URL and extracted page text. Use this whenever the answer depends on recent events or facts you are unsure about.",
      "parameters": {
        "type": "object",
        "properties": {
          "query": {
            "type": "string",
            "description": "What to look for, described in natural language rather than keywords."
          },
          "site": {
            "type": "string",
            "description": "Optional. Restrict results to one domain, e.g. 'arxiv.org'."
          },
          "exclude_domains": {
            "type": "array",
            "items": {
              "type": "string"
            },
            "description": "Optional. Never return results from these hosts or their subdomains, e.g. 'pinterest.com'. Hosts only, no paths or wildcards. Up to 1,000."
          },
          "published_after": {
            "type": "string",
            "description": "Optional. Only pages published on or after this date (YYYY-MM-DD)."
          },
          "objective": {
            "type": "string",
            "description": "Optional. Use for multi-step or ambiguous searches; omit for simple lookups. In one to three plain sentences, say what the search is for, what the query leaves out (who, where, when, which sources count) and what earlier searches found. Don't restate the question or include personal or confidential details. At most 1,000 characters."
          },
          "disable_cards": {
            "type": "boolean",
            "description": "Optional. true returns ordinary web pages in place of Keenable's cards (results Keenable writes for prices, exchange rates or company facts, whose URLs expire after one day). Default false."
          },
          "moderation": {
            "type": "string",
            "enum": [
              "moderate",
              "strict"
            ],
            "description": "Filter unsafe results: 'moderate' or 'strict'. Leave it out for no moderation. Not supported for a URL query unless exclude_domains is set."
          }
        },
        "required": [
          "query"
        ]
      }
    }
  },
  {
    "type": "function",
    "function": {
      "name": "keenable_fetch",
      "description": "Fetch up to 20 web pages and return each one's main content as markdown. Use after keenable_search when a search snippet is not enough. Add a prompt to get back only the part you need from long pages.",
      "parameters": {
        "type": "object",
        "properties": {
          "urls": {
            "type": "array",
            "items": {
              "type": "string"
            },
            "minItems": 1,
            "maxItems": 20,
            "description": "The URLs of the pages to read, 1 to 20."
          },
          "max_chars": {
            "type": "integer",
            "minimum": 1,
            "description": "The most characters of content to return for each page."
          },
          "prompt": {
            "type": "string",
            "description": "An instruction applied to every page; each page's content is then only the answer to it. Use it to get one detail from long pages."
          },
          "max_age_hours": {
            "type": "number",
            "minimum": -1,
            "maximum": 720,
            "description": "How old Keenable's stored copy may be, in hours; an older copy is read again from the source. 0 reads every page live. -1 reads only the stored copy, never the live page; other negative values are refused."
          }
        },
        "required": [
          "urls"
        ]
      }
    }
  }
]
```

The loop below passes the SDK's `TOOLS` directly, so the definitions always match the SDK version you installed. If you paste the JSON instead, check the SDK column of the [arguments table](/tool-calling#tool-arguments): an older `run_tool_call` drops any argument its version doesn't offer.

## Run the loop

Install the Keenable SDK and Mistral's SDK:

```bash TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install keenable @mistralai/mistralai
```

```bash Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install keenable mistralai
```

Save this program as `mistral-tools.mts` or `mistral_tools.py`. It asks a question, runs every tool call the model makes, and prints the answer:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Mistral } from "@mistralai/mistralai";
import type { ChatCompletionRequestMessage } from "@mistralai/mistralai/models/components";
import { Keenable, KeenableError, TOOLS, runToolCall } from "keenable";

const keenable = new Keenable();
const client = new Mistral({ apiKey: process.env.MISTRAL_API_KEY });

const messages: ChatCompletionRequestMessage[] = [
  { role: "user", content: "What changed in the latest Node.js LTS release? Cite your sources." },
];

while (true) {
  const response = await client.chat.complete({ model: "mistral-large-latest", messages, tools: TOOLS });
  const message = response.choices[0]?.message;
  if (!message?.toolCalls?.length) {
    console.log(message?.content);
    break;
  }

  messages.push({ ...message, role: "assistant" });
  for (const call of message.toolCalls) {
    let content: string;
    try {
      content = await runToolCall(keenable, call.function.name, call.function.arguments);
    } catch (error) {
      content = `Tool call failed: ${error instanceof KeenableError ? error.message : error}`;
    }
    messages.push({ role: "tool", name: call.function.name, toolCallId: call.id, content });
  }
}
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import os

from keenable import TOOLS, Keenable, KeenableError, run_tool_call
from mistralai.client import Mistral

keenable = Keenable()
client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])

messages = [
    {"role": "user", "content": "What changed in the latest Node.js LTS release? Cite your sources."}
]

while True:
    response = client.chat.complete(model="mistral-large-latest", messages=messages, tools=TOOLS)
    message = response.choices[0].message
    if not message.tool_calls:
        print(message.content)
        break

    messages.append(message)
    for call in message.tool_calls:
        try:
            content = run_tool_call(keenable, call.function.name, call.function.arguments)
        except KeenableError as exc:
            content = f"Tool call failed: {exc}"
        messages.append(
            {"role": "tool", "name": call.function.name, "tool_call_id": call.id, "content": content}
        )
```

Run it with `npx tsx mistral-tools.mts` or `python mistral_tools.py`. The program prints the model's final answer. The question asks for sources, so the answer names the pages the model read.

In Python, Mistral's SDK imports from `mistralai.client`. The TypeScript SDK uses camelCase fields: `toolCalls` and `toolCallId`. If a tool call fails, the loop sends the error message as the tool result so the model can retry. [Errors inside a tool call](/tool-calling#errors-inside-a-tool-call) lists what `run_tool_call` raises.

## Differences from other providers

| Compared with | What changes on Mistral |
| - | - |
| [Anthropic](/tool-calling/anthropic) | No mapping: `TOOLS` goes in unchanged. Each result is its own `tool` message, and there is no error flag, so the error goes in the message text. |
| [OpenAI](/tool-calling/openai) | Mistral uses the Chat Completions message shape, not the Responses API's flat tools and `function_call_output` items. You keep the whole conversation on your side. |
| [Gemini](/tool-calling/gemini) | Arguments can arrive as a JSON string or an object. `run_tool_call` takes either. |
| [Open models](/tool-calling/open-models) | Same tool format. Mistral's `tool_choice` takes `auto` (the default), `any` or `none`, and `parallel_tool_calls: false` limits the model to one call per turn. |


---

# Web search tools for open models: Ollama and vLLM
Source: https://docs.keenable.ai/tool-calling/open-models

Give a local open-weights model web search and page fetch as tools: a tool loop with Ollama's SDK, and the vLLM server flags for the OpenAI-compatible loop.

A model running on your own hardware decides when to search the web or read a page, and your code runs each call with the Keenable SDK. Ollama and vLLM both take tools in the format the SDK exports, so you pass `TOOLS` as is.

| Server | How your code talks to it | Loop |
| - | - | - |
| Ollama | Ollama's SDK (`ollama`), or its OpenAI-compatible endpoint at `http://localhost:11434/v1/` | [Run the loop with Ollama](#run-the-loop-with-ollama) |
| vLLM | The OpenAI SDK, at the server's OpenAI-compatible endpoint, by default `http://localhost:8000/v1` | [Run the loop with vLLM](#run-the-loop-with-vllm) |

## How the loop works

1. Your code sends the conversation and `TOOLS` to the local server.
2. If the model wants the web, the assistant message holds `tool_calls`, each with a `function` that has a `name` and `arguments`.
3. Your code appends the assistant message, runs each call with `run_tool_call`, and appends one `role: "tool"` message per call.
4. When the assistant message has no tool calls, its `content` is the answer.

The model must support tool calling. A model without it answers from its own knowledge and never calls the tools.

## Prerequisites

* Ollama or vLLM installed, with a model that supports tool calling.
* Python 3 or Node.js with `tsx` to run the program.
* No Keenable key. The SDK searches without one. To raise the rate limit, set `KEENABLE_API_KEY` to an [API key](/api-keys).

## Tool definition (copy verbatim)

Ollama and vLLM take each tool as `type: "function"` with a nested `function` object holding `name`, `description` and `parameters`. That is the format of the Keenable SDK's `TOOLS`:

```json Chat Completions format theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
[
  {
    "type": "function",
    "function": {
      "name": "keenable_search",
      "description": "Search the web for current information. Returns ranked pages with their title, URL and extracted page text. Use this whenever the answer depends on recent events or facts you are unsure about.",
      "parameters": {
        "type": "object",
        "properties": {
          "query": {
            "type": "string",
            "description": "What to look for, described in natural language rather than keywords."
          },
          "site": {
            "type": "string",
            "description": "Optional. Restrict results to one domain, e.g. 'arxiv.org'."
          },
          "exclude_domains": {
            "type": "array",
            "items": {
              "type": "string"
            },
            "description": "Optional. Never return results from these hosts or their subdomains, e.g. 'pinterest.com'. Hosts only, no paths or wildcards. Up to 1,000."
          },
          "published_after": {
            "type": "string",
            "description": "Optional. Only pages published on or after this date (YYYY-MM-DD)."
          },
          "objective": {
            "type": "string",
            "description": "Optional. Use for multi-step or ambiguous searches; omit for simple lookups. In one to three plain sentences, say what the search is for, what the query leaves out (who, where, when, which sources count) and what earlier searches found. Don't restate the question or include personal or confidential details. At most 1,000 characters."
          },
          "disable_cards": {
            "type": "boolean",
            "description": "Optional. true returns ordinary web pages in place of Keenable's cards (results Keenable writes for prices, exchange rates or company facts, whose URLs expire after one day). Default false."
          },
          "moderation": {
            "type": "string",
            "enum": [
              "moderate",
              "strict"
            ],
            "description": "Filter unsafe results: 'moderate' or 'strict'. Leave it out for no moderation. Not supported for a URL query unless exclude_domains is set."
          }
        },
        "required": [
          "query"
        ]
      }
    }
  },
  {
    "type": "function",
    "function": {
      "name": "keenable_fetch",
      "description": "Fetch up to 20 web pages and return each one's main content as markdown. Use after keenable_search when a search snippet is not enough. Add a prompt to get back only the part you need from long pages.",
      "parameters": {
        "type": "object",
        "properties": {
          "urls": {
            "type": "array",
            "items": {
              "type": "string"
            },
            "minItems": 1,
            "maxItems": 20,
            "description": "The URLs of the pages to read, 1 to 20."
          },
          "max_chars": {
            "type": "integer",
            "minimum": 1,
            "description": "The most characters of content to return for each page."
          },
          "prompt": {
            "type": "string",
            "description": "An instruction applied to every page; each page's content is then only the answer to it. Use it to get one detail from long pages."
          },
          "max_age_hours": {
            "type": "number",
            "minimum": -1,
            "maximum": 720,
            "description": "How old Keenable's stored copy may be, in hours; an older copy is read again from the source. 0 reads every page live. -1 reads only the stored copy, never the live page; other negative values are refused."
          }
        },
        "required": [
          "urls"
        ]
      }
    }
  }
]
```

The loops below pass the SDK's `TOOLS` directly, so the definitions always match the SDK version you installed. If you paste the JSON instead, check the SDK column of the [arguments table](/tool-calling#tool-arguments): an older `run_tool_call` drops any argument its version doesn't offer.

## Run the loop with Ollama

Pull a model that supports tool calling. This page uses `qwen3`:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
ollama pull qwen3
```

Install the Keenable SDK and Ollama's SDK:

```bash TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install keenable ollama
```

```bash Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install keenable ollama
```

Save this program as `ollama-tools.mts` or `ollama_tools.py`. It asks a question, runs every tool call the model makes, and prints the answer:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable, KeenableError, TOOLS, runToolCall } from "keenable";
import ollama, { type Message, type Tool } from "ollama";

const keenable = new Keenable();

const messages: Message[] = [
  { role: "user", content: "What changed in the latest Node.js LTS release? Cite your sources." },
];

while (true) {
  const response = await ollama.chat({ model: "qwen3", messages, tools: TOOLS as Tool[] });
  messages.push(response.message);
  const calls = response.message.tool_calls ?? [];
  if (calls.length === 0) {
    console.log(response.message.content);
    break;
  }

  for (const call of calls) {
    let content: string;
    try {
      content = await runToolCall(keenable, call.function.name, call.function.arguments);
    } catch (error) {
      content = `Tool call failed: ${error instanceof KeenableError ? error.message : error}`;
    }
    messages.push({ role: "tool", tool_name: call.function.name, content });
  }
}
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import TOOLS, Keenable, KeenableError, run_tool_call
from ollama import chat

keenable = Keenable()

messages = [
    {"role": "user", "content": "What changed in the latest Node.js LTS release? Cite your sources."}
]

while True:
    response = chat(model="qwen3", messages=messages, tools=TOOLS)
    messages.append(response.message)
    if not response.message.tool_calls:
        print(response.message.content)
        break

    for call in response.message.tool_calls:
        try:
            content = run_tool_call(keenable, call.function.name, call.function.arguments)
        except KeenableError as exc:
            content = f"Tool call failed: {exc}"
        messages.append({"role": "tool", "tool_name": call.function.name, "content": content})
```

Run it with `npx tsx ollama-tools.mts` or `python ollama_tools.py` while Ollama is running. The program prints the model's final answer.

Ollama returns `arguments` as an object, which `run_tool_call` takes as is, and the tool message names the tool with `tool_name`. If a tool call fails, the loop sends the error message as the tool result so the model can retry. [Errors inside a tool call](/tool-calling#errors-inside-a-tool-call) lists what `run_tool_call` raises.

## Run the loop with vLLM

vLLM returns tool calls only when the server starts with `--enable-auto-tool-choice` and a `--tool-call-parser` that matches the model. For Qwen2.5 models the parser is `hermes`:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
vllm serve Qwen/Qwen2.5-7B-Instruct --enable-auto-tool-choice --tool-call-parser hermes
```

vLLM's [tool calling docs](https://docs.vllm.ai/en/latest/features/tool_calling/) list the parser for each model family, such as `llama3_json` for Llama 3.1 and `mistral` for Mistral models.

The server speaks the OpenAI Chat Completions API, so the loop on [Tool calling](/tool-calling#run-the-tool-calling-loop) runs against it unchanged. Point it at vLLM with these variables. vLLM ignores the key unless you started it with [`--api-key`](https://docs.vllm.ai/en/latest/serving/online_serving/openai_compatible_server):

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export OPENAI_BASE_URL=http://localhost:8000/v1
export OPENAI_API_KEY=unused
export OPENAI_MODEL=Qwen/Qwen2.5-7B-Instruct
```

To run the same loop against Ollama instead, set `OPENAI_BASE_URL=http://localhost:11434/v1/` and `OPENAI_MODEL=qwen3`. Ollama requires a key value but ignores it.

## Differences from other providers

| Compared with | What changes with Ollama and vLLM |
| - | - |
| [Anthropic](/tool-calling/anthropic) | No mapping: `TOOLS` goes in unchanged, and each result is its own `tool` message. No Anthropic key and no `max_tokens`. |
| [OpenAI](/tool-calling/openai) | The servers speak Chat Completions, so use the loop on [Tool calling](/tool-calling#run-the-tool-calling-loop) rather than the Responses API page. Tool calls depend on the model and, on vLLM, on the parser you start it with. |
| [Gemini](/tool-calling/gemini) | No server-side conversation: you append every message and resend the list. |
| [Mistral](/tool-calling/mistral) | Same tool format and message shape. Ollama's tool message names the tool with `tool_name` where Mistral's uses `name` and `tool_call_id`. |


---

# OpenAI web search tools with the Responses API
Source: https://docs.keenable.ai/tool-calling/openai

Give OpenAI models web search and page fetch as function tools on the Responses API: Keenable's tool definitions and a loop in Python and TypeScript.

An OpenAI model decides when to search the web or read a page, and your code runs each call with the Keenable SDK. This page uses the Responses API. For Chat Completions, pass the SDK's `TOOLS` unchanged and use the loop on [Tool calling](/tool-calling#run-the-tool-calling-loop).

## How the loop works

1. Your code sends the question and the Keenable tools to `client.responses.create`.
2. If the model wants the web, `response.output` holds one `function_call` item per call, each with a `name`, a `call_id` and `arguments` as a JSON string.
3. Your code runs each call with `run_tool_call` and sends one `function_call_output` item per call, with the matching `call_id`, in a new request that sets `previous_response_id`.
4. When the output holds no `function_call` item, `response.output_text` is the answer.

## Prerequisites

* An OpenAI API key in `OPENAI_API_KEY`.
* Python 3 or Node.js with `tsx` to run the program.
* No Keenable key. The SDK searches without one. To raise the rate limit, set `KEENABLE_API_KEY` to an [API key](/api-keys).

## Tool definition (copy verbatim)

Responses API function tools are flat: `name`, `description` and `parameters` sit next to `type`, with no nested `function` object. These are the Keenable SDK's definitions in that shape:

```json OpenAI Responses format theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
[
  {
    "type": "function",
    "name": "keenable_search",
    "description": "Search the web for current information. Returns ranked pages with their title, URL and extracted page text. Use this whenever the answer depends on recent events or facts you are unsure about.",
    "parameters": {
      "type": "object",
      "properties": {
        "query": {
          "type": "string",
          "description": "What to look for, described in natural language rather than keywords."
        },
        "site": {
          "type": "string",
          "description": "Optional. Restrict results to one domain, e.g. 'arxiv.org'."
        },
        "exclude_domains": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Optional. Never return results from these hosts or their subdomains, e.g. 'pinterest.com'. Hosts only, no paths or wildcards. Up to 1,000."
        },
        "published_after": {
          "type": "string",
          "description": "Optional. Only pages published on or after this date (YYYY-MM-DD)."
        },
        "objective": {
          "type": "string",
          "description": "Optional. Use for multi-step or ambiguous searches; omit for simple lookups. In one to three plain sentences, say what the search is for, what the query leaves out (who, where, when, which sources count) and what earlier searches found. Don't restate the question or include personal or confidential details. At most 1,000 characters."
        },
        "disable_cards": {
          "type": "boolean",
          "description": "Optional. true returns ordinary web pages in place of Keenable's cards (results Keenable writes for prices, exchange rates or company facts, whose URLs expire after one day). Default false."
        },
        "moderation": {
          "type": "string",
          "enum": [
            "moderate",
            "strict"
          ],
          "description": "Filter unsafe results: 'moderate' or 'strict'. Leave it out for no moderation. Not supported for a URL query unless exclude_domains is set."
        }
      },
      "required": [
        "query"
      ]
    },
    "strict": false
  },
  {
    "type": "function",
    "name": "keenable_fetch",
    "description": "Fetch up to 20 web pages and return each one's main content as markdown. Use after keenable_search when a search snippet is not enough. Add a prompt to get back only the part you need from long pages.",
    "parameters": {
      "type": "object",
      "properties": {
        "urls": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "minItems": 1,
          "maxItems": 20,
          "description": "The URLs of the pages to read, 1 to 20."
        },
        "max_chars": {
          "type": "integer",
          "minimum": 1,
          "description": "The most characters of content to return for each page."
        },
        "prompt": {
          "type": "string",
          "description": "An instruction applied to every page; each page's content is then only the answer to it. Use it to get one detail from long pages."
        },
        "max_age_hours": {
          "type": "number",
          "minimum": -1,
          "maximum": 720,
          "description": "How old Keenable's stored copy may be, in hours; an older copy is read again from the source. 0 reads every page live. -1 reads only the stored copy, never the live page; other negative values are refused."
        }
      },
      "required": [
        "urls"
      ]
    },
    "strict": false
  }
]
```

`strict` is `false` because the search tool has optional arguments, and OpenAI's strict mode requires every property to be listed in `required`. If you leave `strict` out, the Responses API tries to make the schema strict and falls back to non-strict when it can't.

The loop below builds this list from the SDK's `TOOLS` at run time, so the definitions always match the SDK version you installed. If you paste the JSON instead, check the SDK column of the [arguments table](/tool-calling#tool-arguments): an older `run_tool_call` drops any argument its version doesn't offer.

## Run the loop

Install the Keenable SDK and OpenAI's SDK:

```bash TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
npm install keenable openai
```

```bash Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
pip install keenable openai
```

Save this program as `openai-tools.mts` or `openai_tools.py`. It asks a question, runs every tool call the model makes, and prints the answer:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable, KeenableError, TOOLS, runToolCall } from "keenable";
import OpenAI from "openai";

const keenable = new Keenable();
const client = new OpenAI(); // reads OPENAI_API_KEY

// Responses API function tools are flat: no nested "function" object.
const tools: OpenAI.Responses.FunctionTool[] = TOOLS.map((tool) => ({
  type: "function",
  name: tool.function.name,
  description: tool.function.description,
  parameters: tool.function.parameters,
  strict: false,
}));

let response = await client.responses.create({
  model: "gpt-6.2-astra",
  tools,
  input: "What changed in the latest Node.js LTS release? Cite your sources.",
});

while (true) {
  const calls = response.output.filter(
    (item): item is OpenAI.Responses.ResponseFunctionToolCall => item.type === "function_call",
  );
  if (calls.length === 0) {
    console.log(response.output_text);
    break;
  }

  const outputs: OpenAI.Responses.ResponseInputItem.FunctionCallOutput[] = [];
  for (const call of calls) {
    let output: string;
    try {
      output = await runToolCall(keenable, call.name, call.arguments);
    } catch (error) {
      output = `Tool call failed: ${error instanceof KeenableError ? error.message : error}`;
    }
    outputs.push({ type: "function_call_output", call_id: call.call_id, output });
  }
  // The server keeps the conversation: send only the outputs and the previous response's ID.
  response = await client.responses.create({
    model: "gpt-6.2-astra",
    tools,
    input: outputs,
    previous_response_id: response.id,
  });
}
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import TOOLS, Keenable, KeenableError, run_tool_call
from openai import OpenAI

keenable = Keenable()
client = OpenAI()  # reads OPENAI_API_KEY

# Responses API function tools are flat: no nested "function" object.
tools = [
    {
        "type": "function",
        "name": tool["function"]["name"],
        "description": tool["function"]["description"],
        "parameters": tool["function"]["parameters"],
        "strict": False,
    }
    for tool in TOOLS
]

response = client.responses.create(
    model="gpt-6.2-astra",
    tools=tools,
    input="What changed in the latest Node.js LTS release? Cite your sources.",
)

while True:
    calls = [item for item in response.output if item.type == "function_call"]
    if not calls:
        print(response.output_text)
        break

    outputs = []
    for call in calls:
        try:
            output = run_tool_call(keenable, call.name, call.arguments)
        except KeenableError as exc:
            output = f"Tool call failed: {exc}"
        outputs.append({"type": "function_call_output", "call_id": call.call_id, "output": output})
    # The server keeps the conversation: send only the outputs and the previous response's ID.
    response = client.responses.create(
        model="gpt-6.2-astra",
        tools=tools,
        input=outputs,
        previous_response_id=response.id,
    )
```

Run it with `npx tsx openai-tools.mts` or `python openai_tools.py`. The program prints the model's final answer. The question asks for sources, so the answer names the pages the model read.

`previous_response_id` makes OpenAI keep the conversation between requests, so each follow-up sends only the tool outputs. To keep the conversation on your side instead, append `response.output` and your `function_call_output` items to an input list and send the whole list each time. If a tool call fails, the loop sends the error message as the output so the model can retry. [Errors inside a tool call](/tool-calling#errors-inside-a-tool-call) lists what `run_tool_call` raises.

## Differences from other providers

| Compared with | What changes on the Responses API |
| - | - |
| [Anthropic](/tool-calling/anthropic) | The schema goes under `parameters`. Arguments arrive as a JSON string, which `run_tool_call` decodes. There is no error flag on a `function_call_output`, so the error goes in the `output` text. |
| [Gemini](/tool-calling/gemini) | Same flat tool shape and the same server-side conversation, through `previous_response_id` instead of `previous_interaction_id`. Gemini's arguments arrive as an object. |
| [Mistral](/tool-calling/mistral) | Mistral and Chat Completions take the SDK's `TOOLS` unchanged. The Responses API needs the flat shape above. |
| [Open models](/tool-calling/open-models) | Chat Completions is the most widely supported endpoint on Ollama and vLLM, so use the loop on [Tool calling](/tool-calling#run-the-tool-calling-loop) with their base URL. |
