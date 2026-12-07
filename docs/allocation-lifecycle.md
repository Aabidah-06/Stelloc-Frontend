# Allocation lifecycle frontend (issues #22–#26)

The task navigation in the application header provides overview, allocations, creation, payment requests, approvals, records and team without a sidebar. Funding lives at `/allocations/{id}/fund`; individual details live at `/allocations/{id}`. An owner wallet signs creation and funding separately.

## Guided creation

`app/allocation-form.tsx` saves an unsigned draft under `stelloc:allocation-draft:v1` in browser localStorage. The four steps collect a purpose label and ID, token/recipient allowlist, payment limit/independent approver/expiry and a final on-chain review. The backend's strict POST `/v1/vault/transactions` schema accepts `create-allocation` with `allocationId`, `owner`, `token`, `approver`, `allowedRecipients`, `perPaymentLimit` and `expiresAtLedger`. Purpose and funding source are local *labels only*, not on-chain spending restrictions.

Once an XDR is prepared the existing `TransactionReview` opens the wallet only after deliberate confirmation. Signed submissions return a transaction hash and pending/success/failed status. Submission is **not** proof of final settlement. No private key or organisation access code is saved.

## Real backend data and known API gaps

The current backend offers authenticated `GET /v1/audit/allocations/:allocationId` and `GET /v1/audit/payments/:paymentId` with `Authorization: Bearer ...` and `x-stelloc-organization-id`. Those endpoints return indexed events, not the current vault allocation state.

The portfolio requires a user to track allocation IDs explicitly. It fetches **real indexed events** from the backend, supports event-derived creation visibility and local-label filters, and does not fabricate treasury metrics. ID shortcuts and labels are local navigation metadata, never verification.

**Blocked acceptance criteria until backend read APIs exist:**
- #25 requires an authenticated portfolio collection endpoint exposing current protected totals, spendable balances, status, expiry, pending payments, exceptions, purpose and funding source.
- #26 requires an authenticated allocation-state endpoint with live token, balance, allowlist, cap, approver, expiry, source and a policy-evaluation/preflight mechanism. The frontend must not infer an allowed payment merely from audit events.
- Contract audit event topic attribution currently omits allocation IDs on approval and execution events; a full chronological allocation activity view requires backend joins to payment records.
- The purpose label cannot be described as a contract-enforced restriction under the current strict creation schema.

These issues should **not** be closed as complete until the backend contract and integration tests support them. No hard-coded sample financial numbers are displayed.

## Verification

Install dependencies with `npm ci`, run `npm run lint` and `npm run build`, and test the UI at 320px, 375px, 768px and 1280px. Run the wallet flow against Testnet with at least two distinct wallets. Verify unavailable, empty, loading and error states in the allocation portfolio and detail. Do not claim a complete responsive test merely because CSS media queries exist.
