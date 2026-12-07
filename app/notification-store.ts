"use client";
export type NotificationType = "receipt" | "role" | "audit" | "reconciliation";
export type StellocNotification = { id: string; type: NotificationType; title: string; detail: string; href: string; createdAt: string; read: boolean };
export const NOTIFICATIONS_KEY = "stelloc-local-notifications-v1";
export function listNotifications(): StellocNotification[] {
  if (typeof window === "undefined") return [];
  try {
    const value: unknown = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((item): item is StellocNotification => !!item && typeof item === "object" && typeof item.id === "string") : [];
  } catch { return []; }
}
function store(items: StellocNotification[]) {
  try { localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(items.slice(0, 100))); window.dispatchEvent(new Event("stelloc-notifications-updated")); }
  catch { /* Users may block local browser storage. */ }
}
export function addNotification(input: Pick<StellocNotification, "type" | "title" | "detail" | "href">) {
  const item: StellocNotification = { ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString(), read: false };
  store([item, ...listNotifications()]);
}
export function setNotificationRead(id: string, read: boolean) { store(listNotifications().map((item) => item.id === id ? { ...item, read } : item)); }
export function markAllRead() { store(listNotifications().map((item) => ({ ...item, read: true }))); }
