# Pi SDK compatibility

`pi-widget-host` is verified against the frozen Pi SDK 1.10.0 wave. Its optional
`@earendil-works/pi-coding-agent` peer range remains `*`; exact SDK versions are
dev/test pins only. The four direct pins and lockfile are checked by the smoke
harness, which reads the expected version from the `package.json`
devDependency pin instead of a hard-coded literal so a dependency bump cannot
leave it asserting a stale wave.

Verified wave (`devDependencies`, exact pins):

- `@earendil-works/pi-agent-core`: `1.10.0`
- `@earendil-works/pi-ai`: `1.10.0`
- `@earendil-works/pi-coding-agent`: `1.10.0`
- `@earendil-works/pi-tui`: `1.10.0`

The SDK 1.10.0 dev/test packages declare Node.js `>=22.19.0`; CI uses Node.js 24.
This does not change the package's Node.js `>=20` runtime requirement because
the Pi SDK packages are not production dependencies.

## 1.10.0 API surface used by this package

The extension uses `ExtensionAPI.on` for `session_start` and `session_shutdown`,
`registerCommand` for `/widget-host:*`, and `ctx.hasUI`/`ctx.ui`
(`setWidget`, `setStatus`, `notify`, `select`) for UI actions. All of these
exist and keep their signatures in 1.10.0: `select(title, options, opts?)` still
resolves to `string | undefined` with the dialog-options argument optional,
`setWidget(key, content, options?)` still has the `string[] | undefined`
overload next to the component-factory one, `setStatus(key, text | undefined)`
and `notify(message, "info" | "warning" | "error")` are unchanged. The local
`HostUiBridge` subset the package binds from `ctx.ui` therefore remains
assignable from the real `ExtensionUIContext` under `--strict`, which is what
`npm run typecheck` proves against the installed 1.10.0 types: it compiles
`extensions/index.ts` and `lib/*.ts` with no change.

### 1.10.0 breaking change: codemode `reachesTools` returns no tools

1.10.0 makes the `codemode` tool's `reachesTools` return no tools: its scripts
wait for tools that are still coming through pending namespaces, so an
extension that registers tools late from its `tool_call` handler must declare
the namespace with `pi.registerPendingNamespace()` instead.

This package is **not** affected. It registers no tools at all and never calls
`pi.registerTool()`, `pi.registerPendingNamespace()`, a `tool_call` handler or
any codemode API. The other 1.10.0 changes are unused for the same reason:
GPT-6.3 Astra, llama.cpp thinking levels and the regular-mode transcript
rendering speedups are model, interactive and renderer concerns this package
never enters.

### 1.9.0 and 1.9.1: no breaking changes

Pi 1.9.0 and 1.9.1 list no breaking changes. Their additions and changes —
Google AI Ultra sign-in, codemode `api()` lookup and a shorter codemode
description, ranked/labelled model listings in `/model`, Radius memberships,
the `model` section in the system prompt, and MCP shutdown and rendering fixes
— are provider, codemode, model and interactive concerns. This package
declares no provider, runs no codemode or MCP server and registers no model,
tool or custom UI component; its only subscriptions stay `session_start` and
`session_shutdown`.

### 1.8.0 breaking changes: shell config, session directory and image API

1.8.0 has three breaking changes, none of which this package touches:

- `getShellConfig()` returns `commandTransport: "env"` for Git Bash and other
  `bash.exe` on Windows, except WSL launchers, with the command carried in the
  new `SHELL_COMMAND_ENV_VAR` export instead of appended to `args`. This
  package never calls `getShellConfig()` and spawns no shell; the smoke
  harness's host-shell case only launches the Pi CLI directly.
- `SessionManager.open(path)` without `sessionDir` now creates new sessions in
  the default directory of the session's cwd, and `usesDefaultSessionDir()`
  changed meaning. This package never uses `SessionManager`.
- OpenRouter's chat-completions image API was renamed from
  `openrouter-images` to `openrouter-chat-images` (with `openrouter-images` now
  meaning `POST /images`), and pi 1.7.0 image models in the model store are
  migrated on load. This package has no `models.json` entries and calls no
  image or classifier API.

The 1.8.0 additions — MCP `2026-07-28`, the `mcp.json` schema, unloaded
llama.cpp models in `/model`, OpenRouter `/images` image generation and
`pi.appendUsage()` — are likewise unused: the package opens no MCP server,
registers no provider or tool and never calls `pi.appendUsage()`.

## 1.7.0 API surface and breaking change (history)

### 1.7.0 breaking change: install telemetry removed

1.7.0 removes telemetry reporting for new installs and updates
(`/api/report-install`), the `enableInstallTelemetry` setting
(`SettingsManager.getEnableInstallTelemetry()` /
`setEnableInstallTelemetry()`) and the `PI_TELEMETRY` environment variable.

This package is **not** affected. It never touches `SettingsManager`, reads or
writes no Pi setting, never reads `PI_TELEMETRY`, and never calls
`/api/report-install`. The only file it owns is `pi-widget-host-config.json` in
the agent directory (`resolveConfigPath()` in `lib/types.ts`, defaulting to
`~/.pi/agent` and overridable through `PI_WIDGET_HOST_AGENT_DIR`), written by
`lib/atomic-write.ts`. The 1.7.0 additions are unused for the same reason: the
new `--agent-dir <dir>` flag is only the command-line form of the
`PI_CODING_AGENT_DIR` the smoke harness already exports, and OSC 7577 program
resume, codemode `models.generateImages({ aspectRatio, size })` and GitHub
Copilot prompt-cache preservation are terminal, codemode and provider concerns
this package never enters — it opens no overlay, runs no codemode, and calls no
`models.*` API.

