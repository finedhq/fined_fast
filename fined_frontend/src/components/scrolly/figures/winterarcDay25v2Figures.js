// WinterArc Day 25 v2 "How Stock Market Trading Works" (built 2026-12-10).
// Real (checked 10 Dec 2026): most trades settle T+1 (optional T+0 for some
// shares at some brokers); STT on delivery 0.1% on buy and on sell
// (unchanged in Budget 2026); stamp duty 0.015% on delivery buys; NSE
// cash-market transaction charge 0.00307% (re-checked 24 Dec 2026); SEBI fee ₹10 a crore; GST 18%
// on brokerage and fees. A depository charge applies to each delivery sale
// (₹15.34 with GST at Zerodha). Broker fee ₹20*, depository charge ₹15* and
// the queue are made up.
// Checked by script (winterarcDays1630.test.js): market order for 100 →
// ₹60.10 average; buy charges on ₹6,000 ≈ ₹30.7; a buy-and-sell ≈ ₹75.5.

// Chapter 1 · "Three accounts" (AccountKeys.jsx)
export const WA25V2_CH1_KEYS = {
  doors: [
    { id: "bank", label: "Bank account", holds: "Rupees" },
    { id: "trading", label: "Trading account", holds: "Orders" },
    { id: "demat", label: "Demat account", holds: "Shares" },
  ],
  jobs: [
    { id: "j1", text: "Holds the rupees he pays with", door: "bank" },
    { id: "j2", text: "Sends his order to the exchange", door: "trading" },
    { id: "j3", text: "Holds the shares he owns", door: "demat" },
    { id: "j4", text: "Gets the sale money when he sells", door: "bank" },
  ],
  notes: ["Three keys, three doors. Tap each key.", "Tap a job, then its account.", "Follow one share after the trade."],
  texts: {
    open: "Tap a key.",
    all: "Money in the bank, orders through trading, shares in demat.",
    pick: "Tap a job, then an account.",
    wrong: "Not that one. Is it about money, orders or shares?",
    sorted: "Each account has one job.",
    guess_first: "Guess in the story first, then follow the share.",
    route: "Exchange → clearing → his demat at a depository. The broker passes orders; it doesn't keep the shares.",
  },
};

// Chapter 2 · "Market or limit" (OrderQueue.jsx)
export const WA25V2_CH2_ORDERS = {
  qty: 100,
  sellers: [
    { price: 60, qty: 50 },
    { price: 60.2, qty: 80 },
    { price: 60.5, qty: 100 },
  ],
  buyers: [
    { price: 59.9, qty: 120 },
    { price: 59.8, qty: 60 },
  ],
  limitGuess: 59.8,
  limit: { min: 59.6, max: 60.6, step: 0.1, start: 60.1 },
  notes: ["Sellers' queue for Kulhad*, cheapest first.", "A limit order at ₹59.80*.", "Your limit for 100 shares*."],
  texts: {
    send: "Send market order for 100",
    again: "Send it again",
    filled: "50 at ₹60.00 and 50 at ₹60.20: an average of ₹60.10. Filled at once, at the prices on offer.",
    guess_first: "Guess in the story first, then send the limit order.",
    sendLimit: "Send limit order at ₹59.80",
    waiting: "It joins the buyers' queue at ₹59.80. No seller comes down that far today, so it expires unfilled when the market closes.",
    yours: "Limit ₹{l}: {f} of 100 filled{avg}.",
    none: "Limit ₹{l}: nothing fills; it waits in the buyers' queue.",
  },
};

// Chapter 3 · "After you press Buy" (SettleClock.jsx)
export const WA25V2_CH3_SETTLE = {
  amount: 6000,
  rates: { broker: 20, stt: 0.1, exchange: 0.00307, sebi: 0.0001, stamp: 0.015, gst: 18, dp: 15 },
  paces: [
    { id: "year", label: "Once a year", trades: 1 },
    { id: "month", label: "Monthly", trades: 12 },
    { id: "day", label: "Daily", trades: 250 },
  ],
  notes: ["Day 0, the trade. Day 1, settlement.", "Arjun's contract note*: buying ₹6,000.", "Buying, then selling, ₹6,000 of shares*."],
  texts: {
    play: "Play day 0 to day 1",
    again: "Play it again",
    played: "Day 1: money reached the seller, shares reached Arjun's demat. The clearing corporation stood in the middle.",
    lines: "Tap each charge.",
    total: "About ₹{t} on a ₹6,000 buy, before selling*.",
    pace: "{p}: about ₹{c} a year in charges*.",
    foot: "Rates as of Dec 2026; brokers' fees differ.",
    paceFoot: "Counts trades where the shares reach the demat before he sells, with a ₹15* depository charge on each sale. Same-day trades have different charges.",
  },
};
