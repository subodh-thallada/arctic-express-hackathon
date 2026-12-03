<!-- Source: https://docs.boat.dev/api-keys | fetched 2026-12-02 | verbatim copy -->

# API keys and tokens
Source: https://docs.boat.dev/api-keys

Create scoped, expiring boat API keys, use them as bearer tokens, and revoke a leaked key.

Create a key for CI or a server:

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
boat api-key create ci --preset ci --ttl 90d
```

Store the secret as `BOAT_API_KEY`. Send it as a bearer token:

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
curl -sS https://boat.dev/api/v1/me -H "Authorization: Bearer $BOAT_API_KEY"
```

* A new key starts with `boat_`. Older keys start with `box_` and still work.
* Every new key expires. The maximum is 365 days.
* Every new key has a scope. boat checks it on each request.
* A key acts as you. It is either an **organization key** or an **account key**.

| Key | Made from | Bills and sees | Account settings |
| - | - | - | - |
| Organization key | The dashboard with that organization selected, `boat --org <org> api-key create`, `boat api-key create` while that organization is active, or `"org": "<org>"` (or `X-Boat-Org: <org>`) on `POST /api-keys/scoped` | That organization only. A request that names another organization or Personal gets `403 api_key_org_mismatch`. | Refused (`403 api_key_org_forbidden`): webhooks, AI credentials, billing, keys, members. |
| Account key | The dashboard with Personal selected, `boat --org personal api-key create`, or a request that names no organization | The organization a request names with `X-Boat-Org: <org>`, else your active wallet. Read [Active wallet](/organizations/active-wallet). | Allowed, if the scope allows it. |

The dashboard lists the keys of the selected organization. Personal lists the account keys.

> [!WARNING]
>
> A key leaked? Revoke it now. Read [Key leaked](/api-keys/store-rotate-revoke#key-leaked).

> [!WARNING]
>
> Treat API keys as secrets. Do not commit them, print them in logs or put them into images.

## Main task

1. [Create a key](/api-keys/create-and-list#create-a-key) with the smallest scope that does the job.
2. [Store it](/api-keys/store-rotate-revoke#store-a-key) as `BOAT_API_KEY` in your platform secret manager.
3. [Use it](/api-keys/create-and-list#use-the-key) from the CLI, the API or an SDK.
4. [Rotate or revoke it](/api-keys/store-rotate-revoke) when you need to.

## Production guidance

* Use one key per job.
* Use the shortest TTL that works for you.
* Use `read-only` or `ci`. Full account access requires an explicit `--preset admin`.
* Pass at least one of `--preset`, `--actions`, `--sandbox` or `--env`.
* Limit a key to sandboxes or environments with `--sandbox` or `--env` when you can.
* For keys inside your end users' sandboxes, read [Security for platforms](/security).

## Learn more

> [card] [Scopes](/api-keys/scopes)
>
> Actions, presets, the in-sandbox API key and scope errors.

> [card] [Create and list keys](/api-keys/create-and-list)
>
> Create a key, use it, list your keys and see the usage of one key.

> [card] [Store, rotate and revoke](/api-keys/store-rotate-revoke)
>
> Revoke a leaked key, store a key and replace its secret.

> [!NOTE]
>
> Keys created before scoped keys existed have no expiry and full access. Replace them with new scoped keys. `boat api-key list` shows them with no expiry.
