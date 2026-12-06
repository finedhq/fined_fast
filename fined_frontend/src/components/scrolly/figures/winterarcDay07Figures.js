// WinterArc Day 7 "The Indian Financial Ecosystem": the three chapter
// figures. Every regulator, route and clock is real (sources in the spec:
// RB-IOS 2026, SEBI SCORES 2.0, the insurance ombudsman route, NPCI's
// profile, 1930). Amounts in tickets are made up.

const TOWERS = [
  { id: "rbi", label: "RBI", remit: "banks, lenders, payments" },
  { id: "sebi", label: "SEBI", remit: "markets, brokers, mutual funds" },
  { id: "irdai", label: "IRDAI", remit: "insurance" },
  { id: "pfrda", label: "PFRDA", remit: "pensions, including NPS" },
];

// Chapter 1 · "Referees and players" (CityMap.jsx).
export const WA7_CH1_CITY = {
  towers: TOWERS,
  players: [
    { id: "bank", label: "Arjun's bank", tower: "rbi", why: "Banks are the RBI's." },
    { id: "nbfc", label: "Loan-app lender (NBFC)", tower: "rbi", why: "Lenders that aren't banks are mostly the RBI's too." },
    { id: "npci", label: "UPI network (NPCI)", tower: "rbi", why: "UPI runs on NPCI's network. NPCI was set up by the RBI and the Indian Banks' Association and is authorised by the RBI." },
    { id: "broker", label: "Stockbroker", tower: "sebi", why: "Brokers are SEBI's." },
    { id: "exchange", label: "Stock exchange (NSE, BSE)", tower: "sebi", why: "Stock exchanges are SEBI's. They also help police brokers." },
    { id: "fund", label: "Mutual fund house", tower: "sebi", why: "Mutual funds are SEBI's." },
    { id: "insurer", label: "Health insurer", tower: "irdai", why: "Insurers are IRDAI's." },
    { id: "nps", label: "NPS pension account", tower: "pfrda", why: "NPS is a pension scheme, so PFRDA watches it." },
  ],
  notes: [
    "Money City: four referees, each with its own patch.",
    "Who watches whom? Tap a player, then its referee.",
    "The roads light up.",
    "One more building. Where does AMFI go?",
    "What a referee does, and doesn't.",
  ],
  texts: {
    after_done: "Placed. Scroll on to see the real roads.",
    score: "You placed {n} of {of} on the right road.",
    not_sorted: "You haven't placed the players in 1.2. Here are the real roads.",
    amfi_right: "Right. Many people get this one wrong.",
    amfi_close: "Close: AMFI lives in SEBI's district, but it's the industry's own body, not the referee.",
    amfi_other: "AMFI is the fund houses' association. SEBI is the referee.",
    amfi_body: "AMFI is the association of mutual fund houses. It isn't a regulator. It registers mutual fund distributors, who get an ARN, and runs investor-awareness work. SEBI regulates mutual funds.",
    fake_banner: "SEBI-approved! 5% a month guaranteed",
  },
};

// Chapter 2 · "Follow Arjun's day" (RouteDay.jsx). A route without `button`
// plays when the step is reached.
export const WA7_CH2_ROUTES = {
  routes: [
    {
      id: "chai",
      time: "9:00",
      label: "₹60 chai, by UPI",
      tower: "rbi",
      towerLabel: "RBI",
      stops: ["Arjun's phone", "UPI app", "NPCI network", "Arjun's bank", "Stall's bank"],
      button: "Pay ₹60",
      after: "It crossed the RBI's roads: a UPI app, NPCI's network and two banks.",
    },
    {
      id: "policy",
      time: "13:00",
      label: "His health policy renews",
      tower: "irdai",
      towerLabel: "IRDAI",
      stops: ["Arjun's bank", "Health insurer"],
      after: "An insurance road: IRDAI's. No GST on it since September 2025. Remember Day 5?",
    },
    {
      id: "fund",
      time: "18:00",
      label: "₹500 into a mutual fund",
      tower: "sebi",
      towerLabel: "SEBI",
      stops: ["Arjun's bank", "Investing app", "Mutual fund house", "Units for Arjun"],
      button: "Invest ₹500",
      badge: "A distributor on this road shows an ARN from AMFI.",
      after: "A market road: SEBI's. Day 15 covers how to read a fund.",
    },
  ],
  notes: ["9:00 on an ordinary Monday.", "13:00.", "18:00.", "Zoom out."],
  texts: { counter: "3 referees · 1 Monday. Each watches only its own roads, which matters most when something goes wrong." },
};

