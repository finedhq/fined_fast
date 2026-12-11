// Every number the Day 8–15 figures show, checked against the specs' tables.
import { describe, expect, it } from "vitest";
import {
  afterCost,
  basketReturn,
  bondPrice,
  cloudDots,
  countBelow,
  indexLevel,
  lumpRun,
  monthlyPot,
  nav,
  pathValues,
  profitSplit,
  raise,
  rangeBySize,
  real,
  savingsValues,
  sellBranch,
  sipRun,
  startAt,
  unitsFor,
  weights,
} from "./winterarcDays815Math";

const r0 = (v) => Math.round(v);

describe("Day 8 · three doors", () => {
  const PATH = [22, -10, 28, 6, -18, 35, 10, 14, -4, 20];
  it("savings: ₹13,439, or ₹7,504 in today's money", () => {
    const s = savingsValues(10000, 3, 10);
    expect(r0(s[9])).toBe(13439);
    expect(r0(real(s[9], 6, 10))).toBe(7504);
  });
  it("investing path year by year", () => {
    expect(pathValues(10000, PATH).map(r0)).toEqual([12200, 10980, 14054, 14898, 12216, 16492, 18141, 20681, 19853, 23824]);
  });
  it("hold vs sell, rupees and today's money", () => {
    const hold = pathValues(10000, PATH)[9];
    const sell = sellBranch(10000, PATH, 5, 3)[9];
    expect(r0(hold)).toBe(23824);
    expect(r0(sell)).toBe(14162);
    expect(r0(real(hold, 6, 10))).toBe(13303);
    expect(r0(real(sell, 6, 10))).toBe(7908);
  });
  it("Chai Point's bad year: owners ₹15 → ₹3.75", () => {
    expect(profitSplit({ sales: 100, costs: 70, interest: 10, taxRate: 25 })).toMatchObject({ tax: 5, owners: 15 });
    expect(profitSplit({ sales: 85, costs: 70, interest: 10, taxRate: 25 })).toMatchObject({ tax: 1.25, owners: 3.75 });
  });
  it("time machine: Riya ≈ ₹74.2 lakh, Kabir ≈ ₹41.0 lakh", () => {
    const riya = monthlyPot({ monthly: 2000, rate: 10, payMonths: 120, totalMonths: 39 * 12 });
    const kabir = monthlyPot({ monthly: 2000, rate: 10, payMonths: 29 * 12, totalMonths: 29 * 12 });
    expect(riya / 1e5).toBeCloseTo(74.2, 1);
    expect(kabir / 1e5).toBeCloseTo(41.0, 1);
  });
  it("time machine slider ages", () => {
    const o = { monthly: 2000, rate: 10, end: 60 };
    expect(r0(startAt(20, o))).toBeCloseTo(12753560, -2);
    expect(r0(startAt(25, o))).toBeCloseTo(7656553, -2);
    expect(r0(startAt(30, o))).toBeCloseTo(4558651, -2);
    expect(r0(startAt(35, o))).toBeCloseTo(2675781, -2);
  });
});

describe("Day 9 · risk", () => {
  it("cloud counts below zero match the spec", () => {
    const sd = (s, n) => s / Math.sqrt(n);
    expect(countBelow(cloudDots({ mean: 11, sd: 18, below: 27 }))).toBe(27);
    expect(countBelow(cloudDots({ mean: 11, sd: sd(18, 5), below: 9 }))).toBe(9);
    expect(countBelow(cloudDots({ mean: 11, sd: sd(18, 10), below: 3 }))).toBe(3);
    expect(countBelow(cloudDots({ mean: 7, sd: 5, below: 8 }))).toBe(8);
    expect(countBelow(cloudDots({ mean: 7, sd: sd(5, 5), below: 0 }))).toBe(0);
  });
  const R = { chai: 22, volt: -25, spark: -20, shuttle: -22, pixel: 28, green: 14, byte: -60, sun: 40, kisan: 16, steel: 20 };
  it("basket presets", () => {
    expect(basketReturn([R.volt, R.spark, R.shuttle])).toBeCloseTo(-22.33, 2);
    expect(basketReturn([R.chai, R.volt, R.pixel, R.sun, R.kisan])).toBeCloseTo(16.2, 2);
    expect(basketReturn(Object.values(R))).toBeCloseTo(1.3, 2);
    expect(basketReturn([R.volt, R.pixel, R.kisan])).toBeCloseTo(6.33, 2);
  });
  it("range bar by basket size", () => {
    const got = rangeBySize(Object.values(R)).map(({ lo, hi }) => [Number(lo.toFixed(1)), Number(hi.toFixed(1))]);
    expect(got).toEqual([
      [-60, 40],
      [-42.5, 34],
      [-35.7, 30],
      [-31.8, 27.5],
      [-22.6, 25.2],
      [-16.2, 23.3],
      [-11, 17.1],
      [-6.9, 12.3],
      [-3, 8.1],
      [1.3, 1.3],
    ]);
  });
});

