import { describe, expect, it } from "vitest";
import { validateDatabaseUrl } from "./environment";

describe("validateDatabaseUrl", () => {
  it("rejects missing or malformed configuration without exposing it", () => {
    for (const value of [
      undefined,
      "",
      "private-invalid-value",
      "https://user:private-password@localhost/afcs_dev",
      "postgresql:///afcs_dev",
      "postgresql://localhost/afcs_dev",
      "postgresql://user:private-password@localhost",
      "postgresql://user:private-password@localhost/",
      "postgresql://user:private-password@localhost/afcs_dev#fragment",
      "postgresql://user:private-password@localhost:invalid/afcs_dev",
      "postgresql://user:private%zz@localhost/afcs_dev",
      "postgresql://user:private-password@localhost/afcs%zz",
    ]) {
      expect(() => validateDatabaseUrl(value)).toThrow("Set DATABASE_URL");
      expect(() => validateDatabaseUrl(value)).not.toThrow("private");
    }
  });

  it("preserves valid URLs and driver options", () => {
    for (const value of [
      "postgresql://afcs_dev:placeholder@localhost:5432/afcs_dev",
      "postgres://afcs_dev@127.0.0.1/afcs_dev",
      "postgresql://afcs_dev:p%40ss@localhost/afcs_dev?sslmode=require",
    ]) {
      expect(validateDatabaseUrl(value)).toBe(value);
    }
  });
});
