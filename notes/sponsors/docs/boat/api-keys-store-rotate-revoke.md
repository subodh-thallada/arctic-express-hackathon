<!-- Source: https://docs.boat.dev/api-keys/store-rotate-revoke | fetched 2026-12-02 | verbatim copy -->

# Store, rotate and revoke
Source: https://docs.boat.dev/api-keys/store-rotate-revoke

Revoke a leaked boat API key, store a key safely, and replace its secret with or without downtime.

## Key leaked

Do these steps now, in this order.

1. Sign in, or use a key that can create keys. A key with less access cannot revoke.
   ```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
   boat login
   ```
2. Find the key and revoke it. Find the id by its name, prefix or last four characters.
   ```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
   boat api-key list
   boat api-key revoke <id>
   ```
3. See what the key created. Delete the sandboxes that you do not know.
   ```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
   boat api-key usage <id> --verbose
   ```
4. Look for new keys that you did not create. An `admin` key or a key with `account.admin` can create keys. Revoke them too.
5. Create a replacement with the smallest scope. Update your secret manager. Read [Create a key](/api-keys/create-and-list#create-a-key).

You can also click **Revoke** in the [API Keys](https://boat.dev/dashboard?tab=api-keys) tab of the dashboard.

## Store a key

| Platform | Store as |
| - | - |
| Railway | Variable named `BOAT_API_KEY` |
| GitHub Actions | Repository or environment secret named `BOAT_API_KEY` |
| Docker Compose | Environment variable or secret named `BOAT_API_KEY` |
| Kubernetes | Secret mounted or exposed as `BOAT_API_KEY` |

Do not put API keys in:

* Dockerfiles
* Images
* Source code
* Shell history
* Public CI logs

## Rotate a key

Rotate does these things:

* It revokes the old secret immediately.
* It keeps the id, the scope and the expiry date of the key.
* It replaces the secret and shows the new secret one time only.

Rotate does not extend the lifetime of the key. It does not change a legacy key into a scoped key.

You cannot rotate an expired scoped key. The API returns `409 api_key_expired`. Create a replacement key instead.

Rotate needs a browser session, or a key that can create keys. Such a key rotates itself or any key that it could create. Read [What a key cannot do](/api-keys/create-and-list#what-a-key-cannot-do).

### Rotate with downtime

Use **Rotate** only when you can update the deployed secret immediately.

1. Rotate the key. Run `boat api-key rotate <id>`, or use the dashboard. To find the id, run `boat api-key list`.
2. Copy the new secret.
3. Update `BOAT_API_KEY` in your platform secret manager.
4. Redeploy or restart the workers that use the key.

### Replace without downtime

1. Create a new key.
2. Update the platform secret to the new key.
3. Redeploy or restart the workers.
4. When the new deployment is live, revoke the old key.

## Revoke a key

Run `boat api-key revoke <id>`, or click **Revoke** in the dashboard. Revoke needs a browser session, or a key that can create keys. Such a key revokes itself or any key that it could create. The command does not take `--yes`.

* Revoke turns off the key immediately.
* The next boat API request with that secret fails with an auth error. This includes existing CLI configs and running processes.
* A command stream that the key has open ends within 15 seconds, with `api_key_revoked`.
* The sandboxes and Agents that the key created stay.
* `boat api-key usage <id>` still shows their totals.

### What revoke does not cut

| What the key did | It stays until you |
| - | - |
| Added an SSH key to a sandbox | Remove the line from `~/.ssh/authorized_keys` in the sandbox |
| Opened an SSH session | Close the session, or stop the sandbox |
| Started a command | Stop the command |
| Hosted a port or opened a desktop URL | [Replace the token](/hosting#replace-a-leaked-token), or hide the port |
| Created another key | Revoke that key |
