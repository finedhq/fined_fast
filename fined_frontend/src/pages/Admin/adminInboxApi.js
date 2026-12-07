// Admin calls for the Inbox: contact messages and feedback forms
// (backend routes/admin_inbox.py).
import { request } from "../../services/api";

export const getInbox = () => request("/admin/inbox");

// items: [{ kind: "contact" | "feedback", id }]; status and/or note (note: one item only)
export const updateInbox = (items, change) =>
  request("/admin/inbox/update", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: items.map(({ kind, id }) => ({ kind, id })), ...change }),
  });

export const getSender = (email) => request(`/admin/inbox/person?email=${encodeURIComponent(email)}`);
