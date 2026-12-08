# Task 35 synthetic pilot rehearsal handoff

8 December 2026 Kabul. At the owner's direction, closed tracking issues
[#64–#68](https://github.com/atlas700/goldenbase/issues/64) and continued with
local synthetic preparation.

## Delivered

The [runbook](../pilot-rehearsal.md) covers onboarding from a blank test account,
manual entry, purchase through reconciliation, first-line support, consent and
five measures, and the weekly review template. It uses the existing app flows
and a private worksheet. The build plan, documentation index, and staging
setup reflect the scope and remaining checks.

## Review and checks

Reviewed the runbook against the existing onboarding, catalogue, receiving,
inventory and supplier-payment flows. Checked the partial-receipt and payment
arithmetic against the Task 33 fixture, and checked that the example excludes
synthetic activity from real-pilot totals. No must-fix documentation findings
remained. The rehearsal uses no application, schema, configuration or package
changes.

All 272 integration tests passed after applying migrations to a disposable
loopback PostgreSQL database.
The local browser rehearsal started with a new Clerk development test account
and an empty database. It completed business creation, manual entry of the
unit, product, supplier and warehouse, a 4 kg partial receipt against a 10 kg
purchase, and a 25 AFN payment. Verified one receipt, one payment, and 4 kg
in stock both before and after payment. The supplier statement showed 40 AFN
before payment and 15 AFN afterward. The consent-aware weekly template was
checked against these synthetic outputs. Automated timing was excluded from
human pilot measures. The production-mode local build passed on retry and
reported the existing Next.js security advisory.

## Hosted rehearsal on 8 December 2026 Kabul

The [8 December scheduled backup on main](https://github.com/atlas700/goldenbase/actions/runs/48018117246)
verified its restore and updated the freshness marker. The monitor read UP,
the current marker returned `200` with `ok`, and hosted `/health` returned
`200`. A Neon email on 30 November confirmed delivery of an 80% compute quota
alert. The [restored-app CI run](https://github.com/atlas700/goldenbase/actions/runs/47903428525)
verified the isolated recovery workflow separately.

On Netlify staging, a new Clerk development account with zero organizations
created a synthetic business and saw zero opening stock and supplier balances.
The operator entered the unit, wheat product, supplier, and warehouse through
the app. The hosted purchase for 10 kg at 10 AFN/kg showed one 4 kg receipt and
40 AFN in supplier debt. After one 25 AFN cash payment, inventory still showed
4 kg and the supplier statement showed 15 AFN outstanding. The operator signed
out and left the labeled test records in synthetic staging. Exclude this run
and its timing from real-business counts and time-to-value.

The documentation review checked the hosted browser results against the runbook
and reconciled the build plan and staging guide with the dated backup and alert
evidence. Application checks were skipped for the documentation-only changes.

## Remaining readiness

One facilitator operated and observed the synthetic rehearsal. Confirm an active
private support channel and its coverage before inviting a real business. The
next milestone is production acceptance under the
[build plan](../agent-sized-build-plan.md#current-gate-status). Production recovery,
elapsed retention, B2 cap changes, and real-business consent and use still
require their own evidence.
