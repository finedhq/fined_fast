// TA Course 1 · Modules 2 and 3: cards, chart steps and made-up data agree.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DAILY, DAY_HIGH_AT, DAY_LOW_AT, KULHAD_DAY, KULHAD_M3, M3_CANDLES } from "../../livechart/chartData";
import { barsFor } from "../../livechart/series";
import * as M2 from "./taC1M2Figures";
import * as M3 from "./taC1M3Figures";

const load = (n) => JSON.parse(readFileSync(new URL(`../../../../../fined_backend/tests/course_safety/fixtures/ta_c1_m${n}_cards.json`, import.meta.url), "utf8"));
const steps = (cards, cfgs) => cards.filter((c) => c.card_type === "narrative").forEach((c, i) => expect(cfgs[i].steps).toHaveLength(c.steps.length));
const hhmm = (s) => new Date(s * 1000).toISOString().slice(11, 16);

describe("TA C1 M2", () => {
  const cards = load(2);
  it("one chart step per text step", () => steps(cards, [M2.TA1M2_CH1, M2.TA1M2_CH2, M2.TA1M2_CH3, M2.TA1M2_CH4]));
  it("the five-minute day adds up to the daily bar", () => {
    const d = DAILY[139];
    expect(KULHAD_DAY).toHaveLength(75);
    expect(hhmm(KULHAD_DAY[0].time)).toBe("09:15");
    expect(hhmm(KULHAD_DAY[74].time)).toBe("15:25");
    expect(KULHAD_DAY[0].open).toBe(d.open);
    expect(KULHAD_DAY[74].close).toBe(d.close);
    expect(Math.max(...KULHAD_DAY.map((b) => b.high))).toBe(d.high);
    expect(Math.min(...KULHAD_DAY.map((b) => b.low))).toBe(d.low);
    expect(KULHAD_DAY.reduce((s, b) => s + b.volume, 0)).toBe(d.volume);
    expect([hhmm(KULHAD_DAY[DAY_LOW_AT].time), hhmm(KULHAD_DAY[DAY_HIGH_AT].time)]).toEqual(["09:55", "13:35"]);
    expect(KULHAD_DAY.filter((b) => b.high === d.high)).toHaveLength(1);
    expect(KULHAD_DAY.filter((b) => b.low === d.low)).toHaveLength(1);
    KULHAD_DAY.forEach((b) => expect(b.high >= Math.max(b.open, b.close) && b.low <= Math.min(b.open, b.close)).toBe(true));
  });
  it("the high question's answer band holds the high and nothing else does", () => {
    const q = cards.find((c) => c.format === "chart_pick");
    const band = (p) => q.bands.find((b) => p >= b.lo && p < b.hi).id;
    expect(band(70.5)).toBe("hi");
    expect(q.accept).toEqual(["hi"]);
    expect(band(DAILY[139].close)).not.toBe("hi");
  });
  it("January to April", () => {
    expect(DAILY[0].close).toBeLessThan(49);
    expect(DAILY.find((b) => b.time.startsWith("2025-04")).close).toBeLessThan(60);
    expect(DAILY.filter((b) => b.time.startsWith("2025-04")).some((b) => b.close > 60)).toBe(true);
  });
});

describe("TA C1 M3", () => {
  const cards = load(3);
  const by = (t) => KULHAD_M3.find((b) => b.time === t);
  const body = (b) => Math.round((b.close - b.open) * 10) / 10;
  it("one chart step per text step", () => steps(cards, [M3.TA1M3_CH1, M3.TA1M3_CH2, M3.TA1M3_CH3, M3.TA1M3_CH4, M3.TA1M3_CH5]));
  it("every bar is a real candle and opens near the last close", () => {
    KULHAD_M3.forEach((b, i) => {
      expect(b.high >= Math.max(b.open, b.close) && b.low <= Math.min(b.open, b.close)).toBe(true);
      if (i) expect(Math.abs(b.open - KULHAD_M3[i - 1].close)).toBeLessThanOrEqual(0.2);
    });
  });
  it("the numbers quoted in the text", () => {
    expect([by("2024-11-12").open, by("2024-11-12").high, by("2024-11-12").low, by("2024-11-12").close]).toEqual([46.3, 49.1, 46.1, 48.9]);
    expect([by("2024-11-19").open, by("2024-11-19").close]).toEqual([48.7, 46.3]);
    expect(Math.round((by("2024-11-19").high - by("2024-11-19").low) * 10) / 10).toBe(2.8);
    expect(Math.round((by("2024-11-18").close - by("2024-11-19").close) * 10) / 10).toBe(2.4);
    expect(Math.round((by("2024-11-22").high - by("2024-11-22").low) * 10) / 10).toBe(0.9);
    expect([by("2024-11-22").open, by("2024-11-22").close]).toEqual([46.5, 46.6]);
    expect([by("2024-11-27").open, by("2024-11-27").high, by("2024-11-27").low, by("2024-11-27").close]).toEqual([46.6, 46.9, 44.3, 46.8]);
    expect(by("2024-11-07").high).toBe(47.6);
    expect(Math.max(...KULHAD_M3.map((b) => b.close))).toBe(49.6);
    expect(KULHAD_M3.at(-1).close).toBe(47.7);
  });
  it("each planted candle is the only one of its kind", () => {
    const bodies = KULHAD_M3.map(body);
    expect(bodies.indexOf(Math.max(...bodies))).toBe(M3_CANDLES.longGreen);
    expect(bodies.indexOf(Math.min(...bodies))).toBe(M3_CANDLES.longRed);
    const abs = bodies.map(Math.abs);
    expect(abs.indexOf(Math.min(...abs))).toBe(M3_CANDLES.small);
    expect(abs.filter((x) => x === Math.min(...abs))).toHaveLength(1);
  });
  it("the buyers' best day question", () => {
    const q = cards.find((c) => c.format === "chart_pick");
    const bars = barsFor(q.chart);
    const best = bars.reduce((m, b) => (body(b) > body(m) ? b : m));
    expect(q.accept).toEqual([best.time]);
  });
});
