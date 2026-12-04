"use client";

import { FormEvent, useState } from "react";

type AuditEvent = { id?: string; ledger?: number; transactionHash?: string; topic?: string[]; value?: unknown };
const apiUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:3000";

export function LiveAudit() {
  const [allocationId, setAllocationId] = useState("");
  const [token, setToken] = useState("");
  const [organizationId, setOrganizationId] = useState("");
  const [events, setEvents] = useState<AuditEvent[] | null>(null);
  const [message, setMessage] = useState("Enter an allocation number to see its real Testnet record.");
  async function load(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^\d+$/.test(allocationId) || !token || !organizationId) return setMessage("Enter the allocation number, organisation ID, and your connection code.");
    setMessage("Getting the latest record…");
    try {
      const response = await fetch(`${apiUrl}/v1/audit/allocations/${allocationId}`, { headers: { authorization: `Bearer ${token}`, "x-stelloc-organization-id": organizationId }, cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error?.message ?? "We could not get this record.");
      setEvents(body.events ?? []); setMessage(body.events?.length ? "Live Testnet record loaded." : "No records have been indexed for this allocation yet.");
    } catch (error) { setEvents(null); setMessage(error instanceof Error ? error.message : "We could not get this record."); }
  }
  return <section className="live-audit" aria-labelledby="records-title"><p className="kicker">LIVE PAYMENT RECORDS</p><h2 id="records-title">Look up the real record.</h2><p>These are live backend records, not a demo. Your connection code stays only in this open page.</p><form onSubmit={load}><label>Allocation number<input inputMode="numeric" value={allocationId} onChange={(event) => setAllocationId(event.target.value)} placeholder="Example: 1" /></label><label>Organisation ID<input value={organizationId} onChange={(event) => setOrganizationId(event.target.value)} placeholder="Your organisation ID" /></label><label>Organisation connection code<input type="password" autoComplete="off" value={token} onChange={(event) => setToken(event.target.value)} placeholder="Provided by your administrator" /></label><button>Show live record</button></form><p role="status">{message}</p>{events?.map((item, index) => <article key={item.id ?? index}><strong>Ledger {item.ledger ?? "—"}</strong><p>Transaction: {item.transactionHash ?? "Waiting for confirmation"}</p></article>)}</section>;
}
