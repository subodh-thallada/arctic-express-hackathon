<!-- Source: https://docs.boat.dev/environments/versions | fetched 2026-12-02 | verbatim copy -->

# Versions and upgrades
Source: https://docs.boat.dev/environments/versions

Each saved change makes a new environment version. A sandbox moves to it only when you upgrade.

Each time you save a change to an environment, boat makes a new version.

```text theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
you save a change  ──▶  a new version is created
                            │
                            ├──▶ every sandbox that starts from now on gets it
                            │
                            └──▶ Sandboxes already running: nothing happens
                                     │
                                     └──▶ they move only when you upgrade
```

## Which version a sandbox uses

* A sandbox takes the latest version **at the moment it starts**.
* The sandbox keeps that exact version for the rest of its life.
* A save never changes a running sandbox.
* There is no automatic upgrade, no background rollout and no scheduled window.
* A sandbox moves only when you click **Upgrade** in the dashboard or run `boat env upgrade`.

## Find the version of a sandbox

1. Run `boat info <id>`. It shows the version as `environment` and `environmentVersion`.
2. Run `boat env list`. It shows the latest version of each environment.
3. Compare the two numbers. A sandbox below the latest still runs the older configuration.

This is the usual answer to "I added that secret. Why does my sandbox not have it?" If the versions match, check the [safe for third parties](/environments/access#safe-for-third-parties) switch.

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat info bx_f7k2q9hd     # env:  prod (v2)
boat env list             # prod  latest v3   -> this sandbox is one upgrade behind
```

## Upgrade

An upgrade applies the new configuration. It also removes every secret that the new version withholds.

| Sandbox state | When the upgrade applies |
| - | - |
| Live | Immediately. boat cleans and updates it. |
| Stopped | When it resumes |

> [!WARNING]
>
> You cannot undo an upgrade on the disk of that sandbox. boat deletes a withheld secret from the machine. It does not hide it. If you pin the sandbox to the older version again, a secret file that the newer version dropped does not come back.

An upgrade also applies the [network policy](/network-policy/environments#roll-out-a-change) of the new version.

The Versions panel lists every version and the number of sandboxes on each. Use it to find sandboxes that still run an old configuration.

To upgrade only some sandboxes, give `upgradeEnvironment` an optional list of sandbox ids (`agentIds`). Without the list, boat moves every sandbox of yours that is on an older version. For the commands, read [Manage environments](/environments/manage).
