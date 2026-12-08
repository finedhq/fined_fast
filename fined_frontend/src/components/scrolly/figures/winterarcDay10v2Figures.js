// WinterArc Day 10 v2 "Stock Market Basics": Arjun's favourite chai chain,
// Kulhad Co.*, goes public. Every company, price and count here is made up;
// the rules (one lot per retail winner by lottery when oversubscribed, the
// Nifty 50 = 50 NSE companies and Sensex = 30 BSE companies, both free-float
// weighted) are real. Checked by script (winterarcDays815.test.js):
//   ₹50 crore ÷ 10 lakh / 1 crore / 5 crore shares = ₹500 / ₹50 / ₹10;
//   +25 lakh new shares at ₹50 = ₹12.5 crore, founder 80%, Kulhad ₹62.5 crore;
//   Chai Tapri 10 lakh × ₹400 = ₹40 crore;
//   300 shares × ₹50 = ₹15,000 a lot; 3,00,000 applicants ÷ 20,000 lots = 15×;
//   FinEd Five 10,000 ÷ 10 = 1,000; Kisan +20% and Big Bank −5% → 996;
//   Big Bank weight 40% free float, 57% full.

// Chapter 1 · "What is a share?" (KulhadSlicer.jsx)
export const WA10V2_CH1_KULHAD = {
  name: "Kulhad Co.*",
  value: 50e7, // ₹50 crore
  options: [
    { shares: 10e5, tiles: 16 },
    { shares: 1e7, tiles: 49 },
    { shares: 5e7, tiles: 100 },
  ],
  pick: 1, // 1 crore shares: the count the rest of the day uses
  raise: { shares: 1e7, price: 50, newShares: 25e5, outlets: 40 },
  rival: { name: "Chai Tapri*", price: 400, shares: 10e5 },
  route: [
    { id: "phone", label: "Arjun's order" },
    { id: "broker", label: "Broker app" },
    { id: "exchange", label: "NSE / BSE" },
    { id: "demat", label: "Demat account" },
  ],
  notes: [
    "Kulhad Co.* is worth ₹50 crore. Pick how many slices.",
    "Kulhad sells 25 lakh new shares at ₹50 each.",
    "Which company is worth more?",
    "How a listed share reaches Arjun.",
  ],
  texts: {
    slice: "Same company. More slices just means a smaller price for each.",
    sell: "Sell new shares",
    sold: "₹12.5 crore goes into Kulhad for 40 outlets. The founder owns 80% of a bigger company.",
    founder: "Founder",
    newbies: "New investors",
    guess_first: "Tap your guess on the card first.",
    cap: "Market cap = share price × number of shares. The cheaper share belongs to the bigger company.",
    buy: "Buy 1 share",
    again: "Buy again",
    route_done: "The share now sits in Arjun's demat account, in his name.",
  },
};

// Chapter 2 · "IPO day" (IpoDay.jsx)
export const WA10V2_CH2_IPO = {
  price: 50,
  lot: 300,
  lots: 20000,
  applicants: 300000,
  days: [1.2, 4.8, 15],
  msPerDay: 1100,
  seats: 15,
  arjunSeat: 0,
  winnerSeat: 9,
  // listing day in ₹ (made up), no direction implied
  listing: [50, 53.2, 51.4, 48.6, 47.3, 49.8, 52.1, 50.2, 48.4, 49.6, 51.3, 50.4],
  past: [
    { name: "Ink Pot*", r: 16 },
    { name: "Ghar Fix*", r: -9 },
    { name: "Tiny Pay*", r: 3 },
    { name: "Hill Tea*", r: -14 },
  ],
  notes: [
    "Flip the day. Follow Arjun's ₹15,000.",
    "Small investors' share of the IPO: 20,000 lots of ₹15,000.",
    "One lot per winner, drawn by lottery.",
    "A listing day*, and four past IPOs*.",
  ],
  texts: {
    ipo: "IPO day",
    later: "A month later",
    to_company: "Kulhad Co.* gets it, to build outlets.",
    to_seller: "Another investor gets it. Kulhad gets ₹0.",
    play: "Play the three days",
    replay: "Play again",
    over: "{n}× oversubscribed: {a} applicants for {l} lots.",
    guess_first: "Tap your guess on the card first.",
    draw: "Run the draw",
    redraw: "Draw again",
    missed: "Not Arjun this time. His ₹15,000 is unblocked and back in his account.",
    listing: "The price is set by buyers and sellers from the first minute.",
    past_title: "Listing day for four past IPOs*",
  },
};

// Chapter 3 · "What the market means" (Scoreboard.jsx). Free-float caps in
// ₹ crore; index = total ÷ 10, so it starts at 1,000.
export const WA10V2_CH3_INDEX = {
  companies: [
    { id: "bank", name: "Big Bank*", cap: 4000, full: 8000, x: 30, y: 46, tint: "#4c6ef5" },
    { id: "pixel", name: "Pixel Pay*", cap: 2500, x: 72, y: 36, tint: "#7048e8" },
    { id: "sun", name: "Sun Power*", cap: 1500, x: 70, y: 76, tint: "#f59f00" },
    { id: "steel", name: "Steel Co.*", cap: 1200, x: 36, y: 84, tint: "#868e96" },
    { id: "kisan", name: "Kisan Seeds*", cap: 800, x: 88, y: 60, tint: "#37b24d" },
  ],
  divisor: 10,
  guessMoves: { kisan: 20, bank: -5 },
  range: [-20, 20],
  snap: 5,
  target: 1050,
  kulhad: -4,
  news: 1,
  notes: [
    "The FinEd Five*: five big companies*. Bubble size = weight.",
    "Kisan Seeds* jumps 20%. Big Bank* slips 5%.",
    "Tap − or + on a company (5% a tap). Hit exactly 1,050.",
    "Big Bank's owners keep half its shares off the market.",
  ],
  texts: {
    tv: "Market up {n}%",
    phone: "Kulhad Co.* {k}",
    outside: "Not in the index",
    start: "Starts at 1,000.",
    guess_first: "Tap your guess on the card first.",
    after: "Kisan adds 16 points. Big Bank takes away 20. The bigger company won.",
    hit: "1,050 exactly. You moved the market.",
    reset: "Reset prices",
    full: "Full market cap: Big Bank counts all ₹8,000 crore and weighs 57%.",
    free: "Free float: only shares the public can trade count, so Big Bank weighs 40%.",
    real: "Nifty 50: 50 companies on the NSE. Sensex: 30 companies on the BSE. Both use free float.",
  },
};
