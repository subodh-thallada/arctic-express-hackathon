<!-- Source: https://docs.boat.dev/api/reference/agent/prompt-sandbox-agent | fetched 2026-12-02 | verbatim copy -->

# Prompt the agent
Source: https://docs.boat.dev/api/reference/agent/prompt-sandbox-agent

openapi/boat-v1.yaml POST /sandboxes/{sandboxId}/prompt
Queue a natural-language work item for an agent harness (Codex, Claude Code, pi, OpenCode, or Prime Agent) inside the sandbox. Observe progress with `GET /sandboxes/{sandboxId}/events`.

A Sandbox runs many conversations in parallel. Set `new: true` to start a fresh one, `conversationId` to continue a specific one, or omit both to continue the most-recently-active conversation; the response returns the `conversationId`. See [Integrated agents](/integrated-agents).
