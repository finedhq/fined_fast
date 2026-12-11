// WinterArc Day 13 v2 "Fixed Income Investments" (rebuilt 2026-12-08):
// Arjun lends, drawn and animated with motion. The bond's terms, Volt
// Scooters*, the coupons on the rating ladder and the debt fund's fall are
// made up and marked *; the rating scale (AAA down to D) and DICGC cover of
// ₹5 lakh per depositor per bank are real. Annual coupons, one market rate.
// Checked by script (winterarcDays815.test.js): ₹700 a year, ₹3,500 + ₹10,000;
// 7% bond at 8%: 1y ₹9,907, 3y ₹9,742, 5y ₹9,601, 10y ₹9,329; at 6%: 5y
// ₹10,421; buyers say yes at or under ₹9,601 (yield ≥ 8%).

// Chapter 1 · "Be the lender" (BondLend.jsx)
export const WA13V2_CH1_LEND = {
  face: 10000,
  coupon: 7,
  years: 5,
  rival: { name: "Volt Scooters*", coupon: 11 },
  ladder: [
    { id: "AAA", coupon: 7.5, note: "Highest grade" },
    { id: "AA", coupon: 8 },
    { id: "A", coupon: 8.5 },
    { id: "BBB", coupon: 9.5, note: "Lowest of the 'investment grade' rungs" },
    { id: "BB", coupon: 11 },
    { id: "B", coupon: 12.5 },
    { id: "C", coupon: 15 },
    { id: "D", coupon: null, note: "Has defaulted" },
  ],
  notes: [
    "Arjun's bond*: ₹10,000 to the government for 5 years at 7%.",
    "Five years of a 7% coupon.",
    "Same ₹10,000, same 5 years. Two borrowers.",
    "Tap a rung. Coupons on offer are made up*.",
  ],
  texts: {
    lend: "Lend ₹10,000",
    lent: "Arjun's ₹10,000 went to the government. He holds a promise: ₹700 a year, ₹10,000 back in year 5.",
    again: "Play it again",
    play: "Play 5 years",
    played: "₹3,500 in coupons, then the ₹10,000 back, if the borrower pays.",
    coupons: "Coupons",
    back: "Face value back",
    gov: "Government",
    guess_first: "Tap your guess on the card first.",
    compare: "Compare the two",
    compared: "Volt* has to offer 4% more a year to get lenders to take the extra risk.",
    tap: "Tap a rung",
    offers: "{r}: offers about {c}* a year.",
    default: "D: the borrower has already missed payments.",
    foot: "A rating is an opinion and can change. It isn't a guarantee.",
    face: "Face value",
    coupon: "Coupon",
    maturity: "Maturity",
  },
};

// Chapter 2 · "The seesaw" (RateSeesaw.jsx)
export const WA13V2_CH2_SEESAW = {
  face: 10000,
  coupon: 7,
  years: 5,
  newRate: 8,
  ask: { min: 9300, max: 10000, step: 50, start: 10000 },
  buyers: [7.6, 7.8, 8, 8, 8.2],
  lengths: [1, 5, 10],
  rates: [6, 7, 8],
  notes: [
    "Arjun's 7% bond, 5 years left. New bonds pay 8%*.",
    "Slide the asking price. Five buyers compare it with a new 8% bond.",
    "Pick a length and a market rate.",
  ],
  texts: {
    raise: "Raise rates to 8%",
    lower: "Back to 7%",
    guess_first: "Tap your guess on the card first.",
    raised: "His bond still pays ₹700, but a new one pays ₹800. Its price drops to about ₹9,601.",
    rate: "Market rate",
    price: "Bond price",
    ask: "Asking price",
    yield: "Buyer's yield at this price",
    yes: "{n} of 5 buyers say yes.",
    sold: "Sold. At about ₹9,601 and below, a buyer earns 8%, the same as a new bond.",
    none: "Nobody bites. A new 8% bond beats your price.",
    years: "{n} yr",
    hold: "Held to maturity, he still gets every coupon and ₹10,000, if the borrower pays.",
    up: "Above ₹10,000: the old 7% now beats new bonds.",
    down: "Below ₹10,000: new bonds pay more.",
    par: "Exactly ₹10,000: the rate matches the coupon.",
  },
};

// Chapter 3 · "Three ways to lend" (ThreeLenders.jsx)
export const WA13V2_CH3_THREE = {
  start: 10000,
  bondAfter: 9601,
  fundFall: 2,
  tiles: [
    { id: "fd", name: "Bank FD", note: "5 years at a fixed rate" },
    { id: "bond", name: "Government bond", note: "5 years, 7% coupon" },
    { id: "debt", name: "Debt fund", note: "Holds many bonds" },
  ],
  rows: [
    { label: "You lend to", fd: "A bank", bond: "The government", debt: "Many borrowers, through a fund" },
    { label: "Can its value move?", fd: "No, the amount is fixed", bond: "Its price moves if you sell early", debt: "Yes, the NAV moves daily" },
    { label: "Protection", fd: "DICGC: up to ₹5 lakh per depositor per bank", bond: "The government's promise", debt: "Not covered like a deposit" },
    { label: "Getting out early", fd: "Break it, often with a penalty", bond: "Sell at the market price", debt: "Redeem at that day's NAV" },
  ],
  needs: [
    { id: "exact", label: "Know the exact amount at the end", fits: ["fd", "bond"] },
    { id: "cover", label: "Covered like a deposit", fits: ["fd"] },
    { id: "spread", label: "Spread over many borrowers", fits: ["debt"] },
  ],
  notes: ["₹10,000 in each. Then the RBI raises rates.", "Fill the card one row at a time.", "What matters most? Tap a need."],
  texts: {
    rbi: "RBI raises rates",
    again: "Replay rate day",
    guess_first: "Tap your guess on the card first.",
    moved: "The FD didn't move. The bond and the fund fell. Held to the end, the bond still pays as promised.",
    next: "Next row",
    full: "Full card. No winner, just different jobs.",
    pick: "Tap a need.",
    fits: "Built for it: {x}.",
    foot: "This describes each option. It isn't a recommendation.",
  },
};
