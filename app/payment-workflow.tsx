"use client";

import { useState } from "react";
import { TransactionReview, type ReviewItem } from "./transaction-review";
import { signPreparedTransaction, submitSignedTransaction } from "./wallet";

const apiUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:3000";
type Action = "request-payment" | "approve-payment" | "execute-payment";
type Draft = { xdr: string; title: string; items: ReviewItem[] };
export function PaymentWorkflow({ account, allocationId }: { account?: string; allocationId?: string }) {
  const [paymentId, setPaymentId] = useState("1"); const [recipient, setRecipient] = useState(""); const [amount, setAmount] = useState(""); const [referenceHex, setReferenceHex] = useState("");
  const [notice, setNotice] = useState<string>(); const [draft, setDraft] = useState<Draft>(); const [preparing, setPreparing] = useState(false);
  async function prepare(action: Action) {
    if (!account) return setNotice("Connect the required wallet first. No transaction has been submitted.");
    if (!navigator.onLine) return setNotice("You are offline. These payment details remain intact; reconnect before preparing.");
    if (action === "request-payment" && (!allocationId || !recipient || !/^[1-9]\d*$/.test(amount) || !/^[a-fA-F0-9]{64}$/.test(referenceHex))) return setNotice("Enter the allocation, permitted recipient, positive whole-token amount, and a 64-character reference before reviewing this request.");
    if (action !== "request-payment" && !/^\d+$/.test(paymentId)) return setNotice("Enter a numeric payment ID.");
    const payload = action === "request-payment" ? { action, allocationId, recipient, amount, referenceHex } : { action, paymentId };
    setPreparing(true); setNotice(undefined);
    try {
      const response = await fetch(`${apiUrl}/v1/vault/transactions`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...payload, sourceAccount: account }) });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error?.message ?? "The backend could not simulate this transaction.");
      if (typeof body.transactionXdr !== "string" || !body.transactionXdr) throw new Error("The backend returned no transaction to review.");
      const actionLabel = action === "request-payment" ? "Ask to make a payment" : action === "approve-payment" ? "Approve this payment" : "Send this payment";
      const items: ReviewItem[] = [
        { label: "Action", value: actionLabel }, { label: "Allocation", value: action === "request-payment" ? allocationId! : "Associated with payment record" },
        { label: "Payment", value: action === "request-payment" ? `${amount} tokens to ${recipient}` : `Payment #${paymentId}` },
        { label: "Approver", value: action === "approve-payment" ? account : "Must be independent of the requester" },
        { label: "Effect", value: action === "execute-payment" ? "Submits an already-approved payment for settlement" : action === "approve-payment" ? "Approves, but does not itself settle" : "Creates a request; funds are not sent" },
        { label: "Network", value: "Stellar Testnet (practice only)" }
      ];
      setDraft({ xdr: body.transactionXdr, title: actionLabel, items });
    } catch (error) { setNotice(`${error instanceof Error ? error.message : "Could not prepare payment."} No transaction was signed or submitted by this step.`); }
    finally { setPreparing(false); }
  }
  async function sign() {
    if (!draft || !account) throw new Error("The draft or connected wallet is missing.");
    return submitSignedTransaction(await signPreparedTransaction(draft.xdr, account));
  }
  return <section id="approvals" className="panel">
    <div hidden={!!draft}><p className="kicker">INDEPENDENT CONTROL</p><h2>Payment workflow</h2><p className="form-help">Request a payment first. After Testnet confirms it, enter its payment number before approving or sending it.</p>
      <label>Allocation ID<input value={allocationId ?? ""} readOnly inputMode="numeric" placeholder="Create an allocation first" /></label>
      <label>Permitted recipient<input value={recipient} onChange={(event) => setRecipient(event.target.value)} placeholder="Recipient Stellar wallet address" /></label>
      <label>Amount (whole tokens)<input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="numeric" placeholder="Example: 100" /></label>
      <label>Payment reference (64 hexadecimal characters)<input value={referenceHex} onChange={(event) => setReferenceHex(event.target.value)} placeholder="Your receipt reference" /></label>
      <label>Payment ID<input value={paymentId} onChange={(event) => setPaymentId(event.target.value)} inputMode="numeric" /></label>
      <div className="workflow-actions"><button disabled={preparing} type="button" onClick={() => prepare("request-payment")}>Review payment request</button><button disabled={preparing} type="button" onClick={() => prepare("approve-payment")}>Review approval</button><button disabled={preparing} type="button" onClick={() => prepare("execute-payment")}>Review payment</button></div>
      {preparing && <p role="status">Simulating the transaction…</p>}{notice && <p role="status">{notice}</p>}
    </div>
    {draft && <TransactionReview title={draft.title} items={draft.items} onConfirm={sign} onCancel={() => setDraft(undefined)} />}
  </section>;
}
