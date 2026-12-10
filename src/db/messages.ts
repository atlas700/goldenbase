import "server-only";

import { and, desc, eq, isNotNull, isNull, or, sql } from "drizzle-orm";
import { notFound } from "next/navigation";
import { z } from "zod";
import { hasPermission } from "@/auth/permissions";
import { getStaffMemberships } from "@/auth/staff";
import { safeServerError } from "@/diagnostics/server";
import { appendAudit } from "./audit";
import { requirePermission } from "./authorization";
import { db } from "./index";
import { messageThreads, organizationRoleAssignments, organizations, organizationSettings, workspaceMessages } from "./schema";
import type { TenantContext } from "./tenant";

export type MessagingState =
  | { status: "idle" | "invalid" | "unavailable" | "conflict" }
  | { status: "success"; threadId: string }
  | { status: "error"; correlationId: string };

const memberId = z.string().regex(/^[a-zA-Z0-9_-]{1,200}$/);
const uuid = z.uuid();
const pageNumber = z.string().regex(/^[1-9]\d{0,5}$/).transform(Number);
const messageFields = {
  requestId: uuid,
  body: z.string().trim().min(1).max(2000).refine((body) => !body.includes("\0")),
};
const commandSchema = z.discriminatedUnion("mode", [
  z.object({ ...messageFields, mode: z.literal("direct"), target: memberId }),
  z.object({ ...messageFields, mode: z.literal("support") }),
  z.object({ ...messageFields, mode: z.literal("reply"), target: uuid }),
]);
const querySchema = z.object({
  view: z.enum(["mine", "support", "review"]).optional(),
  compose: z.enum(["direct", "support"]).optional(),
  thread: uuid.optional(),
  page: pageNumber.optional(),
  history: pageNumber.optional(),
  sent: uuid.optional(),
});
const pageSize = 40;

type Thread = typeof messageThreads.$inferSelect;
type Workspace = Awaited<ReturnType<typeof getMessagingContext>>;

async function getMessagingContext(tenant: TenantContext, connection: Pick<typeof db, "select"> = db, lock = false) {
  const selection = connection.select().from(organizations).where(eq(organizations.id, tenant.organizationId));
  const [organization] = lock ? await selection.for("no key update") : await selection;
  if (!organization) notFound();

  const [membershipList, assignments, [settings]] = await Promise.all([
    getStaffMemberships(organization.clerkOrganizationId),
    connection.select().from(organizationRoleAssignments).where(eq(organizationRoleAssignments.organizationId, tenant.organizationId)),
    connection.select({ timezone: organizationSettings.timezone }).from(organizationSettings)
      .where(eq(organizationSettings.organizationId, tenant.organizationId)),
  ]);
  const byMembership = new Map(assignments.map((assignment) => [assignment.membershipId, assignment]));
  const members = membershipList.filter((member) => byMembership.get(member.membershipId)?.userId === member.userId);
  const role = byMembership.get(tenant.membershipId)?.role;
  if (!role || !hasPermission(role, "messages.use") ||
    !members.some((member) => member.membershipId === tenant.membershipId && member.userId === tenant.userId)) notFound();

  return {
    canAdmin: hasPermission(role, "messages.administer"),
    members: members.map(({ membershipId, displayName }) => ({ membershipId, displayName })),
    activeIds: new Set(members.map(({ membershipId }) => membershipId)),
    timezone: settings?.timezone ?? "Asia/Kabul",
    tenant,
  };
}

function isParticipant(thread: Thread, membershipId: string) {
  return thread.firstMemberId === membershipId || thread.secondMemberId === membershipId;
}

function canReply(thread: Thread, workspace: Workspace) {
  if (!workspace.activeIds.has(thread.firstMemberId)) return false;
  if (!thread.secondMemberId) return isParticipant(thread, workspace.tenant.membershipId) || workspace.canAdmin;
  return workspace.activeIds.has(thread.secondMemberId) && isParticipant(thread, workspace.tenant.membershipId);
}

