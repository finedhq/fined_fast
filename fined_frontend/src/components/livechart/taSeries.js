// Made-up price series for Technical Analysis Course 1 · Modules 4 to 8.
// Nothing here is a real share, and the dates are made-up too. Everything is
// written by hand or seeded, so accepted answers stay right on every load
// (checked in taC1M4.test.js to taC1M8.test.js).
import { coinWalk, legs, ohlc } from "../scrolly/figures/kulhadPrices";
import { aggregate, DAILY, KULHAD_DAY, round } from "./chartData";

// -- Module 4 · Timeframes --
/** Joins `k` bars into one (75 five-minute bars, k = 3 gives 25 fifteen-minute bars). */
export function join(bars, k) {
  const out = [];
  for (let i = 0; i < bars.length; i += k) {
    const g = bars.slice(i, i + k);
    out.push({ time: g[0].time, open: g[0].open, high: Math.max(...g.map((b) => b.high)), low: Math.min(...g.map((b) => b.low)), close: g[g.length - 1].close, volume: g.reduce((s, b) => s + b.volume, 0) });
  }
  return out;
}
export const DAY15 = join(KULHAD_DAY, 3); // 25 candles
export const DAY30 = join(KULHAD_DAY, 6); // 13 candles, the last one covers 15 minutes

/** One day in 15-minute candles from 25 closes. Its open, high, low, close
 *  and volume add up exactly to that day's daily bar. */
function day15(day, closes, lowAt, highAt) {
  const [y, m, d] = day.time.split("-").map(Number);
  const start = Date.UTC(y, m - 1, d, 9, 15) / 1000;
  let left = day.volume;
  const bars = closes.map((c, i) => {
    const o = i ? closes[i - 1] : day.open;
    const v = i === closes.length - 1 ? left : Math.round((day.volume / 25) * (0.7 + ((i * 37) % 7) / 10) / 100) * 100;
    left -= v;
    return { time: start + i * 900, open: o, high: Math.min(round(Math.max(o, c) + ((i * 7) % 3) / 10), round(day.high - 0.1)), low: Math.max(round(Math.min(o, c) - ((i * 5) % 3) / 10), round(day.low + 0.1)), close: c, volume: v };
  });
  bars[lowAt].low = day.low;
  bars[highAt].high = day.high;
  bars.forEach((b) => {
    b.high = Math.max(b.high, b.open, b.close);
    b.low = Math.min(b.low, b.open, b.close);
  });
  return bars;
}
// Two days that rose while the weeks around them fell.
export const SEP4 = day15(DAILY[176], [74.4, 74.0, 73.8, 74.0, 74.1, 74.0, 74.3, 74.5, 74.4, 74.6, 74.7, 74.9, 74.8, 75.0, 75.1, 75.0, 75.3, 75.4, 75.6, 75.5, 75.7, 75.8, 75.6, 75.5, 75.4], 2, 21);
export const SEP12 = day15(DAILY[182], [72.4, 72.1, 71.9, 72.0, 72.2, 72.1, 72.3, 72.4, 72.3, 72.5, 72.6, 72.5, 72.7, 72.8, 72.7, 72.9, 73.0, 72.9, 73.0, 73.1, 73.0, 73.2, 73.3, 73.2, 73.3], 2, 22);
export const WEEKLY = aggregate(DAILY, "1W");
export const MONTHLY = aggregate(DAILY, "1M");

/** How many times a run of closes changes direction. */
export function flips(closes) {
  let last = 0;
  let n = 0;
  for (let i = 1; i < closes.length; i += 1) {
    const d = Math.sign(round(closes[i] - closes[i - 1]));
    if (d && last && d !== last) n += 1;
    if (d) last = d;
  }
  return n;
}
/** 1 pm to 3 pm on results day, in 5-minute bars: a lot of wiggling, no progress. */
export const AFTERNOON = KULHAD_DAY.slice(45, 69);