describe("Day 10 · stock market", () => {
  it("raising ₹2 crore leaves the founder 83.3% of ₹12 crore", () => {
    const r = raise({ shares: 1e6, price: 100, newShares: 2e5 });
    expect(r.raised).toBe(2e7);
    expect(r.value).toBe(1.2e8);
    expect(r.stake * 100).toBeCloseTo(83.33, 2);
    expect(r.yours).toBe(1e8);
  });
  const CAPS = { bank: 4000, pixel: 2500, chai: 1500, sun: 1200, kisan: 800 };
  it("index: Kisan +20%, Big Bank −5% → 996", () => {
    const { level, parts } = indexLevel(CAPS, { kisan: 20, bank: -5 });
    expect(level).toBeCloseTo(996, 6);
    expect(parts.find((p) => p.id === "kisan").points).toBeCloseTo(16, 6);
    expect(parts.find((p) => p.id === "bank").points).toBeCloseTo(-20, 6);
  });
  it("full cap vs free float weights", () => {
    const full = weights({ ...CAPS, bank: 8000 });
    expect(Object.values(full).map(Math.round)).toEqual([57, 18, 11, 9, 6]);
    expect(Object.values(weights(CAPS))).toEqual([40, 25, 15, 12, 8]);
  });
  it("the index puzzle: 1,050 is reachable on the 5% grid", () => {
    expect(indexLevel(CAPS, { pixel: 20 }).level).toBeCloseTo(1050, 6);
    expect(indexLevel(CAPS, { bank: 20, chai: -20 }).level).toBeCloseTo(1050, 6);
    expect(indexLevel(CAPS, { kisan: 20, sun: 20, chai: 5 }).level).toBeCloseTo(1047.5, 6);
  });
});

describe("Day 11 · mutual funds", () => {
  it("units and NAV", () => {
    expect(nav(1080000, 100000)).toBeCloseTo(10.8, 9);
    expect(unitsFor(5000, 10.8)).toBe(462.96);
    expect(nav(1085000, 100462.96)).toBeCloseTo(10.8, 4);
    expect(1000 * 11).toBe(100 * 110);
    expect(nav(5000000, 250000)).toBe(20);
  });
  it("cost drag over 20 years", () => {
    expect(r0(afterCost(100000, 10, 0.5, 20))).toBe(614161);
    expect(r0(afterCost(100000, 10, 1, 20))).toBe(560441);
    expect(r0(afterCost(100000, 10, 1.5, 20))).toBe(511205);
  });
});

describe("Day 12 · SIPs", () => {
  const FALL = [100, 90, 80, 70, 80, 90, 100, 110, 100, 95, 105, 110];
  const RISE = Array.from({ length: 12 }, (_, k) => 100 + 5 * k);
  it("falling-then-rising year", () => {
    const sip = sipRun(FALL, 1000);
    expect(sip.units).toBeCloseTo(129.74, 2);
    expect(sip.avgCost).toBeCloseTo(92.49, 2);
    expect(r0(sip.value)).toBe(14271);
    expect(lumpRun(FALL, 12000).value).toBe(13200);
  });
  it("pausing months 3 to 6", () => {
    const p = sipRun(FALL, 1000, [2, 3, 4, 5]);
    expect(p.paid).toBe(8000);
    expect(p.units).toBeCloseTo(79.34, 2);
    expect(r0(p.value)).toBe(8728);
  });
  it("rising year", () => {
    expect(RISE[11]).toBe(155);
    const sip = sipRun(RISE, 1000);
    expect(sip.units).toBeCloseTo(95.9, 1);
    expect(r0(sip.value)).toBe(14865);
    expect(lumpRun(RISE, 12000).value).toBe(18600);
  });
  it("three managers beat the index next year", () => {
    const next = [6, 8, 13, 9, 9, 12, 7, 14, 5, 9];
    expect(next.filter((r) => r > 10).length).toBe(3);
  });
});

