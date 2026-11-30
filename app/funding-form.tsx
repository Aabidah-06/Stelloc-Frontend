"use client";

import { FormEvent, useState } from "react";

import { signPreparedTransaction } from "./wallet";

export function FundingForm({ account }: { account?: string }) {
  const [message, setMessage] = useState<string>();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const allocationId = String(data.get("allocationId"));
    const amount = String(data.get("amount"));
    if (!account) return setMessage("Connect the funding wallet first.");
    if (!/^\d+$/.test(allocationId) || !/^[1-9]\d*$/.test(amount)) return setMessage("Allocation ID and funding amount must be positive whole numbers.");
    try { setMessage("Preparing funding transaction…"); const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:3000"}/v1/vault/transactions`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "deposit", sourceAccount: account, allocationId, from: account, amount }) }); const body = await response.json(); if (!response.ok) throw new Error(body.error?.message ?? "Backend could not prepare funding."); await signPreparedTransaction(body.transactionXdr, account); setMessage("Signed successfully. Allocation balance updates after Testnet confirmation."); } catch (error) { setMessage(error instanceof Error ? error.message : "Funding failed."); }
  }
  return <form onSubmit={submit}><h3>Fund an allocation</h3><input name="allocationId" placeholder="Allocation ID" /><input name="amount" placeholder="Token amount" /><button className="secondary" type="submit">Prepare funding</button>{message && <p role="status">{message}</p>}</form>;
}
