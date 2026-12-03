<!-- Source: https://docs.boat.dev/sdks/typescript | fetched 2026-12-02 | verbatim copy -->

# TypeScript SDK
Source: https://docs.boat.dev/sdks/typescript

Install @boatdev/sdk, create a sandbox, run a command and read stdout and the exit code, stream output, run background jobs, move files, prompt agents. Every method, by group.

Install the package. It needs Node 18 or later (for `fetch`):

```bash theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
npm install @boatdev/sdk
```

## Create, run a command, stop

This script creates a sandbox, runs a command, prints the output and the exit code, and stops the sandbox. Set `BOAT_API_KEY` first. See [API keys](/api-keys).

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import { BoatApi, Configuration, waitUntilReady } from "@boatdev/sdk";
import type { CommandResponse } from "@boatdev/sdk";

const boat = new BoatApi(new Configuration({
  basePath: "https://boat.dev/api/v1",
  accessToken: process.env.BOAT_API_KEY!,
}));

const created = await boat.create({ ttlSeconds: 1800 });
const sandboxId = created.sandbox.id;
try {
  await waitUntilReady(boat, sandboxId);
  const result = (await boat.command({ sandboxId, command: "echo hi && uname -a" })) as CommandResponse;
  console.log(result.exitCode);
  console.log(result.stdout);
} finally {
  await boat.stop({ sandboxId });
}
```

* `command()` returns `CommandResponse | CommandStartedResponse`. A normal command gives a `CommandResponse`. A command with `detached: true` gives a `CommandStartedResponse`.
* To delete the sandbox and its snapshots instead of a stop, call `boat.deleteSandbox({ sandboxId, xAsciiConfirmDelete: sandboxId })`.

## Configure

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import { BoatApi, Configuration } from "@boatdev/sdk";

const boat = new BoatApi(new Configuration({
  basePath: process.env.BOAT_API_BASE ?? "https://boat.dev/api/v1",
  accessToken: process.env.BOAT_API_KEY!,   // boat_...
}));
```

* Call every API method on `boat` with one object. Method names are camelCase.
* Put the fields of a request body directly in that object, next to the path and query parameters: `boat.fork({ sandboxId, type: "small" })`. The wrapped form also works: `boat.fork({ sandboxId, forkRequest: { type: "small" } })`. The flat form needs 1.1.0 or later.
* Helper functions take `boat` as their first argument: `waitUntilReady`, `waitUntilIdle`, `waitForDesktop`, `waitForPrompt`, `waitForPromptDone`, `streamEvents`, `streamPrompt`, `stopAndRemove`, `readText`, `writeText`, `execCommand`, `streamCommand`, `runCommand`, `followCommand`.

Use these compiler options for the ESM examples, and set `"type": "module"` in `package.json`:

```json theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2022", "DOM"],
    "types": ["node"],
    "strict": true
  }
}
```

In CommonJS, use `require`:

```js theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
const { BoatApi, Configuration } = require("@boatdev/sdk");

const boat = new BoatApi(new Configuration({
  basePath: "https://boat.dev/api/v1",
  accessToken: process.env.BOAT_API_KEY,
}));
```

## Run commands

