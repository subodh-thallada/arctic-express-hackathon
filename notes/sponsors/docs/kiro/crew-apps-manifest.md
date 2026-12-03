<!-- Source: https://kiro.dev/docs/crew/apps/manifest.md | fetched 2026-12-02 | verbatim copy -->

> ## Documentation Index
> Fetch the complete documentation index at: https://kiro.dev/llms.txt
> Use this file to discover all available pages before exploring further.

# Manifest reference

> Every field in app.json — required, recommended, and optional. Validation rules and forward-compatibility guarantees.

The app manifest (`app.json`) declares your app's identity, resources, and requirements. It lives at the repo root — or under a subdirectory if the registry entry specifies one.

## Required fields

| Field | Type | Description |
|---|---|---|
| `name` | string | Unique identifier, kebab-case (e.g. `"oncall-watchtower"`) |
| `version` | string | Semver version (e.g. `"1.0.0"`) |
| `displayName` | string | Human-readable name shown in the App Store |
| `description` | string | Short description of what the app does |

## Recommended fields

| Field | Type | Description |
|---|---|---|
| `author` | string | Author name or team |
| `license` | string | License identifier |
| `minKiroCrewVersion` | string | Minimum Gateway version required |
| `tags` | string[] | Discovery tags (e.g. `["oncall", "monitoring"]`) |
| `jobFamilies` | string[] | Job families this app is relevant to |

## Resources

| Field | Type | Description |
|---|---|---|
| `agents` | string[] | Paths to agent JSON files (relative to app root) |
| `skills` | string[] | Paths to skill directories |
| `sops` | string[] | Paths to SOP (Standard Operating Procedure) files |
| `mcpServers` | object | MCP server definitions (same format as `mcp.json`) |

## Store listing

| Field | Type | Description |
|---|---|---|
| `repo` | string | Git repository name. Used by the blob proxy to serve images |
| `iconPath` | string | Path to app icon (PNG, square, min 256×256) |
| `screenshots` | string[] | Paths to screenshots (PNG/JPG, max 5) |
| `highlights` | string[] | Feature bullet points shown on the detail page (max 10) |

### Hero images

Hero art is rendered on Discover list rows, featured spotlight, feature cards, and the detail-page banner.

| Field | Purpose | Recommended size |
|---|---|---|
| `heroImage` | Light-theme hero | 1200×675 (16:9) |
| `heroImageDark` | Dark-theme variant | 1200×675 (16:9) |
| `heroImageDetail` / `heroImageDetailDark` | Detail-page banner only (preferred over `heroImage` there) | 1200×288 (25:6) |

Resolution order on every surface: current theme's art → opposite theme's → first screenshot → deterministic gradient with app icon. A missing hero degrades cleanly.

**Path form depends on distribution:**

- **Builtin apps** — absolute served URL under `/apps//ui/`
- **Federated / registry apps** — repo-relative (`ui/hero-light.svg`); the registry rewrites it to a blob-proxy URL

## Scheduling

### `crons`

```json
{
  "crons": [
    {
      "name": "ticket-refresh",
      "every": 300,
      "message": "Check for new high-severity tickets"
    },
    {
      "name": "daily-digest",
      "cron_expr": "0 9 * * 1-5",
      "message": "Generate daily digest",
      "agent": "digest-agent"
    }
  ]
}
```

| Field | Description |
|---|---|
| `name` | Job identifier |
| `every` | Interval in seconds (mutually exclusive with `cron_expr`) |
| `cron_expr` | Cron expression (mutually exclusive with `every`) |
| `message` | Prompt sent to the agent on each run |
| `agent` | Agent to run (optional, uses default if omitted) |
| `enabled` | Default `true`. Must be a JSON boolean. `false` registers the cron paused (visible, resumable) — for jobs that need user configuration first |

**ℹ️ Info:** Disabling an app deletes its registered cron jobs; re-enabling re-registers them from the manifest. A cron shipped with `"enabled": false` that a user later resumed will be reset back to paused after a disable → re-enable cycle.

## Frontend UI

### `ui`

```json
{
  "ui": {
    "entry": "dist/index.mjs",
    "pages": [
      {
        "route": "/apps/my-app",
        "label": "My App",
        "icon": "Shield",
        "entryPoint": "dist/page.mjs",
        "mountFunction": "mount"
      }
    ],
    "sidebar": {
      "section": "Apps",
      "order": 10
    }
  }
}
```

