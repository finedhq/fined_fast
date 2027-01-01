// Who has been messaged about buying the WinterArc certificate, ticked by hand
// on the Call list. Kept in this browser only (owner, 31 Dec 2026): one person
// sends the messages. Other browsers and teammates don't see these ticks.
// Only member ids and times are stored, no names or numbers.
const KEY = "fined_admin_cert_messaged";

// { [person id]: when it was ticked }
export function readMessaged() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}

// Returns the new ticks, or null if this browser wouldn't save them.
// Reads first, so ticks made in another tab aren't lost.
export function setMessaged(id, on) {
  const next = readMessaged();
  if (on) next[id] = new Date().toISOString();
  else delete next[id];
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
    return next;
  } catch {
    return null;
  }
}