A synchronous command times out after 30 seconds by default. Set `timeoutSeconds` up to 600. For a longer command, use [`runCommand`](#run-a-command-with-no-time-limit). A command sent while the sandbox starts waits up to 60 seconds.

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import { execCommand } from "@boatdev/sdk";
import type { CommandResponse } from "@boatdev/sdk";

const result = (await boat.command({
  sandboxId,
  command: "npm test",
  cwd: "my-repo",
  timeoutSeconds: 600,
})) as CommandResponse;
console.log(result.exitCode, result.timedOut, result.stdout, result.stderr);

// Same call. It also resends a command that the sandbox refused while it restored its disk.
const again = (await execCommand(boat, sandboxId, "node -v")) as CommandResponse;
```

### Stream the output

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import { streamCommand } from "@boatdev/sdk";

for await (const frame of streamCommand(boat, sandboxId, "npm test", { cwd: "my-repo", timeoutSeconds: 600 })) {
  if (frame.type === "stdout" || frame.type === "stderr") process.stdout.write(String(frame.data));
  if (frame.type === "exit") console.log("exit code:", frame.exitCode);
  if (frame.type === "error") console.error(frame.message);
}
```

Pass `signal` (an `AbortSignal`) in the options to stop reading early.

### Run a command with no time limit

`runCommand` has no 600-second limit. It starts the command in the background, then yields its output until the command ends. It reconnects by itself, with no gap and no repeat.

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import { runCommand } from "@boatdev/sdk";

for await (const frame of runCommand(boat, sandboxId, "npm run test:e2e", { cwd: "my-repo" })) {
  if (frame.type === "stdout" || frame.type === "stderr") process.stdout.write(String(frame.data));
  if (frame.type === "exit") console.log("exit code:", frame.exitCode);
  if (frame.type === "error") console.error(frame.message);
}
```

* The first frame is `{ type: "started", processId }`.
* A loop that stops early leaves the command running. Stop it with `boat.stopCommand({ sandboxId, processId })`.
* `followCommand(boat, sandboxId, processId)` follows a command that you started with `detached: true`.

### Run a server in the background

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import type { CommandStartedResponse } from "@boatdev/sdk";

const started = (await boat.command({ sandboxId, command: "npm run build", detached: true })) as CommandStartedResponse;

let status = await boat.commandStatus({ sandboxId, processId: started.processId });
while (status.running) {
  await new Promise((r) => setTimeout(r, 2000));
  status = await boat.commandStatus({ sandboxId, processId: started.processId });
}
console.log(status.status, status.exitCode, status.stdout);
```

* `attachCommand({ sandboxId, processId })` streams the output of a detached command.
* `stopCommand({ sandboxId, processId })` stops it and every process that it started.
* `commandHistory` and `commandLogs` read past commands, also while the sandbox is stopped. See [Command history](/long-running-tasks/command-history).

## Files

Small text files:

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import { readText, writeText } from "@boatdev/sdk";

await writeText(boat, sandboxId, "notes/result.txt", "done\n");
console.log(await readText(boat, sandboxId, "notes/result.txt"));
```

Paths are relative to `/home/user`. `readFile` and `writeFile` also accept `encoding: "base64"`.

For a file of any size, get a signed URL. Then send the bytes with `fetch`:

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import { readFile } from "node:fs/promises";

const up = await boat.createUploadUrl({ sandboxId, path: "data/input.csv" });
await fetch(up.url, { method: up.method, body: await readFile("input.csv") });

const down = await boat.createDownloadUrl({ sandboxId, path: "data/input.csv" });
const bytes = await (await fetch(down.url)).arrayBuffer();
```

The URLs expire. Treat them as secrets.

### Copy a local folder in

Pack the folder, upload it, unpack it on the sandbox. In a git checkout, send the files that git tracks and the new files that `.gitignore` does not exclude. `node_modules` and build output stay out. This uses the `git` and `tar` commands of your machine:

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import { execFileSync } from "node:child_process";
import { lstatSync } from "node:fs";
import { join } from "node:path";
import { execCommand } from "@boatdev/sdk";
import type { BoatApi } from "@boatdev/sdk";

// Skip a file that git tracks but that you deleted, and a submodule (a directory entry).
function isFileOrLink(path: string): boolean {
  try { return !lstatSync(path).isDirectory(); } catch { return false; }
}

async function push(boat: BoatApi, sandboxId: string, folder: string, remote = "repo") {
  const listed = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: folder })
    .toString().split("\0").filter((name) => name && isFileOrLink(join(folder, name)));
  const packed = execFileSync("tar", ["--null", "--no-recursion", "-czf", "-", "-T", "-"], {
    cwd: folder, input: listed.join("\0"), maxBuffer: 4 * 1024 ** 3,
  });
  const up = await boat.createUploadUrl({ sandboxId, path: "push.tgz" });
  await fetch(up.url, { method: up.method, body: packed });
  await execCommand(boat, sandboxId, `mkdir -p ${remote} && tar xzf push.tgz -C ${remote} && rm push.tgz`, undefined, 600);
}
```

The archive keeps the exec bit and keeps links as links. It skips submodules. `boat push <id> <dir>` in the CLI also copies submodules.

## Run one job and delete the sandbox

Create a sandbox, copy the code in, run one command, read the cost, delete the sandbox. This is what `boat run` does in the CLI.

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import { runCommand, waitUntilReady } from "@boatdev/sdk";

const created = await boat.create({ from: "ci-base", type: "large", ttlSeconds: 3600 });
const sandboxId = created.sandbox.id;
let code: unknown;
try {
  await waitUntilReady(boat, sandboxId);
  await push(boat, sandboxId, ".");
  for await (const frame of runCommand(boat, sandboxId, "npm ci && npm test", { cwd: "repo" })) {
    if (frame.type === "stdout" || frame.type === "stderr") process.stdout.write(String(frame.data));
    if (frame.type === "exit") code = frame.exitCode;
  }
  const usage = await boat.usage({ sandboxId });
  console.log(`exit ${code} · ${usage.seconds}s · ${usage.sandboxType} · $${usage.dollars.toFixed(4)}`);
} finally {
  await boat.deleteSandbox({ sandboxId, xAsciiConfirmDelete: sandboxId });
}
process.exitCode = typeof code === "number" ? code : 1;
```

