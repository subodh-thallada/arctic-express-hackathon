<!-- Source: https://docs.boat.dev/environments | fetched 2026-12-02 | verbatim copy -->

# Environments
Source: https://docs.boat.dev/environments

Set what every new sandbox starts with: GitHub repositories, environment variables, secret files, repository setup scripts, credentials and the network policy.

An **environment** is the set of settings that a new sandbox gets when it starts. It holds six things:

| Item | What the sandbox gets | Page |
| - | - | - |
| Repositories | GitHub repositories cloned into `/home/user` | [Repositories](/environments/repositories) |
| Secrets | Environment variables and secret files | [Secrets, env vars and .env files](/environments/secrets) |
| Setup scripts | One script per repository, run at each start | [Setup scripts](/setup) |
| Credentials | Your GitHub token, a boat API key, agent logins | [Access and credentials](/environments/access) |
| AI credential profile | The AI keys that the sandbox's agents use | [Access and credentials](/environments/access#ai-credentials) |
| Network policy | What the sandbox can connect to, and who can connect to it | [Network policy](/network-policy/environments) |

Every account starts with one environment named `base`. You can add more, for example `staging` and `prod`. Each one is a full environment. Name the environment when you create, resume or fork a sandbox. Read [Manage environments](/environments/manage).

Manage environments in [Dashboard > Environment](https://boat.dev/dashboard?tab=environment) or with the `boat env` commands.

An organization environment is open to every member by default. An owner or admin can limit it to a list of members with `boat env access`. Read [Limit who can use an environment or profile](/organizations#limit-who-can-use-an-environment-or-profile).

> [!TIP]
>
> Not sure if you need an environment, a setup script or a saved snapshot? Read [Environment, setup script or saved snapshot?](/environments/choose).

## Safe for third parties

One switch sets the security of an environment.

| Switch | Use it for | What the sandbox gets |
| - | - | - |
| On | Sandboxes that other people use, for example your end users | Nothing of yours: no variables, no secret files, no GitHub, no credentials, no repository setup scripts |
| Off | Sandboxes that only you use | What the four section toggles allow |

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat env set base --safe-for-third-parties true
```

> [!WARNING]
>
> `boat onboard` sets this switch when you answer that other people use your sandboxes. Then no variable and no secret file reaches a sandbox. Run `boat env info base` to see the switch.

For all the details, read [Access and credentials](/environments/access).

> [!NOTE]
>
> Safe for third parties does not limit the network. For that, read [Run untrusted code](/network-policy/untrusted-code).

## What happens when you save a change

* boat makes a new version of the environment.
* New sandboxes get the new version.
* Running sandboxes stay on their version until you upgrade them.

Read [Versions and upgrades](/environments/versions).

## Learn more

> [card] [Environment, setup script or saved snapshot?](/environments/choose)
>
> Pick the right tool for what a new sandbox needs.

> [card] [Access and credentials](/environments/access)
>
> The safe for third parties switch, the four section toggles, and how to protect an existing sandbox.

> [card] [Secrets, env vars and .env files](/environments/secrets)
>
> Environment variables, secret files, and values for one sandbox only.

> [card] [Private registries](/environments/private-registries)
>
> Log in to private npm, pip and Docker registries in every sandbox.

> [card] [Repositories](/environments/repositories)
>
> Clone GitHub repositories into each sandbox, and find where they land.

> [card] [Versions and upgrades](/environments/versions)
>
> Which version a sandbox uses, and how to move it to the latest one.

> [card] [Manage environments](/environments/manage)
>
> Have more than one environment: create, rename, delete, pick one for a sandbox, share with your organization.

## Related

* [Setup scripts](/setup)
* [Saved snapshots](/snapshots/templates)
* [CLI reference](/cli-reference)
