# Task 35 local pilot rehearsal handoff

8 December 2026 Kabul. At the owner's direction, closed tracking issues
[#64–#68](https://github.com/atlas700/goldenbase/issues/64) and continued with
local synthetic preparation. Hosted staging and real-business release still
require their respective evidence.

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

## Remaining readiness

The [main staging backup run](https://github.com/atlas700/goldenbase/actions/runs/47900629823)
ended with a startup failure before any jobs ran. Verified backup restore,
monitor freshness, provider quota or spending alert receipt, and an active
private support contact remain outstanding. Investigate the workflow startup
failure, rerun the backup on main, and confirm the hosted marker. Real-business
release also requires the production gates in the
[build plan](../agent-sized-build-plan.md#current-gate-status).
