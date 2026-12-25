// TA Course 1 · Module 4: every number in the text matches the made-up data.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DAILY, KULHAD_DAY } from "../../livechart/chartData";
import { barsFor } from "../../livechart/series";
import { AFTERNOON, DAY15, DAY30, flips, MONTHLY, SEP12, SEP4, WEEKLY } from "../../livechart/taSeries";

const cards = JSON.parse(readFileSync(new URL("../../../../../fined_backend/tests/course_safety/fixtures/ta_c1_m4_cards.json", import.meta.url), "utf8"));
const day = (t) => DAILY.find((b) => b.time === t);
const week = (t) => WEEKLY.find((b) => b.time === t);
const month = (t) => MONTHLY.find((b) => b.time === t);
const red = (b) => b.close < b.open;
const sum = (bars) => ({ open: bars[0].open, high: Math.max(...bars.map((b) => b.high)), low: Math.min(...bars.map((b) => b.low)), close: bars.at(-1).close, volume: bars.reduce((s, b) => s + b.volume, 0) });

describe("TA C1 M4", () => {
  it("shorter candles add up to the daily bar", () => {
    for (const [bars, d] of [[DAY15, DAILY[139]], [DAY30, DAILY[139]], [SEP4, day("2025-09-04")], [SEP12, day("2025-09-12")]]) {
      const { open, high, low, close, volume } = d;
      expect(sum(bars)).toEqual({ open, high, low, close, volume });
      bars.forEach((b) => expect(b.high >= Math.max(b.open, b.close) && b.low <= Math.min(b.open, b.close)).toBe(true));
    }
    expect([KULHAD_DAY.length, DAY15.length, DAY30.length]).toEqual([75, 25, 13]);
  });
  it("the folded week and the green August", () => {
    const w = week("2025-09-01");
    expect([w.open, w.high, w.low, w.close]).toEqual([75.8, 76.9, 73.7, 74.9]);
    const a = month("2025-08-01");
    expect([a.open, a.high, a.close]).toEqual([73.4, 82.1, 76.1]);
  });
  it("four months: 89 daily candles, 4 monthly", () => {
    expect(barsFor({ from: 129, until: 217 })).toHaveLength(89);
    expect(barsFor({ from: 129, until: 217, tf: "1M" }).map((b) => b.time)).toEqual(["2025-07-01", "2025-08-01", "2025-09-01", "2025-10-01"]);
  });
  it("noise: the afternoon, and changes of direction by candle size", () => {
    expect(flips(AFTERNOON.map((b) => b.close))).toBe(13);
    expect([AFTERNOON[0].open, AFTERNOON.at(-1).close]).toEqual([69.6, 69.8]);
    expect([KULHAD_DAY, DAY15, DAY30].map((x) => flips(x.map((b) => b.close)))).toEqual([28, 6, 2]);
  });
  it("12 September rose while seven weeks in a row fell", () => {
    expect([SEP12[2].low, SEP12.at(-1).close]).toEqual([71.8, 73.3]);
    const reds = WEEKLY.filter((b) => b.time >= "2025-08-18" && b.time <= "2025-09-29");
    expect(reds).toHaveLength(7);
    expect(reds.every(red)).toBe(true);
    expect(red(week("2025-08-11")) || red(week("2025-10-06"))).toBe(false);
    expect(reds.at(-1).close).toBe(67.9);
    expect(barsFor({ from: 129, until: 182, tf: "1W" }).slice(-4).every(red)).toBe(true);
    expect(day("2025-10-31").close).toBe(75.1);
  });
  it("early and jumpy, or calm and late", () => {
    const climb = DAILY.slice(139, 167);
    expect([climb[0].time, climb.at(-1).time]).toEqual(["2025-07-15", "2025-08-21"]);
    expect(climb.filter(red)).toHaveLength(8);
    expect(red(day("2025-08-22"))).toBe(true);
    expect([red(month("2025-07-01")), red(month("2025-08-01")), red(month("2025-09-01"))]).toEqual([false, false, true]);
    expect(day("2025-09-30").close).toBe(67.3);
  });
  it("the peak week question", () => {
    const q = cards.find((c) => c.format === "chart_pick");
    const top = (tf) => barsFor({ ...q.chart, tf }).reduce((m, b) => (b.high > m.high ? b : m));
    expect(q.accept).toEqual([top("1W").time, top("1D").time]);
    expect([top("1W").high, top("1W").close, week("2025-08-11").close]).toEqual([82.1, 77, 80.2]);
  });
});
