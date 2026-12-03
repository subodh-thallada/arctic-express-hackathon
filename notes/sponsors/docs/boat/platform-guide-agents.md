<!-- Source: https://docs.boat.dev/platform-guide/agents | fetched 2026-12-02 | verbatim copy -->

# Agents in your product
Source: https://docs.boat.dev/platform-guide/agents

Use the integrated agents in your product with your users' keys, or drive the sandbox from your own agent (LangChain, your daemon) over the API.

## Use the integrated agents

Before you write an agent loop, look at what the sandbox already runs.

* `boat prompt` drives seven coding agents: Claude Code, Codex, pi, OpenCode, Prime Agent, Kimi Code and Mistral Vibe. See [harnesses and models](/integrated-agents/harnesses-and-models).
* It has memory, parallel conversations, streaming events and a model choice for each prompt.
* For most platforms, it replaces the [daemon](#bring-your-own-harness-the-daemon-pattern).

[Integrated agents](/integrated-agents) explains how it works and every way to customize it. These tips matter when you build a product on it:

* **Use your user's key, not yours.** Create the sandbox with `--no-env`. Pass the user's key as a per-sandbox variable: `-e ANTHROPIC_API_KEY=…`, `-e OPENAI_API_KEY=…`. Every harness reads it. The full list of variables is in [Keys and subscriptions](/integrated-agents/keys#use-the-keys-of-your-users). Nothing of your account is on the sandbox. Keys are per sandbox. So users whose keys must stay apart get their own sandbox ([patterns 1 and 3](/platform-guide/patterns)). A sandbox that you pay for can serve many users through conversations ([pattern 2](/platform-guide/patterns#pattern-2-one-always-on-sandbox-per-user)).
* **Use one conversation for each user session.** `POST /prompt` with `new: true` returns a `conversationId`. Store it with the session. Send it back as `conversationId` with each later message. Conversations run in parallel on one sandbox, and each one has its own memory. They stay after a stop and resume. So pattern 3 works without changes: resume the sandbox, then prompt the same conversation.
* **Add an agent and model picker.** A selector in your UI maps directly to the `provider` and `model` fields of `POST /prompt`. A switch in the middle of a conversation keeps the history. Users can change their choice for each message.
* **Stream to your UI.** `GET /events/stream` sends the reply text while the model writes it, and structured events for prompts, responses and tool calls. Each line has its `conversationId`. Filter with `conversation` to show each user only their own session. See [Stream events](/integrated-agents/conversations#stream-events).
* **Add a stop button.** `POST /interrupt` with `conversation` stops the turn of one user. The other conversations keep running. To change the task without a stop, use [`POST /steer`](/integrated-agents/steering).
* **Add house rules, tools and MCP servers.** The agents read usual config files from the sandbox home: `AGENTS.md`, `CLAUDE.md`, MCP registrations and skills. Put yours in a [saved snapshot](/snapshots/templates) once, and every sandbox that starts from it has them. Put per-user rules in the prompt or in per-user sandboxes. See [Customize the harness](/integrated-agents/customize).
* **Send attachments.** `boat prompt --attach` puts the user's files under `~/attachments` on the sandbox. It sends images inline to vision models. From a backend, write the file with the [file endpoint](/api/reference/agent/write-sandbox-file), and give its path in the prompt.

## Bring your own harness: the daemon pattern

You do not have to use the integrated agents. Your harness can run in your own infrastructure, or you can want full control of the agent loop. Then put a small HTTP daemon in the sandbox and talk to it directly:

1. **Install it.** Copy the binary in with `boat scp`, or put it in a [saved snapshot](/snapshots/templates).
2. **Keep it alive.** Run it as an [always-on systemd service](/long-running-tasks/always-on-services#run-an-always-on-service). It then survives stop, resume and fork.
3. **Expose it.** `host <port> --private` gives it a stable HTTPS URL that a `_token` protects. Use that token as the credential of the daemon. Store it in your backend.
4. **Drive it** from your backend over plain HTTPS. Your harness sends work. The daemon runs it with full access to the machine and streams the results back.

### Without a daemon

Your own agent can drive the sandbox directly over the API. Examples are a LangChain agent or an agent on your laptop. Give it one tool that runs a command:

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
curl -sS -X POST "https://boat.dev/api/v1/sandboxes/$BOAT_ID/commands" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"command":"npm test","cwd":"my-app","timeoutSeconds":300}'
# {"exitCode":0,"stdout":"...","stderr":"...","timedOut":false,...}
```

A command stops after 30 seconds by default and 600 seconds at most. For a longer command, pass `"detached": true` and read [Background commands](/long-running-tasks/background-commands).

The endpoints:

| Task | Endpoint |
| - | - |
| Run any command in the sandbox | [`POST /sandboxes/{sandboxId}/commands`](/api/reference/agent/execute-sandbox-command) |
| Read and write data | File endpoints: [read](/api/reference/agent/read-sandbox-file), [write](/api/reference/agent/write-sandbox-file) |
| Lifecycle, prompts, events, desktop, snapshots | Dedicated endpoints |
| In-sandbox tools such as `host` | Run their commands through the commands endpoint |

A daemon is useful when you need streaming, concurrency, or less latency than one-shot commands give.
