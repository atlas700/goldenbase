import { describe, expect, it } from "vitest";
import { businessRoles, hasPermission } from "./permissions";

describe("ADR 0016 role defaults", () => {
  it("allows workspace members to message and reserves oversight for admins and owners", () => {
    expect(businessRoles.filter((role) => Reflect.apply(hasPermission, undefined, [role, "messages.use"]))).toEqual([...businessRoles]);
    expect(businessRoles.filter((role) => Reflect.apply(hasPermission, undefined, [role, "messages.administer"]))).toEqual(["owner", "admin"]);
  });

  it("grants the approved rounding-reduction permission only to owners", () => {
    expect(businessRoles.filter((role) => Reflect.apply(hasPermission, undefined, [role, "supplier_payments.adjust_rounding"]))).toEqual(["owner"]);
  });
  it("reserves sensitive permissions for owners, including when the caller is an admin", () => {
    for (const permission of ["ownership.manage", "receipts.approve_variance", "inventory.correct", "transactions.cancel"] as const) {
      expect(businessRoles.filter((role) => hasPermission(role, permission))).toEqual(["owner"]);
    }
  });

  it("enforces the pilot role matrix", () => {
    for (const [role, permission, allowed] of [
      ["admin", "staff.manage", true], ["manager", "staff.manage", false],
      ["manager", "purchases.manage", true], ["manager", "supplier_payments.record", false],
      ["warehouse", "receipts.accept", true], ["warehouse", "purchases.read", true],
      ["warehouse", "supplier_balances.read", false], ["sales", "catalog.read", true],
      ["sales", "inventory.read", true], ["sales", "purchases.read", false],
      ["accountant", "supplier_payments.record", true], ["accountant", "catalog.manage", false],
      ["viewer", "supplier_payments.read", true], ["viewer", "supplier_balances.read", true],
      ["viewer", "supplier_payments.record", false], ["viewer", "receipts.accept", false],
      ["org:admin", "organization.read", false], ["unknown", "inventory.read", false],
    ] as const) {
      expect(hasPermission(role, permission), role + " " + permission).toBe(allowed);
    }
  });

  it("denies unknown runtime permissions", () => {
    for (const permission of ["constructor", "__proto__", "toString", "unlisted.action"]) {
      expect(Reflect.apply(hasPermission, undefined, ["owner", permission])).toBe(false);
    }
  });
});
