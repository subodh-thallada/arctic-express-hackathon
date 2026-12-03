<!-- Source: https://kiro.dev/docs/crew/security.md | fetched 2026-12-02 | verbatim copy -->

> ## Documentation Index
> Fetch the complete documentation index at: https://kiro.dev/llms.txt
> Use this file to discover all available pages before exploring further.

# Security

> How Crew protects your system. Sandbox modes, tool approval, denied commands, credential redaction, fleet governance, and audit.

Crew gives an AI agent real tool access — file reads, shell commands, web browsing. The security model is defense-in-depth: multiple independent layers, each enforced at the runtime boundary rather than relying on prompt instructions alone.

## What's protected

Every tool call passes through these checks in order:

1. **Owner lock** — channel gateway rejects unauthorized users before the message reaches a session
2. **Denied commands** — built-in and configured patterns block destructive operations (checked before asking for approval)
3. **Governance ceiling** — Policy ∩ Profile (tightest-wins) — cannot be loosened by the agent or app
4. **Sensitive paths and sandbox masks** — direct file tools block protected paths, and the OS sandbox masks protected credential locations from subprocesses
5. **Tool approval** — interactive review, trust escalation, or Autopilot (only fires after deny checks pass)
6. **Input validation** — MCP schemas, type checks, length limits, unicode normalization
7. **OS sandbox** — process-level filesystem isolation via Linux namespaces or macOS Seatbelt
8. **Output redaction** — credential patterns scrubbed from response before reaching any chat surface

The security event log records every decision at every step. It is cross-cutting, not a sequential gate.

## Sandbox modes

The OS sandbox hides credential paths from agent subprocesses. Configure from **Settings → Security** or via `kirocrew config set agent.sandbox <mode>`.

| Mode | What's hidden | What's accessible | Best for |
|---|---|---|---|
| `auto` (default) | `.gnupg`, `.gcloud`, `.azure`, `.docker` | `.aws`, `.ssh`, `.kube` | Most users — allows git-over-SSH and AWS CLI |
| `strict` | All of the above + `.aws`, `.ssh`, `.kube` | Only `~/.ssh/known_hosts` | Locked-down deployments |
| `off` | Nothing | Everything | When you understand the trade-off |

On Linux the sandbox uses user/mount namespaces. On macOS it uses Seatbelt profiles.

### Read-only folders

In Kiro Crew 0.13.0 or later, `agent.sandbox_readonly_paths` (default `[]`) lists absolute folders the sandboxed agent may read but never write. `agent.sandbox_readonly_exceptions` (default `[]`) keeps chosen folders inside them writable; each must lie strictly inside a listed folder. The OS sandbox enforces both: a read-only bind mount on Linux, and a write deny in the macOS sandbox profile. Neither applies when `agent.sandbox` is `off`, on Windows, or when Kiro CLI's own sandbox runs the agent on macOS. A change applies to sessions you start after it. A path that does not exist, is relative, or is `/` is skipped with a security warning. Kiro Crew's own masks and seals always win, so an entry cannot expose a hidden path.

The sandbox is fail-closed when Crew cannot apply it. On Linux, this includes `armv7l`, `riscv64`, `ppc64le`, and `s390x`, or a libc without `prctl`. On Windows, it applies when Kiro CLI's internal sandbox is off. In these cases, Crew refuses to start the agent unless you explicitly set `agent.sandbox` to `off` or set `agent.sandbox_allow_unsandboxed_exec` to `true`.

**⚠️ Warning:** The command gate does not protect credential paths by matching their spellings in shell text. Sandbox bind masks are the subprocess boundary. Keep `agent.sandbox` set to `auto` or `strict` if you rely on that protection.

## Tool approval

Control how the agent gets permission to run tools. Configure from **Settings → Security** or the per-session Autopilot toggle. When Crew blocks a call, its refusal tells the agent which action is allowed instead of leaving it to retry the same request.