| Field | Default | Description |
|---|---|---|
| `ui.entry` | | Path to ESM bundle (relative to app root) |
| `ui.pages[].route` | | URL path for the page |
| `ui.pages[].label` | | Sidebar label |
| `ui.pages[].icon` | | Lucide icon name (e.g. `"Shield"`, `"Package"`) |
| `ui.pages[].iconUrl` | | Custom icon image path (relative to `ui/`) |
| `ui.pages[].entryPoint` | | Per-page ESM bundle (overrides `ui.entry`) |
| `ui.pages[].mountFunction` | `"mount"` | Exported function name in the ESM bundle |
| `ui.sidebar.section` | `"Apps"` | Sidebar section name |
| `ui.sidebar.order` | `10` | Sort order within section |

## Backend

### `backend`

```json
{
  "backend": {
    "entryPoint": "backend/server.py",
    "port": "auto",
    "healthCheck": "/health",
    "routes": "/api/apps/oncall-watchtower"
  }
}
```

| Field | Default | Description |
|---|---|---|
| `backend.entryPoint` | | Script to run (relative to app root), or a dotted Python module path launched via `python -m` |
| `backend.port` | `"auto"` | Port number or `"auto"` for auto-assignment |
| `backend.healthCheck` | `"/health"` | Health check endpoint path |
| `backend.routes` | | Base route path for the backend |
| `backend.type` | `""` | Runtime: `"python"`, `"asgi"`, `"node"`, `"exec"`, or `""` (auto-detect from `entryPoint`) |

App backends are accessible through the gateway's reverse proxy at `/apps//api/`, which avoids CORS issues for dashboard UI pages.

**ℹ️ Info:** The shell-launcher auto-detect reads the entry point's shebang, so a compiled binary launcher cannot be auto-detected — declare `"type": "exec"` explicitly for those. Exec backends are POSIX-only: on native Windows the backend is refused at spawn with a logged error.

### `backend.hooks` — in-gateway Python entry points

Instead of (or alongside) a standalone backend process, register Python entry points that run **inside** the gateway process:

```json
{
  "backend": {
    "hooks": {
      "routes": "backend.routes:register_routes",
      "on_startup": "backend.hooks:on_startup",
      "on_shutdown": "backend.hooks:on_shutdown"
    }
  }
}
```

| Field | Description |
|---|---|
| `backend.hooks.routes` | Registers handlers into the gateway's in-process `RouteRegistry` |
| `backend.hooks.on_startup` | Invoked when the app's hooks are wired up |
| `backend.hooks.on_shutdown` | Invoked when the app is disabled |

Hooks are wired up on app enable (via `on_app_enable`, also re-run on gateway startup) — no gateway restart needed.

## Permissions

```json
{
  "permissions": {
    "api": ["/api/crons", "/api/status", "/api/agents"],
    "events": ["notification", "slots"],
    "mcpTools": ["cron_add", "cron_list"],
    "storage": true,
    "cron": true,
    "memory": "app-scoped",
    "network": false
  }
}
```

| Field | Type | Description |
|---|---|---|
| `permissions.api` | string[] | Allowed API path prefixes (enforced today) |
| `permissions.events` | string[] | Allowed WebSocket event types |
| `permissions.mcpTools` | string[] | Allowed MCP tool names |
| `permissions.storage` | boolean | Can use app-scoped storage |
| `permissions.cron` | boolean | Can create cron jobs |
| `permissions.memory` | string | Memory access: `""`, `"app-scoped"`, or `"shared"` |
| `permissions.network` | boolean | Can make external network requests |
| `permissions.jobs` | boolean | Can run durable server-side jobs through the host Job SDK; the job continues after the reader leaves the app page |

**ℹ️ Info:** **Advisory today, not fully enforced.** Only `permissions.api` is enforced right now (via the app-token scope check — deny-by-default on out-of-scope paths). The other fields are declarative markers; enforcement is on the roadmap. Design defensively — declare only what you use.

## Keep agents from writing an app's folders

In Kiro Crew 0.13.0 or later, an app can name folders of its own data that agents may read and never write.

```json
{
  "agentReadOnlyDirs": ["notes", "trust"]
}
```

| Field | Type | Description |
|---|---|---|
| `agentReadOnlyDirs` | string[] | Folders relative to the app's own data folder, `<data home>/apps/<name>/data/`. Each entry names `apps/<name>/data/<entry>`. |

An agent's file-edit tools refuse a write under each listed folder, and the OS sandbox seals the folder read-only. Reads stay open. The app's own code keeps write access. A listing can only add protection. It cannot lift a fence Kiro Crew already applies, and an entry cannot leave the app's own data folder, so absolute paths, `..` segments, and a symlink at the folder are refused. The listing is kept after a default uninstall, so the data an uninstall leaves behind stays protected.

An agent that can rewrite an installed app's `app.json` can drop the listing from the next session, because the installed tree is writable inside the sandbox. Treat the listing as a guard against agents that edit your data by mistake, not as a tamper-proof seal.

## Contributions to host surfaces

