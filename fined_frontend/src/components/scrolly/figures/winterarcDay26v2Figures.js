// WinterArc Day 26 v2 "Portfolio Management" (built 2026-12-10). Every
// amount and return is made up (*); the sample-mix rule is a rule of thumb
// for teaching, not advice. Checked by script (winterarcDays1630.test.js):
// jars ₹15k + ₹25k + ₹44k + ₹6k + ₹10k = ₹1 lakh, equity 50%; bad year
// −20 / +7 / +10 / +3 → mix −6.8%; 60/40 after +30% / +7% → ₹78,000 /
// ₹42,800 (≈64.6% equity), rebalance moves ≈ ₹5,520.

// Chapter 1 · "One pile, many jars" (JarPie.jsx)
export const WA26V2_CH1_PIE = {
  jars: [
    { id: "save", label: "Emergency savings", amount: 15000, type: "cash" },
    { id: "fd", label: "FD for the fee", amount: 25000, type: "debt" },
    { id: "fund", label: "Equity fund (SIP)", amount: 44000, type: "equity" },
    { id: "kulhad", label: "Kulhad shares", amount: 6000, type: "equity" },
    { id: "gold", label: "Gold ETF", amount: 10000, type: "gold" },
  ],
  types: [
    { id: "equity", label: "Equity" },
    { id: "debt", label: "Debt" },
    { id: "cash", label: "Cash" },
    { id: "gold", label: "Gold" },
  ],
  badYear: { equity: -20, debt: 7, gold: 10, cash: 3 },
  notes: ["Arjun's jars*, ₹1 lakh. Tap each to pour it in.", "The same pie, by type.", "A bad year for shares*."],
  texts: {
    pour: "Tap a jar to pour it in.",
    poured: "All ₹1 lakh in one pie. Now it's one plan, not five jars.",
    byjar: "By jar",
    bytype: "By type",
    guess_first: "Guess in the story first, then regroup.",
    typed: "Equity ₹50,000 (50%), debt ₹25,000, cash ₹15,000, gold ₹10,000.",
    all: "All in shares",
    mix: "Arjun's mix",
    all_out: "All in shares: −20%, the whole pile.",
    mix_out: "Arjun's mix: about −6.8%. The FD, gold and cash softened the fall.",
  },
};

// Chapter 2 · "Drift and rebalance" (DriftPie.jsx)
export const WA26V2_CH2_DRIFT = {
  start: { equity: 60000, debt: 40000 },
  year: { equity: 30, debt: 7 },
  target: 60,
  notes: ["A 60/40 plan*, ₹1 lakh.", "One year later*.", "Back to the plan."],
  texts: {
    play: "Play the year",
    again: "Play it again",
    played: "₹78,000 equity, ₹42,800 debt: equity is now about 65% of the pile.",
    guess_first: "Guess in the story first.",
    more: "More of the pile now sits where swings are biggest. A bad year for shares would now cost him more than he planned for.",
    rebalance: "Rebalance",
    undo: "Undo",
    rebalanced: "About ₹5,520 moved from equity to debt: back to 60/40.",
  },
};

// Chapter 3 · "Your sample mix" (MixBuilder.jsx)
export const WA26V2_CH3_MIX = {
  years: [
    { id: 1, label: "About 1 year" },
    { id: 5, label: "About 5 years" },
    { id: 15, label: "15+ years" },
  ],
  nerves: [
    { id: "sell", label: "I'd sell everything" },
    { id: "hold", label: "Worried, but I'd hold" },
    { id: "shrug", label: "I'd shrug" },
  ],
  rule: { base: { 1: 10, 5: 40, 15: 70 }, nerves: { sell: -20, hold: 0, shrug: 10 }, max: 90 },
  stress: { equity: -30, rest: 7 },
  notes: ["When do you need the money?", "A −30% year: how would you feel?", "Your sample mix under a bad year*."],
  texts: {
    sample: "Sample mix: {e}% equity, {r}% debt and cash.",
    stress: "Stress test",
    unstress: "Back to normal",
    stressed: "A −30% equity year*: your sample mix changes by about {p}%.",
    foot: "A sample to think with, not advice.",
  },
};
