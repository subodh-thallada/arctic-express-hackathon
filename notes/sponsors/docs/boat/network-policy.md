<!-- Source: https://docs.boat.dev/network-policy | fetched 2026-12-02 | verbatim copy -->

# Network policy
Source: https://docs.boat.dev/network-policy

Limit what a sandbox can connect to, and who can connect to it. boat enforces the policy on the host, outside the sandbox, also against root.

Data can leave a sandbox in three ways. A network policy closes each one.

```text theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
internet ──2──▶ ┌─────────┐ ──1──▶ any site
                │ sandbox │
                └─────────┘ ──3──▶ boat API
```

| Way out | What closes it | Read |
| - | - | - |
| 1. Code in the sandbox calls out to a site | Outbound: `deny` or `allow` | [Outbound](/network-policy/outbound) |
| 2. Someone connects to a port of the sandbox | Inbound: `boat-only`, with or without a list of your addresses | [Inbound](/network-policy/inbound) |
| 3. Code calls the boat API with another key | Automatic with `deny` or `allow` | [The boat API](/network-policy/outbound#the-boat-api) |

Without a policy, a sandbox is open in both directions.

## Quick path

```bash One sandbox theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat new --network deny --inbound boat-only
boat new --network deny --allow-from me     # boat only, and SSH from your address
boat network get bx_f7k2q9hd
boat network set bx_f7k2q9hd allow --allow github.com --allow '*.npmjs.org'
```

```bash Every sandbox of an environment theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat env set base --network deny --inbound boat-only
boat env upgrade base     # also move the sandboxes that already exist
```

```bash curl theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
curl -sS -X PUT "https://boat.dev/api/v1/sandboxes/bx_f7k2q9hd/network" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"mode":"deny","inbound":"boat-only"}'
```

In the dashboard, use the **Network** section of a sandbox or of an environment.

The CLI commands need boat 1.0.106 or later. Run `boat self-update`. The SDKs need 1.13.1 or later.

> [!WARNING]
>
> A key needs the `network.write` action to change a policy. Only the `admin` preset holds it. Read [Who can change it](/network-policy/reference#who-can-change-it).

## Learn more

> [card] [Outbound](/network-policy/outbound)
>
> Block every connection, or allow a list of domains and IP ranges.

> [card] [Inbound](/network-policy/inbound)
>
> Let only boat and your own addresses connect. Code inside cannot make a port public.

> [card] [Environments and organizations](/network-policy/environments)
>
> Set one policy for many sandboxes, and roll out a change.

> [card] [Run untrusted code](/network-policy/untrusted-code)
>
> The full setup, step by step.

> [card] [Reference](/network-policy/reference)
>
> Status, permissions, errors and limits.

## Related

* [Security and isolation](/security)
* [Firewall rules inside a sandbox](/hosting/firewall)
* [Set a network policy (API)](/api/reference/sandboxes/set-network-policy)
