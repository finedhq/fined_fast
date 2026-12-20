// WinterArc Day 22 v2 "Introduction to Technical Analysis" (built
// 2026-12-10). Owner rule: made-up charts only, no real stock, no "buy
// signal" wording. Kulhad*'s prices come from kulhadPrices.js (RISE60, with
// results day at index 37 on five times the volume); the coin chart is 60
// seeded coin flips (COIN60). Business numbers carry on from Days 16–18.
import { COIN60 } from "./kulhadPrices";

const lo = COIN60.indexOf(Math.min(...COIN60));
const hi = COIN60.indexOf(Math.max(...COIN60));

// Chapter 1 · "Two ways to look" (TwoLenses.jsx)
export const WA22V2_CH1_LENS = {
  business: [
    { label: "Net profit", value: "₹3 crore*" },
    { label: "P/E", value: "25*" },
    { label: "Bank loan", value: "₹10 crore*" },
  ],
  questions: [
    { id: "q1", text: "Is profit growing?", lens: "biz" },
    { id: "q2", text: "Did the price bounce off ₹55 before?", lens: "chart" },
    { id: "q3", text: "How much does it owe?", lens: "biz" },
    { id: "q4", text: "How many shares traded yesterday?", lens: "chart" },
    { id: "q5", text: "Do customers keep coming back?", lens: "biz" },
    { id: "q6", text: "Is the price above last month's high?", lens: "chart" },
  ],
  people: [
    { id: "long", label: "Investing monthly for 15 years", lean: "biz" },
    { id: "short", label: "Trading over a few days", lean: "chart" },
  ],
  notes: ["Kulhad* through two lenses.", "Tap a question, then the lens that asks it.", "Two people, two time frames."],
  texts: {
    biz: "Business lens",
    chart: "Chart lens",
    flip: "Flip the lens",
    biz_out: "The business lens: what Kulhad earns and owes.",
    chart_out: "The chart lens: what its share price did, day by day.",
    pick: "Tap a question, then a lens.",
    wrong: "Not that lens. Is it about the company, or about its price?",
    sorted: "Business questions come from the accounts. Chart questions come from past prices and volume.",
    guess_first: "Guess in the story first, then see who leans on what.",
    people_out: "Usually: the longer the wait, the more the business matters. Many people look at both.",
  },
};

// Chapter 2 · "What a chart shows" (ChartParts.jsx)
export const WA22V2_CH2_PARTS = {
  notes: ["Kulhad's last 60 days*.", "Volume under the line*. Tap a day.", "Results day*."],
  texts: {
    axes: "Time runs along the bottom, price up the side. Press Draw.",
    draw: "Draw",
    again: "Draw again",
    drawn: "About ₹50 to about ₹64 in 60 days, with wobbles all the way.",
    tap: "Tap a day on the chart, or use the arrows.",
    day: "Day {n}: closed at ₹{c}, {v} thousand shares traded*.",
    guess_first: "Guess in the story first, then find the tall bar.",
    results: "Results",
    results_out: "Day {n}, results day: {v} thousand shares traded*, about five times a normal day. Busy, not bullish or bearish on its own.",
  },
};

// Chapter 3 · "What a chart can't tell you" (CoinChart.jsx)
export const WA22V2_CH3_COIN = {
  fake: [
    { i: lo, label: "\"support\"?", at: "close" },
    { i: hi, label: "\"breakout\"?", at: "close" },
  ],
  notes: ["Heads +₹1, tails −₹1, starting at ₹57.", "Kulhad*, or coin flips?", "Names traders use, drawn by chance."],
  texts: {
    flip: "Flip 60 times",
    again: "Flip again",
    flipped: "No company, no news, just a coin. It still has runs, dips and climbs.",
    tagA: "Kulhad* (made-up prices)",
    tagB: "Pure coin flips",
    guess_first: "Guess in the story first, then reveal.",
    reveal: "A is Kulhad's made-up line, B is coin flips. Hard to tell apart, which is the point.",
    careful: "Random flips drew a \"support\" and a \"breakout\". A shape on a chart is a clue at best, never proof of what comes next.",
  },
};