* The script exits with the exit code of the command, so a failed test fails the CI job.
* `ttlSeconds` stops the sandbox if your script dies before the delete. Set it above your longest job.
* `usage()` gives the machine time and the cost of one sandbox. It also works after a stop.

## Public URL for a port

The TypeScript field for `public` is `_public`, because `public` is a reserved word:

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
await boat.command({ sandboxId, command: "python3 -m http.server 8000", detached: true });
const hosted = await boat.hostPort({ sandboxId, port: 8000, _public: true });
console.log(hosted.url);   // https://<sandbox>-8000.on.boat.dev
```

Without `_public: true`, the URL is private and carries a `_token`. See [Public URLs](/hosting).

## Machine size

Pass `type`: `small`, `default` (the medium size), `large` or `xlarge`. `xlarge` needs the \$100 plan or higher. The [free trial](/free-trial) allows only `small` and `default`.

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
const created = await boat.create({ type: "large", ttlSeconds: 3600 });
const info = await boat.get({ sandboxId: created.sandbox.id });
console.log(info.sandbox.type, info.sandbox.vcpu, info.sandbox.memoryGB);
```

A fork gets the size of its source. To change the size of a sandbox, stop it, then `resume({ sandboxId, type: "large" })`. See [Sandbox sizes](/machines).

To know which types your account can create now, read `limits()`. A blocked type carries the reason:

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
for (const t of (await boat.limits({})).machineTypes ?? []) {
  console.log(t.type, t.available ? "ok" : t.reason);
}
```

## Per-sandbox environment variables

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
const created = await boat.create({
  ttlSeconds: 3600,
  env: { DATABASE_URL: "postgres://user:pass@host:5432/app", FEATURE_FLAG: "1" },
});
```

The values come on top of the [environment](/environments) of the sandbox. A per-sandbox value wins. The maximum is 100 variables and 64 KB in total. A fork gets the `env` of its source, unless you give the fork its own `env`.

## Network policy

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
// One sandbox
await sandbox.create({ ttlSeconds: 3600, network: { mode: "allow", allow: ["pypi.org"] } });
await sandbox.setNetworkPolicy({ sandboxId, mode: "deny" });
await sandbox.setNetworkPolicy({ sandboxId, mode: "environment" });

