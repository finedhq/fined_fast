// Steps for Technical Analysis Course 1 · Module 4 (TaStage): timeframes.
// Made-up Kulhad Co.* data: daily, weekly and monthly bars, results day in
// 5, 15 and 30-minute bars, and two rising days inside the September slide.
import { SEP12 } from "../../livechart/taSeries";

const QUIET = { type: "candles", show: { volume: false } };

export const TA1M4_CH1 = { steps: [
  { view: "phones" },
  { view: "phones", mode: "set" },
  { view: "foldweek" },
  { view: "chart", ...QUIET, series: "kulhad", from: 129, until: 217, explore: true, extras: [{ kind: "views", label: "Timeframe", options: [
    { label: "Daily", tf: "1D", text: "89 candles. The sharp drop on 22 Aug* is easy to spot." },
    { label: "Weekly", tf: "1W", text: "Seven red candles in a row, from the week of 18 Aug*." },
    { label: "Monthly", tf: "1M", text: "Just 4 candles. August* is green, with a long upper wick." },
  ] }], note: "July to October 2025*. The same trades every time." },
] };

export const TA1M4_CH2 = { steps: [
  { view: "tray" },
  { view: "clockday", reveal: "c2s2" },
  { view: "chart", ...QUIET, series: "kulhad_day", tf: "5m", extras: [{ kind: "views", label: "Candle size", options: [
    { label: "5 min", series: "kulhad_day", tf: "5m", text: "75 candles. Every small move shows." },
    { label: "15 min", series: "kulhad_day15", tf: "15m", text: "25 candles. The noon jump stands out." },
    { label: "30 min", series: "kulhad_day30", tf: "30m", text: "13 candles. The last one covers only 15 minutes." },
  ] }], note: "Kulhad Co.*, results day, 15 Jul*." },
  { view: "wall" },
] };

export const TA1M4_CH3 = { steps: [
  { view: "mood" },
  { view: "dial" },
  { view: "holders" },
  { view: "mapzoom" },
] };

export const TA1M4_CH4 = { steps: [
  { view: "chart", ...QUIET, series: "kulhad_sep12", tf: "15m", reveal: "c4s1", markers: [{ time: SEP12[2].time, position: "belowBar", color: "#1d4ed8", shape: "arrowUp", text: "₹71.8*" }, { time: SEP12[24].time, position: "aboveBar", color: "#1d4ed8", shape: "arrowDown", text: "Close ₹73.3*" }], note: "Kulhad Co.*, 12 Sep*, in 15-minute candles." },
  { view: "chart", ...QUIET, series: "kulhad", tf: "1W", from: 129, until: 182, extras: [{ kind: "views", label: "How far to show", options: [
    { label: "Up to 12 Sep*", until: 182, text: "Four red weeks in a row." },
    { label: "3 weeks on", until: 197, text: "Seven red weeks. Friday's close: ₹67.9*." },
    { label: "7 weeks on", until: 217, text: "Then it turned and climbed back to ₹75.1*." },
  ] }], note: "The same share in weekly candles." },
  { view: "shopping" },
  { view: "seesaw" },
] };
