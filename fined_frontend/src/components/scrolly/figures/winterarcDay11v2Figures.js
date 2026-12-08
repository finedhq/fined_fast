// WinterArc Day 11 v2 "Mutual Funds" (rebuilt 2026-12-08): Arjun's first
// fund, drawn and animated with motion. The Pool Fund*, its returns, the
// typical mixes and the plan costs are made up and marked *; the roles (SEBI,
// trustees, AMC, custodian, registrar) and the six-level riskometer are real.
// Checked by script (winterarcDays815.test.js): NAV ₹10 → ₹10.80; ₹5,000 buys
// 462.96 units and the NAV stays ₹10.80; ₹10,000 at NAV ₹10 or ₹100 both end
// at ₹11,000; ₹1 lakh for 20 years at 10% less 0.5 / 1 / 1.5 / 2% =
// ₹6,14,161 / ₹5,60,441 / ₹5,11,205 / ₹4,66,096; direct 0.5% vs regular 1.3%
// = ₹6,14,161 vs ₹5,30,385.

// Chapter 1 · "How a fund works" (FundPool.jsx)
export const WA11V2_CH1_POOL = {
  people: 100,
  each: 10000,
  nav0: 10,
  rise: 8,
  join: 5000,
  compare: {
    amount: 10000,
    rise: 10,
    funds: [
      { id: "a", label: "Fund A", nav: 10 },
      { id: "b", label: "Fund B", nav: 100 },
    ],
  },
  notes: [
    "The Pool Fund*: 100 people, ₹10,000 each.",
    "The companies in the pot rise 8%*.",
    "Arjun joins with ₹5,000.",
    "₹10,000 in each fund. Both rise 10%*.",
  ],
  texts: {
    pool: "Pool the money",
    pooled: "₹10 lakh in the pot, 1,00,000 units, NAV ₹10. Each person holds 1,000 units.",
    grow: "Run the month",
    grown: "Each person's 1,000 units are now worth ₹10,800.",
    invest: "Invest ₹5,000",
    joined: "Arjun got {u} units at ₹10.80. The NAV didn't move: his money and his units arrived together.",
    run: "Run the year",
    guess_first: "Tap your guess on the card first.",
    same: "Both end at ₹11,000. A 10% rise is 10%, whatever the NAV.",
    again: "Play it again",
    foot: "Costs are left out in this chapter. Chapter 2 adds them.",
  },
};

// Chapter 2 · "Who holds the money" (FundHouse.jsx)
export const WA11V2_CH2_HOUSE = {
  roles: [
    { id: "sebi", name: "SEBI", job: "Makes the rules for every fund" },
    { id: "trust", name: "Trustees", job: "Watch over the fund for unit holders" },
    { id: "amc", name: "AMC (fund house)", job: "Picks what the fund buys" },
    { id: "cust", name: "Custodian", job: "Keeps the shares and bonds safe" },
    { id: "rta", name: "Registrar", job: "Records who owns which units" },
  ],
  costs: [0.5, 1, 1.5, 2],
  start: 100000,
  gross: 10,
  years: 20,
  notes: [
    "Tap each one to see its job.",
    "Guess on the card, then let the AMC try for the vault.",
    "₹1 lakh, growing 10%* a year before costs, for 20 years.",
  ],
  texts: {
    seen: "{n} of 5 seen",
    all: "Five jobs, five different hands. No one holds all the keys.",
    tap: "Tap a role",
    try: "Let the AMC try",
    again: "Try again",
    tried: "Blocked. The holdings sit with the custodian, for the unit holders.",
    guess_first: "Tap your guess on the card first.",
    caveat: "This protects against misuse, not against falls. Units aren't insured.",
    nocost: "With no cost",
    after: "After a {c} cost",
    lost: "Lost to costs: {l}",
  },
};

// Chapter 3 · "Which kind of fund" (FundShelf.jsx). Typical mixes are made up.
export const WA11V2_CH3_SHELF = {
  types: [
    { id: "liquid", name: "Liquid fund", holds: "Very short loans, almost like cash", wait: "Days to weeks", mix: { cash: 85, bonds: 15, shares: 0 }, level: 1, tint: "#1c7ed6" },
    { id: "debt", name: "Debt fund", holds: "Bonds: loans to companies and the government", wait: "Often 1 to 3 years, depending on the bonds", mix: { cash: 10, bonds: 90, shares: 0 }, level: 2, tint: "#0ca678" },
    { id: "hybrid", name: "Hybrid fund", holds: "A mix of shares and bonds", wait: "Depends on the mix", mix: { cash: 5, bonds: 45, shares: 50 }, level: 3, tint: "#f59f00" },
    { id: "equity", name: "Equity fund", holds: "Mostly shares of companies", wait: "7 years or more", mix: { cash: 5, bonds: 0, shares: 95 }, level: 5, tint: "#7048e8" },
  ],
  levels: ["Low", "Low to Moderate", "Moderate", "Moderately High", "High", "Very High"],
  plans: { direct: 0.5, regular: 1.3 },
  start: 100000,
  gross: 10,
  years: 20,
  notes: [
    "Tap each jar on the shelf.",
    "Tap a type. Where does its needle usually sit?",
    "Same fund, two doors. The costs are made up*.",
  ],
  texts: {
    opened: "{n} of 4 opened",
    all: "Four jars, four different waits.",
    tap: "Tap a jar",
    mix: "Typical mix*",
    pick: "Tap a type to swing the needle.",
    usually: "{t}: usually {l}.",
    hybrid: "Hybrid funds sit anywhere from Moderate to Very High, depending on how much is in shares.",
    foot: "The riskometer says how risky the holdings are, not whether a fund suits you.",
    run: "Run 20 years",
    again: "Run it again",
    direct: "Direct plan",
    regular: "Regular plan",
    gap: "Same fund, same holdings. The regular plan's extra {d} a year cost {g} over 20 years.",
  },
};
