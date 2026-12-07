"use client";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "./i18n";
import { Button, Field, Status } from "./ui";
import { TransactionReview, type ReviewItem } from "./transaction-review";
import { signPreparedTransaction, submitSignedTransaction } from "./wallet";

const apiUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:3000";
type Action = "request-payment" | "approve-payment" | "execute-payment";
type Draft = { xdr: string; title: string; items: ReviewItem[] };
export function PaymentWorkflow({ account, allocationId }: { account?: string; allocationId?: string }) {
  const { t } = useLocale();
  const [paymentId, setPaymentId] = useState("1");
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [referenceHex, setReferenceHex] = useState("");
  const [notice, setNotice] = useState<{ key: "requestNoWallet" | "requestInvalid" | "requestFail" | "requestSubmitted"; vars?: Record<string, string>; error: boolean }>();
  const [draft, setDraft] = useState<Draft>();
  const lastAction = useRef<Action | null>(null);
  const restoreFocus = useRef(false);
  useEffect(() => { if (!draft && restoreFocus.current && lastAction.current) { document.querySelector<HTMLButtonElement>('[data-review-action="' + lastAction.current + '"]')?.focus(); restoreFocus.current = false; } }, [draft]);
  const [preparing, setPreparing] = useState(false);
  async function prepare(action: Action) {
    lastAction.current = action;
    if (preparing) return;
    if (!account) return setNotice({ key: "requestNoWallet", error: true });
    if (action === "request-payment" && (!allocationId || !recipient.trim() || !Number.isFinite(Number(amount)) || Number(amount) <= 0 || !/^[a-fA-F0-9]{64}$/.test(referenceHex)))
      return setNotice({ key: "requestInvalid", error: true });
    const payload = action === "request-payment" ? { action, allocationId, recipient: recipient.trim(), amount, referenceHex } : { action, paymentId };
    setPreparing(true); setNotice(undefined);
    try {
      const response = await fetch(apiUrl + "/v1/vault/transactions", { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...payload, sourceAccount: account }) });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || typeof body.transactionXdr !== "string") throw new Error("prepare");
      const title = action === "request-payment" ? t("requestAction") : action === "approve-payment" ? t("approveAction") : t("executeAction");
      const approval = action === "request-payment" ? t("approvalRequest") : action === "approve-payment" ? t("approvalApprove") : t("approvalExecute");
      setDraft({ xdr: body.transactionXdr, title, items: [
        { label: t("fieldAction"), value: title },
        { label: t("fieldAllocation"), value: action === "request-payment" ? allocationId! : t("paymentRecorded") },
        { label: t("fieldPayment"), value: action === "request-payment" ? t("paymentDetails", { amount, recipient }) : t("paymentNumber", { id: paymentId }) },
        { label: t("fieldApproval"), value: approval }, { label: t("fieldNetwork"), value: t("reviewNetwork") },
      ] });
    } catch { setNotice({ key: "requestFail", error: true }); }
    finally { setPreparing(false); }
  }
  async function sign() {
    if (!draft || !account) return;
    const result = await submitSignedTransaction(await signPreparedTransaction(draft.xdr, account));
    setNotice({ key: "requestSubmitted", vars: { hash: result.transactionHash }, error: false });
    restoreFocus.current = true;
    setDraft(undefined);
  }
  if (draft) return <TransactionReview title={draft.title} items={draft.items} onConfirm={sign} onCancel={() => { restoreFocus.current = true; setDraft(undefined); }} />;
  return <section id="approvals" className="panel" aria-labelledby="payment-workflow-title">
    <p className="kicker">{t("requestEyebrow")}</p><h2 id="payment-workflow-title">{t("requestTitle")}</h2>
    <p className="form-help">{t("requestHelp")}</p>
    <Field label={t("fundingId")}><input value={allocationId ?? ""} readOnly inputMode="numeric" placeholder={t("fundingIdHint")} /></Field>
    <Field label={t("recipient")}><input value={recipient} onChange={(event) => setRecipient(event.target.value)} placeholder={t("recipientHint")} /></Field>
    <Field label={t("amount")}><input value={amount} type="number" min="1" step="any" onChange={(event) => setAmount(event.target.value)} inputMode="decimal" placeholder={t("amountHint")} /></Field>
    <Field label={t("reference")}><input value={referenceHex} onChange={(event) => setReferenceHex(event.target.value)} pattern="[a-fA-F0-9]{64}" maxLength={64} placeholder={t("referenceHint")} spellCheck={false} /></Field>
    <Field label={t("paymentId")}><input value={paymentId} onChange={(event) => setPaymentId(event.target.value)} inputMode="numeric" pattern="[0-9]+" /></Field>
    <div className="workflow-actions">
      <Button data-review-action="request-payment" onClick={() => prepare("request-payment")} disabled={preparing}>{t("requestButton")}</Button>
      <Button data-review-action="approve-payment" variant="secondary" onClick={() => prepare("approve-payment")} disabled={preparing}>{t("approveButton")}</Button>
      <Button data-review-action="execute-payment" variant="secondary" onClick={() => prepare("execute-payment")} disabled={preparing}>{t("executeButton")}</Button>
    </div>
    {notice && <Status error={notice.error}>{t(notice.key, notice.vars)}</Status>}
  </section>;
}
