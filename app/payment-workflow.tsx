"use client";

import { useState } from "react";

import { signPreparedTransaction } from "./wallet";

const apiUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:3000";
const explanations: Record<string, string> = {
  RECIPIENT_NOT_ALLOWED: "This recipient is not permitted by the allocation policy.",
  PAYMENT_LIMIT_EXCEEDED: "The requested amount exceeds this allocation's per-payment limit.",
  INSUFFICIENT_ALLOCATION_BALANCE: "This allocation lacks sufficient funds; organisation total is not spendable here.",
  ALLOCATION_EXPIRED: "This allocation has expired and cannot make a payment.",
  PAYMENT_NOT_APPROVED: "An independent approver must approve this exact payment before settlement.",
  UNAUTHORIZED_APPROVER: "Your organisation role does not authorise this approval.",
};

async function prepareAndSign(account: string | undefined, payload: Record<string, unknown>) {
  if (!account) throw new Error("Connect the required wallet first.");
  const response = await fetch(`${apiUrl}/v1/vault/transactions`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...payload, sourceAccount: account }) });
  const body = await response.json();
  if (!response.ok) throw new Error(explanations[body.error?.code] ?? body.error?.message ?? "The vault rejected this transaction.");
  await signPreparedTransaction(body.transactionXdr, account);
}

export function PaymentWorkflow({ account }: { account?: string }) {
  const [paymentId, setPaymentId] = useState("1");
  const [notice, setNotice] = useState<string>();
  const [receipt, setReceipt] = useState<string>();
  async function run(action: "request-payment" | "approve-payment" | "execute-payment") {
    setNotice(undefined); setReceipt(undefined);
    try {
      if (action === "request-payment") await prepareAndSign(account, { action, allocationId: "1", recipient: "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF", amount: "100", referenceHex: "00".repeat(32) });
      else await prepareAndSign(account, { action, paymentId });
      setNotice(action === "request-payment" ? "Payment request signed and awaiting independent approval." : action === "approve-payment" ? "Approval signed for this exact payment." : "Settlement signed and submitted for Testnet confirmation.");
      if (action === "execute-payment") setReceipt(`Receipt pending: payment ${paymentId} · Testnet transaction evidence will appear in the audit trail.`);
    } catch (error) { setNotice(error instanceof Error ? error.message : "Transaction could not be completed."); }
  }
  return <section id="approvals" className="panel"><div className="section-heading"><div><p className="eyebrow">Independent control</p><h2>Payment workflow</h2></div></div><label>Payment ID<input value={paymentId} onChange={(event) => setPaymentId(event.target.value)} inputMode="numeric" /></label><div className="workflow-actions"><button className="secondary" onClick={() => run("request-payment")}>Request payment</button><button className="secondary" onClick={() => run("approve-payment")}>Approve request</button><button className="wallet" onClick={() => run("execute-payment")}>Execute payment</button></div>{notice && <p role="status">{notice}</p>}{receipt && <p className="hint">{receipt}</p>}</section>;
}
