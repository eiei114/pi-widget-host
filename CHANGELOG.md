# Changelog

All notable changes to this project will be documented in this file.

This project follows semantic versioning.

## [0.3.28] - 2026-12-29

### Changed

- Update `pi-widget-core` from 0.1.12 to 0.1.17 (with `@types/node` 26.6.12 and
  `tsx` 4.23.16) from Dependabot npm-dependencies PR #108, and raise the
  declared production floor in `package.json` to `^0.1.17` to match the
  lockfile resolution the dependency bump produced. The mismatch failed the
  `production dependency floors match lockfile resolutions` case in `npm test`.
- Refresh `package-lock.json` so its root dependency range matches
  `package.json`.
- `ROADMAP.md` now records the raised `pi-widget-core` runtime dependency floor.

## [0.3.27] - 2026-12-29

### Changed

- Update the four Pi SDK dev/test pins (`@earendil-works/pi-agent-core`,
  `@earendil-works/pi-ai`, `@earendil-works/pi-coding-agent`,
  `@earendil-works/pi-tui`) to exactly `1.10.0` and refresh
  `package-lock.json`, following Dependabot PR #106. The pins stay exact and
  the optional `@earendil-works/pi-coding-agent` peer range stays `*`.
- Regenerate `docs/verification/pi-sdk-smoke.json` from an actual offline Pi
  1.10.0 run on macOS (`platform: darwin`): all five cases (`extension_load`,
  `happy_path`, `error_path`, `reload_cleanup`, `host_shell`) pass with exit
  code 0, `unhandled_errors` and `extension_load_errors` are 0, and the
  host-shell case observes the pinned CLI reporting `1.10.0`. The previous
  snapshot recorded the stale 1.7.0 pins and failed the
  committed-smoke-report-versus-`package.json`-pins case in `npm test`.
- Document the 1.10.0 API surface and the 1.8.0, 1.9.0, 1.9.1 and 1.10.0
  breaking changes in `docs/pi-sdk-compatibility.md`: the package uses only
  `ExtensionAPI.on`, `registerCommand` and `ctx.ui` basics, which keep their
  signatures, and registers no tools, codemode scripts, shell config, session
  manager, provider, MCP server or image API, so it needs no code change. The
  installed 1.10.0 types pass `npm run typecheck` under `--strict`.
- `docs/README.md` now names the Pi SDK 1.10.0 compatibility notes.

## [0.3.26] - 2026-12-08

### Added

- `docs/config.md` gains a "Write contract" subsection documenting what the
  atomic config write actually guarantees: the module-level `updateQueue`
  serialization in `updateHostConfig`, the sibling `<config>.{pid}.{uuid}.tmp`
  temp file written with `flag: "wx"` and renamed over the target, the absence
  of a cross-process lock, the bounded `EPERM`/`EBUSY` rename retry
  (10/30/60 ms, three retries) plus the matching temp-file unlink retry,
  symlink write-through via `resolveConfigWritePath`, and the no-fsync
  durability gap with a pointer to `pi-weighted-model-router`'s documented
  fsync rationale. Docs-only; no `lib/` change.
- `docs/README.md`'s `config.md` purpose line now mentions the write contract.

## [0.3.25] - 2026-12-08

### Changed

- Keep the Pi SDK dev/test pins aligned with the 1.7.0 wave Dependabot PR #102
  produced. The dependency update itself is correct; only the committed
  `docs/verification/pi-sdk-smoke.json` evidence still recorded the previous
  1.6.0 pins, which failed the committed-smoke-report-versus-`package.json`-pins
  case in `npm test`. The evidence is regenerated from an actual offline Pi
  1.7.0 run on Windows (so the host-shell PowerShell branch is covered): all
  five cases (`extension_load`, `happy_path`, `error_path`,
  `reload_cleanup`, `host_shell`) pass with exit code 0, `unhandled_errors` and
  `extension_load_errors` are 0, the six `/widget-host:*` commands still
  register, and the host-shell case observes the pinned CLI reporting `1.7.0`.
