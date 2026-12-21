// WinterArc Day 23 v2 "Understanding Stock Charts" (built 2026-12-10).
// Owner rule: made-up charts only (Kulhad*), no buy-signal wording. Data in
// kulhadPrices.js: DAY_TICKS (opens ₹60, low ₹58.8, high ₹64.1, closes ₹63),
// WEEK5, TREND60 (+ swing points), DOWN60, FLAT60, YEARS3 (weekly).

// Chapter 1 · "One candle" (CandleBuilder.jsx)
export const WA23V2_CH1_CANDLE = {
  open: 60,
  closes: [57, 60, 63],
  notes: ["One day of Kulhad*, tick by tick.", "Opened ₹60, closed ₹63*.", "You set the close."],
  texts: {
    play: "Play the day",
    again: "Play it again",
    played: "Open ₹60, high ₹64.1, low ₹58.8, close ₹63: the whole day in one shape.",
    guess_first: "Guess in the story first, then colour it.",
    green: "Green: the close (₹63) is above the open (₹60).",
    set: "Tap a closing price.",
    red: "Close below open: a red day.",
    flat: "Close equal to open: almost no body.",
    up: "Close above open: a green day.",
  },
};

// Chapter 2 · "A week of candles" (WeekCandles.jsx)
export const WA23V2_CH2_WEEK = {
  notes: ["Kulhad's week*. Tap a day.", "Tuesday's long upper wick*.", "Thursday and Friday*."],
  texts: {
    tap: "Tap a day to read its candle.",
    day: "{d}: open ₹{o}, high ₹{h}, low ₹{l}, close ₹{c}. {story}",
    guess_first: "Guess in the story first, then tap Tuesday.",
    bodies: "Tap Thursday and Friday.",
  },
};

// Chapter 3 · "Trends" (TrendChart.jsx)
export const WA23V2_CH3_TREND = {
  notes: ["Kulhad's 60 days*.", "Three 60-day charts*.", "A three-year chart*, weekly."],
  texts: {
    mark: "Mark the swings",
    unmark: "Hide the swings",
    marked: "Peaks ₹{h1} → ₹{h2} → ₹{h3}, dips ₹{l1} → ₹{l2} → ₹{l3}: higher highs and higher lows.",
    plain: "Climbs, dips, climbs higher. Press Mark the swings.",
    up: "Up",
    down: "Down",
    flat: "Sideways",
    up_out: "Higher highs and higher lows.",
    down_out: "Lower highs and lower lows.",
    flat_out: "Keeps returning to the same range.",
    guess_first: "Guess in the story first, then zoom out.",
    zoom: "Zoom out to 3 years",
    zoomin: "Back to 3 months",
    zoomed: "The three-month fall is the end of a three-year rise. The time frame changed the story.",
    three: "Three months: a clear fall.",
  },
};
