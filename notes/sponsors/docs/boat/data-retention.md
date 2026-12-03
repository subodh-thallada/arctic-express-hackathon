<!-- Source: https://docs.boat.dev/data-retention | fetched 2026-12-02 | verbatim copy -->

# Data retention and deletion
Source: https://docs.boat.dev/data-retention

How long boat keeps each kind of data, stop versus delete, zero data retention, and the records that stay after a deletion.

This page is part of [Security and isolation](/security).

## How long boat keeps data

| Data | boat keeps it |
| - | - |
| Newest snapshot of a running sandbox | While it runs |
| Newest snapshot of a stopped sandbox | At least 14 days after the stop. Then it becomes eligible for automated retention cleanup. Once deleted, resume and fork fail with `409 snapshot_data_expired` ([details](/snapshots/stop#keep-a-stopped-sandbox-longer-than-14-days)) |
| Older snapshots of a sandbox | A short time, usually less than a day. Resume and fork never use them |
| Saved snapshot | No scheduled expiry. You can remove it. Saved snapshots above your plan's included count can be deleted 7 days after your wallet is empty ([details](/snapshots/templates#when-your-wallet-is-empty)) |
| Deleted sandbox or snapshot | Gone from lists at once. boat erases the stored data in the background ([details](/data-retention/delete)) |
| Command history: `boat exec` and API commands, with output | 7 days |
| Output of every other process | 72 hours |
| Closed account | 30 days, then boat purges it ([details](/data-retention/close-account)) |
| With zero data retention | boat deletes a sandbox's data when it stops ([details](/data-retention/zero-data-retention)) |
| With snapshots off | Nothing. A stop erases the sandbox ([details](/data-retention/snapshots-and-monitoring-off#snapshots-off)) |

An empty wallet stops your sandboxes after the included time is used. It does not delete them. Read [Why did my sandbox stop?](/troubleshooting#why-did-my-sandbox-stop).

The retention cleanup runs automatically when enabled. It currently reports eligible stopped sandboxes without deleting them in production. The 14-day rule does not yet trigger deletion there. Other deletion requests, such as `boat delete`, still run.

## Stop is not delete

A stop keeps the disk. A delete erases it.

| Action | Can you resume the sandbox? | What happens to data? |
| - | - | - |
| **[Stop](/snapshots/stop)** | Yes, for at least 14 days | The newest snapshot becomes eligible for automated cleanup after day 14. The job is currently report-only in production. Once deleted, resume and fork fail with `409 snapshot_data_expired`. To keep it longer, save a saved snapshot before day 14: `boat snapshot <id> <name>`. |
| **[Delete](/data-retention/delete)** | No | boat erases the sandbox content, its unshared snapshots and its machine data. You cannot undo it. |
| **[Zero data retention (ZDR)](/data-retention/zero-data-retention)** | No, after a stop | boat deletes the data of every sandbox when it stops. |
| **[Snapshots off](/data-retention/snapshots-and-monitoring-off#snapshots-off)** | No | boat never saves the sandbox. A stop erases it. |
| **[Monitoring off](/data-retention/snapshots-and-monitoring-off#monitoring-off)** | Yes | boat keeps no command or process output, no process list and no CPU/RAM samples. |

The API reports a stopped sandbox as `archived`. This is the same stop. It is not a deletion.

## Command history

The [command history](/long-running-tasks/command-history) of a sandbox is account data.

* A delete erases the history with the rest of the sandbox.
* With ZDR, a stop queues the history for deletion with the rest of the sandbox.
* With ZDR, boat does not save the output that a process wrote after the last 30-second read.

## All surfaces

Every task on these pages works on all four surfaces.

| | CLI | API | SDKs | Dashboard |
| - | - | - | - | - |
| Delete a sandbox | `boat delete <id>` | `DELETE /sandboxes/{sandboxId}` | `deleteSandbox` | [Sandboxes](https://boat.dev/dashboard?tab=sandboxes) `⋯` → **Delete permanently…** |
| Delete a snapshot | `boat snapshot delete <id>` | `DELETE /snapshots/{snapshotId}` | `deleteSnapshot` | [Snapshots](https://boat.dev/dashboard?tab=snapshots) |
| Delete all snapshots of a sandbox | `boat snapshot delete --all <id>` | `DELETE /sandboxes/{sandboxId}/snapshots` | `deleteSandboxSnapshots` | [Snapshots](https://boat.dev/dashboard?tab=snapshots) → Select all |
| Delete a saved snapshot | `boat snapshot rm <name>` | `DELETE /saved-snapshots/{name}` | `deleteSavedSnapshot` | [Snapshots](https://boat.dev/dashboard?tab=snapshots) |
| Poll an operation | `boat deletion status <id>` | `GET /deletion-operations/{id}` | `getDeletionOperation` | shown inline while deleting |
| Read ZDR | `boat data-retention status` | `GET /account/data-retention` | `getDataRetention` | [Account](https://boat.dev/dashboard?tab=account) |
| Enable ZDR | `boat data-retention enable` | `PATCH /account/data-retention` | `updateDataRetention` | [Account](https://boat.dev/dashboard?tab=account) |

> [!WARNING]
>
> You cannot cancel a deletion operation. If you disable ZDR, only future stops change. Operations that boat already accepted continue.

## Records kept after content deletion

boat keeps only the records that it needs for security, abuse prevention, compliance and billing. These records are:

* The history of which machine ran each sandbox, and when.
* Network attribution, such as assigned IP and MAC records.
* Security audit events.
* Billing and usage records.

These records show who controlled the infrastructure and when. They do not keep your sandbox files, prompts, messages, secrets or generated artifacts.

For a privacy request, use [Support](/support).

## Learn more

> [card] [Delete a sandbox or snapshot](/data-retention/delete)
>
> Delete a sandbox or snapshots, follow the operation, and how saved snapshots are deleted.

> [card] [Zero data retention](/data-retention/zero-data-retention)
>
> Read and enable ZDR. What changes when it is on.

> [card] [Snapshots off and monitoring off](/data-retention/snapshots-and-monitoring-off)
>
> Keep no snapshots, or keep no monitoring data, for one sandbox or the whole account.

> [card] [Close your account and GDPR erasure](/data-retention/close-account)
>
> Close your account, reopen it in 30 days, or erase it for good.

## Related

* [Privacy Policy](https://boat.dev/privacy)
* [Snapshots](/snapshots)
* [CLI reference](/cli-reference)
* [API overview](/api/v1)
* [Delete sandbox API](/api/reference/sandboxes/permanently-delete-sandbox-data)
* [Update data retention API](/api/reference/account/update-account-data-retention-policy)
