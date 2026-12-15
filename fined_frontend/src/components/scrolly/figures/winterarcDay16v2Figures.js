// WinterArc Day 16 v2 "Introduction to Fundamental Analysis" (built
// 2026-12-10): Arjun looks inside Kulhad Co.*, the chai chain from Day 10.
// Every company number is made up and marked *. Checked by script
// (winterarcDays1630.test.js): the cup's parts add to ₹20 with ₹2 profit;
// 300 cups × 30 days = 9,000 cups, ₹1.8 lakh revenue, ₹18,000 profit;
// 185 outlets ≈ ₹40 crore revenue and ₹4 crore profit (10% margin), and
// rent +₹1 a cup halves the profit (5% margin); revenue ₹30.8 → ₹40 crore
// ≈ +30%, profit ₹3.8 → ₹4 crore ≈ +5%; a bad year halves ₹5 crore before
// interest: Kulhad ₹4 → ₹1.5 crore (−62.5%), the no-loan rival ₹5 → ₹2.5
// crore (−50%).

// Chapter 1 · "What one cup earns" (CupSplit.jsx)
export const WA16V2_CH1_CUP = {
  price: 20,
  parts: [
    { id: "tea", label: "Tea & milk", amount: 6 },
    { id: "cup", label: "Clay cup", amount: 2 },
    { id: "staff", label: "Staff", amount: 4 },
    { id: "rent", label: "Rent", amount: 4 },
    { id: "other", label: "Power & more", amount: 2 },
    { id: "profit", label: "Profit", amount: 2 },
  ],
  shop: { cups: 300, days: 30 },
  outlets: 185,
  rentShock: 1,
  notes: ["One ₹20 cup*. Guess, then split it.", "One outlet, one month*.", "The whole company, one year*."],
  texts: {
    guess_first: "Guess in the story first, then split the cup.",
    split: "Split the ₹20",
    again: "Split it again",
    split_done: "₹18 of every ₹20 pays for costs. Kulhad keeps ₹2.",
    run: "Run a month",
    rerun: "Run it again",
    ran: "9,000 cups at ₹2 each: ₹18,000 profit from one shop.",
    rent: "Rent +₹1 a cup",
    rent_off: "Back to normal rent",
    normal: "10 paise of every rupee is profit. That's a thin margin.",
    shocked: "One extra rupee a cup in rent, and the year's profit halves.",
  },
};

// Chapter 2 · "Is it a good business?" (MoatCastle.jsx)
export const WA16V2_CH2_MOAT = {
  challengers: [
    { id: "stall", label: "A ₹10 chai stall opens next door", holds: true, why: "Regulars come for the taste and the spot. Most of them stay." },
    { id: "chain", label: "A big café chain opens 50 shops", holds: false, why: "Anyone can sell chai near a college. Some customers drift away." },
    { id: "mall", label: "Mall rents go up 15%*", holds: false, why: "Kulhad can't move its mall shops overnight. Its costs rise." },
    { id: "price", label: "Kulhad raises its price by ₹2", holds: true, why: "Most regulars still buy. Being able to raise prices is a sign of a moat." },
  ],
  years: [
    { id: "prev", label: "Last year", revenue: 30.8, profit: 3.8 },
    { id: "now", label: "This year", revenue: 40, profit: 4 },
  ],
  promises: [
    { id: "y1", label: "Year 1", promised: 20, done: 21 },
    { id: "y2", label: "Year 2", promised: 30, done: 27 },
    { id: "y3", label: "Last year", promised: 40, done: 38 },
  ],
  notes: ["Kulhad's castle*. Tap each challenge.", "Two years of Kulhad*, in ₹ crore.", "New outlets promised and opened*."],
  texts: {
    tap: "Tap a challenge to see if the moat holds.",
    holds: "Moat holds",
    leaks: "Moat leaks",
    all: "Two hold, two leak. Every moat has weak spots. The question is how wide it is.",
    guess_first: "Guess in the story first, then grow the bars.",
    costs: "Costs grew from ₹27 crore to ₹36 crore: +33%. That's why profit barely moved.",
    year: "Tap a year.",
    kept: "{label}: promised {promised}, opened {done}.",
    record: "Close to every promise, and once ahead. A record like this earns some trust, not blind trust.",
  },
};

// Chapter 3 · "What does it owe?" (LoanChain.jsx)
export const WA16V2_CH3_DEBT = {
  cash: 6,
  loan: 10,
  rate: 10,
  newOutlets: 40,
  year: { before: 5, interest: 1, badCut: 0.5 },
  checks: [
    { id: "know", label: "I understand how it makes money", keep: true },
    { id: "growth", label: "Its profit has grown for years", keep: true },
    { id: "debt", label: "Its loans are small next to its profit", keep: true },
    { id: "people", label: "Its people keep their promises", keep: true },
    { id: "cheap", label: "Its share price looks cheap", keep: false, note: "A good question, but it's about the price. That's Day 18." },
    { id: "tip", label: "A friend said buy", keep: false, note: "That's about the crowd, not the business." },
    { id: "reels", label: "It's trending on reels", keep: false, note: "That's about the crowd, not the business." },
    { id: "brand", label: "It's a famous brand", keep: false, note: "Fame isn't profit. A famous brand can still earn little." },
  ],
  pickMax: 4,
  notes: ["Kulhad borrows ₹10 crore*.", "Kulhad (with a loan) vs a rival with none*, in ₹ crore.", "Pick four checks. Then compare."],
  texts: {
    borrow: "Borrow ₹10 crore",
    again: "Borrow again",
    borrowed: "More cash and 40 new outlets today. ₹1 crore of interest every year from now on.",
    good: "Normal year",
    bad: "Bad year",
    normal_out: "Both make ₹5 crore before interest. Kulhad keeps ₹4 crore after paying the bank.",
    bad_out: "Kulhad's profit falls 62.5%, the rival's 50%. The bank's ₹1 crore didn't shrink.",
    pick: "Pick {left} more.",
    compare: "Compare with Arjun's",
    reset: "Pick again",
    score: "{n} of 4 match Arjun's list.",
  },
};
