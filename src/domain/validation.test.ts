import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { assertStatusTransition, localIdSchema, utcTimestampSchema } from "./validation";

describe("local identifiers and UTC timestamps", () => {
  it("accepts local UUIDs and normalizes UTC timestamps without losing precision", () => {
    expect(localIdSchema.parse("53409e5c-e4d7-4351-a6b3-46ee18c4f532")).toBe("53409e5c-e4d7-4351-a6b3-46ee18c4f532");
    expect(utcTimestampSchema.parse("2026-10-28T10:15:00Z")).toBe("2026-10-28T10:15:00.000Z");
    expect(utcTimestampSchema.parse("2024-02-29T10:15:00.12Z")).toBe("2024-02-29T10:15:00.120Z");
    expect(utcTimestampSchema.parse("2026-10-28T10:15:00.123Z")).toBe("2026-10-28T10:15:00.123Z");
  });

  it("rejects invalid local IDs", () => {
    for (const value of [
      "org_clerk",
      null,
      "53409e5c-e4d7-4351-76b3-46ee18c4f532",
    ]) {
      expect(localIdSchema.safeParse(value).success).toBe(false);
    }
  });

  it("rejects invalid, local, offset, and unsupported-precision timestamps", () => {
    for (const value of [
      "2026-10-28", "2026-10-28T10:15:00+04:30", "2026-10-28T10:15Z",
      "2026-02-29T10:15:00Z", "2026-10-28T10:15:00.1234Z", "2026-10-28T25:15:00Z", 1,
    ]) {
      expect(utcTimestampSchema.safeParse(value).success).toBe(false);
    }
  });
});

describe("explicit status transitions", () => {
  const transitions = { draft: ["ordered"], ordered: ["partially_received", "received"], partially_received: ["received"], received: [] } as const;

  it("allows the caller's explicit transitions", () => {
    for (const [current, next] of [
      ["draft", "ordered"], ["ordered", "partially_received"], ["ordered", "received"], ["partially_received", "received"],
    ] as const) {
      expect(() => assertStatusTransition(current, next, transitions)).not.toThrow();
    }
  });

  it("rejects invalid, inherited, reverse, or unspecified transitions", () => {
    for (const [current, next] of [
      ["draft", "received"], ["received", "draft"], ["draft", "draft"], ["unknown", "ordered"],
      ["draft", "unknown"], ["constructor", "ordered"], ["draft", "toString"], [null, "ordered"], ["draft", 1],
    ] as const) {
      expect(() => assertStatusTransition(current, next, transitions)).toThrow("not allowed");
    }
  });
});
