<!-- Source: https://docs.boat.dev/platform-guide | fetched 2026-12-02 | verbatim copy -->

# Sandbox per user: build a platform
Source: https://docs.boat.dev/platform-guide

Give each of your users a sandbox: run their agents, previews, and workspaces on boat. Architectures, costs, and provisioning patterns.

This guide is for builders of products like Lovable, Devin, or agent platforms. In these products, your product makes a sandbox for each of your own users.

The [Terms of Service](https://boat.dev/terms#tos-8) allow this, and you do not need our approval. You are responsible for what your users do in their sandboxes.

Such a platform needs:

* Persistent files and context for each user or project.
* An agent that works inside the workspace and can debug anything. Each sandbox has seven coding agents. See [Integrated agents](/integrated-agents).
* A private preview URL of what the user builds.
* A controlled sandbox cost for each user.

In all cases, you run your own backend and database. You control boat through the [API](/api/v1) or the [SDKs](/sdks/overview).

## The two rules

1. **Always create user sandboxes with `--no-env`** (`noEnv: true`). A no-env sandbox gets none of the secrets or credentials of your account. It cannot act on your account or on other sandboxes. Give the sandbox what it needs explicitly with `--env`. See [No-env sandboxes](/environments#safe-for-third-parties).
2. **Tag each sandbox** with per-sandbox environment variables. Your backend then knows which sandbox is which.

> [!TIP]
>
> You do not have to remember `--no-env` on every call. Use an environment that is safe for third parties for your user sandboxes. A new environment is safe for third parties unless you say otherwise. Every sandbox that uses it then gets the same protection. The protection stays after forks and resumes, and your backend does not pass a flag.
>
> ```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
> boat env new users --safe-for-third-parties true
> boat new --environment users --env TENANT_ID=acme
> ```
>
> See [Environments](/environments).

```bash CLI theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat new --no-env --no-auto-stop --env TENANT_ID=acme
```

```bash curl theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
curl -sS -X POST "$BOAT_API_BASE/sandboxes" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"ttlSeconds":null,"noEnv":true,"env":{"TENANT_ID":"acme"}}'
```

```ts TypeScript theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
await sandbox.create({ ttlSeconds: null, noEnv: true, env: { TENANT_ID: "acme" } });
```

```python Python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
sandbox.create(create_sandbox_request=CreateSandboxRequest(ttl_seconds=None, no_env=True, env={"TENANT_ID": "acme"}))
```

Wait for the sandbox to reach `ready` or `idle` before you run commands in it. boat enforces this:

| When you send a command | boat answers |
| - | - |
| While the sandbox provisions | A retryable 409 `sandbox_starting` error |
| Earlier in provisioning | 409 `machine_not_running` |

Do not race the start. A command sent too early also runs before boat applies your `env`.

## Choose a pattern

| Pattern | Isolation | Cost | Use it when |
| - | - | - | - |
| [1. One always-on sandbox per project](/platform-guide/patterns#pattern-1-one-always-on-sandbox-per-project) | Full | About \$26/month per project on `default` | The project has real traffic, or the user pays enough to cover it. |
| [2. One always-on sandbox per user](/platform-guide/patterns#pattern-2-one-always-on-sandbox-per-user) | Projects of one user share a machine | About \$26/month per user | A user has up to 5 to 10 fullstack projects. |
| [3. Stop and resume around usage](/platform-guide/patterns#pattern-3-stop-and-resume-around-usage) | Full | \$1 to \$5 per month for a typical user | Most platforms end up here. |

## Learn more

> [card] [Sandbox-per-user patterns](/platform-guide/patterns)
>
> Three ways to run sandboxes for your users, with costs, delete and refused stops.

> [card] [Agents in your product](/platform-guide/agents)
>
> Use the integrated agents, or bring your own harness with a daemon.

> [card] [Templates and sizing](/platform-guide/templates-and-sizing)
>
> Use a saved snapshot as a template for each user. Plan concurrency and start limits.

## Related

* [Integrated agents](/integrated-agents)
* [Run many agents in parallel](/recipes/parallel-agents)
* [Environments](/environments)
* [Pricing](/pricing)
* [Billing](/billing)
* [Snapshots](/snapshots)
* [Public URLs](/hosting)
* [FAQ](/faq)
