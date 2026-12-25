import { storyEvents } from "./storyEvents";
import { describe, expect, it } from "vitest";
import { barsFor } from "../../../components/livechart/series";
import { FIGURES } from "../../../components/scrolly/figures/registry";
import { fillOrder } from "../../../components/scrolly/figures/winterarcDays1630Math";
import cards from "./tryStoryCards.json";
import { TRY_CANDLE, TRY_DAY, TRY_INBOX, TRY_ORDERS, TRY_WINDOW } from "./tryFigures";

const data = (slug) => cards.find((c) => c.slug === `try-${slug}`).card_data;

describe("the /try story's analytics", () => {
  const at = (reached, checks, points) => ({ reached, checks, points });
  it("sends each event once", () => {
    const start = at({ "try-hero": true }, {}, 0);
    expect(storyEvents(cards, null, at({}, {}, 0))).toEqual([]);
    expect(storyEvents(cards, null, start)).toEqual([["try_start", {}]]);
    const right = at(start.reached, { "try-q1": "x" }, 10);
    expect(storyEvents(cards, start, right)).toEqual([["try_challenge", { challenge: 1, correct: "yes" }]]);
    const wrong = at(start.reached, { "try-q1": "x", "try-q2": "a" }, 10);
    expect(storyEvents(cards, right, wrong)).toEqual([["try_challenge", { challenge: 2, correct: "no" }]]);
    const done = at({ ...start.reached, "try-done": true }, wrong.checks, 10);
    expect(storyEvents(cards, wrong, done)).toEqual([["try_complete", { points: 10, answered: 2 }]]);
    expect(storyEvents(cards, done, done)).toEqual([]);
  });
});

describe("the /try story", () => {
  it("uses figures that exist, with no more steps than they draw", () => {
    cards.filter((c) => c.card_template === "narrative").forEach((c) => {
      const f = FIGURES[c.card_data.figure.kind];
      expect(f, c.slug).toBeTruthy();
      expect(c.card_data.steps.length).toBe(f.steps);
    });
  });
  it("22 August is the busiest day of the window the reader sees, and a fall", () => {
    const q = data("q1");
    expect([q.chart.from, q.chart.until]).toEqual([TRY_WINDOW.from, TRY_WINDOW.until]);
    const bars = barsFor(q.chart);
    const top = [...bars].sort((a, b) => b.volume - a.volume)[0];
    expect(top.time).toBe(TRY_DAY);
    expect(q.accept).toEqual([TRY_DAY]);
    expect(top).toMatchObject({ open: 81.4, high: 81.7, low: 76.5, close: 77, volume: 341000 });
    expect([bars[0].time, bars.at(-1).time]).toEqual(["2025-08-01", "2025-09-19"]);
  });
  it("the played-back day matches the chart's candle", () => {
    const t = TRY_CANDLE.ticks;
    expect([t[0], Math.max(...t), Math.min(...t), t.at(-1)]).toEqual([81.4, 81.7, 76.5, 77]);
  });
  it("the orders fill as the text says", () => {
    const { filled, avg } = fillOrder(TRY_ORDERS.sellers, TRY_ORDERS.qty);
    expect(filled).toBe(10);
    expect(avg).toBeCloseTo(70.2);
    expect(fillOrder(TRY_ORDERS.sellers, 10, TRY_ORDERS.limitGuess).filled).toBe(0);
    expect(fillOrder(TRY_ORDERS.sellers, 10, 70.3).filled).toBe(10);
  });
  it("every trick shown is used by a message", () => {
    TRY_INBOX.tells.forEach((t) => expect(TRY_INBOX.messages.some((m) => m.tell === t.id)).toBe(true));
  });
});
