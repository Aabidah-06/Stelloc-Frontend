"use client";
import { useEffect, useState } from "react";
import { listNotifications, markAllRead, setNotificationRead, type StellocNotification } from "./notification-store";
import { getReceipts } from "./receipts";
export function NotificationCenter() {
  const [items, setItems] = useState<StellocNotification[]>([]);
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const init = () => { setEnabled(localStorage.getItem("stelloc-in-app-opt-in-v1") === "yes"); setItems(listNotifications()); setReady(true); };
    const sync = () => setItems(listNotifications());
    init(); window.addEventListener("stelloc-notifications-updated", sync);
    return () => window.removeEventListener("stelloc-notifications-updated", sync);
  }, []);
  const unread = items.filter((item) => !item.read).length;
  function optIn(checked: boolean) {
    setEnabled(checked);
    try { localStorage.setItem("stelloc-in-app-opt-in-v1", checked ? "yes" : "no"); } catch { /* Local privacy setting applies to this visit. */ }
  }
  return <section className="notifications" id="notifications" aria-labelledby="notifications-title">
    <p className="kicker">ACTIVITY AND ALERTS</p><h2 id="notifications-title">Notification centre {enabled && unread ? <small>({unread} unread)</small> : null}</h2>
    <p>This browser-only inbox can show transaction receipts and organisation changes made here. It does not deliver server-side pending-approval, rejection, expiry or reconciliation alerts; those require an authenticated backend notification feed.</p>
    <div className="filter-panel">
      <label className="confirm-check"><input type="checkbox" checked={enabled} onChange={(e) => optIn(e.target.checked)} /> Enable in-app notifications on this browser</label>
      <p>Emails and SMS are not available until a verified opt-in delivery service is implemented. Nothing is sent to either channel.</p>
      {ready && enabled && <><div className="review-actions"><button className="secondary" type="button" disabled={!unread} onClick={markAllRead}>Mark all read</button><a href="#receipts">See transaction receipts ({getReceipts().length})</a></div>
      {items.length ? <ul className="notification-list">{items.map((item) => <li key={item.id} className={item.read ? "read" : "unread"}>
        <strong>{item.title}</strong><span> · {new Date(item.createdAt).toLocaleString()}</span><p>{item.detail}</p>
        <div className="review-actions"><a href={item.href} onClick={() => setNotificationRead(item.id, true)}>View related workspace</a><button type="button" className="secondary" onClick={() => setNotificationRead(item.id, !item.read)}>{item.read ? "Mark unread" : "Mark read"}</button></div>
      </li>)}</ul> : <p className="status-note">No local notifications yet.</p>}</>}
      {!enabled && <p className="status-note">In-app notifications are off. No notification prompts will appear.</p>}
    </div>
  </section>;
}
