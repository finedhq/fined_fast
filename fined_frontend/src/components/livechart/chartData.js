// Made-up Kulhad Co.* daily prices for the live-chart demo. Not a real stock.
// Seeded, so every load is identical and tasks can be graded against it.
import { legs, ohlc } from "../scrolly/figures/kulhadPrices";

const round = (v) => Math.round(v * 10) / 10;

// Story: slow rise → range between ~₹58 support and ~₹66 resistance →
// results day: one big green candle through the ceiling on ~5× volume →
// run to ~₹82 → one sharp red day on heavy volume → slide back to the
// old ceiling (~₹67), which holds as a floor → recovery.
const CLOSES = legs(
  [
    [48, 52, 30],
    [52, 58, 30],
    [58, 65.5, 18],
    [65.5, 58.5, 16],
    [58.5, 65.8, 16],
    [65.8, 58.6, 15],
    [58.6, 65.4, 14],
    [65.4, 69.6, 1], // results day (index 139)
    [69.6, 72, 9],
    [72, 82, 18],
    [82, 77.4, 1], // the sharp red day (index 167)
    [77.4, 74, 13],
    [74, 67, 14],
    [67, 76, 25],
  ],
  41,
  0.5,
);

export const BREAKOUT_INDEX = 139; // results day: first close above the ceiling
export const CRASH_INDEX = 167;
export const SUPPORT = 58.5;
export const RESISTANCE = 66;

const raw = ohlc(CLOSES, { seed: 77, start: 48, vol: 100, spikes: { [BREAKOUT_INDEX]: 7, [BREAKOUT_INDEX + 1]: 2, [CRASH_INDEX]: 2.6 } });

