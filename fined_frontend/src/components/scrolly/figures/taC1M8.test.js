// TA Course 1 · Module 8: every number in the text matches the made-up data.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { barsFor } from "../../livechart/series";
import { isStar, isUmbrella, TIFFIN, TIFFIN_Q, UMBRELLA } from "../../livechart/taSeries";
import { LONG_WICK, UMBRELLA_DAY } from "./ta/taSceneData";

const cards = JSON.parse(readFileSync(new URL("../../../../../fined_backend/tests/course_safety/fixtures/ta_c1_m8_cards.json", import.meta.url), "utf8"));
const four = (b) => [b.time, b.open, b.high, b.low, b.close];
const hits = (bars, f) => bars.flatMap((b, i) => (f(b) ? [i] : []));

describe("TA C1 M8", () => {
  it("every bar is a real candle, and only the planted days are umbrellas", () => {
    [...TIFFIN, ...TIFFIN_Q].forEach((b) => expect(b.high >= Math.max(b.open, b.close) && b.low <= Math.min(b.open, b.close)).toBe(true));
    expect(hits(TIFFIN, isUmbrella)).toEqual([UMBRELLA.fails, UMBRELLA.works, UMBRELLA.hanging, UMBRELLA.flat]);
    expect(isStar(TIFFIN[UMBRELLA.star])).toBe(true);
  });
  it("two hammers: the first fails, the second works", () => {
    expect(four(TIFFIN[16])).toEqual(["2026-04-28", 77.2, 78.3, 74.2, 78.2]);
    expect(TIFFIN[18].close).toBe(73.7);
    expect(four(TIFFIN[26])).toEqual(["2026-05-12", 67.4, 68.7, 64.2, 68.6]);
    expect(Math.min(...TIFFIN.slice(27, 37).map((b) => b.low))).toBeGreaterThan(64.2);
    expect(TIFFIN[36].close).toBeGreaterThan(75);
  });
  it("the hanging man that came to nothing", () => {
    expect(TIFFIN[41].time).toBe("2026-06-02");
    expect(Math.round(TIFFIN[25].close)).toBe(68);
    expect(TIFFIN[47].close).toBe(83.8);
  });
  it("the shooting star and the slide after it", () => {
    expect(four(TIFFIN[48])).toEqual(["2026-06-11", 85, 88.6, 83.9, 84]);
    expect(TIFFIN[57].close).toBe(74.9);
  });
  it("the umbrella in a sideways stretch", () => {
    expect(TIFFIN[67].time).toBe("2026-07-08");
    TIFFIN.slice(57).forEach((b) => expect(Math.abs(b.close - 75)).toBeLessThan(1));
  });
  it("the hammer question: two umbrellas, one after a fall", () => {
    const q = cards.find((c) => c.format === "chart_pick");
    const bars = barsFor(q.chart);
    const [top, low] = hits(bars, isUmbrella);
    expect(hits(bars, isUmbrella)).toHaveLength(2);
    expect(bars[top].time).toBe("2026-04-17");
    expect([bars[low].time]).toEqual(q.accept);
    expect(bars[low - 10].close).toBeGreaterThan(bars[low].close + 4);
    expect(bars[top - 9].close).toBeLessThan(bars[top].close - 4);
  });
  it("the drawn scenes' numbers", () => {
    const d = UMBRELLA_DAY;
    expect([d[0], Math.min(...d), Math.max(...d), d.at(-1)]).toEqual([60, 56.4, 61, 60.9]);
    expect(Math.round((d[0] - Math.min(...d)) * 10) / 10).toBe(LONG_WICK);
  });
});