describe("Day 13 · bonds", () => {
  const p = (years, y) => r0(bondPrice({ face: 10000, coupon: 7, years, yieldPct: y }));
  it("rates up to 8%", () => expect([p(1, 8), p(5, 8), p(10, 8)]).toEqual([9907, 9601, 9329]));
  it("rates down to 6%", () => expect([p(1, 6), p(5, 6), p(10, 6)]).toEqual([10094, 10421, 10736]));
});

describe("Day 15 · choosing funds", () => {
  it("direct vs regular SIP over 15 years", () => {
    const d = monthlyPot({ monthly: 5000, rate: 11.4, payMonths: 180, totalMonths: 180 });
    const g = monthlyPot({ monthly: 5000, rate: 10.4, payMonths: 180, totalMonths: 180 });
    expect(d / 1e5).toBeCloseTo(23.83, 1);
    expect(g / 1e5).toBeCloseTo(21.69, 1);
    expect((d - g) / 1e5).toBeCloseTo(2.14, 1);
  });
  it("steady vs rollercoaster", () => {
    const x = pathValues(1000, [45, -10, 8, 25, 2]);
    const y = pathValues(1000, [12, 10, 14, 11, 13]);
    expect(r0(x[1])).toBe(1305);
    expect(r0(y[1])).toBe(1232);
    expect(r0(pathValues(1000, [-10, 8])[1])).toBe(972);
    expect(((x[4] / 1000) ** 0.2 - 1) * 100).toBeCloseTo(12.4, 0);
    expect(((y[4] / 1000) ** 0.2 - 1) * 100).toBeCloseTo(12.0, 0);
  });
});

describe("Day 9 v2 · replay, fee jar, four baskets", async () => {
  const { WA9V2_CH1_REPLAY: R, WA9V2_CH3_NEWS: N } = await import("./winterarcDay09v2Figures");
  const { basketSummary } = await import("./winterarcDays815Math");
  const sh = pathValues(R.start, R.shares);
  it("shares fund ₹10,000 → ₹21,104 with 3 loss years; FD ₹18,771", () => {
    expect(r0(sh[9])).toBe(21104);
    expect(R.shares.filter((r) => r < 0).length).toBe(3);
    expect(r0(R.start * (1 + R.fdRate / 100) ** 10)).toBe(18771);
  });
  it("years 5 and 6: ₹13,831 → ₹10,788 → ₹15,103, +9.2%", () => {
    expect([r0(sh[3]), r0(sh[4]), r0(sh[5])]).toEqual([13831, 10788, 15103]);
    expect(Math.round((sh[5] / sh[3] - 1) * 1000) / 10).toBe(9.2);
    expect(R.shares[R.reelYear - 1]).toBe(40);
  });
  it("fee jar: year 5 → ₹31,200 (₹8,800 short), FD ₹42,600, half-half ₹36,900", () => {
    expect(r0(R.feeJar * 0.78)).toBe(31200);
    expect(r0(R.feeJar * 1.065)).toBe(42600);
    expect(r0(20000 * 0.78 + 20000 * 1.065)).toBe(36900);
    expect(R.shares.filter((r) => R.feeJar * (1 + r / 100) < R.feeJar).length).toBe(3);
  });
  it("four baskets on ₹60,000: ₹24,000 / ₹46,600 / ₹60,780 / ₹69,720", () => {
    const v = (id) => r0(N.amount * (1 + basketSummary(N.presets.find((p) => p.id === id).ids, N.companies).r / 100));
    expect([v("reel"), Math.round(v("ev") / 100) * 100, v("all"), v("five")]).toEqual([24000, 46600, 60780, 69720]);
  });
});

