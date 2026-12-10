import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import { eq, inArray, sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireSession: vi.fn(),
  getActiveOrganizationMembership: vi.fn(),
  getStaffMemberships: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/auth/server", () => mocks);
vi.mock("@/auth/organizations", () => mocks);
vi.mock("@/auth/staff", () => mocks);
vi.mock("@/env", () => ({ env: { databaseUrl: process.env.AFCS_TEST_DATABASE_URL, nodeEnvironment: "test" } }));

import { db } from "./index";
import { getWorkspaceMessages, sendWorkspaceMessage } from "./messages";
import { cleanupAuditFixtures } from "./audit-fixtures.test-support";
import { auditLogs, messageThreads, organizationRoleAssignments, organizations, workspaceMessages } from "./schema";

type Member = { membershipId: string; userId: string; displayName: string };
const actor = new AsyncLocalStorage<Member & { clerkOrganizationId: string }>();
const roster = new Map<string, Member[]>();
const organizationsToClean: string[] = [];

async function workspace() {
  const clerkOrganizationId = `task36_org_${randomUUID()}`;
  const [organization] = await db.insert(organizations).values({ clerkOrganizationId }).returning();
  organizationsToClean.push(organization.id);
  const roles = ["owner", "admin", "warehouse", "viewer"] as const;
  const members = roles.map((role) => ({
    membershipId: `member_${randomUUID()}`, userId: `user_${randomUUID()}`, displayName: role,
  }));
  roster.set(clerkOrganizationId, members);
  await db.insert(organizationRoleAssignments).values(members.map((member, index) => ({
    ...member, organizationId: organization.id, role: roles[index],
  })));
  return {
    ...organization, members,
    as: <T>(index: number, run: () => Promise<T>) => actor.run({ ...members[index], clerkOrganizationId }, run),
  };
}

function send(mode: "direct" | "reply" | "support", body: string, target = "", requestId = randomUUID()) {
  return sendWorkspaceMessage({ mode, target, body, requestId });
}

describe.skipIf(!process.env.AFCS_TEST_DATABASE_URL)("workspace messaging against isolated PostgreSQL", () => {
  beforeAll(async () => {
    const result = await db.execute<{ name: string }>(sql`select current_database() as name`);
    if (result.rows[0]?.name !== "afcs_task07_verify") throw new Error("Use only the isolated test database.");
    mocks.requireSession.mockImplementation(async () => ({ userId: actor.getStore()?.userId }));
    mocks.getActiveOrganizationMembership.mockImplementation(async () => actor.getStore() ?? null);
    mocks.getStaffMemberships.mockImplementation(async (orgId: string) => roster.get(orgId) ?? []);
  });

  afterAll(async () => {
    if (!organizationsToClean.length) return;
    await cleanupAuditFixtures(organizationsToClean);
    await db.delete(workspaceMessages).where(inArray(workspaceMessages.organizationId, organizationsToClean));
    await db.delete(messageThreads).where(inArray(messageThreads.organizationId, organizationsToClean));
    await db.delete(organizationRoleAssignments).where(inArray(organizationRoleAssignments.organizationId, organizationsToClean));
    await db.delete(organizations).where(inArray(organizations.id, organizationsToClean));
  });

  it("uses one direct conversation for both members and permits audited admin review only", async () => {
    const business = await workspace();
    const requestId = randomUUID();
    const first = await business.as(2, () => send("direct", "Stock has arrived.", business.members[3].membershipId, requestId));
    const replay = await business.as(2, () => send("direct", "Stock has arrived.", business.members[3].membershipId, requestId));
    expect(first.status).toBe("success");
    if (first.status !== "success") throw new Error("The message was not saved.");
    expect(replay).toEqual(first);
    expect(await business.as(2, () => send("direct", "Different message.", business.members[3].membershipId, requestId))).toEqual({ status: "conflict" });
    expect(await business.as(2, () => send("direct", "Wrong chat.", business.members[0].membershipId, requestId))).toEqual({ status: "conflict" });
    expect(await db.select().from(messageThreads).where(eq(messageThreads.organizationId, business.id))).toHaveLength(1);
    expect(await business.as(3, () => send("direct", "I will count it.", business.members[2].membershipId))).toEqual(first);
    const recipient = await business.as(3, () => getWorkspaceMessages({ thread: first.threadId }));
    expect(recipient.conversation?.messages.map((message) => message.body)).toEqual(["Stock has arrived.", "I will count it."]);
    const review = await business.as(1, () => getWorkspaceMessages({ view: "review", thread: first.threadId }));
    expect(review.conversation).toMatchObject({ canReply: false, messages: [{ body: "Stock has arrived." }, { body: "I will count it." }] });
    expect(await business.as(1, () => send("reply", "Trying to join.", first.threadId))).toEqual({ status: "unavailable" });
    const reviews = await db.select().from(auditLogs).where(eq(auditLogs.organizationId, business.id));
    expect(reviews).toMatchObject([{ action: "review", entityId: first.threadId, before: null, after: null }]);
  });

  it("shares support with workspace admins and refuses cross-workspace, stale and nonparticipant access", async () => {
    const business = await workspace();
    const other = await workspace();
    const ticket = await business.as(2, () => send("support", "Did the receipt save?"));
    if (ticket.status !== "success") throw new Error("Support could not be reached.");
    expect(await business.as(1, () => send("reply", "Yes, it was posted.", ticket.threadId))).toEqual(ticket);
    expect(await business.as(0, () => send("reply", "I verified the receipt.", ticket.threadId))).toEqual(ticket);
    expect((await business.as(2, () => getWorkspaceMessages({ thread: ticket.threadId }))).conversation?.messages).toHaveLength(3);
    const adminInbox = await business.as(1, () => getWorkspaceMessages({ view: "support" }));
    expect(adminInbox.threads).toMatchObject([{ id: ticket.threadId }]);
    await expect(business.as(3, () => getWorkspaceMessages({ thread: ticket.threadId }))).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    await expect(business.as(3, () => getWorkspaceMessages({ view: "review" }))).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    await expect(other.as(1, () => getWorkspaceMessages({ thread: ticket.threadId }))).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    expect(await other.as(1, () => send("reply", "Other business.", ticket.threadId))).toEqual({ status: "unavailable" });
    expect(await other.as(1, () => send("direct", "Other staff.", business.members[3].membershipId))).toEqual({ status: "unavailable" });
    roster.set(business.clerkOrganizationId, business.members.slice(0, 3));
    expect(await business.as(2, () => send("direct", "Former colleague.", business.members[3].membershipId))).toEqual({ status: "unavailable" });
    await expect(business.as(3, () => getWorkspaceMessages({}))).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    expect(await business.as(2, () => send("support", "   "))).toEqual({ status: "invalid" });
  });
});
