// Chart steps for Technical Analysis Course 1 · Module 3 (TaStage):
// a made-up month of Kulhad Co.* candles, Nov 2024 (KULHAD_M3), drawn as a
// line, as bars and as candles.
import { KULHAD_M3 } from "../../livechart/chartData";

const M = { series: "kulhad_m3", show: { volume: false } };
const at = (i, text, color = "#1d4ed8", position = "aboveBar") => ({ time: KULHAD_M3[i].time, position, color, shape: position === "aboveBar" ? "arrowDown" : "arrowUp", text });
const D19 = 11; // 19 Nov: the long red day (also M3_CANDLES.longRed)

export const TA1M3_CH1 = { steps: [
  { view: "table" },
  { view: "table", closes: true },
  { view: "chart", ...M, type: "line", reveal: "c1s3", markers: [at(D19, "19 Nov*")], levels: [{ price: KULHAD_M3[D19].high, color: "#94a3b8", title: "19 Nov high ₹48.9*", dashed: true }, { price: KULHAD_M3[D19].low, color: "#94a3b8", title: "19 Nov low ₹46.1*", dashed: true }], before: { levels: [] }, note: "Just a dip from one dot to the next." },
  { view: "thin" },
] };

export const TA1M3_CH2 = { steps: [
  { view: "buildbar" },
  { view: "buildbar", read: true },
  { view: "rulers" },
  { view: "chart", ...M, type: "bars", extras: [{ kind: "squeeze" }], note: "Twenty sticks with tiny ticks." },
] };

export const TA1M3_CH3 = { steps: [
  { view: "b2c", mode: "body" },
  { view: "b2c", mode: "shadows" },
  { view: "b2c", mode: "colors" },
  { view: "b2c", mode: "wick", reveal: "c3s4" },
] };

export const TA1M3_CH4 = { steps: [
  { view: "tug" },
  { view: "tug", mode: "draw" },
  { view: "timeline" },
  { view: "chart", ...M, type: "candles", explore: true, longLegend: true, note: "Tap any candle: its four prices show at the top." },
] };

export const TA1M3_CH5 = { steps: [
  { view: "builder" },
  { view: "dip" },
  { view: "after" },
  { view: "chart", ...M, type: "candles", markers: [at(D19, "19 Nov*")], explore: true, extras: [{ kind: "switch" }], note: "Same data as a line, bars or candles." },
] };
