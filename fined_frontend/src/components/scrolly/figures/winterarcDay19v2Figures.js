// WinterArc Day 19 v2 "Investment Returns" (built 2026-12-10). Every
// investment here is made up and marked *. Checked by script
// (winterarcDays1630.test.js): doubling in 2 / 6 / 12 years ≈ 41.4% / 12.2% /
// 5.9% a year; rule of 72 at 6 / 9 / 12% → 12 / 8 / 6 years; FD at 7% for 6
// years ≈ +50%; Arjun's SIP ₹2,000 × 12 → ₹25,800 ≈ 14.1% XIRR, but 7.5% if
// all ₹24,000 went in on day 1; FD ₹1 lakh → ₹1.4 lakh in 5 years ≈ 7.0%;
// real returns at 6% inflation ≈ 0.9% / 5.9% / 7.7%.

// Chapter 1 · "How long did it take?" (DoublingClock.jsx)
export const WA19V2_CH1_CLOCK = {
  start: 10000,
  end: 20000,
  spans: [2, 6, 12],
  rates: [6, 9, 12],
  fd: { rate: 7, years: 6 },
  notes: ["₹10,000 became ₹20,000*. Spin the clock.", "The rule of 72*. Pick a yearly rate.", "Mum's FD vs the friend's share, 6 years*."],
  texts: {
    guess_first: "Guess in the story first. Then spin the clock.",
    years: "{n} years",
    per_year: "About {r}% a year",
    total: "Total",
    yearly: "Per year",
    totals: "In total, 50% against 100%. The share looks twice as good.",
    yearlies: "Per year, about 7% against 12.2%. Better, but not twice as good.",
    rule: "72 ÷ {r} = {y} years to double.",
  },
};

// Chapter 2 · "The SIP puzzle" (SipCoins.jsx)
export const WA19V2_CH2_SIP = {
  amount: 2000,
  months: 12,
  end: 25800,
  notes: ["Arjun's SIP*: ₹2,000 at the start of each month.", "₹24,000 in, ₹25,800 now*.", "Same ₹25,800, two ways in*."],
  texts: {
    play: "Play the year",
    again: "Play it again",
    played: "₹24,000 in, ₹25,800 now: +7.5%. But the first ₹2,000 was invested for 12 months and the last for only one.",
    guess_first: "Guess in the story first, then reveal the yearly rate.",
    revealed: "Counting when each ₹2,000 went in, about 14% a year. That's the XIRR.",
    monthly: "Month by month",
    lump: "All on day 1",
    lump_out: "All ₹24,000 in from day one, ending at ₹25,800: just 7.5% a year.",
    monthly_out: "Month by month, the same ending works out to about 14% a year.",
    wait: "months invested",
  },
};

// Chapter 3 · "A fair comparison" (ReturnCards.jsx)
export const WA19V2_CH3_FAIR = {
  inflation: 6,
  cards: [
    { id: "fd", name: "Mum's FD*", total: "₹1 lakh → ₹1.4 lakh", time: "5 years", start: 100000, end: 140000, years: 5 },
    { id: "share", name: "Friend's share*", total: "₹10,000 → ₹20,000", time: "6 years", start: 10000, end: 20000, years: 6 },
    { id: "sip", name: "Arjun's SIP*", total: "₹24,000 → ₹25,800", time: "1 year, monthly", xirr: true },
  ],
  notes: ["Three scorecards*. Flip each one.", "Take away 6% inflation*.", "Rank them by yearly return."],
  texts: {
    flip: "Tap a card to flip it.",
    flipped: "Only the yearly rates can be lined up against each other.",
    infl: "Take away inflation",
    back: "Show returns before inflation",
    real_out: "After 6% inflation: FD about 0.9%, share about 5.9%, SIP about 7.7%.",
    nominal_out: "Before inflation: FD 7.0%, share 12.2%, SIP 14.1%.",
    rank: "Tap the cards in order, highest yearly return first.",
    check: "Check my order",
    reset: "Try again",
    right: "Right: SIP, share, FD. But the SIP has only one year behind it, so its rate could change a lot.",
    wrong: "Not quite. Per year: SIP about 14.1%, share 12.2%, FD 7.0%.",
  },
};