The package is unaffected by the Pi 1.6.0 and 1.6.1 breaking changes:

- 1.6.0 made extension components return `readonly string[]` from `render()`,
  with `Container` handing back the same cached array while its children are
  unchanged. `extensions/index.ts` registers no custom component:
  `ctx.ui.custom(...)` is never called, no `Component` or `Container` subclass
  is declared, `render()` is never overridden, and no `super.render()` result
  is touched. `setWidget` is called with the host's own freshly built
  `string[]` (`result.activeProvider?.lines`, or `undefined`), which is passed
  to Pi once and never mutated afterwards, so the readonly return type never
  reaches this package's code.
- 1.6.1 replaced the `showCacheMissNotices` setting with `notices.cacheMisses`,
  `notices.cacheWarming`, `notices.compactionCosts` and
  `notices.reasoningDrops`, removing
  `SettingsManager.getShowCacheMissNotices()` and `setShowCacheMissNotices()`.
  There is nothing to migrate here because this package reads and writes no Pi
  setting.
- The remaining 1.6.x changes — the GPT-6.2 model roster and defaults, Claude
  message threads on by default, the `models.classify()` send path, the
  `pi.exec()` signal exit code, extension overlay cleanup on `/reload`, the RPC
  `new_session`/`switch_session`/`fork` session-start fixes, the `blockedKind`
  dialog option, and `after_provider_response` now also firing on HTTP errors
  and retried attempts — are provider, tool or interactive concerns. This
  package registers no tools or providers, calls no `models.*` API and no
  `pi.exec()`, opens no overlay, passes no dialog options, and subscribes only
  to `session_start` and `session_shutdown`.

The package is unaffected by the Pi 1.5.0, 1.5.1 and 1.5.2 breaking changes:

- Tool argument validation moved to `@earendil-works/pi-schema`, which drops
  TypeBox features outside JSON Schema for **tool** arguments. This package
  registers no tools (`registerTool` is never called) and defines no tool
  parameter schemas, so no schema needs a migration.
- `@earendil-works/pi-ai` no longer re-exports TypeBox and its `StringEnum` is
  now a pi-schema `Schema<T>`. This package does not import TypeBox, `Type`,
  `Static`, or `StringEnum` from any Pi package, so there is no typing change
  to absorb.
- Pi 1.5.1 stopped calling custom `GrepOperations.readFile` callbacks for
  context lines. This package never registers grep operations or overrides
  built-in tools.
- Pi 1.5.1 omits `"tools": []` for OpenAI-compatible models when all tools are
  disabled. This package registers no tools, so its sessions are unaffected.
- `pi.exec()` `maxBuffer`/`truncated`, `Usage.cost.totalFromProvider`,
  `responseModel`, `ctx.ui.custom({ blocked })`, `pi.registerMarkdownTransformer()`
  `messageTypes`, and the 1.5.2 session fork-on-missing-directory flow are
  additive or interactive-only. The package calls none of them.

The 1.1.0 through 1.4.0 waves made no breaking change that reached this
package either: it does not pass the renamed `telemetryContext` provider
request option, does not call the removed `getPiUserAgent()` helper, does not
call `resolveTranscriptTools()` or read `TranscriptTools.anchorsAdditions`, and
does not subscribe to `before_agent_start` or call `sendUserMessage()` during
startup. The verified [Pi extension template 1.5.0 compatibility
guide](https://github.com/eiei114/pi-extension-template/blob/48e36268d1fd9fec388c2c203d520d8809dfb79d/docs/pi-sdk-compatibility.md)
records those upstream release-note changes and downstream migration guidance
for packages that do use tools or TypeBox.

## Runtime verification

Run `npm run smoke:pi` (also included by `npm run ci`) to launch the locally
installed Pi 1.10.0 CLI in isolated RPC processes. The smoke covers command
registration, the enabled demo-provider status response, malformed-config
recovery, a second real process after shutdown, and the native host shell. The
host-shell case runs `/bin/sh` on Linux/macOS and PowerShell on Windows, so its
PowerShell branch is only covered when `npm run smoke:pi` runs on Windows. It
does not mock Pi's loader, lifecycle, or package feature paths. Provider/model
inference is omitted using Pi's offline mode, so no paid inference is requested.
Captured results are committed in `docs/verification/pi-sdk-smoke.json`
(`verification_contract=pi-sdk-behavior-v2`). The committed snapshot is
regenerated from a real run on the platform of record with
`node scripts/pi-sdk-smoke.mjs --update-curated-report`; the current snapshot
was captured on macOS (`"platform": "darwin"`), so its `host_shell` evidence
comes from the `/bin/sh` branch, while the PowerShell branch is covered when
the smoke runs on Windows. Regenerate it whenever the SDK pins move, or
`npm test` fails the committed-report-versus-`package.json`-pins case.

Each snapshot is produced in a temporary agent directory
(`PI_CODING_AGENT_DIR`), so global `~/.pi` settings are never read or written,
and the harness checks all four installed SDK versions against the exact
`package.json` pins before it starts any process.
