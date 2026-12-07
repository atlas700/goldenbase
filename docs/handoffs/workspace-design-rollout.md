# Workspace design rollout

The full rollout in [ADR 0022](../adr/0022-ledger-workspace-design-system.md)
is in [PR #72](https://github.com/atlas700/goldenbase/pull/72). The
[foundation handoff](workspace-design-foundation.md) records the theme, shell,
and Products work that started the PR.

## Delivered

- The purchase register, stock balances, and supplier directory use the same
  shadcn/ui table components as Products. Mobile rows stack with their column
  labels, and desktop totals and weights are aligned for scanning.
- Purchase details, creation, editing, receiving, and delivery history use the
  shared record layout. Inventory adjustments, supplier details and statements,
  payment history, cash settlement, and rounding reductions use the same
  headings, rules, buttons, and field feedback.
- Overview, business settings, the public homepage, sign-in, staff access,
  onboarding, and recovery screens use the shared palette and spacing.
  Clerk's sign-in widget takes its visual tokens from GoldenBase.
- Shared UI now includes Alert, Skeleton, Textarea, and a Radix Alert Dialog
  for deactivation. The dialog keeps the original named submit button.
  Receipt, adjustment, purchase cancellation, and settlement forms keep their
  existing browser confirmations and submit handling.

Changed code is in the route views and their form components under `src/app`,
shared workspace and UI components under `src/components`, and the package
manifest and lockfile for Radix Alert Dialog.

## Review and verification

- Reviewed the full redesign against `origin/main`, including table semantics,
  amount formatting, links and anchors, form submitters, and the authorization,
  tenant data, and validated action boundaries called by each route. Fixed the
  recovery test that assumed the retry button occupied a fixed child position.
  No must-fix findings remained.
- Watched the purchase-register semantics test and the deactivation dialog
  trigger test fail against the old markup, then pass after implementation.
- Lint, typecheck, production build, and the unit suite passed. The suite ran
  903 tests successfully and skipped 272 opt-in database tests. The production
  dependency audit passed its high-severity gate and reported one existing
  moderate Next.js finding.
- Chrome passed 324 layout checks across 27 synthetic screens at 320, 390,
  and 1440 pixels, in both directions and themes. A hydrated 320px RTL check
  verified that Cancel leaves the form untouched and Confirm submits the
  original deactivation operation and supplier ID.
- Refreshed the local Graphify AST index and clusters for `src`. The bounded
  query located the shared table, back link, confirmation, and feedback callers.

The layout fixtures and screenshots are in
`artifacts/workspace-design-foundation/`. They mock data and the Clerk widget.
Pashto mode uses English fallback for untranslated labels. The local suite
provides no new hosted release evidence.

The next step is review and one merge of PR #72. This UI rollout adds no new
pilot capability or production acceptance.
