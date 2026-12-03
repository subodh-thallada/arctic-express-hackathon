<!-- Source: https://docs.boat.dev/api-keys/scopes | fetched 2026-12-02 | verbatim copy -->

# Scopes
Source: https://docs.boat.dev/api-keys/scopes

What a scoped boat API key can do: actions, presets, the in-sandbox API key and scope errors.

This page covers what each API key can do. For the full security picture, read [Security and isolation](/security).

## How boat checks a request

boat grants a request only when **both** of these are true:

1. The action is in the action set of the key.
2. The target sandbox is in the sandbox set of the key, or in one of its environments.

The default is deny. boat refuses unknown routes for scoped keys.

## Snapshots and environments

| You want to | The key needs |
| - | - |
| Create a sandbox from a saved snapshot | `sandbox.create` for the destination, and `snapshot.read` access to the source |
| Replace a saved snapshot | Access to its existing source, and access to the sandbox that you save |

A destination environment does not give access to snapshots from other environments.

A key limited with `--sandbox` sees only the saved snapshots of its sandboxes, also in an organization.

When you delete a sandbox, boat also deletes the keys that are limited to that sandbox only.

## Actions

| Action | What it unlocks |
| - | - |
| `sandbox.create` | Create a sandbox |
| `sandbox.read` | List and inspect sandboxes |
| `sandbox.update` | Rename, recover, and other sandbox writes |
| `sandbox.stop` | Stop |
| `sandbox.resume` | Resume |
| `sandbox.fork` | Fork |
| `sandbox.delete` | Delete |
| `sandbox.delete-own` | Delete only the sandboxes this key created |
| `agent.prompt` | Prompt the sandbox agent |
| `exec` | Run a command |
| `file.read` / `file.write` | Read or write files |
| `ssh` | SSH, scp, and port forward |
| `desktop` | Desktop stream |
| `host` | Host a port |
| `network.write` | Change a [network policy](/network-policy/reference#who-can-change-it). Only in the `admin` preset. |
| `snapshot.read` / `snapshot.write` | Snapshots |
| `environment.read` / `environment.write` | Environments |
| `account.read` | `/me`, limits, organization discovery, list keys (a key limited to sandboxes or environments sees an empty list) |
| `account.admin` | Billing, teams, webhooks, identities, API keys, account writes |
| `billing.write` | Billing operations without API-key creation or identity administration |
| `*` | Admin wildcard |

## Presets

| Preset | Use |
| - | - |
| `read-only` | Inspect sandboxes, files, snapshots, environments |
| `full-sandbox` | Operate a sandbox without create / resume / fork / delete / account writes |
| `ci` | Everything in `full-sandbox`, plus create, resume, fork, and delete the sandboxes this key created. No account admin |
| `admin` | `*` |

A key keeps the actions that it had when you created it. Resume, SSH and `sandbox.delete-own` joined the `ci` preset later. An older `ci` key does not get them. To get them, create a new `ci` key.

## In-sandbox API key

boat writes an API key into each sandbox for the boat CLI there. The file is `~/.config/ascii/boat/config.json`. The key works on **that sandbox** only. It is not listed by `boat api-key list` unless you add `--all`.

| It can, on its own sandbox | It cannot |
| - | - |
| Read, rename and stop the sandbox | Create, resume, fork or delete sandboxes |
| Prompt, exec, read and write files | Reach any other sandbox |
| SSH, desktop, host a port | Write environments |
| Read and save snapshots | Administer the account, billing, webhooks or keys |
| Read its network policy | Change its network policy |

* *Safe for third parties*, `--no-env` and the **boat credentials** toggle set to off remove this key.
* A separate token, `ASCII_TOKEN`, always stays. It can only host ports of its own sandbox.

Read [Security for platforms](/security) before you give end users shell access.

## Errors

Scoped keys return typed 403 errors:

| `error` | Meaning |
| - | - |
| `api_key_expired` | The TTL elapsed |
| `api_key_action_forbidden` | The action is not on the key |
| `api_key_sandbox_forbidden` | The sandbox or the environment is not on the key |

The bearer header and the SDK configuration do not change.