/** Weekdays from 1 Jan 2025 as YYYY-MM-DD (the dates are made-up too). */
function tradingDays(n) {
  const out = [];
  const d = new Date(Date.UTC(2025, 0, 1));
  while (out.length < n) {
    const wd = d.getUTCDay();
    if (wd !== 0 && wd !== 6) out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

// Day 23's teaching candles, planted in the sideways stretch (closes kept,
// so the line and every Day 22 answer stay the same). Each one is the only
// candle of its kind in the Day 23 window (WEEK_RANGE).
export const WEEK_RANGE = [100, 118];
export const CANDLES = { upperWick: 104, lowerWick: 106, thin: 109, longGreen: 111, longRed: 113 };
const shape = (b, f) => Object.assign(b, f(b.c));
shape(raw[CANDLES.upperWick], (c) => ({ o: round(c - 0.9), h: round(c + 4), l: round(c - 1.1) }));
shape(raw[CANDLES.lowerWick], (c) => ({ o: round(c - 0.9), h: round(c + 0.2), l: round(c - 4.2) }));
shape(raw[CANDLES.thin], (c) => ({ o: c, h: round(c + 1.4), l: round(c - 1.5) }));
shape(raw[CANDLES.longGreen], (c) => ({ o: round(c - 2.8), h: round(c + 0.2), l: round(c - 3) }));
shape(raw[CANDLES.longRed], (c) => ({ o: round(c + 2.8), h: round(c + 3), l: round(c - 0.2) }));
// Every other candle in the window gets a visible body (≥ ₹0.5), so the
// planted thin-body day is the only one.
for (let i = WEEK_RANGE[0]; i <= WEEK_RANGE[1]; i += 1) {
  const b = raw[i];
  if (Object.values(CANDLES).includes(i) || Math.abs(b.c - b.o) >= 0.5) continue;
  b.o = round(b.c + (i % 2 ? 0.6 : -0.6));
  b.h = round(Math.max(b.h, b.o + 0.2));
  b.l = round(Math.min(b.l, b.o - 0.2));
}

const days = tradingDays(raw.length);
export const DAILY = raw.map((b, i) => ({ time: days[i], open: b.o, high: b.h, low: b.l, close: b.c, volume: b.v * 1000 }));

/** Groups daily bars into weeks or months. */
export function aggregate(bars, tf) {
  if (tf !== "1W" && tf !== "1M") return bars; // 1D, and intraday series as they are
  const key = (t) => {
    if (tf === "1M") return t.slice(0, 7);
    const d = new Date(`${t}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    return d.toISOString().slice(0, 10);
  };
  const groups = new Map();
  bars.forEach((b) => {
    const k = key(b.time);
    const g = groups.get(k);
    if (!g) groups.set(k, { ...b, time: tf === "1M" ? `${k}-01` : k });
    else {
      g.high = Math.max(g.high, b.high);
      g.low = Math.min(g.low, b.low);
      g.close = b.close;
      g.volume += b.volume;
    }
  });
  return [...groups.values()];
}

// TA Course 1 · Module 2: Kulhad's* results day (15 Jul, DAILY[139]) as 75
// five-minute bars, 9:15 to 3:30. Its open, high, low, close and volume add
// up exactly to that day's daily bar. Times are seconds, written as clock
// time (UTC is used as the clock, so the axis reads 09:15 … 15:25).
function intradayDay(day, path) {
  const start = Date.UTC(2025, 6, 15, 9, 15) / 1000;
  const n = path.length - 1;
  const w = Array.from({ length: n }, (_, i) => 1 + ((i * 37) % 11) / 10 + (i >= 33 && i <= 40 ? 3 : 0));
  const total = w.reduce((a, b) => a + b, 0);
  let left = day.volume;
  return Array.from({ length: n }, (_, i) => {
    const o = path[i];
    const c = path[i + 1];
    const v = i === n - 1 ? left : Math.round((day.volume * w[i]) / total / 100) * 100;
    left -= v;
    return { time: start + i * 300, open: o, high: round(Math.max(o, c) + ((i * 7) % 3) / 10), low: round(Math.min(o, c) - ((i * 5) % 3) / 10), close: c, volume: v };
  });
}
// The path: a dip to the low before 10, a quiet morning, results at noon,
// a jump, the high around 1:30, a slight fade into the close.
const DAY_PATH = [65.1, ...legs([[65.1, 64.2, 9], [64.2, 65.4, 24], [65.4, 69.2, 8], [69.2, 70.2, 12], [70.2, 69.9, 22]], 91, 0.15)];
const DAY_RAW = intradayDay(DAILY[139], DAY_PATH);
// Pin the day's extremes to the daily bar: low ₹63.9* at 9:55, high ₹70.5* at 1:35.
DAY_RAW[8].low = 63.9;
DAY_RAW[52].high = 70.5;
DAY_RAW.forEach((b, i) => {
  if (i !== 8) b.low = Math.max(b.low, 64.0);
  if (i !== 52) b.high = Math.min(b.high, 70.4);
  b.low = Math.min(b.low, b.open, b.close);
  b.high = Math.max(b.high, b.open, b.close);
});
DAY_RAW[DAY_RAW.length - 1].close = DAILY[139].close;
export const KULHAD_DAY = DAY_RAW;
export const DAY_LOW_AT = 8;
export const DAY_HIGH_AT = 52;

// TA Course 1 · Module 3: four weeks of Kulhad* candles from Nov 2024, a
// fresh made-up month with five planted teaching candles. Each is the only
// one of its kind in the month (checked in taC1M3.test.js).
export const M3_CANDLES = { longGreen: 6, longRed: 11, small: 14, upperShadow: 3, lowerShadow: 17 };
function weekdaysFrom(y, m, d, n) {
  const out = [];
  const t = new Date(Date.UTC(y, m, d));
  while (out.length < n) {
    if (t.getUTCDay() % 6) out.push(t.toISOString().slice(0, 10));
    t.setUTCDate(t.getUTCDate() + 1);
  }
  return out;
}
// [open, high, low, close, volume in thousands], written by hand so each
// day opens near the last close and only the planted days stand out.
const M3_RAW = [
  [44.5, 44.6, 44.0, 44.1, 92], [44.1, 45.2, 43.8, 44.9, 104], [44.9, 45.4, 44.6, 45.2, 98],
  [45.1, 47.6, 44.9, 45.5, 131], [45.5, 45.9, 45.2, 45.8, 88], [45.8, 46.6, 45.5, 46.4, 101],
  [46.3, 49.1, 46.1, 48.9, 162], [48.9, 49.5, 48.6, 49.3, 117], [49.3, 49.8, 48.9, 49.6, 96],
  [49.6, 49.9, 48.9, 49.1, 93], [49.0, 49.4, 48.5, 48.7, 99], [48.7, 48.9, 46.1, 46.3, 171],
  [46.3, 46.5, 45.8, 46.0, 108], [46.0, 46.7, 45.7, 46.5, 94], [46.5, 46.9, 46.0, 46.6, 77],
  [46.6, 47.0, 46.0, 46.2, 89], [46.2, 46.8, 46.0, 46.7, 91], [46.6, 46.9, 44.3, 46.8, 128],
  [46.8, 47.6, 46.6, 47.4, 102], [47.4, 47.9, 47.1, 47.7, 97],
].map(([o, h, l, c, v]) => ({ o, h, l, c, v }));
const M3_DATES = weekdaysFrom(2024, 10, 4, M3_RAW.length);
export const KULHAD_M3 = M3_RAW.map((b, i) => ({ time: M3_DATES[i], open: b.o, high: b.h, low: b.l, close: b.c, volume: b.v * 1000 }));

export { round };
