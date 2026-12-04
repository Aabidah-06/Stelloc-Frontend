"use client";

import { useState } from "react";

export type ReviewItem = { label: string; value: string };
export function TransactionReview({ title, items, onConfirm, onCancel }: { title: string; items: ReviewItem[]; onConfirm(): Promise<void>; onCancel(): void }) {
  const [checked, setChecked] = useState(false); const [busy, setBusy] = useState(false); const [error, setError] = useState<string>();
  async function confirm() { setBusy(true); setError(undefined); try { await onConfirm(); } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not open your wallet."); } finally { setBusy(false); } }
  return <section className="transaction-review" role="dialog" aria-modal="true" aria-labelledby="review-title"><p className="kicker">CHECK BEFORE YOU SIGN</p><h2 id="review-title">{title}</h2><p>Your wallet has not been opened yet. Read these details carefully.</p><dl>{items.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl><label className="confirm-check"><input type="checkbox" checked={checked} onChange={(event) => setChecked(event.target.checked)} /> I have checked these details and want to open my wallet.</label><div className="review-actions"><button type="button" onClick={onCancel} disabled={busy}>Go back</button><button type="button" onClick={confirm} disabled={!checked || busy}>{busy ? "Opening wallet…" : "Confirm and sign"}</button></div>{error && <p role="alert">{error}</p>}</section>;
}
