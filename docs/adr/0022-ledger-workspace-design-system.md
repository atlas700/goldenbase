# ADR 0022 — Ledger workspace design system

- Status: Accepted
- Date: 7 December 2026
- Supersedes: [ADR 0020](0020-workspace-design-system.md)

## Context

GoldenBase users scan product records, deliveries, stock movements, and supplier
balances during the trading day. The founder approved a phased redesign using
shadcn/ui and references from [Notion's workspace navigation](https://www.notion.com/help/navigate-with-the-sidebar),
[Notion's table views](https://www.notion.com/help/tables), and
[Excalidraw](https://plus.excalidraw.com/).

## Decision

- Use GoldenBase's own warm paper and dark ink surfaces, restrained grain-gold
  actions, thin row dividers, and labelled status colors. Keep controls grouped
  near the records they act on.
- Render navigation at the leading edge, with grouped permission-filtered links
  and a mobile Sheet. Keep locale-specific direction, visible focus, 44px touch
  controls, and reduced-motion support.
- Use semantic tables for columnar records. Keep the same data and header
  associations when the rows stack on mobile. Use Noto Sans Arabic for RTL text.
- Adapt shadcn/ui components in the existing UI directory and map them to a single
  Tailwind token set for light and dark. Use native forms and existing Server
  Actions, Zod validation, authorization, and exact numeric formatting.
- Ship the foundation and Products first. Migrate purchases and receipts, then
  inventory, then suppliers and payments. Finish with Overview, settings, and
  public and sign-in screens. Review all slices together in the workspace
  redesign PR and merge them in one release.

## Consequences

Shared tokens and controls give existing screens the new baseline as their
route-level layouts await migration. Verify desktop and mobile, both directions
and themes, and the relevant empty, loading, error, and permission states.
Synthetic UI checks establish layout and interaction evidence. Authenticated
provider and database flows require their own verification under the build plan.
