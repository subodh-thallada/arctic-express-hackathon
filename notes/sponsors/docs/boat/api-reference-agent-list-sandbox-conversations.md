<!-- Source: https://docs.boat.dev/api/reference/agent/list-sandbox-conversations | fetched 2026-12-02 | verbatim copy -->

# List conversations
Source: https://docs.boat.dev/api/reference/agent/list-sandbox-conversations

openapi/boat-v1.yaml GET /sandboxes/{sandboxId}/conversations
Every conversation on the sandbox, most recently prompted first, with what you need to pick one: how many prompts it holds, whether a turn is running in it right now, the last harness and model it ran on, a preview of its last prompt, and `current`, the one a `POST /prompt` without `new` or `conversationId` would continue. Pass an `id` back as `conversationId` on `POST /prompt` to resume that thread, or as `conversation` on `POST /steer`, `POST /interrupt` and `GET /events` to scope those. See [Integrated agents](/integrated-agents).
