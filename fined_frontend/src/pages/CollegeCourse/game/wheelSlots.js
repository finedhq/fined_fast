// Which event sits on each of the 100 slots, and how far to turn to reach it.
// Slots sit in runs, so the wheel has about 20 big wedges. Each event still
// covers exactly its real share of the circle.
export const COLORS = { none: "#8b7bb8", doctor: "#14b8a6", phone: "#38bdf8", repair: "#fb923c", theft: "#171321", hospital: "#ef4444" };

export const RUNS = [["none", 7], ["doctor", 4], ["none", 7], ["phone", 4], ["none", 7], ["theft", 1], ["none", 7], ["doctor", 4], ["none", 7], ["repair", 3], ["none", 6], ["doctor", 4], ["none", 7], ["hospital", 1], ["none", 7], ["phone", 4], ["none", 7], ["doctor", 4], ["none", 6], ["repair", 3]];
export const SLOTS = RUNS.flatMap(([e, n]) => Array(n).fill(e));

/** The angle that brings one of this event's slots under the pointer. */
export function angleFor(eventId, q) {
  const all = SLOTS.map((e, i) => (e === eventId ? i : -1)).filter((i) => i >= 0);
  const slot = all[(q * 7) % all.length];
  return 360 - (slot * 3.6 + 1.8);
}