| Level | What happens |
|---|---|
| **Automatic** (default) | Tool calls that pass the deny, governance, and sandbox gates proceed without an individual prompt |
| **Interactive** | Tool calls ask for approval on a surface that can present the prompt |
| **Trust this command** | Session-scoped auto-approval for this exact tool and arguments |
| **Trust this tool** | Session-scoped auto-approval for the tool with any args |
| **Autopilot** | All tools auto-approved for this session (deny rules still apply) |

Denied commands and sensitive-path blocks are never bypassed — even in Autopilot mode.

### Bulk approval and per-call reject

When several tool calls wait on you at once, one click approves or rejects all of them. The confirmation lists every command it covers.

You can also reject a single call and keep reviewing the rest, rather than declining the entire batch. A rejection applies only to that call, so the agent can revise it and ask again.

If a restart ends an active time-limited auto-approve grant, Crew reports that the grant was dropped. If a tool call is declined by the host rather than a person, Crew names the cause, such as an expired approval, exhausted turn budget, or failed Slack delivery.

Long shell commands show a readable summary of what the command does. The verbatim command is one hover away.

### Harness caveats

When you use the Claude Code harness, a tool already pre-approved in Claude's own settings bypasses Crew's approval flow. Crew's deny rules and audit log do not observe that call. Codex refuses to start when `agent.sandbox` is `off`, because Crew remains its OS-level sandbox boundary.

### Approvals in the CLI

`kirocrew chat` displays tool permission prompts inline. Turns no longer hang silently until they time out when running from the terminal.

## Denied commands

Built-in patterns block destructive operations and common credential-exfiltration paths before approval. Examples:

- `rm -rf /`, `rm -rf ~`
- `git push` to protected branches (main, mainline)
- `cat ~/.aws/credentials`, `cat ~/.ssh/id_rsa`
- `curl 169.254.169.254` (IMDS metadata)
- `aws ec2 terminate-instances`, `cdk destroy`, `DROP TABLE`
- `echo $AWS_SECRET*`, credential-revealing commands

The matcher continues to enforce deny rules through shell quoting, escapes, command substitution, and wildcard-spelled program names. It no longer blocks ordinary work just because it resembles a risky command: recursive `grep` in a worktree, a `cd` followed by a pipe, and heredocs containing backticks run normally.

Manage rules from **Settings → Security → Denied Commands**. In Kiro Crew 0.13.0 or later, custom deny patterns can be edited and sorted A to Z. Setting `agent.deny_override` (default `true`) to `false` refuses every shell command a deny rule blocks in a dashboard chat you drive, with no override card and no wait. It takes effect without a restart. You can disable eligible individual rules by ID, disable all non-pinned rules, or add custom patterns. Rules contributed by your edition are tagged in the list and can also be switched off by ID.

**ℹ️ Info:** Denied commands are enforced at Crew's own tool gate, not inside the agent config. Editing a kiro-cli agent config cannot weaken these rules.

## Credential protection

Credentials are protected at multiple levels:

- **Sensitive paths blocked** — the agent cannot read `.aws`, `.ssh`, `.gnupg`, `.env`, and other credential files through tool calls
- **Output redaction** — AWS keys, private key headers, Slack tokens, GitHub tokens, database connection URIs, and 15+ other credential patterns are scrubbed from every output surface before reaching chat
- **Redaction before truncation:** credentials are redacted before long text is shortened, so a secret that straddles a truncation boundary never leaks into audit rows, logs, dashboard payloads, or Hook output
- **Safe diagnostic output:** logs escape control characters, and sign-in URLs with valid authorization parameters are not rejected as bare secrets
- **Environment scrubbing** — sensitive environment variables are stripped from agent subprocesses

## Secrets vault

Secrets live in an encrypted vault instead of your config file. Manage them from **Settings → Secrets** in the dashboard: values stay masked in the UI and are never sent to the browser, so the dashboard shows only each secret's name.

- **Encrypted at rest**: the vault stores each value under authenticated encryption, keyed to a local key file
- **Masked in the UI**: the Settings API returns only secret names, so no stored value is sent to the browser through the secrets management surface
- **Withheld from agents**: a fixed list of credential environment key names is scrubbed from agent subprocesses

### Reference a secret from an MCP server

