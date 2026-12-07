# Workspace design foundation and Products

Phase 1 implements the shared theme, navigation, and Products redesign described
in [ADR 0022](../adr/0022-ledger-workspace-design-system.md).

## Delivered

- Paper and ink themes, grain-gold actions, Noto Sans Arabic for RTL, and shared
  styling for controls, panels, headings, and badges.
- Grouped permission-filtered navigation, a business switcher above the links,
  and a shadcn/ui Sheet that opens from the leading edge on phones.
- A Products catalogue with semantic column and row headers and stacked mobile
  rows. Details, add and edit forms, and empty, inactive, and read-only states
  use the new design.

The source changes are in the root styles and layout, the workspace shell and
navigation, the Products pages and form, and the affected shared UI components and
tests. The package manifest and lockfile add Radix Dialog for Sheet. The existing
confirmation control continues to submit the original named form action.

## Review and verification

- Reviewed the feature diff against `origin/main`, including the consumers of
  shared components, navigation role filtering, server page guards, and the
  product form/action contract. Found a CSS cascade issue with the RTL font
  selection and fixed it in the shared font variable. No other must-fix findings
  remained.
- Two focused tests failed first on the missing navigation groups and table
  semantics, then passed. The full suite passed with 904 tests and 272 opt-in
  integration tests skipped. Lint, typecheck, and the production build passed.
- The production dependency audit passed the high-severity threshold. npm
  reported one moderate Next.js finding and zero high or critical findings.
- Chrome passed 108 synthetic layout checks at 320, 390, and 1440 pixels
  across both directions and themes. Eight mobile drawer scenarios covered
  logical placement, focus trapping and return, Escape, backdrop, and selection.
  The fixture also checked desktop resize, theme persistence, a keyboard-opened
  RTL Select, and a named product submission against a mocked action.
- Checked representative text and focus contrast pairs in both themes.
  Local screenshots and the synthetic fixture are in
  `artifacts/workspace-design-foundation/`.
- Refreshed the local Graphify AST index and clusters for `src`. A bounded
  query located the new Sheet and Table entry points and the Products and
  navigation callers. CSS and the favicon are outside the supported AST scope.

## Evidence limits and next task

The Chrome fixture used synthetic business data and mocked authentication,
navigation, and writes. Pashto mode uses the existing English fallback for
untranslated labels. Authenticated Clerk and database workflows were outside
this verification run.

The next review slice is the purchase register, purchase detail and draft forms,
and receiving screens. Inventory and supplier payments follow separately.
