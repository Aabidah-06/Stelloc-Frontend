"use client";

import { FormEvent, useState } from "react";

type AuditEvent = { id?: string; ledger?: number; transactionHash?: string; topic?: string[]; value?: unknown };
const apiUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:3000";

function plainError(status: number) {
  if (status === 401 || status === 403) return "Your connection code or organisation ID was not accepted. Check both and try again.";
  if (status === 404) return "We could not find that allocation. Check the allocation number and try again.";
  return "We could not get this record right now. Your money has not moved. Please try again.";
}

export function LiveAudit() {
  const [allocationId, setAllocationId] = useState("");
  const [token, setToken] = useState("");
  const [organizationId, setOrganizationId] = useState("");
  const [events, setEvents] = useState<AuditEvent[] | null>(null);
  const [message, setMessage] = useState("Enter an allocation number to see its real Testnet record.");
  const [loading, setLoading] = useState(false);

  async function load(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (!/^\d+$/.test(allocationId) || !token || !organizationId) {
      setMessage("Enter the allocation number, organisation ID, and connection code before looking up a record.");
      return;
    }
    setLoading(true);
    setMessage("Getting the latest record…");
    try {
      const response = await fetch(`${apiUrl}/v1/audit/allocations/${allocationId}`, {
        headers: { authorization: `Bearer ${token}`, "x-stelloc-organization-id": organizationId }, cache: "no-store",
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error?.message ?? plainError(response.status));
      const latestEvents = body.events ?? [];
      setEvents(latestEvents);
      setMessage(latestEvents.length ? "Live Testnet record loaded. Review the ledger details below." : "No records have been indexed for this allocation yet. Nothing needs fixing; check again after a payment is confirmed.");
    } catch (error) {
      setEvents(null);
      setMessage(error instanceof Error && error.message ? error.message : "We could not get this record right now. Your money has not moved. Please try again.");
    } finally { setLoading(false); }
  }

  return <section className="live-audit" aria-labelledby="records-title">
    <p className="kicker">LIVE PAYMENT RECORDS</p><h2 id="records-title">Look up the real record.</h2>
    <p>These are live Testnet records, not a demo. Your connection code stays only in this open page.</p>
    <form onSubmit={load} aria-describedby="audit-status"><label>Allocation number<input inputMode="numeric" value={allocationId} onChange={(event) => setAllocationId(event.target.value)} placeholder="Example: 1" required /></label><label>Organisation ID<input value={organizationId} onChange={(event) => setOrganizationId(event.target.value)} placeholder="Your organisation ID" required /></label><label>Organisation connection code<input type="password" autoComplete="off" value={token} onChange={(event) => setToken(event.target.value)} placeholder="Provided by your administrator" required /></label><button disabled={loading}>{loading ? "Checking record…" : "Show live record"}</button></form>
    <p id="audit-status" className="status-note" role="status" aria-live="polite">{message}</p>
    {!loading && events === null && message.includes("try again") && <button className="secondary" type="button" onClick={() => load()}>Try again</button>}
    {events?.map((item, index) => <article className="audit-event" key={item.id ?? index}><strong>Ledger {item.ledger ?? "Waiting for confirmation"}</strong><p>Transaction: <span>{item.transactionHash ?? "Waiting for confirmation"}</span></p></article>)}
  </section>;
}
