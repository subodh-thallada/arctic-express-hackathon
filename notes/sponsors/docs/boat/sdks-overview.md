<!-- Source: https://docs.boat.dev/sdks/overview | fetched 2026-12-02 | verbatim copy -->

# SDKs
Source: https://docs.boat.dev/sdks/overview

Use boat from Python or TypeScript: install, configure, and a complete create, run, stop example. Other languages: generate a client from the OpenAPI file.

| SDK | Package | Method names |
| - | - | - |
| [Python](/sdks/python) | `boat-sdk` on PyPI | snake_case, synchronous |
| [TypeScript / JavaScript](/sdks/typescript) | `@boatdev/sdk` on npm | camelCase, `async` |

Each SDK covers the full [HTTP API](/api/v1): sandboxes, commands, files, public URLs, snapshots, saved snapshots, environments, integrated agents, webhooks and API keys.

> [!NOTE]
>
> Used the `box` SDKs before? Read [Migrating from Box](/migrating-from-box).

## Install

```bash Python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
python -m pip install boat-sdk
```

```bash TypeScript / JavaScript theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
npm install @boatdev/sdk
```

## Configure

1. Create an API key: `boat api-key create my-app --preset ci`, or use the [dashboard](https://boat.dev/dashboard?tab=api-keys). The key starts with `boat_`.
2. Store it as `BOAT_API_KEY`.
3. Give it to the `Configuration` object. The base URL is `https://boat.dev/api/v1`.

## Create, run a command, stop

```python Python theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import os

from boat_sdk import ApiClient, Configuration, wait_until_ready
from boat_sdk.api.boat_api import BoatApi
from boat_sdk.models import CommandRequest, CreateSandboxRequest

config = Configuration(host="https://boat.dev/api/v1", access_token=os.environ["BOAT_API_KEY"])

with ApiClient(config) as client:
    boat = BoatApi(client)
    sandbox_id = boat.create(create_sandbox_request=CreateSandboxRequest(ttl_seconds=1800)).sandbox.id
    try:
        wait_until_ready(boat, sandbox_id)
        out = boat.command(sandbox_id, CommandRequest(command="echo hi")).actual_instance
        print(out.exit_code, out.stdout)
    finally:
        boat.stop(sandbox_id)
```

```ts TypeScript theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import { BoatApi, Configuration, waitUntilReady } from "@boatdev/sdk";
import type { CommandResponse } from "@boatdev/sdk";

const boat = new BoatApi(new Configuration({
  basePath: "https://boat.dev/api/v1",
  accessToken: process.env.BOAT_API_KEY!,
}));

const sandboxId = (await boat.create({ ttlSeconds: 1800 })).sandbox.id;
try {
  await waitUntilReady(boat, sandboxId);
  const out = (await boat.command({ sandboxId, command: "echo hi" })) as CommandResponse;
  console.log(out.exitCode, out.stdout);
} finally {
  await boat.stop({ sandboxId });
}
```

Next: stream output, commands with no time limit, one job with its cost, folder copies, files, public URLs, forks and prompts are on the [Python](/sdks/python) and [TypeScript](/sdks/typescript) pages.

## Other languages

boat publishes SDKs for Python and TypeScript only. For another language, generate a client from the OpenAPI file with [OpenAPI Generator](https://openapi-generator.tech):

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
npx @openapitools/openapi-generator-cli generate \
  -i https://docs.boat.dev/openapi/boat-v1.yaml -g go -o ./boat-go
```

> [!WARNING]
>
> Keep these values secret: API keys, environment secrets, SSH keys, and the desktop, VNC and signed file URLs that boat returns. Do not log them without redaction.