Use `contributes` when your app adds a row or compact control to a Crew-owned surface rather than a page of its own.

### `contributes.commands`

Each entry creates a row in the **Cmd+K Command Bar**. Activating it opens a new chat seeded with `prompt`; set `autoSend` only when the command also declares an `argument` that the prompt interpolates with ``.

```json
{
  "contributes": {
    "commands": [
      {
        "id": "summarize-url",
        "title": "Summarize URL",
        "subtitle": "Start a research chat",
        "icon": "FileSearch",
        "keywords": ["research", "summary"],
        "prompt": "Summarize {argument} for this project.",
        "autoSend": true,
        "argument": {
          "kind": "url",
          "placeholder": "https://example.com",
          "hint": "Enter a public URL",
          "hosts": ["example.com"]
        }
      }
    ]
  }
}
```

Required command fields are `id`, `title`, and `prompt`. `subtitle`, `icon`, `keywords`, and `autoSend` are optional. An optional `argument` has `kind` (`"text"` or `"url"`), plus optional `placeholder`, `hint`, `hosts`, and `patternError`. `hosts` is valid only for a URL argument. The host validates the declaration; app code does not run inside the Command Bar.

### `contributes.sessionControls`

An app can put up to two live controls beside the agent and project chips in the composer. Each is a lazily loaded ESM module and receives the active session identity from the dashboard.

```json
{
  "contributes": {
    "sessionControls": [
      {
        "id": "environment",
        "entryPoint": "dist/session-control.mjs",
        "label": "Environment",
        "icon": "Server",
        "statusPath": "session-status"
      }
    ]
  }
}
```

`id` and `entryPoint` are required. `label`, `icon`, and `statusPath` are optional. When present, `statusPath` is an app-local backend route; the dashboard calls it with the current session identity and expects ``.

### `contributes.panelTabs`

An app can add up to eight tabs to the chat side panel. Each entry names the tab, its launcher text, and an ESM module under the app's `ui` directory:

```json
{
  "contributes": {
    "panelTabs": [
      {
        "id": "builds",
        "title": "Builds",
        "menuLabel": "Open builds",
        "menuDescription": "Inspect recent build results",
        "icon": "Hammer",
        "entry": "dist/builds-panel.mjs"
      }
    ]
  }
}
```

`id`, `title`, `menuLabel`, and `entry` are required. The host mounts the module only while the app is enabled.

### `contributes.fileMenuItems`

An app can add up to ten actions to file surfaces. The host posts the selected path to the app-local endpoint when the user activates the row.

```json
{
  "contributes": {
    "fileMenuItems": [
      {
        "id": "publish-note",
        "label": "Publish note",
        "icon": "Upload",
        "endpoint": "/api/apps/my-app/publish",
        "surfaces": ["file-overflow", "tree-context", "folder-row"],
        "when": {
          "extensions": ["md"],
          "kinds": ["file"]
        }
      }
    ]
  }
}
```

`id`, `label`, `endpoint`, and at least one supported `surface` are required. `when` narrows the row by extension or node kind. The endpoint remains subject to the app's API permissions.

## Lifecycle hooks

### `setup`

```json
{
  "setup": {
    "onInstall": "cd ui && npm install && npm run build",
    "onUninstall": "echo cleanup done",
    "onUpdate": "cd ui && npm install && npm run build",
    "onEnable": "echo enabled",
    "onDisable": "echo disabled",
    "configSchema": {}
  }
}
```

| Field | Default | Description |
|---|---|---|
| `setup.onInstall` | `""` | Shell command run after install |
| `setup.onUninstall` | `""` | Shell command run before uninstall |
| `setup.onUpdate` | `""` | Shell command run after update |
| `setup.onEnable` | `""` | Shell command run when app is enabled |
| `setup.onDisable` | `""` | Shell command run when app is disabled |
| `setup.onEnableTimeout` | `30` | Timeout in seconds for `onEnable` |
| `setup.onDisableTimeout` | `30` | Timeout in seconds for `onDisable` |
| `setup.configSchema` | `` | JSON Schema for app configuration |

Scripts run with `set -euo pipefail` enforced by Crew. Unset variables and pipe failures cause immediate exit — no silent errors.

Timeout limits: `onInstall` / `onUpdate` = 300s, `onUninstall` = 120s, `onEnable` / `onDisable` = configurable (default 30s).

If `onEnable` fails, the enable is **rolled back** — the app stays disabled and any registered resources are deregistered. `onDisable` failures are logged as warnings but do not block the disable.

`onUninstall` receives `KEEP_DATA=1` or `KEEP_DATA=0` in the environment — if the user chose "Keep app data", the script should skip deleting user data directories.

## Dependencies

