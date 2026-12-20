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
  if (tf === "1D") return bars;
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

export { round };