An MCP server's environment can name a stored secret as `secret://NAME`. The value is resolved from the vault at spawn time, so the secret never sits in on-disk config:

```json
{
  "mcpServers": {
    "example": {
      "command": "example-server",
      "env": {
        "API_TOKEN": "secret://EXAMPLE_API_TOKEN"
      }
    }
  }
}
```

If the named secret is missing from the vault, the spawn fails rather than starting the server without it.

### Credential and blocked-link cards

When a reply would expose a credential, Crew replaces it with a lock tag. Select the tag to open a card that names what matched, where it came from, and the safe path for that source. A vault entry points you to **Settings → Secrets** instead of revealing its value.

A link blocked by the outbound-data checks gets a warning tag. Select **Inspect**, then expand **Review full URL** before choosing an action. **Open once** asks for confirmation and saves nothing. **Allow for this host** saves the host for the current workspace and relaxes only long-query and encoded-data checks. Credential checks stay active. Remove the allow with **Undo** or under **Settings → Security → Redaction**.

### Redaction in dashboard file views

**Redact credentials in files the dashboard opens for you** is on by default under **Settings → Security**. It applies to the Chat Files tab plus Library and Artifacts previews. Turning it off shows those files as written in your dashboard. Conversations and every messaging channel remain redacted.

### Approval floor and owner-written auto-approve lists

An approval is checked again against the live denied-command and protected-path rules before execution. This check applies to approvals from the dashboard, channels, and subagents. A refused call does not run and is recorded as `rejected_transport_floor`.

`mcp.honour_auto_approve` is on by default. Tools named in an owner-written `autoApprove` list inside `mcp.json` or an agent file skip the approval card and Crew's tool gate. They also bypass the approval floor and `PreToolUse` hooks. A governance ceiling can remove these lists regardless of this setting.

Set the key to `false` and restart the Gateway to return every tool its server does not declare safe to Crew's gate. The change does not affect a running Gateway. An app's own auto-approve list is never honored.

### Batch write guard

`hooks.batch_write_guard` is on by default in Kiro Crew 0.13.0 or later. It refuses a write-class tool call sent in the same parallel batch as a read-class call, when the write quotes an id or value the agent has not seen yet. It guards against guessed arguments and is not a security control; the security floor runs first. Set it to `false` to turn it off.

### Safety switches

