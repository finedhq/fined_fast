// WinterArc Day 28 v2 "Taxation for Investors in India" (built 2026-12-25).
// REAL rules, tax year 2026-27, new regime, resident under 60: slabs and the
// ₹60,000 rebate up to ₹12 lakh taxable (incometax.gov.in), ₹75,000 standard
// deduction, 4% cess; equity STCG 20% / LTCG 12.5% above ₹1.25 lakh after
// more than 12 months, debt funds bought after 1 Apr 2023 at slab, gold ETF
// 12.5% after more than 12 months with no ₹1.25 lakh limit (ICICI Prudential
// MF tax snapshot 2026-27, Finance Act 2026). The rebate doesn't cover tax on
// gains charged at these special rates. Every pay and gain amount is made up (*).
// Checked in winterarcDays1630.test.js.

// Chapter 1 · "Salary on the stairs" (TaxStairs.jsx)
export const WA28V2_CH1_STAIRS = {
  arjun: 540000,
  friend: 1500000,
  notes: ["The new regime's tax stairs. Arjun's pay: ₹5.4 lakh*.", "Arjun's tax before and after the rebate.", "A friend's pay: ₹15 lakh*."],
  foot: "New tax regime, tax year 2026-27, under 60. Rules as of Dec 2026; tax rules change.",
  texts: {
    before: "Pay ₹5,40,000*. First, take off the standard deduction.",
    cut: "Take ₹75,000 off",
    uncut: "Put it back",
    after: "₹4,65,000 is taxable. ₹4 lakh pays 0%, the other ₹65,000 pays 5%: ₹3,250.",
    rebate: "Apply the rebate",
    unrebate: "Take it away",
    norebate: "₹3,250 of tax, so far.",
    rebated: "Taxable income is under ₹12 lakh, so the rebate wipes out the ₹3,250. Tax: ₹0.",
    guess_first: "Guess in the story first.",
    friend: "₹0 + ₹20,000 + ₹40,000 + ₹33,750 = ₹93,750. Add the 4% cess: ₹97,500, about 6.5% of the friend's pay.",
  },
};

// Chapter 2 · "Short or long?" (HoldingClock.jsx)
export const WA28V2_CH2_CLOCK = {
  months: [5, 12, 14],
  gain: 10000,
  sellAt: [8, 14],
  bucket: { min: 50000, max: 300000, step: 50000, start: 100000 },
  notes: ["How long has Arjun held the shares?", "A ₹10,000 gain* on Kulhad shares.", "Long-term equity gains in one tax year*."],
  foot: "Listed shares and equity funds. Tax shown before the 4% cess.",
  texts: {
    short: "{m} months: short-term. Gains are taxed at 20%.",
    edge: "Exactly 12 months still counts as short-term. It has to be more than 12.",
    long: "{m} months: long-term. The rate drops to 12.5%, and only above ₹1.25 lakh of gains a year.",
    guess_first: "Guess in the story first.",
    short_out: "Sold at 8 months: 20% of ₹10,000 = ₹2,000. The salary rebate doesn't cover this.",
    long_out: "Sold at 14 months: long-term, and well inside ₹1.25 lakh. Tax: ₹0.",
    inside: "{g} of gains fits inside the ₹1.25 lakh limit. Tax: ₹0.",
    over: "{o} spills over the limit. 12.5% of that is {t}.",
  },
};

// Chapter 3 · "Different jars, different tax" (TaxJars.jsx)
export const WA28V2_CH3_JARS = {
  jars: [
    { id: "fd", label: "FD interest", icon: "bank", back: "Added to your income and taxed at your slab rate, every year." },
    { id: "debt", label: "Debt fund", icon: "file", back: "Bought after 1 April 2023: slab rate, however long you hold it." },
    { id: "equity", label: "Equity fund", icon: "chart", back: "20% up to 12 months. After that 12.5%, above ₹1.25 lakh a year." },
    { id: "gold", label: "Gold ETF", icon: "coins", back: "Slab rate up to 12 months. After that 12.5%, with no ₹1.25 lakh limit." },
    { id: "ppf", label: "PPF", icon: "vault", back: "Interest and the maturity amount are tax-free." },
  ],
  sales: [
    { id: "index", label: "Index fund", gain: 90000, equity: true },
    { id: "large", label: "Large-cap fund", gain: 70000, equity: true },
    { id: "gold", label: "Gold ETF", gain: 40000, equity: false },
  ],
  checks: [
    { id: "held", label: "How long has he held them?", answer: "7 months. Short-term, so 20%." },
    { id: "gain", label: "What's the gain?", answer: "100 × (₹72 − ₹60) = ₹1,200*. The tax is on this, not on the ₹7,200." },
    { id: "tax", label: "What would the tax be?", answer: "20% of ₹1,200 = ₹240, before the cess." },
    { id: "wait", label: "What if he waits?", answer: "Past 12 months it could be ₹0. But the price could fall before then." },
  ],
  notes: ["Five jars. Tap each to see its tax.", "Mum's gains*, all held for over two years.", "100 Kulhad shares: ₹60 → ₹72*."],
  foot: "Tax shown before the 4% cess, if there are no other gains and the rules stay the same.",
  texts: {
    flip: "Tap a jar to turn it over.",
    flipped: "Same ₹100 of growth, five different tax rules.",
    now: "By 31 March",
    next: "From 1 April",
    spill: "{o} of equity gains spill over ₹1.25 lakh in one year. Try moving one sale.",
    fits: "Each year's equity gains fit under ₹1.25 lakh. Only the gold is taxed: ₹5,000.",
    check: "Tap each question before he sells.",
    checked: "Now he can decide with the tax in view. Tax is one reason to wait, not the only one.",
  },
};
