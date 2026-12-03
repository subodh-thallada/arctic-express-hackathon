<!-- Source: https://docs.boat.dev/integrations/eve | fetched 2026-12-02 | verbatim copy -->

# Eve adapter
Source: https://docs.boat.dev/integrations/eve

Run Eve agents in boat sandboxes with the @asciidev/eve-box backend: setup, a complete example, options, and safe sandboxes for other people.

> [!NOTE]
>
> The package keeps its old name, `@asciidev/eve-box`, and its function `asciiBox()`. Version 0.1.6 calls the old Box API, which sends a `Sunset` date of 31 October 2026. Without `apiKey`, it reads `BOX_API_KEY`. See [Migrating from Box](/migrating-from-box).

[Eve](https://www.npmjs.com/package/eve) is a TypeScript framework for coding agents. Eve runs each agent in a sandbox: a filesystem and a shell where the agent reads files, writes files and runs commands. Eve lets you choose where that sandbox runs.

boat is a cloud sandbox: a full Linux machine that you create over an API.

`@asciidev/eve-box` connects Eve to boat. It is an Eve **sandbox backend**. It sends the Eve filesystem and process operations to the boat API. Your Eve agents then run on boat sandboxes, not on your laptop.

> [!NOTE]
>
> You need only two things for this guide: Node.js 18+ and a boat API key. You do not need to know Eve or boat before you start.

## How it fits together

| Part | Job |
| - | - |
| **Eve** | Holds your agent logic. Calls a sandbox for filesystem and shell work. |
| **`@asciidev/eve-box`** | The adapter that you plug into Eve. |
| **boat** | The machine where the work runs. |

```
your Eve agent ──> Eve sandbox API ──> @asciidev/eve-box ──> Sandbox machine
```

## Set it up

**1. Create a boat account**

Sign in at [boat.dev](https://boat.dev) and start a plan. See [Quickstart](/quickstart) and [Free trial](/free-trial).

**2. Get a boat API key**

Create a key on the [API keys](/api-keys) tab of the dashboard, or run `boat api-key create eve --preset ci`. Keep it in an environment variable, never in source control.

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
export BOAT_API_KEY=boat_...
```

**3. Install the packages**

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
npm install @asciidev/eve-box eve
```

Use a modern TypeScript config: `"module": "NodeNext"`, `"target": "ES2022"`, `"lib": ["ES2022", "DOM"]`. Set `"type": "module"` in `package.json`.

**4. Define the sandbox backend**

Set the Eve sandbox to use boat. In an Eve project, put this in your sandbox definition file:

```ts title="sandbox.ts" theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import { defineSandbox } from "eve/sandbox";
import { asciiBox } from "@asciidev/eve-box";

export default defineSandbox({
  backend: asciiBox({
    apiKey: process.env.BOAT_API_KEY!,
    ttlSeconds: 3600, // auto-stop the sandbox one hour after creation
  }),
});
```

The Eve agents in this project now run on boat.

## A complete example

This script runs on its own. It creates a boat sandbox session and tests the operations that Eve uses: run commands, read files and write files. Use it to check your setup before you connect the backend to a larger Eve agent.

```ts title="hello-sandbox.ts" theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import { asciiBox } from "@asciidev/eve-box";

async function main() {
  const backend = asciiBox({
    apiKey: process.env.BOAT_API_KEY!,
    name: "eve-hello",
    ttlSeconds: 600,
  });

  // Create a session (this provisions a sandbox and waits until it is ready).
  const handle = await backend.create({
    templateKey: null,
    sessionKey: "hello-session",
    runtimeContext: { appRoot: process.cwd() },
  });
  const session = await handle.useSessionFn({ networkPolicy: "allow-all" });

  // Write a file, run a command against it, and read the result back.
  await session.writeTextFile({ path: "notes/hello.txt", content: "hello from Boat\n" });
  const result = await session.run({ command: "cat notes/hello.txt && uname -a" });
  console.log("exit:", result.exitCode);
  console.log(result.stdout);

  // Paths resolve under /workspace, matching Eve's sandbox contract.
  console.log(session.resolvePath("notes/hello.txt")); // -> /workspace/notes/hello.txt
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
```

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
BOAT_API_KEY=boat_... npx tsx hello-sandbox.ts
```

The output shows the file contents, the `uname` output of the machine, and exit code `0`.

## What the backend maps

| Eve operation | boat behaviour |
| - | - |
| `run` | Runs a bounded command in the sandbox work directory. |
| `spawn` | Starts a background process. Gives streamed `stdout`/`stderr`, `wait()` and `kill()`. |
| `readTextFile` / `writeTextFile` | Reads and writes files under the sandbox work directory. |
| `readBinaryFile` / `writeBinaryFile` | The same, with base64 transfer for binary content. |
| `removePath` | Removes files and directories in the workspace. |
| `resolvePath` | Resolves relative paths from `/workspace`. |
| create / resume | Creates a new sandbox, or connects again to one from the saved Eve session state. |

## Configuration

`asciiBox(options)` accepts these options:

| Option | Default | Description |
| - | - | - |
| `apiKey` | `process.env.BOX_API_KEY` | boat API key (`boat_...`). The examples pass `process.env.BOAT_API_KEY`. |
| `baseUrl` | the old Box API | API base URL. |
| `name` | `eve-<sessionKey>` | Name, or `(input) => string`, for the sandboxes that Eve creates. |
| `ttlSeconds` | `3600` | Auto-stop TTL in seconds. `null` turns off auto-stop. |
| `noEnv` | `false` | Keeps your account secrets and credentials out of sandboxes. Read [Agents that other people use](#running-agents-for-other-people). |
| `env` | none | Environment variables for each sandbox that Eve creates. Read [Agents that other people use](#running-agents-for-other-people). |
| `pollMs` | `500` | How often `spawn()` streams and `wait()` poll. |
| `commandTimeoutMs` | none | Timeout for blocking `run()` commands. |
| `networkPolicy` | none | Initial network policy. Read [Network policies](#network-policies). |

## Running agents for other people

> [!WARNING]
>
> By default, a sandbox gets **your** boat account. This includes your secrets, secret files, repositories cloned with your GitHub credentials, and your SSH identity. This is fine for your own agents. If other people can control the agent, set `noEnv: true`. Then they cannot read your secrets or act as you.

With `noEnv: true`, the sandbox starts without your account credentials. It cannot act on your account or other sandboxes. This does not restrict network access. You then give it only what it needs:

* Secrets: through `env`.
* Files and setup: through the Eve `onSession` hook.

```ts title="sandbox.ts" theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import { defineSandbox } from "eve/sandbox";
import { asciiBox } from "@asciidev/eve-box";

export default defineSandbox({
  backend: asciiBox({
    apiKey: process.env.BOAT_API_KEY!,
    noEnv: true,
    // Scoped secrets: the only env this sandbox gets:
    env: { MY_APP_TOKEN: process.env.MY_APP_TOKEN! },
  }),
  async onSession({ use }) {
    const sandbox = await use();
    // Seed files and run setup with the session API. These wrap Boat's file
    // and command APIs, so you don't need `boat scp` or `boat ssh`.
    await sandbox.writeTextFile({ path: "config/app.json", content: JSON.stringify({ mode: "prod" }) });
    await sandbox.run({ command: "git clone https://github.com/acme/public-repo . && npm ci" });
  },
});
```

Rules for `env`:

* `env` keys merge over your account variables. The per-sandbox value wins.
* The limit is 100 variables and 64 KB in total.
* boat rejects reserved boat-internal names.

The session API replaces the boat CLI inside Eve:

| Eve call | Same as |
| - | - |
| `writeFile` / `readFile` | [`boat scp`](/ssh-access#copy-files) |
| `run` / `spawn` | `boat exec <id> <cmd>` / `boat exec <id> --detach <cmd>` |

A no-env sandbox cannot reach your private repositories. Clone public ones, or let the user sign in inside the sandbox. Read [No-env sandboxes](/environments#safe-for-third-parties).

## Reusing a prepared environment

Setup runs when boat first creates the sandbox for each session. To start many sessions from the same prepared state:

1. Prepare one sandbox.
2. Save it as a [saved snapshot](/snapshots/templates): `boat snapshot <id> my-stack`.
3. Create each new sandbox from it: `boat new --from my-stack`, or `from` in the [API](/api/reference/sandboxes/create-sandbox).

A [fork](/api/reference/sandboxes/fork-sandbox) also copies a sandbox, but it follows the newest snapshot of its source. A saved snapshot does not change.

## Network policies

boat does not enforce the fine-grained Eve network policies yet.

* The backend accepts `"allow-all"`.
* For stricter policies, it throws `EveSandboxUnsupportedError`. This includes `"deny-all"`, allow-lists and subnet rules.

Thus you never get isolation that is not real. If you need policies that a firewall enforces, run that Eve agent on a backend that supports them.

## Resources

> [card] [npm package](https://www.npmjs.com/package/@asciidev/eve-box)
>
> `@asciidev/eve-box` on npm.

> [card] [Source on GitHub](https://github.com/ariana-dot-dev/eve-box)
>
> Issues, examples and the adapter source.

> [card] [boat quickstart](/quickstart)
>
> Install boat and create your first sandbox.

> [card] [boat API keys](/api-keys)
>
> Create and manage the key that this adapter needs.