**Settings → Security → Safety switches** lets the owner turn `mcp.protect_kiro_permission_rules` (default `false`) and `mcp.honour_auto_approve` on and off. See [Settings → Advanced](https://kiro.dev/docs/crew/configuration.md#settings--advanced).

### Config paths the agent cannot rewrite

A sandboxed agent process on Linux or macOS cannot rewrite `config.json` or `config.local.json`. Crew's file editor cannot rewrite `~/.kiro/settings/mcp.json`, and Windows directory junctions receive the same protected-path checks as symlinks.

### Review config edits made outside Kiro Crew

On a Linux host with the sandbox, in Kiro Crew 0.13.0 or later, an unrecognized external change to `config.json`, `config.local.json`, `denied_commands.json`, or `computer_use.json` waits for you to **Apply** or **Discard** it. A bell note and a dot in Settings lead to a card in **Settings → Security** that lists each changed key. A Gateway without the dashboard can run `kirocrew config pending apply` or `kirocrew config pending discard`. An older `config.json` that changes only usage-data or dashboard-appearance settings is accepted, and a save interrupted by a crash or restart does not leave later settings saves pending.

## Owner lock

Each messaging channel is locked to authorized users:

- **Slack** — `KIROCREW_OWNER_ID` (single owner)
- **Discord** — deny-by-default allowlist of user IDs
- **Telegram** — allowlist of numeric user IDs
- **Teams** — allowlist of Azure AD emails / object IDs
- **Webex** — allowlist of emails
- **WeCom** — allowlist of userids (or explicit `allow_all_users` opt-in)
- **WeChat** — allowlist of user IDs (default denies everyone)
- **WhatsApp**: the linked account is the operator. Direct-message access follows `whatsapp.dm_policy`; configured groups admit only the operator and numbers in `whatsapp.allowed_wa_ids`. Other admitted senders use separate sessions without tools on the Kiro backend; other agent backends refuse their turns.
- **iMessage**: deny-by-default with an explicit handle allowlist (macOS only)
- **Feishu (Lark)**: allowlist of authorized users
- **Dashboard** — token-authenticated (every request requires a valid token)

Non-authorized messages are silently dropped and recorded in the audit log.

## Governance

Optional policy and profile files compose with a tightest-wins model. A running app or agent can narrow the allowed scope but cannot loosen the ceiling. In every sandbox mode, the security policy, admission policy, profiles, and denied-command list are mounted read-only, so a sandboxed script, Hook, or command cron cannot rewrite those controls.

- **Policy** — enterprise-level ceiling (loaded from `~/.kiro/crew/security_policy.json`)
- **Profile** — per-surface or per-task narrowing (loaded from `~/.kiro/crew/profiles/`)
- **Effective** = Policy ∩ Profile (tightest wins)

### Remote fleet policy

Administrators can publish one `security_policy.json` at a URL and have every host fetch, cache, and periodically refresh it. A policy change takes effect fleet-wide without a restart or a host visit. If the source is unreachable, hosts keep using the cached copy. A document that fails validation is rejected rather than lowering the running ceiling.

**⚠️ Warning:** A misspelled `sandbox` key in a security policy now fails validation and blocks the policy from loading. A malformed `publish` section denies publishing rather than silently dropping its restriction. Check policy files with `kirocrew policy validate` after edits.

### Enterprise MCP governance

On an enterprise Kiro account with an administrator-configured MCP registry, org-level MCP controls take effect, including version pins. Personal accounts are not affected.

### Bring your own identity provider

Administrators can authorize their own OAuth providers by configuration, without waiting for a release to add one.

Inspect from the CLI:

```bash
kirocrew policy show        # display effective policy
kirocrew policy validate    # check policy files for errors
kirocrew policy explain     # explain how a tool call would be evaluated
```

## Approve a flagged file delivery

When `file_send` finds content shaped like a credential, it refuses delivery and names the review path. The dashboard owner can arm the one-time approval under **Settings → Security**, inspect the destination and file, then run this command directly on the Gateway host:

```bash
kirocrew file-delivery approve
```

The agent cannot complete this host step for itself. The command is refused while Computer Use is enabled, preventing an agent from simulating the operator's approval through keyboard automation. The approval is scoped to the armed request; it is not a general bypass for future files.

## SSH agent forwarding by consent

Git over SSH and SSH-backed commit signing can use the operator's `SSH_AUTH_SOCK` inside an agent sandbox only after an explicit keystone consent. The socket permits use of keys held by the SSH agent; it does not copy private key material into the sandbox. Code the agent runs can use any identity exposed by that socket, so forwarding is off by default.

Create `~/.kiro/crew/ssh_auth_sock_consent.json` from your own terminal, outside the agent sandbox:

```json
{"enabled": true}
```

There is no agent-facing setting or CLI toggle for this authorization. Every other sensitive environment variable remains scrubbed, and strict sandbox mode continues to hide the key files themselves.

## Audit

Every tool call, approval, denial, and security event is recorded. Inspect from the CLI:

```bash
kirocrew security events    # view recent security events
kirocrew security audit     # view the audit trail
kirocrew security verify    # verify audit-log integrity
```

The audit trail can be reviewed from the dashboard under **Settings → Security**.

**ℹ️ Info:** The audit signing key (`sel_hmac.key`) is never included in snapshots. It is regenerated on restore so audit-log HMACs stay bound to the host that wrote them.

## Best practices

- Keep `agent.sandbox` at `auto` or `strict` — don't run with `off` unless you have a specific reason
- Use Autopilot sparingly — it's convenient but removes the human gate for tool calls
- Don't paste credentials into chat — redaction catches output, but input is your responsibility
- Review denied-command customizations — disabling deny rules weakens protection
- Use governance profiles for shared/team deployments to enforce a ceiling

For the full security architecture including implementation details, see the [KiroCrew repository](https://github.com/kirodotdev/KiroCrew).
