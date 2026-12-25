// Every number the WinterArc Day 16 v2 figures show, checked against the
// maths (and the questions that quote them). Fixtures are the day JSON files.
import { describe, expect, it } from "vitest";
import { afterInterest, change, companyYear, cupTotal, matches, outletMonth } from "./winterarcDays1630Math";
import { FIGURES } from "./registry";
import { ARC_CHAPTERS, arcCard } from "../arc";

const days = Object.fromEntries(
  Object.entries(import.meta.glob("../../../../../fined_backend/tests/course_safety/fixtures/winterarc_day*_v2_cards.json", { eager: true, import: "default" }))
    .map(([path, d]) => [Number(path.match(/day(\d+)_v2/)[1]), d])
    .filter(([n]) => n === 16),
);

describe("Day 16 · cards and figures agree", () => {
  it("every chapter uses a registered figure with the right number of steps", () => {
    for (const d of Object.values(days)) {
      for (const c of d.cards.filter((x) => x.card_type === "narrative")) {
        expect(`${c.slug}:${FIGURES[c.card_data.figure.kind]?.steps}`).toBe(`${c.slug}:${c.card_data.steps.length}`);
      }
    }
  });
  it("each day's Arc card chapter slugs exist in its cards", () => {
    for (const d of Object.values(days)) {
      const done = d.cards.find((c) => c.card_type === "completion");
      const kind = done.card_data.arc?.kind;
      const slugs = new Set(d.cards.map((c) => c.slug));
      Object.values(ARC_CHAPTERS[kind] || {}).forEach((s) => expect(`${kind}:${s}:${slugs.has(s)}`).toBe(`${kind}:${s}:true`));
      expect(arcCard(done, { steps: {}, hero: {} })?.stats?.length).toBe(3);
    }
  });
});

describe("Day 16 v2 · Kulhad's business", async () => {
  const { WA16V2_CH1_CUP: C, WA16V2_CH2_MOAT: M, WA16V2_CH3_DEBT: D } = await import("./winterarcDay16v2Figures");
  it("the cup's parts add to ₹20 with ₹2 profit, in ₹2 coins", () => {
    expect(cupTotal(C.parts)).toBe(C.price);
    expect(C.parts.find((p) => p.id === "profit").amount).toBe(2);
    C.parts.forEach((p) => expect(p.amount % 2).toBe(0));
  });
  it("one outlet: 9,000 cups, ₹1.8 lakh revenue, ₹18,000 profit", () => {
    expect(outletMonth({ price: 20, profitPerCup: 2, cups: C.shop.cups, days: C.shop.days })).toEqual({ sold: 9000, revenue: 180000, profit: 18000, costs: 162000 });
  });
  it("185 outlets ≈ ₹40 crore revenue, ₹4 crore profit, 10% margin; rent +₹1 halves it", () => {
    const y = companyYear({ price: 20, profitPerCup: 2, cups: C.shop.cups, days: C.shop.days, outlets: C.outlets });
    expect(Math.round(y.revenue / 1e7)).toBe(40);
    expect(Math.round(y.profit / 1e7)).toBe(4);
    expect(y.margin).toBe(10);
    const r = companyYear({ price: 20, profitPerCup: 2, cups: C.shop.cups, days: C.shop.days, outlets: C.outlets, extraCost: C.rentShock });
    expect(r.profit / y.profit).toBe(0.5);
    expect(r.margin).toBe(5);
  });
  it("revenue +30%, costs +33%, profit +5% (as the step and the guess say)", () => {
    const [a, b] = M.years;
    expect(Math.round(change(a.revenue, b.revenue))).toBe(30);
    expect(Math.round(change(a.profit, b.profit))).toBe(5);
    expect(a.revenue - a.profit).toBeCloseTo(27);
    expect(b.revenue - b.profit).toBe(36);
    expect(Math.round(change(27, 36))).toBe(33);
  });
  it("two challenges hold and two leak; promises 21/20, 27/30, 38/40", () => {
    expect(M.challengers.filter((x) => x.holds).length).toBe(2);
    expect(M.promises.map((p) => p.done >= p.promised)).toEqual([true, false, false]);
  });
  it("a bad year: Kulhad ₹4 → ₹1.5 crore (−62.5%), the rival ₹5 → ₹2.5 crore (−50%)", () => {
    expect(afterInterest(D.year, false).left).toBe(4);
    expect(afterInterest(D.year, true).left).toBe(1.5);
    expect(change(4, 1.5)).toBe(-62.5);
    expect(change(5, afterInterest({ ...D.year, interest: 0 }, true).left)).toBe(-50);
    expect((D.loan * D.rate) / 100).toBe(D.year.interest);
  });
  it("Arjun keeps four checks; a perfect pick matches all four", () => {
    const keep = D.checks.filter((x) => x.keep).map((x) => x.id);
    expect(keep.length).toBe(D.pickMax);
    expect(matches(keep, keep)).toBe(4);
    expect(matches(["cheap", "tip", "know", "debt"], keep)).toBe(2);
  });
});

