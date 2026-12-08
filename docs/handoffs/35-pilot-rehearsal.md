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

On 8 December 2026 Kabul, the founder deferred paid production. Task 35's
free-plan scope is complete with the local and hosted synthetic rehearsals
above. Staging remains available for synthetic records.

One facilitator operated and observed the synthetic rehearsal. The private
support channel and its coverage, Pashto terminology review, and outgoing-stock
trial with a Helmand operator remain open. Production recovery, scheduling,
elapsed retention, B2 cap changes, and real-business consent and use still
require evidence. The scheduled staging backup on
[7 December](https://github.com/atlas700/goldenbase/actions/runs/47939740657)
started more than nine hours before the 8 December run above. Proving the
one-hour production recovery-point target still requires a scheduler trial.

When the founder resumes production work, confirm costs and enforceable
spending controls before provisioning. Paid purchases and business invitations
require separate approval. The [production proposal](#production-proposal)
records the candidate setup and the evidence to collect before launch. The
[build plan](../agent-sized-build-plan.md#current-gate-status) tracks the release gates.

## Production proposal

Use a separate Netlify site and Neon project from staging, with a production
Clerk instance on the founder's approved domain. Start with Netlify Personal
and Neon Launch in AWS Ohio, matching Netlify's default function region.
Measure the authenticated workflow over the operator's connection before
accepting the region. Store independent encrypted backups in a dedicated
private Backblaze B2 bucket in the founder's account. Verify and record the
account region and bucket privately before configuring backup writes.

- **Hosting and database.** Netlify Personal lists USD 9/month. Turn off auto
  recharge and verify the team's plan, credit pool, and pause behavior. At
  Neon's listed Launch rates, one compute capped at 0.25 CU and awake for all
  744 hours of a 31-day month costs about USD 19.72. With 1 GB each of database
  storage and history, the example totals about USD 29.27 with hosting.
  Recalculate with actual usage, restore compute, backup storage and egress,
  scheduling, and taxes before committing spend. Verify enforceable controls
  under the USD 60/month hosting and database ceiling. A Neon email threshold
  alone does not cap spend. [Netlify pricing](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/)
  [Function regions](https://docs.netlify.com/build/functions/configuration/#region)
  [Neon pricing](https://neon.com/pricing)
  [Neon spending limits](https://neon.com/blog/introducing-organization-spending-limits)
- **Authentication and domain.** Confirm DNS control and separately price the
  domain, invite-only Clerk access, and Afghan SMS. Configure the live instance
  with HTTPS, the exact application origin, and the required
  [organization settings](../deployment.md#onboarding-recovery-slugs).
  Verify that an authorized test account can sign in and create its first
  business, and that an uninvited account cannot sign up. Record and review
  anonymized Pilot A–C phone delivery and sign-in outcomes per
  [ADR 0002](../adr/0002-clerk-authentication.md) before approving pilot phone OTP.
  [Clerk pricing](https://clerk.com/pricing)
  [Restricting access](https://clerk.com/docs/guides/secure/restricting-access)
  [Production DNS](https://clerk.com/docs/guides/development/deployment/production)
- **Backup and recovery.** Use a separate migration owner, restricted runtime
  login, and backup-only login. Neon Launch has up to seven days of point-in-time
  history. Keep 30 days of independently restorable B2 archives. Run backups on a
  scheduler proven to produce a durable recovery point at least hourly. Start
  with a 30-minute schedule and alert when the last verified archive is
  45 minutes old. Confirm receipt in the founder's inbox for downtime, backup
  failure, staleness, and spending alert tests. The founder checks these emails
  promptly during business hours, acknowledges them, and directs service
  recovery or spending containment. Verify retention over time. Restore
  representative synthetic records into a separate target. Verify auth,
  permissions, stock, and supplier balances through the restored app, with at
  most one hour of data loss and four business hours to
  usable service. Reuse the [staging restore checks](../staging-setup.md#backups-and-a-restore-rehearsal)
  for archive verification and restricted grants.
  [Neon history window](https://neon.com/docs/postgres/backup-restore/history-window)
  [B2 spending controls](https://help.backblaze.com/hc/en-us/articles/217931138-How-to-use-B2-data-caps-alerts)

## Operator acceptance

Before the invitation, the founder confirms who monitors the private support
channel and when and verifies a test request and escalation. Use the
[founder-approved Pashto wording](../adr/0011-validate-purchase-receipt-terminology.md#amendment--pashto-wording-approval-8-december-2026)
when running through the workflow with the operator. Keep contact details and
review evidence in private pilot records.

For outgoing stock, trial a private dispatch tally against physical counts.
For each product and warehouse, start at a cutoff where the physical count
and app balance agree. At each subsequent cutoff, subtract all dispatches
since that starting point from the app balance, which already includes posted
receipts and approved corrections. For example, 4 kg in the app and 1 kg
dispatched imply 3 kg on hand. Keep that 1 kg in the tally at the next cutoff
even if nothing moves. Compare the expected result with the physical count.
If an investigation identifies a genuine loss or count error, the owner can
correct only the difference between expected and counted stock. Check the
source records to avoid including the same quantity in both the tally and a
correction. Record whether the operator can repeat the procedure and get founder
approval before relying on it with live stock.

After production acceptance, confirm consent and obtain invitation approval.
Use the [rehearsal runbook](../pilot-rehearsal.md) for onboarding and weekly
review. Pilot success requires one business to record all purchases and receipts
for four weeks and verify stock and supplier balances.