// Chapter 3 · "Complaint Router" (ComplaintDesk.jsx).
const REGULATORS = ["rbi_omb", "scores", "ins_omb", "amfi"];
export const WA7_CH3_DESK = {
  chips: [
    { id: "company", label: "The company itself" },
    { id: "rbi_omb", label: "RBI Ombudsman" },
    { id: "scores", label: "SEBI SCORES" },
    { id: "ins_omb", label: "Insurance Ombudsman / Bima Bharosa" },
    { id: "c1930", label: "Cybercrime helpline 1930" },
    { id: "police", label: "Police station" },
    { id: "amfi", label: "AMFI" },
  ],
  tickets: [
    {
      id: "t1",
      label: "Ticket 1",
      short: "₹500 wrong charge",
      text: "Arjun's bank took ₹500 for an SMS alert pack he never asked for.",
      rung1: ["company"],
      rung2: ["rbi_omb"],
      regulators: REGULATORS,
      feedback: {
        skipped: "The Ombudsman only takes a complaint after you've gone to the bank. Start there.",
        right: "Bank first. If there's no reply in 30 days, or the reply doesn't fix it, the RBI Ombudsman. It's free.",
        other: "Not quite. A bank charge goes to the bank first, then up the RBI's ladder.",
        wrong: { scores: "SCORES is SEBI's, for markets. Banks are the RBI's.", ins_omb: "That route is for insurance. Banks are the RBI's.", amfi: "AMFI is the fund houses' association, not a complaint route." },
      },
    },
    {
      id: "t2",
      label: "Ticket 2",
      short: "₹1,200 failed UPI payment",
      text: "₹1,200 left Arjun's account for a UPI payment that failed. It hasn't come back.",
      rung1: ["company"],
      rung2: ["rbi_omb"],
      regulators: REGULATORS,
      feedback: {
        skipped: "Not yet: his bank or the payment app gets the first chance to fix it.",
        right: "His bank or the payment app first. If it isn't fixed in 30 days, the RBI Ombudsman, against the bank.",
        other: "Not quite. Payments are on the RBI's roads.",
        wrong: { scores: "SCORES is SEBI's, for markets. UPI is the RBI's.", ins_omb: "That route is for insurance. UPI is the RBI's." },
      },
    },
    {
      id: "t3",
      label: "Ticket 3",
      short: "Rejected health claim",
      text: "His insurer rejected a claim, saying a waiting period applied. He's had the policy 4 years.",
      rung1: ["company"],
      rung2: ["ins_omb"],
      regulators: REGULATORS,
      feedback: {
        skipped: "Not yet: the insurer gets the first chance to fix it.",
        right: "The insurer first, then the Insurance Ombudsman, or Bima Bharosa to register it with IRDAI. Waiting periods are capped at 36 months: Day 5's Claim Machine showed it.",
        other: "Not quite. Insurance has its own ladder.",
        wrong: { rbi_omb: "The RBI's ombudsman is for banks and payments. This is insurance.", scores: "SCORES is SEBI's, for markets. This is insurance." },
      },
    },
    {
      id: "t4",
      label: "Ticket 4",
      short: "A trade he never placed",
      text: "Arjun's trading account shows a trade he didn't place.",
      rung1: ["company"],
      rung2: ["scores"],
      regulators: REGULATORS,
      feedback: {
        skipped: "Not yet: the broker gets the first chance to answer.",
        right: "The broker first, then SEBI SCORES.",
        other: "Not quite. Brokers are on SEBI's roads.",
        wrong: { amfi: "AMFI is the fund houses' association, and this is a broker. SEBI SCORES is the route.", rbi_omb: "The RBI's ombudsman is for banks. Brokers are SEBI's." },
      },
    },
    {
      id: "t5",
      label: "Ticket 5",
      short: "₹5,000 to a 'SEBI-approved' WhatsApp scheme",
      text: "A WhatsApp group promised 5% a month. Arjun's friend sent ₹5,000. Now the group has vanished.",
      unregistered: true,
      rung1: ["c1930"],
      rung2: ["company", "police"],
      regulators: REGULATORS,
      feedback: {
        unregistered: "This group isn't registered with us. No referee, and no ombudsman.",
        right: "Call 1930 or report at cybercrime.gov.in straight away, and tell the bank the money was sent from. Reporting fast gives the best chance of stopping the money. The only real protection is checking registration before paying. Day 21 goes deeper on scams.",
        other: "When the other side isn't registered, report the fraud first: the cybercrime helpline.",
      },
    },
  ],
  ladders: [
    {
      id: "rbi",
      tower: "rbi",
      label: "RBI: banks, lenders, payments",
      rungs: [{ step: "The company first" }, { step: "No reply, or an unhappy one", clock: "30 days" }, { step: "RBI Ombudsman, free", clock: "within 90 days" }],
    },
    {
      id: "sebi",
      tower: "sebi",
      label: "SEBI: brokers, funds, listed companies",
      rungs: [{ step: "The company first" }, { step: "SEBI SCORES: the company must respond", clock: "21 days" }, { step: "Two levels of review if you're unhappy" }, { step: "Online dispute resolution (SMART ODR)" }],
    },
    {
      id: "ins",
      tower: "irdai",
      label: "Insurance",
      rungs: [{ step: "The insurer first" }, { step: "No reply, or an unhappy one", clock: "30 days" }, { step: "Insurance Ombudsman, free" }],
    },
  ],
  kit: ["cms.rbi.org.in", "scores.sebi.gov.in", "bimabharosa.irdai.gov.in", "1930"],
  notes: [
    "Arjun's complaints desk. Fill both rungs, then Send.",
    "Two more tickets.",
    "Three ladders, three clocks. Tap one to open it.",
    "Ticket 4.",
    "Ticket 5.",
    "Your desk.",
  ],
  texts: {
    clocks: "The ladders look alike, but the clocks differ, so note the date you complain.",
    desk_score: "{n} of {of} right first time.",
    rule: "Rule to keep: the company first, almost always.",
    unrouted: "Some tickets are still open above.",
  },
};

