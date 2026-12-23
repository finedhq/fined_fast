// TA Course 1 · Module 6: every number in the text matches the made-up data.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { barsFor } from "../../livechart/series";
import { MARU, MASALA } from "../../livechart/taSeries";
import { GAP, LOG, RISK, THREE, TUG } from "./ta/taSceneData";

const cards = JSON.parse(readFileSync(new URL("../../../../../fined_backend/tests/course_safety/fixtures/ta_c1_m6_cards.json", import.meta.url), "utf8"));
const r1 = (v) => Math.round(v * 10) / 10;
const tall = (b) => b.high - b.low;
const wickShare = (b) => (tall(b) - Math.abs(b.close - b.open)) / tall(b);
const ohlcOf = (i) => [MASALA[i].open, MASALA[i].high, MASALA[i].low, MASALA[i].close];
const isMaru = (b) => wickShare(b) <= 0.1 && tall(b) / b.close >= 0.01;

describe("TA C1 M6", () => {
  it("every bar is a real candle, and only the planted days are marubozus", () => {
    expect(MASALA).toHaveLength(80);
    MASALA.forEach((b) => expect(b.high >= Math.max(b.open, b.close) && b.low <= Math.min(b.open, b.close)).toBe(true));
    expect(MASALA.flatMap((b, i) => (isMaru(b) ? [i] : []))).toEqual([MARU.first, MARU.fails, MARU.bear, MARU.huge, MARU.shaken]);
  });
  it("the first marubozu and the day after", () => {
    expect(MASALA[14].time).toBe("2026-02-20");
    expect(ohlcOf(14)).toEqual([72, 75.1, 71.9, 75]);
    expect(MASALA[15].close).toBe(76.4);
    expect([r1(75 - 71.9), r1(76.4 - 71.9)]).toEqual([3.1, 4.5]);
  });
  it("the one that fails", () => {
    expect(MASALA[34].time).toBe("2026-03-20");
    expect(ohlcOf(34)).toEqual([80.1, 83.4, 80, 83.3]);
    expect(MASALA[35].close).toBeLessThan(MASALA[35].open);
    expect(MASALA[36].close).toBe(79.5);
  });
  it("the red one is the only accepted answer in its window", () => {
    const [bar, band] = cards.filter((c) => c.format === "chart_pick");
    const hits = barsFor(bar.chart).filter((b) => isMaru(b) && b.close < b.open).map((b) => b.time);
    expect(hits).toEqual(bar.accept);
    expect(ohlcOf(45)).toEqual([79, 79.1, 75.6, 75.7]);
    // the stop-loss question: the last candle's low sits in the accepted band
    const shown = barsFor(band.chart);
    const last = shown.at(-1);
    const right = band.bands.find((b) => b.id === band.accept[0]);
    expect(isMaru(last) && last.low >= right.lo && last.low < right.hi).toBe(true);
    expect(Math.max(...shown.map((b) => b.high))).toBeLessThan(band.bands[0].hi);
  });
  it("too small and too big", () => {
    expect([MASALA[53].time, MASALA[58].time]).toEqual(["2026-04-16", "2026-04-23"]);
    expect([r1(tall(MASALA[53])), r1((tall(MASALA[53]) / MASALA[53].close) * 100)]).toEqual([0.5, 0.7]);
    expect([r1(tall(MASALA[58])), r1((tall(MASALA[58]) / MASALA[58].close) * 100), r1(78 - 69.9)]).toEqual([8.2, 10.5, 8.1]);
  });
  it("stopped out, then it climbs", () => {
    expect(MASALA[63].time).toBe("2026-04-30");
    expect(ohlcOf(63)).toEqual([74, 77.1, 73.9, 77]);
    expect(MASALA.slice(64, 66).every((b) => b.low > 73.9)).toBe(true);
    expect(MASALA[66].low).toBe(73.6);
    expect(MASALA[79].close).toBe(84);
  });
  it("the drawn scenes' numbers", () => {
    const ends = (p) => [p[0], Math.max(...p), Math.min(...p), p.at(-1)];
    expect(ends(TUG.buy)).toEqual([72, 75.1, 71.9, 75]);
    expect(ends(TUG.sell)).toEqual([79, 79.1, 75.6, 75.7]);
    const share = THREE.map((b) => Math.round(((b.h - b.l - Math.abs(b.c - b.o)) / (b.h - b.l)) * 100));
    expect(share[1]).toBe(5);
    expect(Math.min(share[0], share[2])).toBeGreaterThan(40);
    expect([20, 100].map((n) => Math.round(n * RISK.perShare))).toEqual([62, 310]);
    expect([r1(GAP.entry - GAP.stop), r1(GAP.entry - GAP.morning)]).toEqual([3.1, 5.5]);
    expect([LOG.length, LOG.filter(Boolean).length]).toEqual([12, 7]);
  });
});
