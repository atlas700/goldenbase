# Workspace Messaging Implementation Plan

> Use the repository's test-first, review, and verification workflow.

## Goal

Give workspace members direct messages and access to their admins through GoldenBase.

## Architecture

Store one conversation per pair of memberships or support requester and persist plain-text messages. Reuse verified Clerk membership, local roles, tenant-scoped queries, Server Actions, and the existing ledger UI. The confirmed intent is recorded in [ADR 0023](../../adr/0023-workspace-messaging.md).

- [x] Prove member access, admin-only review, tenant isolation, and safe retries with focused tests.
- [x] Add the schema and migration, membership-scoped reads, idempotent writes, and admin review auditing.
- [x] Add the workspace navigation, conversations, support inbox, and read-only staff chat review. Verify Pashto and keyboard/mobile usage.
- [x] Review connected authorization and data paths. Run quality checks and hand off for review.
