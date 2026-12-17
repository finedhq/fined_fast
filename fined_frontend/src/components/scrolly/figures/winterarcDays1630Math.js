// Plain maths for the WinterArc Day 16 figures (no React), so every number
// a reader sees can be unit-tested (winterarcDays1630.test.js). Companies and
// numbers are made up unless a config says otherwise.

export { inr, fill } from "./winterarcDays567Math";
export { inrBig, pct } from "./winterarcDays815Math";

// ── Day 16 · one cup, one shop, one company ─────────────────────────
/** Where a cup's price goes: [{id, amount}] must add up to the price. */
export const cupTotal = (parts) => parts.reduce((s, p) => s + p.amount, 0);

/** One outlet for `days` days at `cups` a day. */
export function outletMonth({ price, profitPerCup, cups, days }) {
  const sold = cups * days;
  return { sold, revenue: sold * price, profit: sold * profitPerCup, costs: sold * (price - profitPerCup) };
}

/** The whole company for a year; `extraCost` is added cost per cup (rent shock). */
export function companyYear({ price, profitPerCup, cups, days, outlets, extraCost = 0 }) {
  const cupsYear = cups * days * 12 * outlets;
  const perCup = profitPerCup - extraCost;
  return { cups: cupsYear, revenue: cupsYear * price, profit: cupsYear * perCup, margin: (perCup / price) * 100 };
}

/** % change from a to b. */
export const change = (a, b) => ((b - a) / a) * 100;

/** Profit left for owners after interest, in a normal or bad year. */
export function afterInterest({ before, interest, badCut }, bad) {
  const b = bad ? before * (1 - badCut) : before;
  return { before: b, interest, left: b - interest };
}

/** How many of the reader's picks are on Arjun's list. */
export const matches = (picks, keep) => picks.filter((p) => keep.includes(p)).length;

// ── Day 17 · the three statements ───────────────────────────────────
/** Running total down a P&L: start, then each line taken away. */
export function pnlRun(revenue, lines) {
  const out = [];
  let left = revenue;
  for (const l of lines) {
    left -= l.amount;
    out.push({ ...l, left });
  }
  return out;
}

/** Owns, owes and the owners' equity that balances them. */
export function balance(items, { cash = 0, loan = 0 } = {}) {
  const owns = items.filter((i) => i.side === "owns").reduce((s, i) => s + i.amount, 0) + cash;
  const owes = items.filter((i) => i.side === "owes").reduce((s, i) => s + i.amount, 0) + loan;
  return { owns, owes, equity: owns - owes };
}

/** Cash at the end of the year from a start and pipe flows. */
export const tankEnd = (start, flows) => flows.reduce((s, f) => s + f, start);

// ── Day 18 · EPS and P/E ────────────────────────────────────────────
export const eps = (profit, shares) => profit / shares;
export const peRatio = (price, e) => price / e;
/** Yearly profit growth (%) needed for `years` so that `price` is P/E `target`. */
export function growthNeeded({ price, shares, profit, target, years }) {
  const needed = (price * shares) / target;
  return ((needed / profit) ** (1 / years) - 1) * 100;
}
