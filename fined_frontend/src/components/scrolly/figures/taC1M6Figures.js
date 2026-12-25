// Steps for Technical Analysis Course 1 · Module 6 (TaStage): the marubozu
// and a first practice plan. Made-up Masala Mills* data (livechart/taSeries.js).
import { MARU, MASALA } from "../../livechart/taSeries";

const M = { series: "masala", type: "candles", show: { volume: false } };
const mark = (i, text, up = true) => ({ time: MASALA[i].time, position: up ? "belowBar" : "aboveBar", color: up ? "#1d4ed8" : "#e11d48", shape: up ? "arrowUp" : "arrowDown", text });
const line = (price, title, color) => ({ price, title, color, dashed: true });
const STOP = "#e11d48";
const BUY = "#1d4ed8";

export const TA1M6_CH1 = { steps: [
  { view: "tugday", side: "buy" },
  { view: "tugday", side: "sell" },
  { view: "whichpasses", reveal: "c1s3" },
  { view: "chart", ...M, from: 4, until: 27, markers: [mark(MARU.first, "20 Feb*")], note: "Masala Mills*, 6 February to 11 March*." },
] };

export const TA1M6_CH2 = { steps: [
  { view: "latecheck" },
  { view: "chart", ...M, from: 8, until: 20, extras: [{ kind: "views", label: "When he'd buy", options: [
    { label: "Same day", levels: [line(75, "Buy", BUY), line(71.9, "Low", STOP)], text: "Buys near ₹75*. The candle's low is ₹3.1* below." },
    { label: "Next day", levels: [line(76.4, "Buy", BUY), line(71.9, "Low", STOP)], text: "Waits for another green day. Buys near ₹76.4*. The low is now ₹4.5* below." },
  ] }] },
  { view: "chart", ...M, from: 20, until: 38, reveal: "c2s3", before: { until: MARU.fails }, markers: [mark(MARU.fails, "20 Mar*")], note: "Masala Mills*, March*." },
] };

export const TA1M6_CH3 = { steps: [
  { view: "chart", ...M, from: 8, until: 20, levels: [line(75, "Entry", BUY), line(71.9, "Stop-loss", STOP)], markers: [mark(MARU.first, "20 Feb*")], note: "Entry ₹75* − stop-loss ₹71.9* = ₹3.1* at risk on each share." },
  { view: "riskjar" },
  { view: "borrowbook" },
  { view: "gapslip" },
] };

export const TA1M6_CH4 = { steps: [
  { view: "sizegauge" },
  { view: "chart", ...M, from: 46, until: 60, extras: [{ kind: "views", label: "Which candle", options: [
    { label: "Tiny", markers: [mark(MARU.tiny, "0.7%*")], levels: [line(70.5, "Close", BUY), line(70, "Low", STOP)], text: "16 April*: only ₹0.5* tall. Nobody really won." },
    { label: "Huge", markers: [mark(MARU.huge, "10.5%*")], levels: [line(78, "Close", BUY), line(69.9, "Low", STOP)], text: "23 April*: ₹8.2* tall. A stop at its low is ₹8.1* away." },
  ] }] },
] };

export const TA1M6_CH5 = { steps: [
  { view: "chart", ...M, from: 56, until: 79, levels: [line(77, "Entry", BUY), line(73.9, "Stop-loss", STOP)], extras: [{ kind: "fog", until: MARU.touch, label: "Lift the fog", after: "Out at ₹73.9*. Then it climbed to ₹84*." }], note: "Masala Mills*, 30 April* onwards." },
  { view: "threeroads" },
  { view: "practicelog", reveal: "c5s3" },
] };
