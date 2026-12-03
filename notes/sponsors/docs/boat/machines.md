<!-- Source: https://docs.boat.dev/machines | fetched 2026-12-02 | verbatim copy -->

# Sandbox sizes: CPU, memory, disk
Source: https://docs.boat.dev/machines

The four sandbox sizes with their vCPU, RAM, disk and price per hour, how to pick one, and what every sandbox can do: root, Docker, systemd, no GPU.

Pick a size with `--type` when you create a sandbox. Without `--type`, you get `default` (the medium size).

| Size | Per hour | CPU | RAM | Disk |
| - | - | - | - | - |
| `small` | **\$0.018** | 2 vCPU | 4 GB | 51 GB |
| `default` | **\$0.036** | 4 vCPU | 8 GB | 51 GB |
| `large` | **\$0.072** | 8 vCPU | 16 GB | 111 GB |
| `xlarge` \* | **\$0.200** | 16 vCPU | 32 GB | 251 GB |

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat new --type large
```

* `large` needs your first payment. The [free trial](/free-trial) cannot use it.
* \* `xlarge` needs the \$100 plan or higher. You do not need to contact us. Normal compute rates and account limits apply.
* These four sizes are the only sizes. boat has no custom size and no size above `xlarge`.
* "Disk" is the maximum size of your own files. The operating system and the pre-installed tools are not in it. Run `df -h /` in a sandbox to see the live figure.
* All sizes are x86_64. No size has a GPU.
* For sandboxes at once and start limits per plan, see [Limits and errors](/limits).
* The dashboard Sandboxes page shows the size of each sandbox in the **Type** column. Filter by size with **Type**. The API returns it as `type`.

```bash CLI theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat new
boat new --type small
boat new --type large
```

```bash curl theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
curl -sS -X POST "https://boat.dev/api/v1/sandboxes" \
  -H "Authorization: Bearer $BOAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"type":"large","ttlSeconds":3600}'
```

```ts TypeScript theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
const created = await sandbox.create({ type: "large", ttlSeconds: 3600 });
```

```python Python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
from boat_sdk.models.create_sandbox_request import CreateSandboxRequest

created = sandbox.create(create_sandbox_request=CreateSandboxRequest(type="large", ttl_seconds=3600))
```

Stop, resume and fork keep the size. A fork gets the size of its source sandbox. To change the size, stop the sandbox, then resume it with `--type`. Read [Change size](/machines/change-size).

## What every sandbox has

Each sandbox is a full Linux virtual machine with its own kernel.

| | |
| - | - |
| OS | Ubuntu 24.04 LTS, Linux 6.8, x86_64. Read [Base image and pre-installed tools](/machines/tools). |
| Root and sudo | The user is `user`. Passwordless `sudo` gives full root. |
| Services | Real `systemd`: services, timers, `journalctl` |
| Containers | Docker with BuildKit and Compose, on the sandbox's own kernel. `user` runs `docker` without `sudo`. |
| Network | Public IPv4 or IPv6 plus outbound internet. Expose ports with a [public URL](/hosting). |
| GPU | None. Graphics run on the CPU. The [desktop](/desktop-streaming) and headless Chrome work. |
| Nested virtualization | `/dev/kvm` on every sandbox. Read [Virtualization](/machines/virtualization). |

## Learn more

> [card] [Base image and pre-installed tools](/machines/tools)
>
> Languages, coding agents, Docker and utilities, with their versions.

> [card] [Change size](/machines/change-size)
>
> Stop the sandbox, then resume it with a bigger or smaller size.

> [card] [Virtualization](/machines/virtualization)
>
> Run KVM, Firecracker or the Android emulator in a sandbox.

> [card] [Fail fast when no machine is free](/machines/fail-fast)
>
> Get an answer in about 1.5 seconds when no machine of your size is ready.

## Related

* [Desktop streaming](/desktop-streaming)
* [Public URLs](/hosting)
* [SSH access](/ssh-access)