// ---------------------------------------------------------------------------
// Day 7 v2 (mock, 6 Dec): the same three figures, rebuilt around what Days 1–6
// taught (banks and UPI, loans, insurance). Mutual funds and SEBI's complaint
// route are left for Day 8 on. Plain words; NPCI is the "is it a referee?"
// building. The ticket desk is graded by the server: each ticket is a hidden
// quiz card (card_data.ticket_id), so the right routes live there, not here.

const TOWERS_V2 = [
  { id: "rbi", label: "RBI", remit: "banks, loans, payments like UPI" },
  { id: "sebi", label: "SEBI", remit: "shares and mutual funds (from Day 8)" },
  { id: "irdai", label: "IRDAI", remit: "insurance" },
  { id: "pfrda", label: "PFRDA", remit: "pensions, like NPS" },
];

// Chapter 1 · "Who makes the rules" (CityMap.jsx).
export const WA7V2_CH1_CITY = {
  towers: TOWERS_V2,
  hideBusAtStart: true,
  players: [
    { id: "bank", label: "Arjun's bank", tower: "rbi", why: "Banks follow the RBI's rules." },
    { id: "nbfc", label: "Loan app (an NBFC)", tower: "rbi", why: "An NBFC lends money but isn't a bank. The RBI still makes its rules." },
    { id: "goldloan", label: "Gold loan company", tower: "rbi", why: "Gold loan companies are NBFCs too, so the RBI watches them." },
    { id: "insurer", label: "Health insurer", tower: "irdai", why: "Every insurer follows IRDAI's rules." },
    { id: "bike", label: "Bike insurance company", tower: "irdai", why: "Bike, car, health or life: all insurance is IRDAI's." },
    { id: "nps", label: "NPS pension account", tower: "pfrda", why: "NPS is a pension, so PFRDA watches it." },
    { id: "trading", label: "Share trading app", tower: "sebi", why: "Anything to do with shares is SEBI's. More on that from Day 8." },
  ],
  odd: { label: "NPCI", near: "rbi", club: "Runs UPI · watched by the RBI", aria: "Where does NPCI go?" },
  notes: [
    "Four referees. Each one looks after one kind of money.",
    "Who watches whom? Tap a place, then its referee.",
    "The real map.",
    "One more name. Where does NPCI go?",
    "What a referee does, and doesn't.",
  ],
  texts: {
    after_done: "Done. Scroll on to see the real map.",
    score: "You got {n} of {of} right.",
    not_sorted: "You didn't sort them in 1.2. Here's the real map.",
    amfi_right: "Right. NPCI runs UPI, but it isn't a referee.",
    amfi_close: "Close. NPCI sits right next to the RBI, but it isn't a referee. The RBI is.",
    amfi_other: "Not quite. NPCI runs UPI, and the RBI watches it.",
    amfi_body: "NPCI was set up by the RBI and the banks to run payment systems like UPI and RuPay. It runs UPI day to day, but the RBI is the referee. So a UPI problem goes to your bank or UPI app first, then up the RBI's ladder.",
    fake_banner: "RBI-approved! 5% a month guaranteed",
  },
};