- Document the 1.7.0 API surface and the 1.7.0 breaking change: install
  telemetry reporting (`/api/report-install`), the `enableInstallTelemetry`
  setting and `PI_TELEMETRY` are removed. This package touches no
  `SettingsManager` setting, reads no `PI_TELEMETRY` and reports nothing, so it
  is unaffected. The 1.6.0 extension-component change (`render()` returns
  `readonly string[]`) and the 1.6.1 `notices.*` settings change stay evaluated
  as history: the package registers no custom component and migrates no Pi
  setting.

## [0.3.24] - 2026-12-07

### Changed

- README `## Development` now describes the gate `npm run ci` actually runs:
  typecheck, `node:test` cases, `npm pack --dry-run`, and the pinned Pi SDK
  smoke. `pack:check` and `smoke:pi` are noted as individually runnable, and the
  Windows-only PowerShell host-shell coverage is referenced via
  `docs/pi-sdk-compatibility.md` instead of being hidden.
- README `## Release` now states that merging a version bump tags and publishes
  nothing, and that the **Auto Release** workflow (`auto-release.yml`) must be
  run manually on `main`.
- `docs/pi-sdk-compatibility.md` spells out that the smoke's host-shell case
  uses `/bin/sh` on Linux/macOS and PowerShell on Windows, so the README link
  lands on an explicit Windows coverage note.

## [0.3.23] - 2026-11-30

### Changed

- Keep the Pi SDK dev/test pins aligned with the 1.6.0 wave Dependabot PR #99
produced. The dependency update itself is correct; only the committed
`docs/verification/pi-sdk-smoke.json` evidence still recorded the previous
1.5.2 pins, which failed the committed-smoke-report-versus-`package.json`-pins
case in `npm test`. The evidence is regenerated from an actual offline Pi 1.6.0
run.
- Document the 1.6.0 API surface and the 1.6.0 extension-component breaking
change: `render()` now returns `readonly string[]` and `Container` returns the
same cached array while its children are unchanged. This package registers no
custom component, never calls `ctx.ui.custom(...)`, never overrides `render()`,
and only passes a freshly built `string[]` to `setWidget`, so it is unaffected.

## [0.3.22] - 2026-11-17

### Changed

- Keep the Pi SDK dev/test pins aligned with the 1.5.2 wave Dependabot PR #90
produced. The dependency update itself is correct; only the committed
`docs/verification/pi-sdk-smoke.json` evidence still recorded the previous
1.5.0 pins, which failed the committed-smoke-report-versus-`package.json`-pins
case in `npm test`. The evidence is regenerated from an actual offline Pi 1.5.2
run, and the compatibility notes now describe the 1.5.2 API surface.

## [0.3.21] - 2026-11-10

### Changed

- Raise the `pi-widget-core` runtime floor to `^0.1.11` so `package.json` matches
the lockfile resolution Dependabot PR #89 produced. The dependency update itself
is correct; only the declared floor was left behind, which failed the
`production dependency floors match lockfile resolutions` case in `npm test`.

## [0.3.20] - 2026-11-08

### Changed

- Align Pi SDK dev/test pins with 1.5.0 and refresh the compatibility smoke evidence.
- Document the 1.5.0 API surface this package relies on: no tools, TypeBox schemas,
  or `pi.exec()` options are used, so the `pi-schema` tool-validation change and
  the `pi-ai` TypeBox re-export removal need no migration here.

## [0.3.19] - 2026-11-05

### Changed

- Align Pi SDK dev/test pins with 1.4.0 and refresh the compatibility smoke evidence.
- The compatibility smoke now reads the expected Pi SDK version from the `package.json` devDependency pin instead of a hard-coded literal, so a dependency bump can no longer leave `npm run ci` asserting a stale version. The static assertion fails closed when no pin is supplied.

## [0.3.18] - 2026-11-04

### Fixed