export async function getWorkspaceMessages(input: unknown) {
  try {
    const tenant = await requirePermission("messages.use");
    const parsed = querySchema.safeParse(input);
    if (!parsed.success) notFound();
    const { view = "mine", compose, thread, page = 1, history = 1, sent } = parsed.data;
    const workspace = await getMessagingContext(tenant);
    if (view !== "mine" && !workspace.canAdmin) notFound();

    const scope = eq(messageThreads.organizationId, tenant.organizationId);
    const viewCondition = view === "support" ? isNull(messageThreads.secondMemberId)
      : view === "review" ? isNotNull(messageThreads.secondMemberId)
        : or(eq(messageThreads.firstMemberId, tenant.membershipId), eq(messageThreads.secondMemberId, tenant.membershipId));
    const threads = await db.select().from(messageThreads).where(and(scope, viewCondition))
      .orderBy(desc(messageThreads.lastMessageAt), desc(messageThreads.id)).limit(pageSize + 1).offset((page - 1) * pageSize);

    const [supportThread] = !thread && compose === "support" ? await db.select({ id: messageThreads.id }).from(messageThreads)
      .where(and(scope, eq(messageThreads.firstMemberId, tenant.membershipId), isNull(messageThreads.secondMemberId))) : [];
    const threadId = thread ?? supportThread?.id;
    const conversation = threadId ? await readConversation(workspace, threadId, history) : null;
    return {
      canAdmin: workspace.canAdmin, members: workspace.members, membershipId: tenant.membershipId, timezone: workspace.timezone,
      view, compose, page, history, sent, threads: threads.slice(0, pageSize), moreThreads: threads.length > pageSize, conversation,
    };
  } catch (error) {
    throw safeServerError("Messages unavailable.", error);
  }
}

async function readConversation(workspace: Workspace, threadId: string, history: number) {
  const { tenant } = workspace;
  const [thread] = await db.select().from(messageThreads).where(and(
    eq(messageThreads.organizationId, tenant.organizationId),
    eq(messageThreads.id, threadId),
  ));
  if (!thread || (!isParticipant(thread, tenant.membershipId) && !workspace.canAdmin)) notFound();

  const messages = await db.select({
    id: workspaceMessages.id, senderMemberId: workspaceMessages.senderMemberId,
    body: workspaceMessages.body, createdAt: workspaceMessages.createdAt,
  }).from(workspaceMessages).where(and(
    eq(workspaceMessages.organizationId, tenant.organizationId),
    eq(workspaceMessages.threadId, thread.id),
  )).orderBy(desc(workspaceMessages.createdAt), desc(workspaceMessages.id)).limit(pageSize + 1).offset((history - 1) * pageSize);

  if (thread.secondMemberId && !isParticipant(thread, tenant.membershipId)) {
    await appendAudit(db, tenant, { entityType: "message_thread", entityId: thread.id, action: "review" });
  }
  return { thread, messages: messages.slice(0, pageSize).reverse(), moreMessages: messages.length > pageSize, canReply: canReply(thread, workspace) };
}

export async function sendWorkspaceMessage(input: unknown): Promise<MessagingState> {
  const tenant = await requirePermission("messages.use");
  const parsed = commandSchema.safeParse(input);
  if (!parsed.success) return { status: "invalid" };
  const command = parsed.data;

  return db.transaction(async (tx): Promise<MessagingState> => {
    // Use the staff mutation lock before checking current participants and roles.
    const workspace = await getMessagingContext(tenant, tx, true);
    const scope = eq(messageThreads.organizationId, tenant.organizationId);
    const [previous] = await tx.select({ threadId: workspaceMessages.threadId, body: workspaceMessages.body })
      .from(workspaceMessages).where(and(
        eq(workspaceMessages.organizationId, tenant.organizationId),
        eq(workspaceMessages.senderMemberId, tenant.membershipId),
        eq(workspaceMessages.requestId, command.requestId),
      ));
    let thread: Thread | undefined;

    if (command.mode === "reply") {
      [thread] = await tx.select().from(messageThreads).where(and(scope, eq(messageThreads.id, command.target)));
    } else {
      if (command.mode === "direct" &&
        (command.target === tenant.membershipId || !workspace.activeIds.has(command.target))) return { status: "unavailable" };
      const [firstMemberId, secondMemberId = null] = command.mode === "direct"
        ? [tenant.membershipId, command.target].sort() : [tenant.membershipId];
      [thread] = await tx.select().from(messageThreads).where(and(
        scope, eq(messageThreads.firstMemberId, firstMemberId),
        secondMemberId ? eq(messageThreads.secondMemberId, secondMemberId) : isNull(messageThreads.secondMemberId),
      ));
      if (!thread && previous) return { status: "conflict" };
      if (!thread) {
        [thread] = await tx.insert(messageThreads).values({
          organizationId: tenant.organizationId, firstMemberId, secondMemberId, lastMessageAt: sql`clock_timestamp()`,
        }).returning();
      }
    }
    if (!thread || !canReply(thread, workspace)) return { status: "unavailable" };

    if (previous) return previous.threadId === thread.id && previous.body === command.body
      ? { status: "success", threadId: thread.id } : { status: "conflict" };

    const [saved] = await tx.insert(workspaceMessages).values({
      organizationId: tenant.organizationId, senderMemberId: tenant.membershipId, threadId: thread.id,
      requestId: command.requestId, body: command.body,
    }).returning({ createdAt: workspaceMessages.createdAt });
    await tx.update(messageThreads).set({ lastMessageAt: saved.createdAt }).where(and(scope, eq(messageThreads.id, thread.id)));
    return { status: "success", threadId: thread.id };
  });
}
