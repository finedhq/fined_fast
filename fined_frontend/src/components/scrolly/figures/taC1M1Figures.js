// Chart steps for Technical Analysis Course 1 · Module 1 (TaStage: drawn scenes, and the live chart where the text reads a chart).
// Prices are made-up Kulhad Co.* (livechart/chartData.js). Numbers in the
// card text were recomputed from DAILY in Python on 19 Dec 2026.
import { DAILY } from "../../livechart/chartData";

const LINE = { series: "kulhad", type: "line" };
const RESULTS = 139; // 15 Jul: 4,64,000* shares, ₹65.1* → ₹69.9*
const PEAK = 166; // 21 Aug: highest final price, ₹81.6*
const LOW_OCT = 195; // 1 Oct: ₹67.1*
const mark = (i, text, color = "#1d4ed8") => ({ time: DAILY[i].time, position: "aboveBar", color, shape: "arrowDown", text });

// Ch1 "Two ways to pick a chai stall": the chai lane, then the flip card
export const TA1M1_CH1 = { steps: [
  { view: "lane", phase: "start" },
  { view: "lane", phase: "taste" },
  { view: "lane", phase: "crowd" },
  { view: "flip" },
] };

// Ch2 "What a price chart shows"
export const TA1M1_CH2 = { steps: [
  { view: "handshake" },
  { view: "chart", ...LINE, until: PEAK, show: { volume: false }, reveal: "c2s2", markers: [mark(0, "₹48.5*"), mark(PEAK, "₹81.6*")], before: { markers: [] }, note: "1 Jan to 21 Aug*." },
  { view: "chart", ...LINE, show: { volume: true }, markers: [mark(RESULTS, "4,64,000 shares*")], extras: [{ kind: "compare", rows: [{ label: "Usual day", value: 99000, text: "99,000*" }, { label: "15 Jul", value: 464000, text: "4,64,000*", tone: "blue" }] }], note: "Taller bar, busier day*." },
  { view: "chart", ...LINE, show: { volume: true }, longLegend: true, explore: true, extras: [{ kind: "news", date: "15 Jul*", title: "Kulhad shares its yearly results", stamp: "Not on the chart" }], note: "Drag, zoom, tap any day." },
] };

// Ch3 "What people use TA for": cut at 16 Jul so the outcome isn't shown
const PLAN = { ...LINE, from: 100, until: RESULTS + 1, show: { volume: false } };
export const TA1M1_CH3 = { steps: [
  { view: "ticket" },
  { view: "ruler" },
  { view: "chart", ...PLAN, levels: [{ price: 70, color: "#1d4ed8", title: "Buy ~₹70*" }, { price: 66, color: "#e11d48", title: "Out if wrong ₹66*", dashed: true }, { price: 78, color: "#16a34a", title: "Hope ₹78*", dashed: true }], extras: [{ kind: "risk", risk: 4, riskText: "₹4* (5.7%)", hope: 8, hopeText: "₹8* (11.4%)" }], note: "The chart stops here." },
  { view: "paths" },
] };

// Ch4 "Where TA fails"
export const TA1M1_CH4 = { steps: [
  { view: "chart", ...LINE, show: { volume: false }, markers: [mark(PEAK, "₹81.6*"), mark(LOW_OCT, "₹67.1*", "#e11d48")], extras: [{ kind: "pile", until: PEAK, label: "Play on", after: "From ₹81.6* to ₹67.1*: about 18% down*." }], note: "The crowd piles in near the top*." },
  { view: "coin", reveal: "c4s2" },
  { view: "chart", ...LINE, from: 100, show: { volume: true }, extras: [{ kind: "fog", until: RESULTS - 1, after: "Obvious only afterwards." }], note: "14 Jul*: would you have known?" },
  { view: "grid100" },
] };