// Only boat and your own addresses connect to the sandbox
await sandbox.setNetworkPolicy({ sandboxId, inbound: "boat-only", inboundAllow: ["192.0.43.7"] });
console.log((await sandbox.getCallerAddress()).address);   // the address that boat sees you from

// Every sandbox of an environment
await sandbox.updateEnvironment({ environmentId, network: { mode: "deny" } });
await sandbox.upgradeEnvironment({ environmentId });
```

`inbound: "boat-only"` goes in the same object. To read the list, call `getNetworkPolicy({ sandboxId, include: ["inboundAllow"] })`. `inboundAllow`, `include` and `getCallerAddress` need an SDK later than 1.13.1. Every other call works as before with 1.13.1. Read [Network policy](/network-policy).

## No-env sandboxes

For a sandbox that you give to your own users, set `noEnv: true`. boat then gives it none of your secrets: model keys, GitHub token, environment variables, secret files and SSH identity. SSH, desktop, snapshots, public URLs and forks still work. A fork of a no-env sandbox is always no-env.

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
const created = await boat.create({ ttlSeconds: 1800, noEnv: true });
await boat.resume({ sandboxId, noEnv: true });
const forked = await boat.fork({ sandboxId, noEnv: true });
```

## Saved snapshots and forks

Save a sandbox under a name. Then start new sandboxes from it:

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import { randomUUID } from "node:crypto";

await boat.saveSavedSnapshot({ sandboxId, name: "web-stack" });
let snap = (await boat.getSavedSnapshot({ name: "web-stack" })).snapshot;
while (snap.status !== "ready" && snap.status !== "failed") {
  await new Promise((r) => setTimeout(r, 5000));
  snap = (await boat.getSavedSnapshot({ name: "web-stack" })).snapshot;
}

const fromTemplate = await boat.create({ idempotencyKey: randomUUID(), from: "web-stack", ttlSeconds: 900 });
const forked = await boat.fork({ sandboxId, idempotencyKey: randomUUID(), ttlSeconds: 900 });
console.log(fromTemplate.sandbox.id, forked.sandbox?.id);
```

* `idempotencyKey` makes a create or a fork safe to retry. See [Idempotent sandbox creation](/api/v1#idempotent-sandbox-creation).
* A fork of a running sandbox uses its last background snapshot. Files written after it can be missing.

## Prompt an integrated agent

Connect a key or a subscription on the dashboard (Agents & Proxying) first. Without it, `prompt` rejects with status 409 and code `provider_not_configured`.

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import { waitForPrompt } from "@boatdev/sdk";

const queued = await boat.prompt({ sandboxId, provider: "codex", prompt: "Run the tests and fix the failures." });
// Add an instruction to the running turn without stopping it:
await boat.steer({ sandboxId, message: "Skip the integration tests." });

const run = await waitForPrompt(boat, sandboxId, queued.promptId);
console.log(run.status);

const events = await boat.events({ sandboxId, limit: 50, type: "prompt,response" });
for (const event of events.events) console.log(event.type);
```

* `provider` is one of 7 harnesses: `codex`, `claude-code` (alias `claude`), `pi`, `opencode`, `prime-agent` (alias `prime`), `kimi` and `mistral`. Omit it to use the default from the dashboard.
* A sandbox runs [many conversations in parallel](/integrated-agents). Pass `new: true` for a new one, or `conversationId` to continue one.
* `interrupt({ sandboxId, conversation })` discards the running turn. `steer` keeps it running.

### Stream the agent's work

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import { streamPrompt } from "@boatdev/sdk";

