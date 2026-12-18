// Made-up Kulhad Co.* price series for the WinterArc technical-analysis days
// (22–24). Nothing here is a real stock. Every series is built from a list of
// closing prices plus seeded wicks and volumes, so it is the same on every
// load and can be tested (winterarcDays1630.test.js).
import { mulberry32 } from "./winterarcDays815Math";

const round = (v) => Math.round(v * 10) / 10;

/** Days {o, h, l, c, v} from closes: open near the last close, wicks and volume seeded. */
export function ohlc(closes, { seed = 1, start = closes[0], vol = 100, spikes = {} } = {}) {
  const rnd = mulberry32(seed);
  let prev = start;
  return closes.map((c, i) => {
    const o = round(prev + (rnd() - 0.5) * 0.8);
    const top = Math.max(o, c);
    const bot = Math.min(o, c);
    const h = round(top + rnd() * 1.2);
    const l = round(bot - rnd() * 1.2);
    const v = Math.round(vol * (0.6 + rnd() * 0.8) * (spikes[i] || 1));
    prev = c;
    return { o, h, l, c: round(c), v };
  });
}

/** Closes that move from a to b over n days with a seeded wobble. */
export function walk(a, b, n, { seed = 1, wobble = 1 } = {}) {
  const rnd = mulberry32(seed);
  return Array.from({ length: n }, (_, i) => round(a + ((b - a) * (i + 1)) / n + (rnd() - 0.5) * 2 * wobble));
}

/** Joins legs [[from, to, days], ...] into one close series. */
export function legs(list, seed = 1, wobble = 0.8) {
  return list.flatMap(([a, b, n], k) => walk(a, b, n, { seed: seed + k, wobble }));
}

/** A coin-flip price: heads +step, tails −step. */
export function coinWalk(n, { seed = 7, start = 57, step = 1 } = {}) {
  const rnd = mulberry32(seed);
  let p = start;
  return Array.from({ length: n }, () => {
    p += rnd() < 0.5 ? step : -step;
    return p;
  });
}

/** Simple moving average of closes (null until there are n days). */
export function sma(closes, n) {
  return closes.map((_, i) => (i + 1 < n ? null : round(closes.slice(i + 1 - n, i + 1).reduce((s, v) => s + v, 0) / n)));
}

/** RSI over n days (Wilder's smoothing); null until enough days. */
export function rsi(closes, n = 14) {
  const out = closes.map(() => null);
  let gain = 0;
  let loss = 0;
  for (let i = 1; i < closes.length; i += 1) {
    const d = closes[i] - closes[i - 1];
    const g = Math.max(0, d);
    const l = Math.max(0, -d);
    if (i <= n) {
      gain += g / n;
      loss += l / n;
      if (i === n) out[i] = loss === 0 ? 100 : 100 - 100 / (1 + gain / loss);
    } else {
      gain = (gain * (n - 1) + g) / n;
      loss = (loss * (n - 1) + l) / n;
      out[i] = loss === 0 ? 100 : 100 - 100 / (1 + gain / loss);
    }
  }
  return out.map((v) => (v == null ? null : Math.round(v)));
}

// ── Day 22 ──────────────────────────────────────────────────────────────
/** 60 days, ₹50 → ₹64, results day (day 38) with five times the volume. */
export const RISE60 = ohlc(legs([[50, 55, 20], [55, 57, 17], [60, 64, 23]], 3, 0.9), { seed: 11, start: 50, spikes: { 37: 5 } });
export const RESULTS_DAY = 37;
export const COIN60 = coinWalk(60, { seed: 29, start: 57 });

