// WinterArc Day 14 v2 "Alternative Investments" (rebuilt 2026-12-08): Arjun's
// Diwali ₹10,000, drawn and animated with motion. Costs per gold route, the
// gold/silver wobble lines and the property bars are made up and marked *.
// Real: SEBI's 8 Nov 2025 caution that platform "digital gold" is outside its
// regulation; no new Sovereign Gold Bond issue since February 2024; PPF 7.1%
// for Oct–Dec 2026, 15 years, up to ₹1.5 lakh a year, rate set each quarter;
// EPF 8.25% for 2025-26, declared yearly; NPS regulated by PFRDA and
// market-linked; REITs regulated by SEBI. No product or provider is named.
// Checked by script (winterarcDays815.test.js): each route's costs + held =
// ₹10,000; the chain in Q1 costs ₹80,752 and sells back for ₹70,000.

// Chapter 1 · "Four ways to buy gold" (GoldRoutes.jsx)
export const WA14V2_CH1_GOLD = {
  amount: 10000,
  routes: [
    { id: "jewel", label: "Jewellery", costs: [{ label: "Making charges", v: 1109 }, { label: "GST", v: 291 }], held: 8600, net: "own", netText: "Held by you: purity, storage and theft are your problem." },
    { id: "coin", label: "Coin", costs: [{ label: "GST", v: 291 }, { label: "Seller's premium", v: 109 }], held: 9600, net: "own", netText: "Held by you: purity, storage and theft are your problem." },
    { id: "etf", label: "Gold ETF", costs: [{ label: "Brokerage", v: 20 }, { label: "Fund cost, year 1", v: 30 }], held: 9950, net: "sebi", netText: "A mutual fund product, regulated by SEBI." },
    { id: "digital", label: "Digital gold", costs: [{ label: "Buy-sell gap", v: 300 }], held: 9700, net: "open", netText: "Outside SEBI's regulation (its caution, November 2025)." },
  ],
  notes: [
    "Four counters, ₹10,000 on each.",
    "Gold value each ₹10,000 holds after costs*.",
    "Same metal, different safety nets. Tap each one.",
    "What gold pays while you hold it.",
  ],
  texts: {
    guess_first: "Guess in the story first, then pay at the counters.",
    pay: "Pay ₹10,000 at each counter",
    paid: "Every counter took ₹10,000. Next: what each one handed back.",
    pick: "Tap a counter to see where the money went.",
    lost: "{route}: {lost} went on costs*, {held} is gold value.",
    net_pick: "Tap a counter's net.",
    nets: { own: "Your own locker", sebi: "SEBI-regulated", open: "No SEBI net" },
    play: "Play 8 years*",
    again: "Play again",
    interest: "Interest and dividends from gold",
    swing: "Silver* swings wider than gold*.",
    sgb: "Sovereign Gold Bonds: no new issue since Feb 2024",
    foot: "Costs here are made up* to show the pattern. Real ones vary by seller.",
  },
  // made-up* price index lines, silver swinging wider than gold
  wobble: { gold: [100, 104, 99, 107, 103, 110, 106, 112, 109], silver: [100, 112, 93, 115, 97, 121, 95, 118, 104] },
};

// Chapter 2 · "The locked boxes" (LockBoxes.jsx)
export const WA14V2_CH2_LOCKS = {
  boxes: [
    { id: "ppf", label: "PPF", who: "Anyone can open one", rate: "7.1% for Oct–Dec 2026", extra: "Up to ₹1.5 lakh a year · 15-year term", setter: "set by the government each quarter, so it can change" },
    { id: "epf", label: "EPF", who: "Salaried employees", rate: "8.25% for 2025-26", extra: "A share of salary goes in; the employer adds too", setter: "a rate declared once a year" },
    { id: "nps", label: "NPS", who: "A pension account, regulated by PFRDA", rate: "No set rate", extra: "Invested partly in markets, built for retirement", setter: "no set rate, it moves with the markets" },
  ],
  start: 22,
  end: 60,
  rows: [
    { id: "save", label: "Savings account", opens: 22, when: "Today" },
    { id: "etf", label: "Gold ETF", opens: 22, when: "Any trading day" },
    { id: "ppf", label: "PPF", opens: 37, when: "After 15 years" },
    { id: "epf", label: "EPF", opens: 60, when: "Retirement or leaving work" },
    { id: "nps", label: "NPS", opens: 60, when: "Mostly at retirement age" },
  ],
  // dial needle angles (degrees): PPF set, EPF set, NPS swings
  dials: { ppf: -20, epf: 10, nps: [-60, 40, -30, 55, 0] },
  notes: ["Three boxes. Tap one to open it.", "Arjun's age: slide it and watch the locks.", "Who holds each dial? Tap one."],
  texts: {
    open_pick: "Tap a box.",
    age: "Arjun is {age}",
    open_n: "{n} of 5 open",
    dial_pick: "Tap a dial.",
    dial: "{box}: {setter}.",
    foot: "Withdrawal rules are simplified*: some allow limited withdrawals earlier.",
  },
};

// Chapter 3 · "Card battle" (DeckBattle.jsx)
export const WA14V2_CH3_BATTLE = {
  property: [
    { label: "Amount needed", home: 95, reit: 20 },
    { label: "How fast you can sell", home: 15, reit: 75 },
    { label: "Income", home: 60, reit: 55 },
    { label: "Costs to buy and keep", home: 80, reit: 25 },
  ],
  hand: [
    { id: "etf", label: "Gold ETF", job: "Gold, no locker, sell on a trading day" },
    { id: "ppf", label: "PPF", job: "Government-set rate, 15 years" },
    { id: "epf", label: "EPF", job: "Through a salaried job, employer adds" },
    { id: "nps", label: "NPS", job: "Market-linked pension, PFRDA" },
    { id: "home", label: "Property", job: "Rent, big amount, slow to sell" },
  ],
  jar: { id: "jar", label: "Emergency fund", job: "Ready cash for surprises (Day 6)" },
  challenges: [
    { id: "c1", text: "Own gold, no locker, sell on any trading day", win: "etf" },
    { id: "c2", text: "Government-set rate, 15-year term, up to ₹1.5 lakh a year", win: "ppf" },
    { id: "c3", text: "Comes with a salaried job; the employer adds money too", win: "epf" },
    { id: "c4", text: "Market-linked, built for retirement, regulated by PFRDA", win: "nps" },
    { id: "c5", text: "Can earn rent; needs a big amount; slow to sell", win: "home" },
  ],
  final: { text: "Need ₹20,000 next week", lose: { etf: "Might be down that week", ppf: "Locked", epf: "Locked", nps: "Locked", home: "Months to sell" } },
  notes: ["A flat, or units of a REIT?", "Five challenges. Play the card built for each.", "Final round."],
  texts: {
    home: "A flat",
    reit: "REIT units",
    show: "Compare the cards",
    won: "Round won.",
    wrong: "Not built for that one. Try another card.",
    score: "{n} of 5 rounds won.",
    all: "Five rounds, five different cards. No card wins every job.",
    guess_first: "Guess in the story first, then play the round.",
    play: "Play the round",
    final: "None of today's assets is built for next week. That's the emergency fund's job.",
    foot: "Bars are a rough, made-up* picture. This describes what each option is; it isn't a recommendation.",
  },
};
