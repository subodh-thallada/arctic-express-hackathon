<!-- Source: https://docs.boat.dev/faq | fetched 2026-12-02 | verbatim copy -->

# FAQ
Source: https://docs.boat.dev/faq

Short answers to the questions customers ask most: trial and billing, limits, sizes, stop and resume, snapshots, secrets, public URLs, SSH, agents, the API, teams, errors and security.

## Getting started

> [accordion] Do I need a GitHub account?
>
> No. You can sign in with GitHub, Google, or a 6-digit code that we email to you. You need GitHub only to clone your repositories into a sandbox. You can connect it later. Read [Sign-in methods](/account#sign-in-methods).

> [accordion] I signed in with Google and my sandboxes are gone, or the CLI asks me to pay again.
>
> You are on a second account. Each sign-in method makes its own account, unless you connected it to your account first. A matching email does not link them.
>
> 1. Sign in again with the method that you used first.
> 2. Add the other method from [Dashboard > Account](https://boat.dev/dashboard?tab=account).
>
> Only support can merge two accounts that already exist. [Contact us](/support) with both sign-ins.

> [accordion] How do I change the email address boat writes to?
>
> boat writes to the connection that is marked primary. Connect the address that you want, then make it primary from [Dashboard > Account](https://boat.dev/dashboard?tab=account). You cannot remove your primary connection or your last connection.

> [accordion] Can I use my own Dockerfile or image?
>
> No. boat has no custom image and no Dockerfile build. Install your tools in a sandbox, save it as a saved snapshot, then start each sandbox with `boat new --from <name>`. You can also run your image with Docker inside the sandbox. Read [Saved snapshots](/snapshots/templates).

> [accordion] Does the setup script run as root? Does it run again on resume?
>
> A setup file (`--setup-file`) runs one time, as `user`. Use `sudo` for root. Repository setup scripts run at every start, also at resume and fork. Read [Setup scripts](/setup).

## Pricing, trial and billing

> [accordion] Is there a free tier? Do I need a credit card?
>
> There is no free tier. Your first plan starts with a free 7-day trial, and checkout asks for a card. Until your first payment you get 25 hours of compute, 2 sandboxes at once, auto-stop of 2 hours or less, and no `large` size. Organizations get no trial. Read [Free trial](/free-trial).

> [accordion] I paid, but I still have the trial limits.
>
> The trial limits stay until the first payment. Click **Upgrade now** on [Dashboard > Billing](https://boat.dev/dashboard?tab=billing) to pay now. If an organization pays for you, run `boat org switch <org>`. Read [End the trial early](/free-trial#end-the-trial-early).

> [accordion] "This identity is not eligible for another free trial."
>
> One person gets one trial. A second account, for example from a second sign-in method, gets no new trial. Sign in with the method that you used first. Read [Who gets a trial](/free-trial#who-gets-a-trial).

> [accordion] I cancelled my trial. Can I still be charged?
>
> No. **Cancel trial** on the Billing tab ends the trial now with no charge. If you see a charge after a cancel, [contact us](/support) for a refund. Read [Cancel the trial](/free-trial#cancel-the-trial).

> [accordion] How do I cancel, change my card or get an invoice?
>
> Run `boat billing portal` for the card and invoices. Cancel the plan with **Cancel plan** on [Dashboard > Billing](https://boat.dev/dashboard?tab=billing). Read [Card, invoices and plan changes](/billing/plan-changes).

> [accordion] I forgot to cancel and was charged. Can I get a refund?
>
> boat does not refund unused time in general. Email support with the invoice number. Read [Refunds](/billing/plan-changes#refunds).

> [accordion] Why did a plan change move my billing date?
>
> An upgrade starts a new billing month that day. Stripe credits the unused part of the old plan and charges the new price minus that credit. A downgrade does not move the date: it starts at the end of the paid month. Read [Upgrade or downgrade](/billing/plan-changes#upgrade-or-downgrade).

> [accordion] Is there a fee per start?
>
> Not inside your included starts. Above them, a start costs \$0.03 to \$0.07. Read [Extra starts](/limits#extra-starts).

> [accordion] Am I billed when a sandbox is stopped?
>
> No machine time. Two charges continue while sandboxes are stopped:
>
> * Saved snapshots above your plan's included count: \$0.056 a day each, from the wallet.
> * The [AI credentials proxy](/ai-credentials#pricing), while it is on: \$1 a day, from the wallet.
>
> A stopped sandbox keeps its disk for free for at least 14 days. After that, automated retention cleanup can delete it once enabled. The job currently reports candidates without deleting them in production. Save a saved snapshot before day 14 to keep the disk longer. Read [Keep a stopped sandbox longer than 14 days](/snapshots/stop#keep-a-stopped-sandbox-longer-than-14-days).

> [accordion] What do snapshots, IP addresses and network traffic cost?
>
> Nothing extra. Automatic snapshots, a public IPv6 address, outbound IPv4 and egress are included. Only saved snapshots above your plan's included count cost money. Read [Included at no cost](/pricing#included-at-no-cost).

> [accordion] Is boat cheaper than providers that bill only active CPU?
>
> boat bills a flat price per size per hour. For a typical sandbox, boat costs less. A sandbox that is almost always idle can cost less elsewhere, so stop idle sandboxes. Read [Pricing](/pricing).

> [accordion] Does unused time or money expire?
>
> Included plan time resets every billing period. Money in the wallet never expires.

> [accordion] Where did credit packs and auto-refill go?
>
> One dollar wallet replaces them. Add any amount with **Pay** or `boat wallet pay 50`, or turn on auto top-up. Payments of \$200 or more get a bonus. Old balances moved to the wallet in dollars. Read [Wallet](/billing#wallet).

> [accordion] Can I add money for an organization?
>
> Yes, if you are the owner. Run `boat --org <org> wallet pay 50`, or click **Pay** on the organization's Billing tab. Money in a personal wallet stays personal. Read [Plan, wallet and running out](/billing).

> [accordion] How much has one sandbox cost me? Can I bill my own customers?
>
> The dashboard shows it in the **Cost** column of the Sandboxes page and in **Cost by sandbox this month** on the Billing page. From code, run `boat usage <id>`, call `GET /sandboxes/{sandboxId}/usage`, or list every sandbox with `GET /sandboxes?include=cost`. You get the machine time and list-price cost, while the sandbox runs or after it stops. Read [Per-sandbox usage](/billing#per-sandbox-usage).

> [accordion] Can I set a spend cap?
>
> A personal account has no dollar cap. Leave auto top-up off, and your spend stops at your plan and your wallet. An organization owner can cap each member. Read [Control your spend](/billing#control-your-spend).

> [accordion] My card failed. What happens to my sandboxes?
>
> Update the card with `boat billing portal`, then pay the open invoice. For an organization, select it and use **Manage billing** on the Billing tab. Read [Running out](/billing#running-out).

## Limits

> [accordion] What counts as a start, and what are the limits?
>
> Create, fork and resume each count as one start. A resume that takes back the kept machine of the sandbox does not count. Your plan sets starts per minute, per hour and per day.
>
> | Plan | Starts per minute / hour / day | Sandboxes at once |
> | - | - | - |
> | \$20 | 12 / 60 / 200 | 100 |
> | \$100 | 30 / 210 / 840 | 300 |
> | \$500 | 65 / 420 / 1,680 | 1,000 |
> | \$2000 | 90 / 600 / 2,400 | 2,000 |
> | [Free trial](/free-trial) | 5 / 25 / 75 | 2 |
>
> Read [Limits and errors](/limits).

> [accordion] When does the daily start limit reset?
>
> Nothing resets at midnight. The windows roll: a start stops counting 24 hours after it happened. Run `boat limits` to see what is left. Read [Limits and errors](/limits).

> [accordion] Are limits per API key, per account or per organization?
>
> Per wallet: your personal account, or the organization that pays. API keys have no limits of their own. An organization shares one pool, sized by its plan and seats. Read [Shared limits](/organizations/seats-and-limits#shared-limits).

> [accordion] How do I get more starts or more sandboxes at once?
>
> Move to a bigger plan. Below the \$2000 plan, one more organization seat adds only 20% of the plan limits. On the \$2000 plan, each seat adds the full limits. For short peaks, keep money in the wallet: starts above a limit cost \$0.03 to \$0.07 each, up to 6 times the hour and day limits and 3 times the minute limit. boat raises limits only on custom plans above \$2000 a month. [Contact us](/support) for a custom plan. Read [Raise a limit](/limits#raise-a-limit).

> [accordion] Do API calls such as exec and file writes have a rate limit?
>
> Yes: 10,000 requests in 60 seconds from one IP address, on all endpoints. An open stream counts once. The `RateLimit` header on every answer shows what is left. Above it, boat answers `429` with `retryAfter` in the body. Read [Limits and errors](/limits).

> [accordion] How long can one command run?
>
> A command that waits for its result has a default timeout of 30 s. In the CLI, `boat exec <id> --timeout 0 -- <command>` waits with no limit and prints the output live. Through the API the maximum is 600 s: for longer work, run it detached. Read [Background commands](/long-running-tasks/background-commands).

## Sizes and machines

> [accordion] Do sandboxes have GPUs?
>
> No. No size has a GPU. For GPU work, use a GPU provider and keep boat for the agent and the code. Read [Sandbox sizes](/machines).

> [accordion] Which size is medium?
>
> `default` is the medium size: 4 vCPU, 8 GB of RAM, \$0.036 an hour. The sizes are `small`, `default`, `large` and `xlarge`. Read [Pricing](/pricing).

> [accordion] How do I get xlarge? Is there a bigger or custom size?
>
> Subscribe to the \$100 plan or higher, then pass `--type xlarge`. You do not have to ask us. There is no size above `xlarge` and no custom size. Read [Sandbox sizes](/machines).

> [accordion] Can I resize a sandbox?
>
> Yes. Stop the sandbox, then resume it with `--type`. A larger size always works. A smaller size fails if the sandbox holds more data than the smaller disk takes. Read [Change size](/machines/change-size).
>
> ```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
> boat stop bx_f7k2q9hd
> until [ "$(boat info bx_f7k2q9hd --json | jq -r .sandbox.state)" = "stopped" ]; do sleep 2; done
> boat resume bx_f7k2q9hd --type large
> ```

> [accordion] Why do benchmark results differ between sandboxes?
>
> Sandboxes run on physical hosts dedicated to boat. They share vCPUs with other sandboxes on the same host, so a busy host can make a run slower. The fleet uses more than one CPU model. Read [Where your sandbox runs](/machines/virtualization#where-your-sandbox-runs).

> [accordion] Can I run KVM, Firecracker or the Android emulator?
>
> Yes. Every sandbox has `/dev/kvm`. Read [Virtualization](/machines/virtualization).

> [accordion] Which OS and kernel? Can I get a newer kernel?
>
> Every sandbox runs Ubuntu 24.04 LTS on Linux 6.8. boat has one image for all customers, so you cannot get another kernel. For another kernel, run your own virtual machine inside a sandbox with KVM. Read [Base image and pre-installed tools](/machines/tools).

> [accordion] Which apt mirror is fastest? apt-get is slow with the Azure mirror.
>
> Use `fr.archive.ubuntu.com`. Read [Fast apt-get](/ci#fast-apt-get-use-the-french-ubuntu-mirror) in the CI guide.

> [accordion] Is boat good for sustained heavy compute?
>
> Sandboxes have shared vCPUs. They are best for agent work that comes in bursts. `boat new --type large` gives two times the CPU and memory of `default`. For multi-hour loads at 100% CPU, dedicated compute is a better fit.

## Stop, resume and snapshots

> [accordion] Can I pause a sandbox? How long is a stopped sandbox kept?
>
> There is no pause. A stop removes the machine and keeps the disk. The API reports a stopped sandbox as `archived`.
>
> boat keeps the disk for at least 14 days after the stop. After that, automated retention cleanup can delete it once enabled. The job currently reports candidates without deleting them in production. Once deleted, resume fails with `409 snapshot_data_expired`. Save a saved snapshot before day 14 to keep the disk longer. This works on a stopped sandbox, with no resume. Read [Keep a stopped sandbox longer than 14 days](/snapshots/stop#keep-a-stopped-sandbox-longer-than-14-days).

> [accordion] Why did my sandbox stop?
>
> | Cause | Read |
> | - | - |
> | Its auto-stop time ran out (1 hour by default) | [Auto-stop](/long-running-tasks/auto-stop) |
> | Your wallet was empty for 24 hours after the included time ran out | [Running out](/billing#running-out) |
> | The free trial used its 25 hours, or it was cancelled | [Free trial](/free-trial) |
> | Snapshots failed for 3 days, so boat forced a stop | [When a stop is refused](/snapshots/stop#when-a-stop-is-refused) |
> | An organization owner capped your usage | [Per-member caps](/organizations/seats-and-limits#per-member-caps) |
>
> Your disk stays in every case. Resume the sandbox. Read [Troubleshooting](/troubleshooting#why-did-my-sandbox-stop).

> [accordion] Auto-stop restarts at each resume. How do I keep a long job alive?
>
> Auto-stop counts from create or the last resume, not from activity. A running prompt moves it later. Run `boat extend <id> --hours 12` to set it to 12 hours from now, or `--no-auto-stop`. Read [Auto-stop](/long-running-tasks/auto-stop).

> [accordion] How do I get rid of a sandbox?
>
> Use `boat stop` in almost all cases. It is free, and you can resume within 14 days. To erase a sandbox and its snapshots for good, run `boat delete <id>`. Read [Delete a sandbox or snapshot](/data-retention/delete).

> [accordion] Why is my stop refused, or why does a sandbox keep running after a stop?
>
> A stop takes a last snapshot first. If that snapshot fails, boat refuses the stop and keeps the sandbox running, so you do not lose work. You do not pay for that time. `boat stop --force` stops from the last good snapshot and loses later writes. Read [When a stop is refused](/snapshots/stop#when-a-stop-is-refused).

> [accordion] How do I know that a stop is done?
>
> `boat stop` returns at `stopping`. Poll until the state is `stopped`. Read [Wait for the stop in a script](/snapshots/stop#wait-for-the-stop-in-a-script).

> [accordion] Can I save app state just before a stop?
>
> Yes. Put a command in `~/.boat/pre-stop`. boat runs it before the last snapshot of every stop and auto-stop. A saved snapshot save does not run it. Read [Save app state before a stop](/snapshots/stop#save-app-state-before-a-stop).

> [accordion] How fast are resume and fork? When can I run commands?
>
> A few seconds, whatever the sandbox holds. Files stream in the background, and a read waits for its own file. Wait for state `ready` or `idle` before you run commands. Services and Docker start a few seconds after `ready`. Read [Readiness and resume speed](/readiness).

> [accordion] My app takes long to answer after a resume. Can its files load first?
>
> Yes. boat records which files open first and fetches them first next time. Resume, start your app, wait for `hydrated: true`, then save or stop. Leave rebuild output out with `.boatignore`. Read [Make the first start faster](/readiness#make-the-first-start-faster).

> [accordion] Do processes and Docker containers survive stop and resume? Is there a memory snapshot?
>
> A resume within 10 minutes of the stop usually gets the same machine back, with memory and every program still running. Do not count on it. After 10 minutes, a resume starts a new machine from the snapshot. A snapshot saves the disk, not memory. Programs that you started by hand do not come back. Enabled systemd services and Docker containers start again by themselves. Every tagged Docker image comes back. The Docker build cache does not come back. Read [A restore is like a reboot](/snapshots/whats-saved#a-restore-is-like-a-reboot).

> [accordion] What does a snapshot save? Why did \~/.cache or a folder disappear?
>
> A snapshot saves every home folder under `/home`, folders that you create at `/`, and your changes in `/etc`, `/usr`, `/opt`, `/root`, `/srv` and `/var`. It does not save `/tmp` or `~/.cache`. It keeps two folders of `~/.cache`: Playwright browsers (`ms-playwright`) and the Deno cache (`deno`). Read [What a snapshot saves](/snapshots/whats-saved).

> [accordion] Why did my hostname change after a resume?
>
> A snapshot does not save the hostname, the IP address or the SSH host keys. To keep a hostname, set it from an enabled systemd service. Read [Keep a hostname](/snapshots/whats-saved#keep-a-hostname).

> [accordion] Saved snapshot, fork or automatic snapshot: which one do I use as a template?
>
> Use a saved snapshot: `boat snapshot <id> <name>`, then `boat new --from <name>`. New sandboxes never change it, and it stays after you delete the source. A fork copies the newest automatic snapshot of one sandbox. Read [Saved snapshots](/snapshots/templates).

> [accordion] Is there a limit on saved snapshots? Why are they charged every day?
>
> There is no maximum. Your plan includes 10 for every \$20 of plan per seat, and never fewer than 10. Each one more costs \$0.056 a day, taken each day from the wallet. Saved snapshots have no scheduled expiry. Unpaid extras can be deleted after 7 days. Read [Saved snapshot pricing](/snapshots/templates#saved-snapshot-pricing).

> [accordion] When does a saved snapshot save capture the disk?
>
> The call returns at once with status `saving`, and the capture runs after that. A write right after the call can land in the save. Wait until `getSavedSnapshot` shows `ready` before you write again. Read [Save a saved snapshot](/snapshots/templates#save-a-saved-snapshot).

> [accordion] Can I start from a fixed version of a saved snapshot?
>
> A name always deploys its newest save. To keep a version, save it under a new name, for example `web-stack-v3`, and never save that name again. Read [Update a saved snapshot](/snapshots/templates#update-a-saved-snapshot).

> [accordion] Can another account use my saved snapshot?
>
> Yes. Run `boat snapshot share <name>` and give the `bsh_...` code. The other account runs `boat new --from bsh_...`. boat removes your logins, keys, secret files and repository clones first. Read [Share a saved snapshot](/snapshots/templates#share-a-saved-snapshot-with-another-account).

> [accordion] Can I go back to an older snapshot?
>
> Resume and fork always use the newest snapshot. To keep a state that you can go back to, save a saved snapshot. Read [Restore an older snapshot](/snapshots/resume-and-fork#restore-an-older-snapshot-roll-back).

> [accordion] How do I download a snapshot or a saved snapshot?
>
> Run `boat snapshot pull <snapshotId> -o ./restore`. The sandbox can be stopped. For a saved snapshot, use its `snapshotId`. Read [Download a snapshot](/snapshots/download-and-delete).

> [accordion] Can I turn snapshots off?
>
> Yes. Run `boat new --no-snapshots`, or send `"snapshots": false`. A stop then erases the sandbox, and you cannot resume it. Read [Snapshots and monitoring off](/data-retention/snapshots-and-monitoring-off).

## Environments and secrets

> [accordion] What goes in an environment, and what goes in a saved snapshot?
>
> A saved snapshot holds the disk: packages and builds. An environment holds the settings: variables, secret files, repositories and logins. What you put in a Dockerfile goes in a saved snapshot. What you put in a `.env` file goes in an environment. Read [Saved snapshots and environments](/snapshots/templates#saved-snapshots-and-environments).

> [accordion] Can I set secrets per repository, or for my whole company?
>
> Secrets belong to an environment, not to a repository. Make one environment per project. An organization environment is shared by all members. Read [Environments](/environments).

> [accordion] How do I give one sandbox or one fork its own secret?
>
> Pass per-sandbox variables: `boat fork <id> -e KEY=VALUE`, or `env` in the API body. They replace the variables that the fork gets from its source. Read [Variables for one sandbox](/environments/secrets#variables-for-one-sandbox).

> [accordion] Can I pass variables to one command only?
>
> No. The command API has no `env` field. Put `export KEY=value;` in front of the command, or set per-sandbox variables at create. Read [Variables for one sandbox](/environments/secrets#variables-for-one-sandbox).

> [accordion] Does a deploy from my saved snapshot get my logins?
>
> A deploy gets its environment from `--environment`, not from the source sandbox. It does get the per-sandbox variables of the source. Do not put a secret in `--env` on a sandbox that you save as a saved snapshot. Read [Saved snapshots and environments](/snapshots/templates#saved-snapshots-and-environments).

> [accordion] Can I keep real API keys out of the sandbox?
>
> Yes. Turn on the AI credentials proxy. The sandbox gets placeholder keys, and boat adds the real key to each request. Read [AI credentials](/ai-credentials#the-ai-credentials-proxy).

## Networking and public URLs

> [accordion] Is EU latency a problem from the US or Latin America?
>
> Round trips take about 100 to 200 ms. Agent work runs for minutes, so you do not notice this in practice. For production traffic from end users, publish builds to a CDN or a regional host. Read [Sandbox per user](/platform-guide).

> [accordion] Does a sandbox have a public IPv4 address?
>
> Every sandbox has a public IPv6 address and outbound IPv4. Some sandboxes have no IPv4 address of their own. SSH and [public URLs](/hosting) work over IPv4 anyway. The IP address changes at each resume, so use a public URL.

> [accordion] How do I make a URL without a token?
>
> Run `boat host <id> 3000 --public`, or send `"public": true` to `POST /sandboxes/{id}/host`. Anyone with the URL can open it. Read [Expose a port](/hosting/host-cli).

> [accordion] My protected URL works in a tab but is blank in my iframe.
>
> In an iframe on another site, browsers can block the access cookie of a protected URL. Host the port with `--public` to embed it, or put your own server in front. Read [Show a protected URL in an iframe](/hosting#show-a-protected-url-in-an-iframe).

> [accordion] My app on localhost gives 502 on its public URL.
>
> Host the port with `--localhost` (`"localhost": true` in the API). Or start the app on `0.0.0.0`. Read [Services that listen on localhost](/hosting/how-it-works#services-that-listen-on-localhost).

> [accordion] Does the URL stay after a stop? Can I use my own domain?
>
> After a resume, the URL and token stay the same. Start your app again. boat does not support custom domains. Put your own proxy or CDN in front of the public URL. Read [Public URLs](/hosting).

> [accordion] I use a firewall. What must stay open?
>
> Keep inbound TCP 8911 and the WireGuard tunnel open. boat runs commands and snapshots through them. Port 22 is SSH. A rule that blocks them marks the sandbox `degraded`. Read [What boat needs](/hosting/firewall#what-boat-needs).

> [accordion] Can I block outbound internet?
>
> Yes. Run `boat network set <id> deny`, or allow a list of domains and IP ranges. boat enforces it outside the sandbox. Read [Network policy](/network-policy).

## SSH and editors

> [accordion] Why does the SSH host key change after every resume?
>
> Each resume and fork runs on a new machine with a new host key. `boat ssh` and `boat scp` get the new key from the API for you. Other clients must read it again after each resume. Read [SSH](/ssh-access).

> [accordion] How do I connect VS Code or Cursor?
>
> Use the SSH remote of your editor. Read [Editors](/ssh-access/editors).

> [accordion] How do I move large files?
>
> Use a signed upload or download URL, or `boat scp`. Read [Large files](/ssh-access#large-files).

## Desktop and browser

> [accordion] Can I change the desktop background or hide the stats overlay?
>
> Yes. Put a PNG at `~/.config/boat/wallpaper.png`. It stays after stop, resume and fork. To hide the stats, add `overlay=0` to the stream URL, before the `#`. Read [Background](/desktop-streaming/background) and [Embed the stream](/desktop-streaming/urls-and-security#embed-the-stream-in-your-app).

> [accordion] Can I embed the desktop in my app?
>
> Yes. Read [Embed the stream in your app](/desktop-streaming/urls-and-security#embed-the-stream-in-your-app).

## Agents in sandboxes

> [accordion] Which coding agents are built in?
>
> Seven: `codex`, `claude-code`, `pi`, `opencode`, `prime-agent`, `kimi` and `mistral`. You can install and run any other CLI agent yourself. Read [Harnesses and models](/integrated-agents/harnesses-and-models).

> [accordion] A prompt fails with 409 provider_not_configured.
>
> Connect an AI key or subscription first. Read [Keys and subscriptions](/integrated-agents/keys).

> [accordion] Codex or Claude says there is no credential, but I connected one.
>
> The environment has **Safe for third parties** on, so boat holds back all AI credentials. Turn it off for your own sandboxes. For end users, keep it on and use the AI credentials proxy. Read [Keys and subscriptions](/integrated-agents/keys).

> [accordion] The agent in my sandbox gets 403 api_key_action_forbidden when it creates sandboxes.
>
> The key that boat puts in a sandbox works on that sandbox only. Give the agent a `ci` key as a secret: `boat api-key create fleet --preset ci --ttl 7d`. Read [In-sandbox API key](/api-keys/scopes#in-sandbox-api-key).

> [accordion] Can I remove the built-in agents or pin their versions?
>
> Yes. Delete the agents that you do not want: the deletion stays after resume and fork. To pin a version, install your own copy. Your copy is used. Read [Deleted files stay deleted](/snapshots/whats-saved#deleted-files-stay-deleted).

> [accordion] Can I use several Claude or ChatGPT accounts?
>
> Yes. Credential profiles hold several sign-ins and keys per provider. You can switch between them. Read [Credential profiles](/ai-credentials#credential-profiles).

> [accordion] One sandbox per user, per project, or per session?
>
> [Sandbox per user](/platform-guide) compares the three patterns and their costs.

> [accordion] Can I reuse one sandbox for many of my end users?
>
> Give each user their own sandbox. boat does not clean a sandbox between your users, and containers inside one sandbox are not isolated by boat. Start each sandbox from a saved snapshot instead. Read [One sandbox per end user](/security#one-sandbox-per-end-user).

> [accordion] How long should I leave a user's sandbox running before stopping it?
>
> boat has no idle timer. Run your own countdown, and call `boat stop` a few seconds to about two minutes after the agent finishes. Resume takes seconds, but each resume counts as a start. Read [Sandbox per user](/platform-guide).

> [accordion] How do I handle launch spikes?
>
> 1. Prepare one sandbox and save it as a [saved snapshot](/snapshots/templates).
> 2. Start each user's sandbox from it with `boat new --from <name>`.
> 3. Make sure that your start limits cover the peak.
>
> A sandbox from a saved snapshot gets the full disk in seconds, so you never pay for the same install again.

## API, SDK and CLI

> [accordion] Which API key preset can create sandboxes?
>
> `ci` creates, uses and deletes sandboxes. `full-sandbox` uses existing sandboxes only. `admin` can do everything. An older `ci` key lacks resume: create a new one. Read [Presets](/api-keys/scopes#presets).

> [accordion] Are API keys tied to my account or to an organization?
>
> A key acts as you. An organization key, made with that organization selected in the dashboard, always bills that organization and sees nothing else. An account key bills your active wallet, or the organization named with `X-Boat-Org: <org>`. Read [API keys](/api-keys).

> [accordion] How long do keys last? How do I test a key?
>
> Keys last 30 days by default and 365 days at most. A key created with `--ttl never` (or "Never" in the dashboard) works until you revoke it. Test a key with `GET /me`. Read [API keys](/api-keys).

> [accordion] A create timed out. How do I avoid a second sandbox?
>
> Send an `Idempotency-Key` header on every create and fork. A retry with the same key returns the same sandbox and spends no start. Read [Retry rules](/limits#retry-rules).

> [accordion] My delete call does nothing.
>
> Every delete needs the header `X-Ascii-Confirm-Delete` with the exact target id. Without it, boat answers `409` and deletes nothing. In the TypeScript SDK, pass `xAsciiConfirmDelete`. Read [Delete a sandbox or snapshot](/data-retention/delete).

> [accordion] My command never returns because it starts a background process.
>
> The call waits while a process keeps the output open. Run the command detached: `boat exec <id> --detach "<command>"`, or `"detached": true`. Read [Background commands](/long-running-tasks/background-commands).

> [accordion] How do I follow, read or kill a detached command?
>
> Read only new output with offsets, attach with `boat exec <id> --attach <pid>`, and stop it with `boat exec <id> --kill <pid>`. Read [Background commands](/long-running-tasks/background-commands).

> [accordion] A command returns sandbox_restoring or 502 right after a resume.
>
> `sandbox_restoring` means that the command did not run. Retry after 1 to 3 seconds. A 502 without that code can mean that the command ran, so check its effect first. Read [API overview](/api/v1).

> [accordion] Can parallel agents each clean up only their own sandbox?
>
> Pass the sandbox id to every command. Without an id, the CLI uses the current sandbox of that shell. Set an auto-stop on each sandbox so that lost ones stop by themselves. Read [CLI reference](/cli-reference).

> [accordion] Can I get events or metrics instead of polling?
>
> Yes. Webhooks send 6 events: ready, error, archived (stopped), hydrated, degraded and recovered. OpenTelemetry export sends metrics and events to your collector. Read [Webhooks](/webhooks) and [OpenTelemetry](/opentelemetry).

## Teams

> [accordion] How do I move my personal plan into an organization?
>
> Do not cancel the personal plan by hand: its sandboxes stop with it. The owner runs `boat --org <org> org migrate`. Read [Move a personal plan](/organizations/move-personal-plan).

> [accordion] The dashboard uses my team, but the API gives trial limits or subscription_required.
>
> The API billed your personal account. Run `boat org switch <org>` one time, or send `X-Boat-Org: <org>` on each call. `GET /limits` shows the wallet that a create bills. Read [Active wallet](/organizations/active-wallet).

> [accordion] A teammate cannot see my sandbox.
>
> Members see the sandboxes that the organization pays for. Personal sandboxes stay hidden. Read [A teammate cannot see or use my sandbox](/organizations/active-wallet#a-teammate-cannot-see-or-use-my-sandbox).

> [accordion] Does each seat need a real person? Do email aliases add seats?
>
> No person is needed. Set the seat count on the Billing tab. A seat counts accounts, not emails, so aliases accepted by the same account add no seat. On the \$2000 plan each seat adds the full plan limits; below it, 20%. Read [Seats](/organizations/seats-and-limits#seats).

> [accordion] An invite fails with "could not add the paid seat".
>
> Accepting an invite with no empty seat charges the organization card for one seat. The card failed, so the invite stays unused. Fix the card with **Manage billing** on the organization's Billing tab. Read [Seats](/organizations/seats-and-limits#seats).

> [accordion] How do I move a plan from an organization back to personal?
>
> There is no one-step move. Run `boat org switch personal`, then `boat billing plan 20`. Read [Move a plan between personal and organization](/billing/plan-changes#move-a-plan-between-personal-and-organization).

## Reliability and errors

> [accordion] My sandbox does not answer, or it is in error.
>
> After a kernel crash, the sandbox restarts by itself in about 15 seconds. If it still does not answer, run `boat stop --force <id>`, then `boat resume <id>`. You lose what was written after the last snapshot. If you cannot lose that work, [contact us](/support) within 3 days. Read [Troubleshooting](/troubleshooting#a-sandbox-does-not-answer).

> [accordion] A command was killed with exit code 137.
>
> The command ran out of memory. Linux killed it, and the sandbox kept running. The result shows `oomKilled: true`. Use less memory or a bigger size. Read [Exit code 137](/troubleshooting#a-command-was-killed-exit-code-137-out-of-memory).

> [accordion] I got an out-of-disk email. What do I do?
>
> boat emails you at 85% and at 95% disk use. At 95%, snapshots fail. Free space with `docker system prune` and `sudo apt-get clean`, or resume with a bigger size. Read [Out-of-disk emails](/troubleshooting#out-of-disk-emails).

> [accordion] My sandbox shows degraded.
>
> boat cannot reach the sandbox through the paths that it needs, often because of a firewall rule. boat does not stop it. Remove the rule, and boat sends `sandbox.recovered`. Read [What happens to a blocked sandbox](/hosting/firewall#what-happens-to-a-blocked-sandbox).

> [accordion] The first outbound connection right after ready fails.
>
> boat has no separate network signal. Retry a failed first connection. Read [Readiness and resume speed](/readiness).

> [accordion] Where do I see incidents?
>
> Platform status is on [status.ascii.dev](https://status.ascii.dev). Send sandbox ids to [support](/support) when a sandbox misbehaves. Read [Compliance and uptime](/compliance).

## Security, data and compliance

> [accordion] Which region do sandboxes run in? Where is my data stored?
>
> Sandboxes run in the EU: Germany, Finland and France. You cannot pick a region. Snapshot copies can be stored outside the EU. Read [Data location](/compliance#data-location).

> [accordion] Do you have compliance certifications or an SLA?
>
> SOC 2 is in progress. Sandboxes have a measured uptime of 99.95%. Platform status is on [status.ascii.dev](https://status.ascii.dev). Read [Compliance and uptime](/compliance).

> [accordion] Can one sandbox see another? Are containers inside a sandbox isolated?
>
> Each sandbox is its own virtual machine. Sandboxes share no disk and no processes. The isolation boundary is the sandbox, not a container inside it. Read [Isolation between sandboxes](/security#isolation-between-sandboxes).

> [accordion] Which boat credentials are inside my sandbox?
>
> `ASCII_TOKEN` hosts ports of its own sandbox only. The in-sandbox API key works on its own sandbox only. **Safe for third parties** removes the key and all your secrets. Read [boat credentials inside a sandbox](/security#boat-credentials-inside-a-sandbox).

> [accordion] Do snapshots contain my secrets?
>
> A snapshot saves the disk as it is. Secrets that you write into files, including container settings, are in it. Keep keys out with the AI credentials proxy, or turn snapshots off for throwaway sandboxes. Read [Snapshots and monitoring off](/data-retention/snapshots-and-monitoring-off).

> [accordion] My delete stays blocked. Must I send it again?
>
> No. `waiting_for_uploads` erases at `expectedBy`. `retrying` tries again by itself. A delete never waits for a fork or a saved snapshot: it completes, and they keep the data they read. Poll with `boat deletion status <id>`. Read [How a delete works](/data-retention/delete#how-a-delete-works).

> [accordion] How do I report a security issue?
>
> Write to support with "security" in the subject. Read [Report a security issue](/compliance#report-a-security-issue).
