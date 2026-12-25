// Steps for Technical Analysis Course 1 · Module 7 (TaStage): spinning tops
// and doji. Made-up Patang Kites* data (livechart/taSeries.js).
import { isSmallBody, LOW_UP, HIGH_UP, PATANG, PATANG_TURNS, TOPS } from "../../livechart/taSeries";

const C = { type: "candles", show: { volume: false } };
const dot = (b, text = "", color = "#d97706") => ({ time: b.time, position: "aboveBar", color, shape: "arrowDown", text });
const tops = (bars) => TOPS.map((i) => dot(bars[i]));
export const SMALL = PATANG.flatMap((b, i) => (isSmallBody(b) ? [i] : []));
export const NEAR_TURN = SMALL.filter((i) => PATANG_TURNS.some((t) => Math.abs(i - t) <= 1));

export const TA1M7_CH1 = { steps: [
  { view: "kitefight" },
  { view: "topparts" },
  { view: "twocolours", reveal: "c1s3" },
] };

export const TA1M7_CH2 = { steps: [
  { view: "reststop" },
  { view: "chart", ...C, series: "patang_low_up", until: 19, markers: tops(LOW_UP), note: "Patang Kites*: a fall from ₹74* to about ₹60*, then three small bodies." },
  { view: "chart", ...C, series: "patang_low_up", reveal: "c2s3", before: { until: 19 }, markers: tops(LOW_UP), extras: [{ kind: "views", label: "Two endings", afterGuess: true, options: [
    { label: "Ending 1", series: "patang_low_up", text: "Buyers took over. It climbed to ₹70.2*." },
    { label: "Ending 2", series: "patang_low_down", text: "The fall carried on, down to ₹51.2*." },
  ] }] },
] };

export const TA1M7_CH3 = { steps: [
  { view: "chart", ...C, series: "patang_high_up", reveal: "c3s1", before: { until: 19 }, markers: tops(HIGH_UP), extras: [{ kind: "views", label: "Two endings", afterGuess: true, options: [
    { label: "Ending 1", series: "patang_high_down", text: "Sellers took over. It fell to ₹63*." },
    { label: "Ending 2", series: "patang_high_up", text: "The climb carried on, up to ₹83*." },
  ] }] },
  { view: "smallerbet" },
] };

export const TA1M7_CH4 = { steps: [
  { view: "samedoor" },
  { view: "thinbody" },
  { view: "chart", ...C, series: "patang", from: 14, until: 31, markers: [dot(PATANG[25], "6 Apr*", "#7c3aed")], note: "Patang Kites*, 20 March to 14 April*." },
] };

export const TA1M7_CH5 = { steps: [
  { view: "busyorquiet" },
  { view: "chart", ...C, series: "patang", extras: [{ kind: "views", label: "Which small bodies", options: [
    { label: "All of them", markers: SMALL.map((i) => dot(PATANG[i])), text: `${SMALL.length} days with a small body and wicks on both sides.` },
    { label: "Next to a turn", markers: NEAR_TURN.map((i) => dot(PATANG[i], "", "#7c3aed")), text: `Only ${NEAR_TURN.length} of the ${SMALL.length} were right next to a big turn.` },
  ] }] },
  { view: "notecard" },
] };
