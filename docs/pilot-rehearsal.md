# Task 35 pilot rehearsal

Run this checklist with synthetic data on a disposable local workspace or on
the designated synthetic staging site after checking staging readiness. Start
with a test sign-in that has no organization, catalogue, or transaction history.
Use the app to enter the records. One person operates the workspace and one
person records timings and observations in a private worksheet. The operator
can fill both roles during an internal rehearsal.

## Onboarding and first workflow

1. Start timing when the test operator opens sign-in. Open the workspace and
   create a grain wholesale business. Use Asia/Kabul, AFN, and the operator's
   preferred language. Verify the owner sees the overview.
2. In catalogue settings add a fixed unit named kg with 1 kg per unit, if it is
   missing. Create a wheat product, a supplier, and a receiving warehouse. Verify
   that opening stock and supplier balances are zero. During a real pilot, agree
   any opening stock or liabilities with the owner before entering live records.
3. Create a purchase for **10 kg of wheat at 10 AFN/kg** and mark it ordered.
   Accept a delivery of **4 kg**. Confirm the purchase is partially received.
   Verify **4 kg** in inventory and **40 AFN** on the supplier statement.
4. Record a **25 AFN** supplier cash payment. Verify the remaining balance is
   **15 AFN** and stock is still **4 kg**. Stop timing once both figures agree.
   Record the elapsed minutes and mark the first workflow complete.

For initial manual entry, transcribe the unit and conversion, product name,
supplier name, warehouse name, and agreed quantities and prices from the
operator's approved list. Check for existing active records before creating
each one, and compare the saved names, kg conversion, currency and amount
against the list. Enter one purchase at a time and reconcile before moving
on. Keep original source documents in the business's private records.

## Support

For rehearsal, the facilitator is the first contact. The founder owns
operational escalation. Before inviting a real business, verify a private
support channel and tell the operator who monitors it and when.

- Record the failed step, time, impact and displayed reference, if available.
  Ask the operator what they expected and whether the action appeared to save.
- For sign-in or permission problems, check the intended business and ask its
  owner to verify access. For a failed save, reopen the purchase, receipt or
  statement and check whether it posted before retrying.
- For a duplicate or stock/balance discrepancy, pause the affected workflow.
  Reconcile the app records against the business's originals with the owner.
  Escalate suspected data loss or unauthorized access to the founder immediately.
  Share references through the private channel and keep credentials and raw
  transaction records out of support notes.
- Close the support item when the operator confirms resolution. Record the time
  to recovery and whether a product change is requested.

## Consent and measurement

Use a private worksheet with one row per observation. Record the environment
(synthetic or real), the Kabul timestamp, a private business alias, the event
type, and the minimum outcome or count. Keep participant names, contact
details, amounts, documents and screenshots out of this worksheet. Real pilot
measurement requires recorded consent. Keep consent and access details in the
founder's private records, and stop collecting observations after withdrawal.
Review aggregate counts weekly. At pilot closeout, retain the aggregate
decisions and remove identifiable observation rows once no longer needed for
support or reconciliation.

| Measure | Record and count |
| --- | --- |
| Time to first value | Minutes from first operator sign-in attempt to the reconciled stock and supplier balance in step 4. List incomplete attempts separately. |
| Weekly active organizations | Distinct consenting businesses with at least one posted receipt or supplier payment during the Monday–Sunday Kabul week. |
| Completed real transactions | Count distinct posted receipts and supplier payments by type for consenting businesses. Use private references to deduplicate retries and exclude synthetic observations. |
| Workflow failures | Count one unresolved or visibly failed attempt per business, step and incident. Record the category and whether the operator recovered. |
| Requested changes | Record a short anonymized need per business and week. Group duplicate requests for review and count businesses affected. |

## Weekly review template

- Week in Kabul and environment
- Active organizations and completed transaction counts by type
- First-value times and unfinished onboarding attempts
- Workflow failures by step and open support items
- Requested changes, businesses affected and agreed decisions
- For each follow-up, owner, due date and evidence to check

**Synthetic example.** A rehearsal opens sign-in at 09:00 and reconciles
at 09:12. Its worksheet shows 12 minutes to first value, one active test
business, one receipt, one payment, zero workflow failures and zero requested
changes. The real-pilot counts remain zero.