for await (const chunk of streamPrompt(boat, sandboxId, { provider: "codex", prompt: "Run pwd and ls." })) {
  if (chunk.type === "text") process.stdout.write(chunk.text);
  if (chunk.type === "event" && chunk.event.data?.tools?.length) console.log("tools", chunk.event.data.tools);
}
```

`streamPrompt` yields the reply while the model writes it:

* `{ type: "text", text }` is reply text. Write each one and you have the full reply one time.
* `{ type: "event", event }` is one event (prompt state, response, tool calls). It comes again when it changes.
* `{ type: "done", promptRun }` is the last chunk.

For all the work on a sandbox, use `streamEvents(boat, sandboxId, { type: "prompt,response", signal })`. It yields the lines of [the event stream](/integrated-agents/conversations#stream-events). Stop it with an `AbortController`.

Earlier SDK versions polled once per second and yielded event objects. Read `chunk.event` to get the same data.

## Browse a stopped sandbox

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
const latest = await boat.getLatestSandboxSnapshot({ sandboxId });
const tree = await boat.getSnapshotTree({ snapshotId: latest.snapshot!.id });
const blob = await boat.getSnapshotFile({ snapshotId: latest.snapshot!.id, path: "projects/app/.env" });
```

## Errors

A non-2xx response rejects with a `ResponseError`. Read the status and parse the JSON body. Redact API keys, secrets, SSH keys and desktop URLs.

```ts theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
import { ResponseError } from "@boatdev/sdk";

try {
  await boat.get({ sandboxId: "bx_missing" });
} catch (error) {
  if (error instanceof ResponseError) {
    console.error(error.response.status);
    console.error((await error.response.json()).code);
  }
}
```

