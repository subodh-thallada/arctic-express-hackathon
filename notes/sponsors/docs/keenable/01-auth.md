<!-- Verbatim pages from https://docs.keenable.ai/llms-full.txt, fetched 2026-12-02. Pages: api-keys, api-reference/auth-user, api-reference/fetch-public, api-reference/search-public, authentication, data-privacy, guides/keyless-access, security -->

# Get a Keenable API key
Source: https://docs.keenable.ai/api-keys

Add an API key in three steps to lift the keyless hourly cap and get 100,000 free requests a month. Your code stays the same.

An API key removes the hourly cap of the keyless tier and gives your organization 100,000 free requests a month. Your code stays the same: the SDKs pick the key up from the environment.

**1. Create a key in the console**

Open the [Keenable console ↗](https://app.keenable.ai/console?utm_source=docs\&utm_medium=cta\&utm_campaign=api_keys\&utm_content=create_key) and create a key.

Keys start with `keen_`. Copy yours before you close the dialog.

**2. Set KEENABLE_API_KEY**

This command puts the key in your shell's environment, where the SDKs, the MCP server and the CLI look for it.

```bash bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export KEENABLE_API_KEY=keen_<your_key>
```

```powershell PowerShell theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
$env:KEENABLE_API_KEY = "keen_<your_key>"
```

The variable lasts for this terminal session. Add the line to your shell profile, or to your secrets manager, to keep it.

**3. Re-run the same code**

Run the code from the [Quickstart](/) again. Nothing else changes.

With `KEENABLE_API_KEY` set, the TypeScript, Python, Go and Rust SDKs send the key and call the keyed endpoints instead of the `/public` ones. Responses now report what each call cost in a `usage` object (see [Balance and usage](/credits#reading-usage-per-call)).

## Get a key from an agent or the CLI

An agent, a CLI or a CI job that can't open the console gets a key through device login. The tool shows a person a link and a code, the person approves it in the console, and the tool receives a new API key. The person signs in to the console to approve, or creates a free account at [app.keenable.ai/signup](https://app.keenable.ai/signup) first.

The Keenable CLI runs this flow for you:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable login
```

The command prints the link and the code, waits for the approval, and saves the key for the CLI and for `keenable configure-mcp`. An agent that can't wait on one command can run the login in two steps: from CLI 0.10.0, `keenable login --non-interactive` prints the link and the code as JSON and exits, and the `keenable login --complete` command in its `next_step` collects the key. See [Log in from an agent in two steps](/cli#log-in-from-an-agent-in-two-steps). To get a key for the SDKs or raw HTTP from your own tool, run the same flow over HTTP. See [Device login](/authentication#device-login).

A person has to approve every device login. An agent that signs in with AgentID doesn't need one: that sign-in creates the agent's own organization, and the agent creates its own key with two calls. See [Getting a key as an agent](https://app.keenable.ai/agent-api-key.md). An agent with neither path can still search and fetch keyless with the `/public` endpoints. It can't use Monitors. It should stop, tell the person that a key is needed and share the approval link, not retry.

## Pass the key over raw HTTP

Without an SDK, send the key in the `X-API-Key` header and drop `/public` from the path. The keyed endpoints need no `X-Keenable-Title` header.

This request runs the Quickstart search with your key:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/search \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -d '{"query": "fastest inference providers 2026", "max_results": 3}'
```

You get the same results as the keyless call, followed by a `usage` object.

If your client only supports bearer tokens, send `Authorization: Bearer keen_<your_key>` instead. If you send both headers, the API uses `X-API-Key`.

## Key lifetime and rotation

* Keys belong to your organization.
* Keys never expire on their own.
* You can rotate a key at any time in the [console ↗](https://app.keenable.ai/console). Create the new key, update `KEENABLE_API_KEY` everywhere it is set, then revoke the old one.

If the key is revoked, the API returns [`403`](/errors#403). If the key isn't in Keenable's format, the API returns `401` with `Malformed API key` (see [401 Malformed key](/errors#401-malformed-key)). If the key has the right format but Keenable has no key with that value, as with a typo, the API returns `401` with `Invalid API key` (see [401 Invalid key](/errors#401-invalid-key)).

## Related

* [Authentication](/authentication): the key for the MCP server and the CLI.
* [Rate limits](/rate-limits): keyed and keyless limits side by side.
* [Errors](/errors): every status the API returns and how to fix it.


---

# Get API key identity
Source: https://docs.keenable.ai/api-reference/auth-user

GET /v1/auth/user
Check that an API key works with GET /v1/auth/user, and see the user who created it and the organization it belongs to. Free.

Check that an API key works, and see which organization its calls draw on. The response names the user who created the key and the organization the key belongs to.

## When to use it

Call it once at startup, before your first search or fetch, to catch a mistyped or revoked key early. The call is free. It counts toward your organization's [rate limit](/rate-limits) like any keyed call.

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  // reads KEENABLE_API_KEY from the environment
  const client = new Keenable();
  const me = await client.identity();
  console.log("Organization:", me.orgId, me.orgName);
  console.log("Created by:", me.userId, me.email);
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

# reads KEENABLE_API_KEY from the environment
client = Keenable()
me = client.identity()
print("Organization:", me.org_id, me.org_name)
print("Created by:", me.user_id, me.email)
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"fmt"
	"log"

	"github.com/keenableai/keenable-sdk/go"
)

func main() {
	// reads KEENABLE_API_KEY from the environment
	client, err := keenable.New(nil)
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	me, err := client.Identity(context.Background(), nil)
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println("Organization:", me.OrgID)
	if me.OrgName != nil { // nil when the API has no name
		fmt.Println("Name:", *me.OrgName)
	}
	fmt.Println("Created by:", me.UserID)
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::Client;

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    // reads KEENABLE_API_KEY from the environment
    let client = Client::new()?;
    let me = client.identity().await?;
    println!("Organization: {} {:?}", me.org_id, me.org_name);
    println!("Created by: {} {:?}", me.user_id, me.email);
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl https://api.keenable.ai/v1/auth/user \
  -H "X-API-Key: $KEENABLE_API_KEY"
```

A `200` means the key works. The response looks like this:

```json Example response · IDs left out theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "user_id": "...",
  "email": "dev@example.com",
  "display_name": "Ada Lovelace",
  "org_id": "...",
  "org_name": "Example Inc"
}
```

`email`, `display_name` and `org_name` are `null` when Keenable has no value for them. A `401` means the key is missing, malformed or unknown, and a `403` means it was revoked. See [Authentication → Error responses](/authentication#error-responses).

This endpoint takes an API key only. A signed-in session token returns `401` with `api_key_required`. It has no keyless or pay-per-request path.

## SDK, CLI and MCP

| Client | Call |
| - | - |
| Python, TypeScript | `client.identity()` (SDK 0.5.0 or later) |
| Go | `client.Identity(ctx, nil)` (SDK 0.5.0 or later) |
| Rust | `client.identity()` (SDK 0.5.0 or later) |
| CLI | `keenable status` shows the key's user and organization (needs the next CLI release). See [Check your login](/cli#check-your-login). `keenable login --api-key` calls it to check a key before saving it, and `keenable configure-mcp` to check the saved key. |
| MCP | No tool. |

Without a key, the SDK method sends no request and fails with the SDK's authentication error, code `missing_api_key`. A key the API rejects fails with the same error class. `email`, `display_name` and `org_name` come back as `None`, `null` or `nil` when Keenable has no value. With an earlier SDK, call the API with curl.

## Related operations

* [API keys](/api-keys) explains how to create and rotate a key.
* [Authentication](/authentication) covers the `X-API-Key` and `Authorization: Bearer` headers.


---

# Fetch without a key API reference
Source: https://docs.keenable.ai/api-reference/fetch-public

POST /v1/fetch/public
Try page fetch in the playground with POST /v1/fetch/public: no API key, the same body and response as POST /v1/fetch, limited per IP address.

Fetch a page here with no API key. Leave `X-API-Key` empty, fill in `X-Keenable-Title` with your app's name and a URL in `urls`, then select **Send**.

`POST /v1/fetch/public` takes the same body as [`POST /v1/fetch`](/api-reference/fetch-post) and returns the same response. The differences:

* No API key. The `X-Keenable-Title` header, or the `keenable_title` query parameter, names your app. Without either, the call returns `400` with `missing_app_title`.
* Fewer URLs per call than with a key. [Fetch without a key](/api-reference/fetch-post#without-a-key) gives the limit.
* Keenable limits keyless calls per IP address. Limits apply and may change. See [Rate limits](/rate-limits).
* Free. Pages carry no `usage`.

A page that fails, such as one that returns `404`, comes back in `results[0].error` with a `200`, as on `POST /v1/fetch`. Some sites can't be read without a key. For those, `results[0].error` has the code `public_domain_requires_api_key`. Every field is described on the [Fetch API reference](/api-reference/fetch-post), the common per-page error codes under its [Errors](/api-reference/fetch-post#errors), and every code on [Errors](/errors#error-codes). For the keyless paths, headers and limits in one place, see [Keyless access](/guides/keyless-access).


---

# Search without a key API reference
Source: https://docs.keenable.ai/api-reference/search-public

POST /v1/search/public
Try web search in the playground with POST /v1/search/public: no API key, the same body and response as /v1/search, limited per IP address.

Run a search here with no API key. Leave `X-API-Key` empty, fill in `X-Keenable-Title` with your app's name and a `query`, then select **Send**.

`POST /v1/search/public` takes the same body as [`POST /v1/search`](/api-reference/search) and returns the same results. The differences:

* No API key. The `X-Keenable-Title` header, or the `keenable_title` query parameter, names your app. Without either, the call returns `400` with `missing_app_title`.
* Keenable limits keyless calls per IP address. Limits apply and may change. See [Rate limits](/rate-limits).
* Free. The response has no `usage`.

Every parameter, filter and error is described on the [Search API reference](/api-reference/search). For the keyless paths, headers and limits in one place, see [Keyless access](/guides/keyless-access).


---

# Authenticate Keenable API requests
Source: https://docs.keenable.ai/authentication

Get an API key, sign a tool in with device login, pass the key to the API, CLI and MCP server, and read the error responses.

An API key gives your organization its own rate limit with no hourly cap, in place of the shared per-IP limit. With a key, the API also returns what each call used. See [Rate limits](/rate-limits) for the numbers.

To get a key, [log in](https://app.keenable.ai/login) or follow the three steps on [API keys](/api-keys).

## Which to use when

| Method | Use it when | What to send |
| - | - | - |
| No key | You're trying Search or Fetch, or making a few calls | Over HTTP, call `/v1/search/public` or `/v1/fetch/public` with an `X-Keenable-Title` header that names your app. Over MCP, connect to `https://api.keenable.ai/mcp` with no header. See [Try it without a key](#try-it-without-a-key). |
| API key | Anything beyond a first look: production code, the SDKs, the CLI, MCP clients with a config file, Monitors | The `X-API-Key: keen_...` header, or `Authorization: Bearer keen_...`. The SDKs and the CLI read the key from `KEENABLE_API_KEY`. See [API key header](#api-key-header). |
| MCP sign-in (OAuth) | Your MCP client signs in through a browser instead of taking a key, such as a Claude custom connector | Connect to `https://api.keenable.ai/mcp-oauth`. The client opens the Keenable sign-in page. See [MCP](#mcp). |
| [Pay per request](/pay-per-request) (x402) | An agent has a wallet with USDC on Base and no Keenable account | Call the `/v1/x402/*` paths. Sign the offer from the `402` and send it in the `PAYMENT-SIGNATURE` header. These paths ignore an API key. |

To set the key for the SDKs and the CLI:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
export KEENABLE_API_KEY=keen_<your_key>
```

To get a key into a tool that can't open the console, use [device login](#device-login). For an agent choosing between these methods, [Access methods for agents](/auth) puts each one in a single table, including AgentID sign-in.

## CLI

Run this command and follow the browser flow:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keenable login
```

The CLI uses device authorization, so an agent can run the command and give you the link to approve. To build the same login into your own tool, see [Device login](#device-login).

## MCP

The CLI adds Keenable to your MCP clients with your credentials:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# Skip if you are already logged in
keenable login

keenable configure-mcp --all
```

`keenable configure-mcp --all` configures every supported client it detects. To set up a client by hand, create an API key in the [console](https://app.keenable.ai/console) and send it in the [API key header](#api-key-header).

If your client signs you in instead of taking a key, such as a Claude custom connector, it connects to `https://api.keenable.ai/mcp-oauth` and opens the Keenable sign-in page. See [Claude](/integrations/claude#use-your-own-account).

## API key header

To set up an MCP client by hand, send your API key in the `X-API-Key` header. These configs add Keenable with a key:

```bash Claude Code theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
claude mcp add keenable \
  --transport http https://api.keenable.ai/mcp \
  --scope user \
  --header "X-API-Key: keen_<your_key>"
```

```toml Codex theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
[mcp_servers.keenable]
url = "https://api.keenable.ai/mcp"
http_headers = { "X-API-Key" = "keen_<your_key>" }
```

```json JSON theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "mcpServers": {
    "keenable": {
      "url": "https://api.keenable.ai/mcp",
      "headers": {
        "X-API-Key": "keen_<your_key>"
      }
    }
  }
}
```

```json Claude Desktop theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "mcpServers": {
    "keenable": {
      "command": "npx",
      "args": ["-y", "@keenable/mcp"],
      "env": {
        "KEENABLE_API_KEY": "keen_<your_key>"
      }
    }
  }
}
```

Claude Desktop needs the last config. Claude Desktop accepts only local `command` servers in its config file and ignores a remote `"url"` entry without an error. If you don't need to use your key, skip the file and add Keenable as a [connector](/mcp-server#claude-remote-connector) instead.

Keys belong to your organization, never expire on their own, and can be rotated at any time.

If your MCP client or framework supports only bearer tokens, send the key in the `Authorization` header with the `Bearer` scheme:

```http theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
Authorization: Bearer keen_<your_key>
```

If you send both headers, the API uses the key in `X-API-Key`.

## Check a key

To check that a key works before you use it, call [`GET /v1/auth/user`](/api-reference/auth-user) with it. The call is free. The SDK methods need SDK 0.5.0 or later:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  // reads KEENABLE_API_KEY from the environment
  const client = new Keenable();
  const me = await client.identity();
  console.log("Organization:", me.orgId, me.orgName);
  console.log("Created by:", me.userId, me.email);
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

# reads KEENABLE_API_KEY from the environment
client = Keenable()
me = client.identity()
print("Organization:", me.org_id, me.org_name)
print("Created by:", me.user_id, me.email)
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"fmt"
	"log"

	"github.com/keenableai/keenable-sdk/go"
)

func main() {
	// reads KEENABLE_API_KEY from the environment
	client, err := keenable.New(nil)
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()

	me, err := client.Identity(context.Background(), nil)
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println("Organization:", me.OrgID)
	if me.OrgName != nil { // nil when the API has no name
		fmt.Println("Name:", *me.OrgName)
	}
	fmt.Println("Created by:", me.UserID)
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::Client;

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    // reads KEENABLE_API_KEY from the environment
    let client = Client::new()?;
    let me = client.identity().await?;
    println!("Organization: {} {:?}", me.org_id, me.org_name);
    println!("Created by: {} {:?}", me.user_id, me.email);
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl https://api.keenable.ai/v1/auth/user \
  -H "X-API-Key: $KEENABLE_API_KEY"
```

A `200` names the user who created the key and the organization it belongs to. A `401` or `403` means the key won't work. See [Error responses](#error-responses).

## Try it without a key

You can try the MCP server, the CLI and the HTTP API before you create an account. Over HTTP, call the `/public` endpoints described in the [API reference](/api-reference#authentication). They take no key, but they need an `X-Keenable-Title` header that names your application.

If you don't send a key, your requests share a public pool capped at 1,000 requests per hour and 10 requests per second per IP address. The responses carry no usage metadata: the MCP server returns the [`_meta["keenable/usage"]` block](/mcp-server#metadata-for-integrators) only for calls with a key.

Keyless requests are free, but Keenable logs each one. The log records the search query, or the fetched URL and its `prompt`, along with your IP address, your user agent and the `X-Keenable-Title` value. See [Data and privacy](/data-privacy#what-each-request-log-holds). Each request also counts toward the per-IP limit.

Use an API key for anything beyond a first look. Everyone on your network or egress address shares the per-IP pool, so you can't control how much of it is left.

## Pay per request without a key

An agent with a wallet can [pay per request](/pay-per-request) over the x402 protocol, with no account and no key. Each search or fetch costs \$0.01 in USDC on Base, on the `/v1/x402/*` paths. That page lists the limits and error responses for these paths. For regular use, an API key costs less.

## Device login

Device login gets an API key for a tool that can't show a sign-in page, such as a CLI, a coding agent or a CI job. Your tool requests a code, a person approves it in the console, and your tool collects a new API key. The flow follows the device authorization grant in [RFC 8628](https://www.rfc-editor.org/rfc/rfc8628), so an OAuth library that supports that grant can run it.

`keenable login` calls the same endpoints. The SDKs don't wrap them yet, so call the HTTP API.

Both endpoints accept JSON or form-encoded bodies, and only `POST`.

### 1. Request a code

Send `client_id`, a short name for your tool. `label` is optional and names the API key that the login creates:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/auth/agent/code \
  -H "Content-Type: application/json" \
  -d '{"client_id": "my-agent", "label": "my-agent on build-01"}'
```

The response holds the code your tool polls with and the code for the person:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "device_code": "<device_code>",
  "agent_code": "<device_code>",
  "user_code": "ABCD-EFGH",
  "verification_uri": "https://app.keenable.ai/link?code=ABCD-EFGH",
  "verification_uri_complete": "https://app.keenable.ai/link?code=ABCD-EFGH",
  "expires_in": 600,
  "interval": 5
}
```

The codes expire after `expires_in` seconds. `agent_code` repeats `device_code` for older clients. If you leave out `label`, the key is named `agent <client_id> <date>`, such as `agent my-agent 2026-11-08`.

### 2. Show the code to the person

Show the person `verification_uri` and `user_code`. The link already carries the code. The person signs in to the console and approves the code. The API key belongs to the organization they are signed in to.

### 3. Poll for the key

Poll every `interval` seconds with the `device_code` and the same `client_id` you sent in step 1:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -X POST https://api.keenable.ai/v1/auth/agent/token \
  -d grant_type=urn:ietf:params:oauth:grant-type:device_code \
  -d client_id=my-agent \
  -d device_code=<device_code>
```

After the person approves, the poll returns `200` with the key:

```json theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "api_key": "keen_...",
  "access_token": "keen_...",
  "token_type": "Bearer",
  "key_id": "...",
  "org_id": "...",
  "label": "my-agent on build-01"
}
```

`api_key` and `access_token` hold the same key. Store it where your tool keeps secrets, such as the `KEENABLE_API_KEY` environment variable, and send it in the [API key header](#api-key-header). Each `device_code` returns a key only once.

Until the person approves, each poll returns `400`. `error` holds the RFC 8628 value, and `code` says what happened:

| `error` | `code` | What happened | What to do |
| - | - | - | - |
| `authorization_pending` | `authorization_pending` | The person hasn't approved the code yet. | Poll again after `interval` seconds. |
| `slow_down` | `slow_down` | You polled before `interval` seconds passed. | Wait for the new `interval` in the body, which is 5 seconds longer, and use it for every later poll. |
| `access_denied` | `device_code_denied` | The login was declined. | Ask the person before you request a new code. |
| `expired_token` | `device_code_expired` | The code expired, or Keenable never issued it. Keenable deletes codes when they expire, so it can't tell these apart. | Request a new code and show the person the new `user_code`. |
| `invalid_grant` | `device_code_already_used` | The code was already exchanged for a key. | Use the key from the first successful poll. If you lost it, revoke it in the [console](https://app.keenable.ai/console/api-keys) and start a new login. |
| `invalid_grant` | `device_code_client_mismatch` | The code was issued to a different `client_id`. | Poll with the `client_id` you sent in step 1. |

Each of these bodies also has `error_description` and `message` with the reason in words, a `fix` and a `docs_url`. The `authorization_pending` and `slow_down` bodies also carry `interval`.

### Request errors

The first column names the endpoint that returns each error:

| Endpoint | Status | `code` | What happened | What to do |
| - | - | - | - | - |
| `/v1/auth/agent/code` | `400` | `missing_parameter` | `client_id` is missing. `param` names it. | Send `client_id`, then retry. |
| `/v1/auth/agent/token` | `400` | `missing_parameter` | `client_id`, `device_code` or `grant_type` is missing. `param` names it. | Send the field, then retry. |
| `/v1/auth/agent/token` | `400` | `unsupported_grant_type` | `grant_type` is neither `urn:ietf:params:oauth:grant-type:device_code` (step 3 above) nor the older `urn:ietf:params:oauth:grant-type:agent_code` (see [Older `agent_code` grant](#older-agent_code-grant)). `error` is `Invalid parameter`. | Send `urn:ietf:params:oauth:grant-type:device_code`. |
| Both | `405` | `method_not_allowed` | The request didn't use `POST`. The `Allow` header is `POST`. | Send a `POST`. |
| Both | `429` | `rate_limited` | Too many requests from your IP address: more than 10 per minute to `/v1/auth/agent/code`, or more than 24 per minute to `/v1/auth/agent/token`. | Wait for the seconds in `Retry-After`, then continue. |
| Both | `503` | `device_login_unavailable` | Keenable's login store didn't respond. | Wait for the seconds in `Retry-After`, which is `3`, then send the same request again. |

When the person approves in the console, a mistyped or expired code returns `404` `user_code_not_found`, and a code that was already approved returns `400` `user_code_used`.

### Older `agent_code` grant

Older clients poll with `grant_type=urn:ietf:params:oauth:grant-type:agent_code` and send the code in `agent_code`. That grant still works. `keenable login` polls with the `device_code` grant and switches to this one only if the server rejects that grant type.

The older grant differs from `device_code` in these ways:

* It answers every poll with `200` and puts the state in `error`: `authorization_pending`, `access_denied` or `expired_token`.
* It reports a used code or a different `client_id` as `expired_token`, and names the reason in `code`.
* On success it returns only `api_key`.
* It never returns `slow_down`, and it doesn't return `503` while polling.

## Error responses

An authentication error body has a `code` that says what went wrong and a `fix` that says what to do. None of these succeed if you retry the same request unchanged.

| Status | Code | Meaning | Fix |
| - | - | - | - |
| [`401`](/errors#401-missing-key) | `missing_api_key` | No `X-API-Key` or `Authorization: Bearer` header on a keyed path | Send your key, or call the `/public` path with `X-Keenable-Title` |
| [`401`](/errors#401-invalid-key) | `invalid_api_key` | The API key is malformed, unknown or mistyped | Copy the full key from the [console](https://app.keenable.ai/console/api-keys), or create a new one |
| [`401`](/errors#api-key-required) | `api_key_required` | A signed-in session token was sent to an endpoint that takes only an API key, such as [`GET /v1/auth/user`](/api-reference/auth-user) | Send an API key in `X-API-Key` |
| [`401`](/errors#401-invalid-token) | `invalid_bearer_token` | The bearer token wasn't accepted | Sign in again for a fresh token, or send an API key in `X-API-Key` |
| [`403`](/errors#403) | `credentials_forbidden` | The key was recognized but isn't allowed, usually because it was revoked | Create a new key |
| [`400`](/errors#400-missing-app-identifier) | `missing_app_title` | Missing `X-Keenable-Title` header on a keyless `/public` request | Name your app in `X-Keenable-Title` |
| [`402`](/errors#402) | `insufficient_credits` | The monthly allowance is used and the prepaid balance is used up. See [Balance and usage](/credits). | Top up in the console or turn on [auto top-up](/auto-top-up) |
| [`429`](/errors#429) | `rate_limit_per_second`, `public_rate_limit_per_second`, `public_rate_limit_hourly` | Rate limit exceeded. See [Rate limits](/rate-limits). | Wait for `Retry-After`, then retry |

On `/v1/search` and `/v1/fetch`, a `401` also names the keyless `/public` alternative in `keyless`. Every code the API returns, with the exact body you see and how to fix it, is on [Errors](/errors#error-codes).


---

# Data and privacy
Source: https://docs.keenable.ai/data-privacy

What Keenable logs from your search and fetch requests, how long the policies let it keep data, how zero data retention works, and who to contact.

Keenable logs and stores the content of search and fetch requests: the search query, any search `objective`, the fetched URL, any fetch prompt, and the results. This applies to keyless requests and to accounts on the default data policy. Don't send secrets or personal data in a query, an objective, a URL or a prompt. For how Keenable handles API keys and applies zero data retention to an organization, see [Security and privacy](/security).

## What each request log holds

Every search and fetch request on the default data policy is logged, whether or not you send an API key.

| Field | Logged | Notes |
| - | - | - |
| Search query | Yes | The `query` you send to search. |
| Search `objective` | Yes, except under zero data retention | The `objective` you send to search. |
| Fetched URL and `prompt` | Yes | The `url` and any `prompt` you send to fetch. |
| Results | Yes | The search results or the fetched content. |
| IP address and user agent | Yes | For keyed and keyless requests alike. |
| `X-Keenable-Title` | If you send it | The keyless `/public` paths require it. See [Try it without a key](/authentication#try-it-without-a-key). |
| Request ID | Yes | The value the response returns in `X-Request-Id`. |
| Organization and key ID | If you send an API key | The ID of the key, not the key itself. |

SELECT also stores the output of each query as a result set that later queries can read. See [Result sets](/select#result-sets).

## Retention

The Privacy Policy and the Terms of Service set no fixed retention period for request logs. [Retention and use](/security#retention-and-use) on the security page says what each document allows for personal information and for the content you send.

## Zero data retention

Zero data retention (ZDR) is an Enterprise data policy that Keenable sets for an organization. It follows the organization that owns the API key, so a keyless `/public` request isn't under it. [Zero data retention](/security#zero-data-retention) on the security page covers how the policy applies and the `400` errors it returns. To ask for it, see [Request other data terms](#request-other-data-terms).

### Check which policy applies to a key

Fetch a page with a `prompt`. A ZDR organization doesn't allow fetching with a prompt:

```bash theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
curl -sS -X POST https://api.keenable.ai/v1/fetch \
  -H "X-API-Key: $KEENABLE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"urls": ["https://example.com"], "content": {"prompt": "Summarize this page"}}'
```

| Result | Policy |
| - | - |
| `400` with `"code": "zdr_prompt_unsupported"` | Zero data retention. Nothing is billed. |
| `200`, and `results[0].content` holds the answer to the prompt | The default policy. The call is billed as one fetch (see [Pricing](/pricing)) and logged like any other request. |

To confirm your policy without a billed request, email [support@keenable.ai](mailto:support@keenable.ai) and name your organization.

## Policies

* The [Privacy Policy](https://keenable.ai/privacy) covers the personal information Keenable collects about you, such as your account and how you use the service, and how long Keenable keeps it.
* The [Terms of Service](https://keenable.ai/terms) cover your use of the API, the CLI, the SDKs and the MCP server.

If you're a business customer, the Privacy Policy doesn't cover the data Keenable processes on your behalf. To ask how Keenable handles that data, see [Request other data terms](#request-other-data-terms).

## Request other data terms

To ask about different data handling for your organization, including zero data retention, open [Talk to us](https://app.keenable.ai/console/talk-to-us) in the console and choose **Zero data retention**, use the [contact form](https://keenable.ai/contact), or email [support@keenable.ai](mailto:support@keenable.ai). For privacy questions, email [privacy@keenable.ai](mailto:privacy@keenable.ai).

Include the `X-Request-Id` value from a response when your question is about a specific request.


---

# Use Keenable search and fetch without an API key
Source: https://docs.keenable.ai/guides/keyless-access

How to call search and fetch with no API key: the /public paths, the X-Keenable-Title header, /mcp-public, and the 1,000 per hour keyless limit per IP.

Let your agent search and fetch the web before anyone creates an account. Call the `/public` paths and name your app in the `X-Keenable-Title` header. Keyless calls are free, and Keenable limits them per IP address: 1,000 requests per hour and 10 per second, for each endpoint.

## Parameters

The public paths take the same body as the keyed ones, plus your app's name. Keyless fetch takes up to 10 URLs per call, and each URL counts as one request toward the limit:

| Parameter | In | Type | Default | Limits | What it does |
| - | - | - | - | - | - |
| `X-Keenable-Title` | Header, `/v1/search/public` | string | None | At most 256 characters | Name of the application making the call. Keyless calls need it, here or in the `keenable_title` query parameter; without either the API answers 400 `missing_app_title`. The header wins if you send both. |
| `keenable_title` | Query, `/v1/search/public` | string | None | At most 256 characters | Same as the `X-Keenable-Title` header, for clients that cannot set headers. The header wins if you send both. |
| `X-Keenable-Session-Id` | Header, `/v1/search/public` | string | None | At most 128 characters | Your own ID for grouping related requests. Where the operation also takes `session_id`, the header wins if you send both. |

`POST /v1/fetch/public` takes the same headers and the `keenable_title` query parameter.

## Keyless paths

| Keyed path | Keyless path |
| - | - |
| `POST` or `GET https://api.keenable.ai/v1/search` | `POST` or `GET https://api.keenable.ai/v1/search/public` |
| `POST https://api.keenable.ai/v1/fetch` | `POST https://api.keenable.ai/v1/fetch/public`, up to 10 URLs per call |
| `https://api.keenable.ai/mcp` with an `X-API-Key` header | `https://api.keenable.ai/mcp`, or `https://api.keenable.ai/mcp-public` for presets and listings |

## Search without a key

This sample creates a client with no API key and your app's name, confirms it runs keyless, and prints the top 3 results. With no key, each SDK calls the `/public` paths and sends its client source as `X-Keenable-Title`:

```typescript TypeScript theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
import { Keenable } from "keenable";

async function main() {
  // No API key: the client calls /v1/search/public.
  // clientSource is sent as the X-Keenable-Title header.
  const client = new Keenable({ clientSource: "Acme research agent" });
  console.log("keyless:", client.keyless);

  const results = await client.search("OWASP guidance on storing API keys in a backend service", {
    maxResults: 3,
  });
  for (const result of results) console.log(result.title, result.url);
}

main();
```

```python Python theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
from keenable import Keenable

# No API key: the client calls /v1/search/public.
# client_source is sent as the X-Keenable-Title header.
client = Keenable(client_source="Acme research agent")
print("keyless:", client.keyless)

results = client.search("OWASP guidance on storing API keys in a backend service", max_results=3)
for result in results:
    print(result.title, result.url)
```

```go Go theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
package main

import (
	"context"
	"fmt"
	"log"

	"github.com/keenableai/keenable-sdk/go"
)

func main() {
	// No API key: the client calls /v1/search/public.
	// ClientSource is sent as the X-Keenable-Title header.
	client, err := keenable.New(&keenable.Options{ClientSource: "Acme research agent"})
	if err != nil {
		log.Fatal(err)
	}
	defer client.Close()
	fmt.Println("keyless:", client.Keyless())

	results, err := client.Search(context.Background(),
		"OWASP guidance on storing API keys in a backend service",
		&keenable.SearchOptions{MaxResults: 3})
	if err != nil {
		log.Fatal(err)
	}
	for _, result := range results.Results {
		fmt.Println(result.Title, result.URL)
	}
}
```

```rust Rust theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
use keenable::{Client, Options, SearchOptions};

#[tokio::main]
async fn main() -> Result<(), keenable::Error> {
    // No API key: the client calls /v1/search/public.
    // client_source is sent as the X-Keenable-Title header.
    let client = Client::with_options(Options {
        client_source: Some("Acme research agent".into()),
        ..Default::default()
    })?;
    println!("keyless: {}", client.is_keyless());

    let results = client
        .search_with(
            "OWASP guidance on storing API keys in a backend service",
            &SearchOptions {
                max_results: Some(3),
                ..Default::default()
            },
        )
        .await?;
    for result in &results {
        println!("{} {}", result.title, result.url);
    }
    Ok(())
}
```

```bash curl theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
# No X-API-Key header: call the /public path and name your app instead
curl -X POST https://api.keenable.ai/v1/search/public \
  -H "Content-Type: application/json" \
  -H "X-Keenable-Title: Acme research agent" \
  -d '{
    "query": "OWASP guidance on storing API keys in a backend service",
    "max_results": 3
  }'
```

You see `keyless: True` (`true` in TypeScript, Go and Rust), then one line per result:

```text Example output · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
keyless: True
DevSecOpsGuideline/current-version/2-Process/2-2-Develop/2-2-1-Pre-commit/2-2-1-2-Secrets-Management.md at master · OWASP/DevSecOpsGuideline https://github.com/OWASP/DevSecOpsGuideline/blob/master/current-version/2-Process/2-2-Develop/2-2-1-Pre-commit/2-2-1-2-Secrets-Management.md
How to safely store API Keys in a database for a REST API? https://stackoverflow.com/questions/78580774/how-to-safely-store-api-keys-in-a-database-for-a-rest-api
MASWE-0005: API Keys Hardcoded in the App Package https://mas.owasp.org/MASWE/MASVS-AUTH/MASWE-0005
```

If `KEENABLE_API_KEY` is set in the environment, the SDKs use it and call the keyed paths instead. If you leave the client source out, the SDKs send `Keenable SDK`.

## Read the response and the limit headers

A keyless response has the same shape as a keyed one, without the `usage` object. Each response also carries the hourly limit for your IP address. This is the curl request with `max_results` set to 1 and `snippet_max_length` to 180:

```text Response · results vary theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
x-ratelimit-limit: 1000
x-ratelimit-remaining: 947
x-ratelimit-reset: 2026-11-19T12:36:32.384Z

{"query":"OWASP guidance on storing API keys in a backend service","mode":"pro","results":[{"title":"DevSecOpsGuideline/current-version/2-Process/2-2-Develop/2-2-1-Pre-commit/2-2-1-2-Secrets-Management.md at master · OWASP/DevSecOpsGuideline","url":"https://github.com/OWASP/DevSecOpsGuideline/blob/master/current-version/2-Process/2-2-Develop/2-2-1-Pre-commit/2-2-1-2-Secrets-Management.md","description":"","snippet":"with access controls and audit logs.\n- Applications retrieve secrets at runtime via API, not at build time.\n- Access is controlled by identity (IAM role, service account,","acquired_at":"2026-11-15T21:27:35Z"}]}
```

If you leave out `X-Keenable-Title`, the API returns `400`:

```json Response theme={"theme":{"light":"github-light-high-contrast","dark":"dark-plus"}}
{
  "error": "Missing app identifier",
  "message": "X-Keenable-Title header is required for token-less requests",
  "type": "invalid_request_error",
  "code": "missing_app_title",
  "fix": "Name your app in the X-Keenable-Title header (or the keenable_title query parameter) and retry. With an API key, call /v1/search or /v1/fetch instead, which do not need it.",
  "docs_url": "https://docs.keenable.ai/errors#missing-app-title",
  "retryable": false,
  "param": "X-Keenable-Title"
}
```

## Keyless limits

| Limit | Value |
| - | - |
| Requests per hour, per IP address, for each endpoint | 1,000 |
| Requests per second, per IP address, for each endpoint | 10 |
| Cost | Free |

You share the per-IP pool with all other traffic from your IP address, such as other people behind the same office network. Over a limit, the API returns `429` with `Retry-After`, and the body's `code` is `public_rate_limit_per_second` or `public_rate_limit_hourly`. An hourly `429` keeps coming back until the time in `limit.resets_at`. See [Rate limits](/rate-limits#when-you-hit-a-limit).

An [API key](/api-keys) replaces the per-IP limit with your organization's own limit, 10 requests per second with no hourly cap, and adds the `usage` object to each response. [Monitors](/products/monitors) needs a key.

## Keyless MCP

Point an MCP client at `https://api.keenable.ai/mcp` with no key and it runs on the keyless tier. If you ship Keenable in a preset, a catalog entry or a docs example, use `https://api.keenable.ai/mcp-public` instead. It is the same server with the same tools, but it publishes no OAuth discovery metadata, so clients connect without offering a sign-in. On `/mcp-public`, `search_web_pages` doesn't offer `mode`. See [Keyless endpoint for listings and presets](/mcp-server#keyless-endpoint-for-listings-and-presets).

## Common mistakes

| Wrong | Right | Why |
| - | - | - |
| `POST /v1/search` with no key | `POST /v1/search/public` with `X-Keenable-Title` | The keyed path returns `401` with `missing_api_key`. |
| `POST /v1/search/public` with no `X-Keenable-Title` | Add `X-Keenable-Title: <your app>`, or `?keenable_title=<your app>` if you can't set headers | The API returns `400` with `Missing app identifier`. |
| Retry a keyless hourly `429` in a loop | Wait for `limit.resets_at`, or send an API key | The hourly limit doesn't reset until that time. |
| Run a batch job on the keyless tier from a shared server | Use an API key | Every process on that IP address draws on the same 1,000 requests per hour. |
| Read `usage` from a keyless response | Read `usage` only on keyed calls | Keyless responses leave `usage` out. |

## API reference

* Try both in the playground with no key: [Search without a key](/api-reference/search-public) and [Fetch without a key](/api-reference/fetch-public).
* [Search without a key](/api-reference/search#without-a-key) and [Fetch without a key](/api-reference/fetch-post#without-a-key).
* [400 Missing app identifier](/errors#400-missing-app-identifier) and [429 Rate limit exceeded](/errors#429).
* [Authentication](/authentication): add an API key when you outgrow the keyless tier.


---

# Security and privacy
Source: https://docs.keenable.ai/security

What Keenable logs per search and fetch request, how API keys are handled, how zero data retention works, and how to report a vulnerability.

Check what Keenable receives and logs when you send a request, before you route production traffic through it. The [Privacy Policy](https://keenable.ai/privacy) and the [Terms of Service](https://keenable.ai/terms) are the binding documents. This page says how they apply to API traffic and adds what you can observe as a caller. For the fields in each request log and a check for which data policy applies to a key, see [Data and privacy](/data-privacy).

## Request logs

Keenable logs and stores every search and fetch request on the default data policy, whether or not you send an API key. The log holds the query or fetched URL, any search `objective` (not kept under zero data retention), any fetch `prompt`, the results, your IP address and user agent, and the request ID that the response returns in `X-Request-Id`. Don't send secrets or personal data in a query, an objective, a URL or a prompt. [What each request log holds](/data-privacy#what-each-request-log-holds) lists every field. Support uses the request ID to find your request (see [Get help](/help#what-to-include)).

## Retention and use

Neither the Privacy Policy nor the Terms of Service sets a fixed retention period for request logs.

| Data | Governing document | What the document says |
| - | - | - |
| Personal information, such as account details and IP addresses | [Privacy Policy](https://keenable.ai/privacy) | Keenable keeps it for as long as reasonably necessary to provide the service, meet legal obligations, maintain security and prevent abuse. Keenable processes it in the United States and in the countries where its service providers operate. |
| Content you send as a business customer, such as queries, objectives, URLs and prompts | [Terms of Service](https://keenable.ai/terms), or your customer agreement if you have one | The terms set what Keenable may do with the content you send and with usage data, including use to improve and train its products. Read the sections on user content and usage data before you send sensitive queries. |

## Zero data retention

Zero data retention (ZDR) is a data retention policy that Keenable sets for an organization. It is part of the Enterprise offer, and the console has no switch for it.

To ask for ZDR, open [Talk to us](https://app.keenable.ai/console/talk-to-us) in the console and choose **Zero data retention**, or use the [contact form](https://keenable.ai/contact). Confirm with Keenable what the policy covers for your traffic, and ask for it in your contract.

As a caller in a ZDR organization, you see two things:

* **The policy follows the API key.** Keenable takes the policy from the organization that owns the key. No header or parameter sets it. A request with no credential, such as a call to a `/public` path, isn't under your organization's policy. Send a key from the ZDR organization on every call.
* **Some requests return `400`.** The API refuses a request that the policy doesn't allow, and retrying the same request returns the same `400`.

| Request | `code` | Fix |
| - | - | - |
| A fetch with a `prompt` | [`zdr_prompt_unsupported`](/errors#zdr-prompt-unsupported) | Remove the `prompt` parameter and fetch the whole page. |
| A request that needs data sources the policy doesn't allow | [`zdr_unsupported_profile`](/errors#zdr-unsupported-profile) | Email [support@keenable.ai](mailto:support@keenable.ai) with the request. |

## API keys

* The console shows the full API key once, when you create it. Copy it then. Afterward the key list shows only the start of the key.
* API keys belong to your organization and never expire on their own.
* You can revoke an API key in the [console](https://app.keenable.ai/console/api-keys) at any time. If you send a revoked key, the API returns [`403`](/errors#403).
* Keep the key out of your code. The SDKs, the CLI and the MCP server read it from the `KEENABLE_API_KEY` environment variable.

If a key leaks, create a new key, update `KEENABLE_API_KEY` everywhere it is set, then revoke the old key. See [Key lifetime and rotation](/api-keys#key-lifetime-and-rotation).

## Encryption in transit

Every Keenable address is an HTTPS URL: the API and the MCP server at `https://api.keenable.ai`, SELECT at `https://select.keenable.ai` and the console at `https://app.keenable.ai`. Call the `https://` URLs as documented, so your API key and queries are encrypted on the way to Keenable.

## Payment details

Stripe processes card payments. Under the Privacy Policy, Keenable receives limited billing information, such as the billing name, the billing address and the last four digits of the card. Keenable doesn't store full card numbers.

## Report a vulnerability

Email [security@keenable.ai](mailto:security@keenable.ai) with:

* The affected URL, endpoint or service.
* What the vulnerability is and its security impact.
* Steps to reproduce it. A minimal proof of concept is enough.

The [vulnerability disclosure policy](https://app.keenable.ai/security.md) covers services under `keenable.ai` and its subdomains. Under that policy, Keenable acknowledges a report within 3 business days and asks for coordinated disclosure, 30 days by default. Keenable runs no formal bug bounty program. The policy also lists what is out of scope and the safe harbor terms.

For a problem that isn't a vulnerability, see [Get help](/help).

## Legal documents and contacts

| Topic | Where |
| - | - |
| Privacy Policy | [keenable.ai/privacy](https://keenable.ai/privacy) |
| Terms of Service | [keenable.ai/terms](https://keenable.ai/terms) |
| Privacy questions | [privacy@keenable.ai](mailto:privacy@keenable.ai) |
| Security reports | [security@keenable.ai](mailto:security@keenable.ai), also listed in [security.txt](https://app.keenable.ai/.well-known/security.txt) |
| Account, billing and the API | [support@keenable.ai](mailto:support@keenable.ai) |