// Chapter 2 · "Follow Arjun's day" (RouteDay.jsx).
export const WA7V2_CH2_ROUTES = {
  routes: [
    {
      id: "chai",
      time: "9:00",
      label: "₹60 chai, by UPI",
      tower: "rbi",
      towerLabel: "RBI",
      stops: ["Arjun's UPI app", "NPCI's network", "Arjun's bank", "Chai stall's bank"],
      button: "Pay ₹60",
      after: "Banks and UPI: all of this is the RBI's area.",
    },
    {
      id: "policy",
      time: "13:00",
      label: "₹9,800 health insurance, by UPI",
      tower: "irdai",
      towerLabel: "IRDAI",
      stops: ["Arjun's UPI app", "Arjun's bank", "Health insurer"],
      button: "Pay ₹9,800",
      after: "He paid by UPI, but what he bought is insurance. So the referee is IRDAI, not the RBI.",
    },
    {
      id: "emi",
      time: "18:00",
      label: "₹2,500 loan EMI, taken automatically",
      tower: "rbi",
      towerLabel: "RBI",
      stops: ["Arjun's bank", "Auto-debit", "Loan app (an NBFC)"],
      after: "A loan from an NBFC. The RBI's area again.",
    },
  ],
  notes: ["9:00 on an ordinary Monday.", "13:00.", "18:00.", "All three, side by side."],
  texts: { counter: "One bank account, two referees. What he paid for decides who watches it, not how he paid." },
};

