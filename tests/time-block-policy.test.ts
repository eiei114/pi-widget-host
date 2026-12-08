import assert from "node:assert/strict";
import test from "node:test";
import { createDefaultConfig } from "../lib/config.ts";
import { detectTimeBlock, evaluateProviderEntries } from "../lib/policy.ts";
import { DEMO_PROVIDER_ID, type HostTimeBlock, type ProviderEntry } from "../lib/types.ts";

// Documented block boundaries (docs/protocol.md, Limitations): the hour is
// always read in the host's local timezone via getHours(), never UTC.
function blockForLocalHour(hour: number): HostTimeBlock {
  if (hour >= 5 && hour < 11) return "morning";
  if (hour >= 11 && hour < 17) return "day";
  if (hour >= 17 && hour < 22) return "evening";
  return "night";
}

function assertBlockFollowsLocalHour(iso: string): void {
  const now = new Date(iso);
  const expected = blockForLocalHour(now.getHours());
  assert.equal(detectTimeBlock(now), expected, `${iso} should map from the host's local hour ${now.getHours()}`);
  const result = evaluateProviderEntries([freshEntry({ updatedAt: iso })], createDefaultConfig(), now);
  assert.equal(result.timeBlock, detectTimeBlock(now), `${iso} must evaluate against the same block describePreset prints`);
}

function freshEntry(overrides: Partial<ProviderEntry> = {}): ProviderEntry {
  return {
    providerId: DEMO_PROVIDER_ID,
    available: true,
    lines: ["demo"],
    updatedAt: "2026-06-15T12:00:00.000Z",
    priority: 10,
    tags: ["music", "idle"],
    ttlMs: 60_000,
    ...overrides,
  };
}

test("detectTimeBlock maps morning, day, evening, and night", () => {
  assert.equal(detectTimeBlock(new Date(2026, 5, 15, 5, 0, 0, 0)), "morning");
  assert.equal(detectTimeBlock(new Date(2026, 5, 15, 11, 0, 0, 0)), "day");
  assert.equal(detectTimeBlock(new Date(2026, 5, 15, 17, 0, 0, 0)), "evening");
  assert.equal(detectTimeBlock(new Date(2026, 5, 15, 22, 0, 0, 0)), "night");
});

test("all time blocks evaluate through the same preset policy path", () => {
  const config = { ...createDefaultConfig(), presetId: "night-owl" };
  const blocks = [
    { label: "morning", at: new Date(2026, 5, 15, 7, 0, 0, 0) },
    { label: "day", at: new Date(2026, 5, 15, 13, 0, 0, 0) },
    { label: "evening", at: new Date(2026, 5, 15, 19, 0, 0, 0) },
    { label: "night", at: new Date(2026, 5, 15, 23, 0, 0, 0) },
  ] as const;

  for (const block of blocks) {
    const entry = freshEntry({ updatedAt: block.at.toISOString() });
    const result = evaluateProviderEntries([entry], config, block.at);
    assert.equal(result.timeBlock, block.label);
    assert.equal(result.preset.id, "night-owl");

    if (block.label === "morning" || block.label === "day") {
      assert.equal(result.activeProvider, undefined, `${block.label} should stay silent for night-owl`);
    } else {
      assert.equal(result.activeProvider?.providerId, DEMO_PROVIDER_ID, `${block.label} should allow demo provider`);
    }
  }
});

test("active provider selection changes when saved preset changes", () => {
  const night = new Date(2026, 5, 15, 23, 30, 0, 0);
  const entry = freshEntry({ updatedAt: night.toISOString() });

  const alwaysDemo = evaluateProviderEntries([entry], { ...createDefaultConfig(), presetId: "always-demo" }, night);
  assert.equal(alwaysDemo.activeProvider?.providerId, DEMO_PROVIDER_ID);

  const focusDay = evaluateProviderEntries([entry], { ...createDefaultConfig(), presetId: "focus-day" }, night);
  assert.equal(focusDay.activeProvider, undefined);
});

test("absolute UTC instants map through the host's local hour, not the UTC hour", () => {
  // The expectation is derived from getHours() on the instant itself, so the
  // assertion holds in every host zone yet fails if detectTimeBlock switches
  // to getUTCHours() on any host whose local zone is not UTC.
  for (const iso of [
    "2026-06-15T23:00:00Z",
    "2026-06-16T02:00:00Z",
    "2026-06-15T05:30:00Z",
    "2026-06-15T16:45:00Z",
  ]) {
    assertBlockFollowsLocalHour(iso);
  }
});

test("same wall-clock hour in different offsets follows the absolute instant", () => {
  // Both strings read 08:00, but they are 16 hours apart. The block must come
  // from the instant's local hour, never from the literal hour in the string
  // (which would report "morning" for both on every host).
  const tokyo = "2026-06-15T08:00:00+09:00";
  const losAngeles = "2026-06-15T08:00:00-07:00";
  assert.notEqual(new Date(tokyo).getTime(), new Date(losAngeles).getTime());
  assertBlockFollowsLocalHour(tokyo);
  assertBlockFollowsLocalHour(losAngeles);
});

test("block boundaries are inclusive-start, exclusive-end in the host's local zone", () => {
  // These hours are constructed with the local-time constructor, so they are
  // read in the host's local zone on every machine (docs/protocol.md limit).
  const boundaries = [
    { at: new Date(2026, 5, 15, 5, 0, 0, 0), label: "morning" },
    { at: new Date(2026, 5, 15, 10, 59, 59, 999), label: "morning" },
    { at: new Date(2026, 5, 15, 11, 0, 0, 0), label: "day" },
    { at: new Date(2026, 5, 15, 16, 59, 59, 999), label: "day" },
    { at: new Date(2026, 5, 15, 17, 0, 0, 0), label: "evening" },
    { at: new Date(2026, 5, 15, 21, 59, 59, 999), label: "evening" },
    { at: new Date(2026, 5, 15, 22, 0, 0, 0), label: "night" },
    { at: new Date(2026, 5, 15, 4, 59, 59, 999), label: "night" },
  ] as const;

  for (const { at, label } of boundaries) {
    assert.equal(detectTimeBlock(at), label, `${at.toString()} should be ${label}`);
    const entry = freshEntry({ updatedAt: at.toISOString() });
    const result = evaluateProviderEntries([entry], createDefaultConfig(), at);
    assert.equal(result.timeBlock, detectTimeBlock(at));
  }
});
