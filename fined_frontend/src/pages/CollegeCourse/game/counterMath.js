// Round 3, the student's own insurance counter: prices, people and sums.
// Same cover, odds and payment as rounds 1 and 2 (basic health cover, 1 slot in
// 100, four turns a year). Everything a year does comes from one seed, so the
// same year can be replayed with a different price or rule.
import { pays, rng, EVENTS } from "./wheelMath";

export const PAY = pays("hospital", ["basic"]); // what one hospital stay costs the counter
export const COST = 500; // running the counter, per person per year
export const ODDS = EVENTS.find((e) => e.id === "hospital").slots / 100; // per person, per turn
export const ILL_ODDS = 0.04; // 1 in 100 as for anyone, plus 3 in 100 from the old illness
export const BREAK_EVEN = ODDS * 4 * PAY + COST;

/* ---------- how often a pot falls short, worked out exactly ---------- */
function pmf(n, p, upTo) {
  const out = [(1 - p) ** n];
  for (let k = 1; k <= upTo; k += 1) out.push((out[k - 1] * (n - k + 1) * p) / (k * (1 - p)));
  return out;
}
/** groups: { n, price, odds } with odds = the stays the counter has to pay for. */
export const potOf = (groups) => groups.reduce((s, g) => s + g.n * (g.price - COST), 0);
export const canPay = (groups) => Math.floor(potOf(groups) / PAY);
export const normalStays = (groups) => groups.reduce((s, g) => s + g.n * 4 * g.odds, 0);
export function shortIn100(groups) {
  const cap = canPay(groups);
  let all = [1, ...Array(cap).fill(0)];
  for (const g of groups.filter((x) => x.n)) {
    const one = pmf(g.n * 4, g.odds, cap);
    all = all.map((_, k) => { let s = 0; for (let i = 0; i <= k; i += 1) s += all[i] * one[k - i]; return s; });
  }
  return Math.round((1 - all.reduce((s, x) => s + x, 0)) * 100);
}

/* ---------- year 1: set the price ---------- */
export const PRICES = [{ price: 6000, join: 90 }, { price: 7500, join: 75 }, { price: 9000, join: 52 }, { price: 11000, join: 28 }]
  .map((p) => { const g = [{ n: p.join, price: p.price, odds: ODDS }]; return { ...p, groups: g, pot: potOf(g), canPay: canPay(g), normal: normalStays(g), short: shortIn100(g) }; });
export const priceRow = (price) => PRICES.find((p) => p.price === price);

/** The 100 people who ask. Person 0 is Arjun: he joins only if he had health
 *  cover in round 1. Raising the price only ever makes people leave. */
export function joined(price, arjunIn) {
  const n = priceRow(price).join;
  const rest = Array.from({ length: 99 }, (_, i) => i + 1).sort((a, b) => ((a * 37) % 101) - ((b * 37) % 101));
  const order = arjunIn ? [0, ...rest] : [...rest, 0];
  const set = new Set(order.slice(0, n));
  return Array.from({ length: 100 }, (_, i) => set.has(i));
}
/** year1[turn] = people with a hospital stay that turn, joined or not. */
export function year1(seed) {
  const r = rng(seed);
  return Array.from({ length: 4 }, () => Array.from({ length: 100 }, (_, i) => (r() < ODDS ? i : -1)).filter((i) => i >= 0));
}
export function runYear1(seed, price, arjunIn) {
  const inn = joined(price, arjunIn);
  const turns = year1(seed).map((t) => t.filter((i) => inn[i]));
  const stays = turns.reduce((s, t) => s + t.length, 0);
  return { inn, turns, stays, left: priceRow(price).pot - stays * PAY };
}

/* ---------- year 2: alone, dearer, or one shared pot ---------- */
const alone = (price) => [{ n: priceRow(price).join, price, odds: ODDS }];
export const SHARED = [{ n: 7500, price: 7500, odds: ODDS }];
export const PLANS = [
  { id: "keep", name: "Stay alone at ₹7,500*", groups: alone(7500) },
  { id: "raise", name: "Stay alone, charge ₹9,000*", groups: alone(9000) },
  { id: "share", name: "Share one pot with 99 counters", groups: SHARED },
].map((p) => ({ ...p, people: p.groups[0].n, short: shortIn100(p.groups), normal: normalStays(p.groups), canPay: canPay(p.groups) }));