describe("Day 17 v2 · Kulhad's three statements", async () => {
  const { WA17V2_CH1_PNL: P, WA17V2_CH2_BALANCE: B, WA17V2_CH3_CASH: C } = await import("./winterarcDay17v2Figures");
  const { pnlRun, balance, tankEnd } = await import("./winterarcDays1630Math");
  it("P&L: 40 → 24 → 16 → 8 → 5 operating; − 1 − 1 = 3 net; + 2 one-off = 5", () => {
    expect(pnlRun(P.revenue, P.costs).map((r) => r.left)).toEqual([24, 16, 8, 5]);
    expect(pnlRun(5, P.below).map((r) => r.left)).toEqual([4, 3]);
    expect(3 + P.oneOff.amount).toBe(5);
  });
  it("matches Day 16: ₹5 crore before interest, ₹1 crore interest, ₹4 crore before tax", async () => {
    const { WA16V2_CH3_DEBT: D } = await import("./winterarcDay16v2Figures");
    expect(D.year.before).toBe(5);
    expect(P.below.find((b) => b.id === "interest").amount).toBe(D.year.interest);
  });
  it("balance sheet: owns 38 = owes 13 + equity 25; keep 3 → 28; borrow 5 leaves equity 28", () => {
    expect(balance(B.items)).toEqual({ owns: 38, owes: 13, equity: 25 });
    expect(balance(B.items, { cash: B.keep }).equity).toBe(28);
    expect(balance(B.items, { cash: B.keep + B.borrow, loan: B.borrow }).equity).toBe(28);
  });
  it("cash tank: 6 → 11 → 16 → 8, never below zero; paid late it ends at 4", () => {
    const flows = C.pipes.map((p) => p.amount);
    expect(flows.map((_, i) => tankEnd(C.start, flows.slice(0, i + 1)))).toEqual([11, 16, 8]);
    expect(tankEnd(C.start, C.pipes.map((p) => (p.id === "ops" ? p.amount - C.late : p.amount)))).toBe(4);
  });
  it("Questions 1 and 4: ₹1.5 lakh net profit; ₹30 crore equity", () => {
    expect(1000000 - 700000 - 100000 - 50000).toBe(150000);
    expect(50 - 20).toBe(30);
  });
});

describe("Day 18 v2 · EPS and P/E", async () => {
  const { WA18V2_CH1_EPS: E, WA18V2_CH2_PE: P, WA18V2_CH3_TRAP: T } = await import("./winterarcDay18v2Figures");
  const { eps, peRatio, growthNeeded } = await import("./winterarcDays1630Math");
  it("Kulhad EPS ₹2.40, P/E 25; 25 lakh new shares → ₹2; 25 → 30 wedges", () => {
    expect(eps(E.profit, E.shares)).toBeCloseTo(2.4);
    expect(eps(E.profit, E.shares + E.newShares)).toBeCloseTo(2);
    expect(E.shares / E.wedge).toBe(25);
    expect((E.shares + E.newShares) / E.wedge).toBe(30);
    expect(peRatio(P.kulhad.price, P.kulhad.eps)).toBeCloseTo(25);
  });
  it("Tapri: ₹2.5 crore ÷ 10 lakh = ₹25 EPS, P/E 16, ₹40 crore market cap (Day 10); 2 wedges", () => {
    expect(eps(E.rival.profit, E.rival.shares)).toBe(25);
    expect(peRatio(E.rival.price, 25)).toBe(16);
    expect(E.rival.price * E.rival.shares).toBe(40 * 1e7);
    expect(E.rival.shares / E.wedge).toBe(2);
  });
  it("Kulhad matches Day 17's ₹3 crore net profit", async () => {
    const { pnlRun } = await import("./winterarcDays1630Math");
    const { WA17V2_CH1_PNL: L } = await import("./winterarcDay17v2Figures");
    const op = pnlRun(L.revenue, L.costs).at(-1).left;
    expect(pnlRun(op, L.below).at(-1).left * 1e7).toBe(E.profit);
  });
  it("profit doubled → 12.5; moods ₹45/₹60/₹80 → ≈19/25/33", () => {
    expect(peRatio(60, 4.8)).toBeCloseTo(12.5);
    expect(T.moods.map((m) => Math.round(peRatio(m.price, T.eps)))).toEqual([19, 25, 33]);
  });
  it("at ₹60, P/E 15 in five years needs ≈10.8% growth; ₹30 needs none", () => {
    const b = T.buyer;
    expect(growthNeeded({ price: 60, shares: b.shares, profit: b.profit, target: b.target, years: b.years })).toBeCloseTo(10.76, 1);
    expect(growthNeeded({ price: 30, shares: b.shares, profit: b.profit, target: b.target, years: b.years })).toBeLessThan(0);
  });
  it("Question 3 order X, Z, Y, W; Questions 1 and 4: ₹5 EPS, P/E 20", () => {
    const q = { x: 100 / 10, z: 50 / 2.5, y: 300 / 10, w: 40 / 1 };
    expect(Object.keys(q).sort((a, b) => q[a] - q[b])).toEqual(["x", "z", "y", "w"]);
    expect(10e7 / 2e7).toBe(5);
    expect(120 / 6).toBe(20);
  });
});

