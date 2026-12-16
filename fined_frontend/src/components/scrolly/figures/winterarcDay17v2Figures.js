// WinterArc Day 17 v2 "Understanding Financial Statements" (built
// 2026-12-10): Kulhad Co.*'s three statements. Carries on from Day 16
// (₹40 crore revenue, ₹5 crore before interest, ₹1 crore interest). Every
// number is made up and marked *. Checked by script (winterarcDays1630.test.js):
// P&L 40 − 16 − 8 − 8 − 3 = 5 operating; − 1 interest − 1 tax = 3 net; with
// a ₹2 crore one-off, 5. Balance sheet: owns 30 + 2 + 6 = 38 = owes 13 +
// equity 25; keep ₹3 crore → cash 9, equity 28; borrow ₹5 crore → cash 14,
// loan 15, equity 28. Cash: 6 + 5 + 5 − 8 = 8 (peak 16); with ₹4 crore paid late, 4.

// Chapter 1 · "The profit & loss" (PnlPour.jsx)
export const WA17V2_CH1_PNL = {
  revenue: 40,
  costs: [
    { id: "goods", label: "Tea, milk & cups", amount: 16 },
    { id: "staff", label: "Staff", amount: 8 },
    { id: "rent", label: "Rent", amount: 8 },
    { id: "power", label: "Power & more", amount: 3 },
  ],
  below: [
    { id: "interest", label: "Interest", amount: 1 },
    { id: "tax", label: "Tax", amount: 1 },
  ],
  oneOff: { label: "Warehouse sale (one time)", amount: 2 },
  notes: ["Kulhad's year*, ₹ crore. Pour out the costs.", "Two more bills before the owners*.", "Next year, with a one-off sale*."],
  texts: {
    pour: "Pour out the costs",
    again: "Pour again",
    operating: "Operating profit: ₹5 crore. That's what running the shops earned.",
    guess_first: "Guess in the story first, then pay the two bills.",
    pay: "Pay interest and tax",
    net: "Net profit: ₹3 crore, the bottom line for the owners.",
    add: "Add the sale",
    remove: "Take the sale out",
    plain: "Chai alone: ₹3 crore, the same as last year.",
    with: "Net profit ₹5 crore, but ₹2 crore is a one-off. The chai business didn't grow.",
  },
};

// Chapter 2 · "The balance sheet" (BalanceSheet.jsx)
export const WA17V2_CH2_BALANCE = {
  items: [
    { id: "outlets", label: "Outlets & equipment", amount: 30, side: "owns" },
    { id: "stock", label: "Stock of tea & milk", amount: 2, side: "owns" },
    { id: "cash", label: "Cash", amount: 6, side: "owns" },
    { id: "loan", label: "Bank loan", amount: 10, side: "owes" },
    { id: "bills", label: "Unpaid supplier bills", amount: 3, side: "owes" },
  ],
  keep: 3,
  borrow: 5,
  notes: ["Kulhad on one day*, ₹ crore. Tap an item, then a pan.", "Kulhad keeps ₹3 crore of profit*.", "Kulhad borrows ₹5 crore more*."],
  texts: {
    pick: "Tap an item, then the pan it belongs on.",
    owns: "Owns",
    owes: "Owes + owners",
    wrong: "Not that pan. Is it something Kulhad has, or something it must pay?",
    balanced: "Owns ₹38 crore. Owes ₹13 crore. The other ₹25 crore is the owners' equity, so both pans balance.",
    keep: "Keep it",
    kept: "Cash +₹3 crore, owners' equity +₹3 crore. Still level.",
    guess_first: "Guess in the story first, then borrow.",
    borrow: "Borrow ₹5 crore",
    borrowed: "Cash +₹5 crore, loan +₹5 crore. The owners' ₹28 crore didn't move.",
    equity: "Owners' equity",
  },
};

// Chapter 3 · "Profit isn't cash" (CashTank.jsx)
export const WA17V2_CH3_CASH = {
  start: 6,
  pipes: [
    { id: "ops", label: "Running the shops", amount: 5 },
    { id: "fin", label: "Loans & shares", amount: 5 },
    { id: "invest", label: "Building outlets", amount: -8 },
  ],
  late: 4,
  profit: 3,
  pair: [
    { id: "a", label: "Company A*", profit: 3, ops: 4, fin: 0 },
    { id: "b", label: "Company B*", profit: 3, ops: -1, fin: 3 },
  ],
  notes: ["Kulhad's cash this year*, ₹ crore.", "A big customer pays ₹4 crore late*.", "Same profit, two tanks*."],
  texts: {
    play: "Play the year",
    again: "Play it again",
    played: "Started at ₹6 crore, ended at ₹8 crore. The shops earned ₹5 crore of it; the rest came from a loan.",
    late: "Late payment",
    on_time: "Paid on time",
    late_out: "Profit still says ₹3 crore. The tank ends at ₹4 crore, not ₹8 crore.",
    on_out: "Everyone paid on time: the tank ends at ₹8 crore.",
    guess_first: "Guess in the story first, then reveal the tanks.",
    reveal_a: "A: its customers paid. Profit turned into cash.",
    reveal_b: "B: profit on paper, cash from a loan. A warning sign.",
    profit: "Profit",
  },
};
