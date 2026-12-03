<!-- Source: https://docs.boat.dev/network-policy/environments | fetched 2026-12-02 | verbatim copy -->

# Environments and organizations
Source: https://docs.boat.dev/network-policy/environments

Set one network policy for every sandbox of a personal or organization environment, and roll a change out to running sandboxes.

## Set it

```bash CLI theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat env set base --network deny --inbound boat-only
boat env set base --allow-from 192.0.43.7     # boat only, and SSH from this address
boat env set base --network allow --allow github.com --allow '*.npmjs.org'
boat env set base --network none        # remove the policy
boat env info base
```

```bash curl theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
curl -sS -X PUT "$BOAT_API_BASE/environments/$ENV_ID" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"network":{"mode":"deny","inbound":"boat-only"}}'
```

```ts TypeScript theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
await boat.updateEnvironment({
  environmentId: envId,
  network: { mode: "deny", inbound: "boat-only" },
});
```

```python Python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
from boat_sdk.models.environment_network_policy import EnvironmentNetworkPolicy
from boat_sdk.models.update_sandbox_environment_request import UpdateSandboxEnvironmentRequest

boat.update_environment(env_id, UpdateSandboxEnvironmentRequest(
    network=EnvironmentNetworkPolicy(mode="deny", inbound="boat-only"),
))
```

`$BOAT_API_BASE` is `https://boat.dev/api/v1`. Get `$ENV_ID` from `GET /environments`. In the API, `"network": null` removes the policy.

An environment also takes the list of inbound addresses: `"network":{"inbound":"boat-only","inboundAllow":["192.0.43.7"]}`. The rules are the same as on a sandbox. [`GET /caller-address`](/api/reference/account/get-caller-address) gives your address. Read [Let your own addresses in](/network-policy/inbound#let-your-own-addresses-in).

## Which policy applies

```text theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
Policy on the sandbox?      ─yes─▶ that policy
      │ no
Policy on its environment?  ─yes─▶ the environment's
      │ no
    open
```

`boat network get <id>` shows which one applies: `source` is `sandbox`, `environment` or `default`.

* When you set one side on a sandbox, the sandbox gets a policy of its own. It then stops following its environment.
* To follow the environment again, run `boat network set <id> environment`.
* `--no-env` and safe for third parties do not change the policy. The sandbox still follows its environment.

## Roll out a change

A saved change applies to sandboxes that start after it. To move the others, upgrade:

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat env upgrade base
```

| Sandbox | After the upgrade |
| - | - |
| Running, follows the environment | Has the new policy now |
| Stopped, follows the environment | Has the new policy before its next start |
| Has a policy of its own | Keeps it |

A sandbox that cannot take the policy stays as it is. The answer counts it in `failed` and gives the cause in `failures`. Read [Errors](/network-policy/reference#errors).

## Organization environments

Add `--org <org>` to the commands, or `?org=<org>` in the API.

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat env set agents --org acme --network allow --allow api.anthropic.com --allow github.com
boat --org acme new --environment agents
```

| Role | Can do |
| - | - |
| Owner or admin | Set the policy of the environment, and of any sandbox in it |
| Member | Use the environment. Their sandboxes follow its policy. |

While the environment sets a policy, a member cannot give a sandbox another policy. boat answers `403 network_policy_managed`. The same rule applies to a move to another environment, and to a new sandbox from a saved snapshot. One move is allowed: to an environment of the same organization that sets a policy.

> [!NOTE]
>
> An organization cannot force its members to use one environment. To keep members out of an environment, [limit who can use it](/organizations#limit-who-can-use-an-environment-or-profile).
