# Pashto wording across GoldenBase

8 December 2026. The founder approved the glossary and directed translation
across the app. [ADR 0011](../adr/0011-validate-purchase-receipt-terminology.md#amendment--pashto-wording-approval-8-december-2026)
records the terms and the updated decision.

## Delivered

- The local catalog in `public/_gt/ps-AF.json` covers 612 extracted messages,
  including navigation, forms, statuses, errors, empty states, browser titles,
  and the public homepage. The root loader uses the checked-in file with GT's
  runtime and remote translation services disabled.
- The locale picker presents the Pashto autonym. The Clerk resource covers
  sign-in, verification, recovery, and other sign-in choices. The standalone
  root error and authentication rate-limit responses also support the saved
  Pashto locale.
- User-entered names and identifiers, brands, currency codes, and UTC retain
  their source values. Dynamic dates, quantities, and references keep their
  placeholders and direction.

## Review and verification

Reviewed the catalog loader, metadata, UI copy, dynamic interpolation, and
authorization and request-admission callers against the working diff from
`ac7fcc0`. The locale selects wording after the same security decisions.
The review and browser checks caught English in the language picker and
ambiguous receipt wording. Both were corrected. No blocking findings remain.

- GT generation initially rejected five dynamic templates. After wrapping
  their values in GT placeholders, generation passed. The locale catalog
  matches all 612 extracted keys and preserves typed interpolation objects.
  UTC was the only identical source entry.
- Focused regressions failed before the language-picker, root-error, and
  rate-limit wording fixes, then passed. Lint, type check, build, 905 unit
  tests, and 272 PostgreSQL integration tests passed. The production dependency
  audit passed its high-severity threshold and reported an existing moderate
  Next.js advisory.
- Two Playwright tests passed on a local production build with an isolated
  loopback database and development Clerk instance. The public test switched
  both ways and checked titles and sign-in copy. The authenticated test
  completed the purchase, partial receipt, and payment flow, then checked
  Pashto headings on seven workspace screens. The public sign-in case also
  passed twice after allowing for the observed Clerk widget loading time.
- Graphify refreshed local code and located the locale picker, layout
  metadata, and Clerk resource. Generated graph and test artifacts stay local.

Clerk recovery and alternative-factor strings were type-checked. Live Afghan
SMS delivery and production deployment were outside this browser run.

## Catalog maintenance

Run `npx --yes --package=gt@2.29.0 gt generate --omit-config-ids` to regenerate
the English source template and refresh the local catalog. Translate new keys
and keep every placeholder and structured interpolation object intact. Compare
the generated English template against the completed Pashto catalog before
committing the Pashto file. Test the browser with both locales.

The next pilot work is the private dispatch-tally and support acceptance
record in the [Task 35 handoff](35-pilot-rehearsal.md#operator-acceptance).