/** Weekdays from a start date, as YYYY-MM-DD. */
function weekdays(from, n) {
  const out = [];
  const t = new Date(`${from}T00:00:00Z`);
  while (out.length < n) {
    if (t.getUTCDay() % 6) out.push(t.toISOString().slice(0, 10));
    t.setUTCDate(t.getUTCDate() + 1);
  }
  return out;
}
/** Closes → bars, with some days replaced by hand: plant = { index: [o, h, l, c, v] }. */
function series(closes, { from, seed, start, plant = {}, vol = 100 }) {
  const days = weekdays(from, closes.length);
  const fixed = closes.map((c, i) => (plant[i] ? plant[i][3] : c)); // the next day opens near a planted close
  return ohlc(fixed, { seed, start, vol }).map((b, i) => {
    const [o, h, l, c, v] = plant[i] || [b.o, b.h, b.l, b.c, b.v];
    return { time: days[i], open: o, high: h, low: l, close: c, volume: (v ?? b.v) * 1000 };
  });
}

// -- Module 5 · Trends: Dabba Foods*, 24 full weeks --
// 45 days down, 35 sideways, 40 up. SWINGS are the turning points.
export const TREND_PARTS = { down: [0, 44], flat: [45, 79], up: [80, 119] };
export const DABBA = series(
  legs(
    [
      [96, 88, 7], [88, 91.5, 4], [91.5, 82, 9], [82, 86, 4], [86, 75, 11], [75, 78, 4], [78, 69, 6],
      [71, 74, 6], [74, 69.8, 6], [69.8, 74, 6], [74, 69.6, 6], [69.6, 73.8, 6], [73.8, 70.4, 5],
      [70.4, 78, 9], [78, 75, 4], [75, 84, 9], [84, 80.5, 4], [80.5, 90, 10], [90, 88, 4],
    ],
    71,
    0.35,
  ),
  { from: "2026-01-05", seed: 53, start: 96.4, plant: { 44: [69.2, 71.3, 69, 71.1, 168] } },
);

// -- Module 6 · The marubozu: Masala Mills*, 16 weeks --
// Hand-placed days (index: what it is). Every other day is seeded.
export const MARU = { first: 14, after: 15, fails: 34, bear: 45, tiny: 53, huge: 58, shaken: 63, touch: 66 };
export const MASALA = series(
  legs(
    [
      [82, 72.4, 14], [75, 76.4, 2], [76.4, 84, 12], [84, 80.2, 6], [83, 79.5, 3], [79.5, 76, 5], [76, 78.8, 3],
      [76, 74.2, 2], [74.2, 70, 6], [70.4, 70.4, 1], [70.4, 70, 4], [78, 78, 1], [78, 74.2, 4], [77, 75, 4], [75, 84, 13],
    ],
    91,
    0.3,
  ),
  {
    from: "2026-02-02",
    seed: 67,
    start: 82.4,
    plant: {
      14: [72, 75.1, 71.9, 75, 190], 15: [75.2, 76.6, 74.9, 76.4, 130],
      34: [80.1, 83.4, 80, 83.3, 175], 35: [83, 83.6, 81.2, 81.6, 120], 36: [81.5, 82, 79.2, 79.5, 140],
      45: [79, 79.1, 75.6, 75.7, 185], 46: [75.5, 76.1, 73.9, 74.2, 125],
      53: [70, 70.5, 70, 70.5, 60], 58: [70, 78.1, 69.9, 78, 420],
      63: [74, 77.1, 73.9, 77, 170], 64: [77.1, 77.5, 75.4, 75.7, 110], 65: [75.6, 76, 74.3, 74.5, 105], 66: [74.4, 75.2, 73.6, 75, 115],
    },
  },
);

