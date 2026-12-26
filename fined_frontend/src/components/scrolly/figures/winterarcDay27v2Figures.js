// WinterArc Day 27 v2 "Your First Salary" (built 2026-12-10; replaces the
// retirement day). Every salary figure is made up (*). Real: EPF is 12% of
// basic from the employee, matched by the employer (part goes to EPS);
// (basic here is about 60% of pay); TDS is
// income tax in advance. Checked by script (winterarcDays1630.test.js):
// ₹6,00,000 − 36,000 − 14,400 − 6,000 − 48,000 = ₹4,95,600 fixed →
// ₹41,300 a month; − ₹3,000 PF − ₹200 PT = ₹38,100; offer A bad year
// ₹5.52 lakh vs B ₹5.6 lakh; ₹5,000 a month at 10% from 22 vs 32 to 60 ≈
// ₹2.60 crore vs ₹92.3 lakh.

// Chapter 1 · "CTC isn't in-hand" (CtcUnwrap.jsx)
export const WA27V2_CH1_CTC = {
  ctc: 600000,
  layers: [
    { id: "pf", label: "Employer's PF", amount: 36000 },
    { id: "grat", label: "Gratuity (paid later)", amount: 14400 },
    { id: "ins", label: "Group insurance", amount: 6000 },
    { id: "var", label: "Variable pay", amount: 48000 },
  ],
  deductions: [
    { id: "epf", label: "His PF (12% of basic)", amount: 3000 },
    { id: "pt", label: "Professional tax", amount: 200 },
  ],
  offers: {
    a: { label: "Offer A*", fixed: 480000, variable: 120000 },
    b: { label: "Offer B*", fixed: 560000, variable: 0 },
  },
  notes: ["₹6 lakh CTC*, layer by layer.", "₹48,000 variable pay*, two kinds of year.", "Two offers, a good year and a bad one*."],
  texts: {
    guess_first: "Guess in the story first, then unwrap.",
    unwrap: "Unwrap",
    again: "Unwrap again",
    done: "₹4,95,600 a year of fixed pay: ₹41,300 a month. Minus his PF and professional tax: ₹38,100 in hand.",
    full: "100% bonus",
    part: "60% bonus",
    full_out: "Full bonus: ₹5,43,600 of pay this year.",
    part_out: "A 60% year: ₹5,24,400. Same CTC, ₹19,200 less.",
    good: "Good year",
    bad: "Bad year",
    good_out: "Good year: A pays ₹6 lakh, B ₹5.6 lakh.",
    bad_out: "Bad year: A pays ₹5.52 lakh, B still ₹5.6 lakh.",
  },
};

// Chapter 2 · "Read the payslip" (PayslipCard.jsx)
export const WA27V2_CH2_SLIP = {
  earnings: [
    { id: "basic", label: "Basic pay", amount: 25000 },
    { id: "hra", label: "HRA", amount: 10000 },
    { id: "spl", label: "Special allowance", amount: 6300 },
  ],
  deductions: [
    { id: "epf", label: "PF (12% of basic)", amount: 3000 },
    { id: "pt", label: "Professional tax", amount: 200 },
    { id: "tds", label: "TDS", amount: 0 },
  ],
  pf: { employee: 3000, employer: 3000 },
  notes: ["Arjun's first payslip*. Tap each line.", "Payday: two PF coins*.", "TDS on his payslip*."],
  texts: {
    tap: "Tap each line.",
    net: "Earnings ₹41,300 − deductions ₹3,200 = ₹38,100 in his bank.",
    payday: "Payday",
    again: "Payday again",
    paid: "₹3,000 from Arjun + ₹3,000 from his employer, every month, towards his PF and pension. Part of the employer's share goes to the pension scheme, EPS.",
    guess_first: "Guess in the story first.",
    tds_out: "At ₹6 lakh a year, his tax for the year works out to zero under the new regime (Day 28 shows how), so his TDS is ₹0. His senior earns more, so tax is taken a little each month.",
  },
};

// Chapter 3 · "Salary-day autopilot" (SalaryDay.jsx)
export const WA27V2_CH3_AUTO = {
  salary: 38100,
  plans: {
    spend: [
      { id: "bills", label: "Rent & bills", amount: 22000 },
      { id: "fun", label: "Fun", amount: 15600 },
      { id: "jar", label: "Emergency jar", amount: 0 },
      { id: "sip", label: "SIP", amount: 500 },
    ],
    save: [
      { id: "sip", label: "SIP", amount: 5000 },
      { id: "jar", label: "Emergency jar", amount: 3000 },
      { id: "bills", label: "Rent & bills", amount: 22000 },
      { id: "fun", label: "Fun", amount: 8100 },
    ],
  },
  raise: 5000,
  shares: [0, 50, 100],
  rate: 10,
  climbers: [
    { id: "arjun", label: "Arjun, from 22", age: 22 },
    { id: "cousin", label: "Cousin, from 32", age: 32 },
  ],
  monthly: 5000,
  end: 60,
  notes: ["Salary day: ₹38,100 lands*.", "A ₹5,000 raise*. How much goes to the SIP?", "₹5,000 a month to 60, at 10% a year*."],
  texts: {
    spend: "Spend first",
    save: "Save first",
    spend_out: "Spend first: the SIP gets whatever's left at month end, ₹500 this month.",
    save_out: "Save first: ₹8,000 saved on day one, and he lives on the rest.",
    raise_out: "{m} a month more into his SIP for 10 years at 10%*: about {v}.",
    zero: "All of the raise goes to spending. Nothing extra saved.",
    race: "Race to 60",
    again: "Race again",
    raced: "Arjun about {a}, his cousin about {b}: ten years' head start made his pot nearly three times as big.",
  },
};
