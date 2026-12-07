"use client";

import { useState } from "react";
import { ReceiptView, saveReceipt, type SavedReceipt } from "./receipts";
import type { SubmissionResult } from "./wallet";

export type ReviewItem = { label: string; value: string };
export function TransactionReview({ title, items, onConfirm, onCancel }: { title: string; items: ReviewItem[]; onConfirm(): Promise<SubmissionResult>; onCancel(): void }) {
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [receipt, setReceipt] = useState<SavedReceipt>();
  async function confirm() {
    if (!checked || busy) return;
    if (!navigator.onLine) return setError("You are offline. Your review is preserved; reconnect before signing. No transaction was submitted.");
    setBusy(true); setError(undefined);
    try {
      const result = await onConfirm();
      if (!result?.transactionHash) throw new Error("Submission returned no transaction hash. Check records before trying again.");
      setReceipt(saveReceipt(result, title));
    } catch (reason) {
      const msg = reason instanceof Error ? reason.message : "Signing or submission could not complete.";
      setError(/reject|cancel|declin/i.test(msg)
        ? "Wallet signing was cancelled. No signed transaction was submitted by this screen. Review and try again when ready."
        : `${msg} If the submission request reached the network, its outcome may be unknown. Check your wallet and audit history before retrying.`);
    } finally { setBusy(false); }
  }
  if (receipt) return <section className="transaction-review" aria-live="polite"><h2>Transaction receipt</h2><ReceiptView receipt={receipt} /><button type="button" onClick={onCancel}>Finish</button></section>;
  return <section className="transaction-review" role="dialog" aria-modal="true" aria-labelledby="review-title"><p className="kicker">SIMULATED BEFORE SIGNING</p><h2 id="review-title">{title}</h2>
    <p>The backend prepared and simulated this unsigned Testnet transaction. Review the operation, recipient, amount, approver and network. Your wallet has not opened yet.</p>
    <dl>{items.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
    <label className="confirm-check"><input type="checkbox" checked={checked} onChange={(event) => setChecked(event.target.checked)} /> I have checked these details and want to open my wallet.</label>
    <div className="review-actions"><button type="button" onClick={onCancel} disabled={busy}>Back to draft</button><button type="button" onClick={confirm} disabled={!checked || busy}>{busy ? "Waiting for wallet / submission…" : "Confirm and sign"}</button></div>
    {error && <p className="error-note" role="alert">{error}</p>}
  </section>;
}
