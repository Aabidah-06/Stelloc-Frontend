"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocale } from "./i18n";
import { Button, Field, Status } from "./ui";
import { TransactionReview } from "./transaction-review";
import { signPreparedTransaction, submitSignedTransaction } from "./wallet";

const apiUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:3000";
type Draft = { xdr: string; allocationId: string; items: { label: string; value: string }[] };
type StatusKey = "allocateNoWallet" | "allocateNoRecipients" | "allocatePrepareFail" | "allocateSubmitted";
export function AllocationForm({ account, onCreated }: { account?: string; onCreated?(allocationId: string): void }) {
  const { t } = useLocale();
  const [draft, setDraft] = useState<Draft>();
  const reviewButton = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  useEffect(() => { if (!draft && restoreFocus.current) { reviewButton.current?.focus(); restoreFocus.current = false; } }, [draft]);
  const [notice, setNotice] = useState<{ key: StatusKey; vars?: Record<string, string>; error: boolean }>();
  const [preparing, setPreparing] = useState(false);
  function fail(key: StatusKey) { setNotice({ key, error: true }); }
  async function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (preparing) return;
    const data = new FormData(event.currentTarget);
    if (!account) return fail("allocateNoWallet");
    const allocationId = String(data.get("allocationId") ?? "").trim();
    const approver = String(data.get("approver") ?? "").trim();
    const token = String(data.get("token") ?? "").trim();
    const recipients = String(data.get("recipients") ?? "").split(",").map((item) => item.trim()).filter(Boolean);
    if (!recipients.length) return fail("allocateNoRecipients");
    setPreparing(true); setNotice(undefined);
    try {
      const response = await fetch(apiUrl + "/v1/vault/transactions", { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "create-allocation", sourceAccount: account, allocationId, owner: account, approver, token,
          perPaymentLimit: String(data.get("limit")), expiresAtLedger: Number(data.get("expiry")), allowedRecipients: recipients }) });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || typeof body.transactionXdr !== "string") throw new Error("prepare");
      setDraft({ allocationId, xdr: body.transactionXdr, items: [
        { label: t("fieldAction"), value: t("allocAction") }, { label: t("fieldAllocation"), value: allocationId },
        { label: t("fieldPurpose"), value: String(data.get("name")) }, { label: t("fieldLimit"), value: String(data.get("limit")) },
        { label: t("fieldApprover"), value: approver }, { label: t("fieldRecipients"), value: recipients.join(", ") },
        { label: t("fieldNetwork"), value: t("reviewNetwork") },
      ] });
    } catch { fail("allocatePrepareFail"); }
    finally { setPreparing(false); }
  }
  async function sign() {
    if (!draft || !account) return;
    const result = await submitSignedTransaction(await signPreparedTransaction(draft.xdr, account));
    onCreated?.(draft.allocationId);
    setNotice({ key: "allocateSubmitted", vars: { hash: result.transactionHash }, error: false });
    restoreFocus.current = true;
    setDraft(undefined);
  }
  if (draft) return <TransactionReview title={t("allocateReview")} items={draft.items} onConfirm={sign} onCancel={() => { restoreFocus.current = true; setDraft(undefined); }} />;
  return <form onSubmit={prepare} aria-label={t("allocateTitle")}>
    <h3>{t("allocateTitle")}</h3><p className="form-help">{t("allocateHelp")}</p>
    <Field label={t("allocateId")}><input name="allocationId" inputMode="numeric" pattern="[0-9]+" placeholder={t("allocateIdHint")} required /></Field>
    <Field label={t("allocateName")}><input name="name" placeholder={t("allocateNameHint")} required /></Field>
    <Field label={t("allocateToken")}><input name="token" placeholder={t("allocateTokenHint")} required spellCheck={false} /></Field>
    <Field label={t("allocateApprover")}><input name="approver" placeholder={t("allocateApproverHint")} required spellCheck={false} /></Field>
    <Field label={t("allocateRecipients")}><input name="recipients" placeholder={t("allocateRecipientsHint")} required spellCheck={false} /></Field>
    <Field label={t("allocateLimit")}><input name="limit" type="number" min="1" step="any" inputMode="decimal" placeholder={t("allocateLimitHint")} required /></Field>
    <Field label={t("allocateExpiry")}><input name="expiry" type="number" min="1" step="1" inputMode="numeric" placeholder={t("allocateExpiryHint")} required /></Field>
    <Button ref={reviewButton} type="submit" disabled={preparing} aria-busy={preparing}>{preparing ? t("allocatePreparing") : t("allocatePrepare")}</Button>
    {notice && <Status error={notice.error}>{t(notice.key, notice.vars)}</Status>}
  </form>;
}
