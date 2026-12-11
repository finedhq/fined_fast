// WinterArc Day 15 v2 "Choosing Mutual Funds" (rebuilt 2026-12-08): Arjun
// picks a fund, drawn and animated with motion. Every fund, return,
// benchmark, cost and factsheet value is made up and marked *; no fund, AMC
// or rating agency is named. Real: SEBI sorts funds into categories by what
// they hold; factsheets list category, benchmark, expense ratio, riskometer
// and returns. Checked by script (winterarcDays815.test.js): X ≈ 12.4% and
// Y ≈ 12.0% a year; X after 2 years ₹1,305, reordered ₹972, Y ₹1,232;
// −30% needs about +42.9%; 1.2% of ₹50,000 = ₹600.

// Chapter 1 · "The wrong race" (RaceLanes.jsx)
export const WA15V2_CH1_RACE = {
  funds: [
    { id: "a", label: "Fund A*", r: 14, cat: "large", bench: 13 },
    { id: "b", label: "Fund B*", r: 30, cat: "small", bench: 38 },
    { id: "c", label: "Fund C*", r: 12, cat: "large", bench: 13 },
  ],
  cats: { large: "Large cap", small: "Small cap" },
  excess: [1, -2, 3, -1, 2], // Fund A vs its benchmark, five made-up years
  notes: [
    "Last year's returns*. Guess, then run the race.",
    "Two categories, two lanes.",
    "Each lane gets its finish line: its benchmark*.",
    "Fund A* against its benchmark, five years*.",
  ],
  texts: {
    guess_first: "Guess in the story first, then run the race.",
    run: "Run last year",
    again: "Run it again",
    ran: "On raw returns, B wins by a mile.",
    split: "Split into categories",
    bench: "Drop the finish lines",
    crowned: "Against its own benchmark: A +1, C −1, B −8. The crown moves to Fund A.",
    stretch: "Show five years",
    long: "Ahead in 3 years, behind in 2. Compare over 5 years or more.",
    ahead: "ahead",
    behind: "behind",
  },
};

// Chapter 2 · "Read the factsheet" (FactSheet.jsx)
export const WA15V2_CH2_SHEET = {
  m: {
    name: "Fund M*",
    lines: [
      { id: "cat", label: "Category", value: "Large cap", note: "What it mostly holds. Compare it only with other large-cap funds." },
      { id: "bench", label: "Benchmark", value: "A large-cap index*", note: "Its finish line." },
      { id: "cost", label: "Expense ratio", value: "1.2% a year*", note: "Taken from your money every year, good or bad." },
      { id: "risk", label: "Riskometer", value: "Very high", note: "SEBI's six-level scale (Day 9)." },
      { id: "aum", label: "Fund size", value: "₹4,200 crore*", note: "How much money the fund manages. Bigger isn't automatically better." },
    ],
    returns: [
      { id: "y1", label: "1 year", fund: 22, bench: 18 },
      { id: "y3", label: "3 years", fund: 13, bench: 14 },
      { id: "y5", label: "5 years", fund: 10, bench: 12 },
    ],
  },
  compare: [
    { id: "cat", label: "Category", m: "Large cap", n: "Large cap", win: "tie", note: "Same race, so a fair comparison." },
    { id: "cost", label: "Expense ratio", m: "1.2%*", n: "0.6%*", win: "n", note: "N costs half as much, every year." },
    { id: "y1", label: "1-year return vs benchmark", m: "+4 pts*", n: "−3 pts*", win: "m", note: "M had the better recent year." },
    { id: "y5", label: "5-year return vs benchmark", m: "−2 pts*", n: "+0.3 pts*", win: "n", note: "N has the steadier long record." },
    { id: "risk", label: "Riskometer", m: "Very high", n: "Very high", win: "tie", note: "Same level of risk." },
  ],
  notes: ["Fund M's factsheet*. Tap any line.", "Fund vs benchmark, per year*. Tap a column.", "Fund M* vs Fund N*: tap each row."],
  texts: {
    pick: "Tap a line on the factsheet.",
    col: "Tap 1, 3 or 5 years.",
    beat: "{label}: fund {fund}% vs benchmark {bench}% a year. {verdict}",
    ahead: "Ahead by {d} points.",
    behind: "Behind by {d} points.",
    row: "Tap a row to see who wins it.",
    tally: "M wins {m}, N wins {n}, {t} tied. Which rows matter most depends on Arjun's goal.",
    foot: "A way to read funds, not a recommendation of any fund.",
  },
};

// Chapter 3 · "Steady or rollercoaster" (RideTwo.jsx)
export const WA15V2_CH3_RIDE = {
  start: 1000,
  x: [45, -10, 8, 25, 2],
  y: [12, 10, 14, 11, 13],
  xReorder: [-10, 8, 45, 25, 2],
  cut: 2,
  fall: 30,
  notes: ["Two funds*, ₹1,000 each, five years.", "Arjun needs the money after year 2.", "A 30% fall, then the climb back."],
  texts: {
    guess_first: "Guess in the story first, then ride them.",
    ride: "Ride five years",
    again: "Ride again",
    same: "Both end near 12% a year: X about 12.4%, Y about 12.0%.",
    order: "Same years for X, another order",
    original: "Back to the first order",
    at2: "At year 2: X {x}, Y {y}.",
    cut: "Same five years, a different order, a very different year 2. A steadier path makes the timing matter less.",
    slide: "Slide the recovery",
    back: "Back to ₹1,000. A 30% fall took about a 43% rise to undo.",
    short: "Still short of the start by",
    foot: "Paths are made up*. Past paths don't promise future ones.",
  },
};
