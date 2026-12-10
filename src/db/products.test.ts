import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ requirePermission: vi.fn(), getActiveOrganizationMembership: vi.fn(), query: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("./authorization", () => mocks);
vi.mock("@/auth/organizations", () => mocks);
vi.mock("./index", async () => {
  const { drizzle } = await import("drizzle-orm/node-postgres");
  const { Client } = await import("pg");
  const client = new Client(); client.query = mocks.query;
  return { db: drizzle({ client }) };
});
import { getProduct, getProducts, manageCatalog } from "./catalog";

const organizationId = "53409e5c-e4d7-4351-a6b3-46ee18c4f532";
const id = "63409e5c-e4d7-4351-a6b3-46ee18c4f532";
const unitId = "73409e5c-e4d7-4351-a6b3-46ee18c4f532";
const categoryId = "83409e5c-e4d7-4351-a6b3-46ee18c4f532";
const tenant = { userId: "user_a", membershipId: "member_a", organizationId };
const command = { operation: "create-product", name: "Wheat", sku: null, categoryId: null, unitId };
function rows(query: { text: string }) {
  if (query.text.startsWith('insert into "products"')) return [[id]];
  if (query.text.includes('from "organizations"')) return [[organizationId, "org_a"]];
  if (query.text.includes('from "organization_role_assignments"')) return [["owner"]];
  if (query.text.includes('from "catalog_units"')) return [[unitId]];
  if (query.text.includes('from "product_categories"')) return [[categoryId]];
  return [];
}
beforeEach(() => {
  mocks.requirePermission.mockResolvedValue(tenant);
  mocks.getActiveOrganizationMembership.mockResolvedValue({ ...tenant, clerkOrganizationId: "org_a" });
  mocks.query.mockImplementation(async (query: { text: string }) => ({ rows: rows(query) }));
});
afterEach(() => vi.resetAllMocks());

describe("product service boundary", () => {
  it("rejects invalid product fields before any database query", async () => {
    for (const input of [{ ...command, name: " " }, { ...command, name: "x".repeat(81) }, { ...command, sku: "x".repeat(41) },
      { ...command, sku: 123 }, { ...command, unitId: "bad" }, { ...command, categoryId: "bad" },
      { ...command, operation: "update-product", id: "bad" }, { operation: "deactivate-product", id: "bad" },
    ]) {
      mocks.requirePermission.mockClear();
      expect(await manageCatalog(input)).toMatchObject({ status: "invalid" });
      expect(mocks.requirePermission).toHaveBeenCalledWith("catalog.manage");
      expect(mocks.query).not.toHaveBeenCalled();
    }
  });
  it("parameterizes names and ignores caller authority when creating products", async () => {
    const name = "x'); delete from products; --";
    expect(await manageCatalog({ ...command, name: ` ${name} `, sku: " W-1 ", categoryId, organizationId: "attacker" })).toEqual({ status: "success" });
    const [query, values] = mocks.query.mock.calls.find(([query]) => query.text.startsWith("insert"))!;
    expect(query.text).not.toContain(name);
    expect(values).toEqual([organizationId, name, "W-1", categoryId, unitId]);
    expect(mocks.query.mock.calls.some(([query]) => query.text.includes("for update"))).toBe(true);
  });
  it("accepts omitted optional code and category", async () => {
    expect(await manageCatalog({ operation: "create-product", name: "Wheat", unitId })).toEqual({ status: "success" });
    expect(mocks.query.mock.calls.find(([query]) => query.text.startsWith("insert"))![1]).toEqual([organizationId, "Wheat", null, null, unitId]);
  });
  it("denies reads and writes before querying when permission is absent", async () => {
    mocks.requirePermission.mockRejectedValue({ digest: "NEXT_HTTP_ERROR_FALLBACK;404" });
    for (const work of [() => getProducts(), () => getProduct(id), () => manageCatalog(command)]) {
      await expect(work()).rejects.toHaveProperty("digest", "NEXT_HTTP_ERROR_FALLBACK;404");
    }
    expect(mocks.query).not.toHaveBeenCalled();
  });
  it("reads only tenant-bound products and joins without exposing tenant identifiers", async () => {
    mocks.query.mockResolvedValue({ rows: [[id, "Wheat", null, null, unitId, false, "kg", null]] });
    expect(await getProducts()).toEqual([{ id, name: "Wheat", sku: null, categoryId: null, unitId, isActive: false, unitName: "kg", categoryName: null }]);
    expect((await getProduct(id)).id).toBe(id);
    expect(mocks.requirePermission).toHaveBeenCalledWith("catalog.read");
    for (const [query, values] of mocks.query.mock.calls) {
      expect(query.text).toContain('"products"."organization_id" ='); expect(values).toContain(organizationId);
    }
  });
  it("returns not found for malformed, missing, or foreign product IDs", async () => {
    await expect(getProduct("bad")).rejects.toHaveProperty("digest", "NEXT_HTTP_ERROR_FALLBACK;404");
    expect(mocks.query).not.toHaveBeenCalled();
    await expect(getProduct(id)).rejects.toHaveProperty("digest", "NEXT_HTTP_ERROR_FALLBACK;404");
  });
  it("sanitizes read failures", async () => {
    mocks.query.mockRejectedValue(new Error("private SQL password"));
    await expect(getProducts()).rejects.toThrow(/^Products unavailable\.$/);
    await expect(getProduct(id)).rejects.toThrow(/^Products unavailable\.$/);
  });
});
