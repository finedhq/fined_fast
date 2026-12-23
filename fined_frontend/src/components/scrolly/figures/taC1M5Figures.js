// Steps for Technical Analysis Course 1 · Module 5 (TaStage): trends and
// the candle rulebook. Made-up Dabba Foods* data (livechart/taSeries.js):
// 45 days down, 35 sideways, 40 up.
import { DABBA, TREND_PARTS } from "../../livechart/taSeries";

const D = { series: "dabba", type: "candles", show: { volume: false } };
const [d0, d1] = TREND_PARTS.down;
const [f0, f1] = TREND_PARTS.flat;
const [u0, u1] = TREND_PARTS.up;
const peak = (i) => ({ time: DABBA[i].time, position: "aboveBar", color: "#e11d48", shape: "arrowDown", text: `₹${DABBA[i].high}*` });
const dip = (i) => ({ time: DABBA[i].time, position: "belowBar", color: "#1d4ed8", shape: "arrowUp", text: `₹${DABBA[i].low}*` });
export const PEAKS = [11, 24, 38];
export const DIPS = [6, 20, 35];
const band = (hi, lo) => [{ price: hi, color: "#d97706", title: "Ceiling", dashed: true }, { price: lo, color: "#1d4ed8", title: "Floor", dashed: true }];

export const TA1M5_CH1 = { steps: [
  { view: "trendwalk" },
  { view: "chart", ...D, from: d0, until: d1, extras: [{ kind: "views", label: "What to mark", options: [
    { label: "Peaks", markers: PEAKS.map(peak), text: "₹91.9*, then ₹86.4*, then ₹78.8*. Each peak is lower." },
    { label: "Dips", markers: DIPS.map(dip), text: "₹87.3*, then ₹80.9*, then ₹74.5*. Each dip is lower." },
  ] }], note: "Dabba Foods*, 5 January to 6 March*." },
  { view: "chart", ...D, from: f0, until: f1, levels: band(75.5, 69), note: "The next seven weeks: between about ₹69* and ₹75*." },
  { view: "chart", ...D, from: u0 - 4, until: u1, reveal: "c1s4", markers: [dip(80), dip(92), dip(105)], before: { markers: [] }, note: "The last eight weeks, to 19 June*." },
] };

export const TA1M5_CH2 = { steps: [
  { view: "stallday" },
  { view: "around" },
  { view: "twoplaces", reveal: "c2s3" },
  { view: "tenruns" },
] };

export const TA1M5_CH3 = { steps: [
  { view: "decksort" },
  { view: "family" },
  { view: "clouds" },
] };

export const TA1M5_CH4 = { steps: [
  { view: "gate" },
  { view: "caliper" },
  { view: "chart", ...D, from: d1, until: d1, extras: [{ kind: "views", label: "How far back to look", options: [
    { label: "The candle", from: d1, text: "One green day, 6 March*. Rising or falling? You can't say." },
    { label: "5 days", from: d1 - 5, text: "It came after a run of red days." },
    { label: "9 weeks", from: d0, text: "It came after a long fall, from ₹96* to about ₹70*." },
  ] }], note: "Dabba Foods*: add the days before it." },
] };

export const TA1M5_CH5 = { steps: [
  { view: "chart", ...D, from: f0, until: u1, extras: [{ kind: "fog", until: 68, label: "Lift the fog", after: "It turned near ₹69*, then later climbed." }], note: "Six red days in a row, up to 9 April*." },
  { view: "erased" },
  { view: "cointrend" },
] };