The codes and the retry rules are on [API overview](/api/v1#error-model) and [Limits](/limits).

## Methods

Each method takes one object. `...body` means the fields of the request body. The list comes from the [OpenAPI file](/openapi/boat-v1.yaml).

### Sandboxes

| Method | Endpoint | Does |
| - | - | - |
| `sandboxes({ org, xBoatOrg, limit, cursor, sort, state })` | `GET /sandboxes` | List sandboxes |
| `create({ idempotencyKey, org, xBoatOrg, ...body })` | `POST /sandboxes` | Create sandbox |
| `get({ sandboxId })` | `GET /sandboxes/{sandboxId}` | Get sandbox |
| `update({ sandboxId, ...body })` | `PATCH /sandboxes/{sandboxId}` | Update sandbox |
| `deleteSandbox({ sandboxId, xAsciiConfirmDelete })` | `DELETE /sandboxes/{sandboxId}` | Delete sandbox |
| `stop({ sandboxId, ...body })` | `POST /sandboxes/{sandboxId}/stop` | Stop sandbox |
| `share({ sandboxId })` | `POST /sandboxes/{sandboxId}/share` | Share sandbox with the organization |
| `recover({ sandboxId })` | `POST /sandboxes/{sandboxId}/recover` | Deprecated. Recover a sandbox that stopped responding |
| `resume({ sandboxId, ...body })` | `POST /sandboxes/{sandboxId}/resume` | Resume sandbox |
| `fork({ sandboxId, idempotencyKey, ...body })` | `POST /sandboxes/{sandboxId}/fork` | Fork sandbox |
| `getStop({ sandboxId, stopId })` | `GET /sandboxes/{sandboxId}/stops/{stopId}` | Get a stop |
| `usage({ sandboxId, since, until })` | `GET /sandboxes/{sandboxId}/usage` | Get sandbox usage |

### Commands

| Method | Endpoint | Does |
| - | - | - |
| `command({ sandboxId, ...body })` | `POST /sandboxes/{sandboxId}/commands` | Run a command |
| `commandStatus({ sandboxId, processId, tailBytes, stdoutOffset, stderrOffset })` | `GET /sandboxes/{sandboxId}/commands/{processId}` | Get command status |
| `stopCommand({ sandboxId, processId })` | `DELETE /sandboxes/{sandboxId}/commands/{processId}` | Stop a detached command |
| `attachCommand({ sandboxId, processId, stdoutOffset, stderrOffset })` | `GET /sandboxes/{sandboxId}/commands/{processId}/stream` | Attach to a detached command |
| `commandHistory({ sandboxId, mode, q, limit, cursor })` | `GET /sandboxes/{sandboxId}/command-history` | List the command and process history |
| `getCommand({ sandboxId, commandId })` | `GET /sandboxes/{sandboxId}/command-history/{commandId}` | Get one command from the history |
| `commandLogs({ sandboxId, commandId, stream, offset, limit, encoding })` | `GET /sandboxes/{sandboxId}/command-history/{commandId}/logs` | Read command logs |
| `processes({ sandboxId })` | `GET /sandboxes/{sandboxId}/processes` | List the processes in a sandbox |

### Files and access

| Method | Endpoint | Does |
| - | - | - |
| `readFile({ sandboxId, path, encoding })` | `GET /sandboxes/{sandboxId}/files` | Read a file |
| `writeFile({ sandboxId, ...body })` | `PUT /sandboxes/{sandboxId}/files` | Write a file |
| `createDownloadUrl({ sandboxId, ...body })` | `POST /sandboxes/{sandboxId}/files/download-url` | Get a download URL for a sandbox file |
| `createUploadUrl({ sandboxId, ...body })` | `POST /sandboxes/{sandboxId}/files/upload-url` | Get an upload URL for a sandbox file |
| `artifact({ sandboxId, path })` | `GET /sandboxes/{sandboxId}/artifacts` | Download a file |
| `desktop({ sandboxId, vnc, theme, ...body })` | `POST /sandboxes/{sandboxId}/desktop` | Get the desktop URL |
| `hostPort({ sandboxId, ...body })` | `POST /sandboxes/{sandboxId}/host` | Expose a port on a public URL |
| `sshKey({ sandboxId, ...body })` | `POST /sandboxes/{sandboxId}/sshkey` | Add an SSH key |

### Integrated agents

| Method | Endpoint | Does |
| - | - | - |
| `prompt({ sandboxId, ...body })` | `POST /sandboxes/{sandboxId}/prompt` | Prompt the agent |
| `events({ sandboxId, limit, cursor, sort, type, conversation })` | `GET /sandboxes/{sandboxId}/events` | List sandbox events |
| `conversations({ sandboxId })` | `GET /sandboxes/{sandboxId}/conversations` | List conversations |
| `promptRunStatus({ sandboxId, promptId })` | `GET /sandboxes/{sandboxId}/prompts/{promptId}` | Get prompt run status |
| `steer({ sandboxId, conversation, ...body })` | `POST /sandboxes/{sandboxId}/steer` | Steer a running turn (API) |
| `interrupt({ sandboxId, conversation })` | `POST /sandboxes/{sandboxId}/interrupt` | Interrupt running work |

### Snapshots

| Method | Endpoint | Does |
| - | - | - |
| `listSnapshots({ limit, cursor, sort })` | `GET /snapshots` | List snapshots |
| `listSandboxSnapshots({ sandboxId, limit, cursor, sort })` | `GET /sandboxes/{sandboxId}/snapshots` | List snapshots of a sandbox |
| `deleteSandboxSnapshots({ sandboxId, xAsciiConfirmDelete })` | `DELETE /sandboxes/{sandboxId}/snapshots` | Delete all snapshots of a sandbox |
| `getLatestSandboxSnapshot({ sandboxId })` | `GET /sandboxes/{sandboxId}/snapshots/latest` | Get the latest snapshot of a sandbox |
| `deleteSnapshot({ snapshotId, xAsciiConfirmDelete })` | `DELETE /snapshots/{snapshotId}` | Delete snapshot |
| `getSnapshotTree({ snapshotId })` | `GET /snapshots/{snapshotId}/tree` | Get snapshot file tree |
| `getSnapshotFile({ snapshotId, path })` | `GET /snapshots/{snapshotId}/files` | Download a file or folder from a snapshot |
| `getSnapshotDownload({ snapshotId })` | `GET /snapshots/{snapshotId}/download` | Get snapshot download |

### Saved snapshots

| Method | Endpoint | Does |
| - | - | - |
| `listSavedSnapshots()` | `GET /saved-snapshots` | List saved snapshots |
| `saveSavedSnapshot({ ...body })` | `POST /saved-snapshots` | Save a saved snapshot |
| `getSavedSnapshot({ name })` | `GET /saved-snapshots/{name}` | Get a saved snapshot |
| `deleteSavedSnapshot({ name })` | `DELETE /saved-snapshots/{name}` | Delete a saved snapshot |
| `listSnapshotShares({ name })` | `GET /saved-snapshots/{name}/shares` | List share codes of a saved snapshot |
| `createSnapshotShare({ name })` | `POST /saved-snapshots/{name}/shares` | Share a saved snapshot |
| `revokeSnapshotShare({ name, shareId })` | `DELETE /saved-snapshots/{name}/shares/{shareId}` | Revoke a share code |

### Environments and repositories

| Method | Endpoint | Does |
| - | - | - |
| `repos({ sync, limit, cursor, sort, q, selected })` | `GET /repos` | List GitHub repositories |
| `selectRepo({ ...body })` | `POST /repos` | Select a repository |
| `secrets()` | `GET /secrets` | Get account secrets (legacy) |
| `updateSecrets({ ...body })` | `POST /secrets` | Update account secrets (legacy) |
| `environments({ org })` | `GET /environments` | List environments |
| `createEnvironment({ org, ...body })` | `POST /environments` | Create an environment |
| `updateEnvironment({ environmentId, org, ...body })` | `PUT /environments/{environmentId}` | Update an environment |
| `deleteEnvironment({ environmentId, org })` | `DELETE /environments/{environmentId}` | Delete an environment |
| `upgradeEnvironment({ environmentId, org, ...body })` | `POST /environments/{environmentId}/upgrade` | Upgrade sandboxes to the latest environment version |
| `setEnvironmentVar({ environmentId, key, org, ...body })` | `PUT /environments/{environmentId}/vars/{key}` | Set one environment variable |
| `deleteEnvironmentVar({ environmentId, key, org })` | `DELETE /environments/{environmentId}/vars/{key}` | Remove one environment variable |
| `setEnvironmentSecretFile({ environmentId, org, ...body })` | `PUT /environments/{environmentId}/secret-files` | Write one secret file |
| `deleteEnvironmentSecretFile({ environmentId, org, path })` | `DELETE /environments/{environmentId}/secret-files` | Remove one secret file |
| `addEnvironmentRepo({ environmentId, org, ...body })` | `POST /environments/{environmentId}/repos` | Add a repository to an environment |
| `deleteEnvironmentRepo({ environmentId, repositoryId, org })` | `DELETE /environments/{environmentId}/repos/{repositoryId}` | Remove a repository from an environment |

### AI credentials

| Method | Endpoint | Does |
| - | - | - |
| `listCredentialProfiles()` | `GET /credential-profiles` | List credential profiles |
| `createCredentialProfile({ ...body })` | `POST /credential-profiles` | Create a credential profile |
| `updateCredentialProfile({ profile, ...body })` | `PUT /credential-profiles/{profile}` | Update a credential profile |
| `deleteCredentialProfile({ profile })` | `DELETE /credential-profiles/{profile}` | Delete a credential profile |
| `setCredentialProfileKey({ profile, credential, ...body })` | `PUT /credential-profiles/{profile}/keys/{credential}` | Set a credential profile API key |
| `deleteCredentialProfileKey({ profile, credential })` | `DELETE /credential-profiles/{profile}/keys/{credential}` | Remove a credential profile credential |
| `listCredentialAccounts({ profile, credential })` | `GET /credential-profiles/{profile}/accounts/{credential}` | List the accounts of a credential |
| `addCredentialAccount({ profile, credential, ...body })` | `POST /credential-profiles/{profile}/accounts/{credential}` | Add another API key to a credential |
| `switchCredentialAccount({ profile, credential, account })` | `PUT /credential-profiles/{profile}/accounts/{credential}/{account}/active` | Switch a credential to another account |
| `deleteCredentialAccount({ profile, credential, account })` | `DELETE /credential-profiles/{profile}/accounts/{credential}/{account}` | Forget an account of a credential |
| `setCredentialProfileCustomApi({ profile, name, ...body })` | `PUT /credential-profiles/{profile}/custom-apis/{name}` | Set a custom API |
| `deleteCredentialProfileCustomApi({ profile, name })` | `DELETE /credential-profiles/{profile}/custom-apis/{name}` | Remove a custom API |
| `getAiProxy({ org, xBoatOrg })` | `GET /ai-proxy` | Get AI credentials proxy |
| `updateAiProxy({ org, xBoatOrg, ...body })` | `PUT /ai-proxy` | Turn the AI credentials proxy on or off |
| `getAiUsage({ days, profile, org, xBoatOrg })` | `GET /ai-usage` | Get AI usage |
| `getSandboxAiUsage({ sandboxId, days })` | `GET /sandboxes/{sandboxId}/ai-usage` | Get sandbox AI usage |
| `setSandboxAiAccess({ sandboxId, ...body })` | `PUT /sandboxes/{sandboxId}/ai-access` | Block or unblock sandbox AI access |

### Account, organizations and API keys

| Method | Endpoint | Does |
| - | - | - |
| `me()` | `GET /me` | Get current user |
| `listOrganizations()` | `GET /orgs` | List organizations |
| `setActiveOrganization({ ...body })` | `PATCH /orgs/active` | Set the active organization |
| `limits({ org, xBoatOrg, teamId })` | `GET /limits` | Get account limits |
| `apiKeys()` | `GET /api-keys` | List API keys |
| `createScopedApiKey({ ...body })` | `POST /api-keys/scoped` | Create a scoped API key |
| `revokeApiKey({ apiKeyId })` | `DELETE /api-keys/{apiKeyId}` | Revoke an API key |
| `rotateApiKey({ apiKeyId })` | `POST /api-keys/{apiKeyId}/rotate` | Rotate an API key |
| `apiKeyUsage({ apiKeyId })` | `GET /api-keys/{apiKeyId}/usage` | Get API key usage |

### Webhooks and OpenTelemetry

| Method | Endpoint | Does |
| - | - | - |
| `listWebhooks()` | `GET /webhooks` | List webhooks |
| `createWebhook({ ...body })` | `POST /webhooks` | Create webhook |
| `getWebhook({ webhookId })` | `GET /webhooks/{webhookId}` | Get webhook |
| `updateWebhook({ webhookId, ...body })` | `PATCH /webhooks/{webhookId}` | Update webhook |
| `deleteWebhook({ webhookId })` | `DELETE /webhooks/{webhookId}` | Delete webhook |
| `rotateWebhookSigningSecret({ webhookId })` | `POST /webhooks/{webhookId}/rotate` | Rotate webhook signing secret |
| `getTelemetry()` | `GET /telemetry` | Get OpenTelemetry export |
| `setTelemetry({ ...body })` | `PUT /telemetry` | Set OpenTelemetry export |
| `deleteTelemetry()` | `DELETE /telemetry` | Remove OpenTelemetry export |
| `getCiOverview({ account?, repo?, state?, limit? })` | `GET /ci` | Get CI overview |
| `connectCiGithub({ ...body })` | `POST /ci/connect` | Connect GitHub for CI |
| `getCiJob({ jobId })` | `GET /ci/jobs/{jobId}` | Get CI job |
| `getCiJobLog({ jobId })` | `GET /ci/jobs/{jobId}/logs` | Get CI job log |

### Data retention

| Method | Endpoint | Does |
| - | - | - |
| `getDataRetention()` | `GET /account/data-retention` | Get account data-retention policy |
| `updateDataRetention({ ...body })` | `PATCH /account/data-retention` | Update account data-retention policy |
| `getDeletionOperation({ operationId })` | `GET /deletion-operations/{operationId}` | Get deletion operation |
