// WinterArc Day 12 v2 "SIPs and Index Funds" (rebuilt 2026-12-08): Arjun's
// monthly SIP, a leaderboard of funds, and an index fund that copies Day 10's
// FinEd Five, drawn and animated with motion. Every NAV path, fund, return and
// cost is made up and marked *; the SPIVA India result (10 years to June
// 2026: more than 70% of Indian active funds trailed their benchmark in every
// category; in 2025 most mid- and small-cap active funds beat theirs) is
// S&P Dow Jones Indices'. Checked by script (winterarcDays815.test.js): SIP
// 129.74 units, ₹14,271 vs lump sum ₹13,200; pause months 3–6 → 79.34 units,
// ₹8,728 + ₹4,000 kept = ₹12,728; rising year SIP ₹14,865 vs lump ₹18,600;
// ₹1 lakh, 10 years, 12% less 0.2% / 1.5% = ₹3,05,083 / ₹2,71,408; exactly
// 3 of 10 funds beat the index next year; ₹1,000 split 400/250/150/120/80.

// Chapter 1 · "The monthly habit" (SipYear.jsx)
export const WA12V2_CH1_SIP = {
  amount: 1000,
  months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  navs: [100, 90, 80, 70, 80, 90, 100, 110, 100, 95, 105, 110],
  pause: [2, 3, 4, 5],
  rising: [100, 105, 110, 115, 120, 125, 130, 135, 140, 145, 150, 155],
  notes: [
    "Arjun's SIP: ₹1,000 on the 5th of every month. NAVs made up*.",
    "Month 3: NAV ₹80 and falling. Keep going, or pause four months?",
    "₹12,000 on day one, or ₹1,000 a month?",
    "A year where the NAV only rises*.",
  ],
  texts: {
    play: "Play the year",
    again: "Play it again",
    played: "Low months filled taller bars: 14.3 units at ₹70, 9.1 at ₹110.",
    both: "Play both",
    guess_first: "Tap your guess on the card first.",
    keep: "Kept the SIP",
    pause: "Paused 4 months",
    kept_cash: "+ ₹4,000 kept",
    paused: "Pausing skipped the four cheapest months.",
    sip: "SIP",
    lump: "Lump sum",
    lump_note: "This falling-then-rising year, the SIP came out ahead.",
    rising: "Neither always wins. Money that's in early rides a rise; a SIP spreads your buying prices. Nobody knows in advance which year is coming.",
    units: "units",
    foot: "Made-up NAVs*. Real years can be worse or better than either.",
  },
};

// Chapter 2 · "Pick the star" (StarBoard.jsx). Funds A–J and returns made up.
export const WA12V2_CH2_STARS = {
  costs: { active: 1.5, index: 0.2 },
  gross: 12,
  start: 100000,
  years: 10,
  indexLast: 12,
  indexNext: 10,
  funds: [
    { id: "a", name: "Fund A", last: 28, next: 6 },
    { id: "b", name: "Fund B", last: 19, next: 8 },
    { id: "c", name: "Fund C", last: 15, next: 13 },
    { id: "d", name: "Fund D", last: 13, next: 9 },
    { id: "e", name: "Fund E", last: 11, next: 9 },
    { id: "f", name: "Fund F", last: 10, next: 12 },
    { id: "g", name: "Fund G", last: 9, next: 7 },
    { id: "h", name: "Fund H", last: 7, next: 14 },
    { id: "i", name: "Fund I", last: 4, next: 5 },
    { id: "j", name: "Fund J", last: -2, next: 9 },
  ],
  notes: [
    "₹1 lakh for 10 years, 12%* a year before costs.",
    "Last year*. The index made +12%. Tap the fund you'd back.",
    "Next year*. The index makes +10%.",
  ],
  texts: {
    active: "Active fund · 1.5%*",
    index: "Index fund · 0.2%*",
    run: "Run 10 years",
    again: "Run it again",
    gap: "Same 12% before costs. The cheaper fund ends {g} ahead.",
    pick: "Tap a fund to back it.",
    picked: "You backed {f}.",
    play: "Play next year",
    guess_first: "Tap your guess on the card first.",
    pick_first: "Back a fund at 2.2 first.",
    beat: "Only 3 of 10 beat the index this year. Fund A*, last year's star, fell to the bottom half.",
    yours: "Your pick made {r} against the index's +10%.",
    index_line: "Index",
    source: "Source: S&P Dow Jones Indices, SPIVA India.",
    foot: "Past results, not a forecast. Not a recommendation of active or index funds.",
  },
};

// Chapter 3 · "Copy the index" (IndexCopy.jsx). Day 10's FinEd Five weights.
export const WA12V2_CH3_COPY = {
  amount: 1000,
  companies: [
    { id: "bank", name: "Big Bank*", w: 40, tint: "#4c6ef5" },
    { id: "pixel", name: "Pixel Pay*", w: 25, tint: "#7048e8" },
    { id: "sun", name: "Sun Power*", w: 15, tint: "#f59f00" },
    { id: "steel", name: "Steel Co.*", w: 12, tint: "#868e96" },
    { id: "kisan", name: "Kisan Seeds*", w: 8, tint: "#37b24d" },
  ],
  swap: { out: "kisan", in: { id: "green", name: "Green Cart*", w: 8, tint: "#12b886" } },
  years: {
    good: { index: [100, 103, 101, 106, 109, 112], fund: [100, 102.95, 100.9, 105.9, 108.85, 111.8], label: "Good year" },
    bad: { index: [100, 97, 92, 94, 89, 92], fund: [100, 96.95, 91.9, 93.85, 88.85, 91.8], label: "Bad year" },
  },
  notes: ["The FinEd Five Fund*: Arjun's ₹1,000, split like the index.", "Kisan Seeds* leaves the index. Green Cart* joins.", "One year*: the index and the fund."],
  texts: {
    split: "Split ₹1,000",
    again: "Split it again",
    weights: "Same weights as the index. No one picks.",
    apply: "Apply the index change",
    applied: "The fund sold Kisan Seeds* and bought Green Cart* in the same weight. No manager decision.",
    guess_first: "Tap your guess on the card first.",
    index: "Index",
    fund: "Fund",
    good: "Index +12.0%, fund +11.8%. The 0.2% gap, mostly costs, is the tracking difference.",
    bad: "Index −8.0%, fund −8.2%. It copies the falls too.",
  },
};
