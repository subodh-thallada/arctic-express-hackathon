<!-- Source: https://docs.boat.dev/network-policy/untrusted-code | fetched 2026-12-02 | verbatim copy -->

# Run untrusted code
Source: https://docs.boat.dev/network-policy/untrusted-code

Set up sandboxes for code that you do not trust: no secrets inside, no connection out, no port open to the internet, and results through boat.

Make this setup one time, on an environment.

| The code cannot | Because of |
| - | - |
| Read your secrets | Safe for third parties |
| Call out to the internet | Outbound `deny` |
| Open a port to the internet | Inbound `boat-only` |
| Use the boat API with another key | Automatic, with `deny` or `allow` |

**1. Make the environment**

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat env new untrusted
boat env set untrusted --safe-for-third-parties true --network deny --allow-from 192.0.43.7
```

* `--allow-from` sets inbound `boat-only` and keeps your own SSH. Write the public address of your server or your office. Read [Let your own addresses in](/network-policy/inbound#let-your-own-addresses-in).
* Without SSH, use `--inbound boat-only` instead.
* To allow some hosts, use `--network allow --allow <entry>`. Read [Outbound](/network-policy/outbound).

**2. Start each sandbox in it, from your server**

```bash CLI theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat new --environment untrusted
```

```bash curl theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
curl -sS -X POST "https://boat.dev/api/v1/sandboxes" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"ttlSeconds":3600,"environment":"untrusted"}'
```

Check it with `boat network get <id>`:

```text theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
network: deny (no outbound connection)
status:  enforced
source:  environment
inbound: boat only + 1 address (192.0.43.7)
from 192.0.43.7
api:     bound (the sandbox reaches the boat API only as itself)
```

**3. Run the code and get the results through boat**

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat exec bx_f7k2q9hd -- python job.py
```

SSH works from the address in the list only. The desktop does not work on these sandboxes. From any other address, use `boat exec` and the [file API](/ssh-access#copy-files).

## Show a port of such a sandbox

Only you can publish a port, from outside the sandbox. Code inside cannot.

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat host bx_f7k2q9hd 3000
```

The published URL works with outbound `deny` and `allow`. Read [Publish a port](/network-policy/inbound#publish-a-port).

## Keys

* Keep your account API key on your server. Never put it in the sandbox.
* To give a person or a program access to one sandbox, create [a key for one sandbox](/api-keys/create-and-list#a-key-for-one-sandbox).

> [!WARNING]
>
> A policy does not stop every leak. Read the [limits](/network-policy/reference#limits) before you rely on it.
