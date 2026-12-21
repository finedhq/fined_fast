// TA Course 1 · Module 1: the card file, its chart figures and the made-up
// Kulhad* data agree. If the data changes, these catch every stale number.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DAILY } from "../../livechart/chartData";
import { barsFor } from "../../livechart/series";
import { TA1M1_CH1, TA1M1_CH2, TA1M1_CH3, TA1M1_CH4 } from "./taC1M1Figures";

const cards = JSON.parse(readFileSync(new URL("../../../../../fined_backend/tests/course_safety/fixtures/ta_c1_m1_cards.json", import.meta.url), "utf8"));
const day = (t) => DAILY.find((b) => b.time === t);
const pct = (a, b) => Math.round(((b - a) / a) * 1000) / 10;

describe("TA C1 M1 figures", () => {
  it("each chapter's figure has one chart step per text step", () => {
    const configs = { live1_ta1m1: TA1M1_CH1, live2_ta1m1: TA1M1_CH2, live3_ta1m1: TA1M1_CH3, live4_ta1m1: TA1M1_CH4 };
    const chapters = cards.filter((c) => c.card_type === "narrative");
    expect(chapters).toHaveLength(4);
    chapters.forEach((c) => expect(configs[c.figure.kind].steps).toHaveLength(c.steps.length));
  });
});

describe("TA C1 M1 numbers match the made-up data", () => {
  it("year start, peak, results day and the red day", () => {
    expect(DAILY[0].close).toBe(48.5);
    const peak = DAILY.reduce((m, b) => (b.close > m.close ? b : m));
    expect([peak.time, peak.close]).toEqual(["2025-08-21", 81.6]);
    expect(day("2025-07-14").close).toBe(65.1);
    expect([day("2025-07-15").close, day("2025-07-15").volume]).toEqual([69.9, 464000]);
    expect([day("2025-08-22").close, day("2025-08-22").volume]).toEqual([77, 341000]);
    expect(day("2025-10-01").close).toBe(67.1);
    expect(Math.round(pct(81.6, 67.1))).toBe(-18);
  });

  it("a usual day is about 99,000 shares", () => {
    const v = DAILY.map((b) => b.volume).sort((a, b) => a - b);
    expect(v[Math.floor(v.length / 2)]).toBe(99000);
    expect(464000 / 99000).toBeGreaterThan(4);
    expect(Math.round(341000 / 99000)).toBe(3);
  });

  it("the busiest-day question: its answer is the busiest day on its chart", () => {
    const q = cards.find((c) => c.format === "chart_pick");
    const bars = barsFor(q.chart);
    const top = bars.reduce((m, b) => (b.volume > m.volume ? b : m));
    expect(q.accept).toEqual([top.time]);
    expect(bars.length).toBeGreaterThanOrEqual(40);
    expect(bars.length).toBeLessThanOrEqual(90);
  });

  it("the practice plan's risk and hope", () => {
    expect(pct(70, 66)).toBe(-5.7);
    expect(pct(70, 78)).toBe(11.4);
  });
});