describe("Day 10 v2 · Kulhad slices, the IPO, the FinEd Five", async () => {
  const { WA10V2_CH1_KULHAD: K, WA10V2_CH2_IPO: I, WA10V2_CH3_INDEX: X } = await import("./winterarcDay10v2Figures");
  const { weights } = await import("./winterarcDays815Math");
  it("₹50 crore ÷ 10 lakh / 1 crore / 5 crore = ₹500 / ₹50 / ₹10", () => {
    expect(K.options.map((o) => K.value / o.shares)).toEqual([500, 50, 10]);
    expect(K.value / K.options[K.pick].shares).toBe(K.raise.price);
  });
  it("25 lakh new shares at ₹50: ₹12.5 crore, founder 80%, Kulhad ₹62.5 crore vs Tapri ₹40 crore", () => {
    const r = raise(K.raise);
    expect(r.raised).toBe(12.5e7);
    expect(r.stake).toBe(0.8);
    expect(r.value).toBe(62.5e7);
    expect(K.rival.price * K.rival.shares).toBe(40e7);
  });
  it("a lot is 300 × ₹50 = ₹15,000; 3,00,000 ÷ 20,000 = 15×; the draw stops on someone else", () => {
    expect(I.lot * I.price).toBe(15000);
    expect(I.applicants / I.lots).toBe(15);
    expect(I.days[I.days.length - 1]).toBe(15);
    expect((2 * I.seats + I.winnerSeat) % I.seats).toBe(I.winnerSeat);
    expect(I.winnerSeat).not.toBe(I.arjunSeat);
    expect(I.listing[0]).toBe(I.price);
  });
  it("FinEd Five: 1,000 → 996; 1,050 reachable; Big Bank 40% free float, 57% full", () => {
    const caps = Object.fromEntries(X.companies.map((k) => [k.id, k.cap]));
    expect(indexLevel(caps, {}, X.divisor).level).toBe(1000);
    expect(indexLevel(caps, X.guessMoves, X.divisor).level).toBe(996);
    expect(indexLevel(caps, { bank: 10, steel: 5, kisan: 5 }, X.divisor).level).toBe(1050);
    expect(Math.round(weights(caps).bank)).toBe(40);
    const full = Object.fromEntries(X.companies.map((k) => [k.id, k.full || k.cap]));
    expect(Math.round(weights(full).bank)).toBe(57);
  });
  it("Question 2 ranks ₹200 > ₹150 > ₹100 crore; Question 8 index falls 4%", () => {
    expect([40 * 5e7, 500 * 30e5, 2000 * 5e5]).toEqual([200e7, 150e7, 100e7]);
    expect((800 * 0.9 + 200 * 1.2) / 1000 - 1).toBeCloseTo(-0.04);
  });
});

describe("Day 11 v2 · the Pool Fund, the fund house, the shelf", async () => {
  const { WA11V2_CH1_POOL: P, WA11V2_CH2_HOUSE: H, WA11V2_CH3_SHELF: S } = await import("./winterarcDay11v2Figures");
  const { afterCost, nav, unitsFor } = await import("./winterarcDays815Math");
  const r0 = Math.round;
  it("100 × ₹10,000 at ₹10 = 1,00,000 units; +8% → NAV ₹10.80", () => {
    const units = (P.people * P.each) / P.nav0;
    expect(units).toBe(100000);
    expect(nav(P.people * P.each * (1 + P.rise / 100), units)).toBeCloseTo(10.8);
  });
  it("₹5,000 buys 462.96 units and the NAV stays ₹10.80", () => {
    const u = unitsFor(P.join, 10.8);
    expect(u).toBe(462.96);
    expect(nav(1080000 + P.join, 100000 + P.join / 10.8)).toBeCloseTo(10.8);
  });
  it("₹10,000 at NAV ₹10 or ₹100 both end at ₹11,000", () => {
    const ends = P.compare.funds.map((f) => (P.compare.amount / f.nav) * f.nav * (1 + P.compare.rise / 100));
    expect(ends.map(r0)).toEqual([11000, 11000]);
  });
  it("₹1 lakh, 20 years, 10% less 0.5 / 1 / 1.5 / 2%", () => {
    expect(H.costs.map((c) => r0(afterCost(H.start, H.gross, c, H.years)))).toEqual([614161, 560441, 511205, 466096]);
  });
  it("direct 0.5% vs regular 1.3%: ₹6,14,161 vs ₹5,30,385", () => {
    expect([S.plans.direct, S.plans.regular].map((c) => r0(afterCost(S.start, S.gross, c, S.years)))).toEqual([614161, 530385]);
  });
  it("typical mixes add to 100%, riskometer has six levels", () => {
    S.types.forEach((t) => expect(t.mix.cash + t.mix.bonds + t.mix.shares).toBe(100));
    expect(S.levels).toHaveLength(6);
  });
  it("Question 1: ₹10,000 at NAV ₹25 = 400 units; Question 6: gap about ₹10,000", () => {
    expect(unitsFor(10000, 25)).toBe(400);
    expect(r0((afterCost(10000, 10, 0.5, 20) - afterCost(10000, 10, 1.5, 20)) / 1000)).toBe(10);
  });
});

