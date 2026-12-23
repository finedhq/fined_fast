// TA Course 1 · Module 5: every number in the text matches the made-up data.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { barsFor } from "../../livechart/series";
import { COIN_LINE, DABBA, TREND_PARTS } from "../../livechart/taSeries";
import { DIPS, PEAKS } from "./taC1M5Figures";

const cards = JSON.parse(readFileSync(new URL("../../../../../fined_backend/tests/course_safety/fixtures/ta_c1_m5_cards.json", import.meta.url), "utf8"));
const red = (b) => b.close < b.open;
const falling = (v) => v.every((x, i) => !i || x < v[i - 1]);
const localTop = (i) => DABBA.slice(Math.max(0, i - 4), i + 5).every((b) => b.high <= DABBA[i].high);
const localLow = (i) => DABBA.slice(Math.max(0, i - 4), i + 5).every((b) => b.low >= DABBA[i].low);

describe("TA C1 M5", () => {
  it("every bar is a real candle on 24 full weeks", () => {
    expect(DABBA).toHaveLength(120);
    DABBA.forEach((b) => expect(b.high >= Math.max(b.open, b.close) && b.low <= Math.min(b.open, b.close)).toBe(true));
    expect(barsFor({ series: "dabba", tf: "1W" })).toHaveLength(24);
  });
  it("the downtrend's peaks and dips", () => {
    expect(PEAKS.map((i) => DABBA[i].high)).toEqual([91.9, 86.4, 78.8]);
    expect(DIPS.map((i) => DABBA[i].low)).toEqual([87.3, 80.9, 74.5]);
    expect(PEAKS.every(localTop) && DIPS.every(localLow)).toBe(true);
    expect(falling(PEAKS.map((i) => DABBA[i].high)) && falling(DIPS.map((i) => DABBA[i].low))).toBe(true);
  });
  it("sideways stays near ₹69 to ₹75", () => {
    const f = DABBA.slice(TREND_PARTS.flat[0], TREND_PARTS.flat[1] + 1);
    expect(Math.min(...f.map((b) => b.low))).toBe(68.5);
    expect(Math.max(...f.map((b) => b.high))).toBe(75.7);
  });
  it("the uptrend's dips, and its weak last days", () => {
    expect([80, 92, 105].map((i) => DABBA[i].low)).toEqual([69.7, 73.6, 79.5]);
    expect(DABBA.slice(116).map((b) => b.close)).toEqual([89.8, 88.8, 88.8, 88.2]);
  });
  it("6 March and the days before it", () => {
    expect(DABBA[44].time).toBe("2026-03-06");
    expect(red(DABBA[44])).toBe(false);
    expect(DABBA.slice(39, 44).every(red)).toBe(true);
    expect([Math.round(DABBA[0].open), Math.round(DABBA[43].close)]).toEqual([96, 70]);
  });
  it("six red days to 9 April, then the turn", () => {
    expect(DABBA[68].time).toBe("2026-04-09");
    expect(DABBA.slice(63, 69).every(red)).toBe(true);
    expect(red(DABBA[62])).toBe(false);
    expect(Math.min(...DABBA.slice(63).map((b) => b.low))).toBe(69);
  });
  it("the coin line's last stretch climbs", () => {
    expect(COIN_LINE).toHaveLength(90);
    expect(COIN_LINE.at(-1) - COIN_LINE[57]).toBeGreaterThan(4);
  });
  it("the falling-weeks question accepts exactly the downtrend's weeks", () => {
    const q = cards.find((c) => c.format === "chart_pick");
    const weeks = barsFor({ series: "dabba", until: TREND_PARTS.down[1], tf: "1W" }).map((b) => b.time);
    expect([...q.accept].sort()).toEqual(weeks);
  });
});
