# Host config schema and normalization

`pi-widget-host` persists host settings in a JSON file under the Pi agent directory. Every read and write path runs the payload through `normalizeConfig` in `lib/config.ts` so callers always receive a stable `HostConfig` shape.

## Storage location

| Item | Value |
|---|---|
| Default path | `~/.pi/agent/pi-widget-host-config.json` |
| Override | Set `PI_WIDGET_HOST_AGENT_DIR` to use `<dir>/pi-widget-host-config.json` instead |

If the file is missing, `readHostConfig()` returns `createDefaultConfig()` for first-run setup. Invalid JSON syntax also falls back to defaults. Other filesystem read errors are surfaced so updates cannot mistake an inaccessible existing file for first-run state.

## `HostConfig` fields

All fields are required on the normalized object. Unknown keys in stored JSON are ignored.

| Field | Type | Default | `normalizeConfig` coercion |
|---|---|---|---|
| `schemaVersion` | `1` (literal) | `1` | Always rewritten to `1`. Any stored value is replaced. |
| `setupComplete` | `boolean` | `false` | `true` only when the input value is strictly `true`; every other value becomes `false`. |
| `demoProviderEnabled` | `boolean` | `false` | `true` only when the input value is strictly `true`; every other value becomes `false`. |
| `presetId` | `string` | `"always-demo"` | Valid built-in preset ids are preserved. Invalid ids, non-string values, and strings that do not exactly match a built-in id (including whitespace-wrapped values such as `" focus-day "`) normalize to `"always-demo"`. |
| `mutedProviderIds` | `string[]` | `[]` | When the input is an array, string elements with non-blank content (checked via `trim()`) are kept as written, including surrounding whitespace; duplicates removed, order preserved. Any non-array input becomes `[]`. |

Built-in preset ids (from `lib/policy.ts`):

- `always-demo` (default)
- `focus-day`
- `night-owl`

## Normalization entry points

| Function | Behavior |
|---|---|
| `createDefaultConfig()` | Returns a fresh default object without touching disk. |
| `readHostConfig()` | Reads JSON from disk, parses it, then normalizes. Missing files and JSON syntax errors return `createDefaultConfig()`; other I/O errors are thrown. |
| `writeHostConfig(config)` | Normalizes the input, writes pretty-printed JSON, returns the normalized value. |
| `updateHostConfig(mutator)` | Reads current config, applies `mutator`, then writes through `writeHostConfig`. |

## Write contract: concurrency, temp files and Windows retries

`writeHostConfig` and `updateHostConfig` (`lib/config.ts`) persist through `writeFileAtomically` (`lib/atomic-write.ts`). The code guarantees the following — and only the following:

1. **One writer at a time inside a process.** `updateHostConfig` (`lib/config.ts`) chains every call onto the module-level `updateQueue` promise, so concurrent callers run read → mutate → write in call order; nothing is dropped and the last write wins. A failed update does not break the chain for later callers. Direct `writeHostConfig` calls do not join this queue.
2. **Crash-safe replacement, not durability.** `writeFileAtomically` (`lib/atomic-write.ts`) writes `<config>.{pid}.{uuid}.tmp` — a sibling of the target, not a dotfile — with `flag: "wx"`, so a colliding temp path fails instead of truncating another writer's file, then renames it over the target. An interrupted write leaves the previous config intact; a crashed process can leave the `.tmp` file behind.
3. **No cross-process lock.** Neither `updateQueue` (`lib/config.ts`) nor `writeFileAtomically` (`lib/atomic-write.ts`) locks the config file. Two Pi processes sharing one agent directory each write their own temp file and rename; the last rename wins.
4. **Bounded Windows retry.** `renameWithRetry` (`lib/atomic-write.ts`) retries only `EPERM` and `EBUSY` with delays of 10, 30 and 60 ms — three retries, four attempts total — then rethrows. This covers an editor or antivirus briefly holding the file on Windows. After a failed write, the temp file is removed by `unlinkWithRetry` (`lib/atomic-write.ts`), which tolerates `ENOENT` and retries the same two codes with the same delays; `writeFileAtomically` swallows the cleanup's own failure so the original write error surfaces.
5. **Symlinked paths are written through.** `resolveConfigWritePath` (`lib/config.ts`) resolves the config path with `realpath` (following dangling links via `lstat`/`readlink`) before writing, so a dotfile-style symlink survives and the resolved target is replaced.
6. **Durability gap: no fsync.** `writeFileAtomically` (`lib/atomic-write.ts`) does not pass `flush: true` and never fsyncs. A machine crash right after the rename can leave an empty config on filesystems that do not order data before rename. See `pi-weighted-model-router`'s [`src/storage.ts`](https://github.com/eiei114/pi-weighted-model-router/blob/main/src/storage.ts) (`writeJsonAtomically`) for the documented fsync rationale. This package documents the gap; closing it is separate work.

## Non-object and partial payloads

When the parsed JSON root is not a plain object (`null`, array, string, number, boolean), normalization treats the payload as `{}` and produces the full default config shape.

Examples:

```json
"hello"
```

```json
42
```

Both normalize to:

```json
{
  "schemaVersion": 1,
  "setupComplete": false,
  "demoProviderEnabled": false,
  "presetId": "always-demo",
  "mutedProviderIds": []
}
```

Partial objects keep valid fields and coerce the rest:

```json
{
  "setupComplete": true,
  "presetId": "focus-day",
  "mutedProviderIds": ["alpha", "alpha", " "]
}
```

Normalizes to:

```json
{
  "schemaVersion": 1,
  "setupComplete": true,
  "demoProviderEnabled": false,
  "presetId": "focus-day",
  "mutedProviderIds": ["alpha"]
}
```

## Malformed field examples

| Stored value | Normalized result |
|---|---|
| `"presetId": "not-a-real-preset"` | `"presetId": "always-demo"` |
| `"presetId": " focus-day "` | `"presetId": "always-demo"` |
| `"mutedProviderIds": "alpha"` | `"mutedProviderIds": []` |
| `"mutedProviderIds": [" alpha "]` | `"mutedProviderIds": [" alpha "]` |
| `"mutedProviderIds": ["ok", 42, "", "  ", "ok"]` | `"mutedProviderIds": ["ok"]` |
| `"setupComplete": "yes"` | `"setupComplete": false` |
| `"demoProviderEnabled": 1` | `"demoProviderEnabled": false` |

## Schema versioning

`schemaVersion` is pinned to `1`. There is no forward migration path yet; future versions would extend `normalizeConfig` to upgrade older shapes before returning `HostConfig`.

## Related code

- Type definition: `lib/types.ts` (`HostConfig`)
- Normalization and persistence: `lib/config.ts`
- Atomic write mechanics: `lib/atomic-write.ts` (`writeFileAtomically`, `renameWithRetry`, `unlinkWithRetry`)
- Preset catalog: `lib/policy.ts` (`PRESET_OPTIONS`, `getPreset`, `DEFAULT_PRESET_ID`)
- Tests: `tests/config.test.ts`