// ── Day 23 ──────────────────────────────────────────────────────────────
/** One trading day as 20 ticks: opens ₹60, dips, runs up, closes ₹63. */
export const DAY_TICKS = [60, 59.6, 59.1, 58.8, 59.4, 60.2, 60.9, 61.3, 61.1, 61.8, 62.6, 63.4, 64.1, 63.8, 63.2, 62.9, 63.3, 62.8, 63.1, 63];
export const WEEK5 = [
  { d: "Mon", o: 60, h: 61.6, l: 59.4, c: 61, v: 90, story: "Calm day, a small rise." },
  { d: "Tue", o: 61, h: 65.5, l: 60.6, c: 61.4, v: 140, story: "Rose to ₹65.5, then got pushed back down: a long upper wick." },
  { d: "Wed", o: 61.4, h: 61.8, l: 57.2, c: 61.6, v: 150, story: "Fell to ₹57.2, then buyers lifted it back: a long lower wick." },
  { d: "Thu", o: 61.8, h: 65, l: 61.6, c: 64.8, v: 130, story: "Rose almost all day and closed near the top: a long green body." },
  { d: "Fri", o: 64.8, h: 65.1, l: 61, c: 61.4, v: 120, story: "Opened high, fell most of the day: a long red body." },
];
/** 60 days of an uptrend: higher highs and higher lows. */
export const TREND60 = ohlc(legs([[52, 57, 10], [57, 54.5, 6], [54.5, 61, 12], [61, 58, 6], [58, 65, 14], [65, 62, 6], [62, 67, 6]], 5, 0.5), { seed: 13, start: 52 });
export const TREND_SWINGS = { lows: [15, 33, 53], highs: [9, 27, 47] };
export const DOWN60 = ohlc(legs([[67, 62, 10], [62, 64.5, 6], [64.5, 58, 12], [58, 61, 6], [61, 55, 14], [55, 57, 6], [57, 53, 6]], 6, 0.5), { seed: 17, start: 67 });
export const FLAT60 = ohlc(legs([[60, 63, 10], [63, 58, 10], [58, 62.5, 10], [62.5, 58.5, 10], [58.5, 63, 10], [63, 60, 10]], 8, 0.5), { seed: 19, start: 60 });
/** Three years, weekly closes: a long rise, then the last 13 weeks dip. */
export const YEARS3 = [...legs([[30, 42, 52], [42, 50, 52], [50, 70, 39]], 21, 1.2), ...legs([[70, 63, 13]], 25, 0.8)];

// ── Day 24 ──────────────────────────────────────────────────────────────
/** 70 days bouncing between a ₹55 floor and a ₹72 ceiling. */
const rangeLegs = [[63, 71, 9], [71, 56, 13], [56, 71, 14], [71, 56, 13], [56, 70, 12], [70, 56, 9]];
export const RANGE70 = ohlc(legs(rangeLegs, 31, 0.4), { seed: 23, start: 63 });
export const FLOOR = 55;
export const CEILING = 72;
/** Two made-up endings after the price breaks below ₹55. */
export const BREAK_ON = ohlc(legs([[54, 50, 6], [50, 47, 8]], 41, 0.4), { seed: 29, start: 56 });
export const BREAK_BACK = ohlc(legs([[54, 53, 3], [53, 60, 11]], 43, 0.4), { seed: 31, start: 56 });
/** A break above ₹72, once on quiet volume and once on heavy volume. */
export const BREAKOUT = ohlc(legs([[64, 71, 12], [71, 75, 5], [75, 77, 5]], 47, 0.4), { seed: 37, start: 64 });
/** A double top: two peaks near ₹74 with a dip between, then a fall. */
export const DOUBLE_TOP = ohlc(legs([[60, 74, 14], [74, 66, 9], [66, 74, 9], [74, 62, 12]], 51, 0.4), { seed: 41, start: 60 });
/** The same shape that didn't follow through: after the second peak it climbs on. */
export const DOUBLE_FAIL = ohlc(legs([[60, 74, 14], [74, 66, 9], [66, 74, 9], [74, 69, 4], [69, 82, 10]], 51, 0.4), { seed: 41, start: 60 });
/** 90 days: up for 50, then down: for moving averages and RSI. */
export const TURN90 = ohlc(legs([[50, 75, 50], [75, 58, 40]], 61, 0.9), { seed: 43, start: 50 });
export const TURN_DAY = 49;
