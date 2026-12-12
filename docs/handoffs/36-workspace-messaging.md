# Task 36 workspace messaging

## Acceptance

- Active members can open Messages from desktop or mobile navigation, start a
  direct chat with an active coworker, and contact support.
- Owners and admins share the support inbox within their workspace. They can
  open staff chats for review. The app audits a review outside the reader's
  own chat and sends no staff notification.
- Conversation membership, local roles, workspace IDs, and retry IDs are
  checked on the server. PostgreSQL enforces workspace and membership
  references. Message bodies stay out of audit records and diagnostics.
- The UI uses the existing workspace components and Pashto catalog. Refresh
  retrieves newly delivered messages.

## Changes and review

Reviewed the [founder decision](../adr/0023-workspace-messaging.md),
`src/app/(app)/messages/`, workspace navigation, Clerk roster and local
roles, `src/db/messages.ts`, the schema and migration, audit and diagnostics,
the Pashto catalog, and the test fixtures. Traced active and stale
memberships, direct participants, admin review, tenant filters, safe errors,
and duplicate submissions. Fixed retry handling to avoid creating an empty
conversation when a used request ID is sent to a different recipient.
Rechecked the transaction and added an isolated regression for that case.
No must-fix findings remained.

## Verification

- Test-first evidence. The messaging permission test failed before the role
  grants were added. The integration suite initially failed because the
  messaging service was absent.
- Lint, standalone type check, and production build passed. All 906 unit tests
  and 274 PostgreSQL integration tests passed. Migration 0018 applied to a
  disposable local PostgreSQL database.
- Integration tests covered direct replies, shared support, audited admin review,
  duplicate submission, stale membership, and cross-workspace denial.
- The Pashto catalog has all 28 new keys and preserves the existing keys and
  interpolation values. Graphify indexed the revised source and located the
  messaging read and send paths.
- Playwright used a Clerk development account and the disposable database.
  It sent a support message, opened the admin inbox, and verified the
  conversation after switching to the Pashto interface at 412px.
- Production deployment, a real operator support request, and escalation
  remain outside local verification.

## Support escalation rehearsal on 10 December 2026 Kabul

One automated runner used three separate Chrome sessions with development
accounts and a disposable local database. A viewer reported a missing receipt
in Pashto. The facilitator opened the support inbox, paused receiving, checked
the purchase history and sent the incident reference to the founder role by
direct message. The founder role confirmed zero receipts and zero stock before
authorizing one entry. The viewer checked the receipt and inventory and
confirmed recovery in the original conversation before the facilitator closed it.

The browser scenario and two messaging integration tests passed. PostgreSQL
confirmed one receipt and seven messages across two conversations. Participants
used Refresh and ordinary messages. Automated timing is excluded from pilot
metrics.

## Next

Confirm the monitored channel, first contact, hours and fallback with the
founder. Record a dated operator request, facilitator escalation, founder
decision and operator confirmation privately. The [Task 35 release gates](35-pilot-rehearsal.md#remaining-readiness)
remain open.
