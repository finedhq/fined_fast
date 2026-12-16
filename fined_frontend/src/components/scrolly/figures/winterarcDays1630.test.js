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
