// Numbers behind the drawn TA scenes (Modules 6 to 8). All made-up*, and
// checked against the lesson text in taC1M6.test.js to taC1M8.test.js.

// -- Module 6 --
/** The day's price every half hour or so. First is the open, last the close. */
export const TUG = {
  buy: [72, 71.9, 72.3, 72.6, 72.5, 73, 73.4, 73.3, 73.8, 74.2, 74.1, 74.6, 74.9, 75.1, 75],
  sell: [79, 79.1, 78.6, 78.2, 78.3, 77.8, 77.3, 77.4, 76.9, 76.4, 76.5, 76, 75.8, 75.6, 75.7],
};
/** Three candles: total wick 45%, 5% and 58% of the height. */
export const THREE = [
  { id: "a", o: 60, h: 66, l: 60, c: 63.3 },
  { id: "b", o: 60, h: 64.1, l: 59.9, c: 64 },
  { id: "c", o: 62, h: 64, l: 59.2, c: 64 },
];
export const RISK = { perShare: 3.1, limit: 200 };
export const GAP = { entry: 75, stop: 71.9, evening: 73.2, morning: 69.5 };
export const LOG = [1, 0, 1, 1, 0, 1, 1, 0, 0, 1, 1, 0]; // 7 rose, 5 fell

// -- Module 7 --
export const KITE = [64, 65.2, 66.1, 64.6, 63, 61.9, 63.2, 64.9, 63.8, 64.3]; // open … close
export const HOLD = { up: 4, down: 3 }; // rupees a share
export const SAME_DOOR = { o: 64, h: 65.9, l: 62.2, c: 64 };

// -- Module 8 --
export const UMBRELLA_DAY = [60, 59.4, 58.5, 58.8, 57.6, 56.9, 56.4, 57.2, 58.1, 58.9, 59.7, 60.4, 61, 60.9]; // open … close
export const LONG_WICK = 3.6; // rupees
export const FAMILY_RECAP = [
  { name: "Marubozu", c: { o: 2, h: 9, l: 2, c: 9 }, text: "One side led all day. Ask: was the day big enough to matter?" },
  { name: "Spinning top", c: { o: 5, h: 9.5, l: 1.5, c: 6.4 }, text: "Both sides pushed, neither won. Ask: who takes over next?" },
  { name: "Doji", c: { o: 5.5, h: 9.5, l: 1.5, c: 5.6 }, text: "It closed where it opened. Ask: did enough people trade?" },
  { name: "Umbrella", c: { o: 7.6, h: 9.3, l: 1.5, c: 9.2 }, text: "Sold down, bought back. Ask: did it come after a fall or a climb?" },
  { name: "Shooting star", c: { o: 3.2, h: 9.5, l: 1.6, c: 1.8 }, text: "Pushed up, sold back. Ask: was there a climb before it?" },
];
