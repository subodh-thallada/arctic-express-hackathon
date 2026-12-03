<!-- Source: https://docs.boat.dev/network-policy/inbound | fetched 2026-12-02 | verbatim copy -->

# Inbound
Source: https://docs.boat.dev/network-policy/inbound

Let only boat and your own addresses connect to a sandbox, so code inside cannot make a port public. Publish a port yourself, from outside the sandbox.

| `inbound` | Dashboard | Who can open a port | Who can connect |
| - | - | - | - |
| `open` (default) | Opened ports only | You, and code in the sandbox | You, over SSH and the desktop. Other ports stay closed until one is open; then anyone on the internet reaches that port. |
| `boat-only` | Locked (boat only) | Only you, from outside the sandbox | Only boat, and the URLs that you publish from outside the sandbox |
| `boat-only` with a list of addresses | Locked (boat + 2 addresses) | Only you, from outside the sandbox | The same, and the addresses in the list: SSH and raw ports |

A sandbox is not open to the internet by default: its own [firewall](/hosting/firewall) refuses inbound connections. But code with root in a sandbox can open a port to the internet. With `boat-only`, the host drops every connection that does not come from boat. **Code in the sandbox cannot make a port public.**

With `open` and an outbound `deny` or `allow`, code in the sandbox cannot get a public URL from boat. It can still open a port on the address of the sandbox. Read [Public ports](/network-policy/outbound#public-ports).

`boat-only` also stops your own SSH. To keep it, [list your own addresses](#let-your-own-addresses-in).

## Set it

```bash CLI theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat new --inbound boat-only
boat network set bx_f7k2q9hd --inbound boat-only
boat network set bx_f7k2q9hd --inbound open
```

```bash curl theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
curl -sS -X PUT "$BOAT_API_BASE/sandboxes/bx_f7k2q9hd/network" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"inbound":"boat-only"}'
```

```ts TypeScript theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
await boat.setNetworkPolicy({ sandboxId, inbound: "boat-only" });
```

```python Python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
from boat_sdk.models.network_policy_request import NetworkPolicyRequest

boat.set_network_policy(sandbox_id, NetworkPolicyRequest(inbound="boat-only"))
```

* `boat-only` works on new and running sandboxes. Their host applies it.
* `inbound` is separate from the [outbound](/network-policy/outbound) mode. A request that names one side keeps the other side.
* A change to `boat-only` also ends the connections that are open to the sandbox.
* For many sandboxes, set it on an [environment](/network-policy/environments): `boat env set base --inbound boat-only`.

## Let your own addresses in

List the public addresses that you connect from. A listed address connects directly to the sandbox. The host drops every other address.

```bash CLI theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat new --allow-from me
boat network set bx_f7k2q9hd --allow-from 192.0.43.7 --allow-from 2001:500:88:200::/64
boat network set bx_f7k2q9hd --add-allow-from me
boat network set bx_f7k2q9hd --inbound boat-only    # boat only, empty list
```

```bash curl theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
curl -sS -X PUT "$BOAT_API_BASE/sandboxes/bx_f7k2q9hd/network" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"inbound":"boat-only","inboundAllow":["192.0.43.7","2001:500:88:200::/64"]}'

# Add one address to the list that the sandbox has
curl -sS -X PUT "$BOAT_API_BASE/sandboxes/bx_f7k2q9hd/network" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"inbound":"boat-only","inboundAllowAdd":["192.0.43.8"]}'
```

```ts TypeScript theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
await boat.setNetworkPolicy({
  sandboxId,
  inbound: "boat-only",
  inboundAllow: ["192.0.43.7", "2001:500:88:200::/64"],
});
```

```python Python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
from boat_sdk.models.network_policy_request import NetworkPolicyRequest

boat.set_network_policy(sandbox_id, NetworkPolicyRequest(
    inbound="boat-only",
    inbound_allow=["192.0.43.7", "2001:500:88:200::/64"],
))
```

| Flag | What it does |
| - | - |
| `--allow-from <ip\|cidr\|me>` | Sets the whole list. Repeat it for more entries. It also sets `--inbound boat-only`. You cannot use it with `--inbound open`. |
| `--add-allow-from <ip\|cidr\|me>` | Adds to the list that the sandbox has. Only on `boat network set`. It uses `inboundAllowAdd`. |
| `--inbound boat-only`, no list flag | Empties the list. |

* `me` is the address that boat sees you from.
* In the API, the list is `inboundAllow`. A list with entries needs `"inbound":"boat-only"` in the same request.
* A request that names `inbound` without `inboundAllow` empties the list. A request that names neither keeps both.
* To add one address, use `inboundAllowAdd`: a list that you read earlier can be out of date. Only `PUT /sandboxes/{id}/network` takes it.
* `inboundAllowAdd` also makes an open sandbox `boat-only`. Do not send it together with an `inboundAllow` that has entries.
* An answer holds `network.inboundAllow` only when you ask for it. Ask for it with `?include=inboundAllow`. Read [Read the list](#read-the-list).
* A change applies to a running sandbox in seconds. It ends the open connections from an address that you remove.
* The list stays through stop, resume, fork and saved snapshots.
* For many sandboxes, set it on an [environment](/network-policy/environments): `boat env set base --allow-from 192.0.43.7`.

### Read the list

```bash CLI theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat network get bx_f7k2q9hd
```

```bash curl theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
curl -sS "$BOAT_API_BASE/sandboxes/bx_f7k2q9hd/network?include=inboundAllow" \
  -H "Authorization: Bearer $BOAT_API_KEY"
```

```ts TypeScript theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
const { network } = await boat.getNetworkPolicy({ sandboxId, include: ["inboundAllow"] });
console.log(network.inboundAllow);
```

```python Python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
print(boat.get_network_policy(sandbox_id, include=["inboundAllow"]).network.inbound_allow)
```

* With `include=inboundAllow`, `network.inboundAllow` is always an array. It is empty when there is no list.
* Without `include`, the answer has the fields that it had before. Older clients and SDKs continue to work.
* The same parameter works on `PUT /sandboxes/{id}/network`, `GET /environments` and `PUT /environments/{id}`.
* On the two sandbox routes, `include=access` adds `access`: what you may do with the policy. Ask for both with `?include=inboundAllow,access`.
* The sandbox object (`GET /sandboxes/{id}`, the list, create and fork) never holds the list. `boat info` shows `inbound boat-only` with no count.
* The CLI always asks for the list: `boat network get --json` and `boat env list --json` hold `inboundAllow`.

### Entries

| Rule | Value |
| - | - |
| An entry | A public IPv4 or IPv6 address, or a CIDR range. No domain, port or path. |
| Entries in one list | 50 at most |
| Refused | Private ranges, reserved ranges and `/0`. Documentation ranges such as `203.0.113.0/24` are reserved. |

boat writes each entry in its standard form and removes entries that repeat. An IPv4-mapped IPv6 address is saved as its IPv4 address: `::ffff:192.0.43.8` becomes `192.0.43.8`.

### Find your address

| Where | How |
| - | - |
| CLI | Write `me` as the entry |
| API | [`GET /caller-address`](/api/reference/account/get-caller-address) answers `{"address":"192.0.43.7"}` |
| `boat network get <id>` | On a sandbox with a list, a line shows your address, and if it is in the list |

The address is `null` when boat cannot tell it.

> [!NOTE]
>
> boat sees one address of yours: the address that your API request comes from. Your network can use another address for the other IP version (IPv4 or IPv6). SSH then comes from an address that is not in the list. Add both your IPv4 address and your IPv6 address.

### SSH from an address that is not in the list

A sandbox takes SSH over IPv4 and over IPv6. `boat ssh`, `boat scp` and `boat forward` first ask the API for access. boat sees only the address of that API request.

| The address of your API request | The API answers |
| - | - |
| Is in the list | Normally |
| Is not in the list, and the list holds an entry of the other IP version | Normally. The host then accepts or drops the SSH connection by its real address. |
| Is not in the list, and the list holds no entry of the other IP version | `403 inbound_not_allowed`. The answer gives your address. |

The CLI then does this:

| SSH would use | The CLI |
| - | - |
| The IP version of your API request, and your address is not in the list | Adds your address before it connects, when you can change the policy. It prints one line. When you cannot, it prints the cause, and the command for a person who can. |
| The other IP version | Prints a warning and connects |

## What works with boat only

> [card] Works from any address
>
> * `boat exec` and the [command API](/ssh-access#run-commands)
> * File read and write through the API
> * Snapshots, stop, resume and fork
> * A port that you [publish from outside](#publish-a-port)

> [card] Works from a listed address only
>
> * `boat ssh`, `boat scp`, `boat forward` and editors over SSH
> * Raw ports on the IP address of the sandbox

> [card] Stays off, with or without a list
>
> * Desktop and browser streaming
> * `host <port>` inside the sandbox
> * [Signed URLs for large files](/ssh-access#large-files)

* What stays off answers `403 inbound_closed`. These go through the public gateway of boat, which cannot check the address of the caller.
* With an empty list, SSH and raw ports stop for every address. SSH answers `403 inbound_closed`.
* The sandbox has no URL of its own: `url` is `null`.
* `sshEndpoint` is `null` with an empty list. With a list, the sandbox gives it again.

> [!WARNING]
>
> `boat-only` stops your own SSH unless you list your address. Root in the sandbox decides what answers on the SSH port, so boat opens that port to listed addresses only.

## Publish a port

With `boat-only`, only a caller **outside** the sandbox can publish a port.

| Caller | Can publish |
| - | - |
| Your session: the dashboard, or the CLI on your computer | Yes |
| An API key with the `host` action, used outside the sandbox | Yes |
| The `host` command, the `ASCII_TOKEN` and the API key in the sandbox | No |
| Any key, used inside a sandbox with outbound `deny` or `allow` | No |

```bash CLI theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat exec bx_f7k2q9hd --detach "python -m http.server 3000"
boat host bx_f7k2q9hd 3000
```

```bash curl theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
curl -sS -X POST "$BOAT_API_BASE/sandboxes/bx_f7k2q9hd/host" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"port":3000}'
```

* The answer is the public URL. It carries a token, as on an open sandbox. Read [Public URLs](/hosting).
* A published URL is public. The list of addresses does not apply to it.
* A published port stays through stop and resume.
* When you set `boat-only`, boat keeps the ports that you published from outside. It removes the others.
* A published URL works with every outbound mode.

> [!WARNING]
>
> Do not put your account API key in a sandbox that runs untrusted code. With outbound `open`, code that holds it can publish a port: boat cannot tell that call from yours. With outbound `deny` or `allow`, boat refuses it.
