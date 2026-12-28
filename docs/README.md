# Documentation index

Entry point for `pi-widget-host` maintainer and provider-author docs.

## Guides

| Doc | Purpose |
|---|---|
| [`config.md`](config.md) | `HostConfig` field contract, defaults, `normalizeConfig` coercion rules, and the [atomic write contract](config.md#write-contract-concurrency-temp-files-and-windows-retries) (concurrency, temp files, Windows retries, symlinks, fsync gap). |
| [`protocol.md`](protocol.md) | Registry protocol reference (`globalThis`, required fields, tags, TTL). Includes [time-block timezone limitations](protocol.md#limitations) and [scheduling examples](protocol.md#scheduling-examples-local-hour-assumptions). |
| [`provider-example.md`](provider-example.md) | Minimal copy-paste provider that publishes through the registry. Notes [timezone assumptions](provider-example.md#timezone-assumptions) for `updatedAt` vs preset time blocks. |
| [`pi-sdk-compatibility.md`](pi-sdk-compatibility.md) | Pi SDK 1.10.0 API compatibility notes and actual host smoke verification. |
| [`release.md`](release.md) | npm Trusted Publishing workflow and CI release automation. |

## Maintenance context

| Doc | Purpose |
|---|---|
| [ROADMAP.md](https://github.com/eiei114/pi-widget-host/blob/main/ROADMAP.md) | Living release status, priorities, and bounded maintenance seeds. |
| [`npm-publish-run-2026-07-04.md`](npm-publish-run-2026-07-04.md) | Notes from the 2026-07-04 publish run (historical reference). |

## Quick links

- Package README: [`../README.md`](../README.md)
- Contributing: [CONTRIBUTING.md](https://github.com/eiei114/pi-widget-host/blob/main/CONTRIBUTING.md)
- Changelog: [`../CHANGELOG.md`](../CHANGELOG.md)
