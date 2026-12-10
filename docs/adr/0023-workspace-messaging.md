# ADR 0023: Workspace messaging and support

- **Date** 2026-12-10
- **Status** Accepted by the founder for implementation

## Decision

- Every active workspace member with a business role can start a direct chat
  with a coworker or contact support. Conversations use plain text and require
  no topic. Workspaces have separate messages and member lists.
- The owner and admins can read and answer support messages in their workspace.
  They can also review staff chats in a separate read-only view without sending
  a staff notification. GoldenBase audits each review outside the reader's own
  conversations and keeps message text out of audit records.
- Chat access follows the active Clerk membership and local business role.
  Removing membership revokes access and preserves the workspace record.
  Rejoining with a new membership grants access to new conversations.
- Use the existing workspace UI, Server Actions, and PostgreSQL. Users can
  refresh the inbox for new messages.

| Permission | Roles |
| --- | --- |
| `messages.use` | Owner, admin, manager, warehouse, sales, accountant, viewer |
| `messages.administer` | Owner, admin |

The [Task 35 release gates](../handoffs/35-pilot-rehearsal.md#remaining-readiness)
still apply to live onboarding. Confirm support coverage and escalation with
the founder before inviting a real business.