- Stop the built-in demo provider from republishing unchanged content on every host refresh. Each publication notified host subscribers, which re-entered `refreshHostWidget` and published again, so one external provider event produced an unbounded refresh loop. A refresh now republishes only when the rendered content changed or the published entry has gone stale, which keeps `ttlMs` freshness intact.

## [0.3.17] - 2026-10-27

### Changed

- Add a runnable quick-start command for launching the host in a Pi session.

## [0.3.16] - 2026-10-18

### Changed

- Align Pi SDK dev/test pins with 1.3.0 and refresh the compatibility smoke evidence.

## [0.3.15] - 2026-10-16

### Changed

- Align Pi SDK dev/test pins with 1.2.0 and verify the actual extension host in CI.

## [0.3.14] - 2026-10-12

### Changed

- Align Pi SDK dev/test pins with 1.1.0 and verify the actual extension host in CI.

## [0.3.13] - 2026-10-12

### Changed

- Reduce policy tag normalization allocations while preserving tag order and scoring.

## [0.3.12] - 2026-09-30

### Changed

- Update `@earendil-works/pi-*` dependencies to `0.99.1`.

## [0.3.11] - 2026-09-27

- chore: periodic patch bump after 7+ days without npm publish





All notable changes to this project will be documented in this file.

This project follows semantic versioning.
## [0.3.10] - 2026-09-28

- chore: periodic patch bump after 7+ days without npm publish
## [0.3.9] - 2026-09-28

- chore: periodic patch bump after 7+ days without npm publish
## [0.3.8] - 2026-09-28

- chore: periodic patch bump after 7+ days without npm publish
## [0.3.7] - 2026-09-28

- chore: periodic patch bump after 7+ days without npm publish
## [0.3.6] - 2026-08-22

### Changed

- Merge the 2026-08-22 managed OSS dependency and maintenance PR batch.
## [0.3.5] - 2026-08-04

### Changed

- Bump package version for the Discord release webhook verification.
## [0.3.4] - 2026-07-21

### Added

- `ROADMAP.md` maintenance context for weekly portfolio seeds and bounded micro-tasks.

### Changed

- CONTRIBUTING release instructions now match the auto-release and publish workflow (no `follow-tags`).
- Dependency updates for `pi-widget-core` and development tooling.
## [0.3.3] - 2026-07-04

### Added

- Buy Me a Coffee sponsor button to README and native GitHub funding link via `.github/FUNDING.yml`.
## [0.3.2] - 2026-06-26

### Fixed

- npm Trusted Publishing publish retry after registry configuration fix (no functional changes from 0.3.1).
## [0.3.1] - 2026-06-25

### Changed

- README install and development guidance now matches the current Pi OSS template baseline, including project-local install, `pi -e npm:pi-widget-host`, and `npm run pack:check` (`npm pack --dry-run`) validation in the public docs flow.
- `Package contents` now lists the actual shipped paths instead of unused template resource directories.
## [0.3.0] - 2026-06-24

### Added

- Package-readiness hardening for the first publishable Host-only MVP release boundary.
- Explicit acceptance coverage for `matchday` event boost, known host tags, and silent empty slot behavior.

### Changed

- Minor semver bump marking the completed Host-only MVP: event boost, known tags, registry protocol, and demo-provider dogfooding path.
## [0.2.0] - 2026-06-15

### Added

- Shared-slot host extension with `/widget-host:setup`, `/widget-host:status`, `/widget-host:policy`, `/widget-host:providers`, `/widget-host:mute`, and `/widget-host:unmute`.
- User-global host config under `~/.pi/agent/pi-widget-host-config.json`.
- `globalThis` registry protocol for provider publish/list/remove/subscribe flows.
- Built-in demo provider with silent empty slot behavior.
- Preset-first time block policy plus event boost for `playing-now` and `matchday`.
- Protocol and package docs for the Host-only MVP.

### Changed

- Replaced template placeholders and removed template-only skill, prompt, and theme resources.
## Unreleased

