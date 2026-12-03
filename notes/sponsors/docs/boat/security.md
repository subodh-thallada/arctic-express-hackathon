<!-- Source: https://docs.boat.dev/security | fetched 2026-12-02 | verbatim copy -->

# Security and isolation
Source: https://docs.boat.dev/security

How boat isolates sandboxes, who can reach a sandbox, which credentials it holds, network rules, URLs with tokens, team access, data retention, compliance and uptime. Each topic links to its detail page.

This page is the map of boat security. Each section is short and links to the page that has the details.

| Question | Short answer | Details |
| - | - | - |
| Can one sandbox see another? | No. Each sandbox is its own virtual machine. | [Isolation](#isolation-between-sandboxes) |
| Who can open my sandbox? | You. Members of your organization, for sandboxes it pays for. People you share it with. | [Who can reach a sandbox](#who-can-reach-a-sandbox) |
| Which of my secrets are inside? | What your environment gives. None with **Safe for third parties**. | [Credentials](#boat-credentials-inside-a-sandbox) |
| Can it reach the internet? | Yes, unless a [network policy](/network-policy) limits it. | [Network](#network) |
| Who can open a public URL? | Anyone with the full URL. | [URLs that carry a token](#urls-that-carry-a-token) |
| How long is my data kept? Can I erase it? | At least 14 days after a stop. Delete erases it. | [Data](#data) |
| SOC 2? Uptime? | SOC 2 in progress. 99.95% measured sandbox uptime. Platform status on [status.ascii.dev](https://status.ascii.dev). | [Compliance and uptime](/compliance) |

## Give sandboxes to end users

To give an end user a sandbox, do these four things:

1. Start the sandbox in an environment with **Safe for third parties** on, or with `boat new --no-env`. No secret of yours goes in. A new environment has it on. Your default environment has what you chose at sign-up.
2. Set a [network policy](/network-policy/untrusted-code) on that environment. Safe for third parties does not limit the network.
3. Give the user an API key limited to that one sandbox, if they need the API.
4. Treat every URL with a token as a password.

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat env new customers --safe-for-third-parties true
boat env set customers --network deny --inbound boat-only
boat new --environment customers --json
boat api-key create tenant-42 --preset full-sandbox --sandbox bx_123 --ttl 30d
```

## Isolation between sandboxes

* Each sandbox is its own virtual machine, with its own kernel, disk and IP address.
* Sandboxes share no disk and no processes. They reach each other only over the network.
* The `user` account has passwordless `sudo`. Anyone with a shell in a sandbox is root in that sandbox.
* So treat everything inside a sandbox as readable and changeable by its user. This includes files, environment variables and the browser profile.
* The security boundary is between sandboxes and between accounts. Inside a sandbox, use normal Linux tools (users, file permissions, firewall rules) as on any server.

### One sandbox per end user

Give each end user their own sandbox. Containers inside one sandbox share its kernel, so boat does not isolate them from each other. boat also does not clean a sandbox between your users.

* To start fast, save a [saved snapshot](/snapshots/templates) and start each user's sandbox with `boat new --from <name>`.
* If you must reuse one sandbox for many users, assume each user looks for traces of the user before. Run each job as a new Linux user, delete its files after the job, and keep no keys in the sandbox.

## Who can reach a sandbox

| Who | What they can do | Details |
| - | - | - |
| You, the creator | Everything | |
| Members of your organization | See every sandbox the organization pays for. Use it if it is shared: it holds no personal logins and its creator did not make it private. | [Shared sandboxes](/organizations/shared-sandboxes) |
| People you share a sandbox with | What the share allows | [Shared sandboxes](/organizations/shared-sandboxes) |
| An API key | What its scopes allow. A key limited with `--sandbox` reaches one sandbox only. | [Scopes](/api-keys/scopes) |
| An SSH key you added | A shell as `user`. With inbound `boat-only`, only from an address in the list. | [SSH access](/ssh-access) |
| Anyone with a URL that carries a token | That one port or desktop | [URLs that carry a token](#urls-that-carry-a-token) |

Snapshots and personal environments stay private to the person who made them. Read [Teams and organizations](/organizations).

## boat credentials inside a sandbox

| Credential | Where | What it can do | Safe for third parties / `--no-env` |
| - | - | - | - |
| `ASCII_TOKEN` | Environment variable, `~/.bashrc` | Host ports of its own sandbox. Nothing else. | Stays |
| In-sandbox API key | `~/.config/ascii/boat/config.json` | Read, stop, exec, files, SSH, desktop, host and snapshots, on its own sandbox only. Read [Scopes](/api-keys/scopes#in-sandbox-api-key). | Removed |
| Your environment variables and secret files | Environment, files you configured | Whatever the secret allows | Removed |
| GitHub token, `gh` login, git credentials | `~/.config/gh/hosts.yml`, `~/.git-credentials` | Your repositories | Removed |
| AI logins and keys | `~/.claude/`, `~/.codex/` and others | Your AI provider accounts | Removed, or replaced by [proxy placeholders](/ai-credentials#the-ai-credentials-proxy) |

`ASCII_TOKEN` lets the user publish any port of their sandbox on a public URL under that sandbox's subdomain. It cannot reach your account or other sandboxes. With [`inbound: boat-only`](/network-policy/inbound), it cannot publish a port.

For the full list of what a protected sandbox does not receive, read [Access and credentials](/environments/access#what-a-normal-sandbox-receives).

### Check a sandbox

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat exec bx_123 'echo "[$STRIPE_KEY]"; ls ~/.config/ascii/boat/config.json ~/.git-credentials 2>&1'
```

A protected sandbox prints `[]` and `No such file or directory` for each file.

### Sandboxes made from your own snapshots

A snapshot of a normal sandbox can contain your secrets. Resume or fork it with `--no-env` before an end user gets it. Before the sandbox becomes reachable, boat removes the owner secrets, the per-sandbox variables of the source, and the third-party credentials in its home (for example `~/.aws/credentials`, the tokens in `~/.npmrc`, `~/.netrc`, the Docker logins and the Google Cloud credentials). The sandbox keeps only the variables that you pass with `-e` on that same command. `--keep-files` keeps the third-party credentials. Read [Protect an existing sandbox](/environments/access#protect-an-existing-sandbox).

## API keys for end users

| Need | Use |
| - | - |
| The user works in one sandbox | `--preset full-sandbox --sandbox <id>` |
| The user only reads | `--preset read-only --sandbox <id>` |
| Your backend creates sandboxes | `--preset ci`. Keep this key on your server. |

* A key limited with `--sandbox` cannot see or touch other sandboxes. It cannot list keys or read billing.
* `full-sandbox` cannot create, resume, fork or delete. Your backend does that.
* Use a short `--ttl`. Revoke the key when the user leaves.
* Never give an end user an `admin` key or a key with `account.admin`. These can create more keys.

Read [Scopes](/api-keys/scopes).

## Network

| Direction | Default | How to change it |
| - | - | - |
| Outbound | Open to the internet | [Outbound](/network-policy/outbound): block everything, or allow a list |
| Inbound | Open on the ports that root in the sandbox opens | [Inbound](/network-policy/inbound): let only boat connect, or boat and your own addresses |

* boat enforces a [network policy](/network-policy) outside the sandbox. Root inside cannot remove it.
* For code that you do not trust, read [Run untrusted code](/network-policy/untrusted-code).
* [Firewall rules](/hosting/firewall) inside the sandbox also work. Root can remove them, and snapshots do not keep them.

## URLs that carry a token

| URL | Who can open it | How long |
| - | - | - |
| Protected public URL (`?_token=`) | Anyone with the full URL. No boat sign-in. | Until you replace the token. Read [Replace a leaked token](/hosting#replace-a-leaked-token). |
| Public URL with `--public` | Anyone | Until `host hide` |
| Desktop URL (Moonlight) | Anyone with the full URL | Open within 10 minutes. Read [Embed the desktop](/desktop-streaming/urls-and-security#how-long-a-desktop-url-works). |
| VNC desktop URL | Anyone with the full URL | Until the port becomes public |
| Signed file upload or download URL | Anyone with the URL | 15 minutes, up to 1 hour. Read [Large files](/ssh-access#large-files). |

Create these URLs on your server. Send each one only to the user who needs it. Do not log them.

## Data

| Topic | Short answer | Details |
| - | - | - |
| How long boat keeps data | While a sandbox runs, and at least 14 days after it stops. Saved snapshots have no scheduled expiry. | [Data retention](/data-retention#how-long-boat-keeps-data) |
| Erase a sandbox | `boat delete <id>`. You cannot undo it. | [Delete](/data-retention/delete) |
| Keep nothing after a stop | Zero data retention | [Zero data retention](/data-retention/zero-data-retention) |
| No snapshots or no logs at all | Snapshots off, monitoring off | [Snapshots and monitoring off](/data-retention/snapshots-and-monitoring-off) |
| Where data is stored | Machines in Germany, Finland and France. Snapshot copies can be stored outside the EU. | [Compliance and uptime](/compliance#data-location) |
| AI keys | Keep real keys out of sandboxes with the AI credentials proxy | [AI credentials](/ai-credentials) |

SOC 2, uptime, data location and security reports are on [Compliance and uptime](/compliance).
