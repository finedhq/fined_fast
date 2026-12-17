// WinterArc Day 18 v2 "Understanding Stock Valuation" (built 2026-12-10):
// is ₹60 cheap or dear for Kulhad*? Carries on from Day 10 (1.25 crore
// shares; Chai Tapri* ₹400 × 10 lakh shares) and Day 17 (₹3 crore net
// profit). Every number is made up and marked *. Checked by script
// (winterarcDays1630.test.js): Kulhad EPS ₹2.40, P/E 25; with 25 lakh new
// shares EPS ₹2; Tapri EPS ₹25, P/E 16; profit doubled → P/E 12.5; moods
// ₹45 / ₹60 / ₹80 → P/E ≈ 19 / 25 / 33; at ₹60, P/E 15 in five years needs
// about 10.8% profit growth a year.

// Chapter 1 · "Profit per share" (EpsPie.jsx)
export const WA18V2_CH1_EPS = {
  profit: 3e7,
  shares: 1.25e7,
  newShares: 2.5e6,
  wedge: 5e5, // shares per drawn wedge
  rival: { name: "Chai Tapri*", profit: 2.5e7, shares: 1e6, price: 400 },
  name: "Kulhad*",
  notes: ["Kulhad's ₹3 crore profit*, one pie. Each wedge = 5 lakh shares.", "25 lakh new shares*. Same profit.", "Two pies, two kinds of slice*."],
  texts: {
    slice: "Slice the profit",
    again: "Slice again",
    sliced: "₹3 crore ÷ 1.25 crore shares = ₹2.40 of profit for each share.",
    issue: "New shares",
    undo: "Before the new shares",
    diluted: "30 wedges now. Each share's slice falls from ₹2.40 to ₹2.",
    before: "25 wedges, ₹2.40 a share.",
    guess_first: "Guess in the story first, then slice Tapri's pie.",
    rival: "Tapri cuts its pie into far fewer wedges, so each slice is much bigger: ₹25 a share.",
  },
};

// Chapter 2 · "How many years of profit?" (PeTape.jsx)
export const WA18V2_CH2_PE = {
  kulhad: { name: "Kulhad*", price: 60, eps: 2.4 },
  tapri: { name: "Chai Tapri*", price: 400, eps: 25 },
  notes: ["₹60 measured in ₹2.40 slices of profit*.", "Kulhad's tape and Tapri's*.", "If Kulhad's profit doubles*."],
  texts: {
    measure: "Measure",
    again: "Measure again",
    measured: "25 slices of ₹2.40 make ₹60. A P/E of 25.",
    guess_first: "Guess in the story first, then measure Tapri.",
    compared: "Kulhad 25, Tapri 16. The ₹400 share is cheaper for each rupee of profit.",
    double: "Profit doubles",
    undo: "Today's profit",
    doubled: "Same ₹60, twice the profit: the tape halves to 12.5. That's what buyers paying 25 hope for.",
    today: "At today's profit, ₹60 buys 25 years of it.",
    years: "years of profit",
  },
};

// Chapter 3 · "Cheap can be a trap" (TrapCards.jsx)
export const WA18V2_CH3_TRAP = {
  cards: [
    { id: "low", pe: 6, name: "Phone maker*", story: "Its best-selling model is being phased out next year. Profit is expected to halve.", tag: "Maybe a trap" },
    { id: "mid", pe: 20, name: "Biscuit maker*", story: "Steady sales for years, slow and boring growth.", tag: "Steady" },
    { id: "high", pe: 60, name: "New app*", story: "Small profit today. Buyers hope it grows five times over.", tag: "Big hopes" },
  ],
  moods: [
    { id: "gloomy", label: "Gloomy", price: 45 },
    { id: "normal", label: "Normal", price: 60 },
    { id: "excited", label: "Excited", price: 80 },
  ],
  eps: 2.4,
  buyer: { min: 30, max: 100, step: 5, start: 60, shares: 1.25e7, profit: 3e7, target: 15, years: 5 },
  notes: ["Three companies*, three P/Es. Flip each card.", "Kulhad's same ₹2.40 EPS, three market moods*.", "Set the most you'd pay for one Kulhad share*."],
  texts: {
    flip: "Tap a card to read its story.",
    all: "The lowest P/E had the worst outlook. A number needs its story.",
    mood: "The chai didn't change. The mood did.",
    price: "Most you'd pay",
    pe: "P/E you'd pay",
    need: "Profit growth needed",
    needLine: "For P/E 15 in 5 years, Kulhad's profit must grow about {g} a year.",
    shrink: "At this price, profit could even shrink a little and still reach P/E 15 in 5 years.",
    foot: "A way to think about price, not a recommendation to buy or sell.",
  },
};
