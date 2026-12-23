// TA Course 1 · Module 7: every number in the text matches the made-up data.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { barsFor } from "../../livechart/series";
import { HIGH_DOWN, HIGH_UP, isSmallBody, LOW_DOWN, LOW_UP, PATANG, PATANG_DOJI, PATANG_TURNS, TOPS } from "../../livechart/taSeries";
import { HOLD, KITE, SAME_DOOR } from "./ta/taSceneData";
import { NEAR_TURN, SMALL } from "./taC1M7Figures";

const cards = JSON.parse(readFileSync(new URL("../../../../../fined_backend/tests/course_safety/fixtures/ta_c1_m7_cards.json", import.meta.url), "utf8"));
const bodyShare = (b) => Math.abs(b.close - b.open) / (b.high - b.low);

describe("TA C1 M7", () => {
  it("every bar is a real candle", () => {
    [PATANG, LOW_UP, LOW_DOWN, HIGH_UP, HIGH_DOWN].flat().forEach((b) => expect(b.high >= Math.max(b.open, b.close) && b.low <= Math.min(b.open, b.close)).toBe(true));
  });
  it("two endings share the same first 20 days", () => {
    expect(LOW_UP.slice(0, 20)).toEqual(LOW_DOWN.slice(0, 20));
    expect(HIGH_UP.slice(0, 20)).toEqual(HIGH_DOWN.slice(0, 20));
    expect(TOPS.every((i) => isSmallBody(LOW_UP[i]) && isSmallBody(HIGH_UP[i]))).toBe(true);
    expect([LOW_UP, LOW_DOWN, HIGH_UP, HIGH_DOWN].map((s) => s.at(-1).close)).toEqual([70.2, 51.2, 83, 63]);
    expect([LOW_UP[0].open, HIGH_UP[0].open].map(Math.round)).toEqual([74, 58]);
    expect(Math.round(LOW_UP[19].close - LOW_DOWN.at(-1).close)).toBe(9);
  });
  it("the doji of 6 April", () => {
    const b = PATANG[PATANG_DOJI[0]];
    expect([b.time, b.open, b.high, b.low, b.close]).toEqual(["2026-04-06", 64.2, 66.1, 62.3, 64.2]);
  });
  it("the doji question has one right day", () => {
    const q = cards.find((c) => c.format === "chart_pick");
    const shown = barsFor(q.chart);
    expect(shown.filter((b) => bodyShare(b) <= 0.1).map((b) => b.time)).toEqual(q.accept);
    const b = PATANG[PATANG_DOJI[1]];
    expect([b.time, b.open, b.high, b.low, b.close]).toEqual(["2026-04-28", 75.8, 77.9, 73.9, 75.9]);
    expect(Math.round(bodyShare(b) * 100)).toBe(3);
    expect(Math.round(bodyShare(PATANG.find((x) => x.time === "2026-05-06")) * 100)).toBe(16);
  });
  it("13 small bodies in 64 days, 4 of them next to a turn", () => {
    expect(PATANG).toHaveLength(64);
    expect([SMALL.length, NEAR_TURN.length]).toEqual([13, 4]);
    // each turn is the highest or lowest close for 8 days on both sides
    PATANG_TURNS.forEach((t) => {
      const near = PATANG.slice(Math.max(0, t - 8), t + 9).map((b) => b.close);
      expect([Math.max(...near), Math.min(...near)]).toContain(PATANG[t].close);
    });
  });
  it("the drawn scenes' numbers", () => {
    expect([KITE[0], Math.max(...KITE), Math.min(...KITE), KITE.at(-1)]).toEqual([64, 66.1, 61.9, 64.3]);
    expect([100 * HOLD.down, 50 * HOLD.down]).toEqual([300, 150]);
    expect(SAME_DOOR.o).toBe(SAME_DOOR.c);
  });
});
