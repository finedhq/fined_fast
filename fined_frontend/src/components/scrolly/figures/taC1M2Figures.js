// Chart steps for Technical Analysis Course 1 · Module 2 (TaStage).
// Made-up Kulhad Co.* data (livechart/chartData.js): the year, and results
// day (15 Jul) as 75 five-minute bars (KULHAD_DAY).
import { DAY_LOW_AT, KULHAD_DAY } from "../../livechart/chartData";

const DAY = { series: "kulhad_day", tf: "5m", type: "line", show: { volume: false } };
const mark = (bars, i, text, color = "#1d4ed8", position = "aboveBar") => ({ time: bars[i].time, position, color, shape: position === "aboveBar" ? "arrowDown" : "arrowUp", text });

export const TA1M2_CH1 = { steps: [
  { view: "wheel" },
  { view: "assets" },
  { view: "assets", homework: true },
  { view: "calmwild" },
] };

export const TA1M2_CH2 = { steps: [
  { view: "pillars", pillar: 0 },
  { view: "pillars", pillar: 1 },
  { view: "pillars", pillar: 2 },
  { view: "pillars", pillar: 3, reveal: "c2s4" },
] };

export const TA1M2_CH3 = { steps: [
  { view: "chart", ...DAY, extras: [{ kind: "play", label: "Play the day", start: 2 }], note: "15 Jul*, one point every 5 minutes: 75 points." },
  { view: "chart", ...DAY, markers: [mark(KULHAD_DAY, 0, "Open ₹65.1*"), mark(KULHAD_DAY, KULHAD_DAY.length - 1, "Close ₹69.9*")], note: "The first price and the final price." },
  { view: "chart", ...DAY, type: "candles", until: 30, reveal: "c3s3", markers: [mark(KULHAD_DAY, DAY_LOW_AT, "Low ₹63.9* at 9:55", "#e11d48", "belowBar")], before: { markers: [] }, note: "The morning only, as candles." },
  { view: "ohlc" },
] };

export const TA1M2_CH4 = { steps: [
  { view: "pillars", pillar: 0, crack: true },
  { view: "pillars", pillar: 1, crack: true },
  { view: "pillars", pillar: 2, crack: true },
  { view: "pillars", pillar: 3, crack: true },
] };
