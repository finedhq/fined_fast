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

// ── Day 19 · returns ────────────────────────────────────────────────
/** Steady yearly rate (%) from start to end over `years`. */
export const cagr = (start, end, years) => ((end / start) ** (1 / years) - 1) * 100;
/** Rule of 72: rough years to double at `rate` % a year. */
export const ruleOf72 = (rate) => 72 / rate;
/** Value after `months` of a SIP paid at the start of each month, monthly rate r. */
export const sipValue = (amount, months, r) => Array.from({ length: months }, (_, k) => amount * (1 + r) ** (months - k)).reduce((a, b) => a + b, 0);
/** XIRR (% a year) of a monthly SIP that ends at `end`, by bisection. */
export function sipXirr(amount, months, end) {
  let lo = -0.05;
  let hi = 0.1;
  for (let i = 0; i < 100; i += 1) {
    const mid = (lo + hi) / 2;
    if (sipValue(amount, months, mid) < end) lo = mid;
    else hi = mid;
  }
  return ((1 + lo) ** 12 - 1) * 100;
}
/** Real return (%) after inflation. */
export const realReturn = (nominal, inflation) => ((1 + nominal / 100) / (1 + inflation / 100) - 1) * 100;

// ── Day 20 · behaviour ──────────────────────────────────────────────
/** Value of `shares` at each price. */
export const holding = (shares, prices) => prices.map((p) => shares * p);
/** Which of the reader's rules cover an event. */
export const rulesFor = (picks, event) => picks.filter((p) => event.covers.includes(p));

// ── Day 21 · scams ──────────────────────────────────────────────────
/** Monthly % compounded to a yearly %. */
export const monthlyToYearly = (m, months = 12) => ((1 + m / 100) ** months - 1) * 100;

// ── Day 25 · orders and charges ─────────────────────────────────────
/** Buy `qty` from a queue [{price, qty}] (cheapest first) up to `limit`. */
export function fillOrder(queue, qty, limit = Infinity) {
  let left = qty;
  let cost = 0;
  for (const lv of queue) {
    if (lv.price > limit + 1e-9 || left <= 0) break;
    const take = Math.min(left, lv.qty);
    cost += take * lv.price;
    left -= take;
  }
  const filled = qty - left;
  return { filled, avg: filled ? cost / filled : 0 };
}

/** Delivery charges on one side of a trade (rates in %; fees in ₹). */
export function charges(amount, r, side = "buy") {
  const stt = (amount * r.stt) / 100;
  const exch = (amount * r.exchange) / 100;
  const sebi = (amount * r.sebi) / 100;
  const stamp = side === "buy" ? (amount * r.stamp) / 100 : 0;
  const dp = side === "sell" ? r.dp || 0 : 0;
  const gst = ((r.broker + exch + sebi) * r.gst) / 100;
  return { broker: r.broker, stt, exch: exch + sebi, stamp, dp, gst, total: r.broker + stt + exch + sebi + stamp + dp + gst };
}

// ── Day 26 · mixes ──────────────────────────────────────────────────
/** Total change (%) of a mix {id: share%} given each part's return (%). */
export const mixReturn = (mix, rets) => Object.entries(mix).reduce((s, [k, w]) => s + (w * (rets[k] ?? 0)) / 100, 0);
/** Sample equity share (%) from years to goal and nerves; a rule of thumb, not advice. */
export function sampleEquity(years, nerves, rule) {
  const base = rule.base[years] ?? 0;
  return Math.max(0, Math.min(rule.max, base + (rule.nerves[nerves] ?? 0)));
}

// ── Day 28 · tax (tax year 2026-27, new regime) ─────────────────────
export const SLABS = [0, 5, 10, 15, 20, 25, 30].map((rate, i) => ({ from: i * 400000, to: i === 6 ? Infinity : (i + 1) * 400000, rate }));
/** The rupees of `income` that sit on each slab, and the tax they pay. */
export const slabParts = (income) => SLABS.map((s) => {
  const amount = Math.max(0, Math.min(income, s.to) - s.from);
  return { ...s, amount, tax: (amount * s.rate) / 100 };
});
/** Salary tax: ₹75,000 standard deduction, slabs, rebate up to ₹12 lakh, 4% cess. */
export function salaryTax(pay) {
  const taxable = Math.max(0, pay - 75000);
  const slab = slabParts(taxable).reduce((t, p) => t + p.tax, 0);
  const rebate = taxable <= 1200000 ? Math.min(slab, 60000) : 0;
  return { taxable, slab, rebate, total: (slab - rebate) * 1.04 };
}
export const LTCG_LIMIT = 125000;
/** Equity gains tax before cess: 20% short-term, 12.5% above ₹1.25 lakh long-term. */
export const equityTax = (gain, months) => (months > 12 ? Math.max(0, gain - LTCG_LIMIT) * 0.125 : gain * 0.2);
/** Long-term sales split over two tax years: {id: "now" | "next"}. Gold has no limit. */
export function planTax(sales, when) {
  const years = ["now", "next"].map((y) => sales.filter((s) => s.equity && (when[s.id] || "now") === y).reduce((t, s) => t + s.gain, 0));
  const spill = years.reduce((t, g) => t + Math.max(0, g - LTCG_LIMIT), 0);
  const other = sales.filter((s) => !s.equity).reduce((t, s) => t + s.gain, 0);
  return { years, spill, tax: (spill + other) * 0.125 };
}

// ── Day 29 · the plan ───────────────────────────────────────────────
/** Whole months to get from `have` to `target` at `add` a month (null if never). */
export const monthsToFill = (target, have, add) => (add > 0 ? Math.ceil((target - have) / add) : null);
/** The reader's plan: half for needs, `share`% saved, the rest wants; the goal is funded first. */
export function moneyPlan({ income, share, cost, months }) {
  const save = (income * share) / 100;
  const needs = income / 2;
  const goal = Math.ceil(cost / months);
  const left = save - goal;
  const target = needs * 3;
  return { save, needs, wants: income - needs - save, goal, left, target, jarMonths: monthsToFill(target, 0, left) };
}
