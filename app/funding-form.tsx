"use client";

import { FormEvent, useState } from "react";
import { TransactionReview } from "./transaction-review";
import { signPreparedTransaction, submitSignedTransaction } from "./wallet";

const apiUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:3000";
export function FundingForm({ account, allocationId }: { account?: string; allocationId?: string }) {
  const [draft, setDraft] = useState<{ xdr: string; items: { label: string; value: string }[] }>();
  const [message, setMessage] = useState<string>();
  const [preparing, setPreparing] = useState(false);
  async function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const selectedAllocationId = String(data.get("allocationId")); const amount = String(data.get("amount"));
    if (!account) return setMessage("Connect the funding wallet first. No transaction was submitted.");
    if (!navigator.onLine) return setMessage("You are offline. Your funding details are preserved; reconnect to continue.");
    setPreparing(true); setMessage(undefined);
    try {
      const response = await fetch(`${apiUrl}/v1/vault/transactions`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "deposit", sourceAccount: account, allocationId: selectedAllocationId, from: account, amount }) });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error?.message ?? "The backend could not simulate this funding.");
      if (typeof body.transactionXdr !== "string" || !body.transactionXdr) throw new Error("The backend returned no transaction to review.");
      setDraft({ xdr: body.transactionXdr, items: [{ label: "Action", value: "Add money to a protected fund" }, { label: "Allocation", value: selectedAllocationId }, { label: "Amount", value: amount }, { label: "From", value: account }, { label: "Network", value: "Stellar Testnet (practice only)" }] });
    } catch (error) { setMessage(`${error instanceof Error ? error.message : "Could not prepare funding."} No transaction was signed or submitted by this step.`); }
    finally { setPreparing(false); }
  }
  async function sign() {
    if (!draft || !account) throw new Error("The draft or connected wallet is missing.");
    return submitSignedTransaction(await signPreparedTransaction(draft.xdr, account));
  }
  return <div>
    <form onSubmit={prepare} hidden={!!draft}><h3>Fund an allocation</h3><p className="form-help">Adding money does not change the fund’s purpose or payment rules.</p>
      <label>Allocation ID<input name="allocationId" key={allocationId ?? "manual"} defaultValue={allocationId} inputMode="numeric" pattern="[0-9]+" placeholder="Create an allocation first, or enter its ID" required /></label>
      <label>Token amount<input name="amount" type="number" min="1" step="1" inputMode="numeric" placeholder="Example: 500" required /></label>
      <button type="submit" disabled={preparing}>{preparing ? "Simulating…" : "Review funding"}</button>{message && <p className="status-note" role="status">{message}</p>}
    </form>
    {draft && <TransactionReview title="Add money to this fund" items={draft.items} onConfirm={sign} onCancel={() => setDraft(undefined)} />}
  </div>;
}