describe("Day 12 v2 · SIP year, the leaderboard, the copying fund", async () => {
  const { WA12V2_CH1_SIP: S, WA12V2_CH2_STARS: T, WA12V2_CH3_COPY: X } = await import("./winterarcDay12v2Figures");
  const { afterCost, lumpRun, sipRun } = await import("./winterarcDays815Math");
  const r0 = Math.round;
  it("SIP 129.74 units, ₹14,271 vs lump ₹13,200", () => {
    const s = sipRun(S.navs, S.amount);
    expect(s.units).toBeCloseTo(129.74, 2);
    expect(r0(s.value)).toBe(14271);
    expect(r0(lumpRun(S.navs, S.amount * 12).value)).toBe(13200);
  });
  it("pausing months 3–6: 79.34 units, ₹8,728 + ₹4,000 = ₹12,728", () => {
    const p = sipRun(S.navs, S.amount, S.pause);
    expect(p.units).toBeCloseTo(79.34, 2);
    expect(r0(p.value)).toBe(8728);
    expect(r0(p.value) + S.amount * S.pause.length).toBe(12728);
  });
  it("rising year: SIP ₹14,865 vs lump ₹18,600", () => {
    expect(r0(sipRun(S.rising, S.amount).value)).toBe(14865);
    expect(r0(lumpRun(S.rising, S.amount * 12).value)).toBe(18600);
  });
  it("10 years at 12%: index ₹3,05,083 vs active ₹2,71,408; Question 6 ≈ ₹34,000", () => {
    const i = afterCost(T.start, T.gross, T.costs.index, T.years);
    const a = afterCost(T.start, T.gross, T.costs.active, T.years);
    expect([r0(i), r0(a)]).toEqual([305083, 271408]);
    expect(Math.round((i - a) / 1000)).toBe(34);
  });
  it("exactly 3 of 10 beat the index next year; last year's top falls to the bottom half", () => {
    expect(T.funds.filter((f) => f.next > T.indexNext)).toHaveLength(3);
    const next = [...T.funds].sort((a, b) => b.next - a.next).map((f) => f.id);
    expect(next.indexOf("a")).toBeGreaterThanOrEqual(5);
  });
  it("₹1,000 splits 400/250/150/120/80; years end +12.0/+11.8 and −8.0/−8.2", () => {
    expect(X.companies.map((k) => (X.amount * k.w) / 100)).toEqual([400, 250, 150, 120, 80]);
    expect(X.swap.in.w).toBe(X.companies.find((k) => k.id === X.swap.out).w);
    const end = (a) => Math.round((a[a.length - 1] - 100) * 10) / 10;
    expect([end(X.years.good.index), end(X.years.good.fund), end(X.years.bad.index), end(X.years.bad.fund)]).toEqual([12, 11.8, -8, -8.2]);
  });
  it("questions: 300 units at ₹6.67; units at ₹70 > ₹85 > ₹100 > ₹110", () => {
    expect(1000 / 10 + 1000 / 5).toBe(300);
    expect(Math.round((2000 / 300) * 100) / 100).toBe(6.67);
    expect([70, 85, 100, 110].map((n) => 1000 / n)).toEqual([...[70, 85, 100, 110].map((n) => 1000 / n)].sort((a, b) => b - a));
  });
});

describe("Day 13 v2 · the bond, the seesaw, three ways to lend", async () => {
  const { WA13V2_CH1_LEND: L, WA13V2_CH2_SEESAW: S, WA13V2_CH3_THREE: T } = await import("./winterarcDay13v2Figures");
  const { bondPrice, bondYield } = await import("./winterarcDays815Math");
  const p = (years, y) => Math.round(bondPrice({ face: 10000, coupon: 7, years, yieldPct: y }));
  it("₹700 a year: ₹3,500 + ₹10,000 back", () => {
    expect((L.face * L.coupon) / 100).toBe(700);
    expect(((L.face * L.coupon) / 100) * L.years).toBe(3500);
  });
  it("7% bond at 8%: 1y ₹9,907, 3y ₹9,742, 5y ₹9,601, 10y ₹9,329; at 6%: 5y ₹10,421", () => {
    expect([p(1, 8), p(3, 8), p(5, 8), p(10, 8)]).toEqual([9907, 9742, 9601, 9329]);
    expect(p(5, 6)).toBe(10421);
    expect(p(5, 7)).toBe(10000);
    expect(T.bondAfter).toBe(p(5, 8));
  });
  it("a buyer's yield is 8% at about ₹9,601; at ₹9,600 four of five say yes, at ₹9,650 two", () => {
    expect(bondYield({ face: S.face, coupon: S.coupon, years: S.years, price: 9601 })).toBeCloseTo(8, 2);
    const yes = (price) => S.buyers.filter((b) => bondYield({ face: S.face, coupon: S.coupon, years: S.years, price }) >= b - 1e-6).length;
    expect([yes(10000), yes(9650), yes(9600)]).toEqual([0, 2, 4]);
  });
  it("ladder coupons rise down the rungs; Question 1 = ₹1,150", () => {
    const cs = L.ladder.filter((r) => r.coupon !== null).map((r) => r.coupon);
    expect([...cs].sort((a, b) => a - b)).toEqual(cs);
    expect(1000 + 75 * 2).toBe(1150);
  });
});

