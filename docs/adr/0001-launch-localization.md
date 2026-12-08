# ADR 0001: Launch localization uses General Translation with Pashto

- **Date:** 2026-10-12
- **Status:** Accepted

## Context

The pilot must support right-to-left content before operational screens are built.
The founder selected General Translation for localization and selected Pashto as the
initial non-English locale. The original implementation used English fallback
until business wording was approved.

## Decision

- Use `gt-next` for application localization.
- Support `en-US` as the default locale and `ps-AF` as the initial launch locale.
- Persist the selected locale through GT's cookie-based request handling without
  locale-prefixed routes.
- Set the document `lang` and `dir` attributes from the active GT locale.
- Load the checked-in Pashto catalog through the local GT loader. Keep GT runtime
  translation and remote translation caching disabled. Use the approved wording
  in [ADR 0011](0011-validate-purchase-receipt-terminology.md).

## Consequences

- New app copy uses GT components or string functions, with a matching Pashto catalog
  entry. Sign-in widget copy uses Clerk localization. The standalone error page
  has local copy because the root providers may have failed.
- Adding another locale requires a dated decision record and validated terminology.

## Links

- [Product requirements](../product-requirements.md)
- [Task 05 build plan](../agent-sized-build-plan.md)
