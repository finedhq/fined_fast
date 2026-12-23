// Steps for Technical Analysis Course 1 · Module 8 (TaStage): hammer, hanging
// man and shooting star. Made-up Tiffin House* data (livechart/taSeries.js).
import { TIFFIN, UMBRELLA } from "../../livechart/taSeries";

const F = { series: "tiffin", type: "candles", show: { volume: false } };
const below = (i, text) => ({ time: TIFFIN[i].time, position: "belowBar", color: "#1d4ed8", shape: "arrowUp", text });
const above = (i, text) => ({ time: TIFFIN[i].time, position: "aboveBar", color: "#e11d48", shape: "arrowDown", text });
const line = (price, title, color) => ({ price, title, color, dashed: true });
const plan = (entry, stop) => [line(entry, "Entry", "#1d4ed8"), line(stop, "Stop-loss", "#e11d48")];
const U = UMBRELLA;

export const TA1M8_CH1 = { steps: [
  { view: "umbrelladay" },
  { view: "wickblocks" },
] };

export const TA1M8_CH2 = { steps: [
  { view: "chart", ...F, until: U.fails, markers: [below(U.fails, "28 Apr*")], note: "Tiffin House*, 6 to 28 April*: a fall from ₹90* to ₹78*." },
  { view: "chart", ...F, from: 6, until: U.fails, levels: plan(78.2, 74.2), markers: [below(U.fails, "28 Apr*")], note: "₹78.2* − ₹74.2* = ₹4* at risk on each share." },
  { view: "chart", ...F, from: 6, until: 33, reveal: "c2s3", before: { until: U.fails }, extras: [{ kind: "views", label: "Two hammers", afterGuess: true, options: [
    { label: "28 April", from: 6, until: 20, levels: plan(78.2, 74.2), markers: [below(U.fails, "28 Apr*")], text: "Two days later it closed at ₹73.7*. The stop-loss was hit." },
    { label: "12 May", from: 14, until: 36, levels: plan(68.6, 64.2), markers: [below(U.works, "12 May*")], text: "The same shape. This time it climbed." },
  ] }] },
] };

export const TA1M8_CH3 = { steps: [
  { view: "hillumbrella" },
  { view: "chart", ...F, from: 24, until: 47, reveal: "c3s2", before: { until: U.hanging }, markers: [below(U.hanging, "2 Jun*")], note: "Tiffin House*, May and June*." },
] };

export const TA1M8_CH4 = { steps: [
  { view: "flipstar" },
  { view: "chart", ...F, from: 36, until: 57, levels: [line(88.6, "High", "#e11d48")], markers: [above(U.star, "11 Jun*")], extras: [{ kind: "fog", until: U.star, label: "Show the next days", after: "Nine days later it was at ₹74.9*." }], note: "It touched ₹88.6* and closed at ₹84*." },
  { view: "twopeople" },
] };

export const TA1M8_CH5 = { steps: [
  { view: "chart", ...F, from: 55, until: 75, reveal: "c5s1", before: { until: U.flat }, markers: [below(U.flat, "8 Jul*")], note: "Tiffin House*, 22 June* onwards." },
  { view: "fullcheck" },
  { view: "familyrecap" },
] };
