"use client";

import { useState } from "react";
import { TransactionReview, type ReviewItem } from "./transaction-review";
import { signPreparedTransaction, submitSignedTransaction } from "./wallet";

const apiUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:3000";
type Action = "request-payment" | "approve-payment" | "execute-payment";
type Draft = { xdr: string; title: string; items: ReviewItem[] };

export function PaymentWorkflow({ account }: { account?: string }) {
  const [paymentId, setPaymentId] = useState("1"); const [notice, setNotice] = useState<string>(); const [draft, setDraft] = useState<Draft>();
  async function prepare(action: Action) {
    if (!account) return setNotice("Connect the required wallet first.");
    const payload = action === "request-payment" ? { action, allocationId: "1", recipient: "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF", amount: "100", referenceHex: "00".repeat(32) } : { action, paymentId };
    try { const response = await fetch(`${apiUrl}/v1/vault/transactions`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...payload, sourceAccount: account }) }); const body = await response.json(); if (!response.ok) throw new Error(body.error?.message ?? "The vault could not prepare this transaction."); const actionLabel = action === "request-payment" ? "Ask to make a payment" : action === "approve-payment" ? "Approve this payment" : "Send this payment"; const items: ReviewItem[] = [{ label: "Action", value: actionLabel }, { label: "Payment", value: action === "request-payment" ? "100 tokens to the permitted recipient" : `Payment #${paymentId}` }, { label: "Approval", value: action === "request-payment" ? "A different authorised person must approve before money can leave." : action === "approve-payment" ? "You are approving, not sending, money." : "This payment must already have independent approval." }, { label: "Network", value: "Stellar Testnet" }]; setDraft({ xdr: body.transactionXdr, title: actionLabel, items }); } catch (error) { setNotice(error instanceof Error ? error.message : "Transaction could not be prepared."); }
  }
  async function sign() { if (!draft || !account) return; const result = await submitSignedTransaction(await signPreparedTransaction(draft.xdr, account)); setNotice(`Transaction sent to Testnet. Proof: ${result.transactionHash}`); setDraft(undefined); }
  if (draft) return <TransactionReview title={draft.title} items={draft.items} onConfirm={sign} onCancel={() => setDraft(undefined)} />;
  return <section id="approvals" className="panel"><p className="kicker">INDEPENDENT CONTROL</p><h2>Payment workflow</h2><label>Payment ID<input value={paymentId} onChange={(event) => setPaymentId(event.target.value)} inputMode="numeric" /></label><div className="workflow-actions"><button type="button" onClick={() => prepare("request-payment")}>Review payment request</button><button type="button" onClick={() => prepare("approve-payment")}>Review approval</button><button type="button" onClick={() => prepare("execute-payment")}>Review payment</button></div>{notice && <p role="status">{notice}</p>}</section>;
}
