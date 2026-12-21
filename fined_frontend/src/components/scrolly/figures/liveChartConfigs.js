// Step setups for the live chart figure (LiveChartFigure.jsx), WinterArc
// Days 22–24. Each step: { series, tf, type, until, show, levels, markers,
// range, explore, callouts: [{at: "price"|"time"|"volume"|"legend", text}],
// longLegend, note }. Prices are made-up* (livechart/chartData.js).
import { CANDLES, CRASH_INDEX, DAILY, RESISTANCE, SUPPORT, WEEK_RANGE } from "../../livechart/chartData";

const LINE = { series: "kulhad", type: "line" };

// Day 22 · Chapter 1 "What is technical analysis?" (the intro)
const RESULTS = 139; // 15 Jul: results day, the busiest day of the year*
export const WA22V3_CH0_INTRO = {
  steps: [
    {
      ...LINE, show: { volume: false },
      markers: [{ time: DAILY[RESULTS].time, position: "aboveBar", color: "#1d4ed8", shape: "arrowDown", text: `A deal at ₹${DAILY[RESULTS].close}` }],
      note: "Each point: a price a buyer and a seller agreed on*.",
    },
    {
      ...LINE, show: { volume: true },
      levels: [{ price: RESISTANCE, color: "#7c3aed", title: "Turned back here before", dashed: true }],
      note: "Which way? Where did it turn? How busy was it?",
    },
    { ...LINE, show: { volume: false }, note: "A year of shapes*. Do they tell Arjun what comes next?" },
  ],
};

// Day 22 · Chapter 2 "Your first chart"
export const WA22V3_CH2_LIVE = {
  steps: [
    {
      ...LINE, show: { volume: false },
      callouts: [{ at: "price", text: "Price" }, { at: "time", text: "Time" }],
      note: "Kulhad's closing price, every trading day this year*.",
    },
    {
      ...LINE, show: { volume: false }, longLegend: true, explore: true,
      callouts: [{ at: "legend", text: "One day's four prices" }],
      note: "Hover or tap any day: its open, high, low and close show at the top.",
    },
    {
      ...LINE, show: { volume: true },
      callouts: [{ at: "volume", text: "Volume: shares traded each day" }],
      note: "Each bar is one day. Taller bar, busier day*.",
    },
    { ...LINE, show: { volume: true }, longLegend: true, explore: true, note: "Drag it, zoom with + and −, tap any day to read it." },
  ],
};

// Day 22 · Chapter 3 "What charts can and can't do"
export const WA22V3_CH3_LIVE = {
  steps: [
    {
      ...LINE, show: { volume: true }, longLegend: true,
      note: "The same chart a trader would plan from*.",
    },
    { series: "coin", type: "line", show: { volume: false }, note: "A mystery chart*. Guess what drew it." },
    {
      ...LINE, show: { volume: true }, longLegend: true,
      markers: [{ time: DAILY[CRASH_INDEX].time, position: "aboveBar", color: "#e11d48", shape: "arrowDown", text: "−₹4.6 in one day*" }],
      note: "A chart can help you plan. It can't promise the next move.",
    },
  ],
};

// Day 23 · Chapter 2 "A few weeks of candles" (the planted candles, WEEK_RANGE)
const WEEK = { series: "kulhad", type: "candles", from: WEEK_RANGE[0], until: WEEK_RANGE[1], show: { volume: false }, longLegend: true };
const at = (i, text, color = "#1d4ed8", position = "aboveBar") => ({ time: DAILY[i].time, position, color, shape: "arrowDown", text });
export const WA23V3_CH2_WEEK = {
  steps: [
    { ...WEEK, explore: true, callouts: [{ at: "legend", text: "Tap a candle: its four prices show here" }], note: "Four weeks of Kulhad candles*. Tap any one." },
    { ...WEEK, markers: [at(CANDLES.upperWick, "This one")], note: "27 May: a very long upper wick*." },
    {
      ...WEEK,
      markers: [at(CANDLES.longGreen, "Long green"), at(CANDLES.longRed, "Long red"), at(CANDLES.thin, "Thin body", "#7c3aed")],
      note: "Long bodies, and a day that ended where it began*.",
    },
  ],
};

