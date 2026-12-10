import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { formatDecimal, parseDecimal, parseNonNegativeDecimal, roundHalfUp } from "./decimal";

describe("exact decimal boundaries", () => {
  it("parses and formats exact decimals", () => {
    for (const [value, places, units, formatted] of [
      ["0", 2, "0", "0.00"], ["001.2", 2, "120", "1.20"],
      ["-62.79", 2, "-6279", "-62.79"], ["0.001", 3, "1", "0.001"],
      ["0.000001", 6, "1", "0.000001"], ["12", 0, "12", "12"],
      ["9007199254740993.01", 2, "900719925474099301", "9007199254740993.01"],
      ["999999999999999999.99", 2, "99999999999999999999", "999999999999999999.99"],
    ] as const) {
      const parsed = parseDecimal(value, places);
      expect(parsed).toBe(BigInt(units));
      expect(formatDecimal(parsed, places)).toBe(formatted);
    }
  });

  it("rejects non-decimal and oversized input", () => {
    for (const value of [
      null, 1.25, {}, "", " 1", "1e2", "1,000", "+1", ".5", "1.", "--1", "١", "1\n",
      "1000000000000000000", "1".repeat(10000),
    ]) {
      expect(() => parseDecimal(value, 2)).toThrow();
    }
  });

  it("rejects unsupported precision without trimming zeros", () => {
    for (const [value, places] of [["1.000", 2], ["0.0001", 3], ["4.0000000", 6], ["1.0", 0]] as const) {
      expect(() => parseDecimal(value, places)).toThrow("precision");
    }
  });

  it("rejects invalid precision in parsing and formatting", () => {
    for (const places of [-1, 19, 1.5, NaN, Infinity]) {
      expect(() => parseDecimal("1", places)).toThrow("precision");
      expect(() => formatDecimal(BigInt(1), places)).toThrow("precision");
    }
  });

  it("rejects negative quantities and bounded-result overflow", () => {
    expect(() => parseNonNegativeDecimal("-0.001", 3)).toThrow("negative");
    expect(() => formatDecimal(BigInt("100000000000000000000"), 2)).toThrow("18 integer digits");
  });
});

describe("half-up rounding of exact ratios", () => {
  it("rounds exact ratios half up", () => {
    for (const [numerator, denominator, expected] of [
      ["1", "2", "1"],
      ["-1", "2", "-1"],
      ["49", "100", "0"],
      ["100", "3", "33"],
      ["200", "3", "67"],
      ["0", "1", "0"],
    ] as const) {
      expect(roundHalfUp(BigInt(numerator), BigInt(denominator)), numerator + " / " + denominator).toBe(BigInt(expected));
    }
  });

  it("rejects non-positive denominators", () => {
    for (const denominator of ["0", "-1"]) {
      expect(() => roundHalfUp(BigInt(1), BigInt(denominator))).toThrow("positive");
    }
  });
});