/** 100 counters with 75 people each. Counter 0 is the student's. */
export function runYear2(seed, plan) {
  const r = rng(seed + 2);
  const mine = plan === "raise" ? priceRow(9000) : priceRow(7500);
  const turns = Array.from({ length: 4 }, () => Array.from({ length: 100 }, (_, c) => {
    let k = 0;
    for (let i = 0; i < 75; i += 1) { const hit = r() < ODDS; if (hit && (c || i < mine.join)) k += 1; }
    return k;
  }));
  const pot = (c) => (c ? priceRow(7500).pot : mine.pot);
  const left = Array.from({ length: 100 }, (_, c) => pot(c) - turns.reduce((s, t) => s + t[c], 0) * PAY);
  const stays = turns.reduce((s, t) => s + t.reduce((a, b) => a + b, 0), 0);
  return { turns, left, stays, mine: left[0], others: left.slice(1).filter((v) => v < 0).length, together: left.reduce((a, b) => a + b, 0) };
}

/* ---------- year 3: the illness nobody mentioned ---------- */
export const ASKED = 10000;
export const HIDDEN = 500;
const USUAL = ASKED - HIDDEN;
const usual = (share) => Math.round(USUAL * share);
export const RULES = [
  { id: "same", name: "Change nothing", price: 7500, usual: usual(0.75), ill: 500, illPrice: 7500, waits: false },
  { id: "raise", name: "Charge everyone ₹9,500*", price: 9500, usual: usual(0.45), ill: 500, illPrice: 9500, waits: false },
  { id: "ask", name: "Ask health questions", price: 7500, usual: usual(0.75), ill: 100, illPrice: 26500, waits: false },
  { id: "wait", name: "Make old illnesses wait", price: 7500, usual: usual(0.75), ill: 500, illPrice: 7500, waits: true },
].map((x) => {
  const groups = [{ n: x.usual, price: x.price, odds: ODDS }, { n: x.ill, price: x.illPrice, odds: x.waits ? ODDS : ILL_ODDS }];
  // Hospital bills that no cover pays, among everyone who asked.
  const families = (USUAL - x.usual) * 4 * ODDS + (HIDDEN - x.ill) * 4 * ILL_ODDS + (x.waits ? x.ill * 4 * (ILL_ODDS - ODDS) : 0);
  return { ...x, groups, people: x.usual + x.ill, pot: potOf(groups), canPay: canPay(groups), normal: normalStays(groups), short: shortIn100(groups), families: Math.round(families) };
});
export const ruleOf = (id) => RULES.find((x) => x.id === id);
/** What each person's cover costs once the hidden illnesses are paid for. */
export const PER_HEAD = Math.round(ruleOf("same").normal * PAY / ruleOf("same").people + COST);

/** One year under a rule. The luck is drawn per person, so all four rules can
 *  be shown the same year. */
export function runYear3(seed, id, draw = 3) {
  const x = ruleOf(id);
  const r = rng(seed + draw);
  const turns = Array.from({ length: 4 }, () => {
    let u = 0;
    let old = 0;
    let n = 0;
    for (let i = 0; i < USUAL; i += 1) if (r() < ODDS && i < x.usual) u += 1;
    for (let i = 0; i < HIDDEN; i += 1) { const v = r(); if (i < x.ill) { if (v < ODDS) n += 1; else if (v < ILL_ODDS) old += 1; } }
    return { usual: u, ill: n + (x.waits ? 0 : old), unpaid: x.waits ? old : 0, paid: u + n + (x.waits ? 0 : old) };
  });
  const stays = turns.reduce((s, t) => s + t.paid, 0);
  return { turns, stays, left: x.pot - stays * PAY };
}

/* ---------- words for big amounts ---------- */
export function big(v) {
  const a = Math.abs(v);
  if (a >= 1e7) return `₹${(a / 1e7).toFixed(2).replace(/\.?0+$/, "")} crore`;
  if (a >= 1e5) return `₹${(a / 1e5).toFixed(2).replace(/\.?0+$/, "")} lakh`;
  return `₹${Math.round(a).toLocaleString("en-IN")}`;
}
/** 100 squares with `bad` of them marked, spread out. */
export const spread = (bad) => Array.from({ length: 100 }, (_, i) => (i * 37 + 11) % 100 < bad);