describe("Day 19 v2 · returns", async () => {
  const { WA19V2_CH1_CLOCK: K, WA19V2_CH2_SIP: S, WA19V2_CH3_FAIR: F } = await import("./winterarcDay19v2Figures");
  const { cagr, ruleOf72, sipXirr, realReturn } = await import("./winterarcDays1630Math");
  it("doubling in 2 / 6 / 12 years ≈ 41.4 / 12.2 / 5.9% a year", () => {
    expect(K.spans.map((n) => Number(cagr(K.start, K.end, n).toFixed(1)))).toEqual([41.4, 12.2, 5.9]);
  });
  it("rule of 72: 6 / 9 / 12% → 12 / 8 / 6 years; FD 7% × 6 years ≈ +50%", () => {
    expect(K.rates.map(ruleOf72)).toEqual([12, 8, 6]);
    expect(Math.round((1.07 ** 6 - 1) * 100)).toBe(50);
  });
  it("SIP ₹2,000 × 12 → ₹25,800: +7.5% total, ≈14.1% XIRR; Question 4 ≈ 9.4%", () => {
    expect(((S.end - 24000) / 24000) * 100).toBe(7.5);
    expect(sipXirr(S.amount, S.months, S.end)).toBeCloseTo(14.13, 1);
    expect(sipXirr(1000, 12, 12600)).toBeCloseTo(9.36, 1);
  });
  it("scorecards: FD ≈ 7.0%, share 12.2%, SIP 14.1%; real at 6% ≈ 0.9 / 5.9 / 7.6%", () => {
    const fd = cagr(100000, 140000, 5);
    expect(fd).toBeCloseTo(6.96, 1);
    expect([fd, 12.246, 14.13].map((r) => Number(realReturn(r, F.inflation).toFixed(1)))).toEqual([0.9, 5.9, 7.7]);
  });
  it("Question 3 order P, R, S, Q; Question 8 ≈ 1%", () => {
    const q = { p: cagr(1, 2, 6), r: cagr(1, 1.21, 2), s: 8, q: cagr(1, 1.5, 10) };
    expect(Object.keys(q).sort((a, b) => q[b] - q[a])).toEqual(["p", "r", "s", "q"]);
    expect(q.r).toBeCloseTo(10);
    expect(Math.round(realReturn(7, 6))).toBe(1);
  });
});

describe("Day 20 v2 · behaviour", async () => {
  const { WA20V2_CH1_CHAT: C, WA20V2_CH2_HERD: H, WA20V2_CH3_BIAS: B } = await import("./winterarcDay20v2Figures");
  const { holding, rulesFor } = await import("./winterarcDays1630Math");
  it("100 shares: ₹6,000 → ₹4,500 (−25%); held to ₹5,800", () => {
    expect(C.shares * C.bought).toBe(6000);
    expect(C.shares * C.low).toBe(4500);
    expect((C.low - C.bought) / C.bought).toBe(-0.25);
    expect(holding(C.shares, C.month).at(-1)).toBe(5800);
    expect(C.month[0]).toBe(C.low);
  });
  it("Rocket Noodles rises to ₹180 and falls to ₹70; SEBI 87.7% ≈ 88 of 100", () => {
    expect(H.rise.at(-1)).toBe(180);
    expect(H.fall[0]).toBe(180);
    expect(H.fall.at(-1)).toBe(70);
    expect(Math.round(H.sebi.exact)).toBe(H.sebi.lost);
  });
  it("every event is covered by at least two rules; every rule helps somewhere", () => {
    B.events.forEach((e) => expect(rulesFor(B.rules.map((r) => r.id), e).length).toBeGreaterThanOrEqual(2));
    B.rules.forEach((r) => expect(B.events.some((e) => e.covers.includes(r.id))).toBe(true));
  });
});