// Chapter 3 · "Where to complain" (ComplaintDesk.jsx, graded mode).
const REGULATORS_V2 = ["rbi_omb", "ins_omb"];
export const WA7V2_CH3_DESK = {
  graded: true,
  chips: [
    { id: "company", label: "The company itself" },
    { id: "rbi_omb", label: "RBI Ombudsman" },
    { id: "ins_omb", label: "Insurance Ombudsman" },
    { id: "c1930", label: "Cybercrime helpline 1930" },
    { id: "police", label: "Police station" },
  ],
  tickets: [
    {
      id: "t1",
      label: "Ticket 1",
      short: "₹500 charge he never asked for",
      text: "Arjun's bank took ₹500 for SMS alerts he never signed up for.",
      regulators: REGULATORS_V2,
      feedback: {
        skipped: "The ombudsman only takes your complaint after you've given the bank a chance. Start with the bank.",
        other: "Not quite. This is a bank, so think about whose rules banks follow.",
        wrong: { ins_omb: "That one is for insurance. Banks are the RBI's.", c1930: "1930 is for fraud. This is a real bank making a mistake." },
      },
    },
    {
      id: "t2",
      label: "Ticket 2",
      short: "₹1,200 UPI payment failed",
      text: "₹1,200 left Arjun's account for a UPI payment that failed. It hasn't come back.",
      regulators: REGULATORS_V2,
      feedback: {
        skipped: "Not yet. His bank or UPI app gets the first chance to fix it.",
        other: "Not quite. UPI payments are the RBI's area.",
        wrong: { ins_omb: "That one is for insurance. UPI is the RBI's.", c1930: "1930 is for fraud. A failed payment is a bank or app problem." },
      },
    },
    {
      id: "t3",
      label: "Ticket 3",
      short: "Hospital claim turned down",
      text: "His insurer turned down a hospital bill, saying a waiting period applied. He's had the policy for 4 years.",
      regulators: REGULATORS_V2,
      feedback: {
        skipped: "Not yet. The insurer gets the first chance to fix it.",
        other: "Not quite. Insurance has its own ladder.",
        wrong: { rbi_omb: "The RBI Ombudsman is for banks, loans and payments. This is insurance." },
      },
    },
    {
      id: "t4",
      label: "Ticket 4",
      short: "Loan app added a hidden fee",
      text: "The loan app added a ₹1,500 fee that wasn't in Arjun's loan papers.",
      regulators: REGULATORS_V2,
      feedback: {
        skipped: "Not yet. The loan app gets the first chance to fix it.",
        other: "Not quite. Remember who watches loan apps (NBFCs) from Chapter 1.",
        wrong: { ins_omb: "That one is for insurance. Loan apps are the RBI's.", c1930: "The app is registered and the fee is a dispute, not a fraud." },
      },
    },
    {
      id: "t5",
      label: "Ticket 5",
      short: "₹5,000 to an 'RBI-approved' WhatsApp scheme",
      text: "A WhatsApp group promised 5% a month, 'RBI-approved'. Arjun's friend sent ₹5,000. Now the group has vanished.",
      unregistered: true,
      regulators: REGULATORS_V2,
      feedback: {
        unregistered: "This group was never registered with any referee, so no ombudsman can help.",
        other: "When the other side was never registered, report the fraud first, and fast.",
      },
    },
  ],
  ladders: [
    {
      id: "rbi",
      tower: "rbi",
      label: "Banks, loan apps, UPI",
      rungs: [{ step: "The company first" }, { step: "No reply, or an answer you don't accept", clock: "30 days" }, { step: "RBI Ombudsman, free" }],
    },
    {
      id: "ins",
      tower: "irdai",
      label: "Insurance",
      rungs: [{ step: "The insurer first" }, { step: "No reply, or an answer you don't accept", clock: "30 days" }, { step: "Insurance Ombudsman, free" }],
    },
  ],
  kit: ["cms.rbi.org.in", "bimabharosa.irdai.gov.in", "1930"],
  notes: [
    "Ticket 1. Fill both steps, then Send.",
    "Two more tickets.",
    "Two ladders. Tap one to open it.",
    "Ticket 4.",
    "Ticket 5.",
    "Your desk.",
  ],
  texts: {
    clocks: "Both ladders give the company 30 days. Shares and mutual funds have their own ladder, which comes after Day 8.",
    desk_score: "{n} of {of} right first time.",
    rule: "Rule to keep: the company first, almost always.",
    unrouted: "Some tickets are still open above.",
  },
};