// Day 23 · Chapter 3 "Trends"
export const WA23V3_CH3_TREND = {
  steps: [
    { series: "kulhad", type: "candles", tf: "1W", until: 80, show: { volume: false }, longLegend: true, note: "January to April, one candle per week*." },
    {
      series: "kulhad", type: "line", from: 55, until: 138, show: { volume: false },
      levels: [
        { price: RESISTANCE, color: "#e11d48", title: "Top ₹66", dashed: true },
        { price: SUPPORT, color: "#16a34a", title: "Bottom ₹58.5", dashed: true },
      ],
      note: "Late March to mid-July: back and forth between the same two prices*.",
    },
    { series: "kulhad", type: "candles", show: { volume: false }, range: [166, 196], explore: true, longLegend: true, note: "Six weeks after the August peak*. Press All to zoom out." },
  ],
};

// Day 24 · Chapter 1 "Floors and ceilings"
const RANGE_BOX = { series: "kulhad", type: "line", from: 55, until: 138, show: { volume: false }, longLegend: true };
const FLOOR = { price: SUPPORT, color: "#16a34a", title: "Support ~₹58.5", dashed: true };
const CEILING = { price: RESISTANCE, color: "#e11d48", title: "Resistance ~₹66", dashed: true };
const low = (i, text) => ({ time: DAILY[i].time, position: "belowBar", color: "#16a34a", shape: "arrowUp", text });
const top = (i, text) => ({ time: DAILY[i].time, position: "aboveBar", color: "#e11d48", shape: "arrowDown", text });
export const WA24V3_CH1_LEVELS = {
  steps: [
    { ...RANGE_BOX, explore: true, note: "Late March to mid-July*. Where does it keep turning?" },
    {
      ...RANGE_BOX, levels: [FLOOR, CEILING],
      markers: [low(56, "1"), low(94, "2"), low(124, "3"), top(77, "1"), top(109, "2"), top(136, "3")],
      note: "Three turns at each zone, weeks apart*.",
    },
    {
      series: "kulhad", type: "candles", until: 139, range: [110, 139], show: { volume: true }, levels: [CEILING], longLegend: true,
      callouts: [{ at: "volume", text: "About 4× a normal day" }],
      note: "15 July: through the ceiling on heavy volume*. What next?",
    },
  ],
};

// Day 24 · Chapter 2 "The average line"
const AVG = { series: "kulhad", type: "line", show: { volume: false, sma20: true }, longLegend: true };
export const WA24V3_CH2_AVERAGE = {
  steps: [
    { ...AVG, explore: true, note: "Orange: the average of the last 20 closes, redrawn each day*." },
    { ...AVG, range: [120, 205], note: "Price above the line, then below it*." },
    {
      ...AVG, range: [150, 185],
      markers: [top(166, "Peak 21 Aug"), { time: DAILY[168].time, position: "belowBar", color: "#f59e0b", shape: "arrowUp", text: "Below the line 25 Aug" }],
      note: "The line turns only after the price has turned*.",
    },
  ],
};

// Day 24 · Chapter 3 "RSI and a plan"
export const WA24V3_CH3_PLAN = {
  steps: [
    { series: "kulhad", type: "line", show: { volume: false, rsi: true }, range: [130, 205], explore: true, note: "RSI in the lower panel: 70 and 30 are marked*." },
    {
      series: "kulhad", type: "candles", from: 100, until: 138, show: { volume: false }, longLegend: true,
      levels: [
        { price: RESISTANCE, color: "#2563eb", title: "Target ₹66", dashed: true },
        { price: 60, color: "#475569", title: "Buy ₹60" },
        { price: 57.5, color: "#e11d48", title: "Stop-loss ₹57.5", dashed: true },
      ],
      note: "A practice plan written before buying*.",
    },
    { series: "kulhad", type: "line", until: 166, range: [130, 166], show: { volume: false, rsi: true }, note: "21 August*: five weeks up, RSI near 90. What next?" },
  ],
};