```json
{
  "dependencies": {
    "managedBy": "gateway",
    "capabilities": {
      "mcp": [
        { "id": "some-mcp-server", "source": "registry" }
      ],
      "skills": [
        { "id": "some-skill", "source": "registry" }
      ]
    },
    "commands": ["jq", "node", "python3"],
    "optionalCommands": ["git"]
  }
}
```

| Field | Default | Description |
|---|---|---|
| `dependencies.managedBy` | `"gateway"` | Who manages dependency lifecycle: `"gateway"` or `"app"` |
| `dependencies.capabilities.mcp` | `[]` | Required MCP server dependencies |
| `dependencies.capabilities.skills` | `[]` | Required skill dependencies |
| `dependencies.capabilities.agents` | `[]` | Deprecated for `managedBy: "gateway"` — always reported unresolved |
| `dependencies.commands` | `[]` | Required system commands; missing entries block installation |
| `dependencies.optionalCommands` | `[]` | System commands that are probed and reported but never block installation |

**ℹ️ Info:** The open-source edition ships no capability manager, so `capabilities` entries are reported as **unresolved** — the app still installs, but the entries appear in the install result's `failed` list. Design for graceful degradation.

Dependencies are tracked in a reference-counting ledger. On uninstall, Crew shows which deps can be safely removed vs. which are shared with other apps.

## Lifecycle & resource management

| Field | Default | Description |
|---|---|---|
| `lifecycle` | `"gateway"` | `"gateway"` (managed), `"app"` (self-managed), or `"locked"` (cannot uninstall) |
| `resources` | `"gateway"` | `"gateway"` (Crew registers agents/skills/MCP) or `"app"` (app handles its own) |

## Platform

```json
{
  "platform": {
    "os": ["macos", "linux"],
    "arch": [],
    "installMode": "server",
    "clientInstall": {
      "shell": "curl -fsSL https://example.com/install.sh | bash",
      "postInstall": "open ~/Applications/MyApp.app"
    }
  }
}
```

| Field | Default | Description |
|---|---|---|
| `platform.os` | `["macos", "linux"]` | Supported platforms |
| `platform.arch` | `[]` (any) | Supported architectures |
| `platform.installMode` | `"server"` | `"server"` or `"client"` |
| `platform.clientInstall.shell` | | One-liner for local install |
| `platform.clientInstall.postInstall` | | Command to run after install |

When `installMode: "client"`, the App Store shows copy-paste terminal instructions instead of running the install on the server. Use for apps that must run on the user's local machine (e.g. Electron apps when Crew runs on a remote host).

## Open command

```json
{
  "openCommand": "open ~/Applications/MyApp.app"
}
```

For apps that run outside the dashboard, the `openCommand` declares how to launch them. `POST /api/apps//open` runs it in the background. On a headless remote environment, the endpoint returns the command for you to run locally instead.

## Validation rules

Enforced at install time:

- `name` must match `/^[a-z0-9]+(?:-[a-z0-9]+)*$/` (kebab-case)
- `version` must match semver (`X.Y.Z`)
- Paths in `agents`, `skills`, `sops`, `ui.entry`, `ui.pages[].entryPoint`, `backend.entryPoint` must be relative and stay inside the app root (absolute paths and `..` traversal are rejected via canonical resolve + containment)
- `backend.hooks.*` are format-checked (`module.path:callable`, no traversal expressible) and containment-checked at load time
- `mcpServers` entries use `command` / `args` / `url` / `env` — not app-relative file paths — and are not path-checked
- All required fields must be non-empty strings
- Each cron entry must specify either `every` or `cron_expr`
- Each UI page must have `route` and `label`

## Forward compatibility

Unknown fields in `app.json` are **preserved** during parsing and round-tripped through `to_dict()` / `to_json()`. Newer manifest features can coexist with older Crew versions without breaking validation.

## Full example

```json
{
  "name": "oncall-watchtower",
  "version": "1.0.0",
  "displayName": "Oncall Watchtower",
  "description": "Monitor tickets, pipelines, and alarms for your on-call rotation",
  "author": "kirocrew",
  "tags": ["oncall", "monitoring"],
  "agents": ["agents/ticket-analyst.json"],
  "skills": ["skills/oncall-runbook"],
  "crons": [
    {
      "name": "ticket-refresh",
      "every": 300,
      "message": "Check for new high-severity tickets"
    }
  ],
  "ui": {
    "entry": "dist/index.mjs",
    "pages": [
      {
        "route": "/apps/oncall-watchtower",
        "label": "Oncall",
        "icon": "Shield"
      }
    ]
  },
  "permissions": {
    "api": ["/api/crons", "/api/status"],
    "events": ["notification"]
  },
  "platform": {
    "os": ["macos", "linux"]
  }
}
```