describe("Day 14 v2 · gold routes, locked boxes, card battle", async () => {
  const { WA14V2_CH1_GOLD: G, WA14V2_CH2_LOCKS: K, WA14V2_CH3_BATTLE: B } = await import("./winterarcDay14v2Figures");
  it("each route's costs + gold held = ₹10,000; the ETF keeps the most", () => {
    G.routes.forEach((r) => expect(r.held + r.costs.reduce((a, k) => a + k.v, 0)).toBe(G.amount));
    expect([...G.routes].sort((a, b) => b.held - a.held)[0].id).toBe("etf");
  });
  it("Question 1: chain ₹70,000 + 12% making + 3% GST = ₹80,752", () => {
    const making = 70000 * 1.12;
    expect(Math.round(making * 1.03)).toBe(80752);
  });
  it("locks open in the Question 4 order; PPF opens 15 years after 22", () => {
    const at = (id) => K.rows.find((r) => r.id === id).opens;
    expect(at("ppf")).toBe(K.start + 15);
    expect(at("save")).toBeLessThanOrEqual(at("etf"));
    expect(at("etf")).toBeLessThan(at("ppf"));
    expect(at("ppf")).toBeLessThan(at("nps"));
  });
  it("every challenge has a card in the hand, each card wins once; Question 5 = 2 months", () => {
    expect(B.challenges.map((c) => c.win).sort()).toEqual(B.hand.map((h) => h.id).sort());
    B.hand.forEach((h) => expect(B.final.lose[h.id]).toBeTruthy());
    expect((200000 - 150000) / 25000).toBe(2);
  });
});

describe("Day 15 v2 · the race, the factsheet, the ride", async () => {
  const { WA15V2_CH1_RACE: R, WA15V2_CH2_SHEET: S, WA15V2_CH3_RIDE: Y } = await import("./winterarcDay15v2Figures");
  const grow = (start, rets) => rets.reduce((v, r) => v * (1 + r / 100), start);
  const cagr = (rets) => (grow(1, rets) ** (1 / rets.length) - 1) * 100;
  it("against benchmarks: A +1, C −1, B −8; A ahead 3 years of 5", () => {
    expect(R.funds.map((f) => f.r - f.bench)).toEqual([1, -8, -1]);
    expect(R.excess.filter((e) => e > 0).length).toBe(3);
  });
  it("X ≈ 12.4% and Y ≈ 12.0% a year; year 2: X ₹1,305, reordered ₹972, Y ₹1,232", () => {
    expect(cagr(Y.x)).toBeCloseTo(12.44, 1);
    expect(cagr(Y.y)).toBeCloseTo(11.99, 1);
    expect([...Y.xReorder].sort()).toEqual([...Y.x].sort());
    expect(Math.round(grow(Y.start, Y.x.slice(0, 2)))).toBe(1305);
    expect(Math.round(grow(Y.start, Y.xReorder.slice(0, 2)))).toBe(972);
    expect(Math.round(grow(Y.start, Y.y.slice(0, 2)))).toBe(1232);
  });
  it("−30% needs about +42.9%; +30% leaves ₹90 short; Question 5 = ₹600", () => {
    expect((1 / 0.7 - 1) * 100).toBeCloseTo(42.86, 1);
    expect(Math.round(1000 - 700 * 1.3)).toBe(90);
    expect(50000 * 0.012).toBe(600);
  });
  it("factsheet: M ahead over 1 year, behind over 3 and 5; Question 4 order R, P, S, Q", () => {
    expect(S.m.returns.map((r) => Math.sign(r.fund - r.bench))).toEqual([1, -1, -1]);
    const q4 = { q: 18 - 20, s: 11.5 - 12, r: 16 - 14, p: 13 - 12 };
    expect(Object.keys(q4).sort((a, b) => q4[b] - q4[a])).toEqual(["r", "p", "s", "q"]);
    expect(new Set(S.compare.map((r) => r.win))).toEqual(new Set(["m", "n", "tie"]));
  });
});