describe("Day 21 v2 · scams", async () => {
  const { WA21V2_CH1_PONZI: P, WA21V2_CH2_INBOX: I, WA21V2_CH3_VERIFY: V } = await import("./winterarcDay21v2Figures");
  const { monthlyToYearly } = await import("./winterarcDays1630Math");
  it("4% a month ≈ 60% a year; the last 16 joiners are the ones lost", () => {
    expect(Math.round(monthlyToYearly(P.monthly))).toBe(60);
    expect(P.members.at(-1) - P.members.at(-2)).toBe(16);
  });
  it("four scam messages, two routine; every tell is used", () => {
    expect(I.messages.filter((m) => m.scam).length).toBe(4);
    I.tells.forEach((t) => expect(I.messages.some((m) => m.tell === t.id)).toBe(true));
  });
  it("the mentor stops at gate 1, the broker passes all three with a @valid ID", () => {
    expect(V.runners.mentor.passes).toBe(0);
    expect(V.runners.broker.passes).toBe(V.gates.length);
    expect(V.runners.broker.upi).toMatch(/\.brk@valid/);
    expect(V.runners.mentor.upi).not.toMatch(/@valid/);
  });
});

describe("Day 25 v2 · orders and charges", async () => {
  const { WA25V2_CH2_ORDERS: O, WA25V2_CH3_SETTLE: S } = await import("./winterarcDay25v2Figures");
  const { fillOrder, charges } = await import("./winterarcDays1630Math");
  it("market order for 100 → ₹60.10 average; ₹59.80 limit fills nothing", () => {
    const r = fillOrder(O.sellers, 100);
    expect(r.filled).toBe(100);
    expect(r.avg).toBeCloseTo(60.1);
    expect(fillOrder(O.sellers, 100, O.limitGuess).filled).toBe(0);
    expect(fillOrder(O.sellers, 100, 60.1).filled).toBe(50);
  });
  it("buying ₹6,000: STT ₹6, stamp ₹0.90, total ≈ ₹30.7; a buy-and-sell ≈ ₹75.5", () => {
    const b = charges(S.amount, S.rates, "buy");
    expect(b.stt).toBeCloseTo(6);
    expect(b.stamp).toBeCloseTo(0.9);
    expect(b.total).toBeCloseTo(30.7, 0);
    const s = charges(S.amount, S.rates, "sell");
    expect(b.dp).toBe(0);
    expect(s.dp).toBe(15);
    expect(b.total + s.total).toBeCloseTo(75.5, 0);
    expect(Math.round(b.total + s.total)).toBe(76);
  });
});

describe("Day 26 v2 · mixes", async () => {
  const { WA26V2_CH1_PIE: P, WA26V2_CH2_DRIFT: D, WA26V2_CH3_MIX: M } = await import("./winterarcDay26v2Figures");
  const { mixReturn, sampleEquity } = await import("./winterarcDays1630Math");
  it("jars add to ₹1 lakh; equity 50%; a bad year costs the mix 6.8%", () => {
    expect(P.jars.reduce((s, j) => s + j.amount, 0)).toBe(100000);
    expect(P.jars.filter((j) => j.type === "equity").reduce((s, j) => s + j.amount, 0)).toBe(50000);
    expect(mixReturn({ equity: 50, debt: 25, cash: 15, gold: 10 }, P.badYear)).toBeCloseTo(-6.8);
  });
  it("60/40 drifts to ₹78,000 / ₹42,800 (≈64.6%); rebalance moves ≈ ₹5,520", () => {
    const eq = D.start.equity * 1.3;
    const debt = D.start.debt * 1.07;
    expect(eq).toBeCloseTo(78000);
    expect(debt).toBeCloseTo(42800);
    expect((eq / (eq + debt)) * 100).toBeCloseTo(64.57, 1);
    expect(eq - 0.6 * (eq + debt)).toBeCloseTo(5520);
  });
  it("sample rule stays 0–90% and rises with time; stress test of 70% equity ≈ −18.9%", () => {
    expect(sampleEquity(1, "sell", M.rule)).toBe(0);
    expect(sampleEquity(15, "shrug", M.rule)).toBe(80);
    expect(sampleEquity(5, "hold", M.rule)).toBe(40);
    expect(mixReturn({ equity: 70, rest: 30 }, { equity: -30, rest: 7 })).toBeCloseTo(-18.9);
  });
});