// -- Module 7 · Spinning tops and doji: Patang Kites* --
// The same first 20 days with two different endings, after a fall and after a rise.
export const TOPS = [17, 18, 19];
const TOPS_LOW = { 17: [60.4, 62.1, 58.9, 60.7, 90], 18: [60.6, 62, 59.2, 60.3, 85], 19: [60.4, 61.9, 59, 60.6, 95] };
const TOPS_HIGH = { 17: [73.1, 74.7, 71.5, 73.4, 90], 18: [73.3, 74.9, 71.8, 73, 85], 19: [73.1, 74.8, 71.6, 73.3, 95] };
const fork = (before, tail, plant, seed) => series(legs([before, [before[1], before[1], 3], tail], seed, 0.35), { from: "2026-03-02", seed, start: before[0], plant });
export const LOW_UP = fork([74, 60.6, 17], [61, 70, 14], TOPS_LOW, 31);
export const LOW_DOWN = fork([74, 60.6, 17], [60, 51, 14], TOPS_LOW, 31);
export const HIGH_UP = fork([58, 73, 17], [74, 83, 14], TOPS_HIGH, 37);
export const HIGH_DOWN = fork([58, 73, 17], [72.6, 63, 14], TOPS_HIGH, 37);
/** Arjun's limits: body at most a quarter of the height, and a wick of at least a quarter on both sides. */
export function isSmallBody({ open, high, low, close }) {
  const q = (high - low) / 4 + 1e-9;
  return Math.abs(close - open) <= q && high - Math.max(open, close) >= q - 2e-9 && Math.min(open, close) - low >= q - 2e-9;
}
// 64 days with four turns and two planted doji.
export const PATANG_TURNS = [13, 25, 41, 53];
export const PATANG_DOJI = [25, 41];
export const PATANG = series(legs([[60, 72, 14], [72, 64.2, 12], [64.2, 75.8, 16], [75.8, 68, 12], [68, 74, 10]], 47, 0.4), {
  from: "2026-03-02", seed: 71, start: 60, plant: { 25: [64.2, 66.1, 62.3, 64.2, 105], 41: [75.8, 77.9, 73.9, 75.9, 110] },
});

// -- Module 8 · One long wick: Tiffin House* --
export const UMBRELLA = { fails: 16, works: 26, hanging: 41, star: 48, flat: 67 };
export const TIFFIN = series(
  legs(
    [
      [90, 78, 16], [78.2, 73.7, 3], [73.7, 68, 7], [68.6, 70.2, 2], [70.2, 80, 13], [80, 80, 1], [80, 84, 6],
      [84, 82.2, 2], [82, 75, 8], [75, 75.4, 9], [75.4, 75, 9],
    ],
    59,
    0.3,
  ),
  {
    from: "2026-04-06",
    seed: 83,
    start: 90.3,
    plant: {
      16: [77.2, 78.3, 74.2, 78.2, 150], 17: [78, 78.2, 75.8, 76.1, 110], 18: [76, 76.3, 73.4, 73.7, 125],
      26: [67.4, 68.7, 64.2, 68.6, 160], 27: [68.8, 70.4, 68.5, 70.2, 120],
      41: [80.4, 80.6, 76.9, 79.6, 140], 48: [85, 88.6, 83.9, 84, 165], 49: [83.8, 84.1, 81.9, 82.2, 130],
      67: [74.9, 75.9, 72.2, 75.8, 100],
    },
  },
);
/** For the question: the same shape once after a climb and once after a fall. */
export const TIFFIN_Q = series(legs([[60, 67, 9], [66.6, 66.6, 1], [66, 57.5, 12], [57.8, 57.8, 1], [58.5, 65, 12]], 61, 0.3), {
  from: "2026-04-06", seed: 89, start: 60, plant: { 9: [67.2, 67.5, 64.2, 66.6, 120], 22: [56.9, 57.9, 54.2, 57.8, 150] },
});
const partsOf = ({ open, high, low, close }) => {
  const body = Math.abs(close - open);
  return { body, up: high - Math.max(open, close), low: Math.min(open, close) - low, tall: high - low };
};
/** Arjun's limits: the long wick at least twice the body, the other wick at most a tenth of the height, at least 2% tall. */
export const isUmbrella = (b) => {
  const p = partsOf(b);
  return p.low >= 2 * p.body - 1e-9 && p.up <= p.tall / 10 + 1e-9 && p.tall / b.close >= 0.02;
};
export const isStar = (b) => {
  const p = partsOf(b);
  return p.up >= 2 * p.body - 1e-9 && p.low <= p.tall / 10 + 1e-9 && p.tall / b.close >= 0.02;
};

/** 90 coin tosses: heads +₹0.6*, tails −₹0.6*. Nothing else moves this line. */
export const COIN_LINE = coinWalk(90, { seed: 29, start: 57, step: 0.6 });
