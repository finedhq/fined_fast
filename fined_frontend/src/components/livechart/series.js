// Named made-up price series a card can ask for by `chart.series`
// (WinterArc Days 22–24). Every one is seeded, so a card's accepted
// answers (candle dates) stay right on every load. Nothing is a real stock.
import { coinWalk } from "../scrolly/figures/kulhadPrices";
import { aggregate, DAILY, KULHAD_DAY, KULHAD_M3 } from "./chartData";
import { DABBA, DAY15, DAY30, HIGH_DOWN, HIGH_UP, LOW_DOWN, LOW_UP, MASALA, PATANG, SEP12, SEP4, TIFFIN, TIFFIN_Q } from "./taSeries";

/** Coin-flip closes turned into candles on the same dates as Kulhad*. */
function coinBars(seed, start, n = DAILY.length) {
  const closes = coinWalk(n, { seed, start, step: 0.6 });
  let prev = start;
  return closes.map((c, i) => {
    const o = prev;
    prev = c;
    const wob = ((i * 7919 + seed) % 10) / 20;
    return { time: DAILY[i].time, open: o, high: Math.max(o, c) + wob, low: Math.min(o, c) - wob, close: c, volume: 80000 + ((i * 104729 + seed) % 50000) };
  });
}

const SERIES = {
  kulhad: DAILY,
  kulhad_day: KULHAD_DAY,
  kulhad_m3: KULHAD_M3,
  coin: coinBars(29, 57),
  // TA Course 1 · Module 4: results day in longer candles, and two rising days
  kulhad_day15: DAY15,
  kulhad_day30: DAY30,
  kulhad_sep4: SEP4,
  kulhad_sep12: SEP12,
  dabba: DABBA, // Module 5: a fall, a sideways stretch, a climb
  masala: MASALA, // Module 6: candles with almost no wicks
  // Module 7: small bodies, with two endings each after a fall and after a rise
  patang: PATANG,
  patang_low_up: LOW_UP,
  patang_low_down: LOW_DOWN,
  patang_high_up: HIGH_UP,
  patang_high_down: HIGH_DOWN,
  tiffin: TIFFIN, // Module 8: hammers, a hanging man, a shooting star
  tiffin_q: TIFFIN_Q,
};

// The made-up share name shown at the top left of the chart.
const SYMBOLS = { dabba: "DABBA FOODS*", masala: "MASALA MILLS*", tiffin: "TIFFIN HOUSE*", tiffin_q: "TIFFIN HOUSE*" };
export const symbolFor = (series) => (series?.startsWith("patang") ? "PATANG KITES*" : SYMBOLS[series]) || "KULHAD*";

/** The bars for a card: series, timeframe, and an optional window of bar indexes. */
export function barsFor(cfg = {}) {
  const daily = SERIES[cfg.series || "kulhad"] || DAILY;
  // `from` / `until`: first and last bar index to include (a question can
  // show only a window, so every tap lands on a day it grades)
  const cut = daily.slice(cfg.from ?? 0, cfg.until != null ? cfg.until + 1 : undefined);
  return aggregate(cut, cfg.tf || "1D");
}
